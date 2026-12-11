/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { BeastAnimMeta } from './beastLocomotion';
import {sampleSpiderTransform} from './heroTransformPaths';
import {
  applyCannonConstraintStateToPartInPlace,
  CannonMechaConstraintSolver,
  createEmptyCannonArticulatedFrameState,
  resolveCharacterCannonMassProfile,
  type CannonArticulatedFrameState,
  type CannonLimbId,
  type CharacterCannonMassProfile,
} from './cannonMechaConstraints';
import {
  computeContinuousWaveBlendU,
  slerpEulerOrientationInPlace,
} from './smoothTransformInterpolator';

export {
  applyCannonConstraintStateToPartInPlace,
  CannonMechaConstraintSolver,
  createEmptyCannonArticulatedFrameState,
  resolveCharacterCannonMassProfile,
  type CannonArticulatedFrameState,
  type CannonLimbId,
  type CharacterCannonMassProfile,
};

export const FORGE_TARGET_PART_COUNT = 2480;
export const FORGE_STANDARD_TRANSFORM_DURATION_SEC = 2.8;

export type SignatureGroupId =
  | 'windshield_matrix'
  | 'grille_abdomen'
  | 'smokestack_shoulders'
  | 'six_wheels'
  | 'chassis_legs_wings'
  | 'commander_head_weapons';

export interface SignatureGroupMeta {
  id: SignatureGroupId;
  shortLabel: string;
  mappingTitle: string;
}

export const SIGNATURE_GROUPS: SignatureGroupMeta[] = [
  {
    id: 'windshield_matrix',
    shortLabel: '车窗成胸·星核',
    mappingTitle: '铰链遮阳眉 + 双防弹胸窗 + 车顶气喇叭 → V字清漆胸甲与领导模块星核舱 (360件)',
  },
  {
    id: 'grille_abdomen',
    shortLabel: '格栅成腹·护腰',
    mappingTitle: '18竖条镀铬进气栅 + 铰链引擎盖 + 空滤罐 → 液压腹肌群与骨盆锁扣甲 (420件)',
  },
  {
    id: 'smokestack_shoulders',
    shortLabel: '烟囱立肩·五指',
    mappingTitle: '双排气管 + 倒角翼子板肩甲 → 14°斜扬重装双肩与五指独立关节机械手 (480件)',
  },
  {
    id: 'six_wheels',
    shortLabel: '摆臂收轮·碟刹',
    mappingTitle: '前转向轮与后并装双胎沿独立悬挂摆臂旋转 → 收入腰肋内侧与小腿护腔 (360件)',
  },
  {
    id: 'chassis_legs_wings',
    shortLabel: '主轴折腿·门翼',
    mappingTitle: '工字大梁主轴折弯立起 + 车门铰链弹开 → 暗黑枪铁桁架双腿与推进背翼 (580件)',
  },
  {
    id: 'commander_head_weapons',
    shortLabel: '精雕头盔·双武',
    mappingTitle: '80件电影级战斗面罩头雕 + 双刃熔岩能量战剑 + 多管重型离子巨炮 (280件)',
  },
];

export interface Vec3Tuple {
  0: number;
  1: number;
  2: number;
}

export interface PartKinematicsSpec {
  id: number;
  name: string;
  group: SignatureGroupId;
  isExteriorArmor: boolean;
  truckPos: [number, number, number];
  truckRot: [number, number, number];
  mechaPos: [number, number, number];
  mechaRot: [number, number, number];
  /** Stagger window [start, end] within global progress [0, 1] */
  window: [number, number];
  /** Tight mechanical hinge arc offset [dx, dy, dz] in meters (strictly bounded <= 0.38m) */
  hingeArc: [number, number, number];
  /** Optional continuous spin / beast locomotion axis in alt/mecha mode */
  spinRole?:
    | 'wheel'
    | 'matrix_ring_outer'
    | 'matrix_ring_inner'
    | 'gear'
    | 'sword_blade'
    | 'cannon_barrel'
    | 'wing_flap'
    | 'spider_leg'
    | 'dino_jaw'
    | 'dino_tail';
  /** Optional biomechanical animal/dinosaur gait & joint socket metadata for realistic Alt-Mode locomotion */
  beastAnim?: BeastAnimMeta;
  limbBinding?:
    | 'torso'
    | 'head'
    | 'arm_l'
    | 'arm_r'
    | 'forearm_l'
    | 'forearm_r'
    | 'leg_l'
    | 'leg_r'
    | 'shin_l'
    | 'shin_r';
}

export interface HeroicStanceAngles {
  shoulderFlareRad: number;
  hipAbductionRad: number;
  kneeFlexRad: number;
  footTurnOutRad: number;
  elbowBendRad: number;
  chestPitchRad: number;
}

/**
 * Exact ILM Heroic Inverted-Triangle A-Stance specification:
 * - Shoulders angled upward 14 deg
 * - Thighs abducted outward 11 deg, knees flexed 8 deg, feet turned out 12 deg
 * - Elbows bent naturally 24 deg
 */
export const HEROIC_A_STANCE: HeroicStanceAngles = {
  shoulderFlareRad: (14 * Math.PI) / 180,
  hipAbductionRad: (11 * Math.PI) / 180,
  kneeFlexRad: (8 * Math.PI) / 180,
  footTurnOutRad: (12 * Math.PI) / 180,
  elbowBendRad: (24 * Math.PI) / 180,
  chestPitchRad: (6 * Math.PI) / 180,
};

export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

export function clamp01(val: number): number {
  return Math.max(0, Math.min(1, val));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const denom = Math.max(1e-6, edge1 - edge0);
  const t = clamp01((x - edge0) / denom);
  return t * t * (3 - 2 * t);
}

/**
 * Asymmetric heavy-mass hydraulic spine curve:
 * Slow high-torque breakaway against multi-ton gravity (t^2.65), rapid mid-stroke momentum,
 * and firm hydraulic cushion settle at completion.
 */
export function heavySpineFoldCurve(u: number): number {
  const t = clamp01(u);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const accel = Math.pow(t, 2.6);
  const decel = 1 - Math.pow(1 - t, 3.0);
  const s = t * t * (3 - 2 * t);
  return clamp01(accel * (1 - s) + decel * s);
}

/**
 * Phase-3 Multi-Ton Metal Latch Spring/Overshoot Curve:
 * Drives exterior armor plates to slam into their locking catches at u ~ 0.74, followed by
 * a crisp high-frequency underdamped spring micro-vibration (`Spring/Overshoot`) that decays
 * cleanly to exact 1.00000 at u = 1.0.
 */
export function armorLatchSpringCurve(u: number): number {
  const t = clamp01(u);
  if (t <= 0) return 0;
  if (t >= 1) return 1;

  if (t < 0.74) {
    const s = t / 0.74;
    // Fast accelerating hydraulic clamp inward toward mechanical stop
    return s * s * (2.25 - 1.25 * s);
  }

  // High-frequency damped steel latch micro-vibration across [0.74, 1.00]
  const v = (t - 0.74) / 0.26; // 0 .. 1
  const decay = Math.exp(-5.4 * v) * (1 - v);
  // Starts at 1.0 at v=0, overshoots past 1.046, rebounds below 0.985, rings 3.5 cycles to exact 1.0
  const ring = Math.sin(v * Math.PI * 6.5) * 0.068;
  return 1.0 + ring * decay;
}

/**
 * Legacy-compatible mechanical S-curve helper with subtle hydraulic settle.
 */
export function mechanicalLatchCurve(u: number): number {
  const t = clamp01(u);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const quintic = t * t * t * (t * (t * 6 - 15) + 10);
  const latchEnv = smoothstep(0.76, 0.88, t) * (1 - smoothstep(0.95, 1.0, t));
  const latchKick = Math.sin((t - 0.76) * 24.0) * Math.exp(-8.0 * Math.max(0, t - 0.84)) * 0.028;
  return clamp(quintic + latchEnv * latchKick, 0, 1.032);
}

/**
 * Rotates 3D vector `v` around unit axis `axis` by `angleRad` using Rodrigues' rotation formula.
 */
export function rotateVec3AroundAxis(
  vx: number,
  vy: number,
  vz: number,
  ax: number,
  ay: number,
  az: number,
  angleRad: number
): [number, number, number] {
  if (Math.abs(angleRad) < 1e-7) return [vx, vy, vz];
  const len = Math.hypot(ax, ay, az) || 1;
  const kx = ax / len;
  const ky = ay / len;
  const kz = az / len;
  const c = Math.cos(angleRad);
  const s = Math.sin(angleRad);
  const dot = kx * vx + ky * vy + kz * vz;
  const cx = ky * vz - kz * vy;
  const cy = kz * vx - kx * vz;
  const cz = kx * vy - ky * vx;
  const omc = (1 - c) * dot;
  return [
    vx * c + cx * s + kx * omc,
    vy * c + cy * s + ky * omc,
    vz * c + cz * s + kz * omc,
  ];
}

export type TransformationPhaseId = 1 | 2 | 3;
export type TransformationWaveId = 1 | 2 | 3 | 4 | 5;

interface HingeSpec {
  /** Truck-space physical hinge pin coordinates [x, y, z] */
  truckPivot: [number, number, number];
  /** Mecha-space physical latch hinge pin coordinates [x, y, z] */
  mechaPivot: [number, number, number];
  /** Unit hinge rotation axis [ax, ay, az] */
  axis: [number, number, number];
  /** Peak outward opening angle in radians during Phase 1 (0.52 ~ 0.96 rad = 30° ~ 55°) */
  openAngleRad: number;
  /** Staggered Phase-1 unlock window [start, end] within [0.00, 0.24] */
  openWindow: [number, number];
  /** Staggered Phase-3 latch bite window [start, end] within [0.72, 1.00] */
  latchWindow: [number, number];
}

/**
 * Computes physical hinge pivot, axis, opening angle, and staggered Phase-1 / Phase-3 windows
 * for every exterior armor panel so doors, engine hood cowls, fenders, visors, and greaves
 * swing open on authentic edge hinges first (exposing dark gunmetal inner skeleton) and
 * slam shut last with damped spring micro-vibration!
 */
function resolveExteriorArmorHinge(spec: PartKinematicsSpec): HingeSpec {
  const [tx, ty, tz] = spec.truckPos;
  const [mx, my, mz] = spec.mechaPos;
  const side = tx < -0.02 ? -1 : tx > 0.02 ? 1 : mx < -0.02 ? -1 : 1;
  const name = spec.name;
  // Deterministic micro-stagger per sub-panel so plates ripple sequentially rather than as one block
  const ripple = ((spec.id * 37) % 11) * 0.0035;

  // 1. Cab Doors & West-Coast Mirrors: Front vertical A-pillar hinge (classic Peterbilt door swing!)
  if (name.startsWith('FlameCabDoorWingFeather_') || name.startsWith('WestCoastMirror')) {
    return {
      truckPivot: [side * 0.96, ty, 0.66],
      mechaPivot: [mx - side * 0.22, my, mz + 0.08],
      axis: [0, -side, 0],
      openAngleRad: 0.86, // ~49 deg outward cab door swing!
      openWindow: [0.008 + ripple, 0.145 + ripple],
      latchWindow: [0.75 + ripple, 0.91 + ripple],
    };
  }

  // 2. Long-Nose Engine Hood Cowls & Bumper Wings: Lower-outer longitudinal hood hinge
  if (
    name.startsWith('FlameLongNoseHoodPlate_') ||
    name.startsWith('BumperWingTasset_') ||
    name.startsWith('FrontBumper')
  ) {
    return {
      truckPivot: [side * 0.88, Math.max(0.42, ty - 0.24), tz],
      mechaPivot: [mx - side * 0.16, my - 0.14, mz - 0.06],
      axis: [0, 0, -side],
      openAngleRad: 0.78, // ~45 deg gullwing hood cowl flip exposing V12 & dark gunmetal frame!
      openWindow: [0.022 + ripple, 0.168 + ripple],
      latchWindow: [0.77 + ripple, 0.93 + ripple],
    };
  }

  // 3. Front Wheel Fenders & Pauldrons: Upper fender-arch hinge
  if (spec.group === 'smokestack_shoulders') {
    return {
      truckPivot: [side * 0.78, ty + 0.22, tz],
      mechaPivot: [mx - side * 0.24, my + 0.14, mz],
      axis: [0, 0, -side],
      openAngleRad: 0.72, // ~41 deg outward fender flare
      openWindow: [0.035 + ripple, 0.185 + ripple],
      latchWindow: [0.76 + ripple, 0.93 + ripple],
    };
  }

  // 4. Dual Chest Windshields, Sun-Visor & Roof Fairings: Upper roof-header transverse hinge
  if (spec.group === 'windshield_matrix') {
    return {
      truckPivot: [tx * 0.72, ty + 0.26, tz - 0.14],
      mechaPivot: [mx * 0.65, my + 0.18, mz - 0.14],
      axis: [-1, 0, side * 0.28],
      openAngleRad: 0.64, // ~37 deg forward/outward canopyvisor tilt exposing Matrix chamber!
      openWindow: [0.042 + ripple, 0.195 + ripple],
      latchWindow: [0.80 + ripple, 0.96 + ripple],
    };
  }

  // 5. Thigh, Knee & Split Calf Armor Shells: Posterior tibia/femur hinge
  if (spec.group === 'chassis_legs_wings') {
    return {
      truckPivot: [side * 0.52, Math.max(0.38, ty + 0.16), tz],
      mechaPivot: [mx - side * 0.16, my, mz - 0.14],
      axis: [0, side * 0.35, -side * 0.93],
      openAngleRad: 0.68, // ~39 deg armor shell splay exposing thigh pistons & planetary gears
      openWindow: [0.052 + ripple, 0.205 + ripple],
      latchWindow: [0.72 + ripple, 0.89 + ripple],
    };
  }

  // 6. Pelvis Tassets, Grille Trim & Head Helmet Armor
  return {
    truckPivot: [tx * 0.75, Math.max(0.4, ty - 0.18), tz - 0.12],
    mechaPivot: [mx * 0.78, my - 0.12, mz - 0.12],
    axis: [1, 0, -side * 0.25],
    openAngleRad: 0.58,
    openWindow: [0.048 + ripple, 0.20 + ripple],
    latchWindow: [0.81 + ripple, 0.965 + ripple],
  };
}

interface WheelHubAnchor {
  prefix: string;
  side: -1 | 1;
  isFrontSteer: boolean;
  truckHub: [number, number, number];
  mechaHub: [number, number, number];
  window: [number, number];
}

const WHEEL_HUB_ANCHORS: Record<string, WheelHubAnchor> = {
  FrontSteer_L: {
    prefix: 'FrontSteer_L',
    side: -1,
    isFrontSteer: true,
    truckHub: [-1.00, 0.48, 1.92],
    mechaHub: [-0.64, 3.18, -0.18],
    window: [0.34, 0.72],
  },
  FrontSteer_R: {
    prefix: 'FrontSteer_R',
    side: 1,
    isFrontSteer: true,
    truckHub: [1.00, 0.48, 1.92],
    mechaHub: [0.64, 3.18, -0.18],
    window: [0.34, 0.72],
  },
  MidDrive_L: {
    prefix: 'MidDrive_L',
    side: -1,
    isFrontSteer: false,
    truckHub: [-1.06, 0.48, -1.36],
    mechaHub: [-0.68, 1.58, -0.12],
    window: [0.21, 0.58],
  },
  MidDrive_R: {
    prefix: 'MidDrive_R',
    side: 1,
    isFrontSteer: false,
    truckHub: [1.06, 0.48, -1.36],
    mechaHub: [0.68, 1.58, -0.12],
    window: [0.21, 0.58],
  },
  RearDrive_L: {
    prefix: 'RearDrive_L',
    side: -1,
    isFrontSteer: false,
    truckHub: [-1.06, 0.48, -2.42],
    mechaHub: [-0.72, 0.84, -0.14],
    window: [0.24, 0.62],
  },
  RearDrive_R: {
    prefix: 'RearDrive_R',
    side: 1,
    isFrontSteer: false,
    truckHub: [1.06, 0.48, -2.42],
    mechaHub: [0.72, 0.84, -0.14],
    window: [0.24, 0.62],
  },
};

/**
 * Phase-2 Dedicated Swing-Arm Suspension Wheel Retraction (`evaluateWheelSwingArmPose`):
 * All 60 sub-parts of each heavy Peterbilt wheel (outer/inner tires, Alcoa rims, brake rotor,
 * crimson caliper, 10 spokes, 20 bolts, 20 tread lugs) stay rigidly locked to their wheel hub
 * while revolving along an articulated Swing-Arm Suspension Bracket into the inner waist flanks
 * (`FrontSteer_L/R`) and inner calves (`MidDrive_L/R`, `RearDrive_L/R`) — NEVER linearly drifting!
 */
function extractWheelHubKey(name: string): string | null {
  const sepIdx = name.indexOf('_');
  if (sepIdx < 0) return null;
  const secondSep = name.indexOf('_', sepIdx + 1);
  if (secondSep <= 0) return null;
  const wheelKey = name.slice(0, secondSep);
  return wheelKey in WHEEL_HUB_ANCHORS ? wheelKey : null;
}

function evaluateWheelSwingArmPoseInPlace(
  spec: PartKinematicsSpec,
  wheelKey: string,
  p: number,
  outPos: [number, number, number],
  outRot: [number, number, number]
): {
  localT: number;
  wave: TransformationWaveId;
} {
  const anchor = WHEEL_HUB_ANCHORS[wheelKey] || WHEEL_HUB_ANCHORS.FrontSteer_L;

  const [wStart, wEnd] = anchor.window;
  const rawU = clamp01((p - wStart) / (wEnd - wStart));
  const k = heavySpineFoldCurve(rawU);
  const side = anchor.side;

  // Hierarchical carrier lift for front steer wheels riding the rising cab chassis during [0.18, 0.38]
  const cabCarrier = anchor.isFrontSteer
    ? heavySpineFoldCurve(clamp01((p - 0.18) / 0.28)) * (1 - k)
    : 0;
  const startHubX = anchor.truckHub[0];
  const startHubY = anchor.truckHub[1] + cabCarrier * 1.65;
  const startHubZ = anchor.truckHub[2] - cabCarrier * 0.72;

  const [endHubX, endHubY, endHubZ] = anchor.mechaHub;

  // C^2 bell window sin^2(pi * k) ensures zero velocity jump at k=0 and k=1
  const swingSin = Math.sin(Math.PI * k);
  const swingBell = swingSin * swingSin;
  const swingArmArcX = side * (anchor.isFrontSteer ? 0.34 : 0.28) * swingBell;
  const swingArmArcY = (anchor.isFrontSteer ? 0.38 : 0.26) * swingBell;
  const swingArmArcZ = (anchor.isFrontSteer ? 0.32 : -0.28) * swingBell;

  const lockSnap = rawU > 0.78 ? (armorLatchSpringCurve(rawU) - k) * 0.35 : 0;

  const hubX = startHubX + (endHubX - startHubX) * (k + lockSnap) + swingArmArcX;
  const hubY = Math.max(
    0.48,
    startHubY + (endHubY - startHubY) * (k + lockSnap) + swingArmArcY
  );
  const hubZ = startHubZ + (endHubZ - startHubZ) * (k + lockSnap) + swingArmArcZ;

  const offTX = spec.truckPos[0] - anchor.truckHub[0];
  const offTY = spec.truckPos[1] - anchor.truckHub[1];
  const offTZ = spec.truckPos[2] - anchor.truckHub[2];

  const offMX = spec.mechaPos[0] - anchor.mechaHub[0];
  const offMY = spec.mechaPos[1] - anchor.mechaHub[1];
  const offMZ = spec.mechaPos[2] - anchor.mechaHub[2];

  const knuckleFlipAngle = swingBell * side * (anchor.isFrontSteer ? 0.72 : -0.58);
  const baseOffX = offTX + (offMX - offTX) * k;
  const baseOffY = offTY + (offMY - offTY) * k;
  const baseOffZ = offTZ + (offMZ - offTZ) * k;
  const [rotOffX, rotOffY, rotOffZ] = rotateVec3AroundAxis(
    baseOffX,
    baseOffY,
    baseOffZ,
    0,
    1,
    0.35 * side,
    knuckleFlipAngle
  );

  outPos[0] = hubX + rotOffX;
  outPos[1] = Math.max(0.0, hubY + rotOffY);
  outPos[2] = hubZ + rotOffZ;

  outRot[0] = spec.truckRot[0] + (spec.mechaRot[0] - spec.truckRot[0]) * k + swingBell * 0.42;
  outRot[1] = spec.truckRot[1] + (spec.mechaRot[1] - spec.truckRot[1]) * k + knuckleFlipAngle;
  outRot[2] = spec.truckRot[2] + (spec.mechaRot[2] - spec.truckRot[2]) * k;

  IN_PLACE_POSE_RESULT.localT = rawU;
  IN_PLACE_POSE_RESULT.wave = anchor.isFrontSteer ? 3 : 2;
  return IN_PLACE_POSE_RESULT;
}
const IN_PLACE_POSE_RESULT: { localT: number; wave: TransformationWaveId } = {
  localT: 0,
  wave: 1,
};
/**
 * Classifies every non-wheel part's primary skeletal timing window in Phase 2 / Phase 3:
 * - Spine & Lower Legs (`leg_l/r`, `shin_l/r`, spinal/waist gears): `[0.18, 0.48]`
 * - Upper Cab Skeleton -> Shoulders & Arms (`arm_l/r`, `forearm_l/r`, dorsal wings): `[0.38, 0.70]`
 * - Thoracic Grille & Matrix Core (`torso`): `[0.46, 0.74]`
 * - Commander Head & Battlemask (`head`): `[0.68, 0.96]`
 */
const isSpiderTransport=(name:string)=>/^Spider(?:Abdomen|DorsalSpear|Chelicera|Queen|Prosoma|EightEye|ReverseJoint|VenomStiletto|Spinneret|GrappleHook)/.test(name);
const isSkyDragonTransport=(name:string)=>/^Dragon(?:LivingCoilSeg|Shoulder|GoldenCloudPauldron|ThunderHalberd|RightThunderHalberdCore|Whisker|WarGod|ClawGoldenArmor|CelestialFloatGreave|ThunderPearl)/.test(name);
const isGrimlockTransport=(name:string)=>/^(Rex(?:Skull|UpperSkull|LowerJaw|TailPincer|LeftShield|SplitDorsal|TyrantGilded|TinyForeclaw|SplayedRib|Digitigrade|ReverseJoint)|Grimlock)/.test(name);
const isDevastatorTransport=(name:string)=>/^Dev(?:astator|BucketClaw|RipperClaw|ExcavatorArm|Crane|AmberBeacon|MixerDrum)/.test(name)||
  name.startsWith('ConstructiconCabGlass_')||name.startsWith('LongHaulPelvisGirdle_');
const isSuperionWingLink=(name:string)=>name.startsWith('SuperionSweepWing_')||name.startsWith('SuperionDorsalSubWing_');

export function classifyPartWave(spec: PartKinematicsSpec): {
  wave: TransformationWaveId;
  window: [number, number];
} {
  const bind = spec.limbBinding;
  const name = spec.name;
  const stagger = ((spec.id * 19) % 9) * 0.004;
  if(isSpiderTransport(name)||isGrimlockTransport(name)||isDevastatorTransport(name))return {wave:3,window:[.13,.91]};
  if(isSuperionWingLink(name))return {wave:3,window:[.38,.72]};

  const wheelHubKey = extractWheelHubKey(name);
  if (wheelHubKey !== null) {
    const isFront = WHEEL_HUB_ANCHORS[wheelHubKey].isFrontSteer;
    return {
      wave: isFront ? 3 : 2,
      window: isFront ? [0.34, 0.72] : [0.21, 0.60],
    };
  }

  if (spec.group === 'six_wheels') {
    const [ws, we] = spec.window;
    return {
      wave: 3,
      window: [Math.max(0.18, ws * 0.85) + stagger, Math.min(0.92, we) + stagger * 0.5],
    };
  }

  // Lower chassis I-beams, femur/tibia frames, pelvis & 180° waist turntable
  if (
    bind === 'leg_l' ||
    bind === 'leg_r' ||
    bind === 'shin_l' ||
    bind === 'shin_r' ||
    name.startsWith('SpinalVertebraGear') ||
    name.startsWith('WaistHydraulicManifold') ||
    name.startsWith('PelvisInnerHull')
  ) {
    const childDelay = bind === 'shin_l' || bind === 'shin_r' ? 0.025 : 0.0;
    return { wave: 2, window: [0.18 + childDelay + stagger, 0.47 + childDelay + stagger] };
  }

  // 80-part Commander Head & Battlemask assembly
  if (spec.group === 'commander_head_weapons' && bind === 'head') {
    return { wave: 5, window: [0.70 + stagger, 0.94 + stagger * 0.5] };
  }

  // Hierarchical Arm Chain: Shoulder/Upper-Arm unfolds first -> Forearm/Hand/Weapons follow!
  if (spec.group === 'smokestack_shoulders') {
    const isForearm = bind === 'forearm_l' || bind === 'forearm_r';
    return {
      wave: 3,
      window: isForearm
        ? [0.44 + stagger, 0.71 + stagger]
        : [0.38 + stagger, 0.65 + stagger],
    };
  }

  if (spec.group === 'commander_head_weapons') {
    return { wave: 3, window: [0.46 + stagger, 0.73 + stagger] };
  }

  if (spec.group === 'chassis_legs_wings') {
    // Dorsal cab-door wings & jetpack thrusters
    return { wave: 3, window: [0.41 + stagger, 0.69 + stagger] };
  }

  if (
    spec.group === 'grille_abdomen' &&
    (name.startsWith('FlameLongNoseHoodPlate') ||
      name.startsWith('VortexAirCleanerAssembly') ||
      name.startsWith('GrilleAndHoodBevelBolt') ||
      name.startsWith('DieselV12CylinderHeadPart') ||
      name.startsWith('Projector') ||
      name.startsWith('FrontBumper') ||
      name.startsWith('BumperWingTasset') ||
      name.startsWith('FrontTowHook') ||
      name.startsWith('CentralPelvisCodpiece') ||
      name.startsWith('GoldenPelvicPod') ||
      name.startsWith('ArticulatedPelvisTassetPlate'))
  ) {
    return { wave: 3, window: [0.40 + stagger, 0.68 + stagger] };
  }

  if (spec.group === 'grille_abdomen') {
    return { wave: 4, window: [0.48 + stagger, 0.74 + stagger] };
  }

  return { wave: 4, window: [0.50 + stagger, 0.76 + stagger] };
}

function quinticSmooth01(edge0: number, edge1: number, x: number): number {
  const denom = Math.max(1e-6, edge1 - edge0);
  const u = clamp01((x - edge0) / denom);
  return u * u * u * (u * (u * 6 - 15) + 10);
}

/**
 * Zero-GC In-Place Lie-Group SE(3) Staggered Linkage Evaluator (`evaluateConservedPartPoseInPlace`):
 * Guarantees strict C^2 continuity at p = 0.000 (exact Vehicle/Beast pose, zero velocity jump)
 * and p = 1.000 (exact Heroic Mecha Contrapposto pose, zero velocity jump).
 */
export function evaluateConservedPartPoseInPlace(
  spec: PartKinematicsSpec,
  globalProgress: number,
  outPos: [number, number, number],
  outRot: [number, number, number]
): {
  localT: number;
  wave: TransformationWaveId;
} {
  const p = clamp01(globalProgress);
  if (p <= 0.00001) {
    outPos[0] = spec.truckPos[0];
    outPos[1] = spec.truckPos[1];
    outPos[2] = spec.truckPos[2];
    outRot[0] = spec.truckRot[0];
    outRot[1] = spec.truckRot[1];
    outRot[2] = spec.truckRot[2];
    IN_PLACE_POSE_RESULT.localT = 0;
    IN_PLACE_POSE_RESULT.wave = classifyPartWave(spec).wave;
    return IN_PLACE_POSE_RESULT;
  }
  if (p >= 0.99999) {
    outPos[0] = spec.mechaPos[0];
    outPos[1] = spec.mechaPos[1];
    outPos[2] = spec.mechaPos[2];
    outRot[0] = spec.mechaRot[0];
    outRot[1] = spec.mechaRot[1];
    outRot[2] = spec.mechaRot[2];
    IN_PLACE_POSE_RESULT.localT = 1;
    IN_PLACE_POSE_RESULT.wave = classifyPartWave(spec).wave;
    return IN_PLACE_POSE_RESULT;
  }

  if(isSpiderTransport(spec.name)){
    IN_PLACE_POSE_RESULT.localT=sampleSpiderTransform(spec,p,outPos,outRot);
    IN_PLACE_POSE_RESULT.wave=3;return IN_PLACE_POSE_RESULT;
  }

  if(isSkyDragonTransport(spec.name)||isGrimlockTransport(spec.name)||isDevastatorTransport(spec.name)){
    // The grouped chassis, girdle, arms and tools are mechanically carried by
    // one fold. No unrelated per-band waist-twist/pop-out transport.
    const t=quinticSmooth01(0,1,p);
    for(const k of [0,1,2] as const)outPos[k]=spec.truckPos[k]+(spec.mechaPos[k]-spec.truckPos[k])*t;
    if(isGrimlockTransport(spec.name)&&/^RexUpperSkullCannon_(3[6-9]|4[0-7])$/.test(spec.name)){
      // True internal hinge row follows its adjacent jaw carrier through the
      // middle lift, instead of leaving the linkage suspended for three frames.
      const seat=quinticSmooth01(.36,.51,p)*(1-quinticSmooth01(.56,.72,p));
      outPos[1]-=.112*seat;outPos[2]-=.028*seat;
    }
    slerpEulerOrientationInPlace(...spec.truckRot,...spec.mechaRot,t,outRot);
    IN_PLACE_POSE_RESULT.localT=t;IN_PLACE_POSE_RESULT.wave=3;
    return IN_PLACE_POSE_RESULT;
  }
  const wheelHubKey = extractWheelHubKey(spec.name);
  if (wheelHubKey !== null) {
    return evaluateWheelSwingArmPoseInPlace(spec, wheelHubKey, p, outPos, outRot);
  }

  const {
    wave,
    window: [wStart, wEnd],
  } = classifyPartWave(spec);
  // Continuous non-stalling blend prevents sub-assemblies from freezing dead before their wave window,
  // while preserving Phase-1 (p <= 0.18) exterior-shell hinge reveal over the locked inner skeleton.
  const rawU = !spec.isExteriorArmor
    ? p <= 0.18
      ? 0
      : computeContinuousWaveBlendU(
          clamp01((p - 0.18) / 0.82),
          clamp01((wStart - 0.18) / 0.82),
          clamp01((wEnd - 0.18) / 0.82)
        )
    : computeContinuousWaveBlendU(p, wStart, wEnd);
  const skelK = heavySpineFoldCurve(rawU);

  let startX = spec.truckPos[0];
  let startY = spec.truckPos[1];
  let startZ = spec.truckPos[2];
  let startRotX = spec.truckRot[0];
  let startRotY = spec.truckRot[1];
  let startRotZ = spec.truckRot[2];

  let targetX = spec.mechaPos[0];
  let targetY = spec.mechaPos[1];
  let targetZ = spec.mechaPos[2];
  let targetRotX = spec.mechaRot[0];
  let targetRotY = spec.mechaRot[1];
  let targetRotZ = spec.mechaRot[2];

  // These are one linked hinged stack. Independent pop-outs for cabinet groups
  // physically detach the whole auxiliary panels around p=.30.
  if (spec.isExteriorArmor&&!isSuperionWingLink(spec.name)) {
    const hinge = resolveExteriorArmorHinge(spec);
    const openProgress = quinticSmooth01(hinge.openWindow[0], hinge.openWindow[1], p);
    const latchRawU = clamp01(
      (p - hinge.latchWindow[0]) / Math.max(0.06, hinge.latchWindow[1] - hinge.latchWindow[0])
    );
    const latchSpring = armorLatchSpringCurve(latchRawU);
    const hingeOpenFactor = openProgress * (1.0 - latchSpring);
    const theta = hinge.openAngleRad * hingeOpenFactor;

    const [pivTX, pivTY, pivTZ] = hinge.truckPivot;
    const [dtx, dty, dtz] = rotateVec3AroundAxis(
      spec.truckPos[0] - pivTX,
      spec.truckPos[1] - pivTY,
      spec.truckPos[2] - pivTZ,
      hinge.axis[0],
      hinge.axis[1],
      hinge.axis[2],
      theta
    );
    // Local-normal outward pop-out clearance (0.08m ~ 0.16m) governed by C^2 quintic envelope
    const outX = Math.sign(spec.truckPos[0]) * 0.085 * openProgress * (1 - skelK);
    const outY = 0.045 * openProgress * (1 - skelK);
    startX = pivTX + dtx + outX;
    startY = Math.max(0.02, pivTY + dty + outY);
    startZ = pivTZ + dtz;

    startRotX += hinge.axis[0] * theta;
    startRotY += hinge.axis[1] * theta;
    startRotZ += hinge.axis[2] * theta;

    let radX = spec.mechaPos[0];
    let radY = (spec.mechaPos[1] - 3.6) * 0.25;
    let radZ = spec.mechaPos[2];
    const radLen = Math.hypot(radX, radY, radZ);
    if (radLen > 1e-4) {
      radX /= radLen;
      radY /= radLen;
      radZ /= radLen;
    } else {
      radZ = 1;
    }

    const [pivMX, pivMY, pivMZ] = hinge.mechaPivot;
    const relMX = spec.mechaPos[0] - pivMX;
    const relMY = spec.mechaPos[1] - pivMY;
    const relMZ = spec.mechaPos[2] - pivMZ;
    const crossX = hinge.axis[1] * relMZ - hinge.axis[2] * relMY;
    const crossY = hinge.axis[2] * relMX - hinge.axis[0] * relMZ;
    const crossZ = hinge.axis[0] * relMY - hinge.axis[1] * relMX;
    const outwardSign = crossX * radX + crossY * radY + crossZ * radZ >= 0 ? 1 : -1;
    const mechaTheta = theta * 0.72 * outwardSign;
    const [dmx, dmy, dmz] = rotateVec3AroundAxis(
      relMX,
      relMY,
      relMZ,
      hinge.axis[0],
      hinge.axis[1],
      hinge.axis[2],
      mechaTheta
    );
    const clampGap = 0.18 * hingeOpenFactor;
    targetX = pivMX + dmx + radX * clampGap;
    targetY = Math.max(0.02, pivMY + dmy + radY * clampGap);
    targetZ = pivMZ + dmz + radZ * clampGap;

    targetRotX += hinge.axis[0] * mechaTheta;
    targetRotY += hinge.axis[1] * mechaTheta;
    targetRotZ += hinge.axis[2] * mechaTheta;
  }

  // C^2 Bell Window sin^2(pi * rawU) ensures W(0)=W(1)=0 and dW/dt=0
  const bell = Math.sin(Math.PI * clamp01(rawU));
  const bellTight = bell * bell;
  let arcX = clamp(spec.hingeArc[0], -0.38, 0.38) * bellTight;
  const arcY = clamp(spec.hingeArc[1], -0.38, 0.38) * bellTight;
  let arcZ = clamp(spec.hingeArc[2], -0.38, 0.38) * bellTight;

  if (wave === 4 && spec.group === 'windshield_matrix') {
    const sideSign = Math.sign(spec.mechaPos[0] || spec.truckPos[0]);
    arcX += sideSign * 0.14 * bellTight;
    arcZ += 0.20 * bellTight;
  } else if (wave === 4 && spec.group === 'grille_abdomen') {
    arcZ -= 0.16 * bellTight;
  }

  let px: number;
  let py: number;
  let pz: number;
  // Shortest-arc Quaternion Slerp eliminates Euler gimbal-lock whips and 360° flip twitching
  slerpEulerOrientationInPlace(
    startRotX,
    startRotY,
    startRotZ,
    targetRotX,
    targetRotY,
    targetRotZ,
    skelK,
    outRot
  );
  let rx = outRot[0];
  let ry = outRot[1];
  let rz = outRot[2];

  if (wave === 2) {
    const standK = heavySpineFoldCurve(clamp01(rawU / 0.68));
    const twistProgress = quinticSmooth01(0.30, 0.98, rawU);
    const preTwistTheta = Math.PI * (1 - twistProgress);

    const cosT = Math.cos(preTwistTheta);
    const sinT = Math.sin(preTwistTheta);
    const twistedTargetX = targetX * cosT + targetZ * sinT;
    const twistedTargetZ = -targetX * sinT + targetZ * cosT;

    const foldSin = Math.sin(Math.PI * standK);
    const foldArcZ = 0.22 * foldSin * foldSin;

    px = startX + (twistedTargetX - startX) * standK + arcX;
    py = Math.max(0.0, startY + (targetY - startY) * standK + arcY);
    pz = startZ + (twistedTargetZ - startZ) * standK + arcZ + foldArcZ;

    slerpEulerOrientationInPlace(
      startRotX,
      startRotY,
      startRotZ,
      targetRotX,
      targetRotY,
      targetRotZ,
      standK,
      outRot
    );
    rx = outRot[0];
    ry = outRot[1] + preTwistTheta * quinticSmooth01(0.0, 0.34, rawU);
    rz = outRot[2];
  } else {
    const spineCarrier = heavySpineFoldCurve(clamp01((p - 0.18) / 0.28)) * clamp01(1 - skelK);
    const bendSin = Math.sin(Math.PI * clamp01((p - 0.18) / 0.34));
    const spineBendPitch = bendSin * bendSin * 0.38 * clamp01(1 - skelK);

    const spinePivotY = 0.88;
    const spinePivotZ = -0.32;
    const [bentOffX, bentOffY, bentOffZ] = rotateVec3AroundAxis(
      startX,
      startY - spinePivotY,
      startZ - spinePivotZ,
      1,
      0,
      0,
      spineBendPitch
    );

    const carriedStartX = bentOffX;
    const carriedStartY = spinePivotY + bentOffY + 2.18 * spineCarrier;
    const carriedStartZ = spinePivotZ + bentOffZ - 0.62 * spineCarrier;

    px = carriedStartX + (targetX - carriedStartX) * skelK + arcX;
    py = Math.max(0.0, carriedStartY + (targetY - carriedStartY) * skelK + arcY);
    pz = carriedStartZ + (targetZ - carriedStartZ) * skelK + arcZ;
    rx += spineBendPitch;

    if (wave === 5) {
      const isSideBattlemask =
        spec.name.startsWith('BattlemaskCheekAndMouthVent_') ||
        spec.name.startsWith('CheekboneTitaniumPlate_');
      if (isSideBattlemask) {
        const sideSign = spec.name.includes('_L_') ? -1 : 1;
        const maskCloseU = clamp01((p - 0.90) / 0.098);
        const maskSpring = armorLatchSpringCurve(maskCloseU);
        const maskOpenEnv = quinticSmooth01(0.74, 0.88, p) * (1 - maskSpring);
        px += sideSign * 0.14 * maskOpenEnv;
      } else if (spec.name === 'BattlemaskCenterShield') {
        const shieldCloseU = clamp01((p - 0.91) / 0.088);
        const shieldSpring = armorLatchSpringCurve(shieldCloseU);
        const shieldOpenEnv = quinticSmooth01(0.74, 0.89, p) * (1 - shieldSpring);
        pz -= 0.05 * shieldOpenEnv;
      } else if (spec.name.startsWith('BeeHoneycombVisor_')) {
        const visorDropU = clamp01((p - 0.88) / 0.11);
        const visorSpring = armorLatchSpringCurve(visorDropU);
        const visorLiftEnv = quinticSmooth01(0.72, 0.86, p) * (1 - visorSpring);
        py += 0.15 * visorLiftEnv;
        pz += 0.04 * visorLiftEnv;
      }
    }
  }

  outPos[0] = px;
  outPos[1] = py;
  outPos[2] = pz;
  outRot[0] = rx;
  outRot[1] = ry;
  outRot[2] = rz;

  IN_PLACE_POSE_RESULT.localT = rawU;
  IN_PLACE_POSE_RESULT.wave = wave;
  return IN_PLACE_POSE_RESULT;
}

export function evaluateConservedPartPose(
  spec: PartKinematicsSpec,
  globalProgress: number
): {
  pos: [number, number, number];
  rot: [number, number, number];
  localT: number;
  wave: TransformationWaveId;
} {
  const pos: [number, number, number] = [0, 0, 0];
  const rot: [number, number, number] = [0, 0, 0];
  const meta = evaluateConservedPartPoseInPlace(spec, globalProgress, pos, rot);
  return { pos, rot, localT: meta.localT, wave: meta.wave };
}

/**
 * Evaluates a conserved mechanical part pose coupled with live Cannon.js (`cannon-es`)
 * articulated rigid-body constraints (`ConeTwistConstraint` shoulders/hips/neck/tail,
 * `HingeConstraint` elbows/knees/dorsal wings, and `LockConstraint` Phase-3 detents)
 * so unlocked limbs exhibit realistic gravitational tension, swing inertia, and joint-locking recoil.
 */
export function evaluateCannonConstrainedPartPoseInPlace(
  spec: PartKinematicsSpec,
  globalProgress: number,
  cannonState: CannonArticulatedFrameState,
  outPos: [number, number, number],
  outRot: [number, number, number]
): { localT: number; wave: TransformationWaveId } {
  const meta = evaluateConservedPartPoseInPlace(spec, globalProgress, outPos, outRot);
  if (cannonState.physicsBlend > 0.0005) {
    applyCannonConstraintStateToPartInPlace(
      spec.name,
      spec.limbBinding,
      cannonState,
      outPos,
      outRot
    );
  }
  return meta;
}

export function evaluateCannonConstrainedPartPose(
  spec: PartKinematicsSpec,
  globalProgress: number,
  cannonState: CannonArticulatedFrameState
): {
  pos: [number, number, number];
  rot: [number, number, number];
  localT: number;
  wave: TransformationWaveId;
} {
  const pos: [number, number, number] = [0, 0, 0];
  const rot: [number, number, number] = [0, 0, 0];
  const meta = evaluateCannonConstrainedPartPoseInPlace(
    spec,
    globalProgress,
    cannonState,
    pos,
    rot
  );
  return { pos, rot, localT: meta.localT, wave: meta.wave };
}

export interface JumpFlipKinematicsState {
  /** Geometric center Y of the rig in local coordinates */
  pivotY: number;
  /** Geometric center Z of the rig in local coordinates */
  pivotZ: number;
  /** World-space Y position of the geometric pivot center (reaches >= 5.5m lift above ground!) */
  worldPivotY: number;
  /** Vertical lift added above standing ground level (reaches >= +5.85m at apex!) */
  liftY: number;
  /** Forward somersault pitch angle in radians [0 .. 2*PI] around the geometric center */
  pitchRad: number;
  /** Guaranteed minimum world Y of any truck bumper / tire / boot corner (>= 0.0) */
  minWorldY: number;
}

/**
 * Computes aerial forward-flip trajectory around the rig's true geometric center
 * with parabolic apex >= +5.85m (> +5.5m requirement) and hard road-clearance guard
 * ensuring minWorldY >= 0.0 across 100% of the flip (zero truck nose/wheel underground clipping).
 */
export function computeJumpFlipKinematics(
  u01: number,
  progress01: number
): JumpFlipKinematicsState {
  const u = clamp01(u01);
  const p = clamp01(progress01);

  const maxLocalY = 3.25 + p * (6.25 - 3.25);
  const minLocalZ = -3.05 + p * (-0.95 - -3.05);
  const maxLocalZ = 2.92 + p * (1.85 - 2.92);

  const pivotY = 1.52 + p * (3.12 - 1.52);
  const pivotZ = 0.5 * (minLocalZ + maxLocalZ);

  const parabola = Math.sin(Math.PI * u);
  let liftY = 5.88 * Math.pow(parabola, 0.86);

  const tuckU = smoothstep(0.08, 0.92, u);
  const pitchRad = tuckU * Math.PI * 2;

  const cosP = Math.cos(pitchRad);
  const sinP = Math.sin(pitchRad);

  const testY = [0.0, maxLocalY];
  const testZ = [minLocalZ, maxLocalZ];
  let minWorldY = Infinity;
  for (const ly of testY) {
    for (const lz of testZ) {
      const dy = ly - pivotY;
      const dz = lz - pivotZ;
      const wy = pivotY + liftY + dy * cosP - dz * sinP;
      if (wy < minWorldY) minWorldY = wy;
    }
  }

  const floorGuard = u > 0.001 && u < 0.999 ? 0.04 : 0.0;
  if (minWorldY < floorGuard) {
    const boost = floorGuard - minWorldY;
    liftY += boost;
    minWorldY += boost;
  }

  return {
    pivotY,
    pivotZ,
    worldPivotY: pivotY + liftY,
    liftY,
    pitchRad,
    minWorldY,
  };
}

export type DynamicActionTrigger =
  | 'transform'
  | 'drive'
  | 'jump_flip'
  | 'sword_slash'
  | 'cannon_fire'
  | 'ground_slam'
  | 'jetpack_barrage'
  | 'matrix_overload'
  | 'cinema_showcase'
  | 'scrub';

export interface XRayTrackerState {
  xrayGroup: SignatureGroupId | null;
}

export function reduceXRayOnDynamicAction(
  current: XRayTrackerState,
  action: DynamicActionTrigger
): XRayTrackerState {
  if (action !== 'scrub') {
    return { xrayGroup: null };
  }
  return current;
}

export type ForgeCameraPresetId =
  | 'hero_low'
  | 'highway_chase'
  | 'bullet_time_orbit'
  | 'battlemask_closeup'
  | 'matrix_closeup'
  | 'over_shoulder_combat'
  | 'rear_wings';

export interface EvaluatedCameraShot {
  pos: [number, number, number];
  target: [number, number, number];
  fov: number;
  rollRad: number;
}

/**
 * Evaluates ILM Bayverse Cinema Camera Framing across 7 iconic presets,
 * guaranteeing strict road-clearance safety (pos[1] >= 0.34m) and heroic low-angle perspective.
 */
export function evaluateForgeCameraShot(
  preset: ForgeCameraPresetId,
  progress01: number,
  elapsedSec: number,
  actorLaneX = 0,
  actorZ = 0,
  liftY = 0
): EvaluatedCameraShot {
  const p = clamp01(progress01);

  switch (preset) {
    case 'highway_chase': {
      // Asphalt-skimming wheel-arch & front-bumper pursuit lens (50° wide dynamic FOV + subtle speed roll)
      const sway = Math.sin(elapsedSec * 2.2) * 0.32;
      const posX = actorLaneX + 3.35 + p * 0.55 + sway;
      const posY = Math.max(0.38, 0.58 + p * 0.46 + liftY * 0.35 + Math.sin(elapsedSec * 19.0) * 0.012);
      const posZ = actorZ + 6.95 + p * 3.65 + liftY * 0.4;
      const tgtY = 1.05 + p * 1.55 + liftY * 0.72;
      const tgtZ = actorZ + 0.55 * (1 - p);
      return {
        pos: [posX, posY, posZ],
        target: [actorLaneX, tgtY, tgtZ],
        fov: 50 - p * 4,
        rollRad: -0.045 * (1 - p * 0.5) + Math.sin(elapsedSec * 1.8) * 0.018,
      };
    }

    case 'bullet_time_orbit': {
      // Matrix / TF1 360° Orbital Dolly sweeping from 0.78m low angle up to 2.85m chest height
      const orbitAng = elapsedSec * 0.68 + 0.45;
      const radius = 6.65 + p * 3.55 + liftY * 0.35;
      const elevWave = 0.5 + 0.5 * Math.sin(elapsedSec * 0.52);
      const posX = actorLaneX + Math.sin(orbitAng) * radius;
      const posY = Math.max(0.38, 0.78 + elevWave * (1.25 + p * 1.35) + liftY * 0.48);
      const posZ = actorZ + Math.cos(orbitAng) * radius;
      const tgtY = 1.24 + p * 1.88 + liftY * 0.78;
      return {
        pos: [posX, posY, posZ],
        target: [actorLaneX, tgtY, actorZ],
        fov: 40,
        rollRad: Math.sin(orbitAng) * 0.03,
      };
    }

    case 'battlemask_closeup': {
      // 32° Portrait Telephoto framing Commander Head, Snapping Battlemask & Glowing Cyan Optics
      const microDrift = Math.sin(elapsedSec * 1.1) * 0.16;
      const posX = actorLaneX + 0.62 + microDrift;
      const posY = Math.max(0.45, 1.88 + p * 3.74 + liftY * 0.85);
      const posZ = actorZ + 2.85 + p * 0.45;
      const tgtY = 1.72 + p * 3.84 + liftY * 0.85;
      return {
        pos: [posX, posY, posZ],
        target: [actorLaneX, tgtY, actorZ + 0.18],
        fov: 32,
        rollRad: -0.015,
      };
    }

    case 'matrix_closeup': {
      // Macro framing on Dual Chest Windshields & Counter-Rotating Matrix of Leadership
      const posX = actorLaneX + 0.52 + Math.sin(elapsedSec * 0.9) * 0.12;
      const posY = Math.max(0.42, 1.82 + p * 2.68 + liftY * 0.78);
      const posZ = actorZ + 2.85 + p * 1.25;
      const tgtY = 1.75 + p * 2.84 + liftY * 0.78;
      return {
        pos: [posX, posY, posZ],
        target: [actorLaneX, tgtY, actorZ + 0.25],
        fov: 37,
        rollRad: 0,
      };
    }

    case 'over_shoulder_combat': {
      // Dynamic 3/4 Tactical Combat Framing keeping full head, Energon War-Blade, Ion Cannon & downrange impact inside viewport
      const posX = actorLaneX + 2.95 + Math.sin(elapsedSec * 1.3) * 0.1;
      const posY = Math.max(0.48, 1.55 + p * 1.32 + liftY * 0.60);
      const posZ = actorZ + 6.15 + p * 5.35;
      const tgtX = actorLaneX - 0.16 * p;
      const tgtY = 1.30 + p * 1.82 + liftY * 0.75;
      const tgtZ = actorZ + 0.45 * (1 - p) + 0.65 * p;
      return {
        pos: [posX, posY, posZ],
        target: [tgtX, tgtY, tgtZ],
        fov: 44,
        rollRad: 0.022,
      };
    }

    case 'rear_wings': {
      // Rear Low-Angle Dorsal Jetpack Thrusters & Gullwing Cab-Door Feathers
      const posX = actorLaneX - 3.65;
      const posY = Math.max(0.42, 1.38 + p * 1.28 + liftY * 0.45);
      const posZ = actorZ - 6.45 - p * 4.25;
      const tgtY = 1.35 + p * 1.85 + liftY * 0.72;
      return {
        pos: [posX, posY, posZ],
        target: [actorLaneX, tgtY, actorZ - 0.15],
        fov: 43,
        rollRad: 0.02,
      };
    }

    case 'hero_low':
    default: {
      // Signature Michael Bay Heroic Low-Angle Framing — calibrated so 100% of the 6.1m Mecha (boots to helmet crest & smokestacks)
      // sits cleanly inside the central unobstructed viewport between Top HUD and Bottom HUD!
      const posX = actorLaneX + 3.45 + p * 0.42;
      const posY = Math.max(0.36, 1.16 + p * 1.08 + liftY * 0.38);
      const posZ = actorZ + 6.45 + p * 3.75 + liftY * 0.52;
      const tgtY = 1.18 + p * 1.88 + liftY * 0.78;
      const tgtZ = actorZ + 0.15 * (1 - p);
      return {
        pos: [posX, posY, posZ],
        target: [actorLaneX, tgtY, tgtZ],
        fov: 42 + p * 2,
        rollRad: 0,
      };
    }
  }
}

export const HEAVY_MELEE_COMBO_DURATION_SEC = 1.62;
export const HEAVY_CANNON_BLAST_DURATION_SEC = 1.08;

export interface HeavyMeleeComboState {
  active: boolean;
  comboStep: 0 | 1 | 2 | 3;
  /** Full-body step-in dash along +Z (peaks >= +1.35m for visceral AAA weight!) */
  forwardLungeZ: number;
  /** Aerial hop height during Hit-3 spinning overhead ground-splitter (>= 0) */
  hopLiftY: number;
  /** Knee/pelvis coil & landing compression [0 .. 1] */
  crouchDepth: number;
  /** Full-body waist & chest whip torque in radians (~ ±0.75 rad) */
  torsoYawRad: number;
  /** Torso forward/backward lean in radians */
  torsoPitchRad: number;
  /** Right sword-arm pitch override delta */
  rightArmPitchRad: number;
  /** Right sword-arm yaw sweep delta */
  rightArmYawRad: number;
  /** Right sword-arm roll plane angle */
  rightArmRollRad: number;
  /** Left cannon-arm counter-torque swing */
  leftArmCounterRad: number;
  /** Front-to-back combat leg bracing split in meters */
  strideSplitZ: number;
  /** Sim-level Hitstop freeze window on heavy impact frames */
  inHitstop: boolean;
  /** Emits 3D molten plasma cleave wave ID (1, 2, or 3) on active swing peak */
  spawnSlashWaveId: 0 | 1 | 2 | 3;
  /** Fires ground shockwave & molten fissure on Hit-3 finisher slam */
  triggerFinisherShockwave: boolean;
  /** Dynamic cinema lens FOV punch in degrees */
  fovKickDeg: number;
}

/**
 * AAA Action-Game 3-Hit Heavy Melee Combo (`computeHeavyMeleeComboKinematics`):
 * Inspired by Transformers: Devastation & War for Cybertron:
 * - Hit 1 (0.00 ~ 0.33): Deep right-shoulder coil -> +0.58m step-in horizontal heavy cleave + Hitstop!
 * - Hit 2 (0.33 ~ 0.65): Reverse torsion coil -> +1.05m advancing rising diagonal uppercut slash + Hitstop!
 * - Hit 3 (0.65 ~ 1.00): +1.18m leaping spin -> +1.38m supersonic overhead ground-splitter slam + Shockwave + Hitstop!
 */
export function computeHeavyMeleeComboKinematics(u01: number): HeavyMeleeComboState {
  const u = clamp01(u01);
  if (u <= 0 || u >= 1) {
    return {
      active: false,
      comboStep: 0,
      forwardLungeZ: 0,
      hopLiftY: 0,
      crouchDepth: 0,
      torsoYawRad: 0,
      torsoPitchRad: 0,
      rightArmPitchRad: 0,
      rightArmYawRad: 0,
      rightArmRollRad: 0,
      leftArmCounterRad: 0,
      strideSplitZ: 0,
      inHitstop: false,
      spawnSlashWaveId: 0,
      triggerFinisherShockwave: false,
      fovKickDeg: 0,
    };
  }

  // HIT 1: [0.00 .. 0.33] — Coiled Right-to-Left Heavy Horizontal Cleave
  if (u < 0.33) {
    const s = u / 0.33; // 0..1
    const windup = smoothstep(0.0, 0.36, s) * (1 - smoothstep(0.36, 0.54, s));
    const snap = Math.pow(smoothstep(0.34, 0.62, s), 0.65);
    const settle = smoothstep(0.76, 1.0, s);

    const lungeZ = 0.62 * snap;
    const torsoYaw = -0.58 * windup + 0.72 * snap - 0.14 * settle;
    const torsoPitch = -0.14 * windup + 0.24 * snap;
    const crouch = 0.32 * windup + 0.24 * snap;
    const rPitch = -0.55 * windup - 0.95 * snap * (1 - 0.25 * settle);
    const rYaw = -0.92 * windup + 1.38 * snap;
    const rRoll = -1.18 * (windup * 0.5 + snap);

    return {
      active: true,
      comboStep: 1,
      forwardLungeZ: lungeZ,
      hopLiftY: 0,
      crouchDepth: crouch,
      torsoYawRad: torsoYaw,
      torsoPitchRad: torsoPitch,
      rightArmPitchRad: rPitch,
      rightArmYawRad: rYaw,
      rightArmRollRad: rRoll,
      leftArmCounterRad: 0.52 * snap - 0.25 * windup,
      strideSplitZ: 0.42 * snap,
      inHitstop: u >= 0.17 && u < 0.33,
      spawnSlashWaveId: u >= 0.15 ? 1 : 0,
      triggerFinisherShockwave: false,
      fovKickDeg: -1.4 * windup + 3.2 * (1 - settle) * snap,
    };
  }

  // HIT 2: [0.33 .. 0.65] — Advancing Rising Diagonal Uppercut Cleave
  if (u < 0.65) {
    const s = (u - 0.33) / 0.32; // 0..1
    const coil = smoothstep(0.0, 0.34, s) * (1 - smoothstep(0.34, 0.52, s));
    const whip = Math.pow(smoothstep(0.32, 0.60, s), 0.62);
    const hold = 1 - smoothstep(0.80, 1.0, s);

    const lungeZ = 0.62 + 0.48 * whip; // advances to +1.10m!
    const torsoYaw = 0.58 * (1 - smoothstep(0.0, 0.38, s)) - 0.78 * whip;
    const torsoPitch = 0.26 * coil - 0.22 * whip;
    const crouch = 0.38 * coil + 0.14 * whip * hold;
    const rPitch = 0.42 * coil - 1.68 * whip;
    const rYaw = 0.88 * coil - 1.24 * whip;
    const rRoll = 0.85 * whip;

    return {
      active: true,
      comboStep: 2,
      forwardLungeZ: lungeZ,
      hopLiftY: 0.22 * Math.sin(Math.PI * whip * hold),
      crouchDepth: crouch,
      torsoYawRad: torsoYaw,
      torsoPitchRad: torsoPitch,
      rightArmPitchRad: rPitch,
      rightArmYawRad: rYaw,
      rightArmRollRad: rRoll,
      leftArmCounterRad: -0.62 * whip,
      strideSplitZ: -0.48 * whip + 0.22 * coil,
      inHitstop: u >= 0.48 && u < 0.65,
      spawnSlashWaveId: u >= 0.46 ? 2 : 1,
      triggerFinisherShockwave: false,
      fovKickDeg: -1.5 * coil + 3.6 * whip * hold,
    };
  }

  // HIT 3: [0.65 .. 1.00] — Leaping Overhead Spinning Ground-Splitter Slam!
  const s = (u - 0.65) / 0.35; // 0..1
  const airWindow = s < 0.52 ? s / 0.52 : 0;
  const hopArc = s < 0.52 ? Math.sin(Math.PI * Math.pow(airWindow, 0.85)) : 0;
  const slamDown = Math.pow(smoothstep(0.38, 0.54, s), 0.55);
  const recovery = smoothstep(0.74, 1.0, s);
  const activeHold = 1 - recovery;

  const lungeZ = (1.10 + 0.32 * smoothstep(0.0, 0.52, s)) * activeHold; // peaks at +1.42m, returns cleanly to 0!
  const crouch =
    s < 0.50
      ? 0.18 * (1 - hopArc)
      : 0.72 * smoothstep(0.48, 0.58, s) * activeHold;

  const torsoYaw = (-0.78 * (1 - smoothstep(0.0, 0.45, s)) + 0.46 * slamDown) * activeHold;
  const torsoPitch = (-0.34 * hopArc + 0.44 * slamDown) * activeHold;
  const rPitch = (-1.95 * hopArc + 1.28 * slamDown) * activeHold;
  const rYaw = (-0.35 * hopArc + 0.28 * slamDown) * activeHold;
  const rRoll = -0.18 * activeHold;

  return {
    active: true,
    comboStep: 3,
    forwardLungeZ: lungeZ,
    hopLiftY: Math.max(0, 1.22 * hopArc),
    crouchDepth: crouch,
    torsoYawRad: torsoYaw,
    torsoPitchRad: torsoPitch,
    rightArmPitchRad: rPitch,
    rightArmYawRad: rYaw,
    rightArmRollRad: rRoll,
    leftArmCounterRad: (0.74 * slamDown - 0.45 * hopArc) * activeHold,
    strideSplitZ: 0.58 * slamDown * activeHold,
    inHitstop: u >= 0.81 && u < 1.0,
    spawnSlashWaveId: u >= 0.78 ? 3 : 2,
    triggerFinisherShockwave: u >= 0.80,
    fovKickDeg: (-2.2 * hopArc + 4.8 * slamDown) * activeHold,
  };
}

export const CANNON_PITCH_MIN_DEG = -25;
export const CANNON_PITCH_MAX_DEG = 45;
export const CANNON_YAW_MIN_DEG = -45;
export const CANNON_YAW_MAX_DEG = 45;
export const CANNON_DEFAULT_PITCH_DEG = -12;
export const CANNON_DEFAULT_YAW_DEG = 0;

export interface CannonAimSolution {
  pitchDeg: number;
  yawDeg: number;
  pitchRad: number;
  yawRad: number;
  /** Unit 3D world direction vector [dx, dy, dz] */
  dirWorld: [number, number, number];
  /** True when aimed near/above horizon so the slug detonates as a 3D sky airburst */
  isAirburst: boolean;
  /** Exact world target coordinate [x, y, z] for laser reticle & detonation */
  targetPoint: [number, number, number];
  /** Exact travel distance in meters from muzzle to targetPoint */
  travelDist: number;
}

/**
 * Computes exact 3D ballistic trajectory, ray-road intersection (for negative pitch angles),
 * or mid-air sky flak detonation point (for horizontal / elevated anti-air pitch angles).
 */
export function computeCannonAimSolution(
  muzzleX: number,
  muzzleY: number,
  muzzleZ: number,
  actorYawRad: number,
  userPitchDeg: number = CANNON_DEFAULT_PITCH_DEG,
  userYawDeg: number = CANNON_DEFAULT_YAW_DEG
): CannonAimSolution {
  const pitchDeg = clamp(userPitchDeg, CANNON_PITCH_MIN_DEG, CANNON_PITCH_MAX_DEG);
  const yawDeg = clamp(userYawDeg, CANNON_YAW_MIN_DEG, CANNON_YAW_MAX_DEG);
  const pitchRad = (pitchDeg * Math.PI) / 180;
  const yawRad = (yawDeg * Math.PI) / 180;

  const totalYaw = actorYawRad + yawRad;
  const cosP = Math.cos(pitchRad);
  const sinP = Math.sin(pitchRad);
  const dx = Math.sin(totalYaw) * cosP;
  const dy = sinP;
  const dz = Math.cos(totalYaw) * cosP;
  const invLen = 1 / (Math.hypot(dx, dy, dz) || 1);
  const ux = dx * invLen;
  const uy = dy * invLen;
  const uz = dz * invLen;

  const groundPlaneY = 0.04;
  const safeMuzzleY = Math.max(0.45, muzzleY);
  let travelDist = 13.5;
  let isAirburst = true;

  if (uy < -0.075) {
    const rawGroundDist = (safeMuzzleY - groundPlaneY) / -uy;
    if (rawGroundDist <= 17.5) {
      travelDist = clamp(rawGroundDist, 3.8, 17.5);
      isAirburst = false;
    } else {
      travelDist = 8.4;
      isAirburst = true;
    }
  } else {
    // Detonate 5.4m~6.2m downrange so 3D sky flak explosions & reticles sit 100% inside the upper sky viewport!
    travelDist = 5.4 + Math.max(0, uy) * 0.9;
    isAirburst = true;
  }

  const tx = muzzleX + ux * travelDist;
  const ty = isAirburst ? Math.max(0.35, safeMuzzleY + uy * travelDist) : 0.0;
  const tz = muzzleZ + uz * travelDist;

  return {
    pitchDeg,
    yawDeg,
    pitchRad,
    yawRad,
    dirWorld: [ux, uy, uz],
    isAirburst,
    targetPoint: [tx, ty, tz],
    travelDist,
  };
}

export interface HeavyCannonBlastState {
  active: boolean;
  /** Electromagnetic muzzle charge buildup [0 .. 1] before discharge */
  chargeLevel: number;
  /** Heavy damped shoulder/forearm recoil kick [0 .. 1] on & after discharge */
  recoilKick: number;
  /** Whole-chassis forward brace (+0.16m) then violent backward recoil skid (-0.38m) */
  chassisSlideZ: number;
  /** Waist/chest rotational brace & recoil whip in radians */
  torsoYawRad: number;
  /** Torso forward brace & upward recoil pitch */
  torsoPitchRad: number;
  /** Left cannon-arm elevation & recoil kick (includes live user pitch offset!) */
  leftArmAimPitchRad: number;
  /** Left cannon-arm yaw offset (includes live user yaw offset!) */
  leftArmAimYawRad: number;
  /** Rotary rifled barrel spin boost */
  barrelSpinBoost: number;
  /** True on discharge trigger window [0.34 .. 0.40] */
  shouldFireSlug: boolean;
  /** Sim-level Hitstop freeze on discharge frame */
  inHitstop: boolean;
  /** Dynamic FOV tension zoom & blast punch */
  fovKickDeg: number;
}

/**
 * AAA Heavy Ion Rail-Cannon Charge, Angle-Adjustable Aiming & Recoil Kinematics:
 * - Honors live `userPitchDeg` [-25°..+45°] & `userYawDeg` [-45°..+45°] even when idle (`u01 = 0`)!
 * - 0.00 ~ 0.34: Heavy wide-legged brace, left cannon locks onto user aim angle, vortex charges 0 -> 1.
 * - 0.34 ~ 0.40: Rail-slug detonation! Hitstop freeze + violent -0.38m backward skid + shoulder/waist torque whip!
 * - 0.40 ~ 1.00: Underdamped hydraulic recoil recovery back to user-aimed ready stance.
 */
export function computeHeavyCannonBlastKinematics(
  u01: number,
  userPitchDeg: number = CANNON_DEFAULT_PITCH_DEG,
  userYawDeg: number = CANNON_DEFAULT_YAW_DEG
): HeavyCannonBlastState {
  const u = clamp01(u01);
  // Relative to default -12 deg downward road posture: raising pitch to +45 deg elevates forearm upward (negative rx in Forge rig)
  const deltaPitchRad =
    ((clamp(userPitchDeg, CANNON_PITCH_MIN_DEG, CANNON_PITCH_MAX_DEG) - CANNON_DEFAULT_PITCH_DEG) *
      Math.PI) /
    180;
  const userYawRad =
    (clamp(userYawDeg, CANNON_YAW_MIN_DEG, CANNON_YAW_MAX_DEG) * Math.PI) / 180;

  if (u <= 0 || u >= 1) {
    return {
      active: false,
      chargeLevel: 0,
      recoilKick: 0,
      chassisSlideZ: 0,
      torsoYawRad: userYawRad * 0.28,
      torsoPitchRad: -deltaPitchRad * 0.14,
      leftArmAimPitchRad: -deltaPitchRad * 0.95,
      leftArmAimYawRad: userYawRad * 0.95,
      barrelSpinBoost: 0,
      shouldFireSlug: false,
      inHitstop: false,
      fovKickDeg: 0,
    };
  }

  const firePoint = 0.34;
  if (u < firePoint) {
    const c = clamp01(u / firePoint);
    const brace = smoothstep(0.0, 0.55, c);
    const tremor = Math.sin(c * Math.PI * 18.0) * 0.018 * c * c;
    return {
      active: true,
      chargeLevel: Math.pow(c, 0.82),
      recoilKick: 0,
      chassisSlideZ: 0.16 * brace,
      torsoYawRad: -0.36 * brace + userYawRad * 0.45,
      torsoPitchRad: 0.14 * brace - deltaPitchRad * 0.22,
      leftArmAimPitchRad: -0.58 * brace - deltaPitchRad * 1.05 + tremor,
      leftArmAimYawRad: 0.22 * brace + userYawRad * 1.0,
      barrelSpinBoost: c * c * 14.0,
      shouldFireSlug: false,
      inHitstop: false,
      fovKickDeg: -2.4 * c,
    };
  }

  const post = (u - firePoint) / (1 - firePoint); // 0..1
  const shockSnap = smoothstep(0.0, 0.025, post);
  const recovery = 1 - smoothstep(0.45, 1.0, post);
  const dampedRecoil = Math.exp(-4.2 * post) * Math.cos(post * Math.PI * 2.2) * shockSnap;
  const recoilEnv = Math.max(0, Math.exp(-3.0 * post) * shockSnap);

  return {
    active: true,
    chargeLevel: Math.max(0, 1 - post * 9.0),
    recoilKick: recoilEnv,
    chassisSlideZ: (0.16 * (1 - shockSnap) - 0.38 * shockSnap) * recovery,
    torsoYawRad: (-0.36 + 0.72 * recoilEnv + dampedRecoil * 0.12) * recovery + userYawRad * 0.32,
    torsoPitchRad: (0.14 - 0.38 * recoilEnv) * recovery - deltaPitchRad * 0.16,
    leftArmAimPitchRad:
      (-0.58 - 0.46 * recoilEnv) * recovery - deltaPitchRad * (0.95 + 0.10 * recovery),
    leftArmAimYawRad: (0.22 - 0.16 * recoilEnv) * recovery + userYawRad * 0.96,
    barrelSpinBoost: (1 - post) * 18.0,
    shouldFireSlug: u >= 0.34,
    inHitstop: u >= 0.34 && u <= 0.62,
    fovKickDeg: 5.2 * recoilEnv * recovery,
  };
}

export const GROUND_SLAM_DURATION_SEC = 1.85;

export interface GroundSlamKinematicsState {
  active: boolean;
  phase: 'idle' | 'launch' | 'apex' | 'plunge' | 'impact';
  /** Orbital rocket ascent & meteor drop altitude above road (>= 0.0; peaks at +16.2m!) */
  liftY: number;
  /** Deep asymmetric 3-point superhero landing compression [0 .. 1] */
  crouchDepth: number;
  /** Right war-blade / fist overhead windup (-0.95) -> straight vertical crater punch (+1.0) */
  strikeDrive: number;
  /** Authentic 3-point superhero forward torso pitch lean in radians (peaks >= +0.92 rad = 53 deg!) */
  torsoPitchRad: number;
  /** Torso yaw twist driving right fist into crater center */
  torsoYawRad: number;
  /** Counterbalance left-arm backward-outward superhero sweep [0 .. 1] */
  leftArmSweep: number;
  /** Front-to-back asymmetric kneeling lunge split [0 .. 1] */
  kneeLungeSplit: number;
  /** Supersonic plasma meteor plunge envelope [0 .. 1] */
  meteorGlow01: number;
  /** 3D road crater depression normalized depth [0 .. 1] spawned on impact */
  craterDepth01: number;
  /** True on initial sky-launch ignition window [0.04 .. 0.12] */
  isLaunchWindow: boolean;
  /** True on exact meteor impact window [0.57 .. 0.65] */
  isImpactWindow: boolean;
  /** Sim-level Hitstop freeze on meteor impact */
  inHitstop: boolean;
  /** Dynamic cinema FOV punch */
  fovKickDeg: number;
}

/**
 * 4-Stage Orbital Sky-Fall Superhero Three-Point Ground-Slam (`computeGroundSlamKinematics`):
 * - 0.00 ~ 0.08 (`launch` coil): Pre-jump hydraulic squat + dorsal thruster ignition!
 * - 0.08 ~ 0.34 (`launch` rocket): Full-throttle vertical sky-launch to +16.2m altitude ("直接飞天")!
 * - 0.34 ~ 0.45 (`apex` hover): High-altitude orbital hang, torso pitches into dive, right war-arm cocked high overhead!
 * - 0.45 ~ 0.58 (`plunge` meteor): Supersonic terminal meteor plunge (16.2m -> 0.0m) wrapped in plasma shock-cone ("从天而降")!
 * - 0.58 ~ 1.00 (`impact` 3-point landing): Authentic Iron-Man / Optimus 3-Point Superhero Landing!
 *   Deep +53° forward torso lean (`torsoPitchRad = +0.92`), wide asymmetric kneeling lunge, right fist/blade
 *   driven straight down into the -0.88m 3D sunken asphalt crater, left arm swept back-outward, head glaring UP!
 */
export function computeGroundSlamKinematics(u01: number): GroundSlamKinematicsState {
  const u = clamp01(u01);
  if (u <= 0 || u >= 1) {
    return {
      active: false,
      phase: 'idle',
      liftY: 0,
      crouchDepth: 0,
      strikeDrive: 0,
      torsoPitchRad: 0,
      torsoYawRad: 0,
      leftArmSweep: 0,
      kneeLungeSplit: 0,
      meteorGlow01: 0,
      craterDepth01: 0,
      isLaunchWindow: false,
      isImpactWindow: false,
      inHitstop: false,
      fovKickDeg: 0,
    };
  }

  const peakAltitudeM = 16.2;

  // Stage 1A: [0.00 .. 0.07] Pre-launch hydraulic coil squat on the ground
  if (u < 0.07) {
    const c = smoothstep(0.0, 0.07, u);
    return {
      active: true,
      phase: 'launch',
      liftY: 0,
      crouchDepth: 0.48 * c,
      strikeDrive: -0.25 * c,
      torsoPitchRad: 0.34 * c,
      torsoYawRad: 0.12 * c,
      leftArmSweep: 0.25 * c,
      kneeLungeSplit: 0.22 * c,
      meteorGlow01: 0,
      craterDepth01: 0,
      isLaunchWindow: u >= 0.04,
      isImpactWindow: false,
      inHitstop: false,
      fovKickDeg: -1.8 * c,
    };
  }

  // Stage 1B: [0.07 .. 0.34] Explosive Rocket Sky-Ascent (0 -> +16.2m!)
  if (u < 0.34) {
    const s = (u - 0.07) / 0.27; // 0..1
    const easeOut = 1 - Math.pow(1 - s, 2.35);
    return {
      active: true,
      phase: 'launch',
      liftY: peakAltitudeM * easeOut,
      crouchDepth: 0.48 * (1 - smoothstep(0.0, 0.28, s)),
      strikeDrive: -0.25 - 0.55 * easeOut,
      torsoPitchRad: 0.34 * (1 - s) - 0.22 * easeOut,
      torsoYawRad: 0.18 * easeOut,
      leftArmSweep: 0.32 * easeOut,
      kneeLungeSplit: 0.38 * easeOut,
      meteorGlow01: 0.22 * easeOut,
      craterDepth01: 0,
      isLaunchWindow: u < 0.12,
      isImpactWindow: false,
      inHitstop: false,
      fovKickDeg: 3.8 * Math.sin(Math.PI * s),
    };
  }

  // Stage 2: [0.34 .. 0.45] High-Altitude Orbital Apex Hover & Dive-Tuck (+16.2m)
  if (u < 0.45) {
    const s = (u - 0.34) / 0.11; // 0..1
    const hang = peakAltitudeM + Math.sin(Math.PI * s) * 0.45;
    const tuck = smoothstep(0.0, 1.0, s);
    return {
      active: true,
      phase: 'apex',
      liftY: hang,
      crouchDepth: 0.18 * tuck,
      strikeDrive: -0.80 - 0.20 * tuck,
      torsoPitchRad: -0.22 + 0.72 * tuck, // pitches nose-down to aim at the ground!
      torsoYawRad: 0.18 + 0.24 * tuck,
      leftArmSweep: 0.45 + 0.25 * tuck,
      kneeLungeSplit: 0.45,
      meteorGlow01: 0.25 + 0.55 * tuck,
      craterDepth01: 0,
      isLaunchWindow: false,
      isImpactWindow: false,
      inHitstop: false,
      fovKickDeg: -2.6 * tuck,
    };
  }

  // Stage 3: [0.45 .. 0.58] Supersonic Meteor Plunge (+16.2m -> 0.0m!)
  if (u < 0.58) {
    const s = (u - 0.45) / 0.13; // 0..1
    const plungeFrac = Math.pow(s, 2.25); // accelerating gravity + thruster dive!
    const alt = Math.max(0, peakAltitudeM * (1 - plungeFrac));
    const snapStrike = smoothstep(0.55, 1.0, s);
    return {
      active: true,
      phase: 'plunge',
      liftY: alt,
      crouchDepth: 0.18 + 0.52 * snapStrike,
      strikeDrive: -1.0 + 1.85 * snapStrike,
      torsoPitchRad: 0.50 + 0.42 * snapStrike,
      torsoYawRad: 0.42 - 0.74 * snapStrike,
      leftArmSweep: 0.70 + 0.25 * snapStrike,
      kneeLungeSplit: 0.45 + 0.50 * snapStrike,
      meteorGlow01: 0.85 + 0.15 * s,
      craterDepth01: u >= 0.565 ? smoothstep(0.565, 0.58, u) : 0,
      isLaunchWindow: false,
      isImpactWindow: u >= 0.568,
      inHitstop: false,
      fovKickDeg: -2.6 + 7.2 * plungeFrac,
    };
  }

  // Stage 4: [0.58 .. 1.00] Authentic 3-Point Iron-Man / Optimus Superhero Landing & Heroic Rise!
  const post = (u - 0.58) / 0.42; // 0..1
  // Hold the iconic 3-point fist-in-crater pose firmly through u = 0.80, then rise heroically [0.80 .. 1.00]!
  const hold = 1 - smoothstep(0.52, 1.0, post);
  const impactRing = Math.exp(-9.0 * post) * Math.sin(post * Math.PI * 5.0) * 0.06;

  return {
    active: true,
    phase: 'impact',
    liftY: 0,
    crouchDepth: clamp01((0.98 + impactRing) * hold),
    strikeDrive: (1.0 + impactRing) * hold,
    torsoPitchRad: (0.92 + impactRing * 0.5) * hold, // ~53 deg deep superhero forward lean!
    torsoYawRad: -0.34 * hold, // right shoulder twisted down into crater!
    leftArmSweep: 0.96 * hold, // left arm swept back-outward for dramatic silhouette!
    kneeLungeSplit: 1.0 * hold, // deep wide asymmetric kneeling lunge!
    meteorGlow01: Math.max(0, 1 - post * 5.5),
    craterDepth01: 1.0,
    isLaunchWindow: false,
    isImpactWindow: u <= 0.96,
    inHitstop: u >= 0.58 && u <= 0.72,
    fovKickDeg: 5.8 * Math.exp(-3.2 * post) + 1.8 * hold,
  };
}

/**
 * Dynamically overrides camera framing during Orbital Sky-Fall Ground-Slam (`G`) so the viewer
 * watches the mecha rocket +16.2m into the sky, tracks the meteor plunge down, and frames a
 * dramatic low-angle 3/4 view of BOTH the 3-point superhero pose AND the sunken 3D asphalt crater!
 */
export function evaluateSkySlamCameraShot(
  baseShot: EvaluatedCameraShot,
  gs: GroundSlamKinematicsState,
  u01: number,
  actorX: number,
  actorZ: number
): EvaluatedCameraShot {
  if (!gs.active) return baseShot;
  const u = clamp01(u01);
  const airBlend = clamp01(gs.liftY / 16.2);
  const impactHold = u >= 0.56 ? 1 - smoothstep(0.84, 1.0, u) : 0;

  const posX = actorX + 3.55 - impactHold * 0.55;
  const posY = Math.max(
    0.52,
    baseShot.pos[1] * (1 - impactHold * 0.15) + gs.liftY * 0.34 + impactHold * 1.18
  );
  const posZ = actorZ + 12.6 + airBlend * 4.8 - impactHold * 3.45;

  const tgtY =
    (2.65 - gs.crouchDepth * 1.32) * (1 - airBlend * 0.15) +
    gs.liftY * 0.88 -
    impactHold * 0.28;
  const tgtZ = actorZ + impactHold * 0.95;

  return {
    pos: [posX, posY, posZ],
    target: [actorX, Math.max(0.55, tgtY), tgtZ],
    fov: clamp(44 + airBlend * 4.5 + gs.fovKickDeg, 36, 55),
    rollRad: gs.isImpactWindow ? -0.042 : airBlend * 0.025,
  };
}

export const BLOCKBUSTER_SHOWCASE_DURATION_SEC = 9.8;

export interface BlockbusterShowcaseFrame {
  cutIndex: 1 | 2 | 3 | 4 | 5;
  cutLabel: string;
  progress: number;
  truckSprintZ: number;
  driveSpeedMps: number;
  jumpU: number; // -1 when inactive, [0..1] during aerial flip
  groundSlamU: number; // [0..1]
  jetpackBoost: number; // [0..1]
  jetpackHoverY: number; // >= 0
  swordSlashPhase: number; // [0..1]
  matrixOverload: number; // [0..1]
  fireCannonIndex: number; // -1 or salvo index 0..3
  triggerShockwaveImpact: boolean;
  camera: EvaluatedCameraShot;
}

/**
 * Pure 9.8-second 5-Cut Hollywood Blockbuster Director Sequence (`🎬 大片连招秀`):
 * - Cut 1 (0.00 ~ 1.65s): Asphalt Wheel-Arch Pursuit (112 km/h sprint + exhaust)
 * - Cut 2 (1.65 ~ 4.45s): Bullet-Time Aerial Somersault Transformation (+5.88m flip + 3-phase hinge linkage)
 * - Cut 3 (4.45 ~ 6.35s): +16.2m Orbital Sky-Fall Meteor Plunge & 3-Point Superhero Crater Slam!
 * - Cut 4 (6.35 ~ 8.20s): AAA Heavy 3-Hit Melee Cleave + Charged Rail-Cannon Salvo
 * - Cut 5 (8.20 ~ 9.80s): Portrait Battlemask Snap & Hyper-Plasma Matrix Obliterator Beam Finale
 */
export function evaluateBlockbusterShowcase(elapsedSec: number): BlockbusterShowcaseFrame {
  const t = clamp(elapsedSec, 0, BLOCKBUSTER_SHOWCASE_DURATION_SEC);

  // CUT 1: 0.00 ~ 1.65s — Asphalt-Skimming Pursuit Sprint
  if (t < 1.65) {
    const u = clamp01(t / 1.65);
    const ease = 1 - Math.pow(1 - u, 2.2);
    const sprintZ = -22.0 * (1 - ease);
    const cam = evaluateForgeCameraShot('highway_chase', 0, t, 0, sprintZ, 0);
    return {
      cutIndex: 1,
      cutLabel: '镜头 I · 贴地追车疾驰 (50mm 广角贴地跟拍 · 热浪喷涌)',
      progress: 0,
      truckSprintZ: sprintZ,
      driveSpeedMps: 31.0 - ease * 6.0,
      jumpU: -1,
      groundSlamU: 0,
      jetpackBoost: 0,
      jetpackHoverY: 0,
      swordSlashPhase: 0,
      matrixOverload: 0,
      fireCannonIndex: -1,
      triggerShockwaveImpact: false,
      camera: cam,
    };
  }

  // CUT 2: 1.65 ~ 4.45s — Bullet-Time Aerial Somersault Transformation
  if (t < 4.45) {
    const rawU = clamp01((t - 1.65) / 2.8);
    const bulletU = clamp01(rawU - 0.11 * Math.sin(Math.PI * 2 * rawU));
    const jf = computeJumpFlipKinematics(bulletU, bulletU);
    const orbitAng = 0.56 - bulletU * 1.12;
    const dist = 10.6 + bulletU * 2.8;
    const camPos: [number, number, number] = [
      Math.sin(orbitAng) * dist,
      Math.max(0.42, 0.95 + bulletU * 1.15 + jf.liftY * 0.32),
      Math.cos(orbitAng) * dist,
    ];
    return {
      cutIndex: 2,
      cutLabel: '镜头 II · 子弹时间腾空空翻变形 (360° 仰拍环绕 · 三阶段铰链联动)',
      progress: bulletU,
      truckSprintZ: 0,
      driveSpeedMps: 18.0 * (1 - bulletU) + 4.0,
      jumpU: bulletU,
      groundSlamU: 0,
      jetpackBoost: Math.sin(Math.PI * bulletU) * 0.65,
      jetpackHoverY: 0,
      swordSlashPhase: 0,
      matrixOverload: 0,
      fireCannonIndex: -1,
      triggerShockwaveImpact: bulletU >= 0.96,
      camera: {
        pos: camPos,
        target: [0, jf.worldPivotY * 0.92, 0],
        fov: 45 - Math.sin(Math.PI * bulletU) * 4,
        rollRad: Math.sin(Math.PI * bulletU) * 0.048,
      },
    };
  }

  // CUT 3: 4.45 ~ 6.35s — +16.2m Orbital Sky-Fall Meteor Plunge & 3D Crater Slam
  if (t < 6.35) {
    const slamU = clamp01((t - 4.45) / 1.9);
    const gs = computeGroundSlamKinematics(slamU);
    const baseCam = evaluateForgeCameraShot('hero_low', 1.0, t, 0, 0, 0);
    const skyCam = evaluateSkySlamCameraShot(baseCam, gs, slamU, 0, 0);
    return {
      cutIndex: 3,
      cutLabel: '镜头 III · 冲天陨星砸地 (16米飞天俯冲 · 三点式英雄重拳塌陷弹坑)',
      progress: 1.0,
      truckSprintZ: 0,
      driveSpeedMps: 2.0,
      jumpU: -1,
      groundSlamU: slamU,
      jetpackBoost: slamU < 0.56 ? 0.95 : 0.0,
      jetpackHoverY: gs.liftY,
      swordSlashPhase: 0,
      matrixOverload: 0,
      fireCannonIndex: -1,
      triggerShockwaveImpact: gs.isImpactWindow,
      camera: skyCam,
    };
  }

  // CUT 4: 6.35 ~ 8.20s — AAA Heavy 3-Hit Melee Cleave + Charged Rail-Cannon Salvo
  if (t < 8.20) {
    const u = clamp01((t - 6.35) / 1.85);
    const hoverBell = Math.sin(Math.PI * u);
    const hoverY = 1.65 * Math.pow(hoverBell, 0.78);
    const salvoSlot = u > 0.10 && u < 0.78 ? Math.floor(((u - 0.10) / 0.68) * 4) : -1;
    const cam = evaluateForgeCameraShot('over_shoulder_combat', 1.0, t, 0, 0, hoverY);
    return {
      cutIndex: 4,
      cutLabel: '镜头 IV · 3A 重刃三连烈焰斩 + 蓄力离子轨炮齐射 (全身动力链突进)',
      progress: 1.0,
      truckSprintZ: 0,
      driveSpeedMps: 14.0,
      jumpU: -1,
      groundSlamU: 0,
      jetpackBoost: hoverBell * 0.85,
      jetpackHoverY: hoverY,
      swordSlashPhase: clamp01((u - 0.06) / 0.88),
      matrixOverload: 0,
      fireCannonIndex: salvoSlot,
      triggerShockwaveImpact: false,
      camera: {
        ...cam,
        pos: [3.65 - u * 1.1, Math.max(0.65, 2.05 + hoverY * 0.52), 11.45 - u * 1.1],
        target: [0, 3.05 + hoverY * 0.78, 0.85],
        fov: 45,
      },
    };
  }

  // CUT 5: 8.20 ~ 9.80s — Wide Tactical Hyper-Plasma Matrix Obliterator Beam Finale
  const uFin = clamp01((t - 8.20) / 1.6);
  const overloadBell = Math.sin(Math.PI * clamp01(uFin / 0.94));
  const dollyZ = 10.25 - smoothstep(0, 0.85, uFin) * 2.15;
  return {
    cutIndex: 5,
    cutLabel: '镜头 V · 统帅双螺旋超载等离子巨束终章 (菲涅尔电浆核心 + 轰击火球)',
    progress: 1.0,
    truckSprintZ: 0,
    driveSpeedMps: 0,
    jumpU: -1,
    groundSlamU: 0,
    jetpackBoost: 0,
    jetpackHoverY: 0,
    swordSlashPhase: 0,
    matrixOverload: overloadBell,
    fireCannonIndex: -1,
    triggerShockwaveImpact: false,
    camera: {
      pos: [3.25 - uFin * 0.65, 2.35 + uFin * 0.55, dollyZ],
      target: [0, 3.65 + uFin * 0.35, 2.45],
      fov: 42,
      rollRad: 0,
    },
  };
}



