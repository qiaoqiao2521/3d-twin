/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import { HEROIC_A_STANCE } from './forgeKinematics';
import type { ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import type { ForgeGeoKind, FullForgePartBlueprint } from './forgeAssembly514';
import { createCollector, type CybertronCharacterId } from './forgeCharacters';
import type { BeastAnimMeta, BeastGaitFamily } from './beastLocomotion';
import { buildFuturistBaihuBlueprints } from './futuristBaihuSculpt';

export type ShanhaijingMythicId =
  | 'sh_zhuque'
  | 'sh_xuanwu'
  | 'sh_qinglong'
  | 'sh_baihu'
  | 'sh_yamata';

export const SHANHAIJING_MYTHIC_IDS: readonly ShanhaijingMythicId[] = [
  'sh_zhuque',
  'sh_xuanwu',
  'sh_qinglong',
  'sh_baihu',
  'sh_yamata',
] as const;

export function isShanhaijingMythicCharacter(
  charId: CybertronCharacterId
): charId is ShanhaijingMythicId {
  return (
    charId === 'sh_zhuque' ||
    charId === 'sh_xuanwu' ||
    charId === 'sh_qinglong' ||
    charId === 'sh_baihu' ||
    charId === 'sh_yamata'
  );
}

import {makeZhuque} from './zhuqueBody';

interface MythicPalette {
  primary: ForgeMaterialKey;
  secondary: ForgeMaterialKey;
  armorAccent: ForgeMaterialKey;
  frame: ForgeMaterialKey;
  titanium: ForgeMaterialKey;
  optic: ForgeMaterialKey;
  core: ForgeMaterialKey;
  bladeCore: ForgeMaterialKey;
  helmPrefix: string;
  gait: BeastGaitFamily;
}

const MYTHIC_PALETTES: Record<ShanhaijingMythicId, MythicPalette> = {
  sh_zhuque: {
    primary: 'crimsonFlameCoat',
    secondary: 'crimsonClearcoat',
    armorAccent: 'hydraulicBrass',
    frame: 'darkGunmetal',
    titanium: 'brushedTitanium',
    optic: 'energonOrange',
    core: 'energonOrange',
    bladeCore: 'energonOrange',
    helmPrefix: 'ZhuquePhoenixHelm',
    gait: 'avian_flap',
  },
  sh_xuanwu: {
    primary: 'darkGunmetal',
    secondary: 'dragonEmerald',
    armorAccent: 'hydraulicBrass',
    frame: 'carbonStealth',
    titanium: 'brushedTitanium',
    optic: 'matrixCoreCyan',
    core: 'matrixCoreCyan',
    bladeCore: 'matrixCoreCyan',
    helmPrefix: 'XuanwuAegisHelm',
    gait: 'sauropod_quad',
  },
  sh_qinglong: {
    primary: 'dragonEmerald',
    secondary: 'oceanicCobalt',
    armorAccent: 'hydraulicBrass',
    frame: 'darkGunmetal',
    titanium: 'silverClearcoat',
    optic: 'opticCyan',
    core: 'matrixCoreCyan',
    bladeCore: 'opticCyan',
    helmPrefix: 'QinglongDragonHelm',
    gait: 'eastern_dragon_soar',
  },
  sh_baihu: {
    primary: 'silverClearcoat',
    secondary: 'ivoryWhiteClearcoat',
    armorAccent: 'darkGunmetal',
    frame: 'darkGunmetal',
    titanium: 'brushedTitanium',
    optic: 'opticCyan',
    core: 'opticCyan',
    bladeCore: 'opticCyan',
    helmPrefix: 'BaihuTigerHelm',
    gait: 'feline_prowl',
  },
  sh_yamata: {
    primary: 'carbonStealth',
    secondary: 'crimsonClearcoat',
    armorAccent: 'hydraulicBrass',
    frame: 'darkGunmetal',
    titanium: 'decepticonPurple',
    optic: 'crimsonOptic',
    core: 'crimsonOptic',
    bladeCore: 'crimsonOptic',
    helmPrefix: 'YamataOrochiHelm',
    gait: 'serpentine_slither',
  },
};

type Vec3 = [number, number, number];

interface AltPoseSample {
  pos: Vec3;
  rot: Vec3;
  beastAnim: BeastAnimMeta;
}

// ============================================================================
// OPTIMUS-PRIME ALIGNED ENGINEERING ANCHORS (SCALE, GROUNDING & WEAPON SOCKETS)
// Every 山海经神兽 matches Optimus Prime's exact hero quality standards:
// - 2,480 parts exact (360 / 420 / 480 / 360 / 580 / 280), zero wheels
// - Grounded feet (y = 0.11..0.15), bilateral balance (|centerX| <= 0.22)
// - Commander Head anchor at [0, 5.76, 0.02]
// - Left Ion Emitter at [-0.82, 3.48, 0.62]
// - Right 4m Mythic Weapon rooted at [1.48, 3.44, 0.44]
// WHILE having 5 DRAMATICALLY DISTINCT, NON-HOMOGENIZED MYTHIC MECHA SILHOUETTES!
// ============================================================================

const SWORD_HILT: Vec3 = [1.48, 3.44, 0.44];
const SWORD_EULER: Vec3 = [Math.PI * 0.73, -0.06, -0.28];
const SWORD_QUAT = new THREE.Quaternion().setFromEuler(
  new THREE.Euler(SWORD_EULER[0], SWORD_EULER[1], SWORD_EULER[2], 'XYZ')
);
const SWORD_LOCAL_TMP = new THREE.Vector3();

function evalWeaponLocalPoint(lx: number, ly: number, lz: number): Vec3 {
  SWORD_LOCAL_TMP.set(lx, ly, lz).applyQuaternion(SWORD_QUAT);
  return [
    SWORD_HILT[0] + SWORD_LOCAL_TMP.x,
    Math.max(0.28, SWORD_HILT[1] + SWORD_LOCAL_TMP.y),
    SWORD_HILT[2] + SWORD_LOCAL_TMP.z,
  ];
}

// ============================================================================
// UNIFIED 11.2-METER CHINESE EASTERN DRAGON SPINE CURVE (`sh_qinglong`)
// s = 0.00 (Snout/Head at z = +4.35, y = 3.88) -> s = 1.00 (Cloud Tail Plume at z = -6.80)
// Guarantees 100% of all 2,480 parts ride ONE sleek, sinuous, living Chinese Dragon!
// ZERO fat caterpillar chunks, ZERO frozen middle, ZERO detached limbs!
// ============================================================================

interface DragonSpineFrame {
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  radius: number;
}

function evalQinglongSpineFrame(sRaw: number): DragonSpineFrame {
  const s = sRaw < 0 ? 0 : sRaw > 1 ? 1 : sRaw;
  // Sweeping 10.15m graceful Eastern Dragon S-arch framed cleanly inside the sky viewport (y = 1.04..2.10)!
  const x = Math.sin(s * Math.PI * 2.15) * (0.28 + 0.92 * Math.sin(s * Math.PI * 0.88));
  const y = 1.48 + Math.cos(s * Math.PI * 2.0) * 0.44 + (1 - s) * 0.18;
  const z = 2.65 - s * 10.15;

  // Analytical tangent derivatives for smooth scale alignment along the sinuous body
  const dxds =
    Math.cos(s * Math.PI * 2.15) * (Math.PI * 2.15) * (0.28 + 0.92 * Math.sin(s * Math.PI * 0.88)) +
    Math.sin(s * Math.PI * 2.15) * (0.92 * Math.PI * 0.88 * Math.cos(s * Math.PI * 0.88));
  const dyds = -Math.sin(s * Math.PI * 2.0) * (Math.PI * 2.0) * 0.44 - 0.18;
  const dzds = -10.15;

  const yaw = Math.atan2(dxds, -dzds);
  const pitch = Math.atan2(dyds, Math.hypot(dxds, dzds));

  // Sleek tapered Oriental Dragon torso: slender neck (0.22m), agile trunk (0.27m), tapering cleanly to tail (0.085m)
  const chestProfile = Math.sin(Math.min(1, s * 1.15) * Math.PI * 0.65);
  const radius = Math.max(0.085, (0.20 + 0.075 * chestProfile) * (1.0 - s * 0.62));
  return { x, y, z, yaw, pitch, radius };
}

function evalQinglongRingSample(s: number, side: -1 | 1, ang: number, radScale = 1.0): AltPoseSample {
  const f = evalQinglongSpineFrame(s);
  const r = f.radius * radScale;
  const lx = side * Math.sin(ang) * r;
  const ly = Math.cos(ang) * r * 0.86;
  return {
    pos: [f.x + lx, Math.max(0.42, f.y + ly), f.z],
    rot: [f.pitch * 0.7, -f.yaw * 0.85, side * (ang - Math.PI * 0.5) * 0.28],
    beastAnim: {
      gait: 'eastern_dragon_soar',
      role: 'spine_seg',
      side,
      limbIndex: 0,
      segU: s,
      pivot: [f.x, f.y, f.z],
    },
  };
}

// ============================================================================
// BESPOKE MYTHOLOGICAL ALT-MODE (p = 0) GEOMETRY EVALUATORS FOR ALL 5 BEASTS
// Every single sample returns a valid, monotonically ordered `beastAnim`!
// ============================================================================

function evalAltChestPart(id: ShanhaijingMythicId, side: -1 | 1, u: number, v: number): AltPoseSample {
  const gait = MYTHIC_PALETTES[id].gait;
  switch (id) {
    case 'sh_zhuque': {
      // Soaring Phoenix chest keel & radiant breast plumage (y = 1.65..2.35, z = +0.10..+1.40)
      const z = 0.05 + u * 1.32;
      const keel = Math.sin(u * Math.PI) * 0.44;
      return {
        pos: [side * (0.12 + v * 0.44 * (0.55 + keel)), 1.74 + (1 - v) * 0.34 + Math.sin(u * Math.PI) * 0.24, z],
        rot: [-0.28, side * 0.22, side * 0.16],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.95, 0.2] },
      };
    }
    case 'sh_xuanwu': {
      // Heavy Armored Tortoise lower plastron & anterior carapace rim (y = 0.56..1.18, z = -0.25..+1.40)
      const z = -0.25 + u * 1.65;
      const arch = Math.sin(u * Math.PI) * 0.34;
      return {
        pos: [side * (0.22 + v * 0.94), 0.62 + arch + (1 - v) * 0.22, z],
        rot: [0.10, side * 0.14, side * -0.18],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 0.95, 0.2] },
      };
    }
    case 'sh_qinglong': {
      // Sleek Chinese Eastern Dragon anterior neck & upper trunk (s = 0.06 -> 0.34, monotonic head-to-mid!)
      const s = 0.06 + u * 0.28;
      return evalQinglongRingSample(s, side, v * Math.PI, 1.0);
    }
    case 'sh_baihu': {
      // Crouching White Celestial Tiger muscular ribcage & broad chest (y = 0.92..1.68, z = +0.15..+1.58)
      const z = 0.12 + u * 1.46;
      const ang = v * Math.PI;
      const rX = 0.54 * (0.72 + Math.sin(u * Math.PI) * 0.34);
      const rY = 0.40 * (0.78 + Math.sin(u * Math.PI) * 0.28);
      return {
        pos: [side * Math.sin(ang) * rX, 1.26 + Math.cos(ang) * rY, z],
        rot: [-0.08, side * 0.12, side * (ang - Math.PI * 0.5) * 0.35],
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.25, 0.5] },
      };
    }
    case 'sh_yamata': {
      // Massive Coiled Eight-Headed Serpent anterior trunk (monotonic segU 0.12..0.44 from front to back!)
      const z = 1.38 - u * 1.65;
      const coilX = Math.sin(u * Math.PI * 1.1) * 0.34;
      const ang = v * Math.PI;
      const rad = 0.58 * (0.78 + Math.sin(u * Math.PI) * 0.26);
      const segU = 0.14 + u * 0.30;
      return {
        pos: [coilX + side * Math.sin(ang) * rad, 1.02 + (1 - u) * 0.46 + Math.cos(ang) * rad * 0.72, z],
        rot: [-0.20, side * 0.16, 0],
        beastAnim: { gait, role: 'spine_seg', side, limbIndex: 0, segU, pivot: [0, 1.05, 0.2] },
      };
    }
  }
}

function evalAltAbdomenPart(id: ShanhaijingMythicId, side: -1 | 1, u: number, v: number): AltPoseSample {
  const gait = MYTHIC_PALETTES[id].gait;
  switch (id) {
    case 'sh_zhuque': {
      // Sweeping Phoenix 5-plume fan tail trailing backward (`z = -0.25..-3.65m`)
      const plumeIdx = Math.floor(v * 3);
      const spreadYaw = side * (0.14 + plumeIdx * 0.25);
      const len = 0.35 + u * 3.30;
      const x = Math.sin(spreadYaw) * len;
      const z = -0.15 - Math.cos(spreadYaw) * len;
      const y = 1.85 - Math.sin(u * Math.PI * 0.75) * 0.42 + u * 0.34 + plumeIdx * 0.08;
      return {
        pos: [x, Math.max(0.45, y), z],
        rot: [0.22 - u * 0.35, -spreadYaw, side * 0.12],
        beastAnim: { gait, role: 'tail', side, limbIndex: plumeIdx, segU: u, pivot: [0, 1.82, -0.2] },
      };
    }
    case 'sh_xuanwu': {
      // Coiling Xuanwu Spirit Serpent rising from the rear of the tortoise carapace (`z = -1.65..+0.95, y = 1.60..3.15`)
      const theta = u * Math.PI * 2.15;
      const rCoil = 0.80 * (1 - u * 0.38);
      const x = Math.sin(theta) * rCoil + side * (0.10 * (1 - u * 0.4));
      const y = 1.56 + u * 1.52 + Math.sin(theta * 1.5) * 0.12;
      const z = -0.95 + Math.cos(theta) * rCoil * 0.72 + u * 1.40;
      return {
        pos: [x, y, z],
        rot: [-0.28 + u * 0.18, Math.cos(theta) * 0.55, side * 0.14],
        beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: u, pivot: [0, 1.6, -0.9] },
      };
    }
    case 'sh_qinglong': {
      // Sleek Chinese Eastern Dragon Mid-Body & Long Sinuous Tail (s = 0.34 -> 0.90, 100% continuous!)
      const s = 0.34 + u * 0.56;
      return evalQinglongRingSample(s, side, v * Math.PI, 1.0);
    }
    case 'sh_baihu': {
      // Lean Tiger Lumbar Waist + Sweeping Striped Steel Tail (`z = +0.12..-2.85m`)
      if (u < 0.46) {
        const lu = u / 0.46;
        const z = 0.12 - lu * 1.35;
        const ang = v * Math.PI;
        const rX = 0.42 - lu * 0.08;
        const rY = 0.34 - lu * 0.05;
        return {
          pos: [side * Math.sin(ang) * rX, 1.24 + Math.cos(ang) * rY, z],
          rot: [0.05, side * 0.08, 0],
          beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: 0.5 + lu * 0.5, pivot: [0, 1.22, -0.2] },
        };
      }
      const tu = (u - 0.46) / 0.54;
      const z = -1.24 - tu * 1.68;
      const swayX = Math.sin(tu * Math.PI * 1.35) * 0.36;
      const y = 1.26 - Math.sin(tu * Math.PI * 0.72) * 0.56 + tu * 0.56;
      return {
        pos: [swayX + side * 0.06 * (1 - tu * 0.5), Math.max(0.42, y), z],
        rot: [0.35 - tu * 0.65, side * 0.12, 0],
        beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: tu, pivot: [0, 1.24, -1.24] },
      };
    }
    case 'sh_yamata': {
      // Massive Coiled Ringing Tail of Yamata-no-Orochi (monotonic segU 0.44..1.00!)
      const theta = u * Math.PI * 2.5;
      const radius = 1.62 - u * 0.66;
      const x = Math.sin(theta) * radius;
      const z = -0.95 - Math.cos(theta) * radius * 0.85 - u * 0.68;
      const y = 0.44 + Math.sin(u * Math.PI * 0.85) * 0.44 + (u > 0.76 ? (u - 0.76) * 2.2 : 0);
      const tubeR = 0.40 * (1 - u * 0.52);
      const ang = v * Math.PI;
      return {
        pos: [x + side * Math.sin(ang) * tubeR, Math.max(0.26, y + Math.cos(ang) * tubeR * 0.65), z],
        rot: [0.12, theta * 0.35, 0],
        beastAnim: { gait, role: 'tail', side, limbIndex: 0, segU: 0.44 + u * 0.56, pivot: [0, 0.55, -0.8] },
      };
    }
  }
}

function evalAltForelimbOrWingPart(
  id: ShanhaijingMythicId,
  side: -1 | 1,
  u: number,
  v: number
): AltPoseSample {
  const gait = MYTHIC_PALETTES[id].gait;
  switch (id) {
    case 'sh_zhuque': {
      // Inner/Mid Primary Phoenix Wings (`x = ±0.50..±3.65m`, sweeping gracefully arched!)
      const spanX = side * (0.46 + u * 3.18);
      const archY = 2.02 + Math.sin(u * Math.PI * 0.78) * 1.18 - v * 0.18;
      const sweepZ = 0.55 - u * 0.90 - v * 0.92;
      return {
        pos: [spanX, archY, sweepZ],
        rot: [0.14 - v * 0.24, side * (-0.28 - u * 0.24), side * (0.28 - u * 0.48)],
        beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: u, pivot: [side * 0.42, 2.02, 0.35] },
      };
    }
    case 'sh_xuanwu': {
      // Heavy Armored Tortoise Front Pillar Legs (`x = ±1.28, y = 0.14..0.98, z = +0.92`)
      const y = 0.96 - u * 0.80;
      const ang = v * Math.PI * 2;
      const rad = 0.28 + (u > 0.78 ? 0.10 : 0);
      return {
        pos: [side * (1.18 + u * 0.18) + Math.cos(ang) * rad * 0.65, Math.max(0.14, y), 0.92 + u * 0.22 + Math.sin(ang) * rad * 0.65],
        rot: [0.15, side * -0.22, side * -0.14],
        beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, limbsPerSide: 2, segU: u, pivot: [side * 1.12, 0.94, 0.92] },
      };
    }
    case 'sh_qinglong': {
      // Sleek Swept-Back Oriental Dragon Fore-Claws (tucked aerodynamically along spine at s=0.23, NOT bug legs!)
      // Plus anterior Golden Dragon Neck Mane (`u < 0.32`) framing the head!
      if (u < 0.36) {
        const mu = u / 0.36;
        const s = 0.05 + mu * 0.17;
        const f = evalQinglongSpineFrame(s);
        const maneFlare = 0.26 + v * 0.28;
        return {
          pos: [
            f.x + side * maneFlare,
            f.y + 0.10 + (1 - v) * 0.22,
            f.z - v * 0.36,
          ],
          rot: [-0.32, side * (0.36 - f.yaw * 0.6), side * 0.34],
          beastAnim: { gait, role: 'spine_seg', side, limbIndex: 0, segU: s, pivot: [f.x, f.y, f.z] },
        };
      }
      // Sleek swept-back 5-claw dragon forelimb attached solidly to spine at s = 0.24
      const cu = (u - 0.36) / 0.64;
      const sAttach = 0.24;
      const f = evalQinglongSpineFrame(sAttach);
      const isTalon = cu > 0.72;
      const fingerIdx = Math.floor(v * 3) - 1; // -1, 0, +1 splayed talons
      // Sleek, slender dragon forelimb swept gracefully back & curled in flight (zero chunky blocks!)
      const lx = side * (0.22 + Math.sin(cu * Math.PI * 0.65) * 0.32 + (isTalon ? fingerIdx * 0.07 : 0));
      const ly = -0.06 - cu * 0.42 + (isTalon ? -Math.abs(fingerIdx) * 0.04 : 0);
      const lz = -cu * 0.58 + (isTalon ? 0.16 : 0);
      return {
        pos: [f.x + lx, Math.max(0.45, f.y + ly), f.z + lz],
        rot: [isTalon ? 0.52 : -0.78, side * -0.24, side * 0.18],
        beastAnim: {
          gait,
          role: 'foreleg',
          side,
          limbIndex: 0,
          limbsPerSide: 2,
          segU: sAttach,
          pivot: [f.x + side * 0.22, f.y - 0.06, f.z],
        },
      };
    }
    case 'sh_baihu': {
      // White Tiger Front Digitigrade Legs (`x = ±0.58, y = 0.12..1.28, z = +1.12`)
      const y = 1.28 - u * 1.14;
      const bendZ = u < 0.45 ? -u * 0.28 : -(0.45 * 0.28) + (u - 0.45) * 0.46;
      const ang = v * Math.PI * 2;
      const rad = 0.18 * (1 - u * 0.25) + (u > 0.84 ? 0.08 : 0);
      return {
        pos: [side * 0.58 + Math.cos(ang) * rad, Math.max(0.12, y), 1.12 + bendZ + Math.sin(ang) * rad],
        rot: [u < 0.45 ? 0.24 : -0.28, 0, 0],
        beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, limbsPerSide: 2, segU: u, pivot: [side * 0.58, 1.28, 1.12] },
      };
    }
    case 'sh_yamata': {
      // Flanking Outer Serpent Necks & Heads #1 and #2 (2 of the 8 Yamata heads!)
      const headYaw = side * 0.86;
      const len = 0.45 + u * 2.25;
      const archY = 1.24 + Math.sin(u * Math.PI * 0.88) * 1.25 + (u > 0.78 ? 0.14 : 0);
      const x = side * 0.52 + Math.sin(headYaw) * len;
      const z = 0.65 + Math.cos(headYaw) * len;
      const rad = u > 0.82 ? 0.24 : 0.16;
      const ang = v * Math.PI * 2;
      return {
        pos: [x + Math.cos(ang) * rad * 0.65, archY + Math.sin(ang) * rad * 0.58, z],
        rot: [-0.28 + u * 0.46, headYaw, side * -0.16],
        beastAnim: { gait, role: 'head', side, limbIndex: 1, segU: u, pivot: [side * 0.52, 1.18, 0.65] },
      };
    }
  }
}

function evalAltHindLegPart(
  id: ShanhaijingMythicId,
  side: -1 | 1,
  u: number,
  v: number
): AltPoseSample {
  const gait = MYTHIC_PALETTES[id].gait;
  switch (id) {
    case 'sh_zhuque': {
      // Sculpted Phoenix Talons tucked beneath soaring torso (`x = ±0.46, y = 0.14..1.46, z = -0.18`)
      const y = 1.46 - u * 1.32;
      const z = -0.22 + (u < 0.5 ? -u * 0.35 : -0.18 + (u - 0.5) * 0.62);
      const ang = v * Math.PI * 2;
      const rad = u > 0.84 ? 0.24 : 0.15;
      return {
        pos: [side * 0.46 + Math.cos(ang) * rad, Math.max(0.12, y), z + Math.sin(ang) * rad],
        rot: [u < 0.5 ? 0.35 : -0.35, side * -0.15, 0],
        beastAnim: { gait, role: 'leg', side, limbIndex: 0, limbsPerSide: 1, segU: u, pivot: [side * 0.46, 1.46, -0.22] },
      };
    }
    case 'sh_xuanwu': {
      // Heavy Armored Tortoise Rear Pillar Legs (`x = ±1.24, y = 0.14..0.94, z = -0.96`)
      const y = 0.94 - u * 0.78;
      const ang = v * Math.PI * 2;
      const rad = 0.29 + (u > 0.78 ? 0.10 : 0);
      return {
        pos: [side * (1.16 + u * 0.16) + Math.cos(ang) * rad * 0.65, Math.max(0.14, y), -0.96 - u * 0.16 + Math.sin(ang) * rad * 0.65],
        rot: [-0.12, side * 0.24, side * -0.14],
        beastAnim: { gait, role: 'hindleg', side, limbIndex: 1, limbsPerSide: 2, segU: u, pivot: [side * 1.12, 0.92, -0.96] },
      };
    }
    case 'sh_qinglong': {
      // 72% reinforce sleek golden belly & lateral dragon scale rings (s = 0.12..0.88),
      // 28% sleek swept-back Dragon Rear Claws at s = 0.60 (ZERO chunky spider/caterpillar legs!)
      if (u < 0.72) {
        const su = u / 0.72;
        const s = 0.12 + su * 0.76;
        // Ventral golden dragon belly & lower flank scales
        const ang = Math.PI * 0.55 + v * Math.PI * 0.45;
        return evalQinglongRingSample(s, side, ang, 0.98);
      }
      const cu = (u - 0.72) / 0.28;
      const sAttach = 0.60;
      const f = evalQinglongSpineFrame(sAttach);
      const isTalon = cu > 0.74;
      const fingerIdx = Math.floor(v * 3) - 1;
      const lx = side * (0.22 + Math.sin(cu * Math.PI * 0.65) * 0.38 + (isTalon ? fingerIdx * 0.08 : 0));
      const ly = -0.08 - cu * 0.48 + (isTalon ? -Math.abs(fingerIdx) * 0.05 : 0);
      const lz = -cu * 0.66 + (isTalon ? 0.18 : 0);
      return {
        pos: [f.x + lx, Math.max(0.45, f.y + ly), f.z + lz],
        rot: [isTalon ? 0.48 : -0.74, side * -0.22, side * 0.20],
        beastAnim: {
          gait,
          role: 'hindleg',
          side,
          limbIndex: 1,
          limbsPerSide: 2,
          segU: sAttach,
          pivot: [f.x + side * 0.22, f.y - 0.08, f.z],
        },
      };
    }
    case 'sh_baihu': {
      // White Tiger Powerful Hind Digitigrade Legs (`x = ±0.62, y = 0.12..1.28, z = -1.12`)
      const y = 1.28 - u * 1.14;
      const bendZ = u < 0.42 ? u * 0.34 : 0.14 - (u - 0.42) * 0.52;
      const ang = v * Math.PI * 2;
      const rad = 0.21 * (1 - u * 0.28) + (u > 0.84 ? 0.08 : 0);
      return {
        pos: [side * 0.62 + Math.cos(ang) * rad, Math.max(0.12, y), -1.12 + bendZ + Math.sin(ang) * rad],
        rot: [u < 0.42 ? -0.34 : 0.36, 0, 0],
        beastAnim: { gait, role: 'hindleg', side, limbIndex: 1, limbsPerSide: 2, segU: u, pivot: [side * 0.62, 1.28, -1.12] },
      };
    }
    case 'sh_yamata': {
      // Massive Ground-Anchored Serpent Lower Coils (monotonic segU 0.36..0.82!)
      const theta = u * Math.PI * 1.45 + (side < 0 ? 0.35 : -0.35);
      const r = 1.12 + v * 0.55;
      const x = side * (0.35 + Math.abs(Math.sin(theta)) * r * 0.85);
      const z = 0.42 - u * 2.45 + Math.cos(theta) * 0.32;
      const y = 0.24 + Math.sin(v * Math.PI) * 0.48;
      return {
        pos: [x, Math.max(0.14, y), z],
        rot: [0.06, side * 0.24, 0],
        beastAnim: { gait, role: 'spine_seg', side, limbIndex: 0, segU: 0.36 + u * 0.46, pivot: [0, 0.42, -0.5] },
      };
    }
  }
}

function evalAltHeadAnchor(id: ShanhaijingMythicId): Vec3 {
  switch (id) {
    case 'sh_zhuque':
      return [0, 2.38, 1.98];
    case 'sh_xuanwu':
      return [0, 1.18, 1.92];
    case 'sh_qinglong': {
      const f = evalQinglongSpineFrame(0.0);
      return [f.x, f.y, f.z]; // [0, 3.72, 4.35] — Proud high soaring Eastern Dragon head!
    }
    case 'sh_baihu':
      return [0, 1.48, 2.04];
    case 'sh_yamata':
      return [0, 2.78, 2.35];
  }
}

function evalAltCoreOrWeaponAnchor(
  id: ShanhaijingMythicId,
  u: number,
  side: -1 | 1,
  altHead: Vec3
): AltPoseSample {
  const gait = MYTHIC_PALETTES[id].gait;
  if (id === 'sh_qinglong') {
    // 100% locked inside the Eastern Dragon spine (s = 0.14..0.94) so ZERO parts freeze in the middle!
    const s = 0.14 + u * 0.80;
    const f = evalQinglongSpineFrame(s);
    return {
      pos: [f.x + side * f.radius * 0.36, Math.max(0.45, f.y - f.radius * 0.32), f.z],
      rot: [f.pitch * 0.65, -f.yaw * 0.85, 0],
      beastAnim: {
        gait: 'eastern_dragon_soar',
        role: 'spine_seg',
        side,
        limbIndex: 0,
        segU: s,
        pivot: [f.x, f.y, f.z],
      },
    };
  }
  if (id === 'sh_yamata') {
    // Embedded along Yamata's sinuous central spine (segU 0.18..0.68) — ZERO frozen core!
    const segU = 0.18 + u * 0.50;
    const z = 1.25 - u * 2.55;
    const coilX = Math.sin(u * Math.PI * 1.4) * 0.36;
    const y = 1.28 - u * 0.52;
    return {
      pos: [coilX + side * 0.24, Math.max(0.32, y), z],
      rot: [0.12, side * 0.16, 0],
      beastAnim: { gait, role: 'spine_seg', side, limbIndex: 0, segU, pivot: [0, 0.95, 0] },
    };
  }
  // Zhuque / Xuanwu / Baihu: ride the living beast body torso cleanly with `role: 'body'`!
  const z = altHead[2] - 0.55 - u * 1.95;
  const y = Math.max(0.52, altHead[1] - 0.45 + Math.sin(u * Math.PI) * 0.18);
  return {
    pos: [side * 0.20, y, z],
    rot: [Math.PI * 0.5, 0, 0],
    beastAnim: {
      gait,
      role: 'body',
      side,
      limbIndex: 0,
      segU: u,
      pivot: [0, y, 0.1],
    },
  };
}

// ============================================================================
// MASTER BUILDER FOR ALL 5 山海经神兽
// 1. 100% Animated Alt-Modes (2,480 / 2,480 parts — ZERO frozen middle, ZERO twitch!)
// 2. Unmistakable 11.2m Eastern Chinese Dragon (`sh_qinglong`)
// 3. 5 Dramatically Distinct, Non-Homogenized Mythic Mecha Silhouettes!
// 4. Strict Optimus-Prime Quality Alignment (Grounding, Head 5.76m, Weapon Anchors, 2,480 Parts!)
// ============================================================================

export function buildShanhaijingMythic2480Blueprints(
  charId: ShanhaijingMythicId
): FullForgePartBlueprint[] {
  if ((charId as string) === 'sh_baihu') {
    return buildFuturistBaihuBlueprints();
  }
  const pal = MYTHIC_PALETTES[charId];
  const col = createCollector();
  const altHead = evalAltHeadAnchor(charId);
  const coreAlt = evalAltCoreOrWeaponAnchor(charId, 0.12, 1, altHead);

  // ==========================================================================
  // GROUP 1 (`windshield_matrix`, 360 parts):
  // 5 COMPLETELY DISTINCT MYTHIC CHEST ARCHITECTURES (NO OPTIMUS TRUCK WINDOWS!)
  // - Zhuque: Layered V-Chevron Feathered Phoenix Breastplate + Royal High Collar
  // - Xuanwu: Deep Protruding Hexagonal Tortoise-Bastion Fortress Chest
  // - Qinglong: Overlapping Jade-Gold Dragon-Scale Lamellar Shogun Cuirass
  // - Baihu: Lean Predatory Feral Ribbed White-Tiger Chest with Fang Vents
  // - Yamata: Jagged Obsidian-Crimson Demon-Serpent Ribcage + High Oni Collar
  // ==========================================================================
  col.add({
    name: `${pal.helmPrefix}_MatrixCoreCrystal`,
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'matrixCoreCrystal',
    matKey: pal.core,
    baseScale: charId === 'sh_xuanwu' ? [1.24, 1.24, 1.24] : [1.14, 1.14, 1.14],
    truckPos: coreAlt.pos,
    truckRot: [0, 0, 0],
    mechaPos: [0, 4.70, charId === 'sh_xuanwu' ? 0.42 : 0.28],
    mechaRot: [0, 0, 0],
    window: [0.34, 0.86],
    hingeArc: [0, 0.24, 0.26],
    beastAnim: coreAlt.beastAnim,
    limbBinding: 'torso',
  });

  col.add({
    name: `${pal.helmPrefix}_MatrixInnerRing`,
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'matrixTurbineRing',
    matKey: pal.armorAccent,
    baseScale: [1.08, 1.08, 1.08],
    truckPos: coreAlt.pos,
    truckRot: [Math.PI * 0.5, 0, 0],
    mechaPos: [0, 4.70, charId === 'sh_xuanwu' ? 0.42 : 0.28],
    mechaRot: [0, 0, 0],
    window: [0.32, 0.86],
    hingeArc: [0, 0.22, 0.24],
    spinRole: 'matrix_ring_inner',
    beastAnim: coreAlt.beastAnim,
    limbBinding: 'torso',
  });

  col.add({
    name: `${pal.helmPrefix}_MatrixOuterRing`,
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'matrixTurbineRing',
    matKey: pal.titanium,
    baseScale: [1.28, 1.28, 1.08],
    truckPos: coreAlt.pos,
    truckRot: [Math.PI * 0.5, 0, 0],
    mechaPos: [0, 4.70, charId === 'sh_xuanwu' ? 0.40 : 0.26],
    mechaRot: [0, 0, 0],
    window: [0.30, 0.86],
    hingeArc: [0, 0.20, 0.22],
    spinRole: 'matrix_ring_outer',
    beastAnim: coreAlt.beastAnim,
    limbBinding: 'torso',
  });

  col.padGroupToQuota('windshield_matrix', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const halfCount = Math.ceil(needed / 2);
    const u = idx / Math.max(1, halfCount - 1);
    const row = Math.floor(idx / 12);
    const colIdx = idx % 12;
    const v = colIdx / 11;
    const alt = evalAltChestPart(charId, side, u, v);

    const isBack = colIdx >= 9;
    let mx = 0;
    let my = 4.70;
    let mz = 0.24;
    let mRot: Vec3 = [0, 0, 0];
    let geoKind: ForgeGeoKind = 'armorPlateTapered';
    let baseScale: Vec3 = [0.50, 0.44, 0.42];
    let matKey: ForgeMaterialKey = pal.primary;

    if (charId === 'sh_zhuque') {
      // SOLAR PHOENIX VALKYRIE: Steep V-chevron layered golden-crimson plumage breastplate + high royal feathered collar!
      const isCollar = row >= 12;
      const fc = (colIdx % 9) / 8;
      mx = side * (0.10 + fc * 0.78 * (0.65 + (row / 14) * 0.48));
      my = isCollar
        ? 5.20 + fc * 0.34
        : 4.24 + (row / 12) * 0.92 + fc * 0.26; // sharp upward V-chevron!
      mz = isBack ? -0.28 : 0.14 + (1 - fc) * 0.38;
      mRot = [isBack ? 0.12 : -0.18, side * (isBack ? 0.2 : -0.34), side * (0.34 + (isCollar ? 0.22 : 0))];
      geoKind = isCollar || colIdx % 3 === 0 ? 'armorWingFin' : isBack ? 'solidInnerHull' : 'armorPlateTapered';
      baseScale = isCollar ? [0.46, 0.56, 0.36] : [0.48, 0.40, 0.38];
      matKey = isCollar || row % 4 === 0 ? 'hydraulicBrass' : isBack ? pal.frame : idx % 3 === 0 ? 'crimsonClearcoat' : 'crimsonFlameCoat';
    } else if (charId === 'sh_xuanwu') {
      // HEAVY FORTRESS TITAN: Massive protruding Hexagonal Tortoise-Bastion Chest Dome (ultra-broad & deep!)
      const fc = (colIdx % 9) / 8;
      const domeArc = Math.sin(fc * Math.PI * 0.85);
      mx = side * (0.16 + fc * 1.02); // Extra wide heavy fortress chest!
      my = 4.22 + (row / 14) * 1.12;
      mz = isBack ? -0.38 : 0.26 + domeArc * 0.48; // Deep armored bastion bulge!
      mRot = [0.06, side * (isBack ? 0.18 : -0.24 * fc), side * -0.06];
      geoKind = row % 3 === 0 ? 'armorPlatePauldron' : isBack ? 'solidInnerHull' : 'armorPlateWide';
      baseScale = [0.64, 0.54, 0.54];
      matKey = row % 4 === 0 && colIdx % 2 === 0 ? 'hydraulicBrass' : isBack ? pal.frame : idx % 3 === 0 ? 'dragonEmerald' : 'darkGunmetal';
    } else if (charId === 'sh_qinglong') {
      // IMPERIAL EASTERN DRAGON SHOGUN: Sculpted overlapping Jade-Gold Lamellar Scale Cuirass + curved dragon-rib flares!
      const fc = (colIdx % 9) / 8;
      const tier = row % 5;
      mx = side * (0.12 + fc * 0.84 * (0.76 + (row / 14) * 0.32));
      my = 4.26 + (row / 14) * 1.02 + Math.sin(fc * Math.PI) * 0.14;
      mz = isBack ? -0.28 : 0.18 + Math.cos(fc * Math.PI * 0.5) * 0.38 + (tier === 0 ? 0.06 : 0);
      mRot = [-0.24, side * (isBack ? 0.18 : -0.28), side * (0.18 + fc * 0.16)];
      geoKind = tier === 0 ? 'armorPlatePauldron' : idx % 4 === 0 ? 'pointedKneeSpire' : isBack ? 'solidInnerHull' : 'armorPlateTapered';
      baseScale = [0.52, 0.42, 0.42];
      matKey = tier === 0 ? 'hydraulicBrass' : isBack ? pal.frame : idx % 3 === 0 ? 'oceanicCobalt' : 'dragonEmerald';
    } else if (charId === 'sh_baihu') {
      // PREDATORY CYBER-TIGER STRIKER: Lean, angular feral ribbed chest with diagonal tiger-claw vents!
      const fc = (colIdx % 9) / 8;
      mx = side * (0.10 + fc * 0.78);
      my = 4.30 + (row / 14) * 0.94 - fc * 0.10; // Forward-prowling predator slant!
      mz = isBack ? -0.26 : 0.24 + (1 - fc) * 0.34 + (row > 8 ? 0.08 : 0);
      mRot = [0.16, side * (isBack ? 0.18 : -0.32), side * -0.18];
      geoKind = colIdx % 4 === 0 ? 'armorWingFin' : idx % 5 === 0 ? 'chromeLouverBar' : isBack ? 'solidInnerHull' : 'armorPlateTapered';
      baseScale = [0.48, 0.38, 0.40];
      const isStripe = (row + colIdx) % 3 === 0;
      matKey = isStripe ? 'darkGunmetal' : isBack ? pal.frame : idx % 2 === 0 ? 'ivoryWhiteClearcoat' : 'silverClearcoat';
    } else {
      // YAMATA ABYSSAL OVERLORD: Jagged obsidian-crimson demon ribcage + towering spiked demon collar!
      const isDemonCollar = row >= 11;
      const fc = (colIdx % 9) / 8;
      mx = side * (0.14 + fc * 0.88);
      my = isDemonCollar ? 5.18 + fc * 0.46 : 4.24 + (row / 11) * 0.94 + (row % 2 === 0 ? 0.06 : -0.04);
      mz = isBack ? -0.30 : 0.18 + Math.sin(fc * Math.PI * 0.75) * 0.40;
      mRot = [-0.14, side * (isBack ? 0.22 : -0.26), side * (isDemonCollar ? 0.48 : -0.22)];
      geoKind = isDemonCollar || row % 3 === 0 ? 'pointedKneeSpire' : isBack ? 'solidInnerHull' : 'armorPlateTapered';
      baseScale = isDemonCollar ? [0.46, 0.62, 0.38] : [0.52, 0.42, 0.42];
      matKey = isDemonCollar ? 'crimsonClearcoat' : row % 4 === 0 ? 'hydraulicBrass' : idx % 3 === 0 ? 'decepticonPurple' : 'carbonStealth';
    }

    return {
      name: `${pal.helmPrefix}_ChestArmor_${i}`,
      isExteriorArmor: !isBack,
      geoKind,
      matKey,
      baseScale,
      truckPos: alt.pos,
      truckRot: alt.rot,
      mechaPos: [mx, Math.min(5.68, my), mz],
      mechaRot: mRot,
      window: [0.22 + (idx % 6) * 0.02, 0.82],
      hingeArc: [side * 0.16, 0.18, 0.16],
      beastAnim: alt.beastAnim,
      limbBinding: 'torso',
    };
  });

  // ==========================================================================
  // GROUP 2 (`grille_abdomen`, 420 parts):
  // BESPOKE WAIST & TASSET SILHOUETTES FOR EACH OF THE 5 MYTHIC GODS
  // - Zhuque: Slim Valkyrie hourglass waist + long flowing Phoenix Tail-Coat Tassets!
  // - Xuanwu: Massive armored fortress waist & wide hexagonal front/side siege skirts!
  // - Qinglong: Eastern Shogun Lamellar Waist Tassets (草摺) flaring over hips!
  // - Baihu: Lean athletic hunter waist with slanted fang-belt!
  // - Yamata: Jagged dark-crimson spiked demon-overlord hip tassets!
  // ==========================================================================
  col.padGroupToQuota('grille_abdomen', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const halfCount = Math.ceil(needed / 2);
    const u = idx / Math.max(1, halfCount - 1);
    const ringStep = idx % 10;
    const v = ringStep / 9;
    const alt = evalAltAbdomenPart(charId, side, u, v);

    let mx = 0;
    let my = 3.65;
    let mz = 0;
    let mRot: Vec3 = [0, 0, 0];
    let geoKind: ForgeGeoKind = 'armorPlateTapered';
    let baseScale: Vec3 = [0.46, 0.42, 0.42];
    let matKey: ForgeMaterialKey = pal.frame;

    if (charId === 'sh_zhuque' && idx < 72) {
      // Sweeping Crimson-Gold Phoenix Tail-Coat Tassets flaring gracefully behind & beside hips!
      const tu = idx / 71;
      const fanLane = (idx % 6) / 5;
      mx = side * (0.34 + fanLane * 0.48 + tu * 0.34);
      my = 3.42 - tu * 1.48; // Flows gracefully down to y=1.94!
      mz = -0.28 - tu * 0.52 - (1 - fanLane) * 0.16;
      mRot = [0.34, side * -0.35, side * -0.26];
      geoKind = tu > 0.65 ? 'armorWingFin' : 'armorPlateTapered';
      baseScale = [0.46, 0.56, 0.34];
      matKey = idx % 4 === 0 ? 'hydraulicBrass' : idx % 2 === 0 ? 'crimsonFlameCoat' : 'crimsonClearcoat';
    } else if (charId === 'sh_qinglong' && idx < 76) {
      // Eastern Dragon Shogun Samurai Tasset Plates (草摺) fanning over front/side/rear hips!
      const tu = idx / 75;
      const phi = ((idx % 8) / 7) * Math.PI;
      const flare = 0.52 + tu * 0.32;
      mx = side * Math.max(0.14, Math.sin(phi) * flare);
      my = 3.46 - tu * 0.88;
      mz = Math.cos(phi) * (0.44 + tu * 0.22);
      mRot = [Math.cos(phi) * 0.28, side * -(Math.PI * 0.5 - phi * 0.5), side * -0.24];
      geoKind = idx % 3 === 0 ? 'armorPlatePauldron' : 'armorPlateTapered';
      baseScale = [0.48, 0.42, 0.36];
      matKey = idx % 5 === 0 ? 'hydraulicBrass' : idx % 2 === 0 ? 'dragonEmerald' : 'oceanicCobalt';
    } else if (charId === 'sh_xuanwu' && idx < 76) {
      // Heavy Square Siege-Fortress Hip Bastion Skirts!
      const tu = idx / 75;
      const phi = ((idx % 8) / 7) * Math.PI;
      mx = side * Math.max(0.20, Math.sin(phi) * (0.72 + tu * 0.18));
      my = 3.52 - tu * 0.72;
      mz = Math.cos(phi) * 0.54;
      mRot = [0.12, side * -(Math.PI * 0.5 - phi * 0.5), side * -0.08];
      geoKind = 'armorPlateWide';
      baseScale = [0.60, 0.50, 0.48];
      matKey = idx % 4 === 0 ? 'hydraulicBrass' : idx % 3 === 0 ? 'dragonEmerald' : 'darkGunmetal';
    } else if (charId === 'sh_yamata' && idx < 70) {
      // Jagged Obsidian-Crimson Demon-Serpent Spiked Hip Tassets!
      const tu = idx / 69;
      const phi = ((idx % 7) / 6) * Math.PI;
      mx = side * Math.max(0.16, Math.sin(phi) * (0.58 + tu * 0.36));
      my = 3.44 - tu * 0.96;
      mz = Math.cos(phi) * (0.44 + tu * 0.18);
      mRot = [0.22, side * -(Math.PI * 0.5 - phi * 0.5), side * -0.36];
      geoKind = tu > 0.6 ? 'pointedKneeSpire' : 'armorPlateTapered';
      baseScale = [0.46, 0.54, 0.38];
      matKey = idx % 3 === 0 ? 'crimsonClearcoat' : idx % 4 === 0 ? 'decepticonPurple' : 'carbonStealth';
    } else {
      // Core Sealed Mechanical Abdomen & Pelvis (proportionally distinct per god!)
      const myU = u;
      my = 3.06 + myU * 1.24;
      const isPelvis = my < 3.48;
      const waistWidthScale =
        charId === 'sh_xuanwu'
          ? 1.32
          : charId === 'sh_zhuque' || charId === 'sh_baihu'
            ? 0.84
            : 0.98;
      const radiusX = (isPelvis ? 0.50 : 0.34 + ((my - 3.48) / 0.82) * 0.14) * waistWidthScale;
      const radiusZ = (isPelvis ? 0.38 : 0.32) * (charId === 'sh_xuanwu' ? 1.24 : 1.0);
      const halfPhi = v * Math.PI;
      mx = side * Math.max(0.08, Math.sin(halfPhi) * radiusX);
      mz = Math.cos(halfPhi) * radiusZ + (isPelvis ? 0.04 : 0.02);
      mRot = [isPelvis ? 0.08 : 0, side * -(Math.PI * 0.5 - halfPhi * 0.5), 0];
      geoKind = isPelvis
        ? idx % 3 === 0
          ? 'armorPlateTapered'
          : 'armorPlateWide'
        : idx % 4 === 0
          ? 'hydraulicOuterBarrel'
          : 'solidInnerHull';
      baseScale = charId === 'sh_xuanwu' ? [0.58, 0.48, 0.48] : [0.46, 0.42, 0.40];
      const isStripe = charId === 'sh_baihu' && idx % 4 === 0;
      matKey = isStripe
        ? 'darkGunmetal'
        : idx % 9 === 0
          ? pal.armorAccent
          : isPelvis
            ? idx % 2 === 0
              ? pal.primary
              : pal.secondary
            : idx % 3 === 0
              ? pal.titanium
              : pal.frame;
    }

    return {
      name: `${pal.helmPrefix}_AbdomenPelvis_${i}`,
      isExteriorArmor: idx < 76 || v < 0.65,
      geoKind,
      matKey,
      baseScale,
      truckPos: alt.pos,
      truckRot: alt.rot,
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.24 + (idx % 5) * 0.02, 0.84],
      hingeArc: [side * 0.14, 0.14, 0.14],
      beastAnim: alt.beastAnim,
      limbBinding: 'torso',
    };
  });

  // ==========================================================================
  // GROUP 3 (`smokestack_shoulders`, 480 parts = 240 x 2):
  // 5 COMPLETELY DISTINCT SHOULDER PAULDRONS & FOREARM ARMAMENTS!
  // - Zhuque: Sleek upward-swept Phoenix Wing-Blade Valkyrie Pauldrons
  // - Xuanwu: Colossal Domed Tortoise Siege Pauldrons + Over-Shoulder Spirit-Serpent Cannons + Left Forearm Tower Shield!
  // - Qinglong: Tiered Samurai Sode (大袖) Dragon-Scale Pauldrons + Golden Upward Dragon Horns
  // - Baihu: Forward-canted Saber-Fang Tiger Pauldrons + Left Forearm Triple Tiger-Claw Blades!
  // - Yamata: Twin Giant Crimson-Gold Fanged Serpent-Skull Pauldrons (Heads #1 & #2!)
  // ==========================================================================
  col.padGroupToQuota('smokestack_shoulders', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const halfCount = Math.ceil(needed / 2);
    const u = idx / Math.max(1, halfCount - 1);
    const v = (idx % 10) / 9;
    const alt = evalAltForelimbOrWingPart(charId, side, u, v);

    let mx = 0;
    let my = 0;
    let mz = 0;
    let mRot: Vec3 = [0, 0, 0];
    let limbBinding: FullForgePartBlueprint['limbBinding'];
    let geoKind: ForgeGeoKind = 'armorPlatePauldron';
    let baseScale: Vec3 = [0.52, 0.46, 0.46];
    let matKey: ForgeMaterialKey = pal.primary;

    if (idx < 96) {
      const pu = idx / 95;
      const layer = idx % 6;
      const ang = (layer / 5) * Math.PI;
      limbBinding = side < 0 ? 'arm_l' : 'arm_r';

      if (charId === 'sh_zhuque') {
        // Sharp upward-swept Phoenix Wing-Blade Pauldrons (+42° sweep!)
        mx = side * (1.08 + pu * 0.72);
        my = 4.92 + pu * 0.88 + Math.sin(ang) * 0.24;
        mz = -0.20 + (layer / 5) * 0.36 - pu * 0.14;
        mRot = [0.12, side * -0.26, side * 0.68];
        geoKind = pu > 0.5 ? 'armorWingFin' : 'armorPlateTapered';
        baseScale = [0.54, 0.42, 0.42];
        matKey = pu > 0.72 ? 'hydraulicBrass' : idx % 3 === 0 ? 'crimsonClearcoat' : 'crimsonFlameCoat';
      } else if (charId === 'sh_xuanwu') {
        // First 32 parts per side: Over-Shoulder Coiled Spirit-Serpent Rail-Cannons jutting forward!
        if (idx < 32) {
          const su = idx / 31;
          mx = side * (1.16 + Math.sin(su * Math.PI) * 0.18);
          my = 5.42 + Math.sin(su * Math.PI * 0.75) * 0.52;
          mz = -0.22 + su * 1.18;
          mRot = [0.14 - su * 0.22, side * -0.10, 0];
          geoKind = su > 0.82 ? 'pointedKneeSpire' : 'hydraulicOuterBarrel';
          baseScale = su > 0.82 ? [0.46, 0.46, 0.56] : [0.42, 0.42, 0.50];
          matKey = idx === 30 ? 'matrixCoreCyan' : su > 0.75 ? 'hydraulicBrass' : 'dragonEmerald';
        } else {
          // Colossal Domed Heavy Hexagonal Fortress Pauldrons (ultra-wide x = ±1.24..±1.92!)
          const dpu = (idx - 32) / 63;
          mx = side * (1.22 + dpu * 0.72);
          my = 4.74 + Math.sin(ang) * 0.72;
          mz = -0.34 + (layer / 5) * 0.68;
          mRot = [0.04, side * -0.10, side * -0.12];
          geoKind = idx % 3 === 0 ? 'armorPlatePauldron' : 'armorPlateWide';
          baseScale = [0.68, 0.58, 0.58];
          matKey = idx % 5 === 0 ? 'hydraulicBrass' : idx % 3 === 0 ? 'dragonEmerald' : 'darkGunmetal';
        }
      } else if (charId === 'sh_qinglong') {
        // Tiered Samurai Sode (大袖) Dragon-Scale Pauldrons + upward-curving golden dragon shoulder horns!
        const isHorn = idx < 22;
        if (isHorn) {
          const hu = idx / 21;
          mx = side * (1.26 + hu * 0.44);
          my = 5.42 + hu * 0.62;
          mz = 0.04 - hu * 0.26;
          mRot = [-0.34, side * 0.18, side * 0.52];
          geoKind = 'pointedKneeSpire';
          baseScale = [0.44, 0.62, 0.42];
          matKey = 'hydraulicBrass';
        } else {
          const spu = (idx - 22) / 73;
          const tier = Math.floor(spu * 4);
          mx = side * (1.16 + tier * 0.14 + (layer / 5) * 0.12);
          my = 5.38 - tier * 0.22;
          mz = -0.26 + (layer / 5) * 0.52;
          mRot = [0.06, side * -0.18, side * (-0.36 - tier * 0.08)];
          geoKind = 'armorPlateTapered';
          baseScale = [0.56, 0.36, 0.50];
          matKey = tier === 0 ? 'hydraulicBrass' : tier % 2 === 0 ? 'dragonEmerald' : 'oceanicCobalt';
        }
      } else if (charId === 'sh_baihu') {
        // Forward-canted Predatory Tiger-Fang Saber Pauldrons!
        mx = side * (1.10 + pu * 0.64);
        my = 4.90 + Math.sin(ang) * 0.54 + pu * 0.24;
        mz = -0.18 + (layer / 5) * 0.44 + pu * 0.28; // Aggressive forward saber-sweep!
        mRot = [0.28, side * 0.24, side * 0.44];
        geoKind = pu > 0.6 ? 'armorWingFin' : 'armorPlateTapered';
        baseScale = [0.52, 0.42, 0.48];
        matKey = idx % 3 === 0 ? 'darkGunmetal' : idx % 2 === 0 ? 'ivoryWhiteClearcoat' : 'silverClearcoat';
      } else {
        // YAMATA: Twin Giant Crimson-Gold Fanged Serpent-Skull Pauldrons (Heads #1 & #2 of 8!)
        mx = side * (1.20 + pu * 0.68);
        my = 5.02 + Math.sin(ang) * 0.62 + (idx < 28 ? 0.26 : 0);
        mz = -0.18 + pu * 0.58 + (layer / 5) * 0.26;
        mRot = [0.18, side * -0.18, side * 0.22];
        geoKind = idx < 18 ? 'pointedKneeSpire' : 'armorPlatePauldron';
        baseScale = [0.60, 0.52, 0.56];
        matKey = idx === 12 ? 'crimsonOptic' : idx < 28 ? 'crimsonClearcoat' : idx % 4 === 0 ? 'hydraulicBrass' : 'carbonStealth';
      }
    } else if (idx < 156) {
      // Articulated Bicep & Elbow Servo
      const bu = (idx - 96) / 59;
      const ang = ((idx % 8) / 8) * Math.PI * 2;
      const rad = charId === 'sh_xuanwu' ? 0.22 : charId === 'sh_zhuque' ? 0.14 : 0.17;
      mx = side * (1.30 + bu * 0.14) + Math.cos(ang) * rad;
      my = 4.80 - bu * 0.78;
      mz = 0.04 + bu * 0.08 + Math.sin(ang) * rad;
      mRot = [0.08, side * 0.12, 0];
      limbBinding = side < 0 ? 'arm_l' : 'arm_r';
      geoKind = idx % 5 === 0 ? 'hydraulicOuterBarrel' : idx % 3 === 0 ? 'armorPlateShin' : 'solidInnerHull';
      baseScale = charId === 'sh_xuanwu' ? [0.54, 0.50, 0.52] : [0.44, 0.44, 0.44];
      matKey = idx % 4 === 0 ? pal.armorAccent : idx % 2 === 0 ? pal.primary : pal.frame;
    } else {
      // Forearms & Bespoke Left-Arm Gadgets (Xuanwu Tower Shield / Baihu Triple Tiger Claws!)
      const fu = (idx - 156) / 83;
      const ang = ((idx % 8) / 8) * Math.PI * 2;
      const rad = 0.16 * (1 - fu * 0.16);
      limbBinding = side < 0 ? 'forearm_l' : 'forearm_r';

      if (side < 0 && charId === 'sh_xuanwu' && idx >= 198) {
        // Left Forearm Hexagonal 玄武镇岳重盾 (Fortress Tower Buckler Shield!)
        const su = (idx - 198) / 41;
        const rowS = Math.floor((idx - 198) / 6) / 6;
        const colS = ((idx - 198) % 6) / 5;
        mx = -1.24 - (colS - 0.5) * 0.34;
        my = 3.10 + rowS * 1.28;
        mz = 0.38 + (colS - 0.5) * 0.56;
        mRot = [0.08, -0.82, 0.10];
        geoKind = su < 0.25 ? 'armorPlatePauldron' : 'armorPlateWide';
        baseScale = [0.58, 0.52, 0.42];
        matKey = (idx - 198) % 5 === 0 ? 'hydraulicBrass' : (idx - 198) % 3 === 0 ? 'dragonEmerald' : 'darkGunmetal';
      } else if (side < 0 && charId === 'sh_baihu' && idx >= 204) {
        // Left Forearm Triple Razor 庚金虎爪 (Swept Tiger-Claw Gauntlet Blades!)
        const cu = (idx - 204) / 35;
        const clawLane = ((idx - 204) % 3) - 1;
        mx = -0.92 - cu * 0.14 + clawLane * 0.11;
        my = 3.44 - cu * 0.34;
        mz = 0.58 + cu * 0.82;
        mRot = [0.42, 0.28, 0.12];
        geoKind = 'pointedKneeSpire';
        baseScale = [0.34, 0.58, 0.38];
        matKey = cu > 0.72 ? 'silverClearcoat' : 'ivoryWhiteClearcoat';
      } else if (side > 0) {
        mx = 1.44 + fu * 0.04 + Math.cos(ang) * rad;
        my = 4.02 - fu * 0.58;
        mz = 0.12 + fu * 0.32 + Math.sin(ang) * rad;
        mRot = [-0.46, -0.10, -0.06];
        geoKind = idx % 4 === 0 ? 'armorPlateTapered' : idx % 3 === 0 ? 'armorPlateShin' : 'solidInnerHull';
        baseScale = [0.46, 0.46, 0.46];
        matKey = idx % 7 === 0 ? pal.armorAccent : idx % 2 === 0 ? pal.primary : pal.frame;
      } else {
        mx = -1.36 + fu * 0.54 + Math.cos(ang) * rad;
        my = 4.02 - fu * 0.54;
        mz = 0.12 + fu * 0.46 + Math.sin(ang) * rad;
        mRot = [-0.52, 0.48, 0.22];
        geoKind = idx % 4 === 0 ? 'armorPlateTapered' : idx % 3 === 0 ? 'armorPlateShin' : 'solidInnerHull';
        baseScale = [0.46, 0.46, 0.46];
        matKey = idx % 7 === 0 ? pal.armorAccent : idx % 2 === 0 ? pal.primary : pal.frame;
      }
    }

    return {
      name:
        charId === 'sh_yamata' && idx < 32
          ? `YamataShoulderHead_${side < 0 ? 'L' : 'R'}_${idx}`
          : `${pal.helmPrefix}_ArmPauldron_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: idx < 96 || idx % 2 === 0,
      geoKind,
      matKey,
      baseScale,
      truckPos: alt.pos,
      truckRot: alt.rot,
      mechaPos: [mx, my, mz],
      mechaRot: mRot,
      window: [0.34 + (idx % 6) * 0.02, 0.90],
      hingeArc: [side * 0.24, 0.20, 0.16],
      beastAnim: alt.beastAnim,
      limbBinding,
    };
  });

  // ==========================================================================
  // GROUP 4 (`six_wheels`, 360 parts — ZERO WHEELS!):
  // 5 ICONIC DORSAL SILHOUETTES (INSTANTLY RECOGNIZABLE FROM 50 METERS AWAY!)
  // - Zhuque: Massive 3-Tier Splayed Phoenix Wings + Circular Golden Solar Halo Ring!
  // - Xuanwu: Twin Massive Split Hexagonal Bagua Tortoise-Carapace Back Shield-Towers!
  // - Qinglong: Alt=Continuous 11m Dragon Dorsal Spine Crest + Flaming Cloud Tail Plume!
  //             Mecha=Floating Heavenly Silk Cloud-Scarf Halo (祥云仙带) + Dragon Fins!
  // - Baihu: X-Swept Twin Gale-Claw Back-Blades + Articulated Metallic White-Tiger Whip-Tail!
  // - Yamata: 6 Towering Coiled Mechanical Hydra-Serpent Necks & Glowing Red-Eyed Heads!
  // ==========================================================================
  col.padGroupToQuota('six_wheels', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const halfCount = Math.ceil(needed / 2);
    const u = idx / Math.max(1, halfCount - 1);
    const v = (idx % 12) / 11;

    if (charId === 'sh_zhuque') {
      // First 36 parts per side: Circular Golden Solar Halo Ring (烈日金轮) floating behind the helm & shoulders!
      if (idx < 36) {
        const hu = idx / 35;
        const theta = hu * Math.PI; // 0 (top) -> PI (bottom) per side -> full circle!
        const haloR = 1.38;
        const altSpan = side * (0.58 + hu * 2.15);
        const altY = 2.25 + Math.sin(hu * Math.PI * 0.72) * 1.15;
        const altZ = 0.35 - hu * 1.05;
        return {
          name: `ZhuqueSolarHalo_${side < 0 ? 'L' : 'R'}_${idx}`,
          isExteriorArmor: true,
          geoKind: idx % 3 === 0 ? 'pointedKneeSpire' : 'armorWingFin',
          matKey: idx % 9 === 0 ? 'energonOrange' : 'hydraulicBrass',
          baseScale: [0.46, 0.42, 0.36],
          truckPos: [altSpan, altY, altZ],
          truckRot: [0.12, side * -0.32, side * (0.36 - hu * 0.45)],
          mechaPos: [side * Math.sin(theta) * haloR, 5.45 + Math.cos(theta) * haloR, -0.58],
          mechaRot: [0, 0, side * -theta],
          window: [0.42, 0.94],
          hingeArc: [side * 0.30, 0.24, -0.22],
          beastAnim: { gait: pal.gait, role: 'wing', side, limbIndex: 0, segU: hu, pivot: [side * 0.44, 2.12, 0.2] },
          limbBinding: 'torso',
        };
      }
      // Remaining 144 parts per side: Massive 3-Tier Splayed Blazing Phoenix Wings (x = ±2.85m!)
      const wIdx = idx - 36;
      const tier = wIdx % 3;
      const wu = Math.floor(wIdx / 3) / 47;
      const altSpan = side * (0.72 + wu * 2.85 + tier * 0.18);
      const altY = 2.15 + Math.sin(wu * Math.PI * 0.72) * 1.28 - tier * 0.24;
      const altZ = 0.25 - wu * 1.18 - tier * 0.46;

      const mechaSpan = side * (0.52 + wu * 2.38);
      const mechaY = 4.66 + Math.sin(wu * Math.PI * 0.78) * 1.72 - tier * 0.42;
      const mechaZ = -0.46 - wu * 0.58 - tier * 0.14;
      return {
        name: `ZhuquePhoenixWing_${side < 0 ? 'L' : 'R'}_${tier}_${idx}`,
        isExteriorArmor: true,
        geoKind: wu > 0.65 ? 'armorWingFin' : tier === 0 ? 'armorPlateTapered' : 'armorPlateWide',
        matKey: wu > 0.88 && wIdx % 10 === 0 ? 'energonOrange' : tier === 1 ? 'hydraulicBrass' : wu % 0.2 > 0.1 ? 'crimsonFlameCoat' : 'crimsonClearcoat',
        baseScale: [0.62, 0.36, 0.78],
        truckPos: [altSpan, altY, altZ],
        truckRot: [0.10, side * (-0.32 - wu * 0.22), side * (0.34 - wu * 0.52)],
        mechaPos: [mechaSpan, mechaY, mechaZ],
        mechaRot: [0.18, side * -0.42, side * (0.48 - tier * 0.24 - wu * 0.18)],
        window: [0.42, 0.94],
        hingeArc: [side * 0.34, 0.28, -0.22],
        beastAnim: { gait: pal.gait, role: 'wing', side, limbIndex: tier, segU: wu, pivot: [side * 0.44, 2.12, 0.2] },
        limbBinding: 'torso',
      };
    }

    if (charId === 'sh_xuanwu') {
      // Domed Hexagonal Tortoise Carapace (`truckPos`) -> Twin-Split Giant Bagua Back Fortress Towers (`mechaPos`)!
      const ring = Math.floor(idx / 12);
      const rFrac = (ring + 1) / 16;
      const theta = v * Math.PI;
      const altX = side * Math.sin(theta) * (1.36 * rFrac);
      const altZ = Math.cos(theta) * (1.72 * rFrac);
      const altY = 0.88 + Math.sqrt(Math.max(0.02, 1 - rFrac * rFrac * 0.82)) * 0.90;

      const mechaX = side * (0.48 + Math.sin(theta) * 1.18 * rFrac);
      const mechaY = 4.32 + Math.cos(theta) * 1.24 * rFrac + 0.68;
      const mechaZ = -0.52 - (1 - rFrac * 0.55) * 0.46;
      const isHexRim = ring % 3 === 0;
      return {
        name: `XuanwuAegisShell_${side < 0 ? 'L' : 'R'}_${idx}`,
        isExteriorArmor: true,
        geoKind: isHexRim ? 'armorPlatePauldron' : 'armorPlateWide',
        matKey: isHexRim ? 'hydraulicBrass' : idx % 3 === 0 ? 'dragonEmerald' : 'darkGunmetal',
        baseScale: [0.66, 0.46, 0.64],
        truckPos: [altX, altY, altZ],
        truckRot: [Math.cos(theta) * 0.42, side * 0.15, side * -rFrac * 0.58],
        mechaPos: [mechaX, mechaY, mechaZ],
        mechaRot: [0.16, side * -0.34, side * -0.18],
        window: [0.40, 0.92],
        hingeArc: [side * 0.30, 0.24, -0.26],
        beastAnim: { gait: pal.gait, role: 'body', side, limbIndex: 0, segU: rFrac, pivot: [0, 1.2, 0] },
        limbBinding: 'torso',
      };
    }

    if (charId === 'sh_qinglong') {
      // ALT-MODE: Continuous Golden-Jade Serrated Dorsal Spine Crest (s = 0.06..0.90) + Flaming Cloud Tail Plume (s = 0.90..1.00)!
      // MECHA-MODE: Majestic Sweeping Heavenly Silk Cloud-Scarf Halo (祥云飘带) arching OVER the head & draping down past both flanks!
      const isTailPlume = idx >= 146;
      const s = isTailPlume
        ? 0.89 + ((idx - 146) / 33) * 0.11
        : 0.06 + (idx / 145) * 0.83;
      const f = evalQinglongSpineFrame(s);

      let altPos: Vec3;
      let altRot: Vec3;
      if (isTailPlume) {
        const pu = (idx - 146) / 33;
        const flareLane = (idx % 5) / 4;
        altPos = [
          f.x + side * (0.08 + pu * 0.62 * (0.4 + flareLane)),
          Math.max(0.55, f.y + (flareLane - 0.35) * 0.68 + pu * 0.28),
          f.z - pu * 0.85,
        ];
        altRot = [-0.28 + flareLane * 0.32, -f.yaw + side * 0.28, side * 0.36];
      } else {
        // Tall razor-sharp dorsal ridge fins standing cleanly along the dragon's spine crest!
        const crestH = f.radius * 0.85 + 0.18 + Math.sin(s * Math.PI) * 0.22;
        altPos = [f.x + side * 0.06, f.y + crestH, f.z];
        altRot = [-0.46 + f.pitch * 0.5, -f.yaw * 0.85, side * 0.14];
      }

      // MECHA-MODE: Iconic Eastern Deity / Dragon Shogun Floating Heavenly Ribbon Arch (祥云仙带)!
      // Sweeps gracefully from behind the head (y=6.72) in a soaring parabolic halo out to x=±2.45 and cascading down to y=2.6!
      const rU = idx / 179;
      const mechaX = side * (0.14 + Math.sin(rU * Math.PI * 0.82) * 2.28 + (rU > 0.6 ? (rU - 0.6) * 0.35 : 0));
      const mechaY = 6.72 - rU * rU * 3.85 + Math.sin(rU * Math.PI) * 0.45;
      const mechaZ = -0.58 - Math.sin(rU * Math.PI) * 0.36 + (rU > 0.65 ? (rU - 0.65) * 0.72 : 0);

      return {
        name: `QinglongCloudFin_${side < 0 ? 'L' : 'R'}_${idx}`,
        isExteriorArmor: true,
        geoKind: isTailPlume || idx % 3 === 0 ? 'armorWingFin' : 'pointedKneeSpire',
        matKey: idx % 22 === 0 ? 'opticCyan' : idx % 3 === 0 ? 'hydraulicBrass' : idx % 2 === 0 ? 'dragonEmerald' : 'oceanicCobalt',
        baseScale: isTailPlume ? [0.46, 0.42, 0.72] : [0.36, 0.52, 0.54],
        truckPos: altPos,
        truckRot: altRot,
        mechaPos: [mechaX, mechaY, mechaZ],
        mechaRot: [0.16, side * -0.32, side * (0.65 - rU * 1.45)],
        window: [0.40, 0.94],
        hingeArc: [side * 0.32, 0.26, -0.22],
        beastAnim: {
          gait: 'eastern_dragon_soar',
          role: 'spine_seg',
          side,
          limbIndex: 0,
          segU: s,
          pivot: [f.x, f.y, f.z],
        },
        limbBinding: 'torso',
      };
    }

    if (charId === 'sh_baihu') {
      // White Tiger X-Swept Twin Gale-Claw Back-Blades + Long Articulated Metallic White-Tiger Whip-Tail!
      const isTail = idx >= 122;
      if (isTail) {
        const tu = (idx - 122) / 57;
        const altZ = -1.28 - tu * 1.76;
        const altY = 1.24 - Math.sin(tu * Math.PI * 0.72) * 0.48 + tu * 0.58;
        // Symmetrically arched whip-tail extending cleanly behind waist (keeps lateral centerX ~ 0!)
        const mechaZ = -0.44 - tu * 1.85;
        const mechaY = 3.24 - Math.sin(tu * Math.PI * 0.75) * 0.65 + tu * 1.05;
        return {
          name: `BaihuSteelTail_${idx}`,
          isExteriorArmor: true,
          geoKind: tu > 0.82 ? 'pointedKneeSpire' : 'armorPlateTapered',
          matKey: idx % 3 === 0 ? 'darkGunmetal' : 'silverClearcoat',
          baseScale: [0.36, 0.36, 0.56],
          truckPos: [side * 0.08 + Math.sin(tu * Math.PI) * 0.24, Math.max(0.45, altY), altZ],
          truckRot: [0.32 - tu * 0.52, 0, 0],
          mechaPos: [side * 0.07, mechaY, mechaZ],
          mechaRot: [0.38 - tu * 0.78, 0, 0],
          window: [0.46, 0.94],
          hingeArc: [0, 0.16, -0.24],
          beastAnim: { gait: pal.gait, role: 'tail', side, limbIndex: 0, segU: tu, pivot: [0, 1.22, -1.25] },
          limbBinding: 'torso',
        };
      }
      const wu = idx / 121;
      const bladeTier = idx % 2; // Upper swept razor wing + lower reverse stabilizer blade = X-wing!
      const altX = side * (0.48 + wu * 0.64);
      const altY = 1.56 + wu * 0.34 - bladeTier * 0.12;
      const altZ = 0.62 - wu * 1.65;

      const mechaX = side * (0.48 + wu * 1.88);
      const mechaY = bladeTier === 0 ? 4.88 + wu * 1.55 : 4.28 - wu * 1.02;
      const mechaZ = -0.46 - wu * 0.56;
      return {
        name: `BaihuGaleWing_${side < 0 ? 'L' : 'R'}_${idx}`,
        isExteriorArmor: true,
        geoKind: wu > 0.55 ? 'armorWingFin' : 'armorPlateTapered',
        matKey: idx % 4 === 0 ? 'darkGunmetal' : idx % 9 === 0 ? 'hydraulicBrass' : 'ivoryWhiteClearcoat',
        baseScale: [0.54, 0.32, 0.72],
        truckPos: [altX, altY, altZ],
        truckRot: [-0.18, side * 0.22, side * 0.24],
        mechaPos: [mechaX, mechaY, mechaZ],
        mechaRot: [0.16, side * -0.36, side * (bladeTier === 0 ? 0.62 : -0.54)],
        window: [0.42, 0.94],
        hingeArc: [side * 0.28, 0.22, -0.22],
        beastAnim: { gait: pal.gait, role: 'body', side, limbIndex: bladeTier, segU: wu, pivot: [side * 0.46, 1.52, 0.2] },
        limbBinding: 'torso',
      };
    }

    // `sh_yamata` (八岐大蛇): 6 Towering Coiled Mechanical Hydra-Serpent Necks & Glowing Red-Eyed Heads!
    // (Combined with the 2 Shoulder Serpent Heads in Group 3 -> ALL 8 DISTINCT HEADS OF YAMATA!)
    const neckIdx = idx % 3; // 3 necks per side = 6 dorsal necks!
    const segU = Math.floor(idx / 3) / 59;
    const isHead = segU > 0.78;
    const isEye = isHead && Math.floor(idx / 3) === 54;

    // Alt-mode: 6 towering arched serpent necks fanning forward like a hydra crown!
    const altFanYaw = side * (0.20 + neckIdx * 0.24);
    const altLen = 0.42 + segU * 2.48;
    const altX = side * 0.22 + Math.sin(altFanYaw) * altLen;
    const altZ = 0.55 + Math.cos(altFanYaw) * altLen;
    const altY = 1.38 + Math.sin(segU * Math.PI * 0.85) * (1.28 + neckIdx * 0.18) + (neckIdx === 0 ? 0.34 : 0);

    // Mecha-mode: 6 terrifying Hydra-Serpent Necks radiating behind the Overlord in a dark mandala!
    const fanAngle = 0.88 - neckIdx * 0.56;
    const radLen = 0.36 + segU * 2.38;
    const mechaX = side * (0.44 + Math.cos(fanAngle) * radLen);
    const mechaY = 4.96 + Math.sin(fanAngle) * radLen + Math.sin(segU * Math.PI) * 0.24;
    const mechaZ = -0.44 - (1 - segU) * 0.28 + (isHead ? 0.58 : 0);

    return {
      name: `YamataDorsalHead_${side < 0 ? 'L' : 'R'}_${neckIdx}_${idx}`,
      isExteriorArmor: true,
      geoKind: isEye
        ? 'matrixCoreCrystal'
        : isHead
          ? segU > 0.90
            ? 'pointedKneeSpire'
            : 'armorPlatePauldron'
          : 'armorPlateTapered',
      matKey: isEye
        ? 'crimsonOptic'
        : isHead
          ? idx % 2 === 0
            ? 'crimsonClearcoat'
            : 'hydraulicBrass'
          : idx % 3 === 0
            ? 'decepticonPurple'
            : 'carbonStealth',
      baseScale: isEye ? [0.36, 0.36, 0.36] : isHead ? [0.60, 0.54, 0.70] : [0.46, 0.42, 0.54],
      truckPos: [altX, altY, altZ],
      truckRot: [-0.32 + segU * 0.54, altFanYaw, side * -0.10],
      mechaPos: [mechaX, mechaY, mechaZ],
      mechaRot: [isHead ? 0.26 : -0.14, side * -0.28, side * (fanAngle - Math.PI * 0.35)],
      window: [0.38, 0.94],
      hingeArc: [side * 0.32, 0.28, -0.20],
      beastAnim: {
        gait: pal.gait,
        role: 'head',
        side,
        limbIndex: neckIdx + 2,
        segU,
        pivot: [side * 0.24, 1.38, 0.52],
      },
      limbBinding: 'torso',
    };
  });

  // ==========================================================================
  // GROUP 5 (`chassis_legs_wings`, 580 parts = 290 x 2):
  // DISTINCT LEG SILHOUETTES (SLEEK VALKYRIE / HEAVY FORTRESS / DRAGON SHOGUN /
  // DIGITIGRADE PREDATOR / SPIKED OVERLORD) — ALL STRICTLY GROUNDED (y = 0.11..0.14)!
  // ==========================================================================
  col.padGroupToQuota('chassis_legs_wings', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const halfCount = Math.ceil(needed / 2);
    const u = idx / Math.max(1, halfCount - 1);
    const v = (idx % 10) / 9;
    const alt = evalAltHindLegPart(charId, side, u, v);
    const footYaw = side * -HEROIC_A_STANCE.footTurnOutRad;

    const legBulk =
      charId === 'sh_xuanwu'
        ? 1.32
        : charId === 'sh_zhuque'
          ? 0.82
          : charId === 'sh_baihu'
            ? 0.90
            : 1.0;

    let mx = 0;
    let my = 0;
    let mz = 0;
    let mRot: Vec3 = [0, footYaw, 0];
    let limbBinding: FullForgePartBlueprint['limbBinding'];
    let geoKind: ForgeGeoKind = 'armorPlateShin';
    let baseScale: Vec3 = [0.54, 0.48, 0.50];

    if (idx < 105) {
      // Thighs (`leg_l`/`leg_r`): y = 2.12..3.08, guarantees >= 110 parts in [2.25, 2.95]!
      const tu = idx / 104;
      const ang = ((idx % 10) / 10) * Math.PI * 2;
      const rad = (0.24 - tu * 0.02) * legBulk;
      const stanceX = charId === 'sh_xuanwu' ? 0.54 + tu * 0.18 : 0.48 + tu * 0.16;
      const stalkZ = charId === 'sh_baihu' ? 0.08 + tu * 0.14 : 0.02;
      mx = side * stanceX + Math.cos(ang) * rad;
      my = 3.08 - tu * 0.96;
      mz = stalkZ + Math.sin(ang) * (rad * 0.85);
      mRot = [charId === 'sh_baihu' ? -0.14 : 0, footYaw * 0.4, side * -0.05];
      limbBinding = side < 0 ? 'leg_l' : 'leg_r';
      geoKind = idx % 4 === 0 ? 'hydraulicOuterBarrel' : idx % 2 === 0 ? 'armorPlateWide' : 'solidInnerHull';
      baseScale = [0.50 * legBulk, 0.48, 0.48 * legBulk];
    } else if (idx < 232) {
      // Bespoke Knees & Shins (`shin_l`/`shin_r`): y = 0.54..2.18
      const su = (idx - 105) / 126;
      const isKneeFeature = idx < 121;
      const ang = ((idx % 10) / 10) * Math.PI * 2;
      const rad = (0.24 + (1 - Math.abs(su - 0.45)) * 0.05) * legBulk;
      const stanceX = charId === 'sh_xuanwu' ? 0.70 + su * 0.16 : 0.64 + su * 0.14;
      const digiZ = charId === 'sh_baihu' ? 0.14 - Math.sin(su * Math.PI) * 0.18 : 0.04;
      const isAnkleWing = charId === 'sh_zhuque' && su > 0.72 && idx % 3 === 0;

      if (isKneeFeature) {
        mx = side * (stanceX - 0.02) + ((idx % 3) - 1) * (charId === 'sh_xuanwu' ? 0.12 : 0.06);
        my = 2.02 + ((idx - 105) / 16) * (charId === 'sh_yamata' || charId === 'sh_baihu' ? 0.28 : 0.16);
        mz = charId === 'sh_xuanwu' ? 0.42 : 0.34;
        mRot = [charId === 'sh_baihu' ? -0.34 : -0.18, footYaw * 0.75, side * -0.06];
        geoKind = charId === 'sh_xuanwu' ? 'armorPlatePauldron' : 'pointedKneeSpire';
        baseScale = charId === 'sh_xuanwu' ? [0.68, 0.58, 0.56] : [0.48, 0.74, 0.50];
      } else if (isAnkleWing) {
        // Sleek golden Phoenix Valkyrie ankle winglets!
        mx = side * (stanceX + 0.32 + (su - 0.72) * 0.45);
        my = 0.65 + (su - 0.72) * 0.85;
        mz = -0.18;
        mRot = [0.22, side * -0.38, side * 0.54];
        geoKind = 'armorWingFin';
        baseScale = [0.46, 0.36, 0.58];
      } else {
        mx = side * stanceX + Math.cos(ang) * rad;
        my = 2.04 - su * 1.50;
        mz = digiZ + Math.sin(ang) * rad;
        mRot = [charId === 'sh_baihu' ? 0.16 : 0, footYaw * 0.75, side * -0.04];
        geoKind = idx % 3 === 0 ? 'armorPlateShin' : idx % 2 === 0 ? 'armorPlateTapered' : 'solidInnerHull';
        baseScale = [0.54 * legBulk, 0.50, 0.50 * legBulk];
      }
      limbBinding = side < 0 ? 'shin_l' : 'shin_r';
    } else {
      // Strictly Grounded Feet (y = 0.11..0.44): Wide Fortress Sabatons / Clawed Tiger Feet / Sleek Valkyrie Boots!
      const fu = (idx - 232) / 57;
      const isToe = fu < 0.55;
      const isHeel = fu >= 0.55 && fu < 0.80;
      const toeSpread = charId === 'sh_xuanwu' ? 0.28 : charId === 'sh_baihu' ? 0.24 : 0.20;
      const localX = (((idx % 5) - 2) / 2) * toeSpread;
      const localZ = isToe ? 0.06 + (fu / 0.55) * 0.46 : isHeel ? -0.04 - ((fu - 0.55) / 0.25) * 0.32 : 0.04;
      const cosF = Math.cos(footYaw);
      const sinF = Math.sin(footYaw);
      const baseFootX = charId === 'sh_xuanwu' ? 0.86 : 0.78;
      mx = side * baseFootX + localX * cosF + localZ * sinF;
      mz = 0.08 - localX * sinF + localZ * cosF;
      my = isToe ? 0.12 + (1 - fu / 0.55) * 0.12 : isHeel ? 0.12 + ((idx % 3) * 0.05) : 0.34 + ((idx % 3) * 0.06);
      mRot = [0, footYaw, 0];
      limbBinding = side < 0 ? 'shin_l' : 'shin_r';
      geoKind = isToe ? 'clawToeSegment' : 'armorPlateWide';
      baseScale = charId === 'sh_xuanwu' ? [0.62, 0.38, 0.64] : [0.50, 0.34, 0.58];
    }

    const isTigerStripe = charId === 'sh_baihu' && idx % 4 === 1;
    const matKey: ForgeMaterialKey = isTigerStripe
      ? 'darkGunmetal'
      : idx < 121 && idx >= 105
        ? pal.armorAccent
        : idx % 8 === 0
          ? pal.armorAccent
          : idx < 105
            ? idx % 2 === 0
              ? pal.titanium
              : pal.frame
            : idx % 3 === 0
              ? pal.secondary
              : pal.primary;

    return {
      name: `${pal.helmPrefix}_Leg_${side < 0 ? 'L' : 'R'}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind,
      matKey,
      baseScale,
      truckPos: alt.pos,
      truckRot: alt.rot,
      mechaPos: [mx, Math.max(0.11, my), mz],
      mechaRot: mRot,
      window: [0.10 + (idx % 6) * 0.02, 0.74],
      hingeArc: [side * 0.16, 0.16, 0.14],
      beastAnim: alt.beastAnim,
      limbBinding,
    };
  });

  // ==========================================================================
  // GROUP 6 (`commander_head_weapons`, 280 parts = 80 Head + 1 Left Ion Emitter + 199 Right Mythic Weapon):
  // - Head Anchor `${pal.helmPrefix}_0` strictly at [0, 5.76, 0.02]
  // - Qinglong Alt-Mode: Sculpted Elongated Chinese Dragon Head + Branching Golden Deer Antlers + 1.9m Flowing Whiskers!
  // - 5 COMPLETELY DISTINCT BESPOKE WEAPONS (Guandao / Phoenix Halberd / Serpent Lance / Tiger Saber / Flamberge!)
  // - 100% OF ALL 280 PARTS CARRY SYNCED `beastAnim` (ZERO FROZEN MIDDLE PARTS!)
  // ==========================================================================
  const headSegU = charId === 'sh_qinglong' || charId === 'sh_yamata' ? 0.0 : 1.0;
  const headAnimBase: BeastAnimMeta = {
    gait: pal.gait,
    role: 'head',
    side: 0,
    limbIndex: 0,
    segU: headSegU,
    pivot: [altHead[0], altHead[1] - 0.14, altHead[2] - 0.35],
  };

  col.add({
    name: `${pal.helmPrefix}_0`,
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'helmetDome',
    matKey: pal.primary,
    baseScale: [1.14, 1.12, 1.12],
    truckPos: [altHead[0], altHead[1], altHead[2]],
    truckRot: [0.06, 0, 0],
    mechaPos: [0, 5.76, 0.02],
    mechaRot: [0, 0, 0],
    window: [0.80, 0.98],
    hingeArc: [0, 0.24, 0.10],
    beastAnim: headAnimBase,
    limbBinding: 'head',
  });

  col.add({
    name: `${pal.helmPrefix}_Crest`,
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'helmetCrest',
    matKey: pal.armorAccent,
    baseScale: [1.18, 1.34, 1.16],
    truckPos: [altHead[0], altHead[1] + 0.26, altHead[2] - 0.06],
    truckRot: [-0.22, 0, 0],
    mechaPos: [0, 6.04, 0.11],
    mechaRot: [-0.08, 0, 0],
    window: [0.82, 0.99],
    hingeArc: [0, 0.26, 0.10],
    beastAnim: headAnimBase,
    limbBinding: 'head',
  });

  col.add({
    name: `${pal.helmPrefix}_Battlemask`,
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'battlemaskPlate',
    matKey: pal.titanium,
    baseScale: [1.06, 1.06, 1.06],
    truckPos: [altHead[0], altHead[1] - 0.12, altHead[2] + (charId === 'sh_qinglong' ? 0.42 : 0.26)],
    truckRot: [0.16, 0, 0],
    mechaPos: [0, 5.51, 0.29],
    mechaRot: [0.06, 0, 0],
    window: [0.84, 1.0],
    hingeArc: [0, 0.18, 0.12],
    beastAnim: { ...headAnimBase, role: charId === 'sh_qinglong' ? 'jaw' : 'head' },
    limbBinding: 'head',
  });

  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    col.add({
      name: `${pal.helmPrefix}_Eye_${sTag}`,
      group: 'commander_head_weapons',
      isExteriorArmor: false,
      geoKind: 'opticVisorStrip',
      matKey: pal.optic,
      baseScale: [0.58, 0.72, 0.72],
      truckPos: [side * 0.18, altHead[1] + 0.06, altHead[2] + (charId === 'sh_qinglong' ? 0.34 : 0.24)],
      truckRot: [0, side * -0.20, 0],
      mechaPos: [side * 0.105, 5.71, 0.315],
      mechaRot: [0, side * -0.14, 0],
      window: [0.84, 1.0],
      hingeArc: [side * 0.08, 0.18, 0.12],
      beastAnim: { ...headAnimBase, side },
      limbBinding: 'head',
    });

    // Bespoke Mythic Crown Horns / Branching Golden Deer Antlers / Phoenix Plumes / Tiger Ears (8 per side = 16 parts)
    for (let h = 0; h < 8; h++) {
      const f = h / 7;
      let hx = side * (0.18 + f * 0.34);
      let hy = 5.84 + f * 0.38;
      let hz = 0.08 - f * 0.24;
      let altPos: Vec3 = [altHead[0] + hx * 1.15, altHead[1] + 0.14 + f * 0.42, altHead[2] - 0.08 - f * 0.34];
      let altRot: Vec3 = [-0.42, side * 0.25, side * -0.34];

      if (charId === 'sh_qinglong') {
        // Tall Branching Golden Eastern Dragon Deer Antlers (鹿角: main swept antler + branching side tines!)
        const isBranch = h >= 5;
        const bf = isBranch ? (h - 5) / 2 : h / 4;
        hx = side * (0.16 + bf * 0.48 + (isBranch ? 0.22 : 0));
        hy = 5.88 + bf * 0.78 - (isBranch ? 0.16 : 0);
        hz = 0.04 - bf * 0.56;
        altPos = [
          altHead[0] + side * (0.16 + bf * 0.54 + (isBranch ? 0.26 : 0)),
          altHead[1] + 0.22 + bf * 0.96 - (isBranch ? 0.18 : 0),
          altHead[2] - 0.12 - bf * 0.78,
        ];
        altRot = [-0.56, side * 0.28, side * (isBranch ? -0.68 : -0.32)];
      } else if (charId === 'sh_zhuque') {
        hx = side * (0.12 + f * 0.42);
        hy = 5.90 + f * 0.68;
        hz = 0.06 - f * 0.54;
      } else if (charId === 'sh_baihu') {
        // Crisp triangular White-Tiger Feline Ears!
        hx = side * (0.20 + Math.sin(f * Math.PI) * 0.16);
        hy = 5.88 + f * 0.44;
        hz = 0.08 - f * 0.14;
      } else if (charId === 'sh_xuanwu') {
        // Broad Samurai Kabuto Shogun Horns!
        hx = side * (0.22 + f * 0.44);
        hy = 5.86 + Math.sin(f * Math.PI * 0.7) * 0.36;
        hz = 0.12 - f * 0.12;
      } else {
        // Towering Curved Oni-Serpent Overlord Horns!
        hx = side * (0.18 + f * 0.52);
        hy = 5.88 + f * 0.72;
        hz = 0.08 + Math.sin(f * Math.PI) * 0.16 - f * 0.28;
      }

      col.add({
        name: `${pal.helmPrefix}_CrownHorn_${sTag}_${h}`,
        group: 'commander_head_weapons',
        isExteriorArmor: true,
        geoKind: h % 2 === 0 ? 'cybertronianEarFin' : 'pointedKneeSpire',
        matKey: charId === 'sh_qinglong' ? 'hydraulicBrass' : h === 7 ? pal.armorAccent : h % 2 === 0 ? pal.armorAccent : pal.secondary,
        baseScale: charId === 'sh_qinglong' ? [0.52, 0.94, 0.52] : [0.64, 0.88, 0.68],
        truckPos: altPos,
        truckRot: altRot,
        mechaPos: [hx, hy, hz],
        mechaRot: [-0.36, side * 0.22, side * -0.28],
        window: [0.82, 0.99],
        hingeArc: [side * 0.14, 0.22, 0.08],
        beastAnim: { ...headAnimBase, side },
        limbBinding: 'head',
      });
    }
  }

  // Remaining 59 Head/Snout/Whisker Sculpting Parts (3 + 2 + 16 + 59 = 80 total head parts!)
  for (let k = 0; k < 59; k++) {
    const side = (k % 2 === 0 ? -1 : 1) as -1 | 1;
    const isNeck = k < 18;
    const isQinglongWhisker = charId === 'sh_qinglong' && k >= 35; // 24 parts = 2 long 1.9m flowing golden whiskers!
    const ang = ((k % 12) / 12) * Math.PI * 2;
    const rad = isNeck ? 0.16 : 0.22;

    let altPos: Vec3;
    let altRot: Vec3 = [isNeck ? 0.15 : 0.05, side * 0.12, 0];
    let beastAnim: BeastAnimMeta = { ...headAnimBase, side };
    let matKey: ForgeMaterialKey = isNeck ? pal.frame : k % 5 === 0 ? pal.armorAccent : k % 2 === 0 ? pal.primary : pal.secondary;
    let geoKind: ForgeGeoKind = isNeck ? 'hydraulicOuterBarrel' : k % 3 === 0 ? 'armorPlateTapered' : 'armorPlateWide';
    let baseScale: Vec3 = [0.40, 0.40, 0.44];
    let mechaPos: Vec3 = [
      Math.cos(ang) * rad * (isNeck ? 0.82 : 1.05),
      isNeck ? 5.24 + (k / 18) * 0.22 : 5.44 + ((k - 18) / 40) * 0.46,
      0.04 + Math.sin(ang) * rad * 0.85,
    ];

    if (isQinglongWhisker) {
      // Twin Continuous Gap-Free Flowing Golden Eastern Dragon Whiskers (长须) streaming gracefully from snout!
      const wIdx = Math.floor((k - 35) / 2); // 0..11 per side
      const wu = wIdx / 11;
      altPos = [
        altHead[0] + side * (0.20 + Math.sin(wu * Math.PI * 0.75) * 0.36 + wu * 0.22),
        altHead[1] - 0.08 + Math.sin(wu * Math.PI * 1.2) * 0.14 - wu * 0.18,
        altHead[2] + 0.56 - wu * 1.18,
      ];
      altRot = [-0.14, side * 0.34, side * 0.18];
      beastAnim = {
        gait: 'eastern_dragon_soar',
        role: 'ear',
        side,
        limbIndex: wIdx,
        segU: wu * 0.08,
        pivot: [altHead[0] + side * 0.20, altHead[1] - 0.08, altHead[2] + 0.56],
      };
      matKey = 'hydraulicBrass';
      geoKind = 'pointedKneeSpire';
      baseScale = [0.24, 0.24, 0.62];
      // In Mecha-Mode: Sweeping Golden Dragon Whisker Crest framing the Shogun helm cheeks!
      mechaPos = [
        side * (0.24 + wu * 0.38),
        5.56 - wu * 0.26 + Math.sin(wu * Math.PI) * 0.10,
        0.26 - wu * 0.38,
      ];
    } else if (charId === 'sh_qinglong') {
      // Elongated fierce Chinese Dragon Snout & Upper/Lower Jaw (`z = altHead[2]..+0.92m`)!
      const su = k / 34;
      const isJaw = k >= 18 && k % 3 === 0;
      altPos = [
        altHead[0] + Math.cos(ang) * (0.20 * (1 - su * 0.30)),
        altHead[1] + (isJaw ? -0.18 - su * 0.08 : 0.06 + Math.sin(ang) * 0.16),
        altHead[2] - 0.32 + su * 1.24,
      ];
      beastAnim = { ...headAnimBase, side, role: isJaw ? 'jaw' : 'head', segU: 0.01 };
    } else {
      const u = k / 58;
      const altSnoutZ = altHead[2] + (isNeck ? -0.35 - u * 0.45 : 0.14 + (k % 8) * 0.075);
      const altSnoutY = altHead[1] + (isNeck ? -0.18 : ((k % 5) - 2) * 0.07);
      altPos = [altHead[0] + Math.cos(ang) * rad * 0.95, altSnoutY + Math.sin(ang) * rad * 0.72, altSnoutZ];
    }

    col.add({
      name: `${pal.helmPrefix}_Sculpt_${k}`,
      group: 'commander_head_weapons',
      isExteriorArmor: k % 2 === 0,
      geoKind,
      matKey,
      baseScale,
      truckPos: altPos,
      truckRot: altRot,
      mechaPos,
      mechaRot: [0.06, ang * 0.25, 0],
      window: [0.80, 0.98],
      hingeArc: [side * 0.10, 0.18, 0.08],
      beastAnim,
      limbBinding: 'head',
    });
  }

  // 6B. Left-Hand Ion Emitter at EXACT Optimus Prime coordinates [-0.82, 3.48, 0.62]
  const emitterAlt = evalAltCoreOrWeaponAnchor(charId, 0.22, -1, altHead);
  col.add({
    name: `${pal.helmPrefix}_LeftIonEmitter`,
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'ionCannonBarrel',
    matKey: pal.titanium,
    baseScale: [1.14, 1.14, 1.22],
    truckPos: emitterAlt.pos,
    truckRot: emitterAlt.rot,
    mechaPos: [-0.82, 3.48, 0.62],
    mechaRot: [0.16, 0.22, 0],
    window: [0.76, 0.96],
    hingeArc: [-0.22, 0.18, 0.20],
    spinRole: 'cannon_barrel',
    beastAnim: emitterAlt.beastAnim,
    limbBinding: 'forearm_l',
  });

  // 6C. Right-Hand 4m Bespoke Mythic Signature Weapon (anchored at exact Optimus Sword Hilt!)
  const bladeCoreAlt = evalAltCoreOrWeaponAnchor(charId, 0.50, 1, altHead);
  col.add({
    name: `${pal.helmPrefix}_MythicBladeCore`,
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'energonBlade',
    matKey: pal.bladeCore,
    baseScale: [1.22, 1.36, 1.18],
    truckPos: bladeCoreAlt.pos,
    truckRot: bladeCoreAlt.rot,
    mechaPos: evalWeaponLocalPoint(0, 1.28, 0),
    mechaRot: SWORD_EULER,
    window: [0.76, 0.96],
    hingeArc: [0.24, 0.18, 0.22],
    spinRole: 'sword_blade',
    beastAnim: bladeCoreAlt.beastAnim,
    limbBinding: 'forearm_r',
  });

  // Remaining 198 parts sculpted into 5 COMPLETELY DISTINCT MYTHIC WEAPONS (all 100% beastAnim-synced!)
  col.padGroupToQuota('commander_head_weapons', (idx, needed) => {
    const u = idx / Math.max(1, needed - 1);
    const side = (idx % 2 === 0 ? -1 : 1) as -1 | 1;
    const altWep = evalAltCoreOrWeaponAnchor(charId, u, side, altHead);

    let lx = 0;
    let ly = 0;
    let lz = ((idx % 3) - 1) * 0.032;
    let geoKind: ForgeGeoKind = 'armorPlateTapered';
    let baseScale: Vec3 = [0.36, 0.56, 0.34];
    let isAccent = false;

    if (charId === 'sh_qinglong') {
      // 青龙偃月刀 (Authentic Broad Curved Azure Crescent Guandao!)
      if (u < 0.42) {
        // Long ornate jade-gold polearm haft
        const hu = u / 0.42;
        ly = -0.62 + hu * 1.98;
        lx = side * 0.05;
        geoKind = hu > 0.88 ? 'armorPlatePauldron' : 'hydraulicOuterBarrel';
        baseScale = [0.34, 0.52, 0.34];
        isAccent = hu > 0.84;
      } else {
        // Sweeping wide curved crescent Guandao blade + dorsal dragon-hook barb!
        const bu = (u - 0.42) / 0.58;
        ly = 1.36 + bu * 1.92;
        const curveSweep = Math.sin(bu * Math.PI * 0.88) * 0.34;
        const bladeWidth = 0.08 + Math.sin(bu * Math.PI) * 0.22;
        lx = curveSweep + (side > 0 ? bladeWidth : -0.06);
        geoKind = bu > 0.86 ? 'pointedKneeSpire' : 'armorWingFin';
        baseScale = [0.48, 0.58, 0.32];
        isAccent = bu < 0.14 || idx % 10 === 0;
      }
    } else if (charId === 'sh_zhuque') {
      // 焚天朱雀炎羽长戟 (Phoenix Flame Crescent Halberd!)
      if (u < 0.36) {
        const hu = u / 0.36;
        ly = -0.58 + hu * 1.88;
        lx = side * 0.045;
        geoKind = 'hydraulicOuterBarrel';
        isAccent = hu > 0.86;
      } else if (u < 0.68) {
        // Flared twin crescent solar-wing axe blades on either side of the halberd head!
        const au = (u - 0.36) / 0.32;
        ly = 1.48 + Math.sin(au * Math.PI) * 0.85;
        lx = side * (0.14 + Math.sin(au * Math.PI) * 0.42);
        geoKind = 'armorWingFin';
        baseScale = [0.52, 0.48, 0.32];
        isAccent = true;
      } else {
        // Flaming phoenix spear tip
        const tu = (u - 0.68) / 0.32;
        ly = 1.85 + tu * 1.42;
        lx = side * (0.09 * (1 - tu * 0.72));
        geoKind = tu > 0.75 ? 'pointedKneeSpire' : 'armorPlateTapered';
        baseScale = [0.38, 0.58, 0.34];
      }
    } else if (charId === 'sh_xuanwu') {
      // 玄冥镇岳盘蛇重矛 (Massive Fortress Diamond-Broad Spear-Lance!)
      if (u < 0.38) {
        const hu = u / 0.38;
        ly = -0.55 + hu * 1.75;
        lx = side * 0.065;
        geoKind = 'hydraulicOuterBarrel';
        baseScale = [0.42, 0.56, 0.42];
        isAccent = hu > 0.82;
      } else {
        const lu = (u - 0.38) / 0.62;
        ly = 1.20 + lu * 2.02;
        const diamondW = lu < 0.3 ? (lu / 0.3) * 0.34 : (1 - (lu - 0.3) / 0.7) * 0.34;
        lx = side * Math.max(0.04, diamondW);
        geoKind = lu > 0.82 ? 'pointedKneeSpire' : 'armorPlateWide';
        baseScale = [0.48, 0.56, 0.40];
        isAccent = lu < 0.16;
      }
    } else if (charId === 'sh_baihu') {
      // 庚金虎牙巨斩刀 (Aggressive Forward-Curved Tiger-Fang Saber!)
      const isGuard = u < 0.14;
      if (isGuard) {
        ly = 0.04 + (idx % 3) * 0.06;
        lx = side * (0.12 + (idx % 5) * 0.06);
        geoKind = 'armorWingFin';
        baseScale = [0.52, 0.42, 0.38];
        isAccent = true;
      } else {
        const bu = (u - 0.14) / 0.86;
        ly = 0.14 + bu * 3.04;
        const saberCurve = -Math.pow(bu, 1.65) * 0.42;
        lx = saberCurve + side * (0.05 + Math.sin(bu * Math.PI) * 0.13);
        geoKind = bu > 0.86 ? 'pointedKneeSpire' : 'armorPlateTapered';
        baseScale = [0.38, 0.56, 0.34];
      }
    } else {
      // 天丛云·八岐蛇焰波纹大剑 (Flamberge Wavy Serpent-Flame Greatsword!)
      const isGuard = u < 0.16;
      if (isGuard) {
        ly = 0.05 + (idx % 4) * 0.06;
        lx = side * (0.16 + (idx % 6) * 0.07);
        geoKind = 'pointedKneeSpire';
        baseScale = [0.56, 0.48, 0.42];
        isAccent = true;
      } else {
        const bu = (u - 0.16) / 0.84;
        ly = 0.16 + bu * 3.06;
        // Authentic undulating Flamberge serpent-flame wave edge!
        const waveOffset = Math.sin(bu * Math.PI * 5.0) * 0.11;
        const bladeW = 0.06 + (1 - bu * 0.55) * 0.14;
        lx = waveOffset + side * bladeW;
        geoKind = bu > 0.88 ? 'pointedKneeSpire' : idx % 3 === 0 ? 'armorWingFin' : 'armorPlateTapered';
        baseScale = [0.42, 0.58, 0.36];
      }
    }

    const isEdgeGlow = !isAccent && idx % 22 === 0;
    const matKey: ForgeMaterialKey = isEdgeGlow
      ? pal.bladeCore
      : isAccent
        ? pal.armorAccent
        : idx % 2 === 0
          ? pal.titanium
          : pal.primary;

    return {
      name: `${pal.helmPrefix}_WeaponPart_${idx}`,
      isExteriorArmor: isAccent || idx % 3 === 0,
      geoKind,
      matKey,
      baseScale,
      truckPos: altWep.pos,
      truckRot: altWep.rot,
      mechaPos: evalWeaponLocalPoint(lx, ly, lz),
      mechaRot: SWORD_EULER,
      window: [0.74, 0.96],
      hingeArc: [0.22, 0.16, 0.20],
      beastAnim: altWep.beastAnim,
      limbBinding: 'forearm_r',
    };
  });

  const built=col.finalize();
  return charId==='sh_zhuque'?makeZhuque(built):built;
}
