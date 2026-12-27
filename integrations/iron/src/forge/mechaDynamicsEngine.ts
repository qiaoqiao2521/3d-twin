/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Multi-Body Mecha Hierarchical FK/IK, Hinged Sub-Assembly Folding & Second-Order Spring Dynamics Engine
 * (`src/forge/mechaDynamicsEngine.ts`)
 *
 * Dedicated dynamics upgrade for the Batch-1 Flagship Quad:
 *  1. `optimus`    — Heroic V-Frame Commander (Cab-Chest Gullwing, Suspension Pitch/Roll, Articulated Greatsword FK)
 *  2. `spider`     — Arachnid Queen (8-Segment Articulated Dorsal Spears, Tiptoe Spring, Twin Chelicerae Daggers)
 *  3. `b_whale`    — Abyssal Dreadnought (Hydrodynamic Buoyancy & Drag, Split Jaw-Dome Shields, Twin Depth-Hammers)
 *  4. `b_scorpion` — Desert Heavy-Crusher (True 9-Segment Kinematic Overhead Stinger Chain + Rotating Crusher Pincers)
 *
 * Zero-GC design: all per-part and per-frame evaluators mutate pre-allocated scratch structs in place.
 */

import type { CybertronCharacterId } from './forgeCharacters';
import {
  clamp01,
  smoothstep,
  type PartKinematicsSpec,
  type SignatureGroupId,
} from './forgeKinematics';
import { SKY_SOVEREIGN_PIVOTS, skyDragonPartRole } from './skyDragonBody';
import { FUTURIST_BEE_PIVOTS } from './futuristBumblebeeSculpt';

export type PartLimbBinding = PartKinematicsSpec['limbBinding'];

export type FlagshipFourId = 'optimus' | 'spider' | 'b_whale' | 'b_scorpion';
export type FlagshipBatch2Id = 'bumblebee' | 'grimlock' | 'skydragon' | 'devastator';
export type FlagshipCharacterId = FlagshipFourId | FlagshipBatch2Id;

export const FLAGSHIP_FOUR_IDS: readonly FlagshipFourId[] = [
  'optimus',
  'spider',
  'b_whale',
  'b_scorpion',
] as const;

export const FLAGSHIP_BATCH2_IDS: readonly FlagshipBatch2Id[] = [
  'bumblebee',
  'grimlock',
  'skydragon',
  'devastator',
] as const;

export const FLAGSHIP_EIGHT_IDS: readonly FlagshipCharacterId[] = [
  ...FLAGSHIP_FOUR_IDS,
  ...FLAGSHIP_BATCH2_IDS,
] as const;

export function isFlagshipFourCharacter(id: CybertronCharacterId): id is FlagshipFourId {
  return id === 'optimus' || id === 'spider' || id === 'b_whale' || id === 'b_scorpion';
}

export function isFlagshipCharacter(id: CybertronCharacterId): id is FlagshipCharacterId {
  return (
    id === 'optimus' ||
    id === 'spider' ||
    id === 'b_whale' ||
    id === 'b_scorpion' ||
    id === 'bumblebee' ||
    id === 'grimlock' ||
    id === 'skydragon' ||
    id === 'devastator'
  );
}

// ============================================================================
// 1. SECOND-ORDER SPRING-DAMPER DYNAMICS (Unconditionally Stable Sub-Stepped)
// ============================================================================

export class SecondOrderSpring1D {
  public value: number;
  public velocity = 0;
  private freqHz: number;
  private zeta: number;

  constructor(initialValue = 0, freqHz = 3.2, dampingRatio = 0.52) {
    this.value = initialValue;
    this.freqHz = Math.max(0.25, freqHz);
    this.zeta = Math.max(0.05, dampingRatio);
  }

  public configure(freqHz: number, dampingRatio: number): void {
    this.freqHz = Math.max(0.25, freqHz);
    this.zeta = Math.max(0.05, dampingRatio);
  }

  public reset(val = 0): void {
    this.value = val;
    this.velocity = 0;
  }

  public impulse(dv: number): void {
    this.velocity += dv;
  }

  public step(target: number, dt: number): number {
    const safeDt = Math.min(0.25, Math.max(0, dt));
    if (safeDt <= 1e-6) return this.value;
    // Sub-step so stiff springs remain unconditionally stable even at 4fps software-WebGL pacing
    const steps = Math.max(1, Math.ceil(safeDt / 0.012));
    const h = safeDt / steps;
    const omega = 2 * Math.PI * this.freqHz;
    const k = omega * omega;
    const c = 2 * this.zeta * omega;

    let x = this.value;
    let v = this.velocity;
    for (let i = 0; i < steps; i++) {
      const accel = -k * (x - target) - c * v;
      v += accel * h;
      x += v * h;
    }
    this.value = x;
    this.velocity = v;
    return x;
  }
}

export class SecondOrderSpring3D {
  public readonly x: SecondOrderSpring1D;
  public readonly y: SecondOrderSpring1D;
  public readonly z: SecondOrderSpring1D;

  constructor(freqHz = 3.0, dampingRatio = 0.55) {
    this.x = new SecondOrderSpring1D(0, freqHz, dampingRatio);
    this.y = new SecondOrderSpring1D(0, freqHz, dampingRatio);
    this.z = new SecondOrderSpring1D(0, freqHz, dampingRatio);
  }

  public reset(vx = 0, vy = 0, vz = 0): void {
    this.x.reset(vx);
    this.y.reset(vy);
    this.z.reset(vz);
  }

  public impulse(ix: number, iy: number, iz: number): void {
    this.x.impulse(ix);
    this.y.impulse(iy);
    this.z.impulse(iz);
  }

  public step(tx: number, ty: number, tz: number, dt: number): void {
    this.x.step(tx, dt);
    this.y.step(ty, dt);
    this.z.step(tz, dt);
  }
}

// ============================================================================
// 2. ANATOMICAL JOINT RIG SPECIFICATIONS (Per-Character Exact Pivots)
// ============================================================================

export interface CharacterAnatomicalRigSpec {
  pelvisPivot: readonly [number, number, number];
  waistPivot: readonly [number, number, number];
  neckPivot: readonly [number, number, number];
  shoulderR: readonly [number, number, number];
  elbowR: readonly [number, number, number];
  wristR: readonly [number, number, number];
  shoulderL: readonly [number, number, number];
  elbowL: readonly [number, number, number];
  wristL: readonly [number, number, number];
  hipR: readonly [number, number, number];
  kneeR: readonly [number, number, number];
  ankleR: readonly [number, number, number];
  hipL: readonly [number, number, number];
  kneeL: readonly [number, number, number];
  ankleL: readonly [number, number, number];
  /** Minimum world Y floor in Mecha stance (0 on land, negative allowed only in deep-sea hover) */
  allowSubmergedY: boolean;
}

export const FLAGSHIP_ANATOMICAL_RIGS: Record<FlagshipCharacterId, CharacterAnatomicalRigSpec> = {
  optimus: {
    pelvisPivot: [0, 2.95, 0.0],
    waistPivot: [0, 3.55, 0.02],
    neckPivot: [0, 5.26, 0.08],
    shoulderR: [1.18, 4.78, 0.04],
    elbowR: [1.42, 3.84, 0.16],
    wristR: [1.52, 3.04, 0.44],
    shoulderL: [-1.18, 4.78, 0.04],
    elbowL: [-1.42, 3.84, 0.16],
    wristL: [-1.52, 3.04, 0.44],
    hipR: [0.52, 2.86, 0.0],
    kneeR: [0.62, 1.62, 0.08],
    ankleR: [0.68, 0.34, 0.06],
    hipL: [-0.52, 2.86, 0.0],
    kneeL: [-0.62, 1.62, 0.08],
    ankleL: [-0.68, 0.34, 0.06],
    allowSubmergedY: false,
  },
  spider: {
    pelvisPivot: [0, 2.88, 0.0],
    waistPivot: [0, 3.42, 0.02],
    neckPivot: [0, 4.86, 0.08],
    shoulderR: [0.70, 4.34, 0.04],
    elbowR: [0.96, 3.58, 0.22],
    wristR: [1.08, 2.96, 0.62],
    shoulderL: [-0.70, 4.34, 0.04],
    elbowL: [-0.96, 3.58, 0.22],
    wristL: [-1.08, 2.96, 0.62],
    hipR: [0.44, 2.82, 0.0],
    kneeR: [0.54, 1.66, 0.10],
    ankleR: [0.58, 0.42, 0.16],
    hipL: [-0.44, 2.82, 0.0],
    kneeL: [-0.54, 1.66, 0.10],
    ankleL: [-0.58, 0.42, 0.16],
    allowSubmergedY: false,
  },
  b_whale: {
    pelvisPivot: [0, 2.46, -0.04],
    waistPivot: [0, 3.12, 0.02],
    neckPivot: [0, 4.46, 0.22],
    shoulderR: [1.74, 4.18, 0.08],
    elbowR: [2.16, 3.12, 0.38],
    wristR: [2.24, 2.26, 0.96],
    shoulderL: [-1.74, 4.18, 0.08],
    elbowL: [-2.16, 3.12, 0.38],
    wristL: [-2.24, 2.26, 0.96],
    hipR: [0.90, 2.38, -0.04],
    kneeR: [1.00, 1.28, 0.08],
    ankleR: [1.04, 0.36, 0.12],
    hipL: [-0.90, 2.38, -0.04],
    kneeL: [-1.00, 1.28, 0.08],
    ankleL: [-1.04, 0.36, 0.12],
    allowSubmergedY: false,
  },
  b_scorpion: {
    pelvisPivot: [0, 2.32, -0.08],
    waistPivot: [0, 2.96, 0.06],
    neckPivot: [0, 4.18, 0.34],
    shoulderR: [1.16, 4.18, 0.04],
    elbowR: [1.50, 3.70, 0.42],
    wristR: [1.80, 3.18, 0.82],
    shoulderL: [-1.16, 4.18, 0.04],
    elbowL: [-1.50, 3.70, 0.42],
    wristL: [-1.80, 3.18, 0.82],
    hipR: [0.88, 2.26, -0.08],
    kneeR: [1.04, 1.22, 0.12],
    ankleR: [1.10, 0.34, 0.18],
    hipL: [-0.88, 2.26, -0.08],
    kneeL: [-1.04, 1.22, 0.12],
    ankleL: [-1.10, 0.34, 0.18],
    allowSubmergedY: false,
  },
  bumblebee: {
    pelvisPivot: [...FUTURIST_BEE_PIVOTS.pelvisPivot],
    waistPivot: [...FUTURIST_BEE_PIVOTS.waistPivot],
    neckPivot: [...FUTURIST_BEE_PIVOTS.neckPivot],
    shoulderR: [...FUTURIST_BEE_PIVOTS.shoulderR],
    elbowR: [...FUTURIST_BEE_PIVOTS.elbowR],
    wristR: [...FUTURIST_BEE_PIVOTS.wristR],
    shoulderL: [...FUTURIST_BEE_PIVOTS.shoulderL],
    elbowL: [...FUTURIST_BEE_PIVOTS.elbowL],
    wristL: [...FUTURIST_BEE_PIVOTS.wristL],
    hipR: [...FUTURIST_BEE_PIVOTS.hipR],
    kneeR: [...FUTURIST_BEE_PIVOTS.kneeR],
    ankleR: [...FUTURIST_BEE_PIVOTS.ankleR],
    hipL: [...FUTURIST_BEE_PIVOTS.hipL],
    kneeL: [...FUTURIST_BEE_PIVOTS.kneeL],
    ankleL: [...FUTURIST_BEE_PIVOTS.ankleL],
    allowSubmergedY: false,
  },
  grimlock: {
    pelvisPivot: [0, 2.95, 0.0],
    waistPivot: [0, 3.55, 0.04],
    neckPivot: [0, 5.18, 0.14],
    shoulderR: [1.28, 4.56, 0.12],
    elbowR: [1.56, 3.98, 0.58],
    wristR: [1.66, 3.88, 1.38],
    shoulderL: [-1.18, 4.46, -0.08],
    elbowL: [-1.44, 3.92, 0.42],
    wristL: [-1.54, 3.74, 1.12],
    hipR: [0.76, 2.95, 0.0],
    kneeR: [0.82, 2.04, 0.28],
    ankleR: [0.86, 0.32, 0.22],
    hipL: [-0.76, 2.95, 0.0],
    kneeL: [-0.82, 2.04, 0.28],
    ankleL: [-0.86, 0.32, 0.22],
    allowSubmergedY: false,
  },
  skydragon: {
    // Species-native legless serpentine sovereign (03 Benchmark B): synced directly with SKY_SOVEREIGN_PIVOTS
    pelvisPivot: [...SKY_SOVEREIGN_PIVOTS.pelvisPivot],
    waistPivot: [...SKY_SOVEREIGN_PIVOTS.waistPivot],
    neckPivot: [...SKY_SOVEREIGN_PIVOTS.neckPivot],
    shoulderR: [...SKY_SOVEREIGN_PIVOTS.shoulderR],
    elbowR: [...SKY_SOVEREIGN_PIVOTS.elbowR],
    wristR: [...SKY_SOVEREIGN_PIVOTS.wristR],
    shoulderL: [...SKY_SOVEREIGN_PIVOTS.shoulderL],
    elbowL: [...SKY_SOVEREIGN_PIVOTS.elbowL],
    wristL: [...SKY_SOVEREIGN_PIVOTS.wristL],
    // Neutralized unused bipedal slots (skydragon skips 2-bone leg IK entirely)
    hipR: [SKY_SOVEREIGN_PIVOTS.tassetPivotR[0], SKY_SOVEREIGN_PIVOTS.tassetPivotR[1], SKY_SOVEREIGN_PIVOTS.tassetPivotR[2]],
    kneeR: [SKY_SOVEREIGN_PIVOTS.tassetPivotR[0], SKY_SOVEREIGN_PIVOTS.tassetPivotR[1] - 1.0, SKY_SOVEREIGN_PIVOTS.tassetPivotR[2]],
    ankleR: [SKY_SOVEREIGN_PIVOTS.tassetPivotR[0], SKY_SOVEREIGN_PIVOTS.tassetPivotR[1] - 2.0, SKY_SOVEREIGN_PIVOTS.tassetPivotR[2]],
    hipL: [SKY_SOVEREIGN_PIVOTS.tassetPivotL[0], SKY_SOVEREIGN_PIVOTS.tassetPivotL[1], SKY_SOVEREIGN_PIVOTS.tassetPivotL[2]],
    kneeL: [SKY_SOVEREIGN_PIVOTS.tassetPivotL[0], SKY_SOVEREIGN_PIVOTS.tassetPivotL[1] - 1.0, SKY_SOVEREIGN_PIVOTS.tassetPivotL[2]],
    ankleL: [SKY_SOVEREIGN_PIVOTS.tassetPivotL[0], SKY_SOVEREIGN_PIVOTS.tassetPivotL[1] - 2.0, SKY_SOVEREIGN_PIVOTS.tassetPivotL[2]],
    allowSubmergedY: false,
  },
  devastator: {
    pelvisPivot: [0, 2.82, -0.04],
    waistPivot: [0, 3.48, 0.08],
    neckPivot: [0, 4.92, 0.36],
    shoulderR: [2.06, 4.64, 0.12],
    elbowR: [2.58, 2.82, 0.06],
    wristR: [2.36, 1.06, 0.78],
    shoulderL: [-1.48, 4.68, 0.14],
    elbowL: [-2.14, 3.88, 0.26],
    wristL: [-1.92, 4.58, 0.72],
    hipR: [0.88, 2.78, -0.04],
    kneeR: [0.96, 1.56, 0.08],
    ankleR: [0.98, 0.36, 0.16],
    hipL: [-0.88, 2.78, -0.04],
    kneeL: [-0.96, 1.56, 0.08],
    ankleL: [-0.98, 0.36, 0.16],
    allowSubmergedY: false,
  },
};

// ============================================================================
// 3. FAST ZERO-GC 3D ROTATION & ANALYTIC 2-BONE IK MATH
// ============================================================================

/**
 * Rotates point `(px, py, pz)` around `pivot` by Euler `(rx, ry, rz)` (XYZ intrinsic)
 * and writes result + additive rotation delta into `ioPosRot: [x, y, z, rx, ry, rz]`.
 */
export function rotatePointAroundPivotXYZInPlace(
  pivotX: number,
  pivotY: number,
  pivotZ: number,
  rx: number,
  ry: number,
  rz: number,
  ioPosX: number,
  ioPosY: number,
  ioPosZ: number,
  outVec3: [number, number, number]
): void {
  let dx = ioPosX - pivotX;
  let dy = ioPosY - pivotY;
  let dz = ioPosZ - pivotZ;

  if (Math.abs(rx) > 1e-6) {
    const cx = Math.cos(rx);
    const sx = Math.sin(rx);
    const ny = dy * cx - dz * sx;
    const nz = dy * sx + dz * cx;
    dy = ny;
    dz = nz;
  }
  if (Math.abs(ry) > 1e-6) {
    const cy = Math.cos(ry);
    const sy = Math.sin(ry);
    const nx = dx * cy + dz * sy;
    const nz = -dx * sy + dz * cy;
    dx = nx;
    dz = nz;
  }
  if (Math.abs(rz) > 1e-6) {
    const cz = Math.cos(rz);
    const sz = Math.sin(rz);
    const nx = dx * cz - dy * sz;
    const ny = dx * sz + dy * cz;
    dx = nx;
    dy = ny;
  }

  outVec3[0] = pivotX + dx;
  outVec3[1] = pivotY + dy;
  outVec3[2] = pivotZ + dz;
}

export interface TwoBoneLegIkSolution {
  /** Hip flexion angle delta (negative pitches thigh forward/upward) */
  hipPitchRad: number;
  /** Knee bend angle delta (positive bends shin backward) */
  kneeBendRad: number;
  /** World knee position after hip rotation */
  worldKnee: [number, number, number];
  /** World ankle position after hip + knee rotation */
  worldAnkle: [number, number, number];
}

/**
 * Solves analytic 2-bone sagittal IK so that when the pelvis drops by `pelvisDropY`
 * and the foot targets `(ankleRestX, ankleTargetY, ankleTargetZ)`, the thigh and shin
 * bend naturally at the knee WITHOUT squashing geometry at `y = 0`!
 */
export function solveTwoBoneLegIkInPlace(
  hipRest: readonly [number, number, number],
  kneeRest: readonly [number, number, number],
  ankleRest: readonly [number, number, number],
  pelvisDropY: number,
  strideZ: number,
  footLiftY: number,
  extraKneeFlexRad: number,
  out: TwoBoneLegIkSolution
): void {
  const l1 = Math.hypot(kneeRest[1] - hipRest[1], kneeRest[2] - hipRest[2]);
  const l2 = Math.hypot(ankleRest[1] - kneeRest[1], ankleRest[2] - kneeRest[2]);

  const hipY = hipRest[1] - pelvisDropY;
  const hipZ = hipRest[2];

  const targetAnkleY = Math.max(
    ankleRest[1],
    ankleRest[1] + footLiftY + Math.max(0, extraKneeFlexRad) * 0.26
  );
  const targetAnkleZ = ankleRest[2] + strideZ;

  const dy = targetAnkleY - hipY; // negative (ankle is below hip)
  const dz = targetAnkleZ - hipZ;
  const rawDist = Math.hypot(dy, dz);
  const minReach = Math.abs(l1 - l2) + 0.05;
  const maxReach = (l1 + l2) * 0.9995;
  const d = Math.min(maxReach, Math.max(minReach, rawDist));

  // Exact rest angles from anatomical joint coordinates (guarantees zero error at rest & exact ankle target!)
  const thighAngleRest = Math.atan2(kneeRest[2] - hipRest[2], -(kneeRest[1] - hipRest[1]));
  const shinAngleRest = Math.atan2(ankleRest[2] - kneeRest[2], -(ankleRest[1] - kneeRest[1]));
  const bendRest = thighAngleRest - shinAngleRest;

  const cosKneeNow = Math.max(
    -1,
    Math.min(1, (l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2))
  );
  const bendNow = Math.PI - Math.acos(cosKneeNow);

  const cosHipTriNow = Math.max(
    -1,
    Math.min(1, (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d))
  );

  // Axis angle from downward vertical (-Y) toward +Z
  const swingAxisNow = Math.atan2(dz, -dy);

  // Knee bends forward (+Z) -> hip pitches forward (-rx) and knee bends backward (+rx)
  const thighAngleNow = swingAxisNow + Math.acos(cosHipTriNow);

  const hipPitchDelta = -(thighAngleNow - thighAngleRest);
  const kneeBendDelta = bendNow - bendRest;

  out.hipPitchRad = hipPitchDelta;
  out.kneeBendRad = kneeBendDelta;

  // Compute exact transformed knee & ankle joints
  rotatePointAroundPivotXYZInPlace(
    hipRest[0],
    hipY,
    hipZ,
    hipPitchDelta,
    0,
    0,
    kneeRest[0],
    kneeRest[1] - pelvisDropY,
    kneeRest[2],
    out.worldKnee
  );

  rotatePointAroundPivotXYZInPlace(
    hipRest[0],
    hipY,
    hipZ,
    hipPitchDelta,
    0,
    0,
    ankleRest[0],
    ankleRest[1] - pelvisDropY,
    ankleRest[2],
    out.worldAnkle
  );
  rotatePointAroundPivotXYZInPlace(
    out.worldKnee[0],
    out.worldKnee[1],
    out.worldKnee[2],
    kneeBendDelta,
    0,
    0,
    out.worldAnkle[0],
    out.worldAnkle[1],
    out.worldAnkle[2],
    out.worldAnkle
  );
}

// ============================================================================
// 4. HIERARCHICAL POSE & BESPOKE APPENDAGE KINEMATICS
// ============================================================================

export interface HierarchicalPoseCommand {
  pelvisDropY: number;
  pelvisRollRad: number;
  pelvisYawRad: number;

  waistPitchRad: number;
  waistYawRad: number;
  waistRollRad: number;

  headPitchRad: number;
  headYawRad: number;
  headRollRad: number;

  shoulderRPitchRad: number;
  shoulderRYawRad: number;
  shoulderRRollRad: number;
  elbowRFlexRad: number;
  wristRTwistRad: number;

  shoulderLPitchRad: number;
  shoulderLYawRad: number;
  shoulderLRollRad: number;
  elbowLFlexRad: number;
  wristLTwistRad: number;

  strideRZ: number;
  footLiftRY: number;
  extraKneeRFlexRad: number;
  hipRAbductRad: number;

  strideLZ: number;
  footLiftLY: number;
  extraKneeLFlexRad: number;
  hipLAbductRad: number;

  // Character-distinctive secondary channels (driven by Second-Order Springs!)
  /** Optimus gullwing / Whale jaw-dome brace / Spider corset breathe */
  chestSplitOpenRad: number;
  /** Dorsal wing / Spider 8-spear fan / Whale dive-plane pitch */
  dorsalAppendageFanRad: number;
  /** Dorsal spear forward strike whip [0..1] (Spider) */
  spiderSpearStrike01: number;
  /** Scorpion 9-segment overhead tail whip curl [-1 = coiled back, 0 = rest, +1 = forward strike!] */
  scorpionTailWhip: number;
  /** Scorpion tail lateral sway (rad) */
  scorpionTailSwayRad: number;
  /** Scorpion hydraulic crusher spin angle (rad) */
  scorpionCrusherSpinRad: number;
  /** Scorpion hydraulic crusher jaw snap [0 = open, 1 = clamped shut] */
  scorpionCrusherSnap01: number;
  /** Whale hydrodynamic swim undulation phase & amplitude */
  whaleSwimPhaseRad: number;
  whaleSwimAmp: number;
  /** Whale torpedo tube elevation & recoil */
  whaleTorpedoRecoil: number;
  /** Grimlock Right-Arm T-Rex Skull Jaw chomp angle (rad) & Left-Arm Pincer spin (rad) */
  grimlockJawChompRad: number;
  grimlockPincerSpinRad: number;
  /** SkyDragon 100-segment living golden dragon coil phase (rad) & airborne hover bob (m) */
  dragonCoilPhaseRad: number;
  dragonHoverBobY: number;
  /** Devastator chest Vortex Grinder spin (rad), Left Mixer Drum spin (rad) & Right Excavator Bucket curl (rad) */
  devastatorGrinderSpinRad: number;
  devastatorMixerSpinRad: number;
  devastatorRipperCurlRad: number;
}

export function createEmptyHierarchicalPoseCommand(): HierarchicalPoseCommand {
  return {
    pelvisDropY: 0,
    pelvisRollRad: 0,
    pelvisYawRad: 0,
    waistPitchRad: 0,
    waistYawRad: 0,
    waistRollRad: 0,
    headPitchRad: 0,
    headYawRad: 0,
    headRollRad: 0,
    shoulderRPitchRad: 0,
    shoulderRYawRad: 0,
    shoulderRRollRad: 0,
    elbowRFlexRad: 0,
    wristRTwistRad: 0,
    shoulderLPitchRad: 0,
    shoulderLYawRad: 0,
    shoulderLRollRad: 0,
    elbowLFlexRad: 0,
    wristLTwistRad: 0,
    strideRZ: 0,
    footLiftRY: 0,
    extraKneeRFlexRad: 0,
    hipRAbductRad: 0,
    strideLZ: 0,
    footLiftLY: 0,
    extraKneeLFlexRad: 0,
    hipLAbductRad: 0,
    chestSplitOpenRad: 0,
    dorsalAppendageFanRad: 0,
    spiderSpearStrike01: 0,
    scorpionTailWhip: 0,
    scorpionTailSwayRad: 0,
    scorpionCrusherSpinRad: 0,
    scorpionCrusherSnap01: 0,
    whaleSwimPhaseRad: 0,
    whaleSwimAmp: 0,
    whaleTorpedoRecoil: 0,
    grimlockJawChompRad: 0,
    grimlockPincerSpinRad: 0,
    dragonCoilPhaseRad: 0,
    dragonHoverBobY: 0,
    devastatorGrinderSpinRad: 0,
    devastatorMixerSpinRad: 0,
    devastatorRipperCurlRad: 0,
  };
}

export interface PrecomputedHierarchicalFrame {
  rig: CharacterAnatomicalRigSpec;
  legR: TwoBoneLegIkSolution;
  legL: TwoBoneLegIkSolution;
  worldShoulderR: [number, number, number];
  worldElbowR: [number, number, number];
  worldWristR: [number, number, number];
  worldShoulderL: [number, number, number];
  worldElbowL: [number, number, number];
  worldWristL: [number, number, number];
  worldNeck: [number, number, number];
  minBootClearanceLiftY: number;
}

export function createPrecomputedHierarchicalFrame(
  charId: FlagshipCharacterId = 'optimus'
): PrecomputedHierarchicalFrame {
  return {
    rig: FLAGSHIP_ANATOMICAL_RIGS[charId],
    legR: { hipPitchRad: 0, kneeBendRad: 0, worldKnee: [0, 0, 0], worldAnkle: [0, 0, 0] },
    legL: { hipPitchRad: 0, kneeBendRad: 0, worldKnee: [0, 0, 0], worldAnkle: [0, 0, 0] },
    worldShoulderR: [0, 0, 0],
    worldElbowR: [0, 0, 0],
    worldWristR: [0, 0, 0],
    worldShoulderL: [0, 0, 0],
    worldElbowL: [0, 0, 0],
    worldWristL: [0, 0, 0],
    worldNeck: [0, 0, 0],
    minBootClearanceLiftY: 0,
  };
}

const _tmpVecA: [number, number, number] = [0, 0, 0];

/**
 * Solves the entire skeleton frame ONCE per tick (instead of per-2,480-parts!),
 * computing exact world shoulder, elbow, wrist, neck, knee, and ankle positions.
 */
export function solveCharacterSkeletonFrameInPlace(
  charId: FlagshipCharacterId,
  cmd: HierarchicalPoseCommand,
  outFrame: PrecomputedHierarchicalFrame
): void {
  const rig = FLAGSHIP_ANATOMICAL_RIGS[charId];
  outFrame.rig = rig;

  // 1. Solve Left & Right 2-Bone Leg IK (skipped for legless serpentine SkyDragon Sovereign)
  if (charId === 'skydragon') {
    outFrame.legR.hipPitchRad = 0;
    outFrame.legR.kneeBendRad = 0;
    outFrame.legR.worldKnee[0] = rig.kneeR[0];
    outFrame.legR.worldKnee[1] = rig.kneeR[1];
    outFrame.legR.worldKnee[2] = rig.kneeR[2];
    outFrame.legR.worldAnkle[0] = rig.ankleR[0];
    outFrame.legR.worldAnkle[1] = rig.ankleR[1];
    outFrame.legR.worldAnkle[2] = rig.ankleR[2];
    outFrame.legL.hipPitchRad = 0;
    outFrame.legL.kneeBendRad = 0;
    outFrame.legL.worldKnee[0] = rig.kneeL[0];
    outFrame.legL.worldKnee[1] = rig.kneeL[1];
    outFrame.legL.worldKnee[2] = rig.kneeL[2];
    outFrame.legL.worldAnkle[0] = rig.ankleL[0];
    outFrame.legL.worldAnkle[1] = rig.ankleL[1];
    outFrame.legL.worldAnkle[2] = rig.ankleL[2];
    outFrame.minBootClearanceLiftY = 0;
  } else {
    solveTwoBoneLegIkInPlace(
      rig.hipR,
      rig.kneeR,
      rig.ankleR,
      cmd.pelvisDropY,
      cmd.strideRZ,
      cmd.footLiftRY,
      cmd.extraKneeRFlexRad,
      outFrame.legR
    );
    solveTwoBoneLegIkInPlace(
      rig.hipL,
      rig.kneeL,
      rig.ankleL,
      cmd.pelvisDropY,
      cmd.strideLZ,
      cmd.footLiftLY,
      cmd.extraKneeLFlexRad,
      outFrame.legL
    );

    // Compute rigid whole-skeleton ground lift if extreme crouch pushes ankle below rest height
    const ankleDeficitR = rig.ankleR[1] - 0.02 - outFrame.legR.worldAnkle[1];
    const ankleDeficitL = rig.ankleL[1] - 0.02 - outFrame.legL.worldAnkle[1];
    outFrame.minBootClearanceLiftY = Math.max(0, ankleDeficitR, ankleDeficitL);
  }

  // Helper to transform an upper-body joint through Pelvis -> Waist
  const xformTorsoJoint = (
    rest: readonly [number, number, number],
    dest: [number, number, number]
  ) => {
    dest[0] = rest[0];
    dest[1] = rest[1] - cmd.pelvisDropY;
    dest[2] = rest[2];
    // Pelvis yaw/roll
    rotatePointAroundPivotXYZInPlace(
      rig.pelvisPivot[0],
      rig.pelvisPivot[1] - cmd.pelvisDropY,
      rig.pelvisPivot[2],
      0,
      cmd.pelvisYawRad,
      cmd.pelvisRollRad,
      dest[0],
      dest[1],
      dest[2],
      dest
    );
    // Waist pitch/yaw/roll
    rotatePointAroundPivotXYZInPlace(
      rig.waistPivot[0],
      rig.waistPivot[1] - cmd.pelvisDropY,
      rig.waistPivot[2],
      cmd.waistPitchRad,
      cmd.waistYawRad,
      cmd.waistRollRad,
      dest[0],
      dest[1],
      dest[2],
      dest
    );
  };

  xformTorsoJoint(rig.neckPivot, outFrame.worldNeck);
  xformTorsoJoint(rig.shoulderR, outFrame.worldShoulderR);
  xformTorsoJoint(rig.elbowR, outFrame.worldElbowR);
  xformTorsoJoint(rig.wristR, outFrame.worldWristR);
  xformTorsoJoint(rig.shoulderL, outFrame.worldShoulderL);
  xformTorsoJoint(rig.elbowL, outFrame.worldElbowL);
  xformTorsoJoint(rig.wristL, outFrame.worldWristL);

  // 2. Right Arm FK: Shoulder rotates Elbow & Wrist; Elbow rotates Wrist!
  const totArmRP = cmd.waistPitchRad + cmd.shoulderRPitchRad;
  const totArmRY = cmd.pelvisYawRad + cmd.waistYawRad + cmd.shoulderRYawRad;
  const totArmRR = cmd.pelvisRollRad + cmd.waistRollRad + cmd.shoulderRRollRad;

  rotatePointAroundPivotXYZInPlace(
    outFrame.worldShoulderR[0],
    outFrame.worldShoulderR[1],
    outFrame.worldShoulderR[2],
    cmd.shoulderRPitchRad,
    cmd.shoulderRYawRad,
    cmd.shoulderRRollRad,
    outFrame.worldElbowR[0],
    outFrame.worldElbowR[1],
    outFrame.worldElbowR[2],
    outFrame.worldElbowR
  );
  rotatePointAroundPivotXYZInPlace(
    outFrame.worldShoulderR[0],
    outFrame.worldShoulderR[1],
    outFrame.worldShoulderR[2],
    cmd.shoulderRPitchRad,
    cmd.shoulderRYawRad,
    cmd.shoulderRRollRad,
    outFrame.worldWristR[0],
    outFrame.worldWristR[1],
    outFrame.worldWristR[2],
    outFrame.worldWristR
  );
  // Forearm flexion around transformed World Elbow R!
  if (Math.abs(cmd.elbowRFlexRad) > 1e-5) {
    rotatePointAroundPivotXYZInPlace(
      outFrame.worldElbowR[0],
      outFrame.worldElbowR[1],
      outFrame.worldElbowR[2],
      -cmd.elbowRFlexRad,
      0,
      0,
      outFrame.worldWristR[0],
      outFrame.worldWristR[1],
      outFrame.worldWristR[2],
      outFrame.worldWristR
    );
  }
  void totArmRP;
  void totArmRY;
  void totArmRR;

  // 3. Left Arm FK: Shoulder rotates Elbow & Wrist; Elbow rotates Wrist!
  rotatePointAroundPivotXYZInPlace(
    outFrame.worldShoulderL[0],
    outFrame.worldShoulderL[1],
    outFrame.worldShoulderL[2],
    cmd.shoulderLPitchRad,
    cmd.shoulderLYawRad,
    cmd.shoulderLRollRad,
    outFrame.worldElbowL[0],
    outFrame.worldElbowL[1],
    outFrame.worldElbowL[2],
    outFrame.worldElbowL
  );
  rotatePointAroundPivotXYZInPlace(
    outFrame.worldShoulderL[0],
    outFrame.worldShoulderL[1],
    outFrame.worldShoulderL[2],
    cmd.shoulderLPitchRad,
    cmd.shoulderLYawRad,
    cmd.shoulderLRollRad,
    outFrame.worldWristL[0],
    outFrame.worldWristL[1],
    outFrame.worldWristL[2],
    outFrame.worldWristL
  );
  if (Math.abs(cmd.elbowLFlexRad) > 1e-5) {
    rotatePointAroundPivotXYZInPlace(
      outFrame.worldElbowL[0],
      outFrame.worldElbowL[1],
      outFrame.worldElbowL[2],
      -cmd.elbowLFlexRad,
      0,
      0,
      outFrame.worldWristL[0],
      outFrame.worldWristL[1],
      outFrame.worldWristL[2],
      outFrame.worldWristL
    );
  }
}

/**
 * Evaluates exact hierarchical FK/IK + bespoke appendage kinematics for a single conserved part!
 * Guaranteed zero heap allocations.
 */
export function applyHierarchicalPartPoseInPlace(
  charId: FlagshipCharacterId,
  partName: string,
  limb: PartLimbBinding,
  mechaWeight: number,
  frame: PrecomputedHierarchicalFrame,
  cmd: HierarchicalPoseCommand,
  ioPos: [number, number, number],
  ioRot: [number, number, number]
): void {
  const w = clamp01(mechaWeight);
  const rig = frame.rig;

  let px = ioPos[0];
  let py = ioPos[1];
  let pz = ioPos[2];
  let rx = ioRot[0];
  let ry = ioRot[1];
  let rz = ioRot[2];

  // Helper to apply torso chain (Pelvis drop/yaw/roll + Waist pitch/yaw/roll)
  const applyTorsoChain = (weight: number) => {
    py -= cmd.pelvisDropY * weight;
    rotatePointAroundPivotXYZInPlace(
      rig.pelvisPivot[0],
      rig.pelvisPivot[1] - cmd.pelvisDropY * weight,
      rig.pelvisPivot[2],
      0,
      cmd.pelvisYawRad * weight,
      cmd.pelvisRollRad * weight,
      px,
      py,
      pz,
      _tmpVecA
    );
    px = _tmpVecA[0];
    py = _tmpVecA[1];
    pz = _tmpVecA[2];

    rotatePointAroundPivotXYZInPlace(
      rig.waistPivot[0],
      rig.waistPivot[1] - cmd.pelvisDropY * weight,
      rig.waistPivot[2],
      cmd.waistPitchRad * weight,
      cmd.waistYawRad * weight,
      cmd.waistRollRad * weight,
      px,
      py,
      pz,
      _tmpVecA
    );
    px = _tmpVecA[0];
    py = _tmpVecA[1];
    pz = _tmpVecA[2];

    rx += cmd.waistPitchRad * weight;
    ry += (cmd.pelvisYawRad + cmd.waistYawRad) * weight;
    rz += (cmd.pelvisRollRad + cmd.waistRollRad) * weight;
  };

  if (w <= 0.001) {
    // Pure Alt-Mode: skip Mecha FK/IK and proceed directly to Alt-Mode hydrodynamic / biomechanical motion below
  } else if (limb === 'torso') {
    applyTorsoChain(w);

    // --- BESPOKE TORSO APPENDAGES PER CHARACTER ---
    if (charId === 'optimus') {
      // Gullwing Chest Doors (`WindshieldPane_`, `ChestFrame`, `SplitChromeEyebrowVisor_`)
      if (
        cmd.chestSplitOpenRad > 0.002 &&
        (partName.startsWith('WindshieldPane_') ||
          partName.startsWith('ChestFrameUpper_') ||
          partName.startsWith('ChestFrameLower_') ||
          partName.startsWith('SplitChromeEyebrowVisor_'))
      ) {
        const side = partName.includes('_L') ? -1 : 1;
        const openA = cmd.chestSplitOpenRad * w;
        rotatePointAroundPivotXYZInPlace(
          side * 0.92,
          4.76 - cmd.pelvisDropY * w,
          0.34,
          -openA * 0.14,
          side * openA,
          side * openA * 0.18,
          px,
          py,
          pz,
          _tmpVecA
        );
        px = _tmpVecA[0];
        py = _tmpVecA[1];
        pz = _tmpVecA[2];
        ry += side * openA;
      } else if (partName.startsWith('FlameCabDoorWing') || partName.startsWith('RearSleeperWing')) {
        const side = px < 0 ? -1 : 1;
        const flare = cmd.dorsalAppendageFanRad * w;
        rotatePointAroundPivotXYZInPlace(
          side * 0.38,
          4.52 - cmd.pelvisDropY * w,
          -0.32,
          flare * 0.25,
          -side * flare * 0.65,
          side * flare * 0.45,
          px,
          py,
          pz,
          _tmpVecA
        );
        px = _tmpVecA[0];
        py = _tmpVecA[1];
        pz = _tmpVecA[2];
        ry -= side * flare * 0.65;
        rz += side * flare * 0.45;
      }
    } else if (charId === 'spider') {
      // Spider 8 Articulated Dorsal Spears (`SpiderDorsalSpear_` / `SpiderSpear_`)
      if (
        partName.startsWith('SpiderDorsalSpear_') ||
        partName.startsWith('SpiderSpear_') ||
        partName.startsWith('SpiderDorsalLeg_')
      ) {
        const side = partName.includes('_L_') ? -1 : 1;
        // Parse leg pair index 0..3 and segment index 0..2 for true multi-joint whip!
        const pairMatch = /_[LR]_(\d)/.exec(partName);
        const segMatch = /Seg(\d)/.exec(partName);
        const pairIdx = pairMatch ? Number(pairMatch[1]) : 1;
        const segIdx = segMatch ? Number(segMatch[1]) : 1;
        const segLeverage = 0.45 + segIdx * 0.35;

        const rootX = side * 0.28;
        const rootY = 4.28 - pairIdx * 0.18 - cmd.pelvisDropY * w;
        const rootZ = -0.34;

        const fanAngle = cmd.dorsalAppendageFanRad * w * segLeverage;
        const strikePitch = cmd.spiderSpearStrike01 * w * (0.65 + segIdx * 0.42);
        const strikeYaw = side * cmd.spiderSpearStrike01 * w * 0.48;

        rotatePointAroundPivotXYZInPlace(
          rootX,
          rootY,
          rootZ,
          strikePitch,
          strikeYaw - side * fanAngle * 0.42,
          side * fanAngle * (0.55 - pairIdx * 0.14),
          px,
          py,
          pz,
          _tmpVecA
        );
        px = _tmpVecA[0];
        py = _tmpVecA[1];
        pz = _tmpVecA[2] + cmd.spiderSpearStrike01 * w * segIdx * 0.28;
        rx += strikePitch;
        ry += strikeYaw - side * fanAngle * 0.42;
        rz += side * fanAngle * 0.35;
      }
    } else if (charId === 'b_whale') {
      // Whale Split Jaw-Dome Pauldron Shields & Dorsal Torpedo Tubes
      if (partName.startsWith('WhaleJawDomeShield_') || partName.startsWith('WhaleJawShield_')) {
        const side = partName.includes('_L_') || px < 0 ? -1 : 1;
        const brace = cmd.chestSplitOpenRad * w;
        rotatePointAroundPivotXYZInPlace(
          side * 1.45,
          4.15 - cmd.pelvisDropY * w,
          0.18,
          brace * 0.18,
          side * brace * 0.55,
          -side * brace * 0.22,
          px,
          py,
          pz,
          _tmpVecA
        );
        px = _tmpVecA[0];
        py = _tmpVecA[1];
        pz = _tmpVecA[2];
        ry += side * brace * 0.55;
      } else if (
        partName.startsWith('WhaleOverShoulderTorpedo_') ||
        partName.startsWith('WhaleTorpedoPod_')
      ) {
        const rec = cmd.whaleTorpedoRecoil * w;
        pz -= rec * 0.28;
        py += rec * 0.08;
        rx -= cmd.dorsalAppendageFanRad * 0.35 * w;
      }
    } else if (charId === 'b_scorpion') {
      // TRUE 9-SEGMENT KINEMATIC OVERHEAD SCORPION TAIL CHAIN!
      if (
        partName.startsWith('ScorpTailSeg_') ||
        partName.startsWith('ScorpOverheadTail_') ||
        partName.startsWith('ScorpPlasmaStinger_')
      ) {
        let segIdx = 8; // Stinger tip = terminal segment 8!
        if (partName.startsWith('ScorpTailSeg_')) {
          const m = /^ScorpTailSeg_(\d+)/.exec(partName);
          if (m) segIdx = Math.min(8, Number(m[1]));
        }
        // Cumulative progressive bend from tail root (0, 2.65, -0.58) across segments 0..8!
        const chainFrac = (segIdx + 1) / 9;
        const whipCurve = chainFrac * chainFrac;
        const tailRootY = 2.65 - cmd.pelvisDropY * w;
        const tailRootZ = -0.58;

        const pitchWhip = cmd.scorpionTailWhip * 0.72 * whipCurve * w;
        const yawSway = cmd.scorpionTailSwayRad * whipCurve * w;

        rotatePointAroundPivotXYZInPlace(
          0,
          tailRootY,
          tailRootZ,
          pitchWhip,
          yawSway,
          -yawSway * 0.35,
          px,
          py,
          pz,
          _tmpVecA
        );
        px = _tmpVecA[0];
        py = _tmpVecA[1];
        pz = _tmpVecA[2] + Math.max(0, cmd.scorpionTailWhip) * whipCurve * 0.52 * w;
        rx += pitchWhip * 1.35;
        ry += yawSway;
      } else if (partName.startsWith('ScorpRibSpike')) {
        const side = partName.includes('_L_') || px < 0 ? -1 : 1;
        const flare = cmd.dorsalAppendageFanRad * w;
        rz += side * flare * 0.45;
        px += side * flare * 0.12;
      }
    } else if (charId === 'bumblebee') {
      // Futurist Sonic Brass wind-tunnel wake ribbons (`BeeDoorWing_*` / `BeeStream*` / `BeeRibbon*` / `BeeWake*`):
      // strictly zero distortion at t=0; silky aerodynamic shimmer during live motion.
      if (
        partName.startsWith('BeeDoorWing_') ||
        partName.startsWith('BeeSonicRibbon_') ||
        partName.startsWith('BeeStream') ||
        partName.startsWith('BeeRibbon') ||
        partName.startsWith('BeeWake')
      ) {
        const side = partName.includes('_L_') || px < 0 ? -1 : 1;
        const flare = cmd.dorsalAppendageFanRad * w;
        if (Math.abs(flare) > 1e-5) {
          rotatePointAroundPivotXYZInPlace(
            side * 0.42,
            3.85 - cmd.pelvisDropY * w,
            -0.24,
            flare * 0.14,
            -side * flare * 0.34,
            side * flare * 0.22,
            px,
            py,
            pz,
            _tmpVecA
          );
          px = _tmpVecA[0];
          py = _tmpVecA[1];
          pz = _tmpVecA[2];
          ry -= side * flare * 0.34;
          rz += side * flare * 0.22;
        }
      }
    } else if (charId === 'skydragon') {
      // Species-native Serpentine Dragon Sovereign: waist-locked hovering serpentine tail + 6-wing dorsal breathing!
      const liveAmp = Math.min(1, Math.abs(cmd.dragonCoilPhaseRad) * 0.85);
      const role = skyDragonPartRole(partName);
      if (role === 'spine') {
        if (liveAmp > 1e-4) {
          const segMatch = /DragonLivingCoilSeg_(\d+)/.exec(partName);
          const segU = segMatch ? clamp01(Number(segMatch[1]) / 99) : 1.0;
          // Anchor upper waist seam (segU ~ 0) rigidly to pelvis; let the lower coil & raised tail apex float gracefully
          const tailWeight = smoothstep(0.08, 0.42, segU) * liveAmp * w;
          const phase = cmd.dragonCoilPhaseRad - segU * 5.2;
          const wave = Math.sin(phase);
          const cosWave = Math.cos(phase);
          px += wave * 0.085 * tailWeight;
          py += cosWave * 0.052 * tailWeight;
          pz += wave * 0.042 * tailWeight;
          rz += wave * 0.068 * tailWeight;
        }
      } else if (role === 'wings') {
        const side = px < -0.02 ? -1 : 1;
        const flare = cmd.dorsalAppendageFanRad * w * liveAmp;
        if (Math.abs(flare) > 1e-5) {
          const hub = side < 0 ? SKY_SOVEREIGN_PIVOTS.wingHubL : SKY_SOVEREIGN_PIVOTS.wingHubR;
          rotatePointAroundPivotXYZInPlace(
            hub[0],
            hub[1] - cmd.pelvisDropY * w,
            hub[2],
            flare * 0.10,
            -side * flare * 0.28,
            side * flare * 0.24,
            px,
            py,
            pz,
            _tmpVecA
          );
          px = _tmpVecA[0];
          py = _tmpVecA[1];
          pz = _tmpVecA[2];
          rx += flare * 0.10;
          ry -= side * flare * 0.28;
          rz += side * flare * 0.24;
        }
      } else if (role === 'tassets') {
        const side = px < -0.02 ? -1 : 1;
        const flare = cmd.dorsalAppendageFanRad * w * liveAmp;
        if (Math.abs(flare) > 1e-5) {
          const piv = side < 0 ? SKY_SOVEREIGN_PIVOTS.tassetPivotL : SKY_SOVEREIGN_PIVOTS.tassetPivotR;
          rotatePointAroundPivotXYZInPlace(
            piv[0],
            piv[1] - cmd.pelvisDropY * w,
            piv[2],
            0,
            0,
            side * flare * 0.14,
            px,
            py,
            pz,
            _tmpVecA
          );
          px = _tmpVecA[0];
          py = _tmpVecA[1];
          pz = _tmpVecA[2];
          rz += side * flare * 0.14;
        }
      }
    } else if (charId === 'devastator') {
      // Devastator Chest Vortex Grinder Turbine (`DevastatorVortexGrinder_*`) + Over-Shoulder Crane Cannon (`DevCraneBoom_*`)
      if (partName.startsWith('DevastatorVortexGrinder_')) {
        const spin = cmd.devastatorGrinderSpinRad * w;
        rotatePointAroundPivotXYZInPlace(
          0,
          4.18 - cmd.pelvisDropY * w,
          0.98,
          0,
          0,
          spin,
          px,
          py,
          pz,
          _tmpVecA
        );
        px = _tmpVecA[0];
        py = _tmpVecA[1];
        pz = _tmpVecA[2];
        rz += spin;
      } else if (partName.startsWith('DevCraneBoom_') || partName === 'DevCraneSiegeCannonBarrel') {
        const rec = cmd.whaleTorpedoRecoil * w;
        pz -= rec * 0.32;
        py += rec * 0.08;
        rx -= cmd.dorsalAppendageFanRad * 0.28 * w;
      }
    }
  } else if (limb === 'head') {
    applyTorsoChain(w);
    if (
      Math.abs(cmd.headPitchRad) > 1e-5 ||
      Math.abs(cmd.headYawRad) > 1e-5 ||
      Math.abs(cmd.headRollRad) > 1e-5
    ) {
      rotatePointAroundPivotXYZInPlace(
        frame.worldNeck[0],
        frame.worldNeck[1],
        frame.worldNeck[2],
        cmd.headPitchRad * w,
        cmd.headYawRad * w,
        cmd.headRollRad * w,
        px,
        py,
        pz,
        _tmpVecA
      );
      px = _tmpVecA[0];
      py = _tmpVecA[1];
      pz = _tmpVecA[2];
      rx += cmd.headPitchRad * w;
      ry += cmd.headYawRad * w;
      rz += cmd.headRollRad * w;
    }
    // Devastator 360° Rotating Yellow Heavy-Industry Strobe Beacon (`DevastatorStrobeBeacon_*`)
    if (charId === 'devastator' && (partName.startsWith('DevastatorStrobeBeacon_') || partName.startsWith('DevAmberBeacon_'))) {
      ry += cmd.devastatorGrinderSpinRad * 0.65 * w;
    }
  } else if (limb === 'arm_r' || limb === 'forearm_r') {
    applyTorsoChain(w);
    // Rotate Upper + Lower Arm around dynamically transformed Right Shoulder!
    rotatePointAroundPivotXYZInPlace(
      frame.worldShoulderR[0],
      frame.worldShoulderR[1],
      frame.worldShoulderR[2],
      cmd.shoulderRPitchRad * w,
      cmd.shoulderRYawRad * w,
      cmd.shoulderRRollRad * w,
      px,
      py,
      pz,
      _tmpVecA
    );
    px = _tmpVecA[0];
    py = _tmpVecA[1];
    pz = _tmpVecA[2];
    rx += cmd.shoulderRPitchRad * w;
    ry += cmd.shoulderRYawRad * w;
    rz += cmd.shoulderRRollRad * w;

    if (limb === 'forearm_r') {
      // Rotate Forearm + Weapon around dynamically transformed Right Elbow!
      if (Math.abs(cmd.elbowRFlexRad) > 1e-5 || Math.abs(cmd.wristRTwistRad) > 1e-5) {
        rotatePointAroundPivotXYZInPlace(
          frame.worldElbowR[0],
          frame.worldElbowR[1],
          frame.worldElbowR[2],
          -cmd.elbowRFlexRad * w,
          0,
          cmd.wristRTwistRad * w,
          px,
          py,
          pz,
          _tmpVecA
        );
        px = _tmpVecA[0];
        py = _tmpVecA[1];
        pz = _tmpVecA[2];
        rx -= cmd.elbowRFlexRad * w;
        rz += cmd.wristRTwistRad * w;
      }

      // Scorpion Rotating Hydraulic Crusher Jaws (Right Chela)
      if (charId === 'b_scorpion' && partName.startsWith('ScorpRotatingCrusherJaw_R_')) {
        const jawMatch = /_Jaw(\d)/.exec(partName);
        const jawIdx = jawMatch ? Number(jawMatch[1]) : 0;
        const spin = cmd.scorpionCrusherSpinRad * w;
        const snap = cmd.scorpionCrusherSnap01 * w;
        rotatePointAroundPivotXYZInPlace(
          frame.worldWristR[0],
          frame.worldWristR[1],
          frame.worldWristR[2],
          0,
          0,
          spin,
          px,
          py,
          pz,
          _tmpVecA
        );
        // Clamp blades inward toward pincer axis on snap!
        const clampSign = jawIdx % 2 === 0 ? -1 : 1;
        px = _tmpVecA[0] + clampSign * snap * 0.14;
        py = _tmpVecA[1];
        pz = _tmpVecA[2];
        rz += spin;
        ry += clampSign * snap * 0.36;
      } else if (charId === 'grimlock' && partName.startsWith('RexLowerJawCannon_')) {
        // Grimlock Right-Arm T-Rex Skull Articulated Lower Jaw Chomping!
        const chomp = cmd.grimlockJawChompRad * w;
        rotatePointAroundPivotXYZInPlace(
          frame.worldWristR[0],
          frame.worldWristR[1],
          frame.worldWristR[2],
          chomp,
          0,
          0,
          px,
          py,
          pz,
          _tmpVecA
        );
        px = _tmpVecA[0];
        py = _tmpVecA[1];
        pz = _tmpVecA[2];
        rx += chomp;
      } else if (charId === 'devastator' && (partName.startsWith('DevRipperClaw_') || partName.startsWith('DevBucketClaw_'))) {
        // Devastator Right-Arm 5-Tooth Hydraulic Excavator Bucket Curl/Dig!
        const curl = cmd.devastatorRipperCurlRad * w;
        rotatePointAroundPivotXYZInPlace(
          frame.worldWristR[0],
          frame.worldWristR[1],
          frame.worldWristR[2],
          curl,
          0,
          0,
          px,
          py,
          pz,
          _tmpVecA
        );
        px = _tmpVecA[0];
        py = _tmpVecA[1];
        pz = _tmpVecA[2];
        rx += curl;
      }
    }
  } else if (limb === 'arm_l' || limb === 'forearm_l') {
    applyTorsoChain(w);
    rotatePointAroundPivotXYZInPlace(
      frame.worldShoulderL[0],
      frame.worldShoulderL[1],
      frame.worldShoulderL[2],
      cmd.shoulderLPitchRad * w,
      cmd.shoulderLYawRad * w,
      cmd.shoulderLRollRad * w,
      px,
      py,
      pz,
      _tmpVecA
    );
    px = _tmpVecA[0];
    py = _tmpVecA[1];
    pz = _tmpVecA[2];
    rx += cmd.shoulderLPitchRad * w;
    ry += cmd.shoulderLYawRad * w;
    rz += cmd.shoulderLRollRad * w;

    if (limb === 'forearm_l') {
      if (Math.abs(cmd.elbowLFlexRad) > 1e-5 || Math.abs(cmd.wristLTwistRad) > 1e-5) {
        rotatePointAroundPivotXYZInPlace(
          frame.worldElbowL[0],
          frame.worldElbowL[1],
          frame.worldElbowL[2],
          -cmd.elbowLFlexRad * w,
          0,
          cmd.wristLTwistRad * w,
          px,
          py,
          pz,
          _tmpVecA
        );
        px = _tmpVecA[0];
        py = _tmpVecA[1];
        pz = _tmpVecA[2];
        rx -= cmd.elbowLFlexRad * w;
        rz += cmd.wristLTwistRad * w;
      }

      if (charId === 'b_scorpion' && partName.startsWith('ScorpRotatingCrusherJaw_L_')) {
        const jawMatch = /_Jaw(\d)/.exec(partName);
        const jawIdx = jawMatch ? Number(jawMatch[1]) : 0;
        const spin = -cmd.scorpionCrusherSpinRad * w;
        const snap = cmd.scorpionCrusherSnap01 * w;
        rotatePointAroundPivotXYZInPlace(
          frame.worldWristL[0],
          frame.worldWristL[1],
          frame.worldWristL[2],
          0,
          0,
          spin,
          px,
          py,
          pz,
          _tmpVecA
        );
        const clampSign = jawIdx % 2 === 0 ? 1 : -1;
        px = _tmpVecA[0] + clampSign * snap * 0.14;
        py = _tmpVecA[1];
        pz = _tmpVecA[2];
        rz += spin;
        ry += clampSign * snap * 0.36;
      } else if (charId === 'grimlock' && partName.startsWith('RexTailPincerBlade_')) {
        // Grimlock Left-Arm Split-Tail Twin Pincer Spin!
        const spin = cmd.grimlockPincerSpinRad * w;
        rotatePointAroundPivotXYZInPlace(
          frame.worldWristL[0],
          frame.worldWristL[1],
          frame.worldWristL[2],
          0,
          0,
          spin,
          px,
          py,
          pz,
          _tmpVecA
        );
        px = _tmpVecA[0];
        py = _tmpVecA[1];
        pz = _tmpVecA[2];
        rz += spin;
      } else if (charId === 'devastator' && partName.startsWith('DevMixerDrum_')) {
        // Devastator Left-Arm Spinning Cement Mixing Drum Warhammer!
        const spin = cmd.devastatorMixerSpinRad * w;
        rotatePointAroundPivotXYZInPlace(
          frame.worldWristL[0],
          frame.worldWristL[1],
          frame.worldWristL[2],
          0,
          0,
          spin,
          px,
          py,
          pz,
          _tmpVecA
        );
        px = _tmpVecA[0];
        py = _tmpVecA[1];
        pz = _tmpVecA[2];
        rz += spin;
      }
    }
  } else if (charId === 'skydragon' && (limb === 'leg_r' || limb === 'shin_r' || limb === 'leg_l' || limb === 'shin_l')) {
    // SkyDragon Sovereign has NO bipedal legs: any legacy leg-bound parts (wings/tassets) follow torso + subtle wing breathing!
    applyTorsoChain(w);
    const liveAmp = Math.min(1, Math.abs(cmd.dragonCoilPhaseRad) * 0.85);
    const side = px < -0.02 ? -1 : 1;
    const flare = cmd.dorsalAppendageFanRad * w * liveAmp;
    if (Math.abs(flare) > 1e-5) {
      const isWing = py >= 3.85 || partName.startsWith('DragonWing') || partName.startsWith('DragonRibWing');
      const piv = isWing
        ? side < 0
          ? SKY_SOVEREIGN_PIVOTS.wingHubL
          : SKY_SOVEREIGN_PIVOTS.wingHubR
        : side < 0
          ? SKY_SOVEREIGN_PIVOTS.tassetPivotL
          : SKY_SOVEREIGN_PIVOTS.tassetPivotR;
      rotatePointAroundPivotXYZInPlace(
        piv[0],
        piv[1] - cmd.pelvisDropY * w,
        piv[2],
        isWing ? flare * 0.10 : 0,
        isWing ? -side * flare * 0.28 : 0,
        side * flare * (isWing ? 0.24 : 0.14),
        px,
        py,
        pz,
        _tmpVecA
      );
      px = _tmpVecA[0];
      py = _tmpVecA[1];
      pz = _tmpVecA[2];
      rx += isWing ? flare * 0.10 : 0;
      ry -= isWing ? side * flare * 0.28 : 0;
      rz += side * flare * (isWing ? 0.24 : 0.14);
    }
  } else if (limb === 'leg_r' || limb === 'shin_r') {
    // True 2-Bone IK Leg Chain!
    py -= cmd.pelvisDropY * w;
    const hipY = rig.hipR[1] - cmd.pelvisDropY * w;
    rotatePointAroundPivotXYZInPlace(
      rig.hipR[0],
      hipY,
      rig.hipR[2],
      frame.legR.hipPitchRad * w,
      cmd.pelvisYawRad * 0.5 * w,
      cmd.hipRAbductRad * w,
      px,
      py,
      pz,
      _tmpVecA
    );
    px = _tmpVecA[0];
    py = _tmpVecA[1];
    pz = _tmpVecA[2];
    rx += frame.legR.hipPitchRad * w;
    rz += cmd.hipRAbductRad * w;

    if (limb === 'shin_r') {
      // Rotate Shin around IK-solved World Knee!
      rotatePointAroundPivotXYZInPlace(
        frame.legR.worldKnee[0],
        frame.legR.worldKnee[1],
        frame.legR.worldKnee[2],
        frame.legR.kneeBendRad * w,
        0,
        0,
        px,
        py,
        pz,
        _tmpVecA
      );
      px = _tmpVecA[0];
      py = _tmpVecA[1];
      pz = _tmpVecA[2];

      // Counter-rotate boot sole below ankle so foot plants flat on ground instead of tipping on toe!
      const isBootPart = partName.includes('Boot') || partName.includes('Sabaton') || partName.includes('Toe') || partName.includes('FlukeFin');
      if (isBootPart) {
        const ankleCounterPitch = -(frame.legR.hipPitchRad + frame.legR.kneeBendRad) * 0.82 * w;
        rotatePointAroundPivotXYZInPlace(
          frame.legR.worldAnkle[0],
          frame.legR.worldAnkle[1],
          frame.legR.worldAnkle[2],
          ankleCounterPitch,
          0,
          0,
          px,
          py,
          pz,
          _tmpVecA
        );
        px = _tmpVecA[0];
        py = _tmpVecA[1];
        pz = _tmpVecA[2];
        rx += frame.legR.kneeBendRad * w + ankleCounterPitch;
      } else {
        rx += frame.legR.kneeBendRad * w;
      }
    }
  } else if (limb === 'leg_l' || limb === 'shin_l') {
    py -= cmd.pelvisDropY * w;
    const hipY = rig.hipL[1] - cmd.pelvisDropY * w;
    rotatePointAroundPivotXYZInPlace(
      rig.hipL[0],
      hipY,
      rig.hipL[2],
      frame.legL.hipPitchRad * w,
      cmd.pelvisYawRad * 0.5 * w,
      -cmd.hipLAbductRad * w,
      px,
      py,
      pz,
      _tmpVecA
    );
    px = _tmpVecA[0];
    py = _tmpVecA[1];
    pz = _tmpVecA[2];
    rx += frame.legL.hipPitchRad * w;
    rz -= cmd.hipLAbductRad * w;

    if (limb === 'shin_l') {
      rotatePointAroundPivotXYZInPlace(
        frame.legL.worldKnee[0],
        frame.legL.worldKnee[1],
        frame.legL.worldKnee[2],
        frame.legL.kneeBendRad * w,
        0,
        0,
        px,
        py,
        pz,
        _tmpVecA
      );
      px = _tmpVecA[0];
      py = _tmpVecA[1];
      pz = _tmpVecA[2];

      const isBootPart = partName.includes('Boot') || partName.includes('Sabaton') || partName.includes('Toe') || partName.includes('FlukeFin');
      if (isBootPart) {
        const ankleCounterPitch = -(frame.legL.hipPitchRad + frame.legL.kneeBendRad) * 0.82 * w;
        rotatePointAroundPivotXYZInPlace(
          frame.legL.worldAnkle[0],
          frame.legL.worldAnkle[1],
          frame.legL.worldAnkle[2],
          ankleCounterPitch,
          0,
          0,
          px,
          py,
          pz,
          _tmpVecA
        );
        px = _tmpVecA[0];
        py = _tmpVecA[1];
        pz = _tmpVecA[2];
        rx += frame.legL.kneeBendRad * w + ankleCounterPitch;
      } else {
        rx += frame.legL.kneeBendRad * w;
      }
    }
  }

  // Apply whole-skeleton rigid boot-clearance lift + SkyDragon celestial airborne levitation!
  py += frame.minBootClearanceLiftY * w + (charId === 'skydragon' ? cmd.dragonHoverBobY * w : 0);

  // --- ALT-MODE HYDRODYNAMIC / BIOMECHANICAL LIVE MOTION (`p < 0.85`) ---
  const altW = 1 - w;
  if (altW > 0.01 && charId === 'b_whale' && cmd.whaleSwimAmp > 0.005) {
    // True Cetacean S-wave body undulation: head steady, caudal peduncle & horizontal flukes sweep dorsoventrally!
    const caudalFactor = smoothstep(0.6, -3.2, pz);
    const wave = Math.sin(cmd.whaleSwimPhaseRad - pz * 0.85);
    const pitchWave = Math.cos(cmd.whaleSwimPhaseRad - pz * 0.85);
    // Hover above seabed (`+0.85m` hydrodynamic buoyancy!) so a blue whale NEVER scrapes asphalt!
    py += (0.78 + Math.sin(cmd.whaleSwimPhaseRad * 0.5) * 0.18 + wave * caudalFactor * 0.48 * cmd.whaleSwimAmp) * altW;
    rx += pitchWave * caudalFactor * 0.28 * cmd.whaleSwimAmp * altW;
    rz += Math.sin(cmd.whaleSwimPhaseRad * 0.5) * 0.06 * altW;
  } else if (altW > 0.01 && charId === 'b_scorpion') {
    // Predatory scorpion tail poise & chela breathe in alt mode
    if (partName.startsWith('ScorpTailSeg_') || partName.startsWith('ScorpPlasmaStinger_')) {
      const sway = cmd.scorpionTailSwayRad * 0.65 * altW;
      px += sway * 0.28;
      py += Math.sin(cmd.scorpionCrusherSpinRad * 0.8) * 0.06 * altW;
    }
  } else if (altW > 0.01 && charId === 'skydragon') {
    // Eastern Sky-Dragon serpentine flight undulation along body Z in Alt-Mode (zero static distortion at t=0!)
    const liveAmp = Math.min(1, Math.abs(cmd.dragonCoilPhaseRad) * 0.85);
    if (liveAmp > 1e-4) {
      const wave = Math.sin(cmd.dragonCoilPhaseRad - pz * 0.52);
      const cosWave = Math.cos(cmd.dragonCoilPhaseRad - pz * 0.52);
      px += wave * 0.16 * altW * liveAmp;
      py += (0.12 + cosWave * 0.12) * altW * liveAmp;
      ry += cosWave * 0.09 * altW * liveAmp;
    }
  }

  // Final safety floor (only guards extreme sub-millimeter numeric drift, since IK already solved leg height)
  ioPos[0] = px;
  ioPos[1] = Math.max(0, py);
  ioPos[2] = pz;
  ioRot[0] = rx;
  ioRot[1] = ry;
  ioRot[2] = rz;
}

// ============================================================================
// 5. HINGED SUB-ASSEMBLY COHESION DURING TRANSFORMATION (0 < p < 1)
// ============================================================================

/**
 * Prevents mid-transformation "exploded scrap cloud" on the 8 Flagship Characters by
 * pulling scattered parts toward coherent mechanical hinge sub-assembly arcs during `0.08 < p < 0.92`,
 * while strictly preserving exact identity (`delta = 0`) at `p = 0` and `p = 1`!
 */
export function applySubAssemblyHingeFoldingInPlace(
  charId: FlagshipCharacterId,
  group: SignatureGroupId,
  limb: PartLimbBinding,
  progress: number,
  ioPos: [number, number, number],
  ioRot: [number, number, number]
): void {
  if (progress <= 0.002 || progress >= 0.998) return;

  // Bell envelope that vanishes smoothly (C²) at p=0 and p=1
  const bell = Math.sin(Math.PI * clamp01(progress));
  const env = bell * bell;

  const side = ioPos[0] < -0.02 ? -1 : ioPos[0] > 0.02 ? 1 : 0;

  if (charId === 'optimus') {
    // Optimus 180° Waist-Lock & Rear Chassis Leg Swing Hinge
    if (limb === 'leg_l' || limb === 'leg_r' || limb === 'shin_l' || limb === 'shin_r') {
      const waistSpin = Math.sin(Math.PI * smoothstep(0.22, 0.78, progress)) * 0.42 * env;
      rotatePointAroundPivotXYZInPlace(
        0,
        2.1,
        -0.35,
        -0.22 * env,
        waistSpin,
        0,
        ioPos[0],
        ioPos[1],
        ioPos[2],
        _tmpVecA
      );
      ioPos[0] = _tmpVecA[0];
      ioPos[1] = Math.max(0.04, _tmpVecA[1]);
      ioPos[2] = _tmpVecA[2];
      ioRot[1] += waistSpin;
    } else if (group === 'smokestack_shoulders') {
      // Shoulders hinge outward & upward cleanly along gullwing arms
      ioPos[0] += side * 0.22 * env;
      ioPos[1] += 0.18 * env;
      ioRot[2] += side * 0.24 * env;
    }
  } else if (charId === 'spider') {
    // Arachnid inverted somersault tuck: 8 legs fan symmetrically while abdomen folds into corset
    if (group === 'smokestack_shoulders') {
      ioPos[0] += side * 0.28 * env;
      ioPos[1] += 0.24 * env;
      ioRot[2] += side * 0.38 * env;
    } else if (group === 'windshield_matrix') {
      ioPos[2] -= 0.18 * env;
      ioRot[0] += 0.32 * env;
    }
  } else if (charId === 'b_whale') {
    // Leviathan breach & rostrum jaw-split: upper/lower whale jaws split laterally into giant pauldron domes!
    if (group === 'windshield_matrix') {
      ioPos[0] += side * 0.42 * env;
      ioPos[1] += 0.35 * env;
      ioRot[1] += side * 0.36 * env;
    } else if (group === 'smokestack_shoulders') {
      ioPos[0] += side * 0.32 * env;
      ioPos[2] += 0.28 * env;
    } else {
      ioPos[1] += 0.32 * env;
    }
  } else if (charId === 'b_scorpion') {
    // Scorpion carapace rises while 9-segment tail whips smoothly overhead and pincers lock forward!
    if (group === 'grille_abdomen') {
      ioPos[1] += 0.46 * env;
      ioPos[2] -= 0.26 * env;
      ioRot[0] -= 0.34 * env;
    } else if (group === 'windshield_matrix') {
      ioPos[0] += side * 0.26 * env;
      ioPos[2] += 0.24 * env;
    }
  } else if (charId === 'bumblebee') {
    // Camaro hood vault & 45° gullwing door butterfly sweep!
    if (group === 'windshield_matrix') {
      ioPos[1] += 0.22 * env;
      ioPos[2] += 0.18 * env;
      ioRot[0] += 0.28 * env;
    } else if (group === 'chassis_legs_wings' && limb === 'torso') {
      ioPos[0] += side * 0.34 * env;
      ioPos[1] += 0.26 * env;
      ioRot[2] += side * 0.42 * env;
    }
  } else if (charId === 'grimlock') {
    // T-Rex asymmetric transformation: colossal skull swings down onto Right Forearm while tail splits onto Left Forearm!
    if (limb === 'arm_r' || limb === 'forearm_r') {
      ioPos[0] += 0.32 * env;
      ioPos[1] += 0.24 * env;
      ioRot[2] -= 0.28 * env;
    } else if (limb === 'arm_l' || limb === 'forearm_l') {
      ioPos[0] -= 0.28 * env;
      ioPos[2] += 0.24 * env;
      ioRot[1] += 0.32 * env;
    }
  } else if (charId === 'skydragon') {
    // Handled natively by skyDragonFold.ts 3-stage reversible mechanical solver (no global Y-spin override).
  } else if (charId === 'devastator') {
    // 6-Constructicon Heavy Combiner Docking: bulldozer chest locks wide while excavator boom & mixer drum dock onto arms!
    if (limb === 'arm_r' || limb === 'forearm_r') {
      ioPos[0] += 0.36 * env;
      ioPos[1] += 0.28 * env;
      ioRot[0] -= 0.26 * env;
    } else if (limb === 'arm_l' || limb === 'forearm_l') {
      ioPos[0] -= 0.34 * env;
      ioPos[1] += 0.26 * env;
      ioRot[2] += 0.24 * env;
    } else if (group === 'windshield_matrix') {
      ioPos[2] += 0.22 * env;
      ioPos[1] += 0.18 * env;
    }
  }
}

// ============================================================================
// 6. STATEFUL MULTI-SPRING RUNTIME CONTROLLER (Driven inside ForgeRig.update)
// ============================================================================

export class FlagshipDynamicsRuntime {
  private lastCharId: FlagshipCharacterId = 'optimus';
  private lastElapsedSec = 0;
  private lastProgress = 0;

  // Second-Order Springs for visceral inertia, recoil & overlapping follow-through!
  public readonly pelvisBounceSpring = new SecondOrderSpring1D(0, 3.6, 0.44);
  public readonly torsoPitchSpring = new SecondOrderSpring1D(0, 3.2, 0.48);
  public readonly torsoYawSpring = new SecondOrderSpring1D(0, 3.4, 0.50);
  public readonly dorsalFanSpring = new SecondOrderSpring1D(0, 2.8, 0.38);
  public readonly chestSplitSpring = new SecondOrderSpring1D(0, 4.0, 0.46);
  public readonly tailWhipSpring = new SecondOrderSpring1D(0, 2.9, 0.34);
  public readonly crusherSnapSpring = new SecondOrderSpring1D(0, 5.2, 0.42);
  public readonly armRFollowSpring = new SecondOrderSpring1D(0, 4.2, 0.48);
  public readonly armLFollowSpring = new SecondOrderSpring1D(0, 4.2, 0.48);

  public readonly cmd: HierarchicalPoseCommand = createEmptyHierarchicalPoseCommand();
  public readonly frame: PrecomputedHierarchicalFrame = createPrecomputedHierarchicalFrame('optimus');

  public resetForCharacter(charId: FlagshipCharacterId): void {
    this.lastCharId = charId;
    this.pelvisBounceSpring.reset(0);
    this.torsoPitchSpring.reset(0);
    this.torsoYawSpring.reset(0);
    this.dorsalFanSpring.reset(0);
    this.chestSplitSpring.reset(0);
    this.tailWhipSpring.reset(0);
    this.crusherSnapSpring.reset(0);
    this.armRFollowSpring.reset(0);
    this.armLFollowSpring.reset(0);

    // Tune spring natural frequencies to match physical mass of each character!
    if (charId === 'b_whale' || charId === 'devastator') {
      // 180-ton Dreadnought / Heavy-Industry Combiner Titan: low-frequency seismic inertia!
      this.pelvisBounceSpring.configure(1.9, 0.56);
      this.torsoPitchSpring.configure(1.95, 0.54);
      this.dorsalFanSpring.configure(1.85, 0.58);
      this.armRFollowSpring.configure(2.35, 0.52);
      this.armLFollowSpring.configure(2.35, 0.52);
    } else if (charId === 'spider' || charId === 'bumblebee') {
      // Agile stiletto arachnid / orthodox boxer scout: snappy high-frequency elastic springs!
      this.pelvisBounceSpring.configure(4.7, 0.38);
      this.torsoPitchSpring.configure(4.3, 0.42);
      this.dorsalFanSpring.configure(3.6, 0.32);
      this.armRFollowSpring.configure(5.5, 0.42);
      this.armLFollowSpring.configure(5.5, 0.42);
    } else if (charId === 'b_scorpion' || charId === 'grimlock') {
      // Heavy hydraulic desert demon / Jurassic Tyrant: thunderous stomp + heavy jaw/tail whip!
      this.pelvisBounceSpring.configure(2.6, 0.46);
      this.torsoPitchSpring.configure(2.65, 0.45);
      this.tailWhipSpring.configure(2.65, 0.28);
      this.crusherSnapSpring.configure(5.2, 0.38);
      this.armRFollowSpring.configure(2.8, 0.44);
      this.armLFollowSpring.configure(3.2, 0.46);
    } else if (charId === 'skydragon') {
      // Airborne Celestial Dragon War-God: fluid silk-like levitation & responsive halberd flow!
      this.pelvisBounceSpring.configure(2.4, 0.62);
      this.torsoPitchSpring.configure(2.6, 0.58);
      this.dorsalFanSpring.configure(2.5, 0.44);
      this.armRFollowSpring.configure(3.8, 0.48);
      this.armLFollowSpring.configure(3.8, 0.48);
    } else {
      // Optimus Prime: balanced heroic heavy alloy suspension
      this.pelvisBounceSpring.configure(3.3, 0.45);
      this.torsoPitchSpring.configure(3.1, 0.48);
      this.dorsalFanSpring.configure(2.7, 0.38);
      this.armRFollowSpring.configure(4.2, 0.46);
      this.armLFollowSpring.configure(4.2, 0.46);
    }
  }

  public stepFrame(params: {
    charId: FlagshipCharacterId;
    progress: number;
    elapsedSec: number;
    walkPhaseRad: number;
    walkAmplitude: number;
    steerAngleRad: number;
    cannonRecoil: number;
    cannonPitchRad: number;
    cannonYawRad: number;
    crouchDepth: number;
    strikeDrive: number;
    torsoPitchTarget: number;
    torsoYawTarget: number;
    headYawTarget: number;
    armRPitchTarget: number;
    armRYawTarget: number;
    armRRollTarget: number;
    elbowRFlexTarget: number;
    armLPitchTarget: number;
    armLYawTarget: number;
    armLRollTarget: number;
    elbowLFlexTarget: number;
    chestOpenTarget: number;
    wingFlareTarget: number;
    skillSpearStrike01: number;
    skillTailWhip: number;
    skillCrusherSnap01: number;
  }): PrecomputedHierarchicalFrame {
    if (params.charId !== this.lastCharId) {
      this.resetForCharacter(params.charId);
    }

    const rawDt = params.elapsedSec - this.lastElapsedSec;
    const dt = rawDt > 0 && rawDt < 0.5 ? rawDt : 0.016;
    this.lastElapsedSec = params.elapsedSec;

    // Inject physical landing / latch impulse when transformation locks into Mecha stance!
    const dp = params.progress - this.lastProgress;
    if (this.lastProgress < 0.94 && params.progress >= 0.94) {
      const massImpulse =
        params.charId === 'devastator'
          ? 2.85
          : params.charId === 'b_whale' || params.charId === 'grimlock'
            ? 2.55
            : params.charId === 'b_scorpion'
              ? 2.1
              : params.charId === 'skydragon'
                ? 0.85
                : 1.65;
      this.pelvisBounceSpring.impulse(massImpulse);
      this.dorsalFanSpring.impulse(params.charId === 'spider' || params.charId === 'bumblebee' ? 3.2 : 1.8);
      if (params.charId === 'b_scorpion') {
        this.tailWhipSpring.impulse(3.4);
      }
      if (params.charId === 'grimlock' || params.charId === 'devastator') {
        this.armRFollowSpring.impulse(2.2);
      }
    } else if (Math.abs(dp) > 0.002) {
      this.dorsalFanSpring.impulse(dp * 4.5);
    }
    this.lastProgress = params.progress;

    if (params.cannonRecoil > 0.65) {
      this.torsoPitchSpring.impulse(-0.65);
      this.armLFollowSpring.impulse(-1.2);
    }

    const t = params.elapsedSec;
    const walkSin = Math.sin(params.walkPhaseRad);
    const walkCos = Math.cos(params.walkPhaseRad);
    const wAmp = params.walkAmplitude;

    // Distinct character idle & stride signatures
    let idleBreatheCrouch = Math.sin(t * 2.1) * 0.035;
    let idleTorsoPitch = 0;
    let idleDorsalFan = params.wingFlareTarget * 0.48 + Math.sin(t * 1.8) * 0.05;
    let hipAbduct = 0.06;

    if (params.charId === 'spider') {
      idleBreatheCrouch = Math.sin(t * 3.1) * 0.055;
      idleTorsoPitch = 0.08;
      idleDorsalFan = 0.18 + params.wingFlareTarget * 0.65 + Math.sin(t * 2.6) * 0.09;
      hipAbduct = 0.04;
    } else if (params.charId === 'b_whale') {
      idleBreatheCrouch = Math.sin(t * 1.25) * 0.065;
      idleTorsoPitch = 0.06 + Math.sin(t * 1.25 + 0.8) * 0.03;
      idleDorsalFan = 0.12 + params.wingFlareTarget * 0.52 + Math.sin(t * 1.4) * 0.06;
      hipAbduct = 0.11;
    } else if (params.charId === 'b_scorpion') {
      idleBreatheCrouch = 0.16 + Math.sin(t * 2.3) * 0.045;
      idleTorsoPitch = 0.22 + Math.sin(t * 2.3) * 0.04;
      idleDorsalFan = 0.14 + params.wingFlareTarget * 0.55;
      hipAbduct = 0.14;
    } else if (params.charId === 'bumblebee') {
      // Futurist Boccioni Sonic Sprinter: ZERO static crouch / bow-leg distortion at t=0;
      // poised breathing micro-flow & aerodynamic brass ribbon flutter in live motion.
      idleBreatheCrouch = 0.0;
      idleTorsoPitch = Math.sin(t * 2.2) * 0.018;
      idleDorsalFan = params.wingFlareTarget * 0.42 + Math.sin(t * 2.6) * 0.055;
      hipAbduct = 0.0;
    } else if (params.charId === 'grimlock') {
      // Heavy Jurassic Tyrant forward lean & roaring chest heave!
      idleBreatheCrouch = 0.04 + Math.sin(t * 1.85) * 0.035;
      idleTorsoPitch = 0.04 + Math.sin(t * 1.85) * 0.025;
      idleDorsalFan = 0.12 + params.wingFlareTarget * 0.48;
      hipAbduct = 0.08;
    } else if (params.charId === 'skydragon') {
      // Species-native Serpentine Dragon Sovereign: poised hovering upper body + slow dorsal 6-wing breathing!
      idleBreatheCrouch = 0.0;
      idleTorsoPitch = Math.sin(t * 1.45) * 0.018;
      idleDorsalFan = params.wingFlareTarget * 0.44 + Math.sin(t * 1.65) * 0.065;
      hipAbduct = 0.0;
    } else if (params.charId === 'devastator') {
      // Hunched 6-Constructicon Heavy-Industry Colossus seismic stance!
      idleBreatheCrouch = 0.14 + Math.sin(t * 1.45) * 0.045;
      idleTorsoPitch = 0.18 + Math.sin(t * 1.45) * 0.03;
      idleDorsalFan = 0.10 + params.wingFlareTarget * 0.45;
      hipAbduct = 0.14;
    }

    const targetPelvisDrop =
      params.charId === 'skydragon'
        ? params.crouchDepth * 0.25
        : Math.max(0, idleBreatheCrouch) +
          params.crouchDepth * 0.72 +
          Math.abs(walkCos) * 0.12 * wAmp;

    const cmd = this.cmd;
    cmd.pelvisDropY = Math.max(0, this.pelvisBounceSpring.step(targetPelvisDrop, dt));
    cmd.pelvisRollRad = walkSin * 0.045 * wAmp + params.steerAngleRad * 0.12;
    cmd.pelvisYawRad = -walkSin * 0.08 * wAmp;

    cmd.waistPitchRad = this.torsoPitchSpring.step(
      idleTorsoPitch + params.torsoPitchTarget + wAmp * 0.08,
      dt
    );
    cmd.waistYawRad = this.torsoYawSpring.step(
      params.torsoYawTarget + walkSin * 0.11 * wAmp,
      dt
    );
    cmd.waistRollRad = -walkSin * 0.04 * wAmp;

    cmd.headPitchRad = -cmd.waistPitchRad * 0.35;
    cmd.headYawRad = params.headYawTarget !== 0 ? params.headYawTarget : -cmd.waistYawRad * 0.55;
    cmd.headRollRad = -cmd.waistRollRad * 0.5;

    const isWhaleSwim = params.charId === 'b_whale';
    const isDragonFly = params.charId === 'skydragon';
    const rArmSpring = this.armRFollowSpring.step(
      isWhaleSwim
        ? params.armRPitchTarget + Math.sin(t * 2.6 + params.walkPhaseRad * 0.4) * (0.18 + 0.24 * wAmp)
        : isDragonFly
          ? params.armRPitchTarget + 0.12 * wAmp + Math.sin(t * 1.65) * 0.035
          : params.armRPitchTarget - walkSin * 0.34 * wAmp,
      dt
    );
    const lArmSpring = this.armLFollowSpring.step(
      isWhaleSwim
        ? params.armLPitchTarget +
            Math.sin(t * 2.6 + params.walkPhaseRad * 0.4 + 0.35) * (0.18 + 0.24 * wAmp) +
            params.cannonPitchRad
        : isDragonFly
          ? params.armLPitchTarget + 0.12 * wAmp - Math.sin(t * 1.65) * 0.035 + params.cannonPitchRad
          : params.armLPitchTarget + walkSin * 0.34 * wAmp + params.cannonPitchRad,
      dt
    );

    cmd.shoulderRPitchRad = rArmSpring;
    cmd.shoulderRYawRad = params.armRYawTarget;
    cmd.shoulderRRollRad =
      params.armRRollTarget +
      (isWhaleSwim
        ? 0.16 + 0.18 * wAmp
        : isDragonFly
          ? 0.025 * Math.sin(t * 1.65) + 0.10 * wAmp
          : params.charId === 'bumblebee'
            ? 0.02 * Math.sin(t * 2.2)
            : 0.05);
    cmd.elbowRFlexRad =
      params.elbowRFlexTarget +
      (isWhaleSwim ? 0.18 * wAmp : isDragonFly ? 0.10 * wAmp : Math.max(0, -walkSin) * 0.24 * wAmp) +
      (params.charId === 'b_scorpion' ? 0.12 : 0);
    cmd.wristRTwistRad = params.strikeDrive * 0.45;

    cmd.shoulderLPitchRad = lArmSpring - params.cannonRecoil * 0.28;
    cmd.shoulderLYawRad = params.armLYawTarget + params.cannonYawRad;
    cmd.shoulderLRollRad =
      params.armLRollTarget -
      (isWhaleSwim
        ? 0.16 + 0.18 * wAmp
        : isDragonFly
          ? 0.025 * Math.sin(t * 1.65) + 0.10 * wAmp
          : params.charId === 'bumblebee'
            ? 0.02 * Math.sin(t * 2.2)
            : 0.04);
    cmd.elbowLFlexRad =
      params.elbowLFlexTarget +
      (isWhaleSwim ? 0.18 * wAmp : isDragonFly ? 0.10 * wAmp : Math.max(0, walkSin) * 0.24 * wAmp) +
      params.cannonRecoil * 0.24 +
      (params.charId === 'b_scorpion' ? 0.12 : 0);
    cmd.wristLTwistRad = -params.strikeDrive * 0.35;

    if (isWhaleSwim) {
      // Underwater buoyant dolphin-glide kick: both legs trail smoothly behind & undulate in fluid wave (NO ground march!)
      const kick = Math.sin(t * 3.0 + params.walkPhaseRad * 0.65);
      cmd.strideRZ = -0.26 * wAmp + kick * 0.18 * (0.35 + 0.65 * wAmp);
      cmd.strideLZ = -0.26 * wAmp + Math.sin(t * 3.0 + params.walkPhaseRad * 0.65 + 0.65) * 0.18 * (0.35 + 0.65 * wAmp);
      cmd.footLiftRY = 0.24 + 0.18 * wAmp + Math.cos(t * 2.4) * 0.08;
      cmd.footLiftLY = 0.24 + 0.18 * wAmp - Math.cos(t * 2.4) * 0.08;
      cmd.extraKneeRFlexRad = 0.24 * wAmp + params.crouchDepth * 0.45;
      cmd.extraKneeLFlexRad = 0.28 * wAmp + params.crouchDepth * 0.45;
    } else if (isDragonFly) {
      // Species-native legless serpentine Dragon Sovereign: ZERO bipedal knee-tuck, foot-lift, or invisible-stool crouch!
      cmd.strideRZ = 0;
      cmd.strideLZ = 0;
      cmd.footLiftRY = 0;
      cmd.footLiftLY = 0;
      cmd.extraKneeRFlexRad = 0;
      cmd.extraKneeLFlexRad = 0;
    } else {
      const strideLen =
        params.charId === 'devastator'
          ? 0.50
          : params.charId === 'spider' || params.charId === 'bumblebee'
            ? 0.68
            : 0.62;
      cmd.strideRZ = walkSin * strideLen * wAmp;
      cmd.strideLZ = -walkSin * strideLen * wAmp;
      cmd.footLiftRY = Math.max(0, walkCos) * 0.26 * wAmp;
      cmd.footLiftLY = Math.max(0, -walkCos) * 0.26 * wAmp;
      cmd.extraKneeRFlexRad = params.crouchDepth * 0.45;
      cmd.extraKneeLFlexRad = params.crouchDepth * 0.45;
    }
    cmd.hipRAbductRad = hipAbduct;
    cmd.hipLAbductRad = hipAbduct;

    cmd.chestSplitOpenRad = this.chestSplitSpring.step(params.chestOpenTarget, dt);
    cmd.dorsalAppendageFanRad = this.dorsalFanSpring.step(idleDorsalFan, dt);
    cmd.spiderSpearStrike01 = clamp01(params.skillSpearStrike01);

    const tailRestWave = Math.sin(t * 2.4) * 0.14;
    cmd.scorpionTailWhip = this.tailWhipSpring.step(tailRestWave + params.skillTailWhip, dt);
    cmd.scorpionTailSwayRad = Math.cos(t * 1.7) * 0.12;
    cmd.scorpionCrusherSpinRad = t * (2.6 + params.skillCrusherSnap01 * 12.0);
    cmd.scorpionCrusherSnap01 = this.crusherSnapSpring.step(params.skillCrusherSnap01, dt);

    cmd.whaleSwimPhaseRad = t * (2.6 + wAmp * 1.8);
    cmd.whaleSwimAmp = 1.0 + wAmp * 0.75;
    cmd.whaleTorpedoRecoil = params.cannonRecoil;

    // Batch-2 Flagship bespoke secondary channels:
    cmd.grimlockJawChompRad =
      0.16 +
      Math.max(0, Math.sin(t * 3.2)) * 0.24 +
      params.cannonRecoil * 0.42 +
      params.skillCrusherSnap01 * 0.52;
    cmd.grimlockPincerSpinRad = t * (2.8 + params.strikeDrive * 9.5 + params.skillCrusherSnap01 * 12.0);

    cmd.dragonCoilPhaseRad = t * (2.2 + params.skillTailWhip * 3.8);
    // Gentle sovereign levitation hover (strictly 0 at t=0 so static poses keep exact sculpted altitude)
    cmd.dragonHoverBobY = Math.sin(t * 1.65) * 0.085;

    cmd.devastatorGrinderSpinRad = t * (5.2 + params.skillCrusherSnap01 * 16.0);
    cmd.devastatorMixerSpinRad = -t * (3.6 + params.strikeDrive * 8.0 + params.skillCrusherSnap01 * 12.0);
    cmd.devastatorRipperCurlRad =
      Math.sin(t * 2.2) * 0.18 + params.strikeDrive * 0.55 + params.skillCrusherSnap01 * 0.48;

    solveCharacterSkeletonFrameInPlace(params.charId, cmd, this.frame);
    return this.frame;
  }
}
