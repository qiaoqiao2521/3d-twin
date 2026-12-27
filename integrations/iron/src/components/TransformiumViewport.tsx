/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { MutableRefObject, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { FXAAShader } from 'three/addons/shaders/FXAAShader.js';
import {
  BakedShardTextures,
  CalibratedGlbAsset,
  FORM_A_PRESETS,
  FORM_B_PRESETS,
  bakeOptimalTransportPair48k,
  calibrateGlbModel,
  loadGlbFromLocalFile,
  loadPresetOrProceduralGltf,
} from '../engine/glbBaker';
import {
  TransformiumSwarmController,
  createTransformiumSwarm,
} from '../engine/transformiumSwarm';
import {
  EnvironmentAndVfxRig,
  createEnvironmentAndVfxRig,
} from '../engine/environmentAndVfx';
import { TransformiumAudioSynth } from '../engine/audioSynth';
import {
  FlowFieldMode,
  SHARD_COUNT,
  clamp,
  clamp01,
  computeChromaticAberration,
  evaluateDirectorScript,
} from '../engine/transformiumMath';
import {
  createAaaWeaponVfxRig,
  createProceduralGlbArmaments,
} from '../engine/aaaWeaponVfx';
import {
  type CombatHudSnapshot,
  type CombatPartId,
  buildCombatHudSnapshot,
  computeLockOnAimSolution,
  createCombatArenaState,
  cycleLockedTarget,
  resetCombatArena,
  resolvePlayerCannonShot,
  resolvePlayerMeleeSlash,
  resolvePlayerRadialBlast,
  setTargetFocusPart,
  startCombatWave,
  stepCombatArena,
  triggerCombatGuard,
  triggerCombatOverdriveBurst,
} from '../engine/cybertronCombatEngine';
import { createCybertronCombatRig } from '../engine/cybertronCombatRig';
import {
  CANNON_DEFAULT_PITCH_DEG,
  CANNON_DEFAULT_YAW_DEG,
  CANNON_PITCH_MAX_DEG,
  CANNON_PITCH_MIN_DEG,
  CANNON_YAW_MAX_DEG,
  CANNON_YAW_MIN_DEG,
  GROUND_SLAM_DURATION_SEC,
  HEAVY_CANNON_BLAST_DURATION_SEC,
  HEAVY_MELEE_COMBO_DURATION_SEC,
  computeCannonAimSolution,
  computeGroundSlamKinematics,
  computeHeavyCannonBlastKinematics,
  computeHeavyMeleeComboKinematics,
  evaluateSkySlamCameraShot,
  smoothstep,
} from '../forge/forgeKinematics';

export interface TelemetryDomRefs {
  scrubberInput: HTMLInputElement | null;
  progressReadout: HTMLElement | null;
  phaseReadout: HTMLElement | null;
  recordTimerReadout: HTMLElement | null;
}

export interface SlotAssetSummary {
  label: string;
  subtitle: string;
  meshCount: number;
  triangleCount: number;
  dimensions: string;
  isCustomFile: boolean;
}

export type TransformiumCameraPreset =
  | 'hero_low'
  | 'asphalt_chase'
  | 'vortex_top'
  | 'orbit_360';

export interface TransformiumEngineHandle {
  scrubTo: (progress: number) => void;
  setCannonAim: (pitchDeg: number, yawDeg: number) => void;
  triggerAutoTransform: (target?: 0 | 1) => void;
  resetHeroCamera: () => void;
  setCameraPreset: (preset: TransformiumCameraPreset) => void;
  selectPreset: (slot: 'A' | 'B', presetId: string) => Promise<void>;
  loadCustomGlbFile: (slot: 'A' | 'B', file: File) => Promise<void>;
  flipSlotYaw180: (slot: 'A' | 'B') => Promise<void>;
  startClosedLoopRecording: () => void;
  exportSixPhaseContactSheet: () => Promise<string>;
  triggerHeavyMelee: () => void;
  triggerChargedIonCannon: () => void;
  triggerGroundSlam: () => void;
  triggerHyperBeam: () => void;
  setCombatMode: (enabled: boolean) => void;
  cycleCombatTarget: () => void;
  selectCombatTargetPart: (partId: CombatPartId) => void;
  fireLockedIonCannon: () => void;
  triggerCombatGuard: () => void;
  triggerCombatOverdrive: () => void;
  resetCombatEncounter: () => void;
  setMuted: (muted: boolean) => void;
  unlockAudio: () => void;
}

export interface ViewportStatusPatch {
  loadingMessage?: string | null;
  errorMessage?: string | null;
  ready?: boolean;
  isRecording?: boolean;
  lastRecordedUrl?: string | null;
  lastContactSheetUrl?: string | null;
  slotASummary?: SlotAssetSummary;
  slotBSummary?: SlotAssetSummary;
  slotAPresetId?: string;
  slotBPresetId?: string;
}

interface TransformiumViewportProps {
  flowMode: FlowFieldMode;
  durationSec: number;
  cannonPitchDeg?: number;
  cannonYawDeg?: number;
  activeCameraPreset?: TransformiumCameraPreset;
  combatMode?: boolean;
  onChangeCannonAim?: (pitchDeg: number, yawDeg: number) => void;
  onChangeCameraPreset?: (preset: TransformiumCameraPreset) => void;
  onChangeCombatMode?: (enabled: boolean) => void;
  onCombatHudSnapshot?: (snap: CombatHudSnapshot) => void;
  telemetryRefs: MutableRefObject<TelemetryDomRefs>;
  engineHandleRef: MutableRefObject<TransformiumEngineHandle | null>;
  onStatusPatch: (patch: ViewportStatusPatch) => void;
}

const CinematicLensShader = {
  uniforms: {
    tDiffuse: { value: null as THREE.Texture | null },
    uAberration: { value: 0.0 },
    uVignette: { value: 0.35 },
    uGrain: { value: 0.018 },
    uTime: { value: 0.0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uAberration;
    uniform float uVignette;
    uniform float uGrain;
    uniform float uTime;
    varying vec2 vUv;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    void main() {
      vec2 centered = vUv - 0.5;
      float dist = length(centered);
      vec2 radialOffset = centered * (uAberration * (0.45 + dist * 1.65));

      float r = texture2D(tDiffuse, clamp(vUv + radialOffset, 0.001, 0.999)).r;
      vec2 ga = texture2D(tDiffuse, vUv).ga;
      float b = texture2D(tDiffuse, clamp(vUv - radialOffset, 0.001, 0.999)).b;
      vec3 col = vec3(r, ga.x, b);

      // Soft cinema vignette (0.35)
      float vig = 1.0 - uVignette * smoothstep(0.28, 0.92, dist);
      col *= vig;

      // Fine 35mm organic film grain (0.018)
      float grainNoise = hash12(vUv * vec2(1280.0, 720.0) + fract(uTime * 17.37) * 100.0) - 0.5;
      col += grainNoise * uGrain;

      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }
  `,
};

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function getPhaseLabel(p: number): string {
  if (p <= 0.005) return '载具巡航态 · 120 KM/H 实心清漆';
  if (p <= 0.355) return '阶段 I (0.00~0.35) · 车头向车尾逐寸电离消融';
  if (p < 0.65) return '阶段 II (0.35~0.65) · 惊破天中空超导磁暴涡环';
  if (p < 0.995) return '阶段 III (0.65~1.00) · 双足向头顶逐寸显影锁死';
  return '机甲统帅态 · 5.8M 暗铬钛金骨骼待机';
}

function triggerDownloadUrl(url: string, filename: string): void {
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  window.setTimeout(() => {
    a.remove();
  }, 500);
}

export function TransformiumViewport({
  flowMode,
  durationSec,
  cannonPitchDeg = CANNON_DEFAULT_PITCH_DEG,
  cannonYawDeg = CANNON_DEFAULT_YAW_DEG,
  activeCameraPreset,
  combatMode = false,
  onChangeCannonAim,
  onChangeCameraPreset,
  onChangeCombatMode,
  onCombatHudSnapshot,
  telemetryRefs,
  engineHandleRef,
  onStatusPatch,
}: TransformiumViewportProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const flowModeRef = useRef<FlowFieldMode>(flowMode);
  const durationRef = useRef<number>(durationSec);
  const cannonPitchRef = useRef<number>(cannonPitchDeg);
  const cannonYawRef = useRef<number>(cannonYawDeg);
  const combatModeRef = useRef<boolean>(combatMode);
  const onStatusPatchRef = useRef(onStatusPatch);
  const onChangeCannonAimRef = useRef(onChangeCannonAim);
  const onChangeCamPresetRef = useRef(onChangeCameraPreset);
  const onChangeCombatModeRef = useRef(onChangeCombatMode);
  const onCombatHudSnapshotRef = useRef(onCombatHudSnapshot);

  flowModeRef.current = flowMode;
  durationRef.current = durationSec;
  onStatusPatchRef.current = onStatusPatch;
  onChangeCannonAimRef.current = onChangeCannonAim;
  onChangeCamPresetRef.current = onChangeCameraPreset;
  onChangeCombatModeRef.current = onChangeCombatMode;
  onCombatHudSnapshotRef.current = onCombatHudSnapshot;

  useEffect(() => {
    cannonPitchRef.current = cannonPitchDeg;
    cannonYawRef.current = cannonYawDeg;
  }, [cannonPitchDeg, cannonYawDeg]);

  useEffect(() => {
    combatModeRef.current = combatMode;
    engineHandleRef.current?.setCombatMode(combatMode);
  }, [combatMode, engineHandleRef]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    // 1. Renderer Configuration (Visual Art Bible §II.1)
    const renderer = new THREE.WebGLRenderer({
      antialias: false, // Handled by post-processing FXAA
      powerPreference: 'high-performance',
      stencil: false,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.02;
    renderer.setPixelRatio(isSoftwareGl ? 0.68 : Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();

    // 2. Heroic Low-Angle Cinema Camera (FOV 42°, Height 0.98m in [0.75m, 1.35m]!)
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.12, 220);
    const defaultCamPos = new THREE.Vector3(3.15, 0.98, 6.35);
    const defaultTarget = new THREE.Vector3(0, 1.25, 0.15);
    camera.position.copy(defaultCamPos);
    camera.lookAt(defaultTarget);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(defaultTarget);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.065;
    controls.minDistance = 3.1;
    controls.maxDistance = 16.0;
    // Allow upward low-angle heroic tilt (camera y ~ 0.95m below chest target y ~ 2.78m => polarAngle > 90°)
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.minPolarAngle = 0.18;
    controls.update();

    let userOrbiting = false;
    let swDirtyFrames = 3;
    controls.addEventListener('start', () => {
      userOrbiting = true;
      swDirtyFrames = Math.max(swDirtyFrames, 2);
    });
    controls.addEventListener('change', () => {
      swDirtyFrames = Math.max(swDirtyFrames, 2);
    });

    // 3. Post-Processing Chain (GPU: UnrealBloomPass + OutputPass + FXAA + CinematicLensPass; Software-GL: direct render)
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    let fxaaPass: ShaderPass | null = null;
    let cinematicPass: ShaderPass | null = null;

    if (!isSoftwareGl) {
      composer = new EffectComposer(renderer);
      const renderPass = new RenderPass(scene, camera);
      composer.addPass(renderPass);

      bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(1, width), Math.max(1, height)),
        0.38, // strength
        0.35, // radius
        0.88 // threshold
      );
      composer.addPass(bloomPass);

      const outputPass = new OutputPass();
      composer.addPass(outputPass);

      fxaaPass = new ShaderPass(FXAAShader);
      const pr = renderer.getPixelRatio();
      fxaaPass.material.uniforms['resolution'].value.set(1 / (width * pr), 1 / (height * pr));
      composer.addPass(fxaaPass);

      cinematicPass = new ShaderPass(CinematicLensShader);
      composer.addPass(cinematicPass);
    }

    const renderFrame = () => {
      if (composer) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }
    };

    // 4. Environment, Bayhem Lights, Wet Puddle Reflector, 36 Lightning Arcs & 2,500 Sparks
    const envVfx: EnvironmentAndVfxRig = createEnvironmentAndVfxRig({
      scene,
      renderer,
      isSoftwareGl,
    });
    scene.environmentIntensity = 0.68;

    const audio = new TransformiumAudioSynth();

    // Active asset, mecha combat rig & AAA custom-GLSL weapon VFX state
    const stageGroup = new THREE.Group();
    scene.add(stageGroup);

    const mechaCombatGroup = new THREE.Group();
    stageGroup.add(mechaCombatGroup);

    const glbArmaments = createProceduralGlbArmaments(isSoftwareGl);
    mechaCombatGroup.add(glbArmaments.root);

    const aaaVfx = createAaaWeaponVfxRig({
      scene,
      isSoftwareGl,
      maxAnisotropy: renderer.capabilities.getMaxAnisotropy(),
    });
    aaaVfx.attachRoadCraterMaterial(envVfx.roadMat);

    // Live Cybertron Combat Arena Rig (Enemy Drones, Lock-on Reticle, Per-Part Damage, Overdrive & Guard Parry)
    const combatState = createCombatArenaState();
    const combatRig = createCybertronCombatRig({ scene, isSoftwareGl });
    let lastCombatHudSig = '';
    let lastBeamCombatTickSec = -10;
    const emitCombatHudIfChanged = (force = false) => {
      const snap = buildCombatHudSnapshot(combatState);
      const partsSig = snap.lockedTargetParts
        .map((p) => `${p.partId}:${p.integrityPct}:${p.noiseStage}`)
        .join(',');
      const sig = `${snap.active}|${snap.wave}|${snap.score}|${snap.kills}|${snap.combo}|${snap.comboRank}|${snap.overdrivePct}|${snap.overdriveReady}|${snap.guardActive}|${snap.parryCount}|${snap.aliveCount}|${snap.playerShield}|${snap.lockedTargetName}|${snap.lockedTargetHpPct}|${snap.lockedTargetShieldPct}|${snap.targetFocusPart}|${partsSig}|${snap.lastCalloutText}`;
      if (force || sig !== lastCombatHudSig) {
        lastCombatHudSig = sig;
        container.dataset.combatActive = String(snap.active);
        container.dataset.combatWave = String(snap.wave);
        container.dataset.combatScore = String(snap.score);
        container.dataset.combatKills = String(snap.kills);
        container.dataset.combatRank = snap.comboRank;
        container.dataset.combatOverdrive = String(snap.overdrivePct);
        onCombatHudSnapshotRef.current?.(snap);
      }
    };

    let formA: CalibratedGlbAsset | null = null;
    let formB: CalibratedGlbAsset | null = null;
    let bakedTextures: BakedShardTextures | null = null;
    let swarm: TransformiumSwarmController | null = null;

    // Remember raw source refs so user can 180° flip or hot-swap single slot cleanly
    let slotASource: {
      type: 'preset' | 'file';
      presetId: string;
      file?: File;
      extraYaw: number;
    } = {
      type: 'preset',
      presetId: new URLSearchParams(window.location.search).get('formA') || 'ferrari',
      extraYaw: 0,
    };

    let slotBSource: {
      type: 'preset' | 'file';
      presetId: string;
      file?: File;
      extraYaw: number;
    } = {
      type: 'preset',
      presetId: new URLSearchParams(window.location.search).get('formB') || 'xbot_prime',
      extraYaw: 0,
    };

    // Simulation & AAA Combat state
    const GLB_GROUND_SLAM_DURATION_SEC = GROUND_SLAM_DURATION_SEC;
    const GLB_HYPER_BEAM_DURATION_SEC = 2.05;

    let progress = 0.0;
    let targetProgress: number | null = null;
    let combatFastSnap = false;
    let pendingCombatAction: 'melee' | 'cannon' | 'slam' | 'beam' | null = null;

    let meleeComboTimer = 0.0;
    let meleeComboWaveMask = 0;
    let meleeComboHitstopMask = 0;
    let meleeFinisherShockFired = false;

    let cannonBlastTimer = 0.0;
    let cannonSlugDispatched = false;
    let cannonHitstopApplied = false;
    let aimPreviewHoldTimer = 0.0;

    let groundSlamTimer = 0.0;
    let groundSlamImpactFired = false;

    let hyperBeamTimer = 0.0;
    let hitstopTimer = 0.0;

    let cameraPreset: TransformiumCameraPreset = activeCameraPreset || 'hero_low';
    let cameraTrauma = 0.0;
    let activeCombatFovKick = 0.0;
    let elapsedSec = 0.0;

    // Pre-allocated scratch vectors (Zero per-frame GC!)
    const muzzleWorldScratch = new THREE.Vector3();
    const aimTargetScratch = new THREE.Vector3();
    const meteorHeroScratch = new THREE.Vector3();
    const swordRootScratch = new THREE.Vector3();
    const swordTipScratch = new THREE.Vector3();
    const swordMidScratch = new THREE.Vector3();
    const chestCoreScratch = new THREE.Vector3();
    const aimDirScratch = new THREE.Vector3(0, -0.22, 1).normalize();

    const resetCombatState = () => {
      pendingCombatAction = null;
      combatFastSnap = false;
      meleeComboTimer = 0;
      meleeComboWaveMask = 0;
      meleeComboHitstopMask = 0;
      meleeFinisherShockFired = false;
      cannonBlastTimer = 0;
      cannonSlugDispatched = false;
      cannonHitstopApplied = false;
      groundSlamTimer = 0;
      groundSlamImpactFired = false;
      hyperBeamTimer = 0;
      hitstopTimer = 0;
      activeCombatFovKick = 0;
      mechaCombatGroup.position.set(0, 0, 0);
      mechaCombatGroup.rotation.set(0, 0, 0);
      mechaCombatGroup.scale.set(1, 1, 1);
      aaaVfx.setChargeState(false, 0, muzzleWorldScratch);
      aaaVfx.setHyperBeamState(false, 0, chestCoreScratch);
      aaaVfx.setSkyFallMeteorState(false, 0, meteorHeroScratch);
      aaaVfx.setCannonAimPreview(false, muzzleWorldScratch, aimTargetScratch, false);
      aaaVfx.clear3DCrater();
    };

    let fencePolling = false;
    let wakeAfterFence = false;
    let frameTimerId = 0;
    let rafId = 0;

    const wakeIdleLoop = () => {
      swDirtyFrames = Math.max(swDirtyFrames, 6);
      if (isSoftwareGl) {
        if (fencePolling) {
          wakeAfterFence = true;
        } else {
          clearTimeout(frameTimerId);
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(tick);
        }
      }
    };

    const startCombatActionNow = (action: 'melee' | 'cannon' | 'slam' | 'beam') => {
      if (action === 'melee') {
        meleeComboTimer = 0.01;
        meleeComboWaveMask = 0;
        meleeComboHitstopMask = 0;
        meleeFinisherShockFired = false;
        audio.triggerHeavyMeleeStrike(1);
      } else if (action === 'cannon') {
        cannonBlastTimer = 0.01;
        cannonSlugDispatched = false;
        cannonHitstopApplied = false;
        audio.triggerCannonCharge(HEAVY_CANNON_BLAST_DURATION_SEC * 0.34);
      } else if (action === 'slam') {
        groundSlamTimer = 0.01;
        groundSlamImpactFired = false;
        audio.triggerJetpackBoost(0.75);
      } else if (action === 'beam') {
        hyperBeamTimer = 0.08;
        glbArmaments.getChestCoreWorld(chestCoreScratch);
        aaaVfx.setHyperBeamState(true, 0.72, chestCoreScratch, -0.08, -0.48);
        cameraTrauma = Math.max(cameraTrauma, 0.52);
        audio.triggerMatrixResonance();
      }
      wakeIdleLoop();
    };

    const requestGlbCombatAction = (action: 'melee' | 'cannon' | 'slam' | 'beam') => {
      if (isRecording || !formB) return;
      audio.unlock();
      userOrbiting = false;
      if (progress < 0.92) {
        pendingCombatAction = action;
        combatFastSnap = true;
        targetProgress = 1;
        swDirtyFrames = Math.max(swDirtyFrames, 6);
        return;
      }
      startCombatActionNow(action);
    };

    const evaluateGlbPresetShot = (preset: TransformiumCameraPreset, p: number, tSec: number) => {
      switch (preset) {
        case 'asphalt_chase':
          return {
            pos: [
              2.35 + p * 0.55 + Math.sin(tSec * 2.1) * 0.25,
              clamp(0.46 + p * 0.72, 0.42, 1.45),
              5.15 + p * 6.25,
            ] as [number, number, number],
            target: [0, 0.96 + p * 1.78, 0.2 * (1 - p)] as [number, number, number],
            fov: 50 - p * 4,
          };
        case 'vortex_top':
          return {
            pos: [
              Math.sin(tSec * 0.42) * 3.85 + 1.8,
              5.85 + p * 1.45,
              5.45 + p * 2.85,
            ] as [number, number, number],
            target: [0, 1.85 + p * 0.95, 0] as [number, number, number],
            fov: 44,
          };
        case 'orbit_360': {
          const ang = tSec * 0.65 + 0.48;
          const rad = 6.65 + p * 5.35;
          return {
            pos: [
              Math.sin(ang) * rad,
              1.05 + (0.5 + 0.5 * Math.sin(tSec * 0.5)) * 1.35 + p * 0.55,
              Math.cos(ang) * rad,
            ] as [number, number, number],
            target: [0, 1.18 + p * 1.72, 0] as [number, number, number],
            fov: 40,
          };
        }
        case 'hero_low':
        default:
          return {
            pos: [
              3.20 + p * 0.55,
              clamp(0.96 + p * 0.86, 0.76, 1.92),
              6.25 + p * 7.85,
            ] as [number, number, number],
            target: [0, 1.14 + p * 1.74, 0.08 * (1 - p) + p * 0.35] as [number, number, number],
            fov: 42,
          };
      }
    };

    // Visual Closed-Loop 6.0s Recorder state
    let isRecording = false;
    let recordStartMs = 0.0;
    let recordElapsed = 0.0;
    let mediaRecorder: MediaRecorder | null = null;
    let recordedChunks: BlobPart[] = [];
    let lastBlobUrl: string | null = null;
    let lastSheetUrl: string | null = null;
    let landingBurstFiredInRecord = false;

    const makeSummary = (asset: CalibratedGlbAsset, subtitle: string, isCustomFile: boolean): SlotAssetSummary => ({
      label: asset.sourceLabel,
      subtitle,
      meshCount: asset.meshCount,
      triangleCount: asset.triangleCount,
      dimensions: `${asset.boundsSize.x.toFixed(1)}×${asset.boundsSize.y.toFixed(1)}×${asset.boundsSize.z.toFixed(1)}m`,
      isCustomFile,
    });

    const rebuildPairSwarm = (nextA: CalibratedGlbAsset, nextB: CalibratedGlbAsset) => {
      if (formA && formA !== nextA) {
        stageGroup.remove(formA.root);
        formA.dispose();
      }
      if (formB && formB !== nextB) {
        mechaCombatGroup.remove(formB.root);
        formB.dispose();
      }

      formA = nextA;
      formB = nextB;
      if (!stageGroup.children.includes(formA.root)) stageGroup.add(formA.root);
      if (!mechaCombatGroup.children.includes(formB.root)) mechaCombatGroup.add(formB.root);

      formA.uniforms.uTfProgress.value = progress;
      formB.uniforms.uTfProgress.value = progress;

      const prevBaked = bakedTextures;
      bakedTextures = bakeOptimalTransportPair48k(formA, formB);
      if (prevBaked) prevBaked.dispose();

      if (!swarm) {
        swarm = createTransformiumSwarm(bakedTextures, isSoftwareGl);
        stageGroup.add(swarm.mesh);
      } else {
        swarm.setTextures(bakedTextures);
      }

      // Pre-warm Form A, Form B AND the Transformium shard swarm shader together so ZERO first-morph hitch occurs!
      if (!isSoftwareGl) {
        formA.root.visible = true;
        formB.root.visible = true;
        swarm.mesh.visible = true;
        renderer.compile(scene, camera);
      }

      formA.root.visible = progress < 0.36;
      formB.root.visible = progress > 0.64;
      swarm.update(progress, elapsedSec, flowModeRef.current);
    };

    const loadSingleSlot = async (
      slot: 'A' | 'B',
      spec: typeof slotASource
    ): Promise<{ asset: CalibratedGlbAsset; subtitle: string; isCustom: boolean }> => {
      if (spec.type === 'file' && spec.file) {
        onStatusPatchRef.current({
          loadingMessage: `正在解析本地 GLB 资产: ${spec.file.name}...`,
          errorMessage: null,
        });
        const gltf = await loadGlbFromLocalFile(spec.file);
        const asset = calibrateGlbModel({
          gltf,
          slot,
          yawOffset: spec.extraYaw,
          isSoftwareGl,
          sourceLabel: spec.file.name,
        });
        return { asset, subtitle: 'Local Hot-Swapped .glb', isCustom: true };
      }

      const list = slot === 'A' ? FORM_A_PRESETS : FORM_B_PRESETS;
      const preset = list.find((p) => p.id === spec.presetId) || list[0];
      onStatusPatchRef.current({
        loadingMessage: `正在加载 ${preset.label}...`,
        errorMessage: null,
      });
      const { gltf } = await loadPresetOrProceduralGltf(preset, (msg) =>
        onStatusPatchRef.current({ loadingMessage: msg, errorMessage: null })
      );
      const asset = calibrateGlbModel({
        gltf,
        slot,
        yawOffset: preset.yawOffset + spec.extraYaw,
        isSoftwareGl,
        sourceLabel: preset.label,
      });
      return { asset, subtitle: preset.subtitle, isCustom: false };
    };

    let disposed = false;
    container.dataset.state = 'loading';
    container.dataset.engineMode = 'transformium_glb';

    const finishRecording = () => {
      isRecording = false;
      container.dataset.recording = 'false';
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
    };

    const syncDomTelemetry = () => {
      const refs = telemetryRefs.current;
      if (refs.scrubberInput && document.activeElement !== refs.scrubberInput) {
        const nextVal = progress.toFixed(3);
        if (refs.scrubberInput.value !== nextVal) {
          const tracker = (
            refs.scrubberInput as HTMLInputElement & {
              _valueTracker?: { setValue: (v: string) => void };
            }
          )._valueTracker;
          refs.scrubberInput.value = nextVal;
          tracker?.setValue(nextVal);
        }
      }
      if (refs.progressReadout) {
        refs.progressReadout.textContent = progress.toFixed(3);
      }
      if (refs.phaseReadout && !isRecording) {
        refs.phaseReadout.textContent = getPhaseLabel(progress);
      }
      container.dataset.progress = progress.toFixed(3);
      container.dataset.flowMode = flowModeRef.current;
    };

    const applySceneAtProgress = (p: number, dt: number, forceLandingSparks: boolean) => {
      const prevP = progress;
      progress = clamp01(p);
      const vel = (progress - prevP) / Math.max(0.004, dt);

      if (formA) {
        formA.uniforms.uTfProgress.value = progress;
        formA.root.visible = progress < 0.36;
        if (formA.mixer && progress < 0.355) {
          formA.mixer.update(dt * 1.6);
        }
        // Spin Ferrari / vehicle wheel nodes at 120 km/h (omega ~ 48 rad/s)
        if (formA.wheelNodes.length > 0 && progress < 0.355) {
          const wheelOmega = 48.0 * (1 - clamp01(progress / 0.35));
          for (const wNode of formA.wheelNodes) {
            wNode.rotation.x += wheelOmega * dt;
          }
        }
      }

      if (formB) {
        formB.uniforms.uTfProgress.value = progress;
        formB.root.visible = progress > 0.64;
        if (formB.mixer && progress > 0.645) {
          formB.mixer.update(dt);
        }
      }

      // AAA Mecha Armaments, Full-Body Kinetic Lunge/Torque & Custom-GLSL Weapon VFX
      const showArmaments = !isRecording && progress > 0.85;
      if (showArmaments) {
        const visibleBlend01 = smoothstep(0.85, 0.98, progress);
        const meleeU =
          meleeComboTimer > 0
            ? clamp01(meleeComboTimer / HEAVY_MELEE_COMBO_DURATION_SEC)
            : 0;
        const cannonU =
          cannonBlastTimer > 0
            ? clamp01(cannonBlastTimer / HEAVY_CANNON_BLAST_DURATION_SEC)
            : 0;
        const slamU =
          groundSlamTimer > 0
            ? clamp01(groundSlamTimer / GLB_GROUND_SLAM_DURATION_SEC)
            : 0;
        const beamU =
          hyperBeamTimer > 0
            ? clamp01(hyperBeamTimer / GLB_HYPER_BEAM_DURATION_SEC)
            : 0;

        const meleeState = computeHeavyMeleeComboKinematics(meleeU);
        const cannonState = computeHeavyCannonBlastKinematics(
          cannonU,
          cannonPitchRef.current,
          cannonYawRef.current
        );
        const slamState = computeGroundSlamKinematics(slamU);
        const hyperBeamIntensity =
          beamU > 0 ? smoothstep(0.0, 0.12, beamU) * (1.0 - smoothstep(0.84, 1.0, beamU)) : 0;

        // Whole-body lunge, recoil skid, +16.2m Orbital Sky-Fall & deep 53-deg superhero landing!
        const combatSlideZ = meleeState.forwardLungeZ + cannonState.chassisSlideZ;
        const combatLiftY = Math.max(0, meleeState.hopLiftY + slamState.liftY);
        const totalCrouch = clamp01(
          meleeState.crouchDepth * 0.55 + slamState.crouchDepth * 0.85
        );
        mechaCombatGroup.position.set(0, combatLiftY - slamState.kneeLungeSplit * 0.42, combatSlideZ);
        mechaCombatGroup.rotation.set(
          (meleeState.torsoPitchRad + cannonState.torsoPitchRad) * 0.62 +
            slamState.torsoPitchRad * 0.78,
          meleeState.torsoYawRad + cannonState.torsoYawRad + slamState.torsoYawRad * 0.75,
          0
        );
        mechaCombatGroup.scale.set(
          1 + totalCrouch * 0.045,
          1 - totalCrouch * 0.14,
          1 + totalCrouch * 0.045
        );

        meteorHeroScratch.set(0, combatLiftY + 1.4, combatSlideZ);
        aaaVfx.setSkyFallMeteorState(
          slamState.meteorGlow01 > 0.02,
          slamState.meteorGlow01,
          meteorHeroScratch
        );

        glbArmaments.updatePose({
          visibleBlend01,
          elapsedSec,
          meleeState,
          cannonState,
          groundSlamStrike: slamState.strikeDrive,
        });

        activeCombatFovKick =
          meleeState.fovKickDeg +
          cannonState.fovKickDeg +
          slamState.fovKickDeg +
          hyperBeamIntensity * 2.8;

        // 1) Angle-Adjustable Heavy Charged Ion Rail-Cannon + Live 3D Holographic Laser Sight!
        glbArmaments.getMuzzleWorld(muzzleWorldScratch);
        const actorYaw = mechaCombatGroup.rotation.y;
        const aimSol = computeCannonAimSolution(
          muzzleWorldScratch.x,
          muzzleWorldScratch.y,
          muzzleWorldScratch.z,
          actorYaw,
          cannonPitchRef.current,
          cannonYawRef.current
        );
        const nonDefaultAim =
          Math.abs(cannonPitchRef.current - CANNON_DEFAULT_PITCH_DEG) > 0.5 ||
          Math.abs(cannonYawRef.current - CANNON_DEFAULT_YAW_DEG) > 0.5;
        if (cannonBlastTimer > 0 || aimPreviewHoldTimer > 0.01 || nonDefaultAim) {
          aimTargetScratch.set(aimSol.targetPoint[0], aimSol.targetPoint[1], aimSol.targetPoint[2]);
          aaaVfx.setCannonAimPreview(true, muzzleWorldScratch, aimTargetScratch, aimSol.isAirburst);
        } else {
          aaaVfx.setCannonAimPreview(false, muzzleWorldScratch, aimTargetScratch, false);
        }

        aaaVfx.setChargeState(
          cannonState.active && cannonState.chargeLevel > 0.02,
          cannonState.chargeLevel,
          muzzleWorldScratch,
          actorYaw + (cannonYawRef.current * Math.PI) / 180
        );
        if (cannonState.shouldFireSlug && !cannonSlugDispatched) {
          cannonSlugDispatched = true;
          aimDirScratch.set(aimSol.dirWorld[0], aimSol.dirWorld[1], aimSol.dirWorld[2]).normalize();
          aaaVfx.fireIonRailSlug(
            muzzleWorldScratch,
            aimDirScratch,
            aimSol.travelDist,
            aimSol.isAirburst
          );
          audio.triggerPlasmaCannonBlast();
          cameraTrauma = Math.max(cameraTrauma, 0.68);
          if (combatState.active) {
            const cRes = resolvePlayerCannonShot(
              combatState,
              [muzzleWorldScratch.x, muzzleWorldScratch.y, muzzleWorldScratch.z],
              [aimDirScratch.x, aimDirScratch.y, aimDirScratch.z],
              102,
              combatState.targetFocusPart
            );
            if (cRes.hitCount > 0 && cRes.impactPoint) {
              aaaVfx.triggerPlasmaDetonationAt(
                cRes.impactPoint[0],
                cRes.impactPoint[1],
                cRes.impactPoint[2],
                cRes.killCount > 0 ? 1.35 : 0.92
              );
              if (cRes.killCount > 0 || cRes.shieldBreaks > 0) {
                audio.triggerHeavyImpact(cRes.killCount > 0 ? 1.35 : 0.95);
              }
            }
            emitCombatHudIfChanged(true);
          }
        }
        if (cannonState.inHitstop && !cannonHitstopApplied) {
          cannonHitstopApplied = true;
          hitstopTimer = Math.max(hitstopTimer, 0.056);
        }

        // 2) 3-Hit Molten Crescent Cleave Waves + Hitstop + Hit-3 Ground-Splitter Detonation!
        if (meleeState.spawnSlashWaveId !== 0) {
          const stepId = meleeState.spawnSlashWaveId;
          const stepBit = 1 << stepId;
          if ((meleeComboWaveMask & stepBit) === 0) {
            meleeComboWaveMask |= stepBit;
            glbArmaments.getSwordEndpointsWorld(swordRootScratch, swordTipScratch);
            swordMidScratch.lerpVectors(swordRootScratch, swordTipScratch, 0.58);
            aaaVfx.spawnMeleeCleaveWave(
              stepId,
              swordMidScratch,
              actorYaw * 0.35
            );
            if (stepId > 1) {
              audio.triggerHeavyMeleeStrike(stepId);
            }
            cameraTrauma = Math.max(
              cameraTrauma,
              stepId === 3 ? 0.68 : 0.38
            );
            if (combatState.active) {
              const mRes = resolvePlayerMeleeSlash(
                combatState,
                [0, mechaCombatGroup.position.y + 2.4, mechaCombatGroup.position.z],
                actorYaw,
                stepId
              );
              if (mRes.hitCount > 0 && mRes.impactPoint) {
                aaaVfx.triggerPlasmaDetonationAt(
                  mRes.impactPoint[0],
                  mRes.impactPoint[1],
                  mRes.impactPoint[2],
                  stepId === 3 ? 1.25 : 0.85
                );
              }
              emitCombatHudIfChanged(true);
            }
          }
        }
        if (meleeState.inHitstop && meleeState.comboStep > 0) {
          const hsBit = 1 << meleeState.comboStep;
          if ((meleeComboHitstopMask & hsBit) === 0) {
            meleeComboHitstopMask |= hsBit;
            hitstopTimer = Math.max(
              hitstopTimer,
              meleeState.comboStep === 3 ? 0.062 : 0.046
            );
          }
        }
        if (meleeState.triggerFinisherShockwave && !meleeFinisherShockFired) {
          meleeFinisherShockFired = true;
          aaaVfx.triggerPlasmaDetonationAt(0.35, 0.0, combatSlideZ + 2.35, 1.15);
          aaaVfx.trigger3DCraterImpact(0.35, combatSlideZ + 2.35, 0.48, 2.25, 3.2);
          audio.triggerHeavyImpact(1.25);
        }

        // 3) Orbital Sky-Fall Ground-Slam Detonation + Real -0.88m 3D Highway Crater!
        if (slamState.isImpactWindow && !groundSlamImpactFired) {
          groundSlamImpactFired = true;
          aaaVfx.trigger3DCraterImpact(0, combatSlideZ + 0.95, 0.88, 3.35, 6.0);
          aaaVfx.triggerPlasmaDetonationAt(0, 0.0, combatSlideZ + 0.95, 1.28);
          audio.triggerHeavyImpact(1.5);
          cameraTrauma = Math.max(cameraTrauma, 0.92);
          hitstopTimer = Math.max(hitstopTimer, 0.066);
          if (combatState.active) {
            resolvePlayerRadialBlast(
              combatState,
              [0, 1.2, combatSlideZ + 1.2],
              16.5,
              125,
              '陨落砸地冲击波'
            );
            emitCombatHudIfChanged(true);
          }
        }

        // 4) 5-Layer Fresnel + FBM + Dual-Helix Hyper-Plasma Obliterator Beam!
        glbArmaments.getChestCoreWorld(chestCoreScratch);
        aaaVfx.setHyperBeamState(
          hyperBeamIntensity > 0.02,
          hyperBeamIntensity,
          chestCoreScratch,
          actorYaw * 0.35 - 0.08,
          -0.48
        );
        if (combatState.active && hyperBeamIntensity > 0.35 && elapsedSec - lastBeamCombatTickSec >= 0.32) {
          lastBeamCombatTickSec = elapsedSec;
          const bRes = resolvePlayerRadialBlast(
            combatState,
            [chestCoreScratch.x, chestCoreScratch.y, chestCoreScratch.z + 9.5],
            18.0,
            68,
            '超载螺旋巨束'
          );
          if (bRes.hitCount > 0 && bRes.impactPoint) {
            aaaVfx.triggerPlasmaDetonationAt(
              bRes.impactPoint[0],
              bRes.impactPoint[1],
              bRes.impactPoint[2],
              1.05
            );
          }
          emitCombatHudIfChanged(true);
        }
      } else {
        mechaCombatGroup.position.set(0, 0, 0);
        mechaCombatGroup.rotation.set(0, 0, 0);
        mechaCombatGroup.scale.set(1, 1, 1);
        glbArmaments.updatePose({
          visibleBlend01: 0,
          elapsedSec,
          meleeState: computeHeavyMeleeComboKinematics(0),
          cannonState: computeHeavyCannonBlastKinematics(0),
          groundSlamStrike: 0,
        });
        aaaVfx.setChargeState(false, 0, muzzleWorldScratch);
        aaaVfx.setHyperBeamState(false, 0, chestCoreScratch);
        aaaVfx.setSkyFallMeteorState(false, 0, meteorHeroScratch);
        aaaVfx.setCannonAimPreview(false, muzzleWorldScratch, aimTargetScratch, false);
        activeCombatFovKick = 0;
      }

      if (swarm) {
        swarm.update(progress, elapsedSec, flowModeRef.current);
      }

      envVfx.setMorphPerformanceMode(progress > 0.015 && progress < 0.985);
      envVfx.update({
        dt,
        elapsedSec,
        progress,
        progressVelocity: vel,
        forceLandingSparks,
      });

      // Chromatic Aberration: 0.0045 * sin(pi * uProgress) + subtle combat impact spike
      if (cinematicPass) {
        cinematicPass.uniforms['uAberration'].value =
          computeChromaticAberration(progress) + cameraTrauma * 0.0022;
        cinematicPass.uniforms['uTime'].value = elapsedSec;
      }

      audio.update(dt, elapsedSec, progress);
      syncDomTelemetry();
    };

    // Initial async boot of default official `.glb` pair (Ferrari.glb + Xbot.glb)
    (async () => {
      try {
        const [resA, resB] = await Promise.all([
          loadSingleSlot('A', slotASource),
          loadSingleSlot('B', slotBSource),
        ]);
        if (disposed) {
          resA.asset.dispose();
          resB.asset.dispose();
          return;
        }
        onStatusPatchRef.current({
          loadingMessage: '正在烘焙 48,000 枚 14面斜切装甲棱晶与 UV 色彩数据纹理...',
        });
        rebuildPairSwarm(resA.asset, resB.asset);
        applySceneAtProgress(progress, 0.016, false);
        renderFrame();
        container.dataset.state = 'ready';
        onStatusPatchRef.current({
          loadingMessage: null,
          errorMessage: null,
          ready: true,
          slotASummary: makeSummary(resA.asset, resA.subtitle, resA.isCustom),
          slotBSummary: makeSummary(resB.asset, resB.subtitle, resB.isCustom),
          slotAPresetId: slotASource.presetId,
          slotBPresetId: slotBSource.presetId,
        });
      } catch (err) {
        if (!disposed) {
          onStatusPatchRef.current({
            loadingMessage: null,
            errorMessage: err instanceof Error ? err.message : 'GLB 初始化加载失败',
          });
        }
      }
    })();

    // Imperative handle exposed to DirectorHud
    engineHandleRef.current = {
      scrubTo: (nextP: number) => {
        audio.unlock();
        targetProgress = null;
        resetCombatState();
        if (isRecording) finishRecording();
        const clampedP = clamp01(nextP);
        if (!userOrbiting) {
          const shot = evaluateGlbPresetShot(cameraPreset, clampedP, elapsedSec);
          controls.target.set(shot.target[0], shot.target[1], shot.target[2]);
          camera.position.set(shot.pos[0], shot.pos[1], shot.pos[2]);
          if (Math.abs(camera.fov - shot.fov) > 0.05) {
            camera.fov = shot.fov;
            camera.updateProjectionMatrix();
          }
          camera.lookAt(controls.target);
        }
        applySceneAtProgress(clampedP, 0.016, false);
        if (isSoftwareGl) {
          wakeIdleLoop();
        } else {
          renderFrame();
        }
      },
      setCannonAim: (pitchDeg: number, yawDeg: number) => {
        const clampedPitch = clamp(pitchDeg, CANNON_PITCH_MIN_DEG, CANNON_PITCH_MAX_DEG);
        const clampedYaw = clamp(yawDeg, CANNON_YAW_MIN_DEG, CANNON_YAW_MAX_DEG);
        const changed =
          Math.abs(cannonPitchRef.current - clampedPitch) > 0.01 ||
          Math.abs(cannonYawRef.current - clampedYaw) > 0.01;
        cannonPitchRef.current = clampedPitch;
        cannonYawRef.current = clampedYaw;
        aimPreviewHoldTimer = 3.2;
        if (changed) {
          onChangeCannonAimRef.current?.(clampedPitch, clampedYaw);
        }
        wakeIdleLoop();
      },
      triggerAutoTransform: (explicitTarget?: 0 | 1) => {
        audio.unlock();
        if (isRecording) finishRecording();
        resetCombatState();
        userOrbiting = false;
        if (explicitTarget !== undefined) {
          targetProgress = explicitTarget;
        } else {
          targetProgress = progress < 0.5 ? 1 : 0;
        }
        wakeIdleLoop();
      },
      resetHeroCamera: () => {
        cameraPreset = 'hero_low';
        onChangeCamPresetRef.current?.('hero_low');
        userOrbiting = false;
        const shot = evaluateGlbPresetShot('hero_low', progress, elapsedSec);
        camera.fov = shot.fov;
        camera.updateProjectionMatrix();
        camera.position.set(shot.pos[0], shot.pos[1], shot.pos[2]);
        controls.target.set(shot.target[0], shot.target[1], shot.target[2]);
        controls.update();
        if (isSoftwareGl) wakeIdleLoop();
        else renderFrame();
      },
      setCameraPreset: (preset: TransformiumCameraPreset) => {
        cameraPreset = preset;
        userOrbiting = false;
        onChangeCamPresetRef.current?.(preset);
        const shot = evaluateGlbPresetShot(preset, progress, elapsedSec);
        camera.fov = shot.fov;
        camera.updateProjectionMatrix();
        camera.position.set(shot.pos[0], shot.pos[1], shot.pos[2]);
        controls.target.set(shot.target[0], shot.target[1], shot.target[2]);
        controls.update();
        if (isSoftwareGl) wakeIdleLoop();
        else renderFrame();
      },
      selectPreset: async (slot: 'A' | 'B', presetId: string) => {
        try {
          if (slot === 'A') {
            slotASource = { type: 'preset', presetId, extraYaw: 0 };
            const resA = await loadSingleSlot('A', slotASource);
            if (formB) rebuildPairSwarm(resA.asset, formB);
            onStatusPatchRef.current({
              loadingMessage: null,
              errorMessage: null,
              slotASummary: makeSummary(resA.asset, resA.subtitle, false),
              slotAPresetId: presetId,
            });
          } else {
            slotBSource = { type: 'preset', presetId, extraYaw: 0 };
            const resB = await loadSingleSlot('B', slotBSource);
            if (formA) rebuildPairSwarm(formA, resB.asset);
            onStatusPatchRef.current({
              loadingMessage: null,
              errorMessage: null,
              slotBSummary: makeSummary(resB.asset, resB.subtitle, false),
              slotBPresetId: presetId,
            });
          }
        } catch (err) {
          onStatusPatchRef.current({
            loadingMessage: null,
            errorMessage: err instanceof Error ? err.message : '切换预设模型失败',
          });
        }
      },
      loadCustomGlbFile: async (slot: 'A' | 'B', file: File) => {
        if (!/\.(glb|gltf)$/i.test(file.name)) {
          onStatusPatchRef.current({
            errorMessage: `文件 "${file.name}" 不是有效的 .glb / .gltf 模型资产`,
          });
          return;
        }
        try {
          if (slot === 'A') {
            slotASource = { type: 'file', presetId: 'custom', file, extraYaw: 0 };
            const resA = await loadSingleSlot('A', slotASource);
            if (formB) rebuildPairSwarm(resA.asset, formB);
            onStatusPatchRef.current({
              loadingMessage: null,
              errorMessage: null,
              slotASummary: makeSummary(resA.asset, resA.subtitle, true),
              slotAPresetId: 'custom',
            });
          } else {
            slotBSource = { type: 'file', presetId: 'custom', file, extraYaw: 0 };
            const resB = await loadSingleSlot('B', slotBSource);
            if (formA) rebuildPairSwarm(formA, resB.asset);
            onStatusPatchRef.current({
              loadingMessage: null,
              errorMessage: null,
              slotBSummary: makeSummary(resB.asset, resB.subtitle, true),
              slotBPresetId: 'custom',
            });
          }
        } catch (err) {
          onStatusPatchRef.current({
            loadingMessage: null,
            errorMessage: `解析 ${file.name} 失败: ${err instanceof Error ? err.message : String(err)}`,
          });
        }
      },
      flipSlotYaw180: async (slot: 'A' | 'B') => {
        try {
          if (slot === 'A') {
            slotASource = { ...slotASource, extraYaw: (slotASource.extraYaw + Math.PI) % (Math.PI * 2) };
            const resA = await loadSingleSlot('A', slotASource);
            if (formB) rebuildPairSwarm(resA.asset, formB);
            onStatusPatchRef.current({
              loadingMessage: null,
              slotASummary: makeSummary(resA.asset, resA.subtitle, resA.isCustom),
            });
          } else {
            slotBSource = { ...slotBSource, extraYaw: (slotBSource.extraYaw + Math.PI) % (Math.PI * 2) };
            const resB = await loadSingleSlot('B', slotBSource);
            if (formA) rebuildPairSwarm(formA, resB.asset);
            onStatusPatchRef.current({
              loadingMessage: null,
              slotBSummary: makeSummary(resB.asset, resB.subtitle, resB.isCustom),
            });
          }
        } catch (err) {
          onStatusPatchRef.current({
            loadingMessage: null,
            errorMessage: err instanceof Error ? err.message : '旋转模型朝向失败',
          });
        }
      },
      startClosedLoopRecording: () => {
        if (isRecording) return;
        audio.unlock();
        resetCombatState();

        // Reset progress to 0.000 and engage 6.0s automated cinema director camera
        targetProgress = null;
        userOrbiting = false;
        recordElapsed = 0.0;
        landingBurstFiredInRecord = false;
        envVfx.clearSparks();
        applySceneAtProgress(0.0, 0.016, false);

        try {
          const stream = renderer.domElement.captureStream(60);
          const mimeCandidates = [
            'video/webm;codecs=vp9',
            'video/webm;codecs=vp8',
            'video/webm',
          ];
          const chosenMime =
            mimeCandidates.find((m) =>
              typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m)
            ) || '';

          const rec = chosenMime
            ? new MediaRecorder(stream, {
                mimeType: chosenMime,
                videoBitsPerSecond: 16_000_000,
              })
            : new MediaRecorder(stream, { videoBitsPerSecond: 16_000_000 });

          recordedChunks = [];
          rec.ondataavailable = (ev) => {
            if (ev.data && ev.data.size > 0) recordedChunks.push(ev.data);
          };
          rec.onstop = () => {
            const blob = new Blob(recordedChunks, { type: chosenMime || 'video/webm' });
            if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
            lastBlobUrl = URL.createObjectURL(blob);
            triggerDownloadUrl(lastBlobUrl, 'transformium_closed_loop_check.webm');
            onStatusPatchRef.current({
              isRecording: false,
              lastRecordedUrl: lastBlobUrl,
            });
          };

          mediaRecorder = rec;
          isRecording = true;
          recordStartMs = performance.now();
          container.dataset.recording = 'true';
          onStatusPatchRef.current({ isRecording: true, errorMessage: null });
          rec.start(120);
        } catch (err) {
          isRecording = false;
          container.dataset.recording = 'false';
          onStatusPatchRef.current({
            isRecording: false,
            errorMessage: `MediaRecorder 启动失败: ${err instanceof Error ? err.message : String(err)}`,
          });
        }
      },
      exportSixPhaseContactSheet: async () => {
        const phases = [0.0, 0.2, 0.4, 0.6, 0.8, 1.0];
        const savedProgress = progress;
        const savedCamPos = camera.position.clone();
        const savedTarget = controls.target.clone();
        const savedFov = camera.fov;

        const sheetW = 1920;
        const sheetH = 1080;
        const cols = 3;
        const rows = 2;
        const cellW = sheetW / cols; // 640
        const cellH = sheetH / rows; // 540

        const sheetCanvas = document.createElement('canvas');
        sheetCanvas.width = sheetW;
        sheetCanvas.height = sheetH;
        const ctx = sheetCanvas.getContext('2d');
        if (!ctx) return '';

        ctx.fillStyle = '#03060c';
        ctx.fillRect(0, 0, sheetW, sheetH);
        resetCombatState();
        envVfx.clearSparks();

        for (let i = 0; i < phases.length; i++) {
          const p = phases[i];
          // Low-angle heroic cinema framing tailored cleanly to each phase (0.94m..1.55m height, full 5.8m head-to-toe at p=1.0)
          const orbitAng = 0.48 - p * 0.92;
          const dist = 6.55 + Math.sin(Math.PI * p) * 0.95 + p * 3.45;
          camera.position.set(
            Math.sin(orbitAng) * dist,
            0.94 + Math.sin(Math.PI * p) * 0.16 + p * 0.52,
            Math.cos(orbitAng) * dist
          );
          camera.fov = 42 + Math.sin(Math.PI * p) * 5.0;
          camera.updateProjectionMatrix();
          controls.target.set(0, 1.14 + p * 1.64, 0);
          camera.lookAt(controls.target);

          elapsedSec += 0.14;
          applySceneAtProgress(p, 0.05, p === 1.0);
          renderFrame();

          const cx = (i % cols) * cellW;
          const cy = Math.floor(i / cols) * cellH;

          // Center-crop aspect-preserving draw into cellW x cellH
          const srcW = renderer.domElement.width;
          const srcH = renderer.domElement.height;
          const dstAspect = cellW / cellH;
          const srcAspect = srcW / srcH;
          let sx = 0,
            sy = 0,
            sw = srcW,
            sh = srcH;
          if (srcAspect > dstAspect) {
            sw = srcH * dstAspect;
            sx = (srcW - sw) * 0.5;
          } else {
            sh = srcW / dstAspect;
            sy = (srcH - sh) * 0.5;
          }
          ctx.drawImage(renderer.domElement, sx, sy, sw, sh, cx, cy, cellW, cellH);

          // Cinema frame divider & clean timecode burn-in
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.28)';
          ctx.lineWidth = 2;
          ctx.strokeRect(cx + 1, cy + 1, cellW - 2, cellH - 2);

          ctx.fillStyle = 'rgba(3, 6, 12, 0.76)';
          ctx.fillRect(cx + 14, cy + 14, 270, 32);
          ctx.font = '600 13px "JetBrains Mono", monospace';
          ctx.fillStyle = '#e2e8f0';
          ctx.fillText(`PHASE 0${i + 1}  ·  t = ${p.toFixed(2)}`, cx + 24, cy + 35);
        }

        // Restore live camera & progress
        camera.position.copy(savedCamPos);
        controls.target.copy(savedTarget);
        camera.fov = savedFov;
        camera.updateProjectionMatrix();
        controls.update();
        applySceneAtProgress(savedProgress, 0.016, false);
        renderFrame();

        const dataUrl = sheetCanvas.toDataURL('image/png');
        lastSheetUrl = dataUrl;
        triggerDownloadUrl(dataUrl, 'transformium_6phase_sheet.png');
        onStatusPatchRef.current({ lastContactSheetUrl: dataUrl });
        return dataUrl;
      },
      triggerHeavyMelee: () => requestGlbCombatAction('melee'),
      triggerChargedIonCannon: () => requestGlbCombatAction('cannon'),
      triggerGroundSlam: () => requestGlbCombatAction('slam'),
      triggerHyperBeam: () => requestGlbCombatAction('beam'),
      setCombatMode: (enabled: boolean) => {
        if (enabled === combatState.active) return;
        combatModeRef.current = enabled;
        if (enabled) {
          if (progress < 0.95) {
            combatFastSnap = true;
            targetProgress = 1;
          }
          startCombatWave(combatState, 1, 0, mechaCombatGroup.position.z, false);
          combatRig.syncFromState(combatState, elapsedSec, 0, mechaCombatGroup.position.y, mechaCombatGroup.position.z);
        } else {
          combatState.active = false;
          combatState.drones = [];
          combatState.bolts = [];
          combatState.explosions = [];
          combatRig.syncFromState(combatState, elapsedSec, 0, 0, 0);
        }
        onChangeCombatModeRef.current?.(enabled);
        emitCombatHudIfChanged(true);
        wakeIdleLoop();
      },
      cycleCombatTarget: () => {
        if (!combatState.active) return;
        cycleLockedTarget(combatState);
        emitCombatHudIfChanged(true);
        wakeIdleLoop();
      },
      selectCombatTargetPart: (partId: CombatPartId) => {
        if (!combatState.active) return;
        setTargetFocusPart(combatState, partId);
        emitCombatHudIfChanged(true);
        wakeIdleLoop();
      },
      fireLockedIonCannon: () => {
        audio.unlock();
        if (combatState.active) {
          glbArmaments.getMuzzleWorld(muzzleWorldScratch);
          const lockAim = computeLockOnAimSolution(
            combatState,
            [muzzleWorldScratch.x, muzzleWorldScratch.y, muzzleWorldScratch.z],
            mechaCombatGroup.rotation.y
          );
          if (lockAim) {
            cannonPitchRef.current = lockAim.pitchDeg;
            cannonYawRef.current = lockAim.yawDeg;
            aimPreviewHoldTimer = 2.6;
            onChangeCannonAimRef.current?.(lockAim.pitchDeg, lockAim.yawDeg);
          }
        }
        requestGlbCombatAction('cannon');
      },
      triggerCombatGuard: () => {
        if (!combatState.active) return;
        audio.unlock();
        const activated = triggerCombatGuard(combatState);
        if (activated) {
          cameraTrauma = Math.max(cameraTrauma, 0.25);
          audio.triggerMatrixResonance();
        }
        emitCombatHudIfChanged(true);
        wakeIdleLoop();
      },
      triggerCombatOverdrive: () => {
        if (!combatState.active) return;
        audio.unlock();
        const res = triggerCombatOverdriveBurst(combatState, [
          0,
          mechaCombatGroup.position.y + 3.0,
          mechaCombatGroup.position.z,
        ]);
        if (res.fired) {
          requestGlbCombatAction('beam');
          cameraTrauma = Math.max(cameraTrauma, 0.85);
          hitstopTimer = Math.max(hitstopTimer, 0.06);
          if (res.impactPoint) {
            aaaVfx.triggerPlasmaDetonationAt(
              res.impactPoint[0],
              res.impactPoint[1],
              res.impactPoint[2],
              1.45
            );
          }
          audio.triggerHeavyImpact(1.55);
        }
        emitCombatHudIfChanged(true);
        wakeIdleLoop();
      },
      resetCombatEncounter: () => {
        if (!combatState.active) return;
        resetCombatArena(combatState, 0, mechaCombatGroup.position.z, false);
        emitCombatHudIfChanged(true);
        wakeIdleLoop();
      },
      setMuted: (muted: boolean) => {
        audio.setMuted(muted);
      },
      unlockAudio: () => {
        audio.unlock();
      },
    };

    // Keyboard combat & camera hotkeys on window for AAA action responsiveness
    const onKeyDown = (ev: KeyboardEvent) => {
      const target = ev.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'SELECT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;

      switch (ev.code) {
        case 'Space':
          ev.preventDefault();
          engineHandleRef.current?.triggerAutoTransform();
          break;
        case 'KeyE':
          ev.preventDefault();
          requestGlbCombatAction('melee');
          break;
        case 'KeyF':
          ev.preventDefault();
          if (combatState.active) {
            engineHandleRef.current?.fireLockedIonCannon();
          } else {
            requestGlbCombatAction('cannon');
          }
          break;
        case 'KeyG':
          ev.preventDefault();
          requestGlbCombatAction('slam');
          break;
        case 'KeyQ':
          ev.preventDefault();
          requestGlbCombatAction('beam');
          break;
        case 'BracketLeft':
          ev.preventDefault();
          engineHandleRef.current?.setCannonAim(cannonPitchRef.current - 6, cannonYawRef.current);
          break;
        case 'BracketRight':
          ev.preventDefault();
          engineHandleRef.current?.setCannonAim(cannonPitchRef.current + 6, cannonYawRef.current);
          break;
        case 'Semicolon':
          ev.preventDefault();
          engineHandleRef.current?.setCannonAim(cannonPitchRef.current, cannonYawRef.current + 8);
          break;
        case 'Quote':
          ev.preventDefault();
          engineHandleRef.current?.setCannonAim(cannonPitchRef.current, cannonYawRef.current - 8);
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', onKeyDown);

    // Expose deterministic audit hook for automated verification
    (window as unknown as { __TRANSFORMIUM_AUDIT__?: () => unknown }).__TRANSFORMIUM_AUDIT__ = () => ({
      shardCount: SHARD_COUNT,
      ready: Boolean(formA && formB && swarm),
      progress: Number(progress.toFixed(4)),
      flowMode: flowModeRef.current,
      cameraHeight: Number(camera.position.y.toFixed(3)),
      cameraFov: Number(camera.fov.toFixed(2)),
      cannonPitchDeg: cannonPitchRef.current,
      cannonYawDeg: cannonYawRef.current,
      exposure: renderer.toneMappingExposure,
      bloom: bloomPass
        ? {
            threshold: bloomPass.threshold,
            strength: bloomPass.strength,
            radius: bloomPass.radius,
          }
        : { threshold: 0.88, strength: 0.38, radius: 0.35 },
      formABounds: formA ? formA.boundsSize.toArray().map((n) => Number(n.toFixed(2))) : null,
      formBBounds: formB ? formB.boundsSize.toArray().map((n) => Number(n.toFixed(2))) : null,
      armamentsVisible: glbArmaments.root.visible,
      aaaVfx: aaaVfx.getAuditSnapshot(),
      combat: buildCombatHudSnapshot(combatState),
      isRecording,
      cameraPreset,
      lastSheetGenerated: Boolean(lastSheetUrl),
      lastVideoGenerated: Boolean(lastBlobUrl),
      scrubTo: (p: number) => engineHandleRef.current?.scrubTo(p),
      setCannonAim: (pitchDeg: number, yawDeg: number) =>
        engineHandleRef.current?.setCannonAim(pitchDeg, yawDeg),
      setCameraPreset: (preset: TransformiumCameraPreset) =>
        engineHandleRef.current?.setCameraPreset(preset),
      selectPreset: (slot: 'A' | 'B', presetId: string) =>
        engineHandleRef.current?.selectPreset(slot, presetId),
      triggerHeavyMelee: () => engineHandleRef.current?.triggerHeavyMelee(),
      triggerChargedIonCannon: () => engineHandleRef.current?.triggerChargedIonCannon(),
      triggerGroundSlam: () => engineHandleRef.current?.triggerGroundSlam(),
      triggerHyperBeam: () => engineHandleRef.current?.triggerHyperBeam(),
      setCombatMode: (enabled: boolean) => engineHandleRef.current?.setCombatMode(enabled),
      fireLockedIonCannon: () => engineHandleRef.current?.fireLockedIonCannon(),
      triggerCombatGuard: () => engineHandleRef.current?.triggerCombatGuard(),
      triggerCombatOverdrive: () => engineHandleRef.current?.triggerCombatOverdrive(),
    });

    // Resize handling
    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      composer?.setSize(w, h);
      const ratio = renderer.getPixelRatio();
      if (fxaaPass) {
        fxaaPass.material.uniforms['resolution'].value.set(1 / (w * ratio), 1 / (h * ratio));
      }
      if (bloomPass) {
        bloomPass.resolution.set(Math.max(1, w), Math.max(1, h));
      }
      renderFrame();
    };
    window.addEventListener('resize', onResize);

    // Software-WebGL fence-paced loop vs GPU 60fps loop + EMA adaptive LOD governor
    let lastClockMs = performance.now();
    let gpuFrameEmaMs = 16.6;
    let adaptiveSwarmLod = 1.0;

    const afterDraw = (cb: () => void, pauseMs: number) => {
      fencePolling = true;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync ? gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0) : null;
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameTimerId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          fencePolling = false;
          const delay = wakeAfterFence ? 8 : pauseMs;
          wakeAfterFence = false;
          frameTimerId = window.setTimeout(cb, delay);
        }
      };
      frameTimerId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const rawMs = Math.max(1, nowMs - lastClockMs);
      const rawDt = rawMs / 1000;
      lastClockMs = nowMs;
      if (!isSoftwareGl && rawMs < 250) {
        gpuFrameEmaMs = gpuFrameEmaMs * 0.88 + rawMs * 0.12;
        if (progress > 0.01 && progress < 0.99 && swarm) {
          const targetLod = gpuFrameEmaMs > 24 ? 0.55 : gpuFrameEmaMs > 19.5 ? 0.78 : 1.0;
          adaptiveSwarmLod += (targetLod - adaptiveSwarmLod) * 0.14;
          swarm.setAdaptivePerformanceFactor(adaptiveSwarmLod);
        }
      }
      const dt = clamp(rawDt, 0.004, isSoftwareGl ? 0.42 : 0.033);
      elapsedSec += dt;
      hitstopTimer = Math.max(0, hitstopTimer - dt);
      const simDt = hitstopTimer > 0 ? 0 : dt;

      if (isRecording) {
        recordElapsed = Math.max(0, (nowMs - recordStartMs) / 1000);
        const dirState = evaluateDirectorScript(recordElapsed);

        camera.position.set(
          dirState.cameraPos[0],
          dirState.cameraPos[1],
          dirState.cameraPos[2]
        );
        controls.target.set(
          dirState.cameraTarget[0],
          dirState.cameraTarget[1],
          dirState.cameraTarget[2]
        );
        if (Math.abs(camera.fov - dirState.fov) > 0.02) {
          camera.fov = dirState.fov;
          camera.updateProjectionMatrix();
        }
        camera.lookAt(controls.target);

        const shouldFireLanding = dirState.triggerLandingBurst && !landingBurstFiredInRecord;
        if (shouldFireLanding) {
          landingBurstFiredInRecord = true;
          audio.triggerHeavyImpact(1.25);
        }

        applySceneAtProgress(dirState.progress, dt, shouldFireLanding);

        if (telemetryRefs.current.phaseReadout) {
          telemetryRefs.current.phaseReadout.textContent = dirState.phaseLabel;
        }
        if (telemetryRefs.current.recordTimerReadout) {
          telemetryRefs.current.recordTimerReadout.textContent = `${Math.min(6.0, recordElapsed).toFixed(2)}s / 6.00s`;
        }

        if (recordElapsed >= 6.0) {
          finishRecording();
        }
      } else {
        // Advance AAA combat timers (frozen cleanly during 45~60ms sim-level Hitstop!)
        if (meleeComboTimer > 0) {
          meleeComboTimer += simDt;
          if (meleeComboTimer >= HEAVY_MELEE_COMBO_DURATION_SEC) {
            meleeComboTimer = 0;
          }
        }
        if (cannonBlastTimer > 0) {
          cannonBlastTimer += simDt;
          if (cannonBlastTimer >= HEAVY_CANNON_BLAST_DURATION_SEC) {
            cannonBlastTimer = 0;
          }
        }
        if (groundSlamTimer > 0) {
          groundSlamTimer += simDt;
          if (groundSlamTimer >= GLB_GROUND_SLAM_DURATION_SEC) {
            groundSlamTimer = 0;
          }
        }
        if (hyperBeamTimer > 0) {
          hyperBeamTimer += simDt;
          if (hyperBeamTimer >= GLB_HYPER_BEAM_DURATION_SEC) {
            hyperBeamTimer = 0;
          }
        }

        // Interactive or Auto-Transform mode
        let nextP = progress;
        if (targetProgress !== null) {
          const activeDur = combatFastSnap ? 1.05 : Math.max(0.4, durationRef.current);
          const step = dt / activeDur;
          if (Math.abs(targetProgress - progress) <= step) {
            nextP = targetProgress;
            if (targetProgress === 1) {
              cameraTrauma = Math.max(cameraTrauma, 0.55);
              if (pendingCombatAction) {
                const queued = pendingCombatAction;
                pendingCombatAction = null;
                combatFastSnap = false;
                startCombatActionNow(queued);
              }
            }
            targetProgress = null;
            combatFastSnap = false;
          } else {
            nextP = progress + Math.sign(targetProgress - progress) * step;
          }
        }

        applySceneAtProgress(nextP, simDt > 0 ? simDt : 0.0001, false);

        aimPreviewHoldTimer = Math.max(0, aimPreviewHoldTimer - dt);

        // Smoothly adjust cinema framing across all 4 presets (+ Sky-Slam orbital tracking!)
        cameraTrauma = Math.max(0, cameraTrauma - dt * 1.8);
        if (!userOrbiting && groundSlamTimer > 0) {
          const uSlamCam = clamp01(groundSlamTimer / GROUND_SLAM_DURATION_SEC);
          const gsCamState = computeGroundSlamKinematics(uSlamCam);
          const skyShot = evaluateSkySlamCameraShot(
            { pos: [3.15, 0.98, 6.35], target: [0, 2.25, 0], fov: 42, rollRad: 0 },
            gsCamState,
            uSlamCam,
            0,
            mechaCombatGroup.position.z
          );
          controls.target.x = THREE.MathUtils.damp(controls.target.x, skyShot.target[0], 11.5, dt);
          controls.target.y = THREE.MathUtils.damp(controls.target.y, skyShot.target[1], 11.5, dt);
          controls.target.z = THREE.MathUtils.damp(controls.target.z, skyShot.target[2], 11.5, dt);
          camera.position.x = THREE.MathUtils.damp(camera.position.x, skyShot.pos[0], 11.0, dt);
          camera.position.y = Math.max(
            0.42,
            THREE.MathUtils.damp(camera.position.y, skyShot.pos[1], 11.0, dt) +
              Math.sin(elapsedSec * 48.0) * 0.11 * cameraTrauma * cameraTrauma
          );
          camera.position.z = THREE.MathUtils.damp(camera.position.z, skyShot.pos[2], 11.0, dt);
          const nextFov = THREE.MathUtils.damp(camera.fov, skyShot.fov, 9.0, dt);
          if (Math.abs(camera.fov - nextFov) > 0.03) {
            camera.fov = nextFov;
            camera.updateProjectionMatrix();
          }
          camera.lookAt(controls.target);
        } else if (!userOrbiting) {
          const shot = evaluateGlbPresetShot(cameraPreset, progress, elapsedSec);
          const skyAimFactor = clamp01((cannonPitchRef.current - 5) / 40);
          const desiredCamY =
            shot.pos[1] +
            Math.sin(elapsedSec * 24.0) * 0.007 * (1 - progress) +
            Math.sin(elapsedSec * 46.0) * 0.11 * cameraTrauma * cameraTrauma;
          const recoilCamX = Math.cos(elapsedSec * 52.0) * 0.08 * cameraTrauma * cameraTrauma;

          controls.target.x = THREE.MathUtils.damp(controls.target.x, shot.target[0], 6.5, dt);
          controls.target.y = THREE.MathUtils.damp(
            controls.target.y,
            shot.target[1] + mechaCombatGroup.position.y * 0.45 + skyAimFactor * 1.5,
            6.5,
            dt
          );
          controls.target.z = THREE.MathUtils.damp(
            controls.target.z,
            shot.target[2] + mechaCombatGroup.position.z * 0.35,
            6.5,
            dt
          );
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            shot.pos[0] + recoilCamX,
            6.5,
            dt
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            shot.pos[2] + skyAimFactor * 1.25,
            6.5,
            dt
          );
          camera.position.y = Math.max(
            0.38,
            THREE.MathUtils.damp(camera.position.y, desiredCamY, 8.0, dt)
          );
          const desiredFov = clamp(shot.fov + activeCombatFovKick + skyAimFactor * 4.5, 34, 56);
          const nextFov = THREE.MathUtils.damp(camera.fov, desiredFov, 9.0, dt);
          if (Math.abs(camera.fov - nextFov) > 0.03) {
            camera.fov = nextFov;
            camera.updateProjectionMatrix();
          }
          controls.update();
          if (camera.position.y < 0.28) {
            camera.position.y = 0.28;
          }
          if (cameraPreset === 'hero_low') {
            camera.position.y = clamp(camera.position.y, 0.76, 2.05);
          }
          camera.lookAt(controls.target);
        } else {
          controls.update();
          if (camera.position.y < 0.28) {
            camera.position.y = 0.28;
          }
        }
        container.dataset.cameraPreset = cameraPreset;
      }

      // Advance custom-GLSL weapon VFX on real dt & sync subsurface crater guard!
      aaaVfx.update(dt, elapsedSec, camera);
      const vfxSnap = aaaVfx.getAuditSnapshot();
      envVfx.setCraterSubsurfaceMode(vfxSnap.craterDepthMeters > 0.05);

      // Step Live Cybertron Combat Arena in .GLB mode
      if (combatState.active && !isRecording) {
        const isEvading = groundSlamTimer > 0 || meleeComboTimer > 0;
        const stepRes = stepCombatArena(
          combatState,
          dt,
          elapsedSec,
          0,
          mechaCombatGroup.position.y,
          mechaCombatGroup.position.z,
          isEvading,
          false
        );
        if (stepRes.counterParried) {
          cameraTrauma = Math.max(cameraTrauma, 0.55);
          hitstopTimer = Math.max(hitstopTimer, 0.048);
          aaaVfx.triggerPlasmaDetonationAt(0, mechaCombatGroup.position.y + 2.4, mechaCombatGroup.position.z + 2.0, 1.15);
          audio.triggerHeavyImpact(1.2);
        } else if (stepRes.playerDamaged) {
          cameraTrauma = Math.max(cameraTrauma, 0.32);
        }
        combatRig.syncFromState(
          combatState,
          elapsedSec,
          0,
          mechaCombatGroup.position.y,
          mechaCombatGroup.position.z
        );
        emitCombatHudIfChanged();
      } else {
        combatRig.syncFromState(combatState, elapsedSec, 0, 0, 0);
      }

      if (isSoftwareGl) {
        const hasActiveCombatOrVfx =
          combatState.active ||
          meleeComboTimer > 0 ||
          cannonBlastTimer > 0 ||
          groundSlamTimer > 0 ||
          hyperBeamTimer > 0 ||
          aimPreviewHoldTimer > 0.05 ||
          vfxSnap.chargeActive ||
          vfxSnap.hyperBeamActive ||
          vfxSnap.activeRailSlugs > 0 ||
          vfxSnap.activeDetonations > 0 ||
          vfxSnap.activeCleaveWaves > 0 ||
          vfxSnap.craterDepthMeters > 0.02;
        const isAnimating =
          isRecording ||
          targetProgress !== null ||
          hasActiveCombatOrVfx ||
          cameraTrauma > 0.02 ||
          (!userOrbiting && cameraPreset === 'orbit_360');
        if (isAnimating || swDirtyFrames > 0) {
          if (!isAnimating) swDirtyFrames--;
          renderFrame();
          const swDelay = isRecording ? 45 : hasActiveCombatOrVfx ? 75 : isAnimating ? 95 : 180;
          afterDraw(tick, swDelay);
        } else {
          frameTimerId = window.setTimeout(tick, 180);
        }
      } else {
        renderFrame();
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      clearTimeout(frameTimerId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      if (mediaRecorder && mediaRecorder.state !== 'inactive') {
        mediaRecorder.stop();
      }
      if (lastBlobUrl) URL.revokeObjectURL(lastBlobUrl);
      controls.dispose();
      if (swarm) swarm.dispose();
      if (bakedTextures) bakedTextures.dispose();
      if (formA) formA.dispose();
      if (formB) formB.dispose();
      glbArmaments.dispose();
      combatRig.dispose();
      aaaVfx.dispose();
      envVfx.dispose();
      audio.dispose();
      composer?.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [engineHandleRef, telemetryRefs]);

  return (
    <div
      ref={mountRef}
      data-testid="transformium-canvas-root"
      className="absolute inset-0 w-full h-full overflow-hidden"
    />
  );
}
