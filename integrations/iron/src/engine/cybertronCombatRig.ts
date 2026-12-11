/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import {
  type CombatArenaState,
  type CombatDroneKind,
  type CombatPartId,
  COMBAT_PART_ORDER,
  DRONE_RENDER_SCALE,
  evaluatePartArmorVisuals,
  getDronePartLocalOffset,
  getLockedDrone,
} from './cybertronCombatEngine';

export interface CybertronCombatRig {
  syncFromState: (
    state: CombatArenaState,
    elapsedSec: number,
    actorX: number,
    actorY: number,
    actorZ: number,
    camera?: THREE.Camera
  ) => void;
  dispose: () => void;
}

interface ProceduralDamageTierMaps {
  albedoMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
}

interface DroneVisualSlot {
  root: THREE.Group;
  partMats: Record<CombatPartId, THREE.MeshStandardMaterial>;
  partNoiseStage: Record<CombatPartId, -1 | 0 | 1 | 2 | 3>;
  partBreachGlows: Record<CombatPartId, THREE.Mesh>;
  partBreachMats: Record<CombatPartId, THREE.MeshBasicMaterial>;
  coreMat: THREE.MeshBasicMaterial;
  wingLeft: THREE.Mesh;
  wingRight: THREE.Mesh;
  crest: THREE.Mesh;
  body: THREE.Mesh;
  shieldRing: THREE.Mesh;
  shieldMat: THREE.MeshBasicMaterial;
  telegraphRing: THREE.Mesh;
  telegraphMat: THREE.MeshBasicMaterial;
  dangerZoneRing: THREE.Mesh;
  dangerZoneMat: THREE.MeshBasicMaterial;
  hpBarFill: THREE.Mesh;
  shieldBarFill: THREE.Mesh;
  hpBarGroup: THREE.Group;
  currentKind: CombatDroneKind | null;
}

interface ExplosionVisualSlot {
  group: THREE.Group;
  fragments: THREE.Mesh[];
  glow: THREE.MeshBasicMaterial;
  metal: THREE.MeshStandardMaterial;
}

const MAX_DRONE_SLOTS = 6;
const MAX_BOLT_SLOTS = 16;
const MAX_EXPLOSION_SLOTS = 6;

const DRONE_PART_BASE_HEX: Record<
  CombatDroneKind,
  Record<CombatPartId, string>
> = {
  command_dreadnought: {
    hull_core: '#47184d',
    crest_visor: '#2b1b3d',
    left_wing: '#591c52',
    right_wing: '#591c52',
  },
  aegis_cruiser: {
    hull_core: '#233b69',
    crest_visor: '#1c2b47',
    left_wing: '#2a4d82',
    right_wing: '#2a4d82',
  },
  striker_drone: {
    hull_core: '#541f32',
    crest_visor: '#2a1624',
    left_wing: '#692439',
    right_wing: '#692439',
  },
  interceptor: {
    hull_core: '#3a2b69',
    crest_visor: '#241c45',
    left_wing: '#493582',
    right_wing: '#493582',
  },
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Generates 4 deterministic procedural battle-damage texture tiers (0 = pristine brushed alloy,
 * 1 = light scorch noise & scratches, 2 = heavy carbonized pitting & fractures,
 * 3 = breached slag craters & molten thermal crack veins). Zero external files.
 */
function createProceduralDamageTextureTiers(
  isSoftwareGl: boolean
): ProceduralDamageTierMaps[] {
  const size = isSoftwareGl ? 128 : 256;
  const tiers: ProceduralDamageTierMaps[] = [];

  for (let stage = 0; stage <= 3; stage++) {
    const rng = mulberry32(1337 + stage * 7919);

    const albedoCanvas = document.createElement('canvas');
    albedoCanvas.width = size;
    albedoCanvas.height = size;
    const aCtx = albedoCanvas.getContext('2d')!;

    const bumpCanvas = document.createElement('canvas');
    bumpCanvas.width = size;
    bumpCanvas.height = size;
    const bCtx = bumpCanvas.getContext('2d')!;

    const emissiveCanvas = document.createElement('canvas');
    emissiveCanvas.width = size;
    emissiveCanvas.height = size;
    const eCtx = emissiveCanvas.getContext('2d')!;

    // Base factory panel metal fill (light neutral so material.color modulates cleanly)
    aCtx.fillStyle = stage === 0 ? '#f2f4f8' : stage === 1 ? '#d8d4d0' : stage === 2 ? '#a49b96' : '#736a68';
    aCtx.fillRect(0, 0, size, size);

    bCtx.fillStyle = '#808080';
    bCtx.fillRect(0, 0, size, size);

    eCtx.fillStyle = '#000000';
    eCtx.fillRect(0, 0, size, size);

    // Subtle machined panel seams on all stages
    aCtx.strokeStyle = 'rgba(20, 24, 34, 0.22)';
    aCtx.lineWidth = Math.max(1, size * 0.012);
    bCtx.strokeStyle = '#555555';
    bCtx.lineWidth = Math.max(1, size * 0.012);
    for (let g = 1; g < 4; g++) {
      const p = (size * g) / 4;
      aCtx.beginPath();
      aCtx.moveTo(0, p);
      aCtx.lineTo(size, p);
      aCtx.stroke();
      bCtx.beginPath();
      bCtx.moveTo(0, p);
      bCtx.lineTo(size, p);
      bCtx.stroke();
    }

    // Procedural brushed micro-grain + battle-wear pixel noise
    const noiseGrainCount = stage === 0 ? 120 : stage === 1 ? 380 : stage === 2 ? 780 : 1280;
    for (let i = 0; i < noiseGrainCount; i++) {
      const x = rng() * size;
      const y = rng() * size;
      const w = (1 + rng() * (stage === 0 ? 2 : 3.5 + stage * 1.4)) * (size / 128);
      const h = (1 + rng() * (stage === 0 ? 1.5 : 3.0 + stage)) * (size / 128);
      const dark = rng() < 0.65;
      const alpha = stage === 0 ? 0.06 : 0.14 + stage * 0.11;
      aCtx.fillStyle = dark
        ? `rgba(18, 14, 18, ${alpha.toFixed(2)})`
        : `rgba(215, 205, 195, ${(alpha * 0.65).toFixed(2)})`;
      aCtx.fillRect(x, y, w, h);

      const bumpVal = dark ? 40 - stage * 8 : 165 + stage * 22;
      bCtx.fillStyle = `rgb(${bumpVal},${bumpVal},${bumpVal})`;
      bCtx.fillRect(x, y, w, h);
    }

    // Scorch blast splotches (Stage 1+)
    if (stage >= 1) {
      const blotchCount = stage === 1 ? 5 : stage === 2 ? 12 : 20;
      for (let i = 0; i < blotchCount; i++) {
        const cx = rng() * size;
        const cy = rng() * size;
        const rad = (0.09 + rng() * (0.11 + stage * 0.04)) * size;
        const grad = aCtx.createRadialGradient(cx, cy, rad * 0.08, cx, cy, rad);
        grad.addColorStop(0, `rgba(10, 8, 12, ${(0.55 + stage * 0.12).toFixed(2)})`);
        grad.addColorStop(0.55, `rgba(48, 32, 24, ${(0.35 + stage * 0.08).toFixed(2)})`);
        grad.addColorStop(1, 'rgba(48, 32, 24, 0)');
        aCtx.fillStyle = grad;
        aCtx.beginPath();
        aCtx.arc(cx, cy, rad, 0, Math.PI * 2);
        aCtx.fill();

        const bGrad = bCtx.createRadialGradient(cx, cy, rad * 0.1, cx, cy, rad);
        bGrad.addColorStop(0, '#141414');
        bGrad.addColorStop(0.7, '#b8b8b8');
        bGrad.addColorStop(1, 'rgba(128,128,128,0)');
        bCtx.fillStyle = bGrad;
        bCtx.beginPath();
        bCtx.arc(cx, cy, rad, 0, Math.PI * 2);
        bCtx.fill();
      }

      // Metallic gouge scratches
      const scratchCount = stage * 9;
      for (let i = 0; i < scratchCount; i++) {
        const x0 = rng() * size;
        const y0 = rng() * size;
        const ang = rng() * Math.PI * 2;
        const len = (0.12 + rng() * 0.28) * size;
        aCtx.strokeStyle = 'rgba(235, 240, 250, 0.42)';
        aCtx.lineWidth = Math.max(1, size * 0.009);
        aCtx.beginPath();
        aCtx.moveTo(x0, y0);
        aCtx.lineTo(x0 + Math.cos(ang) * len, y0 + Math.sin(ang) * len);
        aCtx.stroke();
      }
    }

    // Jagged plasma fracture cracks + molten orange-amber emissive veins (Stage 2 & 3)
    if (stage >= 2) {
      const crackCount = stage === 2 ? 7 : 15;
      for (let c = 0; c < crackCount; c++) {
        let px = rng() * size;
        let py = rng() * size;
        const segs = 4 + Math.floor(rng() * 5);
        aCtx.strokeStyle = '#0a0709';
        aCtx.lineWidth = Math.max(1.5, size * (stage === 3 ? 0.022 : 0.015));
        bCtx.strokeStyle = '#080808';
        bCtx.lineWidth = Math.max(2, size * 0.024);
        eCtx.strokeStyle = stage === 3 ? '#ff7b24' : '#ff4d1a';
        eCtx.lineWidth = Math.max(1.5, size * (stage === 3 ? 0.026 : 0.016));

        aCtx.beginPath();
        bCtx.beginPath();
        eCtx.beginPath();
        aCtx.moveTo(px, py);
        bCtx.moveTo(px, py);
        eCtx.moveTo(px, py);

        let dir = rng() * Math.PI * 2;
        for (let s = 0; s < segs; s++) {
          dir += (rng() - 0.5) * 1.3;
          const step = (0.07 + rng() * 0.11) * size;
          px += Math.cos(dir) * step;
          py += Math.sin(dir) * step;
          aCtx.lineTo(px, py);
          bCtx.lineTo(px, py);
          eCtx.lineTo(px, py);
        }
        aCtx.stroke();
        bCtx.stroke();
        eCtx.stroke();
      }

      // Stage 3 hot molten breach core spots
      if (stage === 3) {
        for (let m = 0; m < 6; m++) {
          const mx = (0.15 + rng() * 0.7) * size;
          const my = (0.15 + rng() * 0.7) * size;
          const mr = (0.06 + rng() * 0.09) * size;
          const eGrad = eCtx.createRadialGradient(mx, my, mr * 0.1, mx, my, mr);
          eGrad.addColorStop(0, '#fff3b0');
          eGrad.addColorStop(0.45, '#ff6a1a');
          eGrad.addColorStop(1, 'rgba(255, 60, 0, 0)');
          eCtx.fillStyle = eGrad;
          eCtx.beginPath();
          eCtx.arc(mx, my, mr, 0, Math.PI * 2);
          eCtx.fill();
        }
      }
    }

    const albedoMap = new THREE.CanvasTexture(albedoCanvas);
    albedoMap.colorSpace = THREE.SRGBColorSpace;
    albedoMap.wrapS = THREE.RepeatWrapping;
    albedoMap.wrapT = THREE.RepeatWrapping;
    albedoMap.needsUpdate = true;

    const bumpMap = new THREE.CanvasTexture(bumpCanvas);
    bumpMap.wrapS = THREE.RepeatWrapping;
    bumpMap.wrapT = THREE.RepeatWrapping;
    bumpMap.needsUpdate = true;

    const emissiveMap = new THREE.CanvasTexture(emissiveCanvas);
    emissiveMap.colorSpace = THREE.SRGBColorSpace;
    emissiveMap.wrapS = THREE.RepeatWrapping;
    emissiveMap.wrapT = THREE.RepeatWrapping;
    emissiveMap.needsUpdate = true;

    tiers.push({ albedoMap, bumpMap, emissiveMap });
  }

  return tiers;
}

export function createCybertronCombatRig(opts: {
  scene: THREE.Scene;
  isSoftwareGl: boolean;
}): CybertronCombatRig {
  const { scene, isSoftwareGl } = opts;
  const root = new THREE.Group();
  root.name = 'CybertronCombatArenaRoot';
  root.visible = false;
  scene.add(root);

  const disposableGeos: THREE.BufferGeometry[] = [];
  const disposableMats: THREE.Material[] = [];
  const damageTiers = createProceduralDamageTextureTiers(isSoftwareGl);

  // Shared sculpted hard-surface geometries (zero raw BoxGeometry!)
  const hullBodyGeo = new RoundedBoxGeometry(1.18, 0.56, 1.32, isSoftwareGl ? 2 : 3, 0.11);
  const hullCrestGeo = new THREE.OctahedronGeometry(0.46, 0);
  hullCrestGeo.scale(1.15, 0.52, 1.48);
  const eyeCoreGeo = new THREE.OctahedronGeometry(0.24, 1);
  const wingPodGeo = new RoundedBoxGeometry(0.95, 0.16, 0.68, isSoftwareGl ? 1 : 2, 0.04);
  const thrusterGeo = new THREE.CylinderGeometry(0.11, 0.15, 0.28, 8);
  thrusterGeo.rotateX(Math.PI * 0.5);
  const shieldRingGeo = new THREE.TorusGeometry(1.18, 0.044, 8, 6); // Hexagonal Cybertron plasma shield
  const telegraphRingGeo = new THREE.RingGeometry(0.28, 0.44, 18);
  const dangerZoneGeo = new THREE.RingGeometry(0.86, 1.0, 28);
  const breachEmberGeo = new THREE.IcosahedronGeometry(0.22, 0);
  const hpBgGeo = new THREE.PlaneGeometry(1.18, 0.11);
  const hpFillGeo = new THREE.PlaneGeometry(1.12, 0.07);
  const shieldFillGeo = new THREE.PlaneGeometry(1.12, 0.045);

  const boltGeo = new THREE.CylinderGeometry(0.065, 0.095, 1.15, 8);
  boltGeo.rotateX(Math.PI * 0.5);
  const prism = new THREE.CylinderGeometry(.62,.85,.65,6);
  const revolved = (profile: [number,number][], sides: number) =>
    new THREE.LatheGeometry(profile.map(([r,y])=>new THREE.Vector2(r,y)), sides);
  const barrel = revolved([[0,-.82],[.23,-.82],[.24,-.35],[.15,-.27],[.15,.53],
    [.2,.57],[.2,.82],[.12,.82],[.10,.58],[0,.55]],8).rotateX(Math.PI/2);
  const bridge = revolved([[.78,-.5],[.78,-.34],[.46,-.19],[.42,.18],[.58,.24],[.48,.43],[0,.46]],6);
  const facet = new THREE.TetrahedronGeometry(.56);
  // Each targetable part retains its aim anchor. These same four shapes detach on kill.
  const hulls = {
    interceptor: [hullCrestGeo, hullCrestGeo, hullCrestGeo],
    aegis_cruiser: [prism, hullBodyGeo, prism],
    striker_drone: [prism, barrel, barrel],
    command_dreadnought: [hullBodyGeo, bridge, hullCrestGeo],
  };
  type Dimensions = [number,number,number];
  const mass: Record<CombatDroneKind, Dimensions[]> = {
    interceptor: [[1.52,.86,1.75],[.68,.87,.9],[1.62,.48,.83]], // dart and swept pinions
    aegis_cruiser: [[1.22,1.36,1],[.85,.8,.65],[.63,2,.72]], // upright shield slabs
    striker_drone: [[1.4,.75,1.1],[2,2,1.42],[1.2,1.2,1.25]], // low turret, three forward tubes
    command_dreadnought: [[1.62,1.48,1.95],[.68,2.35,.92],[1.05,1.98,2.45]], // bridge and twin outriggers
  };
  const shapePart = (mesh: THREE.Mesh, kind: CombatDroneKind, pid: CombatPartId) => {
    const side = pid==='left_wing' ? -1 : pid==='right_wing' ? 1 : 0;
    const index = side ? 2 : pid==='crest_visor' ? 1 : 0;
    mesh.geometry = hulls[kind][index];
    mesh.scale.set(...mass[kind][index]);
    mesh.position.set(...getDronePartLocalOffset(pid));
    if(kind==='interceptor' && pid==='crest_visor') mesh.position.y=.25;
    mesh.rotation.set(0,kind==='interceptor' ? -side*.6 : 0,0);
  };
  const lockBracketGeo = new THREE.RingGeometry(1.38, 1.54, 4);
  const lockInnerGeo = new THREE.RingGeometry(0.86, 0.94, 4);
  const lockSubPartPipGeo = new THREE.RingGeometry(0.26, 0.36, 6);
  const playerShieldDomeGeo = new THREE.IcosahedronGeometry(2.65, 1);

  disposableGeos.push(
    hullBodyGeo,
    hullCrestGeo,
    eyeCoreGeo,
    wingPodGeo,
    thrusterGeo,
    shieldRingGeo,
    telegraphRingGeo,
    breachEmberGeo,
    hpBgGeo,
    hpFillGeo,
    shieldFillGeo,
    boltGeo,
    prism, barrel, bridge, facet,
    lockBracketGeo,
    lockInnerGeo,
    lockSubPartPipGeo,
    playerShieldDomeGeo,
    dangerZoneGeo
  );

  const thrusterGlowMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ff4d2e').multiplyScalar(1.5),
  });
  const hpBgMat = new THREE.MeshBasicMaterial({
    color: '#070b14',
    transparent: true,
    opacity: 0.82,
    side: THREE.DoubleSide,
  });
  const hpFillMat = new THREE.MeshBasicMaterial({
    color: '#f43f5e',
    side: THREE.DoubleSide,
  });
  const shieldFillMat = new THREE.MeshBasicMaterial({
    color: '#38bdf8',
    side: THREE.DoubleSide,
  });
  disposableMats.push(thrusterGlowMat, hpBgMat, hpFillMat, shieldFillMat);

  const createPartMaterial = (initialHex: string): THREE.MeshStandardMaterial => {
    const mat = new THREE.MeshStandardMaterial({
      color: initialHex,
      map: damageTiers[0].albedoMap,
      bumpMap: damageTiers[0].bumpMap,
      bumpScale: 0.02,
      emissive: new THREE.Color('#18102b'),
      emissiveMap: damageTiers[0].emissiveMap,
      emissiveIntensity: 0.3,
      metalness: 0.84,
      roughness: 0.26,
    });
    disposableMats.push(mat);
    return mat;
  };

  // Pre-allocate Drone Pool with independent per-part armor materials & breach ember glows
  const droneSlots: DroneVisualSlot[] = [];
  for (let i = 0; i < MAX_DRONE_SLOTS; i++) {
    const dRoot = new THREE.Group();
    dRoot.visible = false;

    const partMats: Record<CombatPartId, THREE.MeshStandardMaterial> = {
      hull_core: createPartMaterial('#3a2b69'),
      crest_visor: createPartMaterial('#241c45'),
      left_wing: createPartMaterial('#493582'),
      right_wing: createPartMaterial('#493582'),
    };
    const partNoiseStage: Record<CombatPartId, -1 | 0 | 1 | 2 | 3> = {
      hull_core: 0,
      crest_visor: 0,
      left_wing: 0,
      right_wing: 0,
    };

    const partBreachMats = {} as Record<CombatPartId, THREE.MeshBasicMaterial>;
    const partBreachGlows = {} as Record<CombatPartId, THREE.Mesh>;
    for (const pid of COMBAT_PART_ORDER) {
      const bMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#ff5a1f').multiplyScalar(1.65),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      disposableMats.push(bMat);
      partBreachMats[pid] = bMat;

      const ember = new THREE.Mesh(breachEmberGeo, bMat);
      ember.visible = false;
      const [ox, oy, oz] = getDronePartLocalOffset(pid, 1.0);
      ember.position.set(ox, oy + (pid === 'hull_core' ? 0.16 : 0.08), oz + 0.14);
      partBreachGlows[pid] = ember;
    }

    const coreMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ff2a55').multiplyScalar(1.65),
    });
    const shieldMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#38bdf8').multiplyScalar(1.05),
      transparent: true,
      // The shield halo is a static field ring: it marks the state without
      // raising the overall contrast of the arena floor.
      opacity: 0.26,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const telegraphMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ff1f4b').multiplyScalar(2.4),
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    // The expanding danger perimeter. It only exists while an enemy is about
    // to fire, so the temporary threat reads louder than the static rings.
    const dangerZoneMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ff8a3d').multiplyScalar(1.9),
      transparent: true,
      opacity: 0.0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    disposableMats.push(coreMat, shieldMat, telegraphMat, dangerZoneMat);

    const body = new THREE.Mesh(hullBodyGeo, partMats.hull_core);
    const crest = new THREE.Mesh(hullCrestGeo, partMats.crest_visor);
    crest.position.set(0, 0.34, -0.05);
    const eye = new THREE.Mesh(eyeCoreGeo, coreMat);
    eye.position.set(0, 0.02, 0.64);

    const wingLeft = new THREE.Mesh(wingPodGeo, partMats.left_wing);
    wingLeft.position.set(-1.02, 0.06, -0.1);
    wingLeft.rotation.set(0.08, 0.24, -0.22);
    const wingRight = new THREE.Mesh(wingPodGeo, partMats.right_wing);
    wingRight.position.set(1.02, 0.06, -0.1);
    wingRight.rotation.set(0.08, -0.24, 0.22);

    const thrusterL = new THREE.Mesh(thrusterGeo, thrusterGlowMat);
    thrusterL.position.set(-0.46, -0.08, -0.74);
    const thrusterR = new THREE.Mesh(thrusterGeo, thrusterGlowMat);
    thrusterR.position.set(0.46, -0.08, -0.74);

    const shieldRing = new THREE.Mesh(shieldRingGeo, shieldMat);
    shieldRing.position.set(0, 0, 0.25);

    const telegraphRing = new THREE.Mesh(telegraphRingGeo, telegraphMat);
    telegraphRing.position.set(0, 0.02, 0.85);

    const dangerZoneRing = new THREE.Mesh(dangerZoneGeo, dangerZoneMat);
    dangerZoneRing.position.set(0, 0.015, 0.85);

    // Diegetic overhead HP + Shield bar
    const hpBarGroup = new THREE.Group();
    hpBarGroup.position.set(0, 1.32, 0);
    const hpBg = new THREE.Mesh(hpBgGeo, hpBgMat);
    const hpBarFill = new THREE.Mesh(hpFillGeo, hpFillMat);
    hpBarFill.position.z = 0.01;
    const shieldBarFill = new THREE.Mesh(shieldFillGeo, shieldFillMat);
    shieldBarFill.position.set(0, 0.12, 0.012);
    hpBarGroup.add(hpBg, hpBarFill, shieldBarFill);

    dRoot.add(
      body,
      crest,
      eye,
      wingLeft,
      wingRight,
      thrusterL,
      thrusterR,
      shieldRing,
      telegraphRing,
      dangerZoneRing,
      hpBarGroup,
      partBreachGlows.hull_core,
      partBreachGlows.crest_visor,
      partBreachGlows.left_wing,
      partBreachGlows.right_wing
    );
    root.add(dRoot);

    droneSlots.push({
      root: dRoot,
      partMats,
      partNoiseStage,
      partBreachGlows,
      partBreachMats,
      coreMat,
      body,
      wingLeft,
      wingRight,
      crest,
      shieldRing,
      shieldMat,
      telegraphRing,
      telegraphMat,
      dangerZoneRing,
      dangerZoneMat,
      hpBarFill,
      shieldBarFill,
      hpBarGroup,
      currentKind: null,
    });
  }

  // 3D Target-Lock Reticle Bracket around the locked drone + Sub-Part Focus Pip
  const lockReticleGroup = new THREE.Group();
  lockReticleGroup.visible = false;
  const lockOuterMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#fbbf24').multiplyScalar(1.45),
    transparent: true,
    opacity: 0.86,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const lockInnerMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#22e6ff').multiplyScalar(1.5),
    transparent: true,
    opacity: 0.78,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const lockSubPartMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ff6b2b').multiplyScalar(1.75),
    transparent: true,
    opacity: 0.9,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  disposableMats.push(lockOuterMat, lockInnerMat, lockSubPartMat);
  const lockOuterMesh = new THREE.Mesh(lockBracketGeo, lockOuterMat);
  const lockInnerMesh = new THREE.Mesh(lockInnerGeo, lockInnerMat);
  lockInnerMesh.rotation.z = Math.PI * 0.25;
  lockReticleGroup.add(lockOuterMesh, lockInnerMesh);
  root.add(lockReticleGroup);

  const lockSubPartPip = new THREE.Mesh(lockSubPartPipGeo, lockSubPartMat);
  lockSubPartPip.visible = false;
  root.add(lockSubPartPip);

  // Incoming Enemy Plasma Bolt Pool
  const boltMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ff2957').multiplyScalar(1.85),
    transparent: true,
    opacity: 0.94,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  disposableMats.push(boltMat);
  const boltMeshes: THREE.Mesh[] = [];
  for (let i = 0; i < MAX_BOLT_SLOTS; i++) {
    const m = new THREE.Mesh(boltGeo, boltMat);
    m.visible = false;
    root.add(m);
    boltMeshes.push(m);
  }

  // Pool streaks, shield facets and detached hull pieces; no per-hit mesh allocation.
  const explosionSlots: ExplosionVisualSlot[] = [];
  for (let i = 0; i < MAX_EXPLOSION_SLOTS; i++) {
    const g = new THREE.Group();
    g.visible = false;
    const glow = new THREE.MeshBasicMaterial({transparent:true, depthWrite:false, blending:THREE.AdditiveBlending});
    const metal = new THREE.MeshStandardMaterial({metalness:.72,roughness:.43,emissive:'#752708'});
    disposableMats.push(glow,metal);
    const fragments=Array.from({length:7},()=>new THREE.Mesh(facet,glow));
    g.add(...fragments);
    root.add(g);
    explosionSlots.push({group:g,fragments,glow,metal});
  }

  // Player Energy Shield Hit Ripple Dome
  const playerShieldMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#38bdf8').multiplyScalar(1.35),
    transparent: true,
    opacity: 0.0,
    wireframe: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  disposableMats.push(playerShieldMat);
  const playerShieldDome = new THREE.Mesh(playerShieldDomeGeo, playerShieldMat);
  playerShieldDome.visible = false;
  root.add(playerShieldDome);

  const lookScratch = new THREE.Vector3();

  const applyDroneKindStyling = (slot: DroneVisualSlot, kind: CombatDroneKind) => {
    if (slot.currentKind === kind) return;
    slot.currentKind = kind;
    shapePart(slot.body,kind,'hull_core');
    shapePart(slot.crest,kind,'crest_visor');
    shapePart(slot.wingLeft,kind,'left_wing');
    shapePart(slot.wingRight,kind,'right_wing');
    slot.root.scale.setScalar(DRONE_RENDER_SCALE[kind]);
    if (kind === 'command_dreadnought') {
      slot.coreMat.color.set('#ff1a4b').multiplyScalar(1.9);
      slot.shieldMat.color.set('#c084fc').multiplyScalar(1.12);
    } else if (kind === 'aegis_cruiser') {
      slot.coreMat.color.set('#f59e0b').multiplyScalar(1.7);
      slot.shieldMat.color.set('#38bdf8').multiplyScalar(1.12);
    } else if (kind === 'striker_drone') {
      slot.coreMat.color.set('#ff3b30').multiplyScalar(1.75);
      slot.shieldMat.color.set('#f97316').multiplyScalar(1.02);
    } else {
      // interceptor
      slot.coreMat.color.set('#e11d48').multiplyScalar(1.75);
      slot.shieldMat.color.set('#38bdf8').multiplyScalar(1.05);
    }
  };

  const syncFromState = (
    state: CombatArenaState,
    elapsedSec: number,
    actorX: number,
    actorY: number,
    actorZ: number,
    camera?: THREE.Camera
  ) => {
    root.visible = state.active;
    if (!state.active) return;

    // 1. Sync Enemy Drones + Independent Per-Part Mechanical Armor Degradation
    for (let i = 0; i < MAX_DRONE_SLOTS; i++) {
      const slot = droneSlots[i];
      const d = state.drones[i];
      if (!d || !d.alive) {
        slot.root.visible = false;
        continue;
      }
      slot.root.visible = true;
      applyDroneKindStyling(slot, d.kind);

      slot.root.position.set(d.x, d.y, d.z);
      const recoil = d.hitFlash01 * d.hitFlash01 * .16;
      slot.root.position.x -= Math.sin(d.yawRad)*recoil;
      slot.root.position.z -= Math.cos(d.yawRad)*recoil;
      const bankRoll = Math.max(-0.42, Math.min(0.42, -d.vx * 0.045));
      slot.root.rotation.set(Math.sin(elapsedSec * 2.4 + d.phaseRad) * 0.08, d.yawRad, bankRoll);

      // Update each mechanical part's color shift, roughness/metalness, procedural damage noise texture tier & breach ember
      const basePalette = DRONE_PART_BASE_HEX[d.kind];
      for (const pid of COMBAT_PART_ORDER) {
        const part = d.parts[pid];
        const mat = slot.partMats[pid];
        const isFreshHitPart = d.lastHitPartId === pid ? d.hitFlash01 : d.hitFlash01 * 0.35;
        const vis = evaluatePartArmorVisuals(
          basePalette[pid],
          part.degradation01,
          part.scorchHeat01,
          isFreshHitPart
        );

        mat.color.set(vis.colorHex);
        mat.emissive.set(vis.emissiveHex);
        mat.emissiveIntensity =
          vis.noiseStage >= 2
            ? vis.emissiveIntensity * (0.85 + 0.25 * Math.sin(elapsedSec * 9.5 + d.phaseRad))
            : vis.emissiveIntensity;
        mat.roughness = vis.roughness;
        mat.metalness = vis.metalness;
        mat.bumpScale = vis.bumpScale;

        // Swap procedural battle-damage noise maps only when wear tier changes (zero GC / zero GPU thrash)
        if (slot.partNoiseStage[pid] !== vis.noiseStage) {
          const tier = damageTiers[vis.noiseStage];
          mat.map = tier.albedoMap;
          mat.bumpMap = tier.bumpMap;
          mat.emissiveMap = tier.emissiveMap;
          mat.needsUpdate = true;
          slot.partNoiseStage[pid] = vis.noiseStage;
        }

        // Glowing molten breach ember / spark flare on heavily degraded parts
        const ember = slot.partBreachGlows[pid];
        const emberMat = slot.partBreachMats[pid];
        if (part.degradation01 >= 0.45 || part.scorchHeat01 > 0.15) {
          ember.visible = true;
          const pulse = 0.72 + 0.38 * Math.sin(elapsedSec * 14.0 + d.phaseRad + part.hitCount);
          const emberScale = (0.45 + part.degradation01 * 0.95 + part.scorchHeat01 * 0.4) * pulse;
          ember.scale.setScalar(emberScale);
          ember.rotation.set(elapsedSec * 4.2, elapsedSec * 5.6, 0);
          emberMat.opacity = Math.min(0.92, part.degradation01 * 0.65 + part.scorchHeat01 * 0.55);
          emberMat.color
            .set(part.degradation01 >= 0.82 ? '#ff3b1f' : '#ff8c2b')
            .multiplyScalar(1.65);
        } else {
          ember.visible = false;
        }
      }

      // Articulated hovering wing oscillation + asymmetric battle-damage droop & mechanical jitter
      const flap = d.kind==='interceptor' ? Math.sin(elapsedSec * 5.2 + d.phaseRad) * 0.14 : 0;
      const leftDeg = d.parts.left_wing.degradation01;
      const rightDeg = d.parts.right_wing.degradation01;
      const leftJitter = leftDeg > 0.4 ? Math.sin(elapsedSec * 28.0 + d.phaseRad) * leftDeg * 0.08 : 0;
      const rightJitter = rightDeg > 0.4 ? Math.cos(elapsedSec * 26.0 + d.phaseRad) * rightDeg * 0.08 : 0;
      slot.wingLeft.rotation.z = -0.22 - flap - leftDeg * 0.36 + leftJitter;
      slot.wingRight.rotation.z = 0.22 + flap + rightDeg * 0.36 + rightJitter;
      slot.crest.rotation.z = d.parts.crest_visor.degradation01 * 0.22;

      // Rotating hexagonal plasma shield halo when shield > 0. This ring is
      // always on, so it stays low contrast and never lifts the arena floor.
      const hasShield = d.shield > 0 && d.maxShield > 0;
      slot.shieldRing.visible = hasShield;
      if (hasShield) {
        slot.shieldRing.rotation.z = elapsedSec * 2.4 + d.phaseRad;
        slot.shieldRing.rotation.y = Math.sin(elapsedSec * 1.6 + d.phaseRad) * 0.35;
        slot.shieldMat.opacity = 0.26 + (d.shield / d.maxShield) * 0.30;
      }

      // Red attack telegraph ring right before firing, plus the temporary
      // danger perimeter that opens while the shot is charged.
      slot.telegraphRing.visible = d.telegraph01 > 0.04;
      slot.dangerZoneRing.visible = d.telegraph01 > 0.04;
      if (slot.telegraphRing.visible) {
        const s = 1.65 - d.telegraph01 * 0.95;
        slot.telegraphRing.scale.setScalar(s);
        slot.telegraphRing.rotation.z = elapsedSec * 7.0;
        slot.telegraphMat.opacity = d.telegraph01 * 1.0;
        const zone = 0.9 + d.telegraph01 * 1.9;
        slot.dangerZoneRing.scale.setScalar(zone);
        slot.dangerZoneRing.rotation.z = -elapsedSec * 2.2;
        slot.dangerZoneMat.opacity = d.telegraph01 * d.telegraph01 * 0.78;
      }

      // Diegetic 3D HP & Shield bars (billboarded toward camera!)
      const hpRatio = Math.max(0.02, d.hp / Math.max(1, d.maxHp));
      slot.hpBarFill.scale.x = hpRatio;
      slot.hpBarFill.position.x = -(1 - hpRatio) * 0.56;
      slot.shieldBarFill.visible = hasShield;
      if (hasShield) {
        const shRatio = Math.max(0.02, d.shield / Math.max(1, d.maxShield));
        slot.shieldBarFill.scale.x = shRatio;
        slot.shieldBarFill.position.x = -(1 - shRatio) * 0.56;
      }
      if (camera) {
        slot.hpBarGroup.lookAt(camera.position);
      }
    }

    // 2. Sync 3D Target-Lock Reticle + Sub-Part Precision Lock Pip onto Locked Drone
    const locked = getLockedDrone(state);
    if (locked) {
      lockReticleGroup.visible = true;
      lockReticleGroup.position.set(locked.x, locked.y, locked.z);
      if (camera) {
        lockReticleGroup.lookAt(camera.position);
      } else {
        lockReticleGroup.rotation.y = locked.yawRad;
      }
      const pulse = 1.0 + Math.sin(elapsedSec * 8.5) * 0.08;
      const scaleMul = locked.kind === 'command_dreadnought' ? 1.15 : 0.88;
      lockOuterMesh.scale.setScalar(pulse * scaleMul);
      lockOuterMesh.rotation.z = elapsedSec * 1.6;
      lockInnerMesh.scale.setScalar((1.06 - Math.sin(elapsedSec * 8.5) * 0.06) * scaleMul);
      lockInnerMesh.rotation.z = -elapsedSec * 2.4;

      // Position sub-part precision lock indicator directly on the selected mechanical part
      const droneScale = DRONE_RENDER_SCALE[locked.kind];
      const [lx, ly, lz] = getDronePartLocalOffset(state.targetFocusPart, droneScale);
      const cosY = Math.cos(locked.yawRad);
      const sinY = Math.sin(locked.yawRad);
      lockSubPartPip.visible = true;
      lockSubPartPip.position.set(
        locked.x + lx * cosY + lz * sinY,
        locked.y + ly,
        locked.z - lx * sinY + lz * cosY
      );
      if (camera) {
        lockSubPartPip.lookAt(camera.position);
      }
      lockSubPartPip.scale.setScalar(0.95 + Math.sin(elapsedSec * 12.0) * 0.14);
      lockSubPartPip.rotation.z = elapsedSec * 3.8;
    } else {
      lockReticleGroup.visible = false;
      lockSubPartPip.visible = false;
    }

    // 3. Sync Incoming Enemy Plasma Bolts
    for (let i = 0; i < MAX_BOLT_SLOTS; i++) {
      const m = boltMeshes[i];
      const b = state.bolts[i];
      if (!b || !b.active) {
        m.visible = false;
        continue;
      }
      m.visible = true;
      m.position.set(b.x, b.y, b.z);
      lookScratch.set(b.x + b.vx, b.y + b.vy, b.z + b.vz);
      m.lookAt(lookScratch);
    }

    // 4. Render the resolved outcome once, in the struck hull's local frame.
    for (let i = 0; i < MAX_EXPLOSION_SLOTS; i++) {
      const slot = explosionSlots[i];
      const ex = state.explosions[state.explosions.length-1-i];
      if (!ex) {
        slot.group.visible = false;
        continue;
      }
      const u = Math.max(0, Math.min(1, ex.ageSec / Math.max(0.05, ex.maxAgeSec)));
      slot.group.visible = true;
      slot.group.position.set(ex.x, ex.y, ex.z);
      slot.group.rotation.y = ex.yaw;
      slot.group.scale.setScalar(DRONE_RENDER_SCALE[ex.droneKind]);
      slot.glow.color.set(ex.result==='shield'?'#8feaff':ex.accentHex).multiplyScalar(2);
      slot.glow.opacity=1-u;
      slot.metal.color.set(DRONE_PART_BASE_HEX[ex.droneKind].hull_core);
      slot.metal.emissiveIntensity=1-u;
      const [cx,cy,cz]=getDronePartLocalOffset(ex.part);
      for (const [j,m] of slot.fragments.entries()) {
        const a=j*2.39996+ex.id, x=Math.cos(a), y=Math.sin(a);
        m.visible=true;
        m.material=slot.glow;
        if(ex.result==='kill' && j<COMBAT_PART_ORDER.length){
          shapePart(m,ex.droneKind,COMBAT_PART_ORDER[j]);
          m.material=slot.metal;
          m.position.x+=(m.position.x+x*.5)*u*2;
          m.position.y+=u*(2+y)-3*u*u;
          m.position.z-=u*(2+j*.55);
          m.rotation.x+=u*(j+1); m.rotation.z+=x*u*3;
          m.scale.multiplyScalar(1-u*u);
        }else if(ex.result==='shield'){
          m.geometry=facet;
          m.position.set(x*(1.18+u),y*(1.18+u)-u*u,.25+u*(j%3-.5));
          m.rotation.set(u*j,a+u*3,a);
          m.scale.set(.16,.64*(1-u),.76*(1-u));
        }else{
          m.geometry=hullCrestGeo;
          m.position.set(cx+x*u,cy+(.4+y)*u,cz+.45+u*1.7);
          m.rotation.set(-y*.65,x*.65,0);
          m.scale.set(.062,.07,.42*(1-u));
        }
      }
    }

    // 5. Sync Player Energy Shield Ripple on Hit
    if (state.playerHitFlash01 > 0.02) {
      playerShieldDome.visible = true;
      playerShieldDome.position.set(actorX, actorY + 2.4, actorZ);
      playerShieldDome.rotation.y = elapsedSec * 3.5;
      playerShieldMat.opacity = state.playerHitFlash01 * 0.42;
    } else {
      playerShieldDome.visible = false;
    }
  };

  return {
    syncFromState,
    dispose: () => {
      scene.remove(root);
      for (const g of disposableGeos) g.dispose();
      for (const m of disposableMats) m.dispose();
      for (const t of damageTiers) {
        t.albedoMap.dispose();
        t.bumpMap.dispose();
        t.emissiveMap.dispose();
      }
    },
  };
}
