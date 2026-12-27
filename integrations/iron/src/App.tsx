import {isZhuKey} from './forge/zhuqueActions';
import {isPteraKey} from './forge/pteranodonActions';
import {isAlloKey} from './forge/allosaurusActions';
import {isDiloKey} from './forge/dilophosaurusActions';
import {isParaKey} from './forge/parasaurolophusActions';
import {isAnkyloKey} from './forge/ankylosaurusActions';
import {isSpinoKey} from './forge/spinosaurusActions';
import {isNativeRaptorKey} from './forge/velociraptorActions';
import {isBrachioViewportKey} from './forge/brachiosaurusActions';
import {suppressSilkRepeat} from './forge/spiderSilkStance';
import {suppressGrimRepeat} from './forge/grimlockCommandStance';
import {suppressDevRepeat} from './forge/devastatorHydraulics';
import {suppressSuperionRepeat} from './forge/superionVectorFlight';
import {suppressBeeRepeat} from './forge/bumblebeeScoutActions';
import {suppressOpRepeat} from './forge/optimusRoadActions';
import {crabForgeCombatShortcut} from './forge/crabForgeActions';
import {octopusCombatShortcut} from './forge/octopusForgeActions';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { shouldDispatchLegacyGuardV,shouldDispatchStegoGuardKey } from './forge/stegoForgeActions';
import { DragEvent, useCallback, useEffect, useRef, useState } from 'react';
import {
  SlotAssetSummary,
  TelemetryDomRefs,
  TransformiumCameraPreset,
  TransformiumEngineHandle,
  TransformiumViewport,
  ViewportStatusPatch,
} from './components/TransformiumViewport';
import { DirectorHud } from './components/DirectorHud';
import {
  CybertronForgeHandle,
  CybertronForgeViewport,
  ForgeCameraPreset,
  ForgeTelemetryRefs,
} from './components/CybertronForgeViewport';
import { AppEngineVersion, CybertronForgeHud } from './components/CybertronForgeHud';
import { isForgeRosterKeyTarget } from './components/forgeRosterKeys';
import { EngineeringLabDrawer } from './components/EngineeringLabDrawer';
import { AdamskBehaviorPilot } from './components/AdamskBehaviorPilot';
import { initialForgeCharacter } from './paleo/paleoIntegration';
import type { PilotCommand } from './engine/behaviorPilot';
import { FlowFieldMode } from './engine/transformiumMath';
import { type AerialAtmosphereTheme } from './engine/stratosphereAerialBiome';
import { type CombatHudSnapshot, type CombatPartId } from './engine/cybertronCombatEngine';
import {
  CANNON_DEFAULT_PITCH_DEG,
  CANNON_DEFAULT_YAW_DEG,
  SignatureGroupId,
} from './forge/forgeKinematics';
import { CybertronCharacterId } from './forge/forgeCharacters';
import {
  DEFAULT_ENGINEERING_LAB_STATE,
  EngineeringLabState,
  MultibodyTelemetryRingBuffer,
  OPTICAL_PRESET_TABLE,
  OpticalPresetId,
} from './forge/caeAndPhysicsLab';

function getInitialEngineVersion(): AppEngineVersion {
  if (typeof window === 'undefined') return 'cybertron_forge_514';
  const param = new URLSearchParams(window.location.search).get('engine');
  if (param === 'glb' || param === 'transformium' || param === 'transformium_glb') {
    return 'transformium_glb';
  }
  return 'cybertron_forge_514';
}

export default function App() {
  const [engineVersion, setEngineVersion] = useState<AppEngineVersion>(getInitialEngineVersion);
  const [hudHidden, setHudHidden] = useState(false);
  const [forgeRosterOpen, setForgeRosterOpen] = useState(false);
  const [forgeRosterHost, setForgeRosterHost] = useState<HTMLElement | null>(null);
  const visibleForgeRoster = forgeRosterOpen && !hudHidden && engineVersion === 'cybertron_forge_514';
  const [muted, setMuted] = useState(true);
  const mutedRef = useRef(true);

  // Shared Angle-Adjustable Heavy Ion Rail-Cannon State (Pitch [-25°..+45°], Yaw [-45°..+45°])
  const [cannonPitchDeg, setCannonPitchDeg] = useState<number>(CANNON_DEFAULT_PITCH_DEG);
  const [cannonYawDeg, setCannonYawDeg] = useState<number>(CANNON_DEFAULT_YAW_DEG);

  // Engine A (Transformium .GLB 48,000 Shards) State
  const [ready, setReady] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState<string | null>(
    '正在通过 GLTFLoader + DRACOLoader 初始化双形态真实 .glb 资产...'
  );
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [lastRecordedUrl, setLastRecordedUrl] = useState<string | null>(null);
  const [lastContactSheetUrl, setLastContactSheetUrl] = useState<string | null>(null);

  const [flowMode, setFlowMode] = useState<FlowFieldMode>('galvatron_torus');
  const [durationSec, setDurationSec] = useState<number>(2.8);
  const [glbCamPreset, setGlbCamPreset] = useState<TransformiumCameraPreset>('hero_low');

  const [slotAPresetId, setSlotAPresetId] = useState<string>(
    () => new URLSearchParams(window.location.search).get('formA') || 'ferrari'
  );
  const [slotBPresetId, setSlotBPresetId] = useState<string>(
    () => new URLSearchParams(window.location.search).get('formB') || 'xbot_prime'
  );
  const [slotASummary, setSlotASummary] = useState<SlotAssetSummary | null>(null);
  const [slotBSummary, setSlotBSummary] = useState<SlotAssetSummary | null>(null);

  const engineHandleRef = useRef<TransformiumEngineHandle | null>(null);
  const telemetryRefs = useRef<TelemetryDomRefs>({
    scrubberInput: null,
    progressReadout: null,
    phaseReadout: null,
    recordTimerReadout: null,
  });

  // Engine B (Cybertron Forge 2,480-Part Conserved Multi-Character Roster + CAE Engineering Lab) State
  const [forgeCharacterId, setForgeCharacterId] = useState<CybertronCharacterId>(() => initialForgeCharacter(window.location.search));
  const [paleoAppearance, setPaleoAppearance] = useState(false);
  const [paleoAppearanceActive, setPaleoAppearanceActive] = useState(false);
  const [forgeSpeedMult, setForgeSpeedMult] = useState<number>(1.0);
  const [xrayGroup, setXrayGroup] = useState<SignatureGroupId | null>(null);
  const [forgeCamPreset, setForgeCamPreset] = useState<ForgeCameraPreset>('hero_low');
  const [cameraLockTarget, setCameraLockTarget] = useState<boolean>(true);
  const [flightMode, setFlightMode] = useState<boolean>(false);
  const [flightSkyTheme, setFlightSkyTheme] = useState<AerialAtmosphereTheme | null>(null);
  const [combatMode, setCombatMode] = useState<boolean>(false);
  const [combatHud, setCombatHud] = useState<CombatHudSnapshot | null>(null);
  const [tacticalScannerEnabled, setTacticalScannerEnabled] = useState<boolean>(false);
  const [forgeShowcaseActive, setForgeShowcaseActive] = useState<boolean>(false);
  const [forgeIntroActive, setForgeIntroActive] = useState<boolean>(false);
  const [labOpen, setLabOpen] = useState<boolean>(false);
  const [labState, setLabState] = useState<EngineeringLabState>(DEFAULT_ENGINEERING_LAB_STATE);
  const [lockToastText, setLockToastText] = useState<string | null>(null);

  const forgeHandleRef = useRef<CybertronForgeHandle | null>(null);
  const telemetryBufferRef = useRef<MultibodyTelemetryRingBuffer>(
    new MultibodyTelemetryRingBuffer()
  );
  const probeTooltipRef = useRef<HTMLDivElement | null>(null);
  const lockToastTimerRef = useRef<number>(0);
  const forgeTelemetryRefs = useRef<ForgeTelemetryRefs>({
    scrubberInput: null,
    progressReadout: null,
    speedReadout: null,
    phaseReadout: null,
  });

  const handlePatchLabState = useCallback((patch: Partial<EngineeringLabState>) => {
    setLabState((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectOpticalPreset = useCallback((presetId: OpticalPresetId) => {
    const p = OPTICAL_PRESET_TABLE[presetId];
    setLabState((prev) => ({
      ...prev,
      opticalPreset: presetId,
      exposure: p.exposure,
      bloomStrength: p.bloomStrength,
      bloomThreshold: p.bloomThreshold,
      anamorphicStreak: p.anamorphicStreak,
      motionBlur: p.motionBlur,
    }));
  }, []);

  const handleResetLabDefaults = useCallback(() => {
    setLabState(DEFAULT_ENGINEERING_LAB_STATE);
    forgeHandleRef.current?.setAnomalyBehaviorMode(
      DEFAULT_ENGINEERING_LAB_STATE.anomalyBehaviorMode,
      DEFAULT_ENGINEERING_LAB_STATE.anomalyBehaviorIntensity
    );
  }, []);

  const handleToggleLabOpen = useCallback(() => {
    setLabOpen((prev) => !prev);
  }, []);

  const handleTransformationLocked = useCallback((characterName: string) => {
    window.clearTimeout(lockToastTimerRef.current);
    setLockToastText(`【${characterName}】完全体觉醒 · 2,480 件纳米装甲咬合锁定！`);
    lockToastTimerRef.current = window.setTimeout(() => {
      setLockToastText(null);
    }, 2600);
  }, []);

  useEffect(() => {
    window.clearTimeout(lockToastTimerRef.current);
    setLockToastText(null);
  }, [forgeCharacterId]);

  useEffect(() => {
    return () => window.clearTimeout(lockToastTimerRef.current);
  }, []);

  const handleChangeForgeCharacter = useCallback((nextChar: CybertronCharacterId) => {
    setForgeCharacterId(nextChar);
    setXrayGroup(null);
    setLockToastText(null);
    forgeHandleRef.current?.setCharacter(nextChar);
  }, []);

  const handleChangeCannonAim = useCallback((pitchDeg: number, yawDeg: number) => {
    setCannonPitchDeg(pitchDeg);
    setCannonYawDeg(yawDeg);
    engineHandleRef.current?.setCannonAim(pitchDeg, yawDeg);
    forgeHandleRef.current?.setCannonAim(pitchDeg, yawDeg);
  }, []);

  const handleChangeEngineVersion = useCallback(
    (nextVer: AppEngineVersion) => {
      if (engineVersion === nextVer) return;
      engineHandleRef.current?.setMuted(true);
      forgeHandleRef.current?.setMuted(true);
      mutedRef.current = true;
      setMuted(true);
      setForgeRosterOpen(false);
      setEngineVersion(nextVer);
      if (nextVer === 'transformium_glb') {
        setReady(false);
        setIsRecording(false);
        setErrorMessage(null);
        setLoadingMessage('正在通过 GLTFLoader + DRACOLoader 初始化双形态真实 .glb 资产...');
      } else {
        setXrayGroup(null);
        setForgeShowcaseActive(false);
      }
    },
    [engineVersion]
  );

  const handleStatusPatch = useCallback((patch: ViewportStatusPatch) => {
    if (patch.loadingMessage !== undefined) setLoadingMessage(patch.loadingMessage);
    if (patch.errorMessage !== undefined) setErrorMessage(patch.errorMessage);
    if (patch.ready !== undefined) setReady(patch.ready);
    if (patch.isRecording !== undefined) setIsRecording(patch.isRecording);
    if (patch.lastRecordedUrl !== undefined) setLastRecordedUrl(patch.lastRecordedUrl);
    if (patch.lastContactSheetUrl !== undefined) setLastContactSheetUrl(patch.lastContactSheetUrl);
    if (patch.slotASummary !== undefined) setSlotASummary(patch.slotASummary);
    if (patch.slotBSummary !== undefined) setSlotBSummary(patch.slotBSummary);
    if (patch.slotAPresetId !== undefined) setSlotAPresetId(patch.slotAPresetId);
    if (patch.slotBPresetId !== undefined) setSlotBPresetId(patch.slotBPresetId);
  }, []);

  const handleToggleMute = useCallback(() => {
    const handle = engineVersion === 'transformium_glb' ? engineHandleRef.current : forgeHandleRef.current;
    if (!handle) return;
    const next = !mutedRef.current;
    mutedRef.current = next;
    // Enable within this gesture, never from a mount, an automatic effect, or a renderer callback.
    handle.setMuted(next);
    setMuted(next);
  }, [engineVersion]);

  const handleToggleHudHidden = useCallback(() => {
    setHudHidden((prev) => !prev);
  }, []);

  const handleToggleCameraLockTarget = useCallback(() => {
    setCameraLockTarget((prev) => !prev);
  }, []);

  const handleToggleFlightMode = useCallback(() => {
    setFlightMode((prev) => !prev);
  }, []);

  const handleSelectFlightSkyTheme = useCallback((theme: AerialAtmosphereTheme) => {
    setFlightSkyTheme(theme);
  }, []);

  const handleTriggerFlightBoost = useCallback(() => {
    forgeHandleRef.current?.triggerFlightBoost();
  }, []);

  const handleToggleCombatMode = useCallback(() => {
    setCombatMode((prev) => !prev);
  }, []);

  const handleCycleCombatTarget = useCallback(() => {
    if (engineVersion === 'transformium_glb') {
      engineHandleRef.current?.cycleCombatTarget();
    } else {
      forgeHandleRef.current?.cycleCombatTarget();
    }
  }, [engineVersion]);

  const handleSelectCombatTargetPart = useCallback(
    (partId: CombatPartId) => {
      if (engineVersion === 'transformium_glb') {
        engineHandleRef.current?.selectCombatTargetPart(partId);
      } else {
        forgeHandleRef.current?.selectCombatTargetPart(partId);
      }
    },
    [engineVersion]
  );

  const handleFireLockedIonCannon = useCallback(() => {
    if (engineVersion === 'transformium_glb') {
      engineHandleRef.current?.fireLockedIonCannon();
    } else {
      forgeHandleRef.current?.fireLockedIonCannon();
    }
  }, [engineVersion]);

  const handleTriggerCombatGuard = useCallback(() => {
    if (engineVersion === 'transformium_glb') {
      engineHandleRef.current?.triggerCombatGuard();
    } else {
      forgeHandleRef.current?.triggerCombatGuard();
    }
  }, [engineVersion]);

  const handleTriggerCombatOverdrive = useCallback(() => {
    if (engineVersion === 'transformium_glb') {
      engineHandleRef.current?.triggerCombatOverdrive();
    } else {
      forgeHandleRef.current?.triggerCombatOverdrive();
    }
  }, [engineVersion]);

  const handleResetCombatEncounter = useCallback(() => {
    if (engineVersion === 'transformium_glb') {
      engineHandleRef.current?.resetCombatEncounter();
    } else {
      forgeHandleRef.current?.resetCombatEncounter();
    }
  }, [engineVersion]);

  const handleToggleTacticalScanner = useCallback(() => {
    setTacticalScannerEnabled((prev) => !prev);
  }, []);

  // Global keyboard shortcuts: H (hide UI), E (Engineering Lab Drawer), M (mute), Space (tap transform / hold 0.1x Bullet-Time), R (reset hero cam)
  useEffect(() => {
    let spaceDownMs = 0;
    let spaceHoldTimer = 0;
    let spaceEnteredBulletTime = false;

    const onKeyDown = (e: KeyboardEvent) => {
      if (isForgeRosterKeyTarget(e.target)) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'SELECT' || tag === 'INPUT' || tag === 'TEXTAREA') {
        if (e.code !== 'KeyH' && e.code !== 'KeyE') return;
      }

      // The role viewport owns these event codes, including aliases; never dispatch a second global guard/charge.
      if(isZhuKey(engineVersion,forgeCharacterId,e.code)||isPteraKey(engineVersion,forgeCharacterId,e.code)||isAlloKey(engineVersion,forgeCharacterId,e.code)||isDiloKey(engineVersion,forgeCharacterId,e.code)||isParaKey(engineVersion,forgeCharacterId,e.code)||isAnkyloKey(engineVersion,forgeCharacterId,e.code)||isSpinoKey(engineVersion,forgeCharacterId,e.code)||isNativeRaptorKey(engineVersion,forgeCharacterId,e.code)||isBrachioViewportKey(engineVersion,forgeCharacterId,e.code))return;
      if(engineVersion==='cybertron_forge_514'&&forgeCharacterId==='skydragon'){
        if(e.repeat&&/^Key[LRTFXUBVJGQOCK]$/.test(e.code)){e.preventDefault();return;}
        if(e.code==='KeyB'){e.preventDefault();handleTriggerFlightBoost();return;}
        if(e.code==='KeyU'&&combatMode){e.preventDefault();handleTriggerCombatGuard();return;}
        if(e.code==='KeyO'&&combatMode){e.preventDefault();handleTriggerCombatOverdrive();return;}
        if(e.code==='KeyV')return; // viewport owns the native lateral movement
      }
      if(engineVersion==='cybertron_forge_514'&&(suppressSilkRepeat(forgeCharacterId,e.code,e.repeat)||suppressGrimRepeat(forgeCharacterId,e.code,e.repeat)||suppressDevRepeat(forgeCharacterId,e.code,e.repeat)||suppressSuperionRepeat(forgeCharacterId,e.code,e.repeat)||suppressBeeRepeat(forgeCharacterId,e.code,e.repeat)||suppressOpRepeat(forgeCharacterId,e.code,e.repeat))){e.preventDefault();return;}
      const octopusShortcut=octopusCombatShortcut(engineVersion,forgeCharacterId,combatMode,e.code);
      const crabShortcut=crabForgeCombatShortcut(engineVersion,forgeCharacterId,combatMode,e.code);
      if (e.code === 'KeyH') {
        e.preventDefault();
        handleToggleHudHidden();
      } else if (e.code === 'KeyE' && engineVersion === 'cybertron_forge_514') {
        e.preventDefault();
        handleToggleLabOpen();
      } else if (e.code === 'KeyN' && engineVersion === 'cybertron_forge_514') {
        e.preventDefault();
        handleToggleTacticalScanner();
      } else if (e.code === 'KeyL' && engineVersion === 'cybertron_forge_514') {
        e.preventDefault();
        if(!e.repeat||(forgeCharacterId!=='j_stegosaurus'&&forgeCharacterId!=='m_octopus'&&forgeCharacterId!=='m_crab'&&forgeCharacterId!=='cyber_falcon'&&forgeCharacterId!=='b_rhino'&&forgeCharacterId!=='b_shark'&&forgeCharacterId!=='b_scorpion'&&forgeCharacterId!=='b_bat'&&forgeCharacterId!=='b_elephant'&&forgeCharacterId!=='b_chameleon'&&forgeCharacterId!=='m_jellyfish'&&forgeCharacterId!=='j_triceratops'&&forgeCharacterId!=='i_dragonfly'&&forgeCharacterId!=='b_crocodile'&&forgeCharacterId!=='optimus'))handleToggleFlightMode();
      } else if (e.code === 'KeyB' && engineVersion === 'cybertron_forge_514' && (flightMode||forgeCharacterId==='grimlock'||forgeCharacterId==='spider'||forgeCharacterId==='optimus')) {
        e.preventDefault();
        if(!e.repeat||(forgeCharacterId!=='j_stegosaurus'&&forgeCharacterId!=='m_octopus'&&forgeCharacterId!=='m_crab'&&forgeCharacterId!=='cyber_falcon'&&forgeCharacterId!=='b_rhino'&&forgeCharacterId!=='b_shark'&&forgeCharacterId!=='b_scorpion'&&forgeCharacterId!=='b_bat'&&forgeCharacterId!=='b_elephant'&&forgeCharacterId!=='b_chameleon'&&forgeCharacterId!=='m_jellyfish'&&forgeCharacterId!=='j_triceratops'&&forgeCharacterId!=='i_dragonfly'&&forgeCharacterId!=='b_crocodile'&&forgeCharacterId!=='optimus'))handleTriggerFlightBoost();
      } else if (e.code === 'KeyK') {
        e.preventDefault();
        if(!e.repeat||forgeCharacterId!=='optimus'&&forgeCharacterId!=='bumblebee')handleToggleCombatMode();
      } else if (e.code === 'Tab' && combatMode) {
        e.preventDefault();
        handleCycleCombatTarget();
      } else if ((e.code === 'KeyV' && !(engineVersion==='cybertron_forge_514'&&(forgeCharacterId==='m_octopus'||forgeCharacterId==='m_crab'||forgeCharacterId==='cyber_falcon'||forgeCharacterId==='b_rhino'||forgeCharacterId==='b_shark'||forgeCharacterId==='b_scorpion'||forgeCharacterId==='b_bat'||forgeCharacterId==='b_elephant'||forgeCharacterId==='b_chameleon'||forgeCharacterId==='m_jellyfish'||forgeCharacterId==='j_triceratops'||forgeCharacterId==='i_dragonfly'||forgeCharacterId==='b_crocodile'||forgeCharacterId==='optimus'||forgeCharacterId==='bumblebee'||forgeCharacterId==='superion'||forgeCharacterId==='devastator'||forgeCharacterId==='grimlock'||forgeCharacterId==='spider')) && shouldDispatchLegacyGuardV(engineVersion,forgeCharacterId,combatMode)) ||
                 shouldDispatchStegoGuardKey(engineVersion,forgeCharacterId,combatMode,e.code) ||
                 octopusShortcut==='slip'||crabShortcut==='shutter'||(e.code==='KeyU'&&engineVersion==='cybertron_forge_514'&&(forgeCharacterId==='cyber_falcon'||forgeCharacterId==='b_rhino'||forgeCharacterId==='b_shark'||forgeCharacterId==='b_scorpion'||forgeCharacterId==='b_bat'||forgeCharacterId==='b_elephant'||forgeCharacterId==='b_chameleon'||forgeCharacterId==='m_jellyfish'||forgeCharacterId==='j_triceratops'||forgeCharacterId==='i_dragonfly'||forgeCharacterId==='b_crocodile'||forgeCharacterId==='optimus'||forgeCharacterId==='bumblebee'||forgeCharacterId==='superion'||forgeCharacterId==='devastator'||forgeCharacterId==='grimlock'||forgeCharacterId==='spider')&&(combatMode||forgeCharacterId==='optimus'||forgeCharacterId==='spider'))) {
        e.preventDefault();
        if(!e.repeat || (forgeCharacterId!=='j_stegosaurus'&&forgeCharacterId!=='m_octopus'&&forgeCharacterId!=='m_crab'&&forgeCharacterId!=='cyber_falcon'&&forgeCharacterId!=='b_rhino'&&forgeCharacterId!=='b_shark'&&forgeCharacterId!=='b_scorpion'&&forgeCharacterId!=='b_bat'&&forgeCharacterId!=='b_elephant'&&forgeCharacterId!=='b_chameleon'&&forgeCharacterId!=='m_jellyfish'&&forgeCharacterId!=='j_triceratops'&&forgeCharacterId!=='i_dragonfly'&&forgeCharacterId!=='b_crocodile'&&forgeCharacterId!=='optimus'))handleTriggerCombatGuard();
      } else if (octopusShortcut==='gyre'||crabShortcut==='breakwater'||(e.code==='KeyO'&&engineVersion==='cybertron_forge_514'&&(forgeCharacterId==='cyber_falcon'||forgeCharacterId==='b_rhino'||forgeCharacterId==='b_shark'||forgeCharacterId==='b_scorpion'||forgeCharacterId==='b_bat'||forgeCharacterId==='b_elephant'||forgeCharacterId==='b_chameleon'||forgeCharacterId==='m_jellyfish'||forgeCharacterId==='j_triceratops'||forgeCharacterId==='i_dragonfly'||forgeCharacterId==='b_crocodile'||forgeCharacterId==='optimus'||forgeCharacterId==='bumblebee'||forgeCharacterId==='superion'||forgeCharacterId==='devastator'||forgeCharacterId==='grimlock'||forgeCharacterId==='spider')&&(combatMode||forgeCharacterId==='optimus'||forgeCharacterId==='spider'))) {
        e.preventDefault();if(!e.repeat)handleTriggerCombatOverdrive();
      } else if (e.code === 'KeyM') {
        e.preventDefault();
        handleToggleMute();
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (e.repeat) return;
        if (engineVersion === 'transformium_glb') {
          engineHandleRef.current?.triggerAutoTransform();
        } else {
          spaceDownMs = performance.now();
          spaceEnteredBulletTime = false;
          window.clearTimeout(spaceHoldTimer);
          spaceHoldTimer = window.setTimeout(() => {
            spaceEnteredBulletTime = true;
            setLabState((prev) =>
              prev.bulletTimeHold ? prev : { ...prev, bulletTimeHold: true }
            );
          }, 220);
        }
      } else if (e.code === 'KeyR' && engineVersion === 'transformium_glb') {
        e.preventDefault();
        engineHandleRef.current?.resetHeroCamera();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code !== 'Space' || engineVersion !== 'cybertron_forge_514') return;
      window.clearTimeout(spaceHoldTimer);
      const heldFor = performance.now() - spaceDownMs;
      if (spaceEnteredBulletTime) {
        spaceEnteredBulletTime = false;
        setLabState((prev) =>
          prev.bulletTimeHold ? { ...prev, bulletTimeHold: false } : prev
        );
      } else if (spaceDownMs > 0 && heldFor < 240) {
        forgeHandleRef.current?.triggerTransform();
      }
      spaceDownMs = 0;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.clearTimeout(spaceHoldTimer);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [
    engineVersion,
    forgeCharacterId,
    flightMode,
    combatMode,
    handleToggleFlightMode,
    handleTriggerFlightBoost,
    handleToggleCombatMode,
    handleCycleCombatTarget,
    handleTriggerCombatGuard,
    handleTriggerCombatOverdrive,
    handleToggleHudHidden,
    handleToggleLabOpen,
    handleToggleTacticalScanner,
    handleToggleMute,
  ]);

  // Global viewport drag-and-drop support (drop 1 or 2 .glb files anywhere)
  const handleMainDrop = useCallback(
    (e: DragEvent<HTMLElement>) => {
      e.preventDefault();
      if (engineVersion !== 'transformium_glb') return;
      const files = Array.from(e.dataTransfer.files).filter((f) => /\.(glb|gltf)$/i.test(f.name));
      if (files.length >= 2) {
        engineHandleRef.current?.loadCustomGlbFile('A', files[0]);
        engineHandleRef.current?.loadCustomGlbFile('B', files[1]);
      } else if (files.length === 1) {
        engineHandleRef.current?.loadCustomGlbFile('A', files[0]);
      }
    },
    [engineVersion]
  );

  return (
    <main
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleMainDrop}
      className="relative w-full h-full overflow-hidden bg-[#03060c]"
    >
      {engineVersion === 'transformium_glb' ? (
        <>
          <TransformiumViewport
            flowMode={flowMode}
            durationSec={durationSec}
            cannonPitchDeg={cannonPitchDeg}
            cannonYawDeg={cannonYawDeg}
            activeCameraPreset={glbCamPreset}
            combatMode={combatMode}
            onChangeCannonAim={handleChangeCannonAim}
            onChangeCameraPreset={setGlbCamPreset}
            onChangeCombatMode={setCombatMode}
            onCombatHudSnapshot={setCombatHud}
            telemetryRefs={telemetryRefs}
            engineHandleRef={engineHandleRef}
            onStatusPatch={handleStatusPatch}
          />

          <DirectorHud
            engineVersion={engineVersion}
            onChangeEngineVersion={handleChangeEngineVersion}
            hudHidden={hudHidden}
            muted={muted}
            ready={ready}
            isRecording={isRecording}
            loadingMessage={loadingMessage}
            errorMessage={errorMessage}
            lastRecordedUrl={lastRecordedUrl}
            lastContactSheetUrl={lastContactSheetUrl}
            flowMode={flowMode}
            durationSec={durationSec}
            cannonPitchDeg={cannonPitchDeg}
            cannonYawDeg={cannonYawDeg}
            activeCameraPreset={glbCamPreset}
            slotAPresetId={slotAPresetId}
            slotBPresetId={slotBPresetId}
            slotASummary={slotASummary}
            slotBSummary={slotBSummary}
            combatMode={combatMode}
            combatHud={combatHud}
            telemetryRefs={telemetryRefs}
            engineHandleRef={engineHandleRef}
            onChangeFlowMode={setFlowMode}
            onChangeDuration={setDurationSec}
            onChangeCannonAim={handleChangeCannonAim}
            onToggleCombatMode={handleToggleCombatMode}
            onCycleCombatTarget={handleCycleCombatTarget}
            onSelectCombatTargetPart={handleSelectCombatTargetPart}
            onFireLockedIonCannon={handleFireLockedIonCannon}
            onTriggerCombatGuard={handleTriggerCombatGuard}
            onTriggerCombatOverdrive={handleTriggerCombatOverdrive}
            onResetCombatEncounter={handleResetCombatEncounter}
            onToggleMute={handleToggleMute}
            onToggleHudHidden={handleToggleHudHidden}
            onDismissError={() => setErrorMessage(null)}
          />
        </>
      ) : (
        <div className="forge-layout" data-roster-open={visibleForgeRoster ? 'true' : 'false'}>
          <aside ref={setForgeRosterHost} id="forge-roster-dock" aria-label="角色矩阵"
            className="forge-roster-dock" data-forge-roster-keys hidden={!visibleForgeRoster} />
          <div className="forge-stage" data-testid="forge-stage">
          <CybertronForgeViewport
            characterId={forgeCharacterId}
            paleoAppearance={paleoAppearance}
            onPaleoAppearanceActive={setPaleoAppearanceActive}
            cannonPitchDeg={cannonPitchDeg}
            cannonYawDeg={cannonYawDeg}
            speedMultiplier={forgeSpeedMult}
            xrayGroup={xrayGroup}
            activeCameraPreset={forgeCamPreset}
            cameraLockTarget={cameraLockTarget}
            flightMode={flightMode}
            flightSkyTheme={flightSkyTheme}
            combatMode={combatMode}
            tacticalScannerEnabled={tacticalScannerEnabled}
            hudHidden={hudHidden}
            labState={labState}
            labOpen={labOpen}
            telemetryBufferRef={telemetryBufferRef}
            probeTooltipRef={probeTooltipRef}
            onChangeCharacter={setForgeCharacterId}
            onChangeCannonAim={handleChangeCannonAim}
            onChangeXRayGroup={setXrayGroup}
            onChangeCameraPreset={setForgeCamPreset}
            onChangeCameraLockTarget={setCameraLockTarget}
            onChangeFlightMode={setFlightMode}
            onChangeCombatMode={setCombatMode}
            onCombatHudSnapshot={setCombatHud}
            onShowcaseStateChange={setForgeShowcaseActive}
            onIntroStateChange={setForgeIntroActive}
            onTransformationLocked={handleTransformationLocked}
            telemetryRefs={forgeTelemetryRefs}
            forgeHandleRef={forgeHandleRef}
          />

          <CybertronForgeHud
            paleoAppearance={paleoAppearance}
            paleoAppearanceActive={paleoAppearanceActive}
            onTogglePaleoAppearance={() => setPaleoAppearance(value => !value)}
            rosterOpen={visibleForgeRoster}
            rosterHost={forgeRosterHost}
            onRosterOpenChange={setForgeRosterOpen}
            engineVersion={engineVersion}
            onChangeEngineVersion={handleChangeEngineVersion}
            characterId={forgeCharacterId}
            onChangeCharacter={handleChangeForgeCharacter}
            cannonPitchDeg={cannonPitchDeg}
            cannonYawDeg={cannonYawDeg}
            onChangeCannonAim={handleChangeCannonAim}
            hudHidden={hudHidden}
            muted={muted}
            speedMultiplier={forgeSpeedMult}
            xrayGroup={xrayGroup}
            activeCameraPreset={forgeCamPreset}
            cameraLockTarget={cameraLockTarget}
            flightMode={flightMode}
            flightSkyTheme={flightSkyTheme}
            combatMode={combatMode}
            combatHud={combatHud}
            tacticalScannerEnabled={tacticalScannerEnabled}
            showcaseActive={forgeShowcaseActive}
            introActive={forgeIntroActive}
            labOpen={labOpen}
            lockToastText={lockToastText}
            probeTooltipRef={probeTooltipRef}
            telemetryRefs={forgeTelemetryRefs}
            forgeHandleRef={forgeHandleRef}
            onChangeSpeedMultiplier={setForgeSpeedMult}
            onToggleCameraLockTarget={handleToggleCameraLockTarget}
            onToggleFlightMode={handleToggleFlightMode}
            onSelectFlightSkyTheme={handleSelectFlightSkyTheme}
            onTriggerFlightBoost={handleTriggerFlightBoost}
            onToggleCombatMode={handleToggleCombatMode}
            onCycleCombatTarget={handleCycleCombatTarget}
            onSelectCombatTargetPart={handleSelectCombatTargetPart}
            onFireLockedIonCannon={handleFireLockedIonCannon}
            onTriggerCombatGuard={handleTriggerCombatGuard}
            onTriggerCombatOverdrive={handleTriggerCombatOverdrive}
            onResetCombatEncounter={handleResetCombatEncounter}
            onToggleTacticalScanner={handleToggleTacticalScanner}
            onToggleLabOpen={handleToggleLabOpen}
            onToggleMute={handleToggleMute}
            onToggleHudHidden={handleToggleHudHidden}
          />

          {combatMode && !hudHidden && forgeCharacterId === 'optimus' && (
            <AdamskBehaviorPilot onCommand={(command: PilotCommand) => {
              const handle = forgeHandleRef.current;
              if (!handle) return false;
              if (command === 'cycleTarget') handle.cycleCombatTarget();
              else if (command === 'combatGuard') handle.triggerCombatGuard();
              else if (command === 'tacticalSkill') handle.triggerTacticalSkill();
              return true;
            }} />
          )}
          </div>
          <EngineeringLabDrawer
            open={labOpen}
            hudHidden={hudHidden}
            characterId={forgeCharacterId}
            forgeHandleRef={forgeHandleRef}
            labState={labState}
            telemetryBufferRef={telemetryBufferRef}
            onSelectCharacter={handleChangeForgeCharacter}
            onPatchLabState={handlePatchLabState}
            onSelectOpticalPreset={handleSelectOpticalPreset}
            onResetDefaults={handleResetLabDefaults}
            onClose={() => setLabOpen(false)}
          />
        </div>
      )}
    </main>
  );
}


