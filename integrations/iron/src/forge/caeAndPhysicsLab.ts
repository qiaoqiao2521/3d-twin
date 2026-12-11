/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { PartKinematicsSpec } from './forgeKinematics';
import type { AnomalyBehaviorMode } from './anomalyRegistry';
import type { HorrorAudioModeOverride } from '../engine/horrorAudioModulator';

export type OpticalPresetId =
  | 'ilm_blockbuster'
  | 'armored_core_cold'
  | 'cyber_neon'
  | 'studio_neutral';

export type CaeSimulationMode = 'pbr' | 'fea_stress' | 'cfd_wind' | 'cad_section';

export type FeaColormapId = 'turbo' | 'inferno' | 'viridis';

export type ClipAxisId = 'none' | 'x' | 'y' | 'z';

export type SolverKernelId = 'se3_rigid' | 'curl_noise';

export interface EngineeringLabState {
  // Accordion 1: IMAX Physical Optics & Shader Materials
  opticalPreset: OpticalPresetId;
  exposure: number; // 0.60 .. 1.80 (default 1.05)
  bloomStrength: number; // 0.00 .. 1.20 (default 0.48)
  bloomThreshold: number; // 0.85 .. 1.45 (default 1.12)
  anamorphicStreak: number; // 0.00 .. 1.00 (default 0.55)
  motionBlur: number; // 0.00 .. 1.00 (default 0.48 — velocity-driven transformation speed blur)
  clearcoat: number; // 0.00 .. 1.00 (default 1.00)
  edgeWear: number; // 0.00 .. 1.00 (default 0.28)
  wetRoadReflection: boolean;

  // Accordion 2: Scientific CAE Multiphysics Diagnostics
  caeMode: CaeSimulationMode;
  feaColormap: FeaColormapId;
  clipAxis: ClipAxisId;
  clipOffset: number; // -6.0 .. +6.0 m
  showCadGridAndReadouts: boolean;
  showVelocityVectors: boolean;

  // Accordion 3: Lie Group SE(3) vs Curl-Noise Solver & World Physics
  solverKernel: SolverKernelId;
  bulletTimeHold: boolean;
  hitstopEnabled: boolean;
  mechaJetSkateCruise: boolean;
  vfxIntensity: number; // 0.0 .. 1.5

  // Accordion 4: Director Camera & Safe-Viewport Frustum
  safeViewportAutoFit: boolean;
  cameraShakeScale: number; // 0.0 .. 1.2

  // Accordion 5: GPU Raycast Probe & Procedural WebAudio Mix
  raycastProbeEnabled: boolean;
  servoWhineGain: number; // 0.0 .. 1.2
  subBassGain: number; // 0.0 .. 1.2

  // Accordion 6: Non-Humanoid Static Anomaly Behavior Cadence
  anomalyBehaviorMode: AnomalyBehaviorMode;
  anomalyBehaviorIntensity: number; // 0.25 .. 1.60

  // Accordion 7: Horror Audio Modulator (Web Audio Procedural Synth + Animation FM)
  horrorAudioEnabled: boolean;
  horrorAudioMode: HorrorAudioModeOverride;
  horrorAudioGain: number; // 0.0 .. 1.2
  horrorAudioModDepth: number; // 0.0 .. 1.8
  horrorAudioDistortion: number; // 0.0 .. 1.0
}

export const DEFAULT_ENGINEERING_LAB_STATE: EngineeringLabState = {
  opticalPreset: 'ilm_blockbuster',
  exposure: 1.04,
  bloomStrength: 0.30,
  bloomThreshold: 1.24,
  anamorphicStreak: 0.28,
  motionBlur: 0.48,
  clearcoat: 1.0,
  edgeWear: 0.28,
  wetRoadReflection: true,

  caeMode: 'pbr',
  feaColormap: 'turbo',
  clipAxis: 'none',
  clipOffset: 0.0,
  showCadGridAndReadouts: false,
  showVelocityVectors: false,

  solverKernel: 'se3_rigid',
  bulletTimeHold: false,
  hitstopEnabled: true,
  mechaJetSkateCruise: false,
  vfxIntensity: 1.0,

  safeViewportAutoFit: true,
  cameraShakeScale: 0.68,

  raycastProbeEnabled: true,
  servoWhineGain: 0.78,
  subBassGain: 0.86,

  anomalyBehaviorMode: 'signature_default',
  anomalyBehaviorIntensity: 1.0,

  horrorAudioEnabled: false,
  horrorAudioMode: 'character_auto',
  horrorAudioGain: 0.78,
  horrorAudioModDepth: 1.0,
  horrorAudioDistortion: 0.68,
};

export interface OpticalPresetValues {
  label: string;
  exposure: number;
  bloomStrength: number;
  bloomThreshold: number;
  anamorphicStreak: number;
  motionBlur: number;
  keyLightTempHex: string;
  rimCyanIntensity: number;
  underglowIntensity: number;
}

export const OPTICAL_PRESET_TABLE: Record<OpticalPresetId, OpticalPresetValues> = {
  ilm_blockbuster: {
    label: '好莱坞大片 (ILM)',
    exposure: 1.04,
    bloomStrength: 0.30,
    bloomThreshold: 1.24,
    anamorphicStreak: 0.28,
    motionBlur: 0.48,
    keyLightTempHex: '#fff3de',
    rimCyanIntensity: 4.4,
    underglowIntensity: 2.0,
  },
  armored_core_cold: {
    label: '装甲核心冷峻重工',
    exposure: 0.98,
    bloomStrength: 0.36,
    bloomThreshold: 1.18,
    anamorphicStreak: 0.35,
    motionBlur: 0.56,
    keyLightTempHex: '#dce8f8',
    rimCyanIntensity: 5.6,
    underglowIntensity: 1.4,
  },
  cyber_neon: {
    label: '赛博高反差霓虹',
    exposure: 1.14,
    bloomStrength: 0.62,
    bloomThreshold: 1.08,
    anamorphicStreak: 0.82,
    motionBlur: 0.72,
    keyLightTempHex: '#ffe6f7',
    rimCyanIntensity: 6.8,
    underglowIntensity: 3.4,
  },
  studio_neutral: {
    label: '纯净影棚评测',
    exposure: 1.08,
    bloomStrength: 0.24,
    bloomThreshold: 1.24,
    anamorphicStreak: 0.12,
    motionBlur: 0.0,
    keyLightTempHex: '#ffffff',
    rimCyanIntensity: 3.4,
    underglowIntensity: 1.1,
  },
};

// ============================================================================
// MODULE 1: C^2 Quintic Hermite, Strict Bell Window & 14 Sub-Assemblies
// ============================================================================

export function clampNum(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

export function clamp01Num(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

/**
 * Quintic Hermite S_5(u) = 6u^5 - 15u^4 + 10u^3
 * Guarantees S_5(0)=0, S_5(1)=1, S_5'(0)=S_5'(1)=0, and S_5''(0)=S_5''(1)=0 (strict C^2).
 */
export function quinticHermite01(u: number): number {
  if (u <= 0) return 0;
  if (u >= 1) return 1;
  return u * u * u * (u * (u * 6 - 15) + 10);
}

/**
 * Analytical first derivative S_5'(u) = 30 u^2 (1 - u)^2 >= 0, vanishing at u=0 and u=1.
 */
export function quinticHermiteDeriv01(u: number): number {
  if (u <= 0 || u >= 1) return 0;
  const om = 1 - u;
  return 30 * u * u * om * om;
}

/**
 * Strict C^2 Bell Window W(t; ta, tb) = sin^2(pi * clamp((t - ta)/(tb - ta), 0, 1))
 * Guarantees W(0) = 0, W(1) = 0, and dW/dt = 0 at endpoints so normal pop-out & vortex
 * displacements vanish identically at both t=0.000 and t=1.000 (zero discontinuity!).
 */
export function bellWindow01(t: number, ta: number, tb: number): number {
  const span = tb - ta;
  if (span <= 1e-6) return 0;
  const u = clamp01Num((t - ta) / span);
  if (u <= 0 || u >= 1) return 0;
  const s = Math.sin(Math.PI * u);
  return s * s;
}

/**
 * 14 Hierarchical Sub-Assemblies (0..13):
 * 0: CorePelvis (核心骨盆转盘)
 * 1: ThoraxFrame (胸腔主桁架)
 * 2: ChestArmorL (左V胸甲与星核盖)
 * 3: ChestArmorR (右V胸甲与星核盖)
 * 4: HeadSensor (统帅头雕与光学传感器)
 * 5: PauldronL (左重装肩甲与烟囱)
 * 6: PauldronR (右重装肩甲与烟囱)
 * 7: HumerusForearmL (左大臂前臂与离子炮架)
 * 8: HumerusForearmR (右大臂前臂与熔岩战刃)
 * 9: FemurL_TibiaL (左大腿与闭合小腿护腔)
 * 10: FemurR_TibiaR (右大腿与闭合小腿护腔)
 * 11: DorsalWingL (左推进鸥翼总成)
 * 12: DorsalWingR (右推进鸥翼总成)
 * 13: WheelSuspension_InnerSpine (四轴独立悬挂摆臂与脊椎液压芯)
 */
export type SubAssembly14Id =
  | 0
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13;

export interface SubAssemblyMeta {
  id: SubAssembly14Id;
  code: string;
  zhLabel: string;
  alloy: string;
  stiffnessFactor: number;
}

export const SUB_ASSEMBLY_14_META: readonly SubAssemblyMeta[] = [
  { id: 0, code: 'CorePelvis', zhLabel: '核心骨盆回转支承', alloy: 'Maraging-350 超高强马氏体钢', stiffnessFactor: 1.28 },
  { id: 1, code: 'ThoraxFrame', zhLabel: '胸腔钛合金主承力框', alloy: 'Ti-6Al-4V 锻造航空钛', stiffnessFactor: 1.18 },
  { id: 2, code: 'ChestArmorL', zhLabel: '左V清漆防弹胸窗总成', alloy: 'CFRP 2x2 斜纹碳纤复合甲', stiffnessFactor: 0.94 },
  { id: 3, code: 'ChestArmorR', zhLabel: '右V清漆防弹胸窗总成', alloy: 'CFRP 2x2 斜纹碳纤复合甲', stiffnessFactor: 0.94 },
  { id: 4, code: 'HeadSensor', zhLabel: '统帅头雕与面罩传感舱', alloy: 'Ti-6Al-2Sn-4Zr 精铸钛', stiffnessFactor: 0.86 },
  { id: 5, code: 'PauldronL', zhLabel: '左重装倒角肩甲总成', alloy: 'SiC-Ti 碳化硅增强钛基甲', stiffnessFactor: 1.08 },
  { id: 6, code: 'PauldronR', zhLabel: '右重装倒角肩甲总成', alloy: 'SiC-Ti 碳化硅增强钛基甲', stiffnessFactor: 1.08 },
  { id: 7, code: 'HumerusForearmL', zhLabel: '左臂连杆与磁轨炮基座', alloy: 'Inconel-718 高温镍基合金', stiffnessFactor: 1.15 },
  { id: 8, code: 'HumerusForearmR', zhLabel: '右臂连杆与高能战刃架', alloy: 'Inconel-718 高温镍基合金', stiffnessFactor: 1.15 },
  { id: 9, code: 'FemurTibiaL', zhLabel: '左股骨与跟腱液压护胫', alloy: 'Maraging-350 承重主梁钢', stiffnessFactor: 1.34 },
  { id: 10, code: 'FemurTibiaR', zhLabel: '右股骨与跟腱液压护胫', alloy: 'Maraging-350 承重主梁钢', stiffnessFactor: 1.34 },
  { id: 11, code: 'DorsalWingL', zhLabel: '左背推进矢量鸥翼总成', alloy: 'CFRP-Ti 烧蚀气动翼板', stiffnessFactor: 0.92 },
  { id: 12, code: 'DorsalWingR', zhLabel: '右背推进矢量鸥翼总成', alloy: 'CFRP-Ti 烧蚀气动翼板', stiffnessFactor: 0.92 },
  { id: 13, code: 'WheelSuspensionSpine', zhLabel: '悬挂摆臂与脊椎行星齿轮系', alloy: '42CrMo4 渗碳淬火齿轮钢', stiffnessFactor: 1.24 },
];

export function classifySubAssembly14(spec: PartKinematicsSpec): SubAssembly14Id {
  const bind = spec.limbBinding;
  const side = (spec.mechaPos[0] || spec.truckPos[0]) < 0 ? -1 : 1;

  if (spec.group === 'six_wheels' || spec.spinRole === 'gear') {
    return 13;
  }
  if (bind === 'head') {
    return 4;
  }
  if (bind === 'leg_l' || bind === 'shin_l') {
    return 9;
  }
  if (bind === 'leg_r' || bind === 'shin_r') {
    return 10;
  }
  if (bind === 'forearm_l') {
    return 7;
  }
  if (bind === 'forearm_r') {
    return 8;
  }
  if (bind === 'arm_l') {
    return spec.isExteriorArmor ? 5 : 7;
  }
  if (bind === 'arm_r') {
    return spec.isExteriorArmor ? 6 : 8;
  }
  if (
    spec.group === 'chassis_legs_wings' &&
    (spec.name.includes('Wing') || spec.mechaPos[2] < -0.42)
  ) {
    return side < 0 ? 11 : 12;
  }
  if (spec.group === 'windshield_matrix') {
    if (!spec.isExteriorArmor) return 1;
    return side < 0 ? 2 : 3;
  }
  if (spec.group === 'grille_abdomen' && spec.mechaPos[1] < 3.45) {
    return 0;
  }
  return spec.isExteriorArmor ? (side < 0 ? 2 : 3) : 1;
}

// ============================================================================
// MODULE 1B: 3D Divergence-Free Curl-Noise KSI Molecular Fluid Solver (Zero-GC)
// ============================================================================

const curlGradScratch = new Float64Array(3);

function trigPotentialPsi(x: number, y: number, z: number, phase: number, comp: 0 | 1 | 2): number {
  if (comp === 0) {
    return (
      Math.sin(x * 1.35 + phase) * Math.cos(y * 1.15 - z * 0.95) +
      0.5 * Math.cos(y * 2.1 + z * 1.7 - phase * 0.7)
    );
  }
  if (comp === 1) {
    return (
      Math.sin(y * 1.25 - phase * 0.85) * Math.cos(z * 1.4 + x * 0.9) +
      0.5 * Math.sin(z * 2.05 - x * 1.65 + phase)
    );
  }
  return (
    Math.cos(z * 1.3 + phase * 1.1) * Math.sin(x * 1.2 + y * 1.05) +
    0.5 * Math.cos(x * 1.95 + y * 1.8 - phase * 0.6)
  );
}

/**
 * Computes analytical 3D divergence-free Curl-Noise velocity v_curl = curl(Psi),
 * satisfying div(v_curl) === 0 identically with zero heap allocations.
 */
export function sampleDivergenceFreeCurl3D(
  x: number,
  y: number,
  z: number,
  phase: number,
  outVec: Float64Array | [number, number, number]
): void {
  const eps = 0.025;
  const inv2Eps = 1 / (2 * eps);

  const dPsiZ_dy =
    (trigPotentialPsi(x, y + eps, z, phase, 2) - trigPotentialPsi(x, y - eps, z, phase, 2)) *
    inv2Eps;
  const dPsiY_dz =
    (trigPotentialPsi(x, y, z + eps, phase, 1) - trigPotentialPsi(x, y, z - eps, phase, 1)) *
    inv2Eps;

  const dPsiX_dz =
    (trigPotentialPsi(x, y, z + eps, phase, 0) - trigPotentialPsi(x, y, z - eps, phase, 0)) *
    inv2Eps;
  const dPsiZ_dx =
    (trigPotentialPsi(x + eps, y, z, phase, 2) - trigPotentialPsi(x - eps, y, z, phase, 2)) *
    inv2Eps;

  const dPsiY_dx =
    (trigPotentialPsi(x + eps, y, z, phase, 1) - trigPotentialPsi(x - eps, y, z, phase, 1)) *
    inv2Eps;
  const dPsiX_dy =
    (trigPotentialPsi(x, y + eps, z, phase, 0) - trigPotentialPsi(x, y - eps, z, phase, 0)) *
    inv2Eps;

  outVec[0] = dPsiZ_dy - dPsiY_dz;
  outVec[1] = dPsiX_dz - dPsiZ_dx;
  outVec[2] = dPsiY_dx - dPsiX_dy;
}

/**
 * Evaluates KSI Transformium Divergence-Free Curl-Noise Molecular Stream pose in-place.
 * - Geodesic wavefront propagation delay tau_i along vehicle/beast nose->tail & bottom->top
 * - Cubic Bezier macro-ribbon arc + 3D divergence-free curl swirl
 * - Strictly C^2 exact at p=0.000 (truckPos/truckRot) and p=1.000 (mechaPos/mechaRot)!
 */
export function evaluateCurlNoisePartPoseInPlace(
  spec: PartKinematicsSpec,
  globalProgress: number,
  elapsedSec: number,
  outPos: [number, number, number],
  outRot: [number, number, number]
): number {
  const p = clamp01Num(globalProgress);
  if (p <= 0.00001) {
    outPos[0] = spec.truckPos[0];
    outPos[1] = spec.truckPos[1];
    outPos[2] = spec.truckPos[2];
    outRot[0] = spec.truckRot[0];
    outRot[1] = spec.truckRot[1];
    outRot[2] = spec.truckRot[2];
    return 0;
  }
  if (p >= 0.99999) {
    outPos[0] = spec.mechaPos[0];
    outPos[1] = spec.mechaPos[1];
    outPos[2] = spec.mechaPos[2];
    outRot[0] = spec.mechaRot[0];
    outRot[1] = spec.mechaRot[1];
    outRot[2] = spec.mechaRot[2];
    return 1;
  }

  // Geodesic wavefront delay tau_i in [0.00, 0.34] from front-nose (+Z) to rear (-Z) & radial shell
  const zNorm = clamp01Num((2.8 - spec.truckPos[2]) / 5.8);
  const radNorm = clamp01Num(Math.hypot(spec.truckPos[0], spec.truckPos[1] - 1.1) / 2.6);
  const hashJitter = ((spec.id * 73) % 29) / 29;
  const tauStart = clampNum(zNorm * 0.24 + (1 - radNorm) * 0.06 + hashJitter * 0.04, 0.0, 0.34);
  const span = 0.64;
  const rawU = clamp01Num((p - tauStart) / span);
  const u = quinticHermite01(rawU);
  const om = 1 - u;

  const p0x = spec.truckPos[0];
  const p0y = spec.truckPos[1];
  const p0z = spec.truckPos[2];

  const p3x = spec.mechaPos[0];
  const p3y = spec.mechaPos[1];
  const p3z = spec.mechaPos[2];

  const sideSign = (p3x || p0x) < 0 ? -1 : 1;

  // Outward spiral Bezier control points C1 & C2 creating cohesive KSI magnetic ribbons
  const c1x = p0x + sideSign * (0.95 + radNorm * 0.55);
  const c1y = Math.max(0.45, p0y + 1.15);
  const c1z = p0z + 0.45;

  const c2x = p3x + sideSign * 0.85;
  const c2y = Math.max(0.55, p3y + 0.65);
  const c2z = p3z - 0.55;

  const b0 = om * om * om;
  const b1 = 3 * om * om * u;
  const b2 = 3 * om * u * u;
  const b3 = u * u * u;

  let bx = b0 * p0x + b1 * c1x + b2 * c2x + b3 * p3x;
  let by = b0 * p0y + b1 * c1y + b2 * c2y + b3 * p3y;
  let bz = b0 * p0z + b1 * c1z + b2 * c2z + b3 * p3z;

  // Modulate 3D divergence-free Curl-Noise strictly by C^2 bell window W(rawU; 0, 1) * W(p; 0, 1)
  const bell = bellWindow01(rawU, 0, 1) * bellWindow01(p, 0, 1);
  sampleDivergenceFreeCurl3D(
    bx * 0.75,
    by * 0.75,
    bz * 0.75,
    elapsedSec * 2.4 + (spec.id % 17) * 0.21,
    curlGradScratch
  );

  bx += curlGradScratch[0] * 0.58 * bell;
  by = Math.max(0.04, by + curlGradScratch[1] * 0.52 * bell);
  bz += curlGradScratch[2] * 0.58 * bell;

  outPos[0] = bx;
  outPos[1] = by;
  outPos[2] = bz;

  // Smooth rotational spin along magnetic flux stream settling cleanly to exact mechaRot
  const spinSwirl = bell * Math.PI * 1.35 * sideSign;
  outRot[0] = spec.truckRot[0] + (spec.mechaRot[0] - spec.truckRot[0]) * u + curlGradScratch[1] * 0.65 * bell;
  outRot[1] = spec.truckRot[1] + (spec.mechaRot[1] - spec.truckRot[1]) * u + spinSwirl;
  outRot[2] = spec.truckRot[2] + (spec.mechaRot[2] - spec.truckRot[2]) * u + curlGradScratch[0] * 0.65 * bell;

  return rawU;
}

// ============================================================================
// MODULE 4: World Road Physics Coupling V_road(t) (Eliminates Highway Moonwalking!)
// ============================================================================

export interface RoadCouplingInput {
  progress: number;
  currentRoadSpeedMps: number;
  altCruiseSpeedMps: number;
  fwdInput: number; // -1, 0, +1
  mechaWalkSpeedMps: number;
  mechaJetSkateCruise: boolean;
  jetpackBarrageActive: boolean;
  dt: number;
}

export interface RoadCouplingOutput {
  roadSpeedMps: number;
  wheelOmegaRadPerSec: number;
  brakingIntensity01: number;
  jetSkatePitchRad: number;
}

const DEFAULT_TIRE_RADIUS_M = 0.48;

/**
 * Solves smooth differential road velocity V_road(t):
 * - At t <= 0.02 (Vehicle/Beast Cruise): cruises at altCruiseSpeedMps (or throttle override),
 *   locking wheel angular velocity omega = V_road / R_tire (zero slip!).
 * - For t > 0.02 (Transforming or Upright Mecha): smoothly brakes highway scroll to 0.0 m/s
 *   (releasing tire smoke / brake hiss via brakingIntensity01) UNLESS the user holds W/S
 *   or enables `mechaJetSkateCruise` (in which case the mecha leans forward 18 deg in jet-skate posture!).
 */
export function stepRoadPhysicsCoupling(
  inp: RoadCouplingInput,
  out: RoadCouplingOutput
): RoadCouplingOutput {
  const p = clamp01Num(inp.progress);
  const dt = clampNum(inp.dt, 0.001, 0.25);
  let targetSpeed = 0.0;
  let dampingLambda = 5.2;
  let jetSkatePitch = 0.0;

  if (p <= 0.02) {
    targetSpeed = inp.fwdInput !== 0 ? inp.fwdInput * 28.0 : inp.altCruiseSpeedMps;
    dampingLambda = 4.6;
  } else if (p >= 0.86) {
    if (inp.jetpackBarrageActive) {
      targetSpeed = 16.0;
      jetSkatePitch = (14 * Math.PI) / 180;
    } else if (inp.mechaJetSkateCruise) {
      targetSpeed = inp.fwdInput !== 0 ? inp.fwdInput * 22.0 : 18.5;
      jetSkatePitch = (18 * Math.PI) / 180;
      dampingLambda = 5.0;
    } else if (inp.fwdInput !== 0) {
      targetSpeed = inp.fwdInput * inp.mechaWalkSpeedMps;
      dampingLambda = 6.2;
    } else {
      // Stationary upright mecha: strictly 0.0 m/s road speed (zero conveyor-belt moonwalking!)
      targetSpeed = 0.0;
      dampingLambda = 7.5;
    }
  } else {
    // Active transformation [0.02 < p < 0.86]: heavy ABS/hydraulic braking from cruise -> 0.0 m/s!
    const residualEnvelope = Math.pow(clamp01Num(1 - (p - 0.02) / 0.26), 2.2);
    targetSpeed = inp.altCruiseSpeedMps * residualEnvelope * 0.35;
    dampingLambda = 6.8;
  }

  const alpha = 1 - Math.exp(-dampingLambda * dt);
  let nextSpeed = inp.currentRoadSpeedMps + (targetSpeed - inp.currentRoadSpeedMps) * alpha;
  if (Math.abs(nextSpeed) < 0.04 && Math.abs(targetSpeed) < 0.01) {
    nextSpeed = 0.0;
  }

  const decelMps2 = Math.max(0, (inp.currentRoadSpeedMps - nextSpeed) / dt);
  const tireGroundContact = 1 - clamp01Num((p - 0.02) / 0.24);

  out.roadSpeedMps = nextSpeed;
  out.wheelOmegaRadPerSec = (nextSpeed / DEFAULT_TIRE_RADIUS_M) * tireGroundContact;
  out.brakingIntensity01 = clamp01Num((decelMps2 - 2.5) / 18.0) * clamp01Num(1 - p * 1.4);
  out.jetSkatePitchRad = jetSkatePitch * clamp01Num((p - 0.82) / 0.16);
  return out;
}

// ============================================================================
// MODULE 5: Real-Time FEA Von Mises Stress & Scientific Colormaps (Zero-GC)
// ============================================================================

/**
 * Computes real-time equivalent Von Mises structural stress sigma_i(t) in [0, 850] MPa:
 * - Hinge torsion & actuator bending peak during active sub-assembly linkage motion
 * - Gravity static load concentrates in ankles, tibia, knees & pelvic bearing at t -> 1
 * - Heavy latch impact transient spikes at [0.88, 0.98]
 * - Raycast click harmonic impulse adds localized resonance stress
 */
export function computePartVonMisesStressMpa(
  spec: PartKinematicsSpec,
  subAsmId: SubAssembly14Id,
  localT: number,
  globalProgress: number,
  dpDtAbs: number,
  clickImpulse01: number
): number {
  const meta = SUB_ASSEMBLY_14_META[subAsmId];
  const p = clamp01Num(globalProgress);

  // 1. Static gravitational bearing load (higher on lower legs, ankles & pelvis in mecha stance)
  const heightLoad = clamp01Num((3.6 - spec.mechaPos[1]) / 3.6);
  const staticBearingMpa = (28 + heightLoad * 145 * p) * meta.stiffnessFactor;

  // 2. Dynamic kinematic linkage shear & hinge torque during active folding window
  const activeBell = Math.sin(Math.PI * clamp01Num(localT));
  const velocityBoost = 0.45 + Math.min(1.6, dpDtAbs * 1.8);
  const linkageTorqueMpa = activeBell * activeBell * 360 * velocityBoost * meta.stiffnessFactor;

  // 3. Phase-3 armor latch slam shockwave (0.88 .. 0.99)
  const latchBell = bellWindow01(p, 0.86, 0.995);
  const latchShockMpa = latchBell * (spec.isExteriorArmor ? 235 : 165);

  // 4. Interactive raycast probe impulse
  const probeMpa = clamp01Num(clickImpulse01) * 380;

  return clampNum(staticBearingMpa + linkageTorqueMpa + latchShockMpa + probeMpa, 12, 850);
}

/**
 * Evaluates Viridis, Inferno, or Google Turbo scientific colormaps into `outRgb` [0..1]
 * with zero heap allocations.
 */
export function sampleScientificColormap(
  norm01: number,
  colormap: FeaColormapId,
  outRgb: [number, number, number] | Float32Array
): void {
  const x = clamp01Num(norm01);
  if (colormap === 'turbo') {
    // Polynomial approximation to Anton Mikhailov's Turbo colormap
    const r = clamp01Num(0.13572 + x * (4.61539 + x * (-42.6603 + x * (132.131 - x * 152.942 + x * x * 59.286))));
    const g = clamp01Num(0.09140 + x * (2.19418 + x * (4.84296 + x * (-14.1850 + x * 4.27729 + x * x * 2.82956))));
    const b = clamp01Num(0.10667 + x * (12.6419 + x * (-60.5820 + x * (110.362 - x * 89.9031 + x * x * 27.3482))));
    outRgb[0] = r;
    outRgb[1] = g;
    outRgb[2] = b;
    return;
  }
  if (colormap === 'inferno') {
    outRgb[0] = clamp01Num(Math.pow(x, 0.58) * 1.12);
    outRgb[1] = clamp01Num(Math.pow(Math.max(0, x - 0.22) / 0.78, 1.35));
    outRgb[2] = clamp01Num(
      x < 0.55 ? 0.12 + Math.sin((x / 0.55) * Math.PI * 0.85) * 0.62 : (x - 0.55) / 0.45 * 0.75 + 0.18
    );
    return;
  }
  // Viridis (#440154 -> #21918c -> #fde725)
  outRgb[0] = clamp01Num(0.267 + x * (-0.08 + x * (1.15 - x * 0.34)));
  outRgb[1] = clamp01Num(0.005 + x * (1.02 - x * 0.12));
  outRgb[2] = clamp01Num(0.329 + Math.sin(x * Math.PI * 0.88) * 0.36 - x * 0.18);
}

// ============================================================================
// MODULE 5D: Zero-GC Multibody Dynamics Telemetry Ring Buffer (CoM, ZMP, Ek, L)
// ============================================================================

export const TELEMETRY_RING_CAPACITY = 160;
export const TACTICAL_JOINT_COUNT = 8;

export interface TacticalJointSpec {
  slot: number;
  subAsmId: SubAssembly14Id;
  code: string;
  zhName: string;
  railSide: 'left' | 'right';
}

export const TACTICAL_JOINT_SPECS: readonly TacticalJointSpec[] = [
  { slot: 0, subAsmId: 4, code: 'JNT-HD', zhName: '头雕传感枢', railSide: 'left' },
  { slot: 1, subAsmId: 5, code: 'JNT-SL', zhName: '左肩回转轴', railSide: 'left' },
  { slot: 2, subAsmId: 7, code: 'JNT-AL', zhName: '左前臂驱动', railSide: 'left' },
  { slot: 3, subAsmId: 9, code: 'JNT-LL', zhName: '左股胫液压', railSide: 'left' },
  { slot: 4, subAsmId: 6, code: 'JNT-SR', zhName: '右肩回转轴', railSide: 'right' },
  { slot: 5, subAsmId: 8, code: 'JNT-AR', zhName: '右前臂驱动', railSide: 'right' },
  { slot: 6, subAsmId: 0, code: 'JNT-PV', zhName: '核心骨盆盘', railSide: 'right' },
  { slot: 7, subAsmId: 10, code: 'JNT-LR', zhName: '右股胫液压', railSide: 'right' },
];

export interface SubAssemblyJointSampleLike {
  x?: number;
  y?: number;
  z?: number;
  cx?: number;
  cy?: number;
  cz?: number;
  vx: number;
  vy: number;
  vz: number;
  partCount?: number;
}

export class MultibodyTelemetryRingBuffer {
  public readonly ekHistory = new Float32Array(TELEMETRY_RING_CAPACITY);
  public readonly angMomHistory = new Float32Array(TELEMETRY_RING_CAPACITY);
  public readonly frameMsHistory = new Float32Array(TELEMETRY_RING_CAPACITY);
  public readonly stressPeakHistory = new Float32Array(TELEMETRY_RING_CAPACITY);

  // Zero-GC Real-Time 3D Joint Coordinate & Ring-Buffer History Arrays
  public readonly jointWorldPos = new Float32Array(TACTICAL_JOINT_COUNT * 3);
  public readonly jointSpeedMps = new Float32Array(TACTICAL_JOINT_COUNT);
  public readonly jointActiveFlags = new Uint8Array(TACTICAL_JOINT_COUNT);
  public readonly jointPartCounts = new Int32Array(TACTICAL_JOINT_COUNT);
  public readonly jointWorldHistory = new Float32Array(
    TELEMETRY_RING_CAPACITY * TACTICAL_JOINT_COUNT * 3
  );

  public writeCursor = 0;
  public sampleCount = 0;
  public jointSampleWriteCount = 0;
  public activeJointCount = 0;
  public peakJointSlot = 0;
  public peakJointSpeedMps = 0;

  // Latest instantaneous physical observables
  public comX = 0;
  public comY = 1.2;
  public comZ = 0;
  public zmpX = 0;
  public zmpZ = 0;
  public kineticEnergyKJ = 0;
  public angularMomentumKNms = 0;
  public peakStressMpa = 85;
  public frameTimeMs = 16.6;
  public activePartCount = 2480;
  public bboxLenM = 6.2;
  public bboxWidM = 2.6;
  public bboxHeiM = 3.1;

  private prevComVx = 0;
  private prevComVz = 0;
  private prevComX = 0;
  private prevComZ = 0;
  private primed = false;

  public pushFrameSample(
    comX: number,
    comY: number,
    comZ: number,
    kineticEnergyKJ: number,
    angularMomentumKNms: number,
    peakStressMpa: number,
    frameTimeMs: number,
    bboxWidM: number,
    bboxHeiM: number,
    bboxLenM: number,
    dt: number
  ): void {
    const safeDt = Math.max(0.004, dt);
    const g = 9.81;

    if (!this.primed) {
      this.prevComX = comX;
      this.prevComZ = comZ;
      this.prevComVx = 0;
      this.prevComVz = 0;
      this.primed = true;
    }

    const vx = (comX - this.prevComX) / safeDt;
    const vz = (comZ - this.prevComZ) / safeDt;
    const ax = clampNum((vx - this.prevComVx) / safeDt, -28, 28);
    const az = clampNum((vz - this.prevComVz) / safeDt, -28, 28);

    this.prevComX = comX;
    this.prevComZ = comZ;
    this.prevComVx = vx;
    this.prevComVz = vz;

    // Zero-Moment Point (ZMP): x_zmp = x_com - (z_height / g) * x_ddot_com
    const effectiveH = Math.max(0.35, comY);
    this.comX = comX;
    this.comY = comY;
    this.comZ = comZ;
    this.zmpX = clampNum(comX - (effectiveH / g) * ax * 0.18, -1.6, 1.6);
    this.zmpZ = clampNum(comZ - (effectiveH / g) * az * 0.18, -1.6, 1.6);

    this.kineticEnergyKJ = kineticEnergyKJ;
    this.angularMomentumKNms = angularMomentumKNms;
    this.peakStressMpa = peakStressMpa;
    this.frameTimeMs = frameTimeMs;
    this.bboxWidM = bboxWidM;
    this.bboxHeiM = bboxHeiM;
    this.bboxLenM = bboxLenM;

    const idx = this.writeCursor;
    this.ekHistory[idx] = kineticEnergyKJ;
    this.angMomHistory[idx] = angularMomentumKNms;
    this.frameMsHistory[idx] = frameTimeMs;
    this.stressPeakHistory[idx] = peakStressMpa;

    this.writeCursor = (idx + 1) % TELEMETRY_RING_CAPACITY;
    if (this.sampleCount < TELEMETRY_RING_CAPACITY) {
      this.sampleCount++;
    }
  }

  /**
   * Zero-GC world-space 3D coordinate & velocity mapping for the 8 active mechanical joints.
   * Writes into both instantaneous `jointWorldPos` and ring-buffer `jointWorldHistory` aligned to the latest frame slot.
   */
  public pushJointSamplesFromMatrixWorld(
    subAsmSamples: ReadonlyArray<SubAssemblyJointSampleLike>,
    matrixWorldElements: ArrayLike<number>,
    roadSpeedZ = 0
  ): void {
    const m0 = matrixWorldElements[0] ?? 1;
    const m1 = matrixWorldElements[1] ?? 0;
    const m2 = matrixWorldElements[2] ?? 0;
    const m4 = matrixWorldElements[4] ?? 0;
    const m5 = matrixWorldElements[5] ?? 1;
    const m6 = matrixWorldElements[6] ?? 0;
    const m8 = matrixWorldElements[8] ?? 0;
    const m9 = matrixWorldElements[9] ?? 0;
    const m10 = matrixWorldElements[10] ?? 1;
    const m12 = matrixWorldElements[12] ?? 0;
    const m13 = matrixWorldElements[13] ?? 0;
    const m14 = matrixWorldElements[14] ?? 0;

    const ringIdx =
      this.sampleCount > 0
        ? (this.writeCursor + TELEMETRY_RING_CAPACITY - 1) % TELEMETRY_RING_CAPACITY
        : this.writeCursor;
    const ringBase = ringIdx * TACTICAL_JOINT_COUNT * 3;

    let activeCount = 0;
    let maxSpd = -1;
    let maxSlot = 0;

    for (let slot = 0; slot < TACTICAL_JOINT_COUNT; slot++) {
      const spec = TACTICAL_JOINT_SPECS[slot];
      const smp = subAsmSamples[spec.subAsmId];
      const base3 = slot * 3;
      const pCount = smp ? (smp.partCount ?? 1) : 0;
      if (!smp || pCount <= 0) {
        this.jointActiveFlags[slot] = 0;
        this.jointPartCounts[slot] = 0;
        this.jointSpeedMps[slot] = 0;
        continue;
      }

      const cx = smp.cx ?? smp.x ?? 0;
      const cy = smp.cy ?? smp.y ?? 0;
      const cz = smp.cz ?? smp.z ?? 0;
      const wx = m0 * cx + m4 * cy + m8 * cz + m12;
      const wy = m1 * cx + m5 * cy + m9 * cz + m13;
      const wz = m2 * cx + m6 * cy + m10 * cz + m14;

      const svx = smp.vx ?? 0;
      const svy = smp.vy ?? 0;
      const svz = smp.vz ?? 0;
      const wvx = m0 * svx + m4 * svy + m8 * svz;
      const wvy = m1 * svx + m5 * svy + m9 * svz;
      const wvz = m2 * svx + m6 * svy + m10 * svz + roadSpeedZ;
      const speed = Math.hypot(wvx, wvy, wvz);

      this.jointWorldPos[base3] = wx;
      this.jointWorldPos[base3 + 1] = wy;
      this.jointWorldPos[base3 + 2] = wz;
      this.jointSpeedMps[slot] = speed;
      this.jointActiveFlags[slot] = 1;
      this.jointPartCounts[slot] = pCount;

      this.jointWorldHistory[ringBase + base3] = wx;
      this.jointWorldHistory[ringBase + base3 + 1] = wy;
      this.jointWorldHistory[ringBase + base3 + 2] = wz;

      activeCount++;
      if (speed > maxSpd) {
        maxSpd = speed;
        maxSlot = slot;
      }
    }

    this.activeJointCount = activeCount;
    this.peakJointSlot = maxSlot;
    this.peakJointSpeedMps = Math.max(0, maxSpd);
    this.jointSampleWriteCount++;
  }

  public readJointWorldPos(
    slot: number,
    out: Float32Array | [number, number, number]
  ): boolean {
    if (slot < 0 || slot >= TACTICAL_JOINT_COUNT || this.jointActiveFlags[slot] === 0) {
      out[0] = 0;
      out[1] = 0;
      out[2] = 0;
      return false;
    }
    const base3 = slot * 3;
    out[0] = this.jointWorldPos[base3];
    out[1] = this.jointWorldPos[base3 + 1];
    out[2] = this.jointWorldPos[base3 + 2];
    return true;
  }

  public readJointHistoryPos(
    slot: number,
    stepsBack: number,
    out: Float32Array | [number, number, number]
  ): boolean {
    if (
      slot < 0 ||
      slot >= TACTICAL_JOINT_COUNT ||
      stepsBack < 0 ||
      this.jointSampleWriteCount === 0
    ) {
      out[0] = 0;
      out[1] = 0;
      out[2] = 0;
      return false;
    }
    const latestIdx =
      this.sampleCount > 0
        ? (this.writeCursor + TELEMETRY_RING_CAPACITY - 1) % TELEMETRY_RING_CAPACITY
        : this.writeCursor;
    const histIdx =
      (latestIdx - (stepsBack % TELEMETRY_RING_CAPACITY) + TELEMETRY_RING_CAPACITY) %
      TELEMETRY_RING_CAPACITY;
    const base3 = histIdx * TACTICAL_JOINT_COUNT * 3 + slot * 3;
    out[0] = this.jointWorldHistory[base3];
    out[1] = this.jointWorldHistory[base3 + 1];
    out[2] = this.jointWorldHistory[base3 + 2];
    return true;
  }
}

// ============================================================================
// MODULE 6A: Safe-Viewport Asymmetric Frustum Camera Framing (Zero Head Clipping!)
// ============================================================================

export interface SafeViewportMargins {
  topRatio: number; // e.g. 0.17 for top HUD bar
  bottomRatio: number; // e.g. 0.22 for bottom scrubber & stunt dock
  rightRatio: number; // e.g. 0.23 when [⚙️ 工程实验舱] drawer is open, 0.0 when closed
}

export interface SafeCameraFramingResult {
  extraPullbackDist: number;
  targetLiftY: number;
  targetShiftX: number;
}

/**
 * Computes camera pullback distance and asymmetric target offset from live 3D bounding box
 * so 100% of the mecha/beast (from toes to tallest crest/wings) sits cleanly inside the
 * unobstructed Safe Viewport between top HUD, bottom dock, and collapsible right Lab Drawer!
 */
export function computeSafeViewportCameraFraming(
  bboxMinY: number,
  bboxMaxY: number,
  bboxSpanX: number,
  bboxSpanZ: number,
  fovDeg: number,
  aspect: number,
  margins: SafeViewportMargins,
  out: SafeCameraFramingResult
): SafeCameraFramingResult {
  const height = Math.max(1.8, bboxMaxY - bboxMinY);
  const midY = 0.5 * (bboxMinY + bboxMaxY);
  const maxHorizSpan = Math.max(2.2, Math.max(bboxSpanX, bboxSpanZ * 0.85));
  const safeVertFrac = Math.max(0.36, 1.0 - margins.topRatio - margins.bottomRatio - 0.06);
  const safeHorizFrac = Math.max(0.50, 1.0 - margins.rightRatio - 0.06);

  const halfFovRad = ((fovDeg * Math.PI) / 180) * 0.5;
  const tanHalfV = Math.max(0.25, Math.tan(halfFovRad));
  const tanHalfH = Math.max(0.25, tanHalfV * Math.max(0.8, aspect));

  const reqDistV = (height * 0.56) / (tanHalfV * safeVertFrac);
  const reqDistH = (maxHorizSpan * 0.54) / (tanHalfH * safeHorizFrac);
  const reqDist = Math.max(reqDistV, reqDistH);

  // Baseline hero camera sits ~10.6..14.0m away; add generous positive pullback whenever tall crests/ears or HUD margins demand it
  out.extraPullbackDist = clampNum(reqDist - 10.6, 0.0, 9.8);

  // Shift lookAt target vertically so model centers cleanly inside the unobstructed band BELOW top HUD and ABOVE bottom dock:
  // When topRatio > bottomRatio (e.g. expanded top-left roster), vertAsymmetry < 0 -> targetLiftY > 0 -> camera looks higher -> model shifts DOWN on screen away from top HUD!
  const vertAsymmetry = margins.bottomRatio - margins.topRatio;
  const tallCrownLift = Math.max(0, midY - 2.90) * 0.72;
  out.targetLiftY = -vertAsymmetry * height * 0.58 + tallCrownLift;

  // When right drawer (`330px`) is open, shift lookAt slightly right (+X in camera space) so mecha shifts left into open viewport!
  out.targetShiftX = margins.rightRatio * maxHorizSpan * 0.52;
  return out;
}

// ============================================================================
// 8. VISUAL 'GEAR RATIO' JOINT-CLUSTER STRESS-DISPLACEMENT TELEMETRY
// ============================================================================

/** Proximal core/shoulder drive actuators: JNT-PV (slot 6), JNT-SL (slot 1), JNT-SR (slot 4) */
export const DRIVE_CLUSTER_SLOTS = [6, 1, 4] as const;
/** Distal limb/head effector actuators: JNT-HD (slot 0), JNT-AL (slot 2), JNT-AR (slot 5), JNT-LL (slot 3), JNT-LR (slot 7) */
export const DISTAL_CLUSTER_SLOTS = [0, 2, 5, 3, 7] as const;

export interface JointClusterGearRatioTelemetry {
  forgeSpeedMult: number;
  baseGearRatio: number;
  effectiveGearRatio: number;
  stressDisplacementRatio: number;
  driveClusterDispMm: number;
  distalClusterDispMm: number;
  activeDriveJoints: number;
  activeDistalJoints: number;
  peakStressMpa: number;
  sunGearDeg: number;
  planetGearDeg: number;
  regimeLabel: string;
}

export function createDefaultGearRatioTelemetry(
  forgeSpeedMult = 1.0
): JointClusterGearRatioTelemetry {
  const clampedMult = clampNum(forgeSpeedMult, 0.1, 4.0);
  const baseRatio = Number((1.0 / clampedMult).toFixed(2));
  return {
    forgeSpeedMult: clampedMult,
    baseGearRatio: baseRatio,
    effectiveGearRatio: baseRatio,
    stressDisplacementRatio: Number((Math.pow(baseRatio, 0.35) * 1.12).toFixed(2)),
    driveClusterDispMm: 0.42,
    distalClusterDispMm: 0.48,
    activeDriveJoints: 3,
    activeDistalJoints: 5,
    peakStressMpa: 48.0,
    sunGearDeg: 0,
    planetGearDeg: 0,
    regimeLabel:
      clampedMult <= 0.25
        ? '高扭慢放减速'
        : clampedMult <= 0.75
          ? '双级扭矩耦合'
          : '直驱高速啮合',
  };
}

const _gearCurrPos: [number, number, number] = [0, 0, 0];
const _gearPrevPos: [number, number, number] = [0, 0, 0];

/**
 * Zero-GC calculation of mechanical Gear Ratio & Stress-Displacement Ratio between
 * proximal Drive Joint Cluster (pelvis + shoulder pivots) and Distal Effector Cluster
 * (forearms, shins, head) scaled by current `forgeSpeedMult`.
 */
export function computeJointClusterGearRatioTelemetry(
  ringBuf: MultibodyTelemetryRingBuffer,
  forgeSpeedMult: number,
  prevSunDeg: number,
  dt: number,
  out: JointClusterGearRatioTelemetry
): JointClusterGearRatioTelemetry {
  const safeMult = clampNum(Number.isFinite(forgeSpeedMult) ? forgeSpeedMult : 1.0, 0.1, 4.0);
  const safeDt = clampNum(Number.isFinite(dt) ? dt : 1 / 60, 0.001, 0.1);
  const baseGearRatio = 1.0 / safeMult;

  const hasHistory = ringBuf.sampleCount >= 2 && ringBuf.jointSampleWriteCount >= 2;
  let driveDispSumM = 0;
  let activeDrive = 0;
  for (let i = 0; i < DRIVE_CLUSTER_SLOTS.length; i++) {
    const slot = DRIVE_CLUSTER_SLOTS[i];
    const isAct = ringBuf.jointActiveFlags[slot] > 0;
    if (isAct) activeDrive++;
    const rawSpd = ringBuf.jointSpeedMps[slot];
    let stepM = (Number.isFinite(rawSpd) ? rawSpd : 0) * safeDt * 0.35;
    if (hasHistory) {
      ringBuf.readJointWorldPos(slot, _gearCurrPos);
      ringBuf.readJointHistoryPos(slot, 1, _gearPrevPos);
      const dx = _gearCurrPos[0] - _gearPrevPos[0];
      const dy = _gearCurrPos[1] - _gearPrevPos[1];
      const dz = _gearCurrPos[2] - _gearPrevPos[2];
      stepM = Math.max(stepM, Math.hypot(dx, dy, dz));
    }
    driveDispSumM += stepM * (isAct ? 1.0 : 0.35);
  }

  let distalDispSumM = 0;
  let activeDistal = 0;
  for (let i = 0; i < DISTAL_CLUSTER_SLOTS.length; i++) {
    const slot = DISTAL_CLUSTER_SLOTS[i];
    const isAct = ringBuf.jointActiveFlags[slot] > 0;
    if (isAct) activeDistal++;
    const rawSpd = ringBuf.jointSpeedMps[slot];
    let stepM = (Number.isFinite(rawSpd) ? rawSpd : 0) * safeDt * 0.35;
    if (hasHistory) {
      ringBuf.readJointWorldPos(slot, _gearCurrPos);
      ringBuf.readJointHistoryPos(slot, 1, _gearPrevPos);
      const dx = _gearCurrPos[0] - _gearPrevPos[0];
      const dy = _gearCurrPos[1] - _gearPrevPos[1];
      const dz = _gearCurrPos[2] - _gearPrevPos[2];
      stepM = Math.max(stepM, Math.hypot(dx, dy, dz));
    }
    distalDispSumM += stepM * (isAct ? 1.0 : 0.35);
  }

  const driveDispMm = (driveDispSumM / DRIVE_CLUSTER_SLOTS.length) * 1000.0;
  const distalDispMm = (distalDispSumM / DISTAL_CLUSTER_SLOTS.length) * 1000.0;

  // Kinematic displacement amplification between distal effectors and proximal drive pivots
  const kinematicAmp = clampNum((distalDispMm + 0.38) / (driveDispMm + 0.38), 0.48, 3.65);

  // Stress compliance amplification from live multibody Von Mises peak stress (20..480 MPa)
  const stressMpa = clampNum(ringBuf.peakStressMpa || 48.0, 20.0, 480.0);
  const stressLoadFactor = 1.0 + (stressMpa - 20.0) / 380.0;

  // Effective reduction gear ratio & combined mechanical stress-displacement ratio
  const effectiveGearRatio = baseGearRatio * (0.86 + 0.14 * stressLoadFactor);
  const stressDisplacementRatio =
    kinematicAmp * stressLoadFactor * Math.pow(baseGearRatio, 0.38);

  const angularRateDegPerSec =
    88.0 * clampNum(safeMult, 0.14, 3.0) * (1.0 + clampNum(ringBuf.peakJointSpeedMps, 0, 14) * 0.08);
  const nextSunDeg = (prevSunDeg + safeDt * angularRateDegPerSec) % 360.0;
  const nextPlanetDeg = (-nextSunDeg * Math.min(effectiveGearRatio, 7.5)) % 360.0;

  out.forgeSpeedMult = Number(safeMult.toFixed(2));
  out.baseGearRatio = Number(baseGearRatio.toFixed(2));
  out.effectiveGearRatio = Number(effectiveGearRatio.toFixed(2));
  out.stressDisplacementRatio = Number(stressDisplacementRatio.toFixed(2));
  out.driveClusterDispMm = Number(driveDispMm.toFixed(2));
  out.distalClusterDispMm = Number(distalDispMm.toFixed(2));
  out.activeDriveJoints = activeDrive;
  out.activeDistalJoints = activeDistal;
  out.peakStressMpa = Number(stressMpa.toFixed(1));
  out.sunGearDeg = nextSunDeg;
  out.planetGearDeg = nextPlanetDeg;
  out.regimeLabel =
    safeMult <= 0.25
      ? '高扭慢放减速'
      : safeMult <= 0.75
        ? '双级扭矩耦合'
        : '直驱高速啮合';
  return out;
}

// ============================================================================
// MODULE 6: VELOCITY-DRIVEN TRANSFORMATION MOTION BLUR SOLVER (ZERO-GC)
// ============================================================================

export interface TransformationMotionBlurInput {
  /** User setting from EngineeringLabState.motionBlur [0..1] */
  motionBlurSetting: number;
  /** Instantaneous transformation velocity |dp/dt| (1/s), peaking during fast morphs */
  transformRatePerSec: number;
  /** Camera angular sweep velocity (rad/s) */
  cameraAngularSpeedRadPerSec: number;
  /** Actor forward cruise / sprint speed (m/s) */
  forwardSpeedMps: number;
  /** Combat / stunt burst intensity [0..1] */
  actionBurst01: number;
  /** True when Bullet-Time 1000fps phantom shutter is active */
  bulletTimeActive: boolean;
}

export interface TransformationMotionBlurOutput {
  /** Final normalized GPU post-process blur intensity [0..1] */
  effectiveStrength01: number;
  /** Blend between radial speed-zoom (1) and directional camera shear (0) */
  radialWeight01: number;
  /** Equivalent IMAX rotary shutter angle readout (0°..360°) */
  shutterAngleDeg: number;
}

export function createTransformationMotionBlurOutput(): TransformationMotionBlurOutput {
  return {
    effectiveStrength01: 0,
    radialWeight01: 0,
    shutterAngleDeg: 0,
  };
}

/**
 * Pure, deterministic velocity-to-shutter-blur response curve for high-velocity
 * Cybertronian transformations, aerial dives, and combat bursts.
 */
export function computeTransformationMotionBlurInPlace(
  input: TransformationMotionBlurInput,
  out: TransformationMotionBlurOutput
): TransformationMotionBlurOutput {
  const setting = clamp01Num(input.motionBlurSetting);
  if (setting <= 0.001) {
    out.effectiveStrength01 = 0;
    out.radialWeight01 = 0;
    out.shutterAngleDeg = 0;
    return out;
  }

  // Transformation velocity is the primary driver of high-speed radial kinetic streaks
  const transformVel01 = clamp01Num(Math.abs(input.transformRatePerSec) / 0.85);
  const camSweep01 = clamp01Num(Math.abs(input.cameraAngularSpeedRadPerSec) / 2.4);
  const cruiseVel01 = clamp01Num((Math.abs(input.forwardSpeedMps) - 10.0) / 18.0);
  const burst01 = clamp01Num(input.actionBurst01);

  // Combine velocity signals: transformation speed dominates, supplemented by stunts, camera pans, and high-speed cruise
  const rawKinetic = clamp01Num(
    transformVel01 * 0.92 + burst01 * 0.52 + camSweep01 * 0.42 + cruiseVel01 * 0.24
  );

  // Phantom high-speed shutter during Bullet-Time freezes shards crisply (~35% residual blur)
  const bulletFactor = input.bulletTimeActive ? 0.35 : 1.0;

  out.effectiveStrength01 = clamp01Num(rawKinetic * setting * bulletFactor);
  // Radial zoom blur dominates during transformations & forward surges; directional blur dominates during camera sweeps
  const radialNumerator = transformVel01 * 0.85 + cruiseVel01 * 0.55 + burst01 * 0.55 + 0.12;
  const dirNumerator = camSweep01 * 0.95 + 0.12;
  out.radialWeight01 = clamp01Num(radialNumerator / (radialNumerator + dirNumerator));
  out.shutterAngleDeg = Math.round(setting * 360 * bulletFactor);
  return out;
}



