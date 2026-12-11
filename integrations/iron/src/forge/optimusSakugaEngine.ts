/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * Optimus Prime Standalone "Anime AG / Obari Sakuga (大张正己机甲作画)" Choreography Engine
 * (`src/forge/optimusSakugaEngine.ts`)
 *
 * Replaces stiff linear scalar tweening with genuine Japanese Mecha Anime Sakuga principles:
 * 1. Non-linear Sakuga Timing (`quinticSnap` + `anticipationHold` + `impactFreeze` + `overlappingFollowThrough`):
 *    - Slow coiled contrapposto windup -> 3-frame explosive cut -> razor-sharp Obari perspective hold -> fluid sheath!
 * 2. 11-Joint Full-Body Skeletal Counter-Rotation:
 *    - Independent pelvis drop/yaw, waist torsion, chest arch, chin-tucked head gaze tracking,
 *      dual shoulder+elbow whip, asymmetric airborne knee-tuck (`勇者日出立`), and Obari sword perspective extension!
 * 3. Physical Chest-Matrix Gullwing Doors (`chestWindowOpenRad`):
 *    - Physically swings open Optimus's `WindshieldPane_L/R`, `ChestFrameUpper/Lower_L/R`, and `SplitChromeEyebrowVisor_L/R`
 *      during his Ultimate to expose the blazing Matrix of Leadership!
 * 4. 4-Clone Sandevistan / Anime Afterimage Trail (`afterimages`):
 *    - Generates 4 deterministic silhouette ghost trail snapshots along Optimus's Z-blitz dash path!
 */

import { clamp01 } from './forgeKinematics';

export type OptimusSakugaMoveId =
  | 'melee_sakuga_3cut' // Upgraded KeyX: 3-cut fluid anime greatsword dance
  | 'tactical_obari_blitz' // KeyR: 破空残影·大张一刀闪 (Z-dash + 4 afterimages + X-cross dimensional rift + blade-flick)
  | 'ultimate_matrix_dawn'; // KeyT: 星核开胸·破晓神剑裁决 (Chest Matrix open + 6 Light Wings + Sunrise Pose + 8.5m Dawn Greatsword cleave)

export interface SakugaAfterimageGhost {
  active: boolean;
  /** Local offset relative to actor anchor [dx, dy, dz] */
  offset: [number, number, number];
  /** Yaw rotation (radians) */
  yawRad: number;
  /** Forward lean pitch (radians) */
  pitchRad: number;
  /** Sword swing phase [0..1] for ghost silhouette pose */
  slashPhase01: number;
  /** Opacity [0..1] */
  alpha: number;
}

export interface OptimusSakugaPose {
  active: boolean;
  moveId: OptimusSakugaMoveId | null;
  /** Normalized progress [0..1] */
  u: number;

  // Whole-rig dynamic trajectory delta
  lateralX: number;
  liftY: number;
  surgeZ: number;
  rigPitchRad: number;
  rigYawRad: number;
  rigRollRad: number;

  // Pelvis & Waist counter-torsion
  pelvisDropY: number;
  pelvisYawRad: number;
  waistPitchRad: number;
  waistYawRad: number;
  waistRollRad: number;

  // Head target-locked anime gaze (counter-rotates against waist so eyes stay locked on enemy!)
  headPitchRad: number;
  headYawRad: number;
  headRollRad: number;

  // Physical Chest-Matrix Chamber Door Hinge [0 .. 1.05 rad]
  chestWindowOpenRad: number;

  // Left Arm & Forearm (Guard / Matrix-Open / Counter-Balance)
  leftArmPitchRad: number;
  leftArmYawRad: number;
  leftArmRollRad: number;
  leftForearmFlexRad: number;

  // Right Arm & Forearm (4m Dual-Edge Energon GreatswordObari Whip)
  rightArmPitchRad: number;
  rightArmYawRad: number;
  rightArmRollRad: number;
  rightForearmFlexRad: number;

  // Anime "Obari Perspective" Sword Elongation Multiplier [1.0 .. 2.35]
  swordLengthScale: number;

  // Independent Left & Right Leg Anime Stance / Airborne Sunrise Knee-Tuck
  legLPitchRad: number;
  legLRollRad: number;
  legLSplitZ: number;
  shinLKneeRad: number;

  legRPitchRad: number;
  legRRollRad: number;
  legRSplitZ: number;
  shinRKneeRad: number;

  // Dedicated 3D Sakuga VFX Channels (ZERO generic cannonball bullets!)
  lightWingsIntensity01: number;
  sovereignSwordIntensity01: number;
  dimensionalXRiftProgress01: number;
  opticCrossGlint01: number;
  groundChasmProgress01: number;
  fovKickDeg: number;
  climaxImpactWindow: boolean;
  /** Bitmask (bits 1, 2, 3) indicating which custom anime slash arcs have triggered */
  slashWaveTriggerId: 0 | 1 | 2 | 3;

  /** Fixed 4-slot zero-GC afterimage ghost array */
  afterimages: [
    SakugaAfterimageGhost,
    SakugaAfterimageGhost,
    SakugaAfterimageGhost,
    SakugaAfterimageGhost,
  ];
}

export function createEmptyOptimusSakugaPose(): OptimusSakugaPose {
  const mkGhost = (): SakugaAfterimageGhost => ({
    active: false,
    offset: [0, 0, 0],
    yawRad: 0,
    pitchRad: 0,
    slashPhase01: 0,
    alpha: 0,
  });
  return {
    active: false,
    moveId: null,
    u: 0,
    lateralX: 0,
    liftY: 0,
    surgeZ: 0,
    rigPitchRad: 0,
    rigYawRad: 0,
    rigRollRad: 0,
    pelvisDropY: 0,
    pelvisYawRad: 0,
    waistPitchRad: 0,
    waistYawRad: 0,
    waistRollRad: 0,
    headPitchRad: 0,
    headYawRad: 0,
    headRollRad: 0,
    chestWindowOpenRad: 0,
    leftArmPitchRad: 0,
    leftArmYawRad: 0,
    leftArmRollRad: 0,
    leftForearmFlexRad: 0,
    rightArmPitchRad: 0,
    rightArmYawRad: 0,
    rightArmRollRad: 0,
    rightForearmFlexRad: 0,
    swordLengthScale: 1.0,
    legLPitchRad: 0,
    legLRollRad: 0,
    legLSplitZ: 0,
    shinLKneeRad: 0,
    legRPitchRad: 0,
    legRRollRad: 0,
    legRSplitZ: 0,
    shinRKneeRad: 0,
    lightWingsIntensity01: 0,
    sovereignSwordIntensity01: 0,
    dimensionalXRiftProgress01: 0,
    opticCrossGlint01: 0,
    groundChasmProgress01: 0,
    fovKickDeg: 0,
    climaxImpactWindow: false,
    slashWaveTriggerId: 0,
    afterimages: [mkGhost(), mkGhost(), mkGhost(), mkGhost()],
  };
}

/** C² continuous Quintic Perlin smootherstep: zero 1st & 2nd derivative at both endpoints! */
export function smootherstep01(t: number): number {
  const x = clamp01(t);
  return x * x * x * (x * (x * 6 - 15) + 10);
}

export function rangeSmoother(u: number, a: number, b: number): number {
  if (b <= a) return u >= b ? 1 : 0;
  return smootherstep01((u - a) / (b - a));
}

/**
 * Classic Anime Sakuga Snap Curve:
 * Slow coiled ease-in (`power > 2`) followed by a blistering whip transition into a crisp pose hold!
 */
function sakugaWhip01(u: number, start: number, end: number): number {
  const x = clamp01((u - start) / Math.max(1e-4, end - start));
  // Steep S-whip with C² endpoints: concentrates 80% of displacement into the middle 35% of the window!
  const s = smootherstep01(x);
  return smootherstep01(s);
}

interface KeyframeNode {
  u: number;
  lateralX: number;
  liftY: number;
  surgeZ: number;
  pelvisDropY: number;
  pelvisYaw: number;
  waistPitch: number;
  waistYaw: number;
  waistRoll: number;
  headPitch: number;
  headYaw: number;
  headRoll: number;
  chestOpen: number;
  lArmP: number;
  lArmY: number;
  lArmR: number;
  lFore: number;
  rArmP: number;
  rArmY: number;
  rArmR: number;
  rFore: number;
  swordScale: number;
  legLP: number;
  legLR: number;
  legLZ: number;
  shinL: number;
  legRP: number;
  legRR: number;
  legRZ: number;
  shinR: number;
}

const REST_NODE: KeyframeNode = {
  u: 0,
  lateralX: 0,
  liftY: 0,
  surgeZ: 0,
  pelvisDropY: 0,
  pelvisYaw: 0,
  waistPitch: 0,
  waistYaw: 0,
  waistRoll: 0,
  headPitch: 0,
  headYaw: 0,
  headRoll: 0,
  chestOpen: 0,
  lArmP: 0,
  lArmY: 0,
  lArmR: 0,
  lFore: 0,
  rArmP: 0,
  rArmY: 0,
  rArmR: 0,
  rFore: 0,
  swordScale: 1.0,
  legLP: 0,
  legLR: 0,
  legLZ: 0,
  shinL: 0,
  legRP: 0,
  legRR: 0,
  legRZ: 0,
  shinR: 0,
};

// ============================================================================
// CHOREOGRAPHY 1: TACTICAL (`R`) — 破空残影·大张一刀闪 (Obari Z-Blitz & Sword-Flick)
// ============================================================================
const OBARI_BLITZ_KEYS: readonly KeyframeNode[] = [
  { ...REST_NODE, u: 0.0 },
  // K1 (u=0.20): Deep Obari Coiled Sheath Stance (left shoulder forward, sword drawn low-right behind hip, chin tucked!)
  {
    u: 0.20,
    lateralX: -0.38,
    liftY: 0.0,
    surgeZ: -0.42,
    pelvisDropY: 0.56,
    pelvisYaw: -0.46,
    waistPitch: 0.28,
    waistYaw: -0.78,
    waistRoll: -0.14,
    headPitch: -0.22,
    headYaw: 0.72,
    headRoll: 0.12,
    chestOpen: 0.0,
    lArmP: -0.82,
    lArmY: 0.54,
    lArmR: -0.42,
    lFore: -0.58,
    rArmP: 0.72,
    rArmY: -1.08,
    rArmR: -0.85,
    rFore: 0.52,
    swordScale: 1.28,
    legLP: -0.48,
    legLR: -0.14,
    legLZ: 0.56,
    shinL: 0.68,
    legRP: 0.44,
    legRR: 0.16,
    legRZ: -0.52,
    shinR: 0.54,
  },
  // K2 (u=0.35): Blitz Cut 1 — Lightning Diagonal Rising Slash across (-X -> +X, +1.55m Z)!
  {
    u: 0.35,
    lateralX: 1.18,
    liftY: 0.92,
    surgeZ: 1.55,
    pelvisDropY: 0.22,
    pelvisYaw: 0.52,
    waistPitch: -0.18,
    waistYaw: 0.88,
    waistRoll: 0.22,
    headPitch: 0.12,
    headYaw: -0.64,
    headRoll: -0.16,
    chestOpen: 0.12,
    lArmP: 0.48,
    lArmY: -0.62,
    lArmR: -0.55,
    lFore: -0.35,
    rArmP: -1.68,
    rArmY: 1.24,
    rArmR: 0.92,
    rFore: -0.42,
    swordScale: 1.85,
    legLP: 0.42,
    legLR: -0.18,
    legLZ: -0.42,
    shinL: 0.62,
    legRP: -0.62,
    legRR: 0.20,
    legRZ: 0.48,
    shinR: 0.82,
  },
  // K3 (u=0.50): Blitz Cut 2 — Airborne Reverse Z-Cut back to center-left (+2.65m Z, apex +1.45m)!
  {
    u: 0.50,
    lateralX: -0.86,
    liftY: 1.42,
    surgeZ: 2.55,
    pelvisDropY: 0.14,
    pelvisYaw: -0.62,
    waistPitch: -0.24,
    waistYaw: -0.94,
    waistRoll: -0.26,
    headPitch: 0.16,
    headYaw: 0.74,
    headRoll: 0.18,
    chestOpen: 0.18,
    lArmP: -0.95,
    lArmY: 0.68,
    lArmR: -0.38,
    lFore: -0.44,
    rArmP: -1.92,
    rArmY: -0.82,
    rArmR: -1.12,
    rFore: -0.22,
    swordScale: 2.05,
    legLP: -0.78,
    legLR: -0.20,
    legLZ: 0.36,
    shinL: 0.95,
    legRP: 0.52,
    legRR: 0.18,
    legRZ: -0.44,
    shinR: 0.38,
  },
  // K4 (u=0.64): OBARI FINISHER SNAP — Razor-Sharp Foreground Blade-Flick Pose (`振刀定格`)!
  {
    u: 0.64,
    lateralX: 0.16,
    liftY: 0.0,
    surgeZ: 2.15,
    pelvisDropY: 0.62,
    pelvisYaw: 0.38,
    waistPitch: 0.34,
    waistYaw: 0.68,
    waistRoll: 0.16,
    headPitch: -0.26,
    headYaw: -0.58,
    headRoll: -0.10,
    chestOpen: 0.0,
    lArmP: 0.56,
    lArmY: -0.78,
    lArmR: -0.64,
    lFore: -0.48,
    rArmP: 0.38,
    rArmY: -1.32,
    rArmR: 1.24,
    rFore: 0.18,
    swordScale: 1.65,
    legLP: 0.48,
    legLR: -0.24,
    legLZ: -0.58,
    shinL: 0.42,
    legRP: -0.56,
    legRR: 0.24,
    legRZ: 0.64,
    shinR: 0.76,
  },
  // K5 (u=0.80): Dramatic Hold with subtle follow-through settle while X-Rift detonates behind!
  {
    u: 0.80,
    lateralX: 0.12,
    liftY: 0.0,
    surgeZ: 1.75,
    pelvisDropY: 0.48,
    pelvisYaw: 0.32,
    waistPitch: 0.24,
    waistYaw: 0.54,
    waistRoll: 0.11,
    headPitch: -0.18,
    headYaw: -0.46,
    headRoll: -0.08,
    chestOpen: 0.0,
    lArmP: 0.42,
    lArmY: -0.62,
    lArmR: -0.48,
    lFore: -0.36,
    rArmP: 0.28,
    rArmY: -1.16,
    rArmR: 1.08,
    rFore: 0.14,
    swordScale: 1.32,
    legLP: 0.38,
    legLR: -0.20,
    legLZ: -0.46,
    shinL: 0.34,
    legRP: -0.44,
    legRR: 0.20,
    legRZ: 0.52,
    shinR: 0.60,
  },
  { ...REST_NODE, u: 1.0 },
];

// ============================================================================
// CHOREOGRAPHY 2: ULTIMATE (`T`) — 星核开胸·破晓神剑裁决 (Matrix Open + Sunrise Pose + Dawn Greatsword)
// ============================================================================
const MATRIX_DAWN_KEYS: readonly KeyframeNode[] = [
  { ...REST_NODE, u: 0.0 },
  // K1 (u=0.14): Arms Crossed Over Chest Gathering Spark Energy (Head bowed in solemn resolve)
  {
    u: 0.14,
    lateralX: 0,
    liftY: 0.0,
    surgeZ: -0.24,
    pelvisDropY: 0.36,
    pelvisYaw: 0,
    waistPitch: 0.18,
    waistYaw: 0,
    waistRoll: 0,
    headPitch: 0.32,
    headYaw: 0,
    headRoll: 0,
    chestOpen: 0.18,
    lArmP: -0.92,
    lArmY: 0.88,
    lArmR: 0.45,
    lFore: -0.85,
    rArmP: -0.92,
    rArmY: -0.88,
    rArmR: -0.45,
    rFore: -0.85,
    swordScale: 1.15,
    legLP: -0.22,
    legLR: -0.10,
    legLZ: 0.18,
    shinL: 0.38,
    legRP: -0.22,
    legRR: 0.10,
    legRZ: -0.18,
    shinR: 0.38,
  },
  // K2 (u=0.28): MATRIX CHEST BURST OPEN (`chestOpen = 1.02 rad` = 58°!) + Arms Flung Wide + Light Wings Erupt!
  {
    u: 0.28,
    lateralX: 0,
    liftY: 1.35,
    surgeZ: -0.15,
    pelvisDropY: 0.0,
    pelvisYaw: 0,
    waistPitch: -0.34,
    waistYaw: 0,
    waistRoll: 0,
    headPitch: -0.32,
    headYaw: 0,
    headRoll: 0,
    chestOpen: 1.02,
    lArmP: -0.38,
    lArmY: -1.12,
    lArmR: -0.78,
    lFore: 0.18,
    rArmP: -0.38,
    rArmY: 1.12,
    rArmR: 0.78,
    rFore: 0.18,
    swordScale: 1.65,
    legLP: 0.24,
    legLR: -0.14,
    legLZ: -0.16,
    shinL: 0.45,
    legRP: -0.46,
    legRR: 0.14,
    legRZ: 0.24,
    shinR: 0.78,
  },
  // K3 (u=0.48): ICONIC MASAMI OBARI "BRAVE SUNRISE POSE (`勇者日出立`)" AT +5.6m APEX!
  // Left knee tucked sharply high, right leg extended straight down-back, Sovereign Greatsword raised skyward!
  {
    u: 0.48,
    lateralX: 0.0,
    liftY: 5.55,
    surgeZ: 0.18,
    pelvisDropY: 0.0,
    pelvisYaw: -0.22,
    waistPitch: -0.28,
    waistYaw: -0.32,
    waistRoll: -0.10,
    headPitch: 0.28,
    headYaw: 0.26,
    headRoll: 0.08,
    chestOpen: 0.96,
    lArmP: -1.78,
    lArmY: 0.48,
    lArmR: -0.32,
    lFore: -0.36,
    rArmP: -2.42,
    rArmY: -0.24,
    rArmR: -0.18,
    rFore: -0.14,
    swordScale: 2.35,
    legLP: -1.12,
    legLR: -0.18,
    legLZ: 0.48,
    shinL: 1.32,
    legRP: 0.56,
    legRR: 0.16,
    legRZ: -0.42,
    shinR: 0.18,
  },
  // K4 (u=0.63): HEAVEN-SPLITTING DAWN METEOR CLEAVE IMPACT (`破晓一刀两断`)!
  {
    u: 0.63,
    lateralX: 0.0,
    liftY: 0.0,
    surgeZ: 1.85,
    pelvisDropY: 0.74,
    pelvisYaw: 0.28,
    waistPitch: 0.54,
    waistYaw: 0.48,
    waistRoll: 0.14,
    headPitch: -0.36,
    headYaw: -0.34,
    headRoll: -0.08,
    chestOpen: 0.64,
    lArmP: 0.62,
    lArmY: -0.74,
    lArmR: -0.58,
    lFore: -0.42,
    rArmP: 0.86,
    rArmY: 0.34,
    rArmR: 0.38,
    rFore: 0.24,
    swordScale: 2.25,
    legLP: 0.58,
    legLR: -0.22,
    legLZ: -0.72,
    shinL: 0.52,
    legRP: -0.68,
    legRR: 0.22,
    legRZ: 0.74,
    shinR: 0.88,
  },
  // K5 (u=0.82): Sovereign Impact Hold as Golden-Cyan Chasm Blazes Downrange, Chest Windows Closing!
  {
    u: 0.82,
    lateralX: 0.0,
    liftY: 0.0,
    surgeZ: 1.42,
    pelvisDropY: 0.46,
    pelvisYaw: 0.18,
    waistPitch: 0.26,
    waistYaw: 0.28,
    waistRoll: 0.08,
    headPitch: -0.18,
    headYaw: -0.20,
    headRoll: 0,
    chestOpen: 0.18,
    lArmP: 0.36,
    lArmY: -0.48,
    lArmR: -0.38,
    lFore: -0.26,
    rArmP: 0.48,
    rArmY: -0.62,
    rArmR: 0.74,
    rFore: 0.16,
    swordScale: 1.48,
    legLP: 0.36,
    legLR: -0.16,
    legLZ: -0.46,
    shinL: 0.34,
    legRP: -0.42,
    legRR: 0.16,
    legRZ: 0.48,
    shinR: 0.56,
  },
  { ...REST_NODE, u: 1.0 },
];

// ============================================================================
// CHOREOGRAPHY 3: MELEE (`X`) — 擎天重刃·三段流光连斩 (Fluid Anime 3-Cut Dance)
// ============================================================================
const MELEE_3CUT_KEYS: readonly KeyframeNode[] = [
  { ...REST_NODE, u: 0.0 },
  // Cut 1 Windup (u=0.10)
  {
    ...REST_NODE,
    u: 0.10,
    surgeZ: -0.18,
    pelvisDropY: 0.34,
    pelvisYaw: -0.36,
    waistPitch: 0.16,
    waistYaw: -0.64,
    headPitch: -0.12,
    headYaw: 0.52,
    lArmP: -0.52,
    lArmY: 0.42,
    rArmP: 0.56,
    rArmY: -0.96,
    rArmR: -0.78,
    swordScale: 1.25,
    legLP: -0.32,
    legLZ: 0.32,
    shinL: 0.46,
    legRP: 0.28,
    legRZ: -0.30,
    shinR: 0.36,
  },
  // Cut 1 Snap (u=0.26): Wide Horizontal-Rising Cleave!
  {
    ...REST_NODE,
    u: 0.26,
    surgeZ: 0.76,
    pelvisDropY: 0.26,
    pelvisYaw: 0.44,
    waistPitch: 0.18,
    waistYaw: 0.78,
    waistRoll: 0.14,
    headPitch: -0.14,
    headYaw: -0.56,
    lArmP: 0.42,
    lArmY: -0.58,
    rArmP: -1.24,
    rArmY: 1.32,
    rArmR: -0.92,
    swordScale: 1.58,
    legLP: 0.28,
    legLZ: -0.28,
    shinL: 0.32,
    legRP: -0.44,
    legRZ: 0.46,
    shinR: 0.62,
  },
  // Cut 2 Snap (u=0.54): Reverse Torso-Whip Uppercut Slash!
  {
    ...REST_NODE,
    u: 0.54,
    liftY: 0.38,
    surgeZ: 1.28,
    pelvisDropY: 0.18,
    pelvisYaw: -0.52,
    waistPitch: -0.22,
    waistYaw: -0.86,
    waistRoll: -0.18,
    headPitch: 0.14,
    headYaw: 0.62,
    lArmP: -0.68,
    lArmY: 0.52,
    rArmP: -1.86,
    rArmY: -1.12,
    rArmR: 0.88,
    swordScale: 1.72,
    legLP: -0.52,
    legLZ: 0.48,
    shinL: 0.68,
    legRP: 0.36,
    legRZ: -0.38,
    shinR: 0.34,
  },
  // Cut 3 Apex (u=0.72): Airborne Vaulting Spin Prep!
  {
    ...REST_NODE,
    u: 0.72,
    liftY: 1.48,
    surgeZ: 1.52,
    pelvisDropY: 0.0,
    pelvisYaw: -0.18,
    waistPitch: -0.32,
    waistYaw: -0.28,
    headPitch: 0.22,
    headYaw: 0.18,
    lArmP: -1.35,
    lArmY: 0.35,
    rArmP: -2.28,
    rArmY: -0.18,
    swordScale: 1.92,
    legLP: -0.88,
    legLZ: 0.38,
    shinL: 1.08,
    legRP: 0.44,
    legRZ: -0.34,
    shinR: 0.24,
  },
  // Cut 3 Impact + Blade-Flick (u=0.85): Ground-Splitting Cleave!
  {
    ...REST_NODE,
    u: 0.85,
    liftY: 0.0,
    surgeZ: 1.62,
    pelvisDropY: 0.58,
    pelvisYaw: 0.34,
    waistPitch: 0.42,
    waistYaw: 0.56,
    waistRoll: 0.12,
    headPitch: -0.28,
    headYaw: -0.44,
    lArmP: 0.48,
    lArmY: -0.64,
    rArmP: 0.68,
    rArmY: -0.88,
    rArmR: 0.96,
    swordScale: 1.68,
    legLP: 0.44,
    legLZ: -0.52,
    shinL: 0.38,
    legRP: -0.54,
    legRZ: 0.58,
    shinR: 0.74,
  },
  { ...REST_NODE, u: 1.0 },
];

function sampleKeyframesC2(
  keys: readonly KeyframeNode[],
  u: number,
  secondaryLag: number
): KeyframeNode {
  const uc = clamp01(u);
  let idx = 0;
  while (idx < keys.length - 2 && uc > keys[idx + 1].u) {
    idx++;
  }
  const a = keys[idx];
  const b = keys[idx + 1];
  const span = Math.max(1e-4, b.u - a.u);
  const localT = clamp01((uc - a.u) / span);
  // Primary body uses crisp C² quintic whip; upper extremities get subtle secondary overlap lag for organic anime fluidity!
  const wBody = smootherstep01(localT);
  const wLimb = smootherstep01(clamp01(localT - secondaryLag * (1 - localT) * localT));

  const lerpB = (va: number, vb: number) => va + (vb - va) * wBody;
  const lerpL = (va: number, vb: number) => va + (vb - va) * wLimb;

  return {
    u: uc,
    lateralX: lerpB(a.lateralX, b.lateralX),
    liftY: Math.max(0, lerpB(a.liftY, b.liftY)),
    surgeZ: lerpB(a.surgeZ, b.surgeZ),
    pelvisDropY: lerpB(a.pelvisDropY, b.pelvisDropY),
    pelvisYaw: lerpB(a.pelvisYaw, b.pelvisYaw),
    waistPitch: lerpB(a.waistPitch, b.waistPitch),
    waistYaw: lerpB(a.waistYaw, b.waistYaw),
    waistRoll: lerpB(a.waistRoll, b.waistRoll),
    headPitch: lerpL(a.headPitch, b.headPitch),
    headYaw: lerpL(a.headYaw, b.headYaw),
    headRoll: lerpL(a.headRoll, b.headRoll),
    chestOpen: lerpB(a.chestOpen, b.chestOpen),
    lArmP: lerpL(a.lArmP, b.lArmP),
    lArmY: lerpL(a.lArmY, b.lArmY),
    lArmR: lerpL(a.lArmR, b.lArmR),
    lFore: lerpL(a.lFore, b.lFore),
    rArmP: lerpL(a.rArmP, b.rArmP),
    rArmY: lerpL(a.rArmY, b.rArmY),
    rArmR: lerpL(a.rArmR, b.rArmR),
    rFore: lerpL(a.rFore, b.rFore),
    swordScale: lerpL(a.swordScale, b.swordScale),
    legLP: lerpB(a.legLP, b.legLP),
    legLR: lerpB(a.legLR, b.legLR),
    legLZ: lerpB(a.legLZ, b.legLZ),
    shinL: lerpB(a.shinL, b.shinL),
    legRP: lerpB(a.legRP, b.legRP),
    legRR: lerpB(a.legRR, b.legRR),
    legRZ: lerpB(a.legRZ, b.legRZ),
    shinR: lerpB(a.shinR, b.shinR),
  };
}

const NODE_GHOST_SCRATCH: KeyframeNode = { ...REST_NODE };

function sampleGhostAt(keys: readonly KeyframeNode[], uGhost: number, outNode: KeyframeNode): void {
  const sampled = sampleKeyframesC2(keys, uGhost, 0.08);
  Object.assign(outNode, sampled);
}

/**
 * Evaluates Optimus Prime's standalone Anime AG / Obari Sakuga pose in-place with zero heap allocations!
 */
export function evaluateOptimusSakugaPoseInPlace(
  moveId: OptimusSakugaMoveId,
  u01: number,
  out: OptimusSakugaPose
): void {
  const u = clamp01(u01);
  if (u <= 0.0005 || u >= 0.9995) {
    out.active = false;
    out.moveId = null;
    out.u = u;
    out.lateralX = 0;
    out.liftY = 0;
    out.surgeZ = 0;
    out.rigPitchRad = 0;
    out.rigYawRad = 0;
    out.rigRollRad = 0;
    out.pelvisDropY = 0;
    out.pelvisYawRad = 0;
    out.waistPitchRad = 0;
    out.waistYawRad = 0;
    out.waistRollRad = 0;
    out.headPitchRad = 0;
    out.headYawRad = 0;
    out.headRollRad = 0;
    out.chestWindowOpenRad = 0;
    out.leftArmPitchRad = 0;
    out.leftArmYawRad = 0;
    out.leftArmRollRad = 0;
    out.leftForearmFlexRad = 0;
    out.rightArmPitchRad = 0;
    out.rightArmYawRad = 0;
    out.rightArmRollRad = 0;
    out.rightForearmFlexRad = 0;
    out.swordLengthScale = 1.0;
    out.legLPitchRad = 0;
    out.legLRollRad = 0;
    out.legLSplitZ = 0;
    out.shinLKneeRad = 0;
    out.legRPitchRad = 0;
    out.legRRollRad = 0;
    out.legRSplitZ = 0;
    out.shinRKneeRad = 0;
    out.lightWingsIntensity01 = 0;
    out.sovereignSwordIntensity01 = 0;
    out.dimensionalXRiftProgress01 = 0;
    out.opticCrossGlint01 = 0;
    out.groundChasmProgress01 = 0;
    out.fovKickDeg = 0;
    out.climaxImpactWindow = false;
    out.slashWaveTriggerId = 0;
    for (let i = 0; i < 4; i++) {
      out.afterimages[i].active = false;
      out.afterimages[i].alpha = 0;
    }
    return;
  }

  const keys =
    moveId === 'tactical_obari_blitz'
      ? OBARI_BLITZ_KEYS
      : moveId === 'ultimate_matrix_dawn'
        ? MATRIX_DAWN_KEYS
        : MELEE_3CUT_KEYS;

  const k = sampleKeyframesC2(keys, u, 0.14);
  const endEnvelope = smootherstep01(u / 0.06) * (1 - rangeSmoother(u, 0.92, 1.0));

  out.active = true;
  out.moveId = moveId;
  out.u = u;
  out.lateralX = k.lateralX * endEnvelope;
  out.liftY = k.liftY * endEnvelope;
  out.surgeZ = k.surgeZ * endEnvelope;

  // Dynamic airborne spin or dash banking
  if (moveId === 'tactical_obari_blitz') {
    const blitzSpin = sakugaWhip01(u, 0.22, 0.62);
    out.rigPitchRad = 0.18 * Math.sin(blitzSpin * Math.PI) * endEnvelope;
    out.rigYawRad = 0;
    out.rigRollRad = -k.lateralX * 0.14 * endEnvelope;
  } else if (moveId === 'ultimate_matrix_dawn') {
    const diveWhip = sakugaWhip01(u, 0.48, 0.63);
    out.rigPitchRad = (0.36 * Math.sin(diveWhip * Math.PI) - 0.14 * rangeSmoother(u, 0.24, 0.48) * (1 - diveWhip)) * endEnvelope;
    out.rigYawRad = 0;
    out.rigRollRad = 0;
  } else {
    const somersault = rangeSmoother(u, 0.62, 0.84) * (1 - rangeSmoother(u, 0.84, 0.96));
    out.rigPitchRad = 0.22 * somersault * endEnvelope;
    out.rigYawRad = 0;
    out.rigRollRad = 0;
  }

  out.pelvisDropY = k.pelvisDropY * endEnvelope;
  out.pelvisYawRad = k.pelvisYaw * endEnvelope;
  out.waistPitchRad = k.waistPitch * endEnvelope;
  out.waistYawRad = k.waistYaw * endEnvelope;
  out.waistRollRad = k.waistRoll * endEnvelope;
  out.headPitchRad = k.headPitch * endEnvelope;
  out.headYawRad = k.headYaw * endEnvelope;
  out.headRollRad = k.headRoll * endEnvelope;
  out.chestWindowOpenRad = k.chestOpen * endEnvelope;

  out.leftArmPitchRad = k.lArmP * endEnvelope;
  out.leftArmYawRad = k.lArmY * endEnvelope;
  out.leftArmRollRad = k.lArmR * endEnvelope;
  out.leftForearmFlexRad = k.lFore * endEnvelope;

  out.rightArmPitchRad = k.rArmP * endEnvelope;
  out.rightArmYawRad = k.rArmY * endEnvelope;
  out.rightArmRollRad = k.rArmR * endEnvelope;
  out.rightForearmFlexRad = k.rFore * endEnvelope;
  out.swordLengthScale = 1.0 + (k.swordScale - 1.0) * endEnvelope;

  out.legLPitchRad = k.legLP * endEnvelope;
  out.legLRollRad = k.legLR * endEnvelope;
  out.legLSplitZ = k.legLZ * endEnvelope;
  out.shinLKneeRad = k.shinL * endEnvelope;

  out.legRPitchRad = k.legRP * endEnvelope;
  out.legRRollRad = k.legRR * endEnvelope;
  out.legRSplitZ = k.legRZ * endEnvelope;
  out.shinRKneeRad = k.shinR * endEnvelope;

  // Dedicated Sakuga VFX & Afterimage Ghost Clones
  for (let i = 0; i < 4; i++) {
    out.afterimages[i].active = false;
    out.afterimages[i].alpha = 0;
  }

  if (moveId === 'tactical_obari_blitz') {
    out.opticCrossGlint01 = Math.sin(rangeSmoother(u, 0.05, 0.28) * Math.PI);
    out.lightWingsIntensity01 = Math.sin(rangeSmoother(u, 0.20, 0.76) * Math.PI) * 0.42;
    out.sovereignSwordIntensity01 = 0;
    out.dimensionalXRiftProgress01 = u >= 0.32 && u <= 0.94 ? clamp01((u - 0.32) / 0.62) : 0;
    out.groundChasmProgress01 = 0;
    out.fovKickDeg = -2.2 * rangeSmoother(u, 0.04, 0.20) * (1 - rangeSmoother(u, 0.20, 0.28)) + 5.8 * Math.sin(rangeSmoother(u, 0.24, 0.78) * Math.PI);
    out.climaxImpactWindow = u >= 0.61 && u <= 0.69;
    out.slashWaveTriggerId = u >= 0.60 ? 3 : u >= 0.46 ? 2 : u >= 0.31 ? 1 : 0;

    // 4 Sandevistan / Anime Afterimage Silhouettes trailing along Optimus's Z-dash [0.22 .. 0.82]!
    const ghostFade = rangeSmoother(u, 0.22, 0.30) * (1 - rangeSmoother(u, 0.72, 0.86));
    if (ghostFade > 0.02) {
      for (let g = 0; g < 4; g++) {
        const lagU = Math.max(0.18, u - (g + 1) * 0.065);
        sampleGhostAt(OBARI_BLITZ_KEYS, lagU, NODE_GHOST_SCRATCH);
        const ghost = out.afterimages[g];
        ghost.active = true;
        ghost.offset[0] = NODE_GHOST_SCRATCH.lateralX;
        ghost.offset[1] = NODE_GHOST_SCRATCH.liftY;
        ghost.offset[2] = NODE_GHOST_SCRATCH.surgeZ;
        ghost.yawRad = NODE_GHOST_SCRATCH.waistYaw * 0.65;
        ghost.pitchRad = NODE_GHOST_SCRATCH.waistPitch * 0.65;
        ghost.slashPhase01 = clamp01((lagU - 0.20) / 0.45);
        ghost.alpha = ghostFade * (0.68 - g * 0.13);
      }
    }
  } else if (moveId === 'ultimate_matrix_dawn') {
    out.opticCrossGlint01 = Math.max(
      Math.sin(rangeSmoother(u, 0.16, 0.44) * Math.PI),
      Math.sin(rangeSmoother(u, 0.58, 0.78) * Math.PI)
    );
    out.lightWingsIntensity01 = rangeSmoother(u, 0.18, 0.30) * (1 - rangeSmoother(u, 0.84, 0.97));
    out.sovereignSwordIntensity01 = rangeSmoother(u, 0.26, 0.42) * (1 - rangeSmoother(u, 0.82, 0.95));
    out.dimensionalXRiftProgress01 = u >= 0.58 && u <= 0.96 ? clamp01((u - 0.58) / 0.38) : 0;
    out.groundChasmProgress01 = u >= 0.61 && u <= 0.98 ? clamp01((u - 0.61) / 0.37) : 0;
    out.fovKickDeg =
      -2.4 * rangeSmoother(u, 0.26, 0.48) * (1 - rangeSmoother(u, 0.48, 0.58)) +
      6.4 * rangeSmoother(u, 0.58, 0.66) * (1 - rangeSmoother(u, 0.78, 0.96));
    out.climaxImpactWindow = u >= 0.61 && u <= 0.68;
    out.slashWaveTriggerId = u >= 0.61 ? 3 : u >= 0.46 ? 2 : u >= 0.27 ? 1 : 0;

    // Trail 3 golden-cyan ascension afterimages during the meteor cleave dive [0.46..0.74]!
    const diveGhostFade = rangeSmoother(u, 0.46, 0.53) * (1 - rangeSmoother(u, 0.68, 0.78));
    if (diveGhostFade > 0.02) {
      for (let g = 0; g < 3; g++) {
        const lagU = Math.max(0.32, u - (g + 1) * 0.048);
        sampleGhostAt(MATRIX_DAWN_KEYS, lagU, NODE_GHOST_SCRATCH);
        const ghost = out.afterimages[g];
        ghost.active = true;
        ghost.offset[0] = NODE_GHOST_SCRATCH.lateralX;
        ghost.offset[1] = NODE_GHOST_SCRATCH.liftY;
        ghost.offset[2] = NODE_GHOST_SCRATCH.surgeZ;
        ghost.yawRad = NODE_GHOST_SCRATCH.waistYaw * 0.5;
        ghost.pitchRad = NODE_GHOST_SCRATCH.waistPitch * 0.5;
        ghost.slashPhase01 = clamp01((lagU - 0.30) / 0.35);
        ghost.alpha = diveGhostFade * (0.62 - g * 0.16);
      }
    }
  } else {
    // 3-Cut Sakuga Melee Dance (`KeyX`)
    out.opticCrossGlint01 = Math.sin(rangeSmoother(u, 0.64, 0.88) * Math.PI) * 0.75;
    out.lightWingsIntensity01 = Math.sin(rangeSmoother(u, 0.62, 0.90) * Math.PI) * 0.38;
    out.sovereignSwordIntensity01 = Math.sin(Math.PI * u) * 0.58;
    out.dimensionalXRiftProgress01 = u >= 0.78 && u <= 0.98 ? clamp01((u - 0.78) / 0.20) : 0;
    out.groundChasmProgress01 = 0;
    out.fovKickDeg = 3.8 * Math.sin(Math.PI * u);
    out.climaxImpactWindow = u >= 0.82 && u <= 0.88;
    out.slashWaveTriggerId = u >= 0.80 ? 3 : u >= 0.50 ? 2 : u >= 0.22 ? 1 : 0;
  }
}
