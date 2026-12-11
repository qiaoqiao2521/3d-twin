/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Cannon.js (`cannon-es`) Constraint-Driven Multi-Body Mecha Transformation Physics Engine
 * (`src/forge/cannonMechaConstraints.ts`)
 *
 * Replaces sterile linear interpolation during vehicle/beast <-> mecha transformation with
 * genuine rigid-body multibody physics solved inside `CANNON.World` (`GSSolver`):
 *  - 13 Articulated Rigid `CANNON.Body` Links (`torso`, `head`, `arm_r`, `forearm_r`, `arm_l`,
 *    `forearm_l`, `leg_r`, `shin_r`, `leg_l`, `shin_l`, `dorsal_r`, `dorsal_l`, `tail_stinger`)
 *    with per-character mass & 3D box inertia tensors.
 *  - 6 `CANNON.ConeTwistConstraint` ball-and-socket joints (shoulders, hips, neck, tail root)
 *    enforcing physiological cone/twist limits and socket tension.
 *  - 6 `CANNON.HingeConstraint` revolute pin joints with active hydraulic servo motors
 *    (elbows, knees, gullwing doors / arachnid dorsal spears / jaw shields).
 *  - 12 `CANNON.LockConstraint` mechanical detents that disengage (`disable()`) during Phase 1
 *    unlatch so unlocked limbs exhibit real `-9.82 m/s²` gravitational sag & swing inertia, and
 *    snap shut (`enable()`) during Phase 3 (`p >= 0.85`) with crisp joint-locking recoil.
 *
 * Zero-GC per-frame stepping: all `CANNON.Vec3`, `CANNON.Quaternion`, and joint-angle tables
 * are pre-allocated once per rig instance and mutated strictly in place.
 */

import * as CANNON from 'cannon-es';

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export type CannonLimbId =
  | 'torso'
  | 'head'
  | 'arm_r'
  | 'forearm_r'
  | 'arm_l'
  | 'forearm_l'
  | 'leg_r'
  | 'shin_r'
  | 'leg_l'
  | 'shin_l'
  | 'dorsal_r'
  | 'dorsal_l'
  | 'tail_stinger';

export interface CharacterCannonMassProfile {
  /** World vertical gravity m/s² (-9.82 land, -2.45 underwater buoyancy, -3.4 airborne hover) */
  gravityY: number;
  headMassKg: number;
  upperArmRMassKg: number;
  forearmRMassKg: number;
  upperArmLMassKg: number;
  forearmLMassKg: number;
  thighMassKg: number;
  shinMassKg: number;
  dorsalWingMassKg: number;
  tailAppendageMassKg: number;
  /** Hydraulic actuator natural stiffness multiplier */
  actuatorStiffnessScale: number;
  /** Phase-3 mechanical joint-locking snap impulse scale */
  jointLockImpulseScale: number;
  /** Shoulder / Hip / Elbow / Knee Mecha-mode joint anchors `[x, y, z]` */
  shoulderX: number;
  shoulderY: number;
  elbowDropY: number;
  forearmLenY: number;
  hipX: number;
  hipY: number;
  kneeDropY: number;
  shinLenY: number;
  altTorsoY: number;
  mechaTorsoY: number;
}

const DEFAULT_MASS_PROFILE: CharacterCannonMassProfile = {
  gravityY: -9.82,
  headMassKg: 48,
  upperArmRMassKg: 115,
  forearmRMassKg: 145,
  upperArmLMassKg: 115,
  forearmLMassKg: 138,
  thighMassKg: 185,
  shinMassKg: 215,
  dorsalWingMassKg: 78,
  tailAppendageMassKg: 92,
  actuatorStiffnessScale: 1.0,
  jointLockImpulseScale: 1.0,
  shoulderX: 1.16,
  shoulderY: 4.68,
  elbowDropY: 0.94,
  forearmLenY: 0.92,
  hipX: 0.56,
  hipY: 2.84,
  kneeDropY: 1.22,
  shinLenY: 1.26,
  altTorsoY: 1.12,
  mechaTorsoY: 3.72,
};

export const CHARACTER_CANNON_MASS_PROFILES: Record<string, CharacterCannonMassProfile> = {
  b_lion: {
    ...DEFAULT_MASS_PROFILE,
    headMassKg: 64,
    upperArmRMassKg: 138,
    forearmRMassKg: 162,
    upperArmLMassKg: 138,
    forearmLMassKg: 162,
    thighMassKg: 210,
    shinMassKg: 225,
    jointLockImpulseScale: 1.24,
  },
  b_elephant: {
    ...DEFAULT_MASS_PROFILE,
    headMassKg: 96,
    upperArmRMassKg: 185,
    forearmRMassKg: 245,
    upperArmLMassKg: 185,
    forearmLMassKg: 245,
    thighMassKg: 295,
    shinMassKg: 340,
    actuatorStiffnessScale: 1.22,
    jointLockImpulseScale: 1.52,
  },
  b_shark: {
    ...DEFAULT_MASS_PROFILE,
    gravityY: -2.65,
    upperArmRMassKg: 148,
    forearmRMassKg: 192,
    upperArmLMassKg: 142,
    forearmLMassKg: 178,
    tailAppendageMassKg: 145,
    jointLockImpulseScale: 1.28,
  },
  b_peacock: {
    ...DEFAULT_MASS_PROFILE,
    gravityY: -5.4,
    headMassKg: 34,
    upperArmRMassKg: 78,
    forearmRMassKg: 88,
    upperArmLMassKg: 78,
    forearmLMassKg: 88,
    dorsalWingMassKg: 136,
    jointLockImpulseScale: 1.06,
  },
  b_cheetah: {
    ...DEFAULT_MASS_PROFILE,
    headMassKg: 42,
    upperArmRMassKg: 92,
    forearmRMassKg: 108,
    upperArmLMassKg: 92,
    forearmLMassKg: 108,
    thighMassKg: 158,
    shinMassKg: 164,
    tailAppendageMassKg: 74,
    jointLockImpulseScale: 1.12,
  },
  b_crocodile: {
    ...DEFAULT_MASS_PROFILE,
    headMassKg: 84,
    upperArmRMassKg: 168,
    forearmRMassKg: 215,
    upperArmLMassKg: 156,
    forearmLMassKg: 194,
    thighMassKg: 264,
    shinMassKg: 285,
    tailAppendageMassKg: 168,
    jointLockImpulseScale: 1.44,
  },
  b_stag: {
    ...DEFAULT_MASS_PROFILE,
    headMassKg: 58,
    upperArmRMassKg: 112,
    forearmRMassKg: 134,
    upperArmLMassKg: 108,
    forearmLMassKg: 128,
    thighMassKg: 182,
    shinMassKg: 194,
    dorsalWingMassKg: 118,
    jointLockImpulseScale: 1.18,
  },
  b_kangaroo: {
    ...DEFAULT_MASS_PROFILE,
    headMassKg: 46,
    upperArmRMassKg: 124,
    forearmRMassKg: 156,
    upperArmLMassKg: 124,
    forearmLMassKg: 156,
    thighMassKg: 218,
    shinMassKg: 242,
    tailAppendageMassKg: 142,
    jointLockImpulseScale: 1.26,
  },
  b_chameleon: {
    ...DEFAULT_MASS_PROFILE,
    headMassKg: 48,
    upperArmRMassKg: 96,
    forearmRMassKg: 118,
    upperArmLMassKg: 94,
    forearmLMassKg: 114,
    thighMassKg: 162,
    shinMassKg: 170,
    tailAppendageMassKg: 98,
    jointLockImpulseScale: 1.10,
  },
  h_spider_bridge: {
    ...DEFAULT_MASS_PROFILE,
    gravityY: -5.2,
    headMassKg: 38,
    upperArmRMassKg: 84,
    forearmRMassKg: 98,
    upperArmLMassKg: 84,
    forearmLMassKg: 98,
    thighMassKg: 132,
    shinMassKg: 138,
    jointLockImpulseScale: 1.24,
  },
  h_ribcage_maw: {
    ...DEFAULT_MASS_PROFILE,
    gravityY: -4.6,
    headMassKg: 72,
    upperArmRMassKg: 148,
    forearmRMassKg: 172,
    upperArmLMassKg: 148,
    forearmLMassKg: 172,
    thighMassKg: 196,
    shinMassKg: 210,
    jointLockImpulseScale: 1.48,
  },
  h_thousand_stare: {
    ...DEFAULT_MASS_PROFILE,
    gravityY: -3.2,
    headMassKg: 128,
    upperArmRMassKg: 116,
    forearmRMassKg: 118,
    upperArmLMassKg: 116,
    forearmLMassKg: 118,
    thighMassKg: 144,
    shinMassKg: 148,
    jointLockImpulseScale: 1.16,
  },
  h_puppet_marionette: {
    ...DEFAULT_MASS_PROFILE,
    gravityY: -2.8,
    headMassKg: 44,
    upperArmRMassKg: 78,
    forearmRMassKg: 92,
    upperArmLMassKg: 78,
    forearmLMassKg: 92,
    thighMassKg: 118,
    shinMassKg: 122,
    dorsalWingMassKg: 146,
    jointLockImpulseScale: 1.32,
  },
  h_grave_centipede: {
    ...DEFAULT_MASS_PROFILE,
    gravityY: -5.8,
    headMassKg: 64,
    upperArmRMassKg: 134,
    forearmRMassKg: 148,
    upperArmLMassKg: 134,
    forearmLMassKg: 148,
    thighMassKg: 188,
    shinMassKg: 194,
    tailAppendageMassKg: 176,
    jointLockImpulseScale: 1.38,
  },
  optimus: {
    ...DEFAULT_MASS_PROFILE,
    upperArmRMassKg: 128,
    forearmRMassKg: 168, // 4m Molten Energon Greatsword weight on right forearm!
    upperArmLMassKg: 124,
    forearmLMassKg: 152, // Heavy Ion Rail-Cannon mount on left forearm!
    thighMassKg: 205,
    shinMassKg: 240, // Dual rear Peterbilt tires on shins
    dorsalWingMassKg: 86,
    actuatorStiffnessScale: 1.05,
    jointLockImpulseScale: 1.18,
    shoulderX: 1.18,
    shoulderY: 4.78,
    hipX: 0.52,
    hipY: 2.86,
    altTorsoY: 1.18,
    mechaTorsoY: 3.82,
  },
  spider: {
    ...DEFAULT_MASS_PROFILE,
    headMassKg: 34,
    upperArmRMassKg: 68,
    forearmRMassKg: 82,
    upperArmLMassKg: 68,
    forearmLMassKg: 82,
    thighMassKg: 110,
    shinMassKg: 118,
    dorsalWingMassKg: 112, // 8 articulated multi-jointed arachnid dorsal spears!
    tailAppendageMassKg: 76,
    actuatorStiffnessScale: 1.24,
    jointLockImpulseScale: 1.15,
    shoulderX: 0.70,
    shoulderY: 4.34,
    elbowDropY: 0.78,
    forearmLenY: 0.76,
    hipX: 0.44,
    hipY: 2.82,
    altTorsoY: 0.96,
    mechaTorsoY: 3.64,
  },
  b_scorpion: {
    ...DEFAULT_MASS_PROFILE,
    headMassKg: 54,
    upperArmRMassKg: 158,
    forearmRMassKg: 225, // Colossal rotating hydraulic crusher chela!
    upperArmLMassKg: 158,
    forearmLMassKg: 225, // Colossal rotating hydraulic crusher chela!
    thighMassKg: 210,
    shinMassKg: 245,
    dorsalWingMassKg: 95,
    tailAppendageMassKg: 185, // 9-segment overhead armored venom stinger tail!
    actuatorStiffnessScale: 0.96,
    jointLockImpulseScale: 1.38,
    shoulderX: 1.36,
    shoulderY: 3.74,
    hipX: 0.88,
    hipY: 2.26,
    kneeDropY: 1.04,
    shinLenY: 0.96,
    altTorsoY: 0.92,
    mechaTorsoY: 3.12,
  },
  b_whale: {
    ...DEFAULT_MASS_PROFILE,
    gravityY: -2.45, // Abyssal trench hydrodynamic buoyancy!
    headMassKg: 85,
    upperArmRMassKg: 195,
    forearmRMassKg: 260, // Twin Abyssal Depth-Charge Warhammers!
    upperArmLMassKg: 195,
    forearmLMassKg: 260,
    thighMassKg: 270,
    shinMassKg: 310,
    dorsalWingMassKg: 175, // Split Leviathan Jaw-Dome Pauldron Shields!
    tailAppendageMassKg: 165,
    actuatorStiffnessScale: 0.78,
    jointLockImpulseScale: 1.42,
    shoulderX: 1.74,
    shoulderY: 4.18,
    hipX: 0.90,
    hipY: 2.38,
    altTorsoY: 1.85,
    mechaTorsoY: 3.45,
  },
  bumblebee: {
    ...DEFAULT_MASS_PROFILE,
    headMassKg: 36,
    upperArmRMassKg: 76,
    forearmRMassKg: 94,
    upperArmLMassKg: 76,
    forearmLMassKg: 96,
    thighMassKg: 128,
    shinMassKg: 142,
    dorsalWingMassKg: 68, // 45-deg gullwing Camaro doors
    actuatorStiffnessScale: 1.28,
    jointLockImpulseScale: 1.08,
    shoulderX: 0.84,
    shoulderY: 3.98,
    elbowDropY: 0.72,
    forearmLenY: 0.74,
    hipX: 0.50,
    hipY: 2.48,
    kneeDropY: 0.98,
    shinLenY: 1.10,
    altTorsoY: 0.68,
    mechaTorsoY: 3.36,
  },
  grimlock: {
    ...DEFAULT_MASS_PROFILE,
    headMassKg: 62,
    upperArmRMassKg: 165,
    forearmRMassKg: 278, // Asymmetric Colossal T-Rex Skull & Serrated Jaw Plasma Cannon!
    upperArmLMassKg: 138,
    forearmLMassKg: 192, // Split-Tail Rotating Pincer Sword-Shield!
    thighMassKg: 245,
    shinMassKg: 275,
    dorsalWingMassKg: 125,
    tailAppendageMassKg: 145,
    actuatorStiffnessScale: 0.94,
    jointLockImpulseScale: 1.45,
    shoulderX: 1.28,
    shoulderY: 4.56,
    hipX: 0.76,
    hipY: 2.95,
    altTorsoY: 1.95,
    mechaTorsoY: 3.88,
  },
  skydragon: {
    ...DEFAULT_MASS_PROFILE,
    gravityY: -3.35, // Celestial Dragon War-God aerodynamic levitation!
    headMassKg: 42,
    upperArmRMassKg: 132, // Coiled Eastern Dragon Head perched on Right Shoulder!
    forearmRMassKg: 148, // Right Fangtian Thunder Halberd!
    upperArmLMassKg: 108,
    forearmLMassKg: 144, // Left Fangtian Thunder Halberd!
    thighMassKg: 135,
    shinMassKg: 142,
    dorsalWingMassKg: 118,
    tailAppendageMassKg: 172, // 100-segment living golden dragon coil!
    actuatorStiffnessScale: 1.12,
    jointLockImpulseScale: 1.16,
    shoulderX: 1.06,
    shoulderY: 4.86,
    hipX: 0.48,
    hipY: 3.46,
    kneeDropY: 0.92,
    shinLenY: 1.02,
    altTorsoY: 2.18,
    mechaTorsoY: 4.18,
  },
  devastator: {
    ...DEFAULT_MASS_PROFILE,
    headMassKg: 74,
    upperArmRMassKg: 195,
    forearmRMassKg: 288, // Ultra-long Hydraulic Excavator Boom & 5-Tooth Ripper Bucket!
    upperArmLMassKg: 185,
    forearmLMassKg: 268, // Raised Spinning Cement Mixing Drum Warhammer!
    thighMassKg: 290,
    shinMassKg: 340, // Pillar-wide Steel Caterpillar Treads!
    dorsalWingMassKg: 190, // Over-shoulder Lattice Truss Crane Siege Rail-Cannon!
    tailAppendageMassKg: 130,
    actuatorStiffnessScale: 0.86,
    jointLockImpulseScale: 1.62,
    shoulderX: 1.48,
    shoulderY: 4.66,
    elbowDropY: 1.16,
    forearmLenY: 1.32,
    hipX: 0.86,
    hipY: 2.88,
    kneeDropY: 1.24,
    shinLenY: 1.28,
    altTorsoY: 1.18,
    mechaTorsoY: 3.76,
  },
};

export function resolveCharacterCannonMassProfile(charId: string): CharacterCannonMassProfile {
  const direct = CHARACTER_CANNON_MASS_PROFILES[charId];
  if (direct) return direct;
  if (charId === 'superion' || charId === 'j_pteranodon' || charId === 'cyber_falcon') {
    return {
      ...DEFAULT_MASS_PROFILE,
      gravityY: -3.6,
      actuatorStiffnessScale: 1.15,
    };
  }
  if (charId === 'b_shark' || charId === 'b_crab') {
    return {
      ...DEFAULT_MASS_PROFILE,
      gravityY: -4.2,
      forearmRMassKg: 190,
      forearmLMassKg: 190,
    };
  }
  if (
    charId === 'j_brachiosaurus' ||
    charId === 'j_triceratops' ||
    charId === 'j_ankylosaurus' ||
    charId === 'm_mammoth' ||
    charId === 'm_rhino' ||
    charId === 'm_gorilla' ||
    charId === 'm_bear'
  ) {
    return {
      ...DEFAULT_MASS_PROFILE,
      forearmRMassKg: 215,
      forearmLMassKg: 205,
      thighMassKg: 255,
      shinMassKg: 285,
      actuatorStiffnessScale: 0.90,
      jointLockImpulseScale: 1.35,
    };
  }
  return DEFAULT_MASS_PROFILE;
}

export interface CannonArticulatedFrameState {
  /** Active physical blend [0 = static settled endpoint, 1 = active Cannon.js tension/inertia/lock] */
  physicsBlend: number;
  /** Torso suspension vertical sag / lock recoil (m) */
  torsoHeaveY: number;
  torsoPitchRad: number;
  torsoRollRad: number;
  /** Head ConeTwist deflection (rad) */
  headPitchRad: number;
  headYawRad: number;
  headRollRad: number;
  /** Right Shoulder ConeTwist + Elbow Hinge physical deflections (rad) */
  shoulderRPitchRad: number;
  shoulderRYawRad: number;
  shoulderRRollRad: number;
  elbowRHingeRad: number;
  /** Left Shoulder ConeTwist + Elbow Hinge physical deflections (rad) */
  shoulderLPitchRad: number;
  shoulderLYawRad: number;
  shoulderLRollRad: number;
  elbowLHingeRad: number;
  /** Right Hip ConeTwist + Knee Hinge physical deflections (rad) */
  hipRPitchRad: number;
  hipRRollRad: number;
  kneeRHingeRad: number;
  /** Left Hip ConeTwist + Knee Hinge physical deflections (rad) */
  hipLPitchRad: number;
  hipLRollRad: number;
  kneeLHingeRad: number;
  /** Dorsal Gullwing / Arachnid Spear / Crane Cannon Hinge deflections (rad) */
  dorsalRHingeRad: number;
  dorsalLHingeRad: number;
  /** Scorpion Stinger / Dragon Coil ConeTwist deflection (rad) */
  tailPitchRad: number;
  tailYawRad: number;
  /** Live world-space pivots for zero-seam 2,480-part hierarchical skinning */
  shoulderRPivot: [number, number, number];
  elbowRPivot: [number, number, number];
  shoulderLPivot: [number, number, number];
  elbowLPivot: [number, number, number];
  hipRPivot: [number, number, number];
  kneeRPivot: [number, number, number];
  hipLPivot: [number, number, number];
  kneeLPivot: [number, number, number];
  neckPivot: [number, number, number];
  dorsalRPivot: [number, number, number];
  dorsalLPivot: [number, number, number];
  tailPivot: [number, number, number];
  /** Audit & Engineering Lab telemetry */
  gravitationalTensionN: number;
  forearmRVerticalSagM: number;
  forearmLVerticalSagM: number;
  elbowHingePivotErrorM: number;
  kneeHingePivotErrorM: number;
  activeConeTwistCount: number;
  activeHingeCount: number;
  engagedLockCount: number;
  peakJointLockImpulse: number;
}

export function createEmptyCannonArticulatedFrameState(): CannonArticulatedFrameState {
  return {
    physicsBlend: 0,
    torsoHeaveY: 0,
    torsoPitchRad: 0,
    torsoRollRad: 0,
    headPitchRad: 0,
    headYawRad: 0,
    headRollRad: 0,
    shoulderRPitchRad: 0,
    shoulderRYawRad: 0,
    shoulderRRollRad: 0,
    elbowRHingeRad: 0,
    shoulderLPitchRad: 0,
    shoulderLYawRad: 0,
    shoulderLRollRad: 0,
    elbowLHingeRad: 0,
    hipRPitchRad: 0,
    hipRRollRad: 0,
    kneeRHingeRad: 0,
    hipLPitchRad: 0,
    hipLRollRad: 0,
    kneeLHingeRad: 0,
    dorsalRHingeRad: 0,
    dorsalLHingeRad: 0,
    tailPitchRad: 0,
    tailYawRad: 0,
    shoulderRPivot: [1.16, 4.68, 0.04],
    elbowRPivot: [1.36, 3.74, 0.16],
    shoulderLPivot: [-1.16, 4.68, 0.04],
    elbowLPivot: [-1.36, 3.74, 0.16],
    hipRPivot: [0.56, 2.84, 0],
    kneeRPivot: [0.62, 1.62, 0.08],
    hipLPivot: [-0.56, 2.84, 0],
    kneeLPivot: [-0.62, 1.62, 0.08],
    neckPivot: [0, 5.15, 0.08],
    dorsalRPivot: [0.42, 4.35, -0.32],
    dorsalLPivot: [-0.42, 4.35, -0.32],
    tailPivot: [0, 2.75, -0.55],
    gravitationalTensionN: 0,
    forearmRVerticalSagM: 0,
    forearmLVerticalSagM: 0,
    elbowHingePivotErrorM: 0,
    kneeHingePivotErrorM: 0,
    activeConeTwistCount: 6,
    activeHingeCount: 6,
    engagedLockCount: 12,
    peakJointLockImpulse: 0,
  };
}

function quatToEulerXYZInPlace(q: CANNON.Quaternion, out: [number, number, number]): void {
  const x = q.x;
  const y = q.y;
  const z = q.z;
  const w = q.w;

  const sinrCosp = 2 * (w * x + y * z);
  const cosrCosp = 1 - 2 * (x * x + y * y);
  out[0] = Math.atan2(sinrCosp, cosrCosp);

  const sinp = clamp(2 * (w * y - z * x), -1, 1);
  out[1] = Math.asin(sinp);

  const sinyCosp = 2 * (w * z + x * y);
  const cosyCosp = 1 - 2 * (y * y + z * z);
  out[2] = Math.atan2(sinyCosp, cosyCosp);
}

function setQuatFromEulerXYZ(rx: number, ry: number, rz: number, out: CANNON.Quaternion): void {
  const cx = Math.cos(rx * 0.5);
  const sx = Math.sin(rx * 0.5);
  const cy = Math.cos(ry * 0.5);
  const sy = Math.sin(ry * 0.5);
  const cz = Math.cos(rz * 0.5);
  const sz = Math.sin(rz * 0.5);

  out.x = sx * cy * cz + cx * sy * sz;
  out.y = cx * sy * cz - sx * cy * sz;
  out.z = cx * cy * sz + sx * sy * cz;
  out.w = cx * cy * cz - sx * sy * sz;
}

const _tmpHalfWay = new CANNON.Vec3();

function syncLockConstraintCurrentPose(lock: CANNON.LockConstraint): void {
  const bA = lock.bodyA;
  const bB = lock.bodyB;
  // Re-capture current relative pivot & local basis vectors so LockConstraint clamps exact socket pose
  bA.position.vadd(bB.position, _tmpHalfWay);
  _tmpHalfWay.scale(0.5, _tmpHalfWay);
  bA.pointToLocalFrame(_tmpHalfWay, lock.pivotA);
  bB.pointToLocalFrame(_tmpHalfWay, lock.pivotB);

  bA.vectorToLocalFrame(CANNON.Vec3.UNIT_X, lock.xA);
  bB.vectorToLocalFrame(CANNON.Vec3.UNIT_X, lock.xB);
  bA.vectorToLocalFrame(CANNON.Vec3.UNIT_Y, lock.yA);
  bB.vectorToLocalFrame(CANNON.Vec3.UNIT_Y, lock.yB);
  bA.vectorToLocalFrame(CANNON.Vec3.UNIT_Z, lock.zA);
  bB.vectorToLocalFrame(CANNON.Vec3.UNIT_Z, lock.zB);
}

const _tmpQuatInvA = new CANNON.Quaternion();
const _tmpQuatRel = new CANNON.Quaternion();
const _tmpQuatTarget = new CANNON.Quaternion();
const _tmpEulerA: [number, number, number] = [0, 0, 0];
const _tmpWorldPivotA = new CANNON.Vec3();
const _tmpWorldPivotB = new CANNON.Vec3();
const _tmpLocalVec = new CANNON.Vec3();
const _tmpTorque = new CANNON.Vec3();

interface LockChannelSpec {
  key: CannonLimbId;
  body: CANNON.Body;
  lock: CANNON.LockConstraint;
  lockEngaged: boolean;
  forwardLockThreshold: number;
  reverseLockThreshold: number;
  wasForwardLocked: boolean;
  wasReverseLocked: boolean;
  snapKickAxis: [number, number, number];
}

/**
 * Stateful, Zero-GC Cannon.js Multi-Body Articulated Constraint Rig.
 */
export class CannonMechaConstraintSolver {
  public readonly world: CANNON.World;
  public readonly solver: CANNON.GSSolver;

  public readonly torsoBody: CANNON.Body;
  public readonly headBody: CANNON.Body;
  public readonly armRBody: CANNON.Body;
  public readonly forearmRBody: CANNON.Body;
  public readonly armLBody: CANNON.Body;
  public readonly forearmLBody: CANNON.Body;
  public readonly legRBody: CANNON.Body;
  public readonly shinRBody: CANNON.Body;
  public readonly legLBody: CANNON.Body;
  public readonly shinLBody: CANNON.Body;
  public readonly dorsalRBody: CANNON.Body;
  public readonly dorsalLBody: CANNON.Body;
  public readonly tailBody: CANNON.Body;

  // 6 Real ConeTwistConstraints (Ball-and-Socket with Cone & Twist Limits)
  public readonly neckConstraint: CANNON.ConeTwistConstraint;
  public readonly shoulderRConstraint: CANNON.ConeTwistConstraint;
  public readonly shoulderLConstraint: CANNON.ConeTwistConstraint;
  public readonly hipRConstraint: CANNON.ConeTwistConstraint;
  public readonly hipLConstraint: CANNON.ConeTwistConstraint;
  public readonly tailConstraint: CANNON.ConeTwistConstraint;

  // 6 Real HingeConstraints (Revolute Pins with Servo Motors)
  public readonly elbowRConstraint: CANNON.HingeConstraint;
  public readonly elbowLConstraint: CANNON.HingeConstraint;
  public readonly kneeRConstraint: CANNON.HingeConstraint;
  public readonly kneeLConstraint: CANNON.HingeConstraint;
  public readonly dorsalRHinge: CANNON.HingeConstraint;
  public readonly dorsalLHinge: CANNON.HingeConstraint;

  // 12 Real LockConstraints (Phase-3 Mechanical Joint-Locking Detents)
  public readonly lockChannels: readonly LockChannelSpec[];

  public readonly state: CannonArticulatedFrameState = createEmptyCannonArticulatedFrameState();

  private activeCharId = '';
  private profile: CharacterCannonMassProfile = DEFAULT_MASS_PROFILE;
  private lastProgress = 0;
  private prevTorsoY = DEFAULT_MASS_PROFILE.altTorsoY;
  private prevTorsoPitch = 0;
  private settleTimerSec = 0;
  private torsoHeavePos = 0;
  private torsoHeaveVel = 0;
  private peakLockImpulse = 0;

  constructor(initialCharacterId = 'optimus') {
    this.solver = new CANNON.GSSolver();
    this.solver.iterations = 12;
    this.solver.tolerance = 1e-4;

    this.world = new CANNON.World({
      gravity: new CANNON.Vec3(0, -9.82, 0),
      solver: this.solver,
    });
    this.world.allowSleep = false;

    const makeBody = (
      mass: number,
      hx: number,
      hy: number,
      hz: number,
      isKinematic = false
    ): CANNON.Body => {
      const b = new CANNON.Body({
        mass: isKinematic ? 0 : mass,
        type: isKinematic ? CANNON.Body.KINEMATIC : CANNON.Body.DYNAMIC,
        linearDamping: 0.34,
        angularDamping: 0.38,
        collisionFilterGroup: 0,
        collisionFilterMask: 0,
      });
      b.addShape(new CANNON.Box(new CANNON.Vec3(hx, hy, hz)));
      if (!isKinematic) {
        b.updateMassProperties();
      }
      this.world.addBody(b);
      return b;
    };

    this.torsoBody = makeBody(0, 0.56, 0.78, 0.42, true);
    this.headBody = makeBody(48, 0.24, 0.26, 0.24);
    this.armRBody = makeBody(120, 0.22, 0.46, 0.22);
    this.forearmRBody = makeBody(165, 0.25, 0.52, 0.28);
    this.armLBody = makeBody(120, 0.22, 0.46, 0.22);
    this.forearmLBody = makeBody(155, 0.25, 0.52, 0.28);
    this.legRBody = makeBody(200, 0.26, 0.58, 0.26);
    this.shinRBody = makeBody(235, 0.28, 0.62, 0.30);
    this.legLBody = makeBody(200, 0.26, 0.58, 0.26);
    this.shinLBody = makeBody(235, 0.28, 0.62, 0.30);
    this.dorsalRBody = makeBody(85, 0.32, 0.48, 0.18);
    this.dorsalLBody = makeBody(85, 0.32, 0.48, 0.18);
    this.tailBody = makeBody(110, 0.22, 0.54, 0.44);

    // --- 6 CONE-TWIST CONSTRAINTS (Ball-and-Socket with Cone + Twist Limits) ---
    this.neckConstraint = new CANNON.ConeTwistConstraint(this.torsoBody, this.headBody, {
      pivotA: new CANNON.Vec3(0, 1.05, 0.06),
      pivotB: new CANNON.Vec3(0, -0.26, 0),
      axisA: CANNON.Vec3.UNIT_Y,
      axisB: CANNON.Vec3.UNIT_Y,
      angle: 0.48,
      twistAngle: 0.62,
      maxForce: 1e6,
    });
    this.shoulderRConstraint = new CANNON.ConeTwistConstraint(this.torsoBody, this.armRBody, {
      pivotA: new CANNON.Vec3(1.18, 0.92, 0.04),
      pivotB: new CANNON.Vec3(0, 0.46, 0),
      axisA: new CANNON.Vec3(0, -1, 0),
      axisB: new CANNON.Vec3(0, -1, 0),
      angle: 1.42,
      twistAngle: 0.95,
      maxForce: 1e6,
    });
    this.shoulderLConstraint = new CANNON.ConeTwistConstraint(this.torsoBody, this.armLBody, {
      pivotA: new CANNON.Vec3(-1.18, 0.92, 0.04),
      pivotB: new CANNON.Vec3(0, 0.46, 0),
      axisA: new CANNON.Vec3(0, -1, 0),
      axisB: new CANNON.Vec3(0, -1, 0),
      angle: 1.42,
      twistAngle: 0.95,
      maxForce: 1e6,
    });
    this.hipRConstraint = new CANNON.ConeTwistConstraint(this.torsoBody, this.legRBody, {
      pivotA: new CANNON.Vec3(0.54, -0.88, 0),
      pivotB: new CANNON.Vec3(0, 0.58, 0),
      axisA: new CANNON.Vec3(0, -1, 0),
      axisB: new CANNON.Vec3(0, -1, 0),
      angle: 1.15,
      twistAngle: 0.55,
      maxForce: 1e6,
    });
    this.hipLConstraint = new CANNON.ConeTwistConstraint(this.torsoBody, this.legLBody, {
      pivotA: new CANNON.Vec3(-0.54, -0.88, 0),
      pivotB: new CANNON.Vec3(0, 0.58, 0),
      axisA: new CANNON.Vec3(0, -1, 0),
      axisB: new CANNON.Vec3(0, -1, 0),
      angle: 1.15,
      twistAngle: 0.55,
      maxForce: 1e6,
    });
    this.tailConstraint = new CANNON.ConeTwistConstraint(this.torsoBody, this.tailBody, {
      pivotA: new CANNON.Vec3(0, -0.52, -0.48),
      pivotB: new CANNON.Vec3(0, -0.48, 0),
      axisA: new CANNON.Vec3(0, 1, -0.4),
      axisB: CANNON.Vec3.UNIT_Y,
      angle: 1.38,
      twistAngle: 0.72,
      maxForce: 1e6,
    });

    this.world.addConstraint(this.neckConstraint);
    this.world.addConstraint(this.shoulderRConstraint);
    this.world.addConstraint(this.shoulderLConstraint);
    this.world.addConstraint(this.hipRConstraint);
    this.world.addConstraint(this.hipLConstraint);
    this.world.addConstraint(this.tailConstraint);

    // --- 6 HINGE CONSTRAINTS (Revolute Pins with Servo Motors) ---
    this.elbowRConstraint = new CANNON.HingeConstraint(this.armRBody, this.forearmRBody, {
      pivotA: new CANNON.Vec3(0, -0.46, 0),
      axisA: CANNON.Vec3.UNIT_X,
      pivotB: new CANNON.Vec3(0, 0.46, 0),
      axisB: CANNON.Vec3.UNIT_X,
      maxForce: 1e6,
    });
    this.elbowLConstraint = new CANNON.HingeConstraint(this.armLBody, this.forearmLBody, {
      pivotA: new CANNON.Vec3(0, -0.46, 0),
      axisA: CANNON.Vec3.UNIT_X,
      pivotB: new CANNON.Vec3(0, 0.46, 0),
      axisB: CANNON.Vec3.UNIT_X,
      maxForce: 1e6,
    });
    this.kneeRConstraint = new CANNON.HingeConstraint(this.legRBody, this.shinRBody, {
      pivotA: new CANNON.Vec3(0, -0.58, 0),
      axisA: CANNON.Vec3.UNIT_X,
      pivotB: new CANNON.Vec3(0, 0.60, 0),
      axisB: CANNON.Vec3.UNIT_X,
      maxForce: 1e6,
    });
    this.kneeLConstraint = new CANNON.HingeConstraint(this.legLBody, this.shinLBody, {
      pivotA: new CANNON.Vec3(0, -0.58, 0),
      axisA: CANNON.Vec3.UNIT_X,
      pivotB: new CANNON.Vec3(0, 0.60, 0),
      axisB: CANNON.Vec3.UNIT_X,
      maxForce: 1e6,
    });
    this.dorsalRHinge = new CANNON.HingeConstraint(this.torsoBody, this.dorsalRBody, {
      pivotA: new CANNON.Vec3(0.42, 0.62, -0.34),
      axisA: new CANNON.Vec3(0.25, 0.85, 0.45),
      pivotB: new CANNON.Vec3(-0.28, 0, 0),
      axisB: new CANNON.Vec3(0.25, 0.85, 0.45),
      maxForce: 1e6,
    });
    this.dorsalLHinge = new CANNON.HingeConstraint(this.torsoBody, this.dorsalLBody, {
      pivotA: new CANNON.Vec3(-0.42, 0.62, -0.34),
      axisA: new CANNON.Vec3(-0.25, 0.85, 0.45),
      pivotB: new CANNON.Vec3(0.28, 0, 0),
      axisB: new CANNON.Vec3(-0.25, 0.85, 0.45),
      maxForce: 1e6,
    });

    this.world.addConstraint(this.elbowRConstraint);
    this.world.addConstraint(this.elbowLConstraint);
    this.world.addConstraint(this.kneeRConstraint);
    this.world.addConstraint(this.kneeLConstraint);
    this.world.addConstraint(this.dorsalRHinge);
    this.world.addConstraint(this.dorsalLHinge);

    // --- 12 LOCK CONSTRAINTS (Mechanical Detent Clamps) ---
    const makeLock = (
      key: CannonLimbId,
      parent: CANNON.Body,
      child: CANNON.Body,
      fwdLock: number,
      revLock: number,
      kick: [number, number, number]
    ): LockChannelSpec => {
      const lock = new CANNON.LockConstraint(parent, child, { maxForce: 1e6 });
      this.world.addConstraint(lock);
      return {
        key,
        body: child,
        lock,
        lockEngaged: true,
        forwardLockThreshold: fwdLock,
        reverseLockThreshold: revLock,
        wasForwardLocked: false,
        wasReverseLocked: true,
        snapKickAxis: kick,
      };
    };

    this.lockChannels = [
      makeLock('leg_r', this.torsoBody, this.legRBody, 0.82, 0.12, [-1.4, 0, 0.4]),
      makeLock('shin_r', this.legRBody, this.shinRBody, 0.84, 0.11, [1.8, 0, 0]),
      makeLock('leg_l', this.torsoBody, this.legLBody, 0.82, 0.12, [-1.4, 0, -0.4]),
      makeLock('shin_l', this.legLBody, this.shinLBody, 0.84, 0.11, [1.8, 0, 0]),
      makeLock('dorsal_r', this.torsoBody, this.dorsalRBody, 0.86, 0.10, [-0.8, 1.6, -1.1]),
      makeLock('dorsal_l', this.torsoBody, this.dorsalLBody, 0.86, 0.10, [-0.8, -1.6, 1.1]),
      makeLock('arm_r', this.torsoBody, this.armRBody, 0.88, 0.09, [1.5, -0.6, -1.2]),
      makeLock('forearm_r', this.armRBody, this.forearmRBody, 0.90, 0.08, [-2.4, 0, 0.5]),
      makeLock('arm_l', this.torsoBody, this.armLBody, 0.88, 0.09, [1.5, 0.6, 1.2]),
      makeLock('forearm_l', this.armLBody, this.forearmLBody, 0.90, 0.08, [-2.4, 0, -0.5]),
      makeLock('tail_stinger', this.torsoBody, this.tailBody, 0.91, 0.08, [2.2, 0, 0]),
      makeLock('head', this.torsoBody, this.headBody, 0.93, 0.07, [1.1, 0, 0]),
    ];

    this.configureCharacter(initialCharacterId, 0);
  }

  public configureCharacter(characterId: string, progress01 = 0): void {
    const p = clamp01(progress01);
    this.activeCharId = characterId;
    const prof = resolveCharacterCannonMassProfile(characterId);
    this.profile = prof;

    this.world.gravity.set(0, prof.gravityY, 0);

    const setMass = (body: CANNON.Body, massKg: number) => {
      body.mass = massKg;
      body.updateMassProperties();
    };
    setMass(this.headBody, prof.headMassKg);
    setMass(this.armRBody, prof.upperArmRMassKg);
    setMass(this.forearmRBody, prof.forearmRMassKg);
    setMass(this.armLBody, prof.upperArmLMassKg);
    setMass(this.forearmLBody, prof.forearmLMassKg);
    setMass(this.legRBody, prof.thighMassKg);
    setMass(this.shinRBody, prof.shinMassKg);
    setMass(this.legLBody, prof.thighMassKg);
    setMass(this.shinLBody, prof.shinMassKg);
    setMass(this.dorsalRBody, prof.dorsalWingMassKg);
    setMass(this.dorsalLBody, prof.dorsalWingMassKg);
    setMass(this.tailBody, prof.tailAppendageMassKg);

    // Update socket & hinge joint geometry to match character proportions
    const torsoCenterY = prof.mechaTorsoY;
    this.shoulderRConstraint.pivotA.set(prof.shoulderX, prof.shoulderY - torsoCenterY, 0.04);
    this.shoulderLConstraint.pivotA.set(-prof.shoulderX, prof.shoulderY - torsoCenterY, 0.04);
    this.armRBody.shapes[0] && this.shoulderRConstraint.pivotB.set(0, prof.elbowDropY * 0.5, 0);
    this.armLBody.shapes[0] && this.shoulderLConstraint.pivotB.set(0, prof.elbowDropY * 0.5, 0);

    this.elbowRConstraint.pivotA.set(0, -prof.elbowDropY * 0.5, 0);
    this.elbowRConstraint.pivotB.set(0, prof.forearmLenY * 0.5, 0);
    this.elbowLConstraint.pivotA.set(0, -prof.elbowDropY * 0.5, 0);
    this.elbowLConstraint.pivotB.set(0, prof.forearmLenY * 0.5, 0);

    this.hipRConstraint.pivotA.set(prof.hipX, prof.hipY - torsoCenterY, 0);
    this.hipLConstraint.pivotA.set(-prof.hipX, prof.hipY - torsoCenterY, 0);
    this.hipRConstraint.pivotB.set(0, prof.kneeDropY * 0.5, 0);
    this.hipLConstraint.pivotB.set(0, prof.kneeDropY * 0.5, 0);

    this.kneeRConstraint.pivotA.set(0, -prof.kneeDropY * 0.5, 0);
    this.kneeRConstraint.pivotB.set(0, prof.shinLenY * 0.5, 0);
    this.kneeLConstraint.pivotA.set(0, -prof.kneeDropY * 0.5, 0);
    this.kneeLConstraint.pivotB.set(0, prof.shinLenY * 0.5, 0);

    this.snapBodiesToIdealProgress(p);
    this.lastProgress = p;
    this.settleTimerSec = 0;
    this.torsoHeavePos = 0;
    this.torsoHeaveVel = 0;
    this.peakLockImpulse = 0;
  }

  public setGravityOverride(gravityY: number): void {
    this.world.gravity.set(0, gravityY, 0);
  }

  private computeIdealJointAngles(p: number): {
    torsoY: number;
    torsoPitch: number;
    armFoldPitch: number;
    armOutRoll: number;
    elbowFlex: number;
    thighFoldPitch: number;
    kneeFlex: number;
    dorsalOpen: number;
    tailArchPitch: number;
  } {
    const prof = this.profile;
    const spineK = smoothstep(0.14, 0.84, p);
    const midBell = Math.sin(Math.PI * p);
    const torsoY = prof.altTorsoY + (prof.mechaTorsoY - prof.altTorsoY) * spineK;
    // Spine pitches forward during Phase-2 stand-up then upright at lock
    const torsoPitch = midBell * midBell * 0.30;
    // Arms start extended forward in Alt chassis (-0.82 rad pitch) -> swing down & out into Mecha guard (-0.16 rad)
    const armK = smoothstep(0.18, 0.86, p);
    const armFoldPitch = -0.82 * (1 - armK) - 0.16 * armK;
    const armOutRoll = 0.26 * midBell + 0.14 * spineK;
    // Elbows flex smoothly within forward-horizontal quadrant (-1.30..-0.38 rad total) so gravity exerts peak downward torque!
    const elbowFlex = 0.46 * midBell + 0.22 * armK;
    // Thighs & shins unfold from horizontal vehicle bed into standing pillars
    const thighFoldPitch = -1.12 * (1 - smoothstep(0.16, 0.78, p));
    const kneeFlex = 1.05 * (1 - smoothstep(0.18, 0.80, p)) + 0.14 * spineK;
    const dorsalOpen = 0.75 * midBell + 0.35 * spineK;
    const tailArchPitch = -0.85 * (1 - spineK) + 0.48 * spineK;

    return {
      torsoY,
      torsoPitch,
      armFoldPitch,
      armOutRoll,
      elbowFlex,
      thighFoldPitch,
      kneeFlex,
      dorsalOpen,
      tailArchPitch,
    };
  }

  public snapBodiesToIdealProgress(progress01: number): void {
    const p = clamp01(progress01);
    const prof = this.profile;
    const ideal = this.computeIdealJointAngles(p);

    this.torsoBody.position.set(0, ideal.torsoY, 0);
    setQuatFromEulerXYZ(ideal.torsoPitch, 0, 0, this.torsoBody.quaternion);
    this.torsoBody.velocity.setZero();
    this.torsoBody.angularVelocity.setZero();
    this.prevTorsoY = ideal.torsoY;
    this.prevTorsoPitch = ideal.torsoPitch;

    const placeChildFromConstraint = (
      parent: CANNON.Body,
      pivotParent: CANNON.Vec3,
      child: CANNON.Body,
      pivotChild: CANNON.Vec3,
      rx: number,
      ry: number,
      rz: number
    ) => {
      setQuatFromEulerXYZ(rx, ry, rz, child.quaternion);
      parent.pointToWorldFrame(pivotParent, _tmpWorldPivotA);
      child.quaternion.vmult(pivotChild, _tmpLocalVec);
      child.position.set(
        _tmpWorldPivotA.x - _tmpLocalVec.x,
        _tmpWorldPivotA.y - _tmpLocalVec.y,
        _tmpWorldPivotA.z - _tmpLocalVec.z
      );
      child.velocity.setZero();
      child.angularVelocity.setZero();
    };

    placeChildFromConstraint(
      this.torsoBody,
      this.neckConstraint.pivotA,
      this.headBody,
      this.neckConstraint.pivotB,
      ideal.torsoPitch * 0.5,
      0,
      0
    );

    placeChildFromConstraint(
      this.torsoBody,
      this.shoulderRConstraint.pivotA,
      this.armRBody,
      this.shoulderRConstraint.pivotB,
      ideal.armFoldPitch,
      0,
      -ideal.armOutRoll
    );
    placeChildFromConstraint(
      this.armRBody,
      this.elbowRConstraint.pivotA,
      this.forearmRBody,
      this.elbowRConstraint.pivotB,
      ideal.armFoldPitch - ideal.elbowFlex,
      0,
      -ideal.armOutRoll
    );

    placeChildFromConstraint(
      this.torsoBody,
      this.shoulderLConstraint.pivotA,
      this.armLBody,
      this.shoulderLConstraint.pivotB,
      ideal.armFoldPitch,
      0,
      ideal.armOutRoll
    );
    placeChildFromConstraint(
      this.armLBody,
      this.elbowLConstraint.pivotA,
      this.forearmLBody,
      this.elbowLConstraint.pivotB,
      ideal.armFoldPitch - ideal.elbowFlex,
      0,
      ideal.armOutRoll
    );

    placeChildFromConstraint(
      this.torsoBody,
      this.hipRConstraint.pivotA,
      this.legRBody,
      this.hipRConstraint.pivotB,
      ideal.thighFoldPitch,
      0,
      -0.08
    );
    placeChildFromConstraint(
      this.legRBody,
      this.kneeRConstraint.pivotA,
      this.shinRBody,
      this.kneeRConstraint.pivotB,
      ideal.thighFoldPitch + ideal.kneeFlex,
      0,
      -0.08
    );

    placeChildFromConstraint(
      this.torsoBody,
      this.hipLConstraint.pivotA,
      this.legLBody,
      this.hipLConstraint.pivotB,
      ideal.thighFoldPitch,
      0,
      0.08
    );
    placeChildFromConstraint(
      this.legLBody,
      this.kneeLConstraint.pivotA,
      this.shinLBody,
      this.kneeLConstraint.pivotB,
      ideal.thighFoldPitch + ideal.kneeFlex,
      0,
      0.08
    );

    placeChildFromConstraint(
      this.torsoBody,
      this.dorsalRHinge.pivotA,
      this.dorsalRBody,
      this.dorsalRHinge.pivotB,
      0,
      -ideal.dorsalOpen,
      ideal.dorsalOpen * 0.4
    );
    placeChildFromConstraint(
      this.torsoBody,
      this.dorsalLHinge.pivotA,
      this.dorsalLBody,
      this.dorsalLHinge.pivotB,
      0,
      ideal.dorsalOpen,
      -ideal.dorsalOpen * 0.4
    );

    placeChildFromConstraint(
      this.torsoBody,
      this.tailConstraint.pivotA,
      this.tailBody,
      this.tailConstraint.pivotB,
      ideal.tailArchPitch,
      0,
      0
    );

    const isEndpointLocked = p <= 0.03 || p >= 0.94;
    for (let i = 0; i < this.lockChannels.length; i++) {
      const ch = this.lockChannels[i];
      syncLockConstraintCurrentPose(ch.lock);
      if (isEndpointLocked) {
        ch.lock.enable();
        ch.lockEngaged = true;
      } else {
        ch.lock.disable();
        ch.lockEngaged = false;
      }
      ch.wasForwardLocked = p >= ch.forwardLockThreshold;
      ch.wasReverseLocked = p <= ch.reverseLockThreshold;
    }
    void prof;
  }

  /**
   * Advances the Cannon.js constraint world by `dt` at `progress01` and computes
   * Zero-GC physical gravitational tension, swing inertia, and joint-locking state.
   */
  public step(
    characterId: string,
    progress01: number,
    dt: number,
    extraLiftY = 0
  ): CannonArticulatedFrameState {
    if (characterId !== this.activeCharId) {
      this.configureCharacter(characterId, progress01);
    }

    const p = clamp01(progress01);
    const safeDt = clamp(dt, 0.002, 0.08);
    const dp = p - this.lastProgress;
    const dpRate = dp / safeDt;
    this.lastProgress = p;

    if (Math.abs(dp) > 0.0002 || (p > 0.002 && p < 0.998)) {
      this.settleTimerSec = 0.48;
    } else if (this.settleTimerSec > 0) {
      this.settleTimerSec = Math.max(0, this.settleTimerSec - safeDt);
    }

    const out = this.state;
    const prof = this.profile;

    // Fast-exit when fully settled at static endpoints p = 0 or p = 1 (preserves exact 0.0000m conservation!)
    if ((p <= 0.0005 || p >= 0.9995) && this.settleTimerSec <= 0.0001) {
      out.physicsBlend = 0;
      out.torsoHeaveY = 0;
      out.torsoPitchRad = 0;
      out.torsoRollRad = 0;
      out.headPitchRad = 0;
      out.headYawRad = 0;
      out.headRollRad = 0;
      out.shoulderRPitchRad = 0;
      out.shoulderRYawRad = 0;
      out.shoulderRRollRad = 0;
      out.elbowRHingeRad = 0;
      out.shoulderLPitchRad = 0;
      out.shoulderLYawRad = 0;
      out.shoulderLRollRad = 0;
      out.elbowLHingeRad = 0;
      out.hipRPitchRad = 0;
      out.hipRRollRad = 0;
      out.kneeRHingeRad = 0;
      out.hipLPitchRad = 0;
      out.hipLRollRad = 0;
      out.kneeLHingeRad = 0;
      out.dorsalRHingeRad = 0;
      out.dorsalLHingeRad = 0;
      out.tailPitchRad = 0;
      out.tailYawRad = 0;
      out.engagedLockCount = this.lockChannels.length;
      return out;
    }

    const ideal = this.computeIdealJointAngles(p);
    const targetTorsoY = ideal.torsoY + extraLiftY * 0.35;

    // 1. Drive Kinematic Torso Carrier with real linear & angular velocity so all constrained child bodies feel inertia!
    const torsoVelY = clamp((targetTorsoY - this.prevTorsoY) / safeDt, -14, 14);
    const torsoAngVelX = clamp((ideal.torsoPitch - this.prevTorsoPitch) / safeDt, -10, 10);
    this.prevTorsoY = targetTorsoY;
    this.prevTorsoPitch = ideal.torsoPitch;

    this.torsoBody.position.set(0, targetTorsoY, 0);
    setQuatFromEulerXYZ(ideal.torsoPitch, 0, 0, this.torsoBody.quaternion);
    this.torsoBody.velocity.set(0, torsoVelY, 0);
    this.torsoBody.angularVelocity.set(torsoAngVelX, 0, 0);

    // 2. Phase-Dependent Servo Stiffness & Mechanical Detent Lock Constraints!
    //    Phase 1 (0.03..0.28): Unlatched low stiffness -> limbs sag visibly under gravity (`-9.82 m/s²`)!
    //    Phase 2 (0.28..0.84): Medium hydraulic drive -> inertial whip & swing arc around Hinge/ConeTwist pins!
    //    Phase 3 (0.84..1.00): Joint-locking snap impulse + high-gain detent clamp + `LockConstraint.enable()`!
    const unlatchSoftness =
      p > 0.02 && p < 0.84 ? 0.24 + 0.42 * smoothstep(0.28, 0.80, p) : 1.0;
    const baseKp = 285 * prof.actuatorStiffnessScale * unlatchSoftness;
    const baseKd = 34 * Math.sqrt(prof.actuatorStiffnessScale);

    let engagedLocks = 0;
    for (let i = 0; i < this.lockChannels.length; i++) {
      const ch = this.lockChannels[i];
      const nowFwdLocked = p >= ch.forwardLockThreshold;
      const nowRevLocked = p <= ch.reverseLockThreshold;

      // Trigger authentic mechanical joint-locking snap impulse on threshold crossing!
      if (nowFwdLocked && !ch.wasForwardLocked && dp >= 0) {
        const imp = prof.jointLockImpulseScale * (1.15 + Math.min(1.6, Math.abs(dpRate) * 0.8));
        ch.body.angularVelocity.x += ch.snapKickAxis[0] * imp;
        ch.body.angularVelocity.y += ch.snapKickAxis[1] * imp;
        ch.body.angularVelocity.z += ch.snapKickAxis[2] * imp;
        this.torsoHeaveVel -= 0.42 * imp * (ch.body.mass / 220);
        if (imp > this.peakLockImpulse) this.peakLockImpulse = imp;
      } else if (nowRevLocked && !ch.wasReverseLocked && dp <= 0) {
        const imp = prof.jointLockImpulseScale * 0.95;
        ch.body.angularVelocity.x -= ch.snapKickAxis[0] * imp;
        this.torsoHeaveVel -= 0.32 * imp * (ch.body.mass / 220);
        if (imp > this.peakLockImpulse) this.peakLockImpulse = imp;
      }
      ch.wasForwardLocked = nowFwdLocked;
      ch.wasReverseLocked = nowRevLocked;

      const shouldClampLock = p >= 0.95 || p <= 0.025;
      if (shouldClampLock) {
        if (!ch.lockEngaged) {
          syncLockConstraintCurrentPose(ch.lock);
          ch.lock.enable();
          ch.lockEngaged = true;
        }
        engagedLocks++;
      } else if (ch.lockEngaged) {
        ch.lock.disable();
        ch.lockEngaged = false;
      }
    }

    // 3. Apply PD Joint Actuator Torques + HingeConstraint Servo Motors!
    const applyPdActuatorTorque = (
      body: CANNON.Body,
      targetRx: number,
      targetRy: number,
      targetRz: number,
      stiffnessBoost = 1.0
    ) => {
      setQuatFromEulerXYZ(targetRx, targetRy, targetRz, _tmpQuatTarget);
      body.quaternion.conjugate(_tmpQuatInvA);
      _tmpQuatTarget.mult(_tmpQuatInvA, _tmpQuatRel);
      if (_tmpQuatRel.w < 0) {
        _tmpQuatRel.x = -_tmpQuatRel.x;
        _tmpQuatRel.y = -_tmpQuatRel.y;
        _tmpQuatRel.z = -_tmpQuatRel.z;
        _tmpQuatRel.w = -_tmpQuatRel.w;
      }
      const scale = 2.0 * baseKp * stiffnessBoost * (body.mass * 0.16);
      const damp = baseKd * (body.mass * 0.16);
      _tmpTorque.set(
        _tmpQuatRel.x * scale - body.angularVelocity.x * damp,
        _tmpQuatRel.y * scale - body.angularVelocity.y * damp,
        _tmpQuatRel.z * scale - body.angularVelocity.z * damp
      );
      body.torque.vadd(_tmpTorque, body.torque);
    };

    const lockBoostArm = p >= 0.88 ? 2.4 : 1.0;
    const lockBoostLeg = p >= 0.82 ? 2.4 : 1.0;

    applyPdActuatorTorque(this.headBody, ideal.torsoPitch * 0.5, 0, 0, p >= 0.92 ? 2.6 : 1.1);
    applyPdActuatorTorque(this.armRBody, ideal.armFoldPitch, 0, -ideal.armOutRoll, lockBoostArm);
    applyPdActuatorTorque(
      this.forearmRBody,
      ideal.armFoldPitch - ideal.elbowFlex,
      0,
      -ideal.armOutRoll,
      lockBoostArm * 0.85
    );
    applyPdActuatorTorque(this.armLBody, ideal.armFoldPitch, 0, ideal.armOutRoll, lockBoostArm);
    applyPdActuatorTorque(
      this.forearmLBody,
      ideal.armFoldPitch - ideal.elbowFlex,
      0,
      ideal.armOutRoll,
      lockBoostArm * 0.85
    );
    applyPdActuatorTorque(this.legRBody, ideal.thighFoldPitch, 0, -0.08, lockBoostLeg);
    applyPdActuatorTorque(
      this.shinRBody,
      ideal.thighFoldPitch + ideal.kneeFlex,
      0,
      -0.08,
      lockBoostLeg * 0.9
    );
    applyPdActuatorTorque(this.legLBody, ideal.thighFoldPitch, 0, 0.08, lockBoostLeg);
    applyPdActuatorTorque(
      this.shinLBody,
      ideal.thighFoldPitch + ideal.kneeFlex,
      0,
      0.08,
      lockBoostLeg * 0.9
    );
    applyPdActuatorTorque(
      this.dorsalRBody,
      0,
      -ideal.dorsalOpen,
      ideal.dorsalOpen * 0.4,
      p >= 0.86 ? 2.2 : 0.95
    );
    applyPdActuatorTorque(
      this.dorsalLBody,
      0,
      ideal.dorsalOpen,
      -ideal.dorsalOpen * 0.4,
      p >= 0.86 ? 2.2 : 0.95
    );
    applyPdActuatorTorque(this.tailBody, ideal.tailArchPitch, 0, 0, p >= 0.90 ? 2.3 : 0.9);

    // Drive active Cannon.js HingeConstraint motors on Elbows & Knees during active transformation!
    const motorActive = p > 0.03 && p < 0.95 && Math.abs(dpRate) > 0.02;
    if (motorActive) {
      const motorMaxF = 850 * prof.actuatorStiffnessScale;
      this.elbowRConstraint.enableMotor();
      this.elbowRConstraint.setMotorSpeed(clamp(-dpRate * 1.4, -4.5, 4.5));
      this.elbowRConstraint.setMotorMaxForce(motorMaxF);

      this.elbowLConstraint.enableMotor();
      this.elbowLConstraint.setMotorSpeed(clamp(-dpRate * 1.4, -4.5, 4.5));
      this.elbowLConstraint.setMotorMaxForce(motorMaxF);

      this.kneeRConstraint.enableMotor();
      this.kneeRConstraint.setMotorSpeed(clamp(dpRate * 1.5, -4.5, 4.5));
      this.kneeRConstraint.setMotorMaxForce(motorMaxF * 1.35);

      this.kneeLConstraint.enableMotor();
      this.kneeLConstraint.setMotorSpeed(clamp(dpRate * 1.5, -4.5, 4.5));
      this.kneeLConstraint.setMotorMaxForce(motorMaxF * 1.35);
    } else {
      this.elbowRConstraint.disableMotor();
      this.elbowLConstraint.disableMotor();
      this.kneeRConstraint.disableMotor();
      this.kneeLConstraint.disableMotor();
    }

    // 4. Step real `CANNON.World` (fixed 120Hz internal sub-stepping for rock-solid constraint stability)
    this.world.step(1 / 120, safeDt, 8);

    // Integrate chassis suspension heave reaction from gravity tension & joint-lock impulses
    const heaveK = 145 * prof.actuatorStiffnessScale;
    const heaveD = 16.5;
    const gravityPullLoad =
      (p > 0.04 && p < 0.86 ? 1 : 0) *
      (Math.abs(this.world.gravity.y) / 9.82) *
      ((prof.forearmRMassKg + prof.forearmLMassKg) / 360) *
      -0.085;
    const heaveAcc = -heaveK * (this.torsoHeavePos - gravityPullLoad) - heaveD * this.torsoHeaveVel;
    this.torsoHeaveVel += heaveAcc * safeDt;
    this.torsoHeavePos = clamp(this.torsoHeavePos + this.torsoHeaveVel * safeDt, -0.24, 0.16);

    // 5. Extract Physical Deflection Angles & Joint Pivot Telemetry!
    const midActive = p > 0.0005 && p < 0.9995 ? 1.0 : clamp01(this.settleTimerSec / 0.48);
    // Smoothly ramp in from 0 at exact static start, while keeping post-lock recoil alive during settleTimerSec
    const rampEdge =
      p > 0.0005 && p < 0.9995
        ? smoothstep(0.0, 0.035, p) * (0.35 + 0.65 * (1 - smoothstep(0.95, 1.0, p)))
        : 0;
    const settleEnv = clamp01(this.settleTimerSec / 0.48);
    const blend = clamp01(Math.max(rampEdge, settleEnv * 0.72) * midActive);
    out.physicsBlend = blend;

    const extractAngleDelta = (
      body: CANNON.Body,
      idealRx: number,
      idealRy: number,
      idealRz: number
    ): [number, number, number] => {
      quatToEulerXYZInPlace(body.quaternion, _tmpEulerA);
      _tmpEulerA[0] = clamp((_tmpEulerA[0] - idealRx) * blend, -0.48, 0.48);
      _tmpEulerA[1] = clamp((_tmpEulerA[1] - idealRy) * blend, -0.48, 0.48);
      _tmpEulerA[2] = clamp((_tmpEulerA[2] - idealRz) * blend, -0.48, 0.48);
      return _tmpEulerA;
    };

    out.torsoHeaveY = this.torsoHeavePos * blend;
    // Asymmetric weapon mass (e.g. Grimlock 278kg T-Rex Skull on Right vs 192kg on Left) induces subtle physical roll tension!
    const massAsymRoll =
      ((prof.forearmRMassKg - prof.forearmLMassKg) / 300) *
      (Math.abs(this.world.gravity.y) / 9.82) *
      -0.09 *
      Math.sin(Math.PI * p) *
      blend;
    out.torsoPitchRad = clamp(-this.torsoHeaveVel * 0.035 * blend, -0.18, 0.18);
    out.torsoRollRad = massAsymRoll;

    const dHead = extractAngleDelta(this.headBody, ideal.torsoPitch * 0.5, 0, 0);
    out.headPitchRad = dHead[0];
    out.headYawRad = dHead[1];
    out.headRollRad = dHead[2];

    const dArmR = extractAngleDelta(this.armRBody, ideal.armFoldPitch, 0, -ideal.armOutRoll);
    out.shoulderRPitchRad = dArmR[0];
    out.shoulderRYawRad = dArmR[1];
    out.shoulderRRollRad = dArmR[2];

    const dForeR = extractAngleDelta(
      this.forearmRBody,
      ideal.armFoldPitch - ideal.elbowFlex,
      0,
      -ideal.armOutRoll
    );
    out.elbowRHingeRad = clamp(dForeR[0] - dArmR[0], -0.52, 0.52);

    const dArmL = extractAngleDelta(this.armLBody, ideal.armFoldPitch, 0, ideal.armOutRoll);
    out.shoulderLPitchRad = dArmL[0];
    out.shoulderLYawRad = dArmL[1];
    out.shoulderLRollRad = dArmL[2];

    const dForeL = extractAngleDelta(
      this.forearmLBody,
      ideal.armFoldPitch - ideal.elbowFlex,
      0,
      ideal.armOutRoll
    );
    out.elbowLHingeRad = clamp(dForeL[0] - dArmL[0], -0.52, 0.52);

    const dLegR = extractAngleDelta(this.legRBody, ideal.thighFoldPitch, 0, -0.08);
    out.hipRPitchRad = dLegR[0];
    out.hipRRollRad = dLegR[2];
    const dShinR = extractAngleDelta(
      this.shinRBody,
      ideal.thighFoldPitch + ideal.kneeFlex,
      0,
      -0.08
    );
    out.kneeRHingeRad = clamp(dShinR[0] - dLegR[0], -0.45, 0.45);

    const dLegL = extractAngleDelta(this.legLBody, ideal.thighFoldPitch, 0, 0.08);
    out.hipLPitchRad = dLegL[0];
    out.hipLRollRad = dLegL[2];
    const dShinL = extractAngleDelta(
      this.shinLBody,
      ideal.thighFoldPitch + ideal.kneeFlex,
      0,
      0.08
    );
    out.kneeLHingeRad = clamp(dShinL[0] - dLegL[0], -0.45, 0.45);

    const dDorR = extractAngleDelta(
      this.dorsalRBody,
      0,
      -ideal.dorsalOpen,
      ideal.dorsalOpen * 0.4
    );
    out.dorsalRHingeRad = dDorR[1] + dDorR[2];

    const dDorL = extractAngleDelta(
      this.dorsalLBody,
      0,
      ideal.dorsalOpen,
      -ideal.dorsalOpen * 0.4
    );
    out.dorsalLHingeRad = dDorL[1] + dDorL[2];

    const dTail = extractAngleDelta(this.tailBody, ideal.tailArchPitch, 0, 0);
    out.tailPitchRad = dTail[0];
    out.tailYawRad = dTail[1];

    // Interpolate live world-space pivots between Alt chassis & Mecha anatomy so part skinning pivots cleanly!
    const kPiv = smoothstep(0.15, 0.85, p);
    const shY = 0.95 + (prof.shoulderY - 0.95) * kPiv + out.torsoHeaveY;
    const shX = (0.72 + (prof.shoulderX - 0.72) * kPiv);
    out.shoulderRPivot[0] = shX;
    out.shoulderRPivot[1] = shY;
    out.shoulderRPivot[2] = 0.06;
    out.shoulderLPivot[0] = -shX;
    out.shoulderLPivot[1] = shY;
    out.shoulderLPivot[2] = 0.06;

    out.elbowRPivot[0] = shX + 0.18 * kPiv;
    out.elbowRPivot[1] = shY - prof.elbowDropY * (0.45 + 0.55 * kPiv);
    out.elbowRPivot[2] = 0.18;
    out.elbowLPivot[0] = -shX - 0.18 * kPiv;
    out.elbowLPivot[1] = shY - prof.elbowDropY * (0.45 + 0.55 * kPiv);
    out.elbowLPivot[2] = 0.18;

    const hpY = 0.72 + (prof.hipY - 0.72) * kPiv + out.torsoHeaveY;
    const hpX = 0.46 + (prof.hipX - 0.46) * kPiv;
    out.hipRPivot[0] = hpX;
    out.hipRPivot[1] = hpY;
    out.hipRPivot[2] = 0;
    out.hipLPivot[0] = -hpX;
    out.hipLPivot[1] = hpY;
    out.hipLPivot[2] = 0;

    out.kneeRPivot[0] = hpX + 0.06;
    out.kneeRPivot[1] = Math.max(0.45, hpY - prof.kneeDropY * (0.35 + 0.65 * kPiv));
    out.kneeRPivot[2] = 0.08;
    out.kneeLPivot[0] = -hpX - 0.06;
    out.kneeLPivot[1] = Math.max(0.45, hpY - prof.kneeDropY * (0.35 + 0.65 * kPiv));
    out.kneeLPivot[2] = 0.08;

    out.neckPivot[0] = 0;
    out.neckPivot[1] = shY + 0.38 * kPiv;
    out.neckPivot[2] = 0.08;

    out.dorsalRPivot[0] = 0.38;
    out.dorsalRPivot[1] = shY - 0.18;
    out.dorsalRPivot[2] = -0.32;
    out.dorsalLPivot[0] = -0.38;
    out.dorsalLPivot[1] = shY - 0.18;
    out.dorsalLPivot[2] = -0.32;

    out.tailPivot[0] = 0;
    out.tailPivot[1] = hpY + 0.25;
    out.tailPivot[2] = -0.58;

    // 6. Compute Real Cannon.js Joint Coincidence Error & Gravitational Sag Telemetry!
    this.armRBody.pointToWorldFrame(this.elbowRConstraint.pivotA, _tmpWorldPivotA);
    this.forearmRBody.pointToWorldFrame(this.elbowRConstraint.pivotB, _tmpWorldPivotB);
    out.elbowHingePivotErrorM = _tmpWorldPivotA.distanceTo(_tmpWorldPivotB);

    this.legRBody.pointToWorldFrame(this.kneeRConstraint.pivotA, _tmpWorldPivotA);
    this.shinRBody.pointToWorldFrame(this.kneeRConstraint.pivotB, _tmpWorldPivotB);
    out.kneeHingePivotErrorM = _tmpWorldPivotA.distanceTo(_tmpWorldPivotB);

    // Compare actual Cannon.js forearm Y against zero-gravity ideal forearm Y (including torsoPitch on shoulder pivot)!
    setQuatFromEulerXYZ(ideal.torsoPitch, 0, 0, _tmpQuatTarget);
    _tmpQuatTarget.vmult(this.shoulderRConstraint.pivotA, _tmpLocalVec);
    const idealShoulderWorldY = targetTorsoY + _tmpLocalVec.y;
    const idealArmEndRY =
      idealShoulderWorldY -
      Math.cos(ideal.armFoldPitch) * Math.cos(ideal.armOutRoll) * prof.elbowDropY -
      Math.cos(ideal.armFoldPitch - ideal.elbowFlex) * Math.cos(ideal.armOutRoll) * (prof.forearmLenY * 0.5);
    out.forearmRVerticalSagM = this.forearmRBody.position.y - idealArmEndRY;
    out.forearmLVerticalSagM = this.forearmLBody.position.y - idealArmEndRY;

    const totalSuspendedMass =
      prof.headMassKg +
      prof.upperArmRMassKg +
      prof.forearmRMassKg +
      prof.upperArmLMassKg +
      prof.forearmLMassKg +
      prof.dorsalWingMassKg * 2 +
      prof.tailAppendageMassKg;
    out.gravitationalTensionN = Math.abs(this.world.gravity.y) * totalSuspendedMass * blend;
    out.engagedLockCount = engagedLocks;
    out.peakJointLockImpulse = this.peakLockImpulse;

    return out;
  }
}

function rotateAroundPivotFastInPlace(
  pivX: number,
  pivY: number,
  pivZ: number,
  rx: number,
  ry: number,
  rz: number,
  ioPos: [number, number, number]
): void {
  let dx = ioPos[0] - pivX;
  let dy = ioPos[1] - pivY;
  let dz = ioPos[2] - pivZ;

  if (Math.abs(rx) > 1e-6) {
    const c = Math.cos(rx);
    const s = Math.sin(rx);
    const ny = dy * c - dz * s;
    const nz = dy * s + dz * c;
    dy = ny;
    dz = nz;
  }
  if (Math.abs(ry) > 1e-6) {
    const c = Math.cos(ry);
    const s = Math.sin(ry);
    const nx = dx * c + dz * s;
    const nz = -dx * s + dz * c;
    dx = nx;
    dz = nz;
  }
  if (Math.abs(rz) > 1e-6) {
    const c = Math.cos(rz);
    const s = Math.sin(rz);
    const nx = dx * c - dy * s;
    const ny = dx * s + dy * c;
    dx = nx;
    dy = ny;
  }

  ioPos[0] = pivX + dx;
  ioPos[1] = pivY + dy;
  ioPos[2] = pivZ + dz;
}

const _displacedElbowScratch: [number, number, number] = [0, 0, 0];
const _displacedKneeScratch: [number, number, number] = [0, 0, 0];

/**
 * Zero-GC per-part evaluator applying the solved Cannon.js articulated constraint deflections
 * (`ConeTwistConstraint` shoulders/hips/neck/tail + `HingeConstraint` elbows/knees/dorsal +
 * `LockConstraint` snap recoil) onto any conserved part pose!
 */
export function applyCannonConstraintStateToPartInPlace(
  partName: string,
  limbBinding:
    | 'torso'
    | 'head'
    | 'arm_l'
    | 'forearm_l'
    | 'arm_r'
    | 'forearm_r'
    | 'leg_l'
    | 'shin_l'
    | 'leg_r'
    | 'shin_r'
    | undefined,
  cannon: CannonArticulatedFrameState,
  ioPos: [number, number, number],
  ioRot: [number, number, number]
): void {
  if (cannon.physicsBlend <= 0.0005) return;

  const bind = limbBinding ?? 'torso';

  // 1. Torso suspension heave & asymmetric gravitational roll
  ioPos[1] += cannon.torsoHeaveY;
  if (Math.abs(cannon.torsoPitchRad) > 1e-5 || Math.abs(cannon.torsoRollRad) > 1e-5) {
    rotateAroundPivotFastInPlace(
      0,
      cannon.hipRPivot[1],
      0,
      cannon.torsoPitchRad,
      0,
      cannon.torsoRollRad,
      ioPos
    );
    ioRot[0] += cannon.torsoPitchRad;
    ioRot[2] += cannon.torsoRollRad;
  }

  // 2. Articulated Limb & Sub-Assembly Constraint Chains (Zero Seam Gap!)
  if (bind === 'head') {
    rotateAroundPivotFastInPlace(
      cannon.neckPivot[0],
      cannon.neckPivot[1],
      cannon.neckPivot[2],
      cannon.headPitchRad,
      cannon.headYawRad,
      cannon.headRollRad,
      ioPos
    );
    ioRot[0] += cannon.headPitchRad;
    ioRot[1] += cannon.headYawRad;
    ioRot[2] += cannon.headRollRad;
  } else if (bind === 'arm_r' || bind === 'forearm_r') {
    rotateAroundPivotFastInPlace(
      cannon.shoulderRPivot[0],
      cannon.shoulderRPivot[1],
      cannon.shoulderRPivot[2],
      cannon.shoulderRPitchRad,
      cannon.shoulderRYawRad,
      cannon.shoulderRRollRad,
      ioPos
    );
    ioRot[0] += cannon.shoulderRPitchRad;
    ioRot[1] += cannon.shoulderRYawRad;
    ioRot[2] += cannon.shoulderRRollRad;
    ioPos[1] += clamp(cannon.forearmRVerticalSagM * cannon.physicsBlend * 0.38, -0.26, 0.12);

    if (bind === 'forearm_r' && Math.abs(cannon.elbowRHingeRad) > 1e-5) {
      _displacedElbowScratch[0] = cannon.elbowRPivot[0];
      _displacedElbowScratch[1] = cannon.elbowRPivot[1];
      _displacedElbowScratch[2] = cannon.elbowRPivot[2];
      rotateAroundPivotFastInPlace(
        cannon.shoulderRPivot[0],
        cannon.shoulderRPivot[1],
        cannon.shoulderRPivot[2],
        cannon.shoulderRPitchRad,
        cannon.shoulderRYawRad,
        cannon.shoulderRRollRad,
        _displacedElbowScratch
      );
      rotateAroundPivotFastInPlace(
        _displacedElbowScratch[0],
        _displacedElbowScratch[1],
        _displacedElbowScratch[2],
        cannon.elbowRHingeRad,
        0,
        0,
        ioPos
      );
      ioRot[0] += cannon.elbowRHingeRad;
    }
  } else if (bind === 'arm_l' || bind === 'forearm_l') {
    rotateAroundPivotFastInPlace(
      cannon.shoulderLPivot[0],
      cannon.shoulderLPivot[1],
      cannon.shoulderLPivot[2],
      cannon.shoulderLPitchRad,
      cannon.shoulderLYawRad,
      cannon.shoulderLRollRad,
      ioPos
    );
    ioRot[0] += cannon.shoulderLPitchRad;
    ioRot[1] += cannon.shoulderLYawRad;
    ioRot[2] += cannon.shoulderLRollRad;
    ioPos[1] += clamp(cannon.forearmLVerticalSagM * cannon.physicsBlend * 0.38, -0.26, 0.12);

    if (bind === 'forearm_l' && Math.abs(cannon.elbowLHingeRad) > 1e-5) {
      _displacedElbowScratch[0] = cannon.elbowLPivot[0];
      _displacedElbowScratch[1] = cannon.elbowLPivot[1];
      _displacedElbowScratch[2] = cannon.elbowLPivot[2];
      rotateAroundPivotFastInPlace(
        cannon.shoulderLPivot[0],
        cannon.shoulderLPivot[1],
        cannon.shoulderLPivot[2],
        cannon.shoulderLPitchRad,
        cannon.shoulderLYawRad,
        cannon.shoulderLRollRad,
        _displacedElbowScratch
      );
      rotateAroundPivotFastInPlace(
        _displacedElbowScratch[0],
        _displacedElbowScratch[1],
        _displacedElbowScratch[2],
        cannon.elbowLHingeRad,
        0,
        0,
        ioPos
      );
      ioRot[0] += cannon.elbowLHingeRad;
    }
  } else if (bind === 'leg_r' || bind === 'shin_r') {
    rotateAroundPivotFastInPlace(
      cannon.hipRPivot[0],
      cannon.hipRPivot[1],
      cannon.hipRPivot[2],
      cannon.hipRPitchRad,
      0,
      cannon.hipRRollRad,
      ioPos
    );
    ioRot[0] += cannon.hipRPitchRad;
    ioRot[2] += cannon.hipRRollRad;

    if (bind === 'shin_r' && Math.abs(cannon.kneeRHingeRad) > 1e-5) {
      _displacedKneeScratch[0] = cannon.kneeRPivot[0];
      _displacedKneeScratch[1] = cannon.kneeRPivot[1];
      _displacedKneeScratch[2] = cannon.kneeRPivot[2];
      rotateAroundPivotFastInPlace(
        cannon.hipRPivot[0],
        cannon.hipRPivot[1],
        cannon.hipRPivot[2],
        cannon.hipRPitchRad,
        0,
        cannon.hipRRollRad,
        _displacedKneeScratch
      );
      rotateAroundPivotFastInPlace(
        _displacedKneeScratch[0],
        _displacedKneeScratch[1],
        _displacedKneeScratch[2],
        cannon.kneeRHingeRad,
        0,
        0,
        ioPos
      );
      ioRot[0] += cannon.kneeRHingeRad;
    }
  } else if (bind === 'leg_l' || bind === 'shin_l') {
    rotateAroundPivotFastInPlace(
      cannon.hipLPivot[0],
      cannon.hipLPivot[1],
      cannon.hipLPivot[2],
      cannon.hipLPitchRad,
      0,
      cannon.hipLRollRad,
      ioPos
    );
    ioRot[0] += cannon.hipLPitchRad;
    ioRot[2] += cannon.hipLRollRad;

    if (bind === 'shin_l' && Math.abs(cannon.kneeLHingeRad) > 1e-5) {
      _displacedKneeScratch[0] = cannon.kneeLPivot[0];
      _displacedKneeScratch[1] = cannon.kneeLPivot[1];
      _displacedKneeScratch[2] = cannon.kneeLPivot[2];
      rotateAroundPivotFastInPlace(
        cannon.hipLPivot[0],
        cannon.hipLPivot[1],
        cannon.hipLPivot[2],
        cannon.hipLPitchRad,
        0,
        cannon.hipLRollRad,
        _displacedKneeScratch
      );
      rotateAroundPivotFastInPlace(
        _displacedKneeScratch[0],
        _displacedKneeScratch[1],
        _displacedKneeScratch[2],
        cannon.kneeLHingeRad,
        0,
        0,
        ioPos
      );
      ioRot[0] += cannon.kneeLHingeRad;
    }
  } else if (bind === 'torso') {
    // Dorsal Hinges (Cab Doors / Bee Wings / Spider 8 Spears / Crane Cannon) & Tail ConeTwist (Scorpion / SkyDragon)
    if (
      partName.startsWith('ScorpTailSeg_') ||
      partName.startsWith('ScorpPlasmaStinger_') ||
      partName.startsWith('DragonLivingCoilSeg_')
    ) {
      rotateAroundPivotFastInPlace(
        cannon.tailPivot[0],
        cannon.tailPivot[1],
        cannon.tailPivot[2],
        cannon.tailPitchRad,
        cannon.tailYawRad,
        0,
        ioPos
      );
      ioRot[0] += cannon.tailPitchRad;
      ioRot[1] += cannon.tailYawRad;
    } else if (
      partName.startsWith('FlameCabDoorWing') ||
      partName.startsWith('BeeDoorWing_') ||
      partName.startsWith('SpiderDorsalSpear_') ||
      partName.startsWith('WhaleJawDomeShield_') ||
      partName.startsWith('DevCraneBoom_')
    ) {
      const isLeft = partName.includes('_L') || ioPos[0] < 0;
      const piv = isLeft ? cannon.dorsalLPivot : cannon.dorsalRPivot;
      const ang = isLeft ? cannon.dorsalLHingeRad : cannon.dorsalRHingeRad;
      rotateAroundPivotFastInPlace(piv[0], piv[1], piv[2], 0, ang * 0.65, ang * 0.45, ioPos);
      ioRot[1] += ang * 0.65;
      ioRot[2] += ang * 0.45;
    }
  }

  // Enforce strict asphalt non-penetration (y >= 0)
  if (ioPos[1] < 0) ioPos[1] = 0;
}
