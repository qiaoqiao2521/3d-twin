/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';

/**
 * Pure, Zero-GC Smooth Lerp & Quaternion Slerp Transformation Interpolation Engine.
 *
 * Eliminates the two root causes of visual twitching ("抽搐") and mid-transformation
 * stalling ("停滞") in the CybertronForgeViewport render loop:
 * 1. Progress Controller: Replaces harsh constant-velocity linear stepping & endpoint snapping
 *    with a C² minimum-jerk S-curve + frame-rate-independent exponential Lerp.
 * 2. Continuous Wave Carrier + Shortest-Arc Quaternion Slerp: Eliminates Euler gimbal-lock
 *    whips/360° flips and dead-frozen wave plateaus during transformation.
 * 3. Per-Part Temporal Lerp + Slerp Smoother: Smoothly filters all 2,480 instanced part
 *    positions (Vector3 Lerp) and orientations (shortest-arc Quaternion Slerp) in flat
 *    Float32Arrays with zero per-frame heap allocations.
 */

export interface SmoothTransformProgressState {
  /** Displayed smoothly filtered transformation progress [0..1] */
  smoothedProgress: number;
  /** Internal normalized transition clock u in [0..1] when auto-transforming */
  transitionU: number;
  /** Starting progress snapshot when an auto-transition begins */
  transitionStart: number;
  /** Target progress [0..1] when auto-transforming, or null when manual/idle */
  autoTarget: number | null;
  /** Desired manual scrub target [0..1] when user drags slider, or null */
  scrubTarget: number | null;
  /** Smoothed instantaneous velocity |dp/dt| */
  velocityAbs: number;
}

export interface SmoothProgressStepResult {
  progress: number;
  arrivedAtAutoTarget: boolean;
  dpDtAbs: number;
}

export function createSmoothTransformProgressState(
  initialProgress = 0.0
): SmoothTransformProgressState {
  const p = clamp01(initialProgress);
  return {
    smoothedProgress: p,
    transitionU: 0,
    transitionStart: p,
    autoTarget: null,
    scrubTarget: null,
    velocityAbs: 0,
  };
}

function clamp01(v: number): number {
  return v <= 0 ? 0 : v >= 1 ? 1 : v;
}

/**
 * C² Quintic Hermite smoothstep on [0..1] with zero first & second derivatives at boundaries.
 */
export function quinticEase01(u: number): number {
  const t = clamp01(u);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/**
 * Hybrid C² S-curve with gentle linear floor (18% linear + 82% quintic) so transformation
 * launches and settles with silky inertia while NEVER feeling stalled/sluggish near 0 or 1.
 */
export function minimumJerkNonStallingEase01(u: number): number {
  const t = clamp01(u);
  const q = quinticEase01(t);
  return 0.18 * t + 0.82 * q;
}

/**
 * Begins an automatic smooth S-curve transformation toward `target` (0 or 1).
 */
export function startSmoothAutoTransform(
  state: SmoothTransformProgressState,
  target: number
): void {
  const clampedTarget = clamp01(target);
  state.transitionStart = state.smoothedProgress;
  state.transitionU = 0;
  state.autoTarget = clampedTarget;
  state.scrubTarget = null;
}

/**
 * Sets a manual scrub target that the render loop will smoothly Lerp toward.
 */
export function setSmoothScrubTarget(
  state: SmoothTransformProgressState,
  target: number,
  immediate = false
): void {
  const clampedTarget = clamp01(target);
  state.autoTarget = null;
  if (immediate) {
    state.smoothedProgress = clampedTarget;
    state.scrubTarget = null;
    state.velocityAbs = 0;
  } else {
    state.scrubTarget = clampedTarget;
  }
}

/**
 * Forces the progress state synchronously (e.g. during cinematic intro/showcase/reset).
 */
export function syncSmoothTransformProgress(
  state: SmoothTransformProgressState,
  exactProgress: number
): void {
  const clamped = clamp01(exactProgress);
  state.smoothedProgress = clamped;
  state.transitionStart = clamped;
  state.transitionU = 0;
  state.autoTarget = null;
  state.scrubTarget = null;
  state.velocityAbs = 0;
}

/**
 * Advances the smooth progress state by `dtSec`.
 * - Auto-transform: advances `transitionU` smoothly across `durationSec` using
 *   `minimumJerkNonStallingEase01`, guaranteeing monotonic, non-stalling, twitch-free motion.
 * - Manual scrub: uses frame-rate-independent exponential Lerp (`1 - exp(-lambda * dt)`).
 */
export function stepSmoothTransformProgress(
  state: SmoothTransformProgressState,
  dtSec: number,
  durationSec: number,
  speedMultiplier = 1.0,
  scrubLambda = 16.0
): SmoothProgressStepResult {
  const dt = Math.max(0.0005, Math.min(0.1, dtSec));
  const prevP = state.smoothedProgress;
  let arrivedAtAutoTarget = false;

  if (state.autoTarget !== null) {
    const span = Math.abs(state.autoTarget - state.transitionStart);
    const effDuration = Math.max(0.18, durationSec * Math.max(0.28, span));
    const du = (dt * Math.max(0.1, speedMultiplier)) / effDuration;
    state.transitionU = Math.min(1.0, state.transitionU + du);

    const eased = minimumJerkNonStallingEase01(state.transitionU);
    const desired = state.transitionStart + (state.autoTarget - state.transitionStart) * eased;

    // Gentle secondary exponential Lerp eliminates coarse-dt stepping artifacts
    const followAlpha = state.transitionU >= 0.999 ? 1.0 : 1.0 - Math.exp(-26.0 * dt);
    state.smoothedProgress = clamp01(prevP + (desired - prevP) * followAlpha);

    if (state.transitionU >= 1.0 && Math.abs(state.autoTarget - state.smoothedProgress) < 0.0015) {
      state.smoothedProgress = state.autoTarget;
      state.autoTarget = null;
      state.transitionU = 0;
      arrivedAtAutoTarget = true;
    }
  } else if (state.scrubTarget !== null) {
    const diff = state.scrubTarget - prevP;
    if (Math.abs(diff) <= 0.0005) {
      state.smoothedProgress = state.scrubTarget;
      state.scrubTarget = null;
    } else {
      const alpha = 1.0 - Math.exp(-Math.max(4.0, scrubLambda) * dt);
      state.smoothedProgress = clamp01(prevP + diff * alpha);
    }
  }

  const instantVel = Math.abs(state.smoothedProgress - prevP) / dt;
  const velAlpha = 1.0 - Math.exp(-14.0 * dt);
  state.velocityAbs = state.velocityAbs + (instantVel - state.velocityAbs) * velAlpha;

  return {
    progress: state.smoothedProgress,
    arrivedAtAutoTarget,
    dpDtAbs: state.velocityAbs,
  };
}

/**
 * Continuous Non-Stalling Wave Blend Factor:
 * Preserves staggered 5-wave choreography `[wStart, wEnd]` while blending in a gentle
 * 14% global quintic carrier so NO mechanical sub-assembly sits dead-frozen ("停滞")
 * while the rest of the body is transforming.
 * Strictly satisfies: f(0) === 0 and f(1) === 1.
 */
export function computeContinuousWaveBlendU(
  globalProgress: number,
  wStart: number,
  wEnd: number
): number {
  const p = clamp01(globalProgress);
  if (p <= 0.00001) return 0;
  if (p >= 0.99999) return 1;
  const waveSpan = Math.max(0.06, wEnd - wStart);
  const localU = clamp01((p - wStart) / waveSpan);
  const globalCarrier = quinticEase01(p);
  return clamp01(localU * 0.86 + globalCarrier * 0.14);
}

// Module-level zero-GC scratch objects for shortest-arc Quaternion Slerp
const _slerpEulerStart = new THREE.Euler(0, 0, 0, 'XYZ');
const _slerpEulerTarget = new THREE.Euler(0, 0, 0, 'XYZ');
const _slerpEulerOut = new THREE.Euler(0, 0, 0, 'XYZ');
const _slerpQuatStart = new THREE.Quaternion();
const _slerpQuatTarget = new THREE.Quaternion();
const _slerpQuatResult = new THREE.Quaternion();

/**
 * Shortest-arc Spherical Linear Interpolation (Slerp) from start Euler angles to target Euler
 * angles, writing a unit Quaternion into `outQuat`.
 * Automatically enforces hemisphere continuity (`dot < 0 => negate target`) so parts never
 * snap or spin 360° across the antipodal boundary.
 */
export function slerpEulerToQuatInPlace(
  startRx: number,
  startRy: number,
  startRz: number,
  targetRx: number,
  targetRy: number,
  targetRz: number,
  t01: number,
  outQuat: THREE.Quaternion
): THREE.Quaternion {
  const t = clamp01(t01);
  _slerpEulerStart.set(startRx, startRy, startRz, 'XYZ');
  _slerpEulerTarget.set(targetRx, targetRy, targetRz, 'XYZ');
  _slerpQuatStart.setFromEuler(_slerpEulerStart);
  _slerpQuatTarget.setFromEuler(_slerpEulerTarget);

  if (_slerpQuatStart.dot(_slerpQuatTarget) < 0) {
    _slerpQuatTarget.set(
      -_slerpQuatTarget.x,
      -_slerpQuatTarget.y,
      -_slerpQuatTarget.z,
      -_slerpQuatTarget.w
    );
  }
  outQuat.copy(_slerpQuatStart).slerp(_slerpQuatTarget, t).normalize();
  return outQuat;
}

/**
 * Shortest-arc Quaternion Slerp between two Euler triplets, writing back smooth Euler angles
 * into `outRot` (zero heap allocations). Eliminates Euler gimbal whips during mid-transform.
 */
export function slerpEulerOrientationInPlace(
  startRx: number,
  startRy: number,
  startRz: number,
  targetRx: number,
  targetRy: number,
  targetRz: number,
  t01: number,
  outRot: [number, number, number]
): void {
  const t = clamp01(t01);
  if (t <= 0.00001) {
    outRot[0] = startRx;
    outRot[1] = startRy;
    outRot[2] = startRz;
    return;
  }
  if (t >= 0.99999) {
    outRot[0] = targetRx;
    outRot[1] = targetRy;
    outRot[2] = targetRz;
    return;
  }
  slerpEulerToQuatInPlace(
    startRx,
    startRy,
    startRz,
    targetRx,
    targetRy,
    targetRz,
    t,
    _slerpQuatResult
  );
  _slerpEulerOut.setFromQuaternion(_slerpQuatResult, 'XYZ');
  outRot[0] = _slerpEulerOut.x;
  outRot[1] = _slerpEulerOut.y;
  outRot[2] = _slerpEulerOut.z;
}

export interface PartTransformSmoothingTelemetry {
  enabled: boolean;
  mode: 'lerp_slerp_c2';
  maxPosLerpDeltaM: number;
  maxQuatSlerpDeg: number;
  lastPosAlpha: number;
  lastRotAlpha: number;
  initializedPartCount: number;
}

export interface PartTransformSmoother {
  beginFrame: (dtSec: number, isTransforming: boolean, dpDtAbs: number) => void;
  smoothPartPoseInPlace: (
    partIndex: number,
    targetPos: THREE.Vector3,
    targetQuat: THREE.Quaternion,
    snapImmediate: boolean,
    outPos: THREE.Vector3,
    outQuat: THREE.Quaternion
  ) => void;
  reset: () => void;
  getTelemetry: () => PartTransformSmoothingTelemetry;
}

const _smoothCurQuat = new THREE.Quaternion();
const _smoothTargetQuat = new THREE.Quaternion();

/**
 * Zero-GC per-part temporal Vector3 Lerp & Quaternion Slerp smoother for all 2,480 parts.
 * Smooths out frame-to-frame micro-jitters, Cannon constraint impulses, and scrub jumps
 * while preserving exact blueprint geometry at rest.
 */
export function createPartTransformSmoother(partCount: number): PartTransformSmoother {
  const count = Math.max(1, partCount);
  const posX = new Float32Array(count);
  const posY = new Float32Array(count);
  const posZ = new Float32Array(count);
  const quatX = new Float32Array(count);
  const quatY = new Float32Array(count);
  const quatZ = new Float32Array(count);
  const quatW = new Float32Array(count);
  const initialized = new Uint8Array(count);

  let framePosAlpha = 1.0;
  let frameRotAlpha = 1.0;
  let maxPosLerpDeltaM = 0.0;
  let maxQuatSlerpDeg = 0.0;
  let initializedPartCount = 0;

  const telemetry: PartTransformSmoothingTelemetry = {
    enabled: true,
    mode: 'lerp_slerp_c2',
    maxPosLerpDeltaM: 0,
    maxQuatSlerpDeg: 0,
    lastPosAlpha: 1,
    lastRotAlpha: 1,
    initializedPartCount: 0,
  };

  const reset = () => {
    initialized.fill(0);
    initializedPartCount = 0;
    maxPosLerpDeltaM = 0;
    maxQuatSlerpDeg = 0;
  };

  const beginFrame = (dtSec: number, isTransforming: boolean, dpDtAbs: number) => {
    const dt = Math.max(0.001, Math.min(0.08, dtSec));
    // During active transformation, use silky kinematic Lerp/Slerp damping (pos=20, rot=17)
    // to eliminate jitter & abrupt velocity kinks while keeping trajectories crisp and cohesive.
    // At rest / idle cruise, use responsive damping (pos=28, rot=24) so subtle animations stay agile
    // while still filtering any single-frame glitches.
    const activeMotion = isTransforming || dpDtAbs > 0.015;
    const posLambda = activeMotion ? 20.0 : 28.0;
    const rotLambda = activeMotion ? 17.0 : 24.0;

    framePosAlpha = 1.0 - Math.exp(-posLambda * dt);
    frameRotAlpha = 1.0 - Math.exp(-rotLambda * dt);
    maxPosLerpDeltaM = 0;
    maxQuatSlerpDeg = 0;
  };

  const smoothPartPoseInPlace = (
    partIndex: number,
    targetPos: THREE.Vector3,
    targetQuat: THREE.Quaternion,
    snapImmediate: boolean,
    outPos: THREE.Vector3,
    outQuat: THREE.Quaternion
  ) => {
    if (partIndex < 0 || partIndex >= count) {
      outPos.copy(targetPos);
      outQuat.copy(targetQuat);
      return;
    }

    if (snapImmediate || initialized[partIndex] === 0) {
      posX[partIndex] = targetPos.x;
      posY[partIndex] = targetPos.y;
      posZ[partIndex] = targetPos.z;
      quatX[partIndex] = targetQuat.x;
      quatY[partIndex] = targetQuat.y;
      quatZ[partIndex] = targetQuat.z;
      quatW[partIndex] = targetQuat.w;
      if (initialized[partIndex] === 0) {
        initialized[partIndex] = 1;
        initializedPartCount++;
      }
      outPos.copy(targetPos);
      outQuat.copy(targetQuat);
      return;
    }

    const cx = posX[partIndex];
    const cy = posY[partIndex];
    const cz = posZ[partIndex];

    const dx = targetPos.x - cx;
    const dy = targetPos.y - cy;
    const dz = targetPos.z - cz;
    const distSq = dx * dx + dy * dy + dz * dz;

    let nx: number;
    let ny: number;
    let nz: number;
    // Guard against huge teleport jumps (> 3.2m in one frame, e.g. camera/mode reset)
    if (distSq > 10.24 || distSq < 1e-10) {
      nx = targetPos.x;
      ny = targetPos.y;
      nz = targetPos.z;
    } else {
      nx = cx + dx * framePosAlpha;
      ny = cy + dy * framePosAlpha;
      nz = cz + dz * framePosAlpha;
      const stepDist = Math.sqrt(distSq) * framePosAlpha;
      if (stepDist > maxPosLerpDeltaM) maxPosLerpDeltaM = stepDist;
    }

    posX[partIndex] = nx;
    posY[partIndex] = ny;
    posZ[partIndex] = nz;
    outPos.set(nx, ny, nz);

    _smoothCurQuat.set(
      quatX[partIndex],
      quatY[partIndex],
      quatZ[partIndex],
      quatW[partIndex]
    );
    _smoothTargetQuat.copy(targetQuat);

    let dot = _smoothCurQuat.dot(_smoothTargetQuat);
    if (dot < 0) {
      dot = -dot;
      _smoothTargetQuat.set(
        -_smoothTargetQuat.x,
        -_smoothTargetQuat.y,
        -_smoothTargetQuat.z,
        -_smoothTargetQuat.w
      );
    }

    if (dot >= 0.999999) {
      outQuat.copy(_smoothTargetQuat);
    } else {
      const angRad = 2.0 * Math.acos(Math.min(1.0, dot));
      const stepDeg = (angRad * frameRotAlpha * 180) / Math.PI;
      if (stepDeg > maxQuatSlerpDeg) maxQuatSlerpDeg = stepDeg;
      _smoothCurQuat.slerp(_smoothTargetQuat, frameRotAlpha).normalize();
      outQuat.copy(_smoothCurQuat);
    }

    quatX[partIndex] = outQuat.x;
    quatY[partIndex] = outQuat.y;
    quatZ[partIndex] = outQuat.z;
    quatW[partIndex] = outQuat.w;
  };

  const getTelemetry = (): PartTransformSmoothingTelemetry => {
    telemetry.maxPosLerpDeltaM = Number(maxPosLerpDeltaM.toFixed(4));
    telemetry.maxQuatSlerpDeg = Number(maxQuatSlerpDeg.toFixed(2));
    telemetry.lastPosAlpha = Number(framePosAlpha.toFixed(4));
    telemetry.lastRotAlpha = Number(frameRotAlpha.toFixed(4));
    telemetry.initializedPartCount = initializedPartCount;
    return telemetry;
  };

  return {
    beginFrame,
    smoothPartPoseInPlace,
    reset,
    getTelemetry,
  };
}
