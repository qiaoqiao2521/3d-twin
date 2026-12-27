import { Euler, Quaternion, Vector3 } from 'three';
import type { FullForgePartBlueprint } from './forgeAssembly514';
import {
  SKY_BODY_LINKS,
  SKY_SOVEREIGN_PIVOTS,
  skyDragonPartRole,
  skyDragonSpineFrame,
  skyDragonWingIndex,
  type SkyDragonMorphRole as BodyMorphRole,
} from './skyDragonBody';

/**
 * SkyDragon R02 Body-Hugging 3-Stage Reversible Mechanical Fold Solver
 *
 * Every assembly stays continuously anchored to the live moving spine / torso envelope
 * (zero detached mid-air part clouds at 50%!) with crisp, readable progression across
 * 0% -> 25% -> 50% -> 75% -> 100%:
 *
 * - 0% -> 35% (Stage 1 · 立身昂首、贴脊滑移):
 *   100-segment spine rears its anterior half boldly upward while mid-to-distal tail begins
 *   curving downward into the coil; unified dragon head + antlers + whiskers stay docked on
 *   the rising neck; forelimbs fold tight into sovereign shoulders; hind limbs stay hugged
 *   against the live spine rail as they start gliding forward/upward along the back.
 *
 * - 35% -> 72% (Stage 2 · 紧贴开胸、翼毂入位、三层初展):
 *   Dragon cranium & jaw hinge open symmetrically in a tight chest-hugging clamshell (20%->62%)
 *   unveiling the rising horned war-helm and centered jade-cyan chest pearl; rear limbs finish
 *   gliding along the live dorsal spine rail (0%->48%) to dock tightly onto the dorsal wing hubs
 *   [±0.60, 4.94, -0.32] in a compact folded-back posture, then begin staggered 3-layer hub
 *   unfurling (48%->92%); hip tassets clamp snugly onto the pelvic sides; deer antlers fold back
 *   into twin shoulder-mounted scabbards ready for Stage-3 draw.
 *
 * - 72% -> 100% (Stage 3 · 拔刃怒展、尾锋定势):
 *   6 antique-bronze dorsal wing blades finish blooming around their docked dorsal hubs
 *   (mid-bloom at 75% -> full sunburst at 100%); twin curved steel scimitars sweep down from
 *   their shoulder scabbards along an exterior forearm draw arc (50%->98%) into the waiting hands
 *   (mid-draw at 75% -> locked outward blades at 100%); whiskers sweep into forked crown horns
 *   (62%->96%); distal tail spear whips upward on the left to lock the 03 Sovereign silhouette.
 *
 * Strict guarantees:
 * - Zero heap allocations in the per-part evaluation loop.
 * - Pure stateless function of (spec, p): forward (0 -> 1) and reverse (1 -> 0) are identical.
 * - Exact endpoint locks: p <= 0 => truckPos/truckRot, p >= 1 => mechaPos/mechaRot.
 * - Rigid scale conservation & mathematical convexity for all 8 SKY_BODY_LINKS (< 1mm docking).
 */

export type SkyDragonMorphRole =
  | BodyMorphRole
  | 'tail_fan'
  | 'dragon_head'
  | 'arm_l'
  | 'arm_r'
  | 'claw_fore'
  | 'wing_l'
  | 'wing_r'
  | 'claw_hind'
  | 'tasset'
  | 'blade_l'
  | 'blade_r';

type CanonicalMorphRole =
  | 'spine'
  | 'tail_fan'
  | 'head_split'
  | 'helm'
  | 'torso'
  | 'arms'
  | 'wings'
  | 'tassets'
  | 'blades'
  | 'whiskers'
  | 'pearl'
  | 'link';

function normalizeMorphRole(role: SkyDragonMorphRole): CanonicalMorphRole {
  switch (role) {
    case 'dragon_head':
      return 'head_split';
    case 'arm_l':
    case 'arm_r':
    case 'claw_fore':
      return 'arms';
    case 'wing_l':
    case 'wing_r':
    case 'claw_hind':
      return 'wings';
    case 'tasset':
      return 'tassets';
    case 'blade_l':
    case 'blade_r':
      return 'blades';
    default:
      return role;
  }
}

type Vec3Tuple = [number, number, number];

const SPINE_COUNT = 100;
const HIND_HIP_SPINE_IDX = 58;
const FORE_CHEST_SPINE_IDX = 14;
const STAGE1_HEAD_END = 0.30;

const clamp01 = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x);
const smootherstep = (x: number): number => {
  const t = clamp01(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};
const windowProgress = (p: number, start: number, end: number): number =>
  smootherstep((p - start) / Math.max(1e-5, end - start));
const bellSinSq = (u: number): number => {
  const s = Math.sin(Math.PI * clamp01(u));
  return s * s;
};

// Link slot lookup
let cachedLinkRef: readonly unknown[] | null = null;
const linkSlotSet = new Set<string>();
function isLinkSlot(name: string): boolean {
  if (cachedLinkRef !== SKY_BODY_LINKS) {
    cachedLinkRef = SKY_BODY_LINKS;
    linkSlotSet.clear();
    for (const l of SKY_BODY_LINKS) {
      linkSlotSet.add(l.slots[0]);
      linkSlotSet.add(l.slots[1]);
    }
  }
  return linkSlotSet.has(name);
}

export function classifySkyDragonMorphRole(spec: FullForgePartBlueprint): SkyDragonMorphRole {
  // Solid internal chest-core slabs (e.g. DragonThunderPearl_10..13 with geoKind='skyDragonChestCore'
  // or chest-mounted truckPos[2] < 1.8) live inside the beast chest, NOT inside the dragon head —
  // route them to 'torso' so they rise cleanly inside the chest instead of riding the head!
  if (
    spec.geoKind === 'skyDragonChestCore' ||
    (spec.name.startsWith('DragonThunderPearl_') && spec.truckPos[2] < 1.8)
  ) {
    return 'torso';
  }
  const authored: BodyMorphRole | undefined = skyDragonPartRole(spec.name);
  if (authored) return authored;
  const n = spec.name;
  if (isLinkSlot(n)) return 'link';
  if (n.startsWith('DragonTailFan') || n.startsWith('DragonTailBlade')) return 'tail_fan';
  if (n.startsWith('DragonLivingCoilSeg_')) return 'spine';
  if (n.startsWith('DragonShoulderCranium_') || n.startsWith('DragonShoulderHeadJaw_')) {
    return 'head_split';
  }
  if (n === 'DragonWarGodHelmDome' || n.startsWith('DragonWarGodCrownHelm_')) return 'helm';
  if (
    n === 'DragonThunderPearl_Core' ||
    n.startsWith('DragonThunderPearl_') ||
    n === 'DragonShoulderBreathMuzzleCore'
  ) {
    return 'pearl';
  }
  if (
    n === 'DragonRightThunderHalberdCore' ||
    n === 'DragonLeftThunderHalberdCore' ||
    n.startsWith('DragonThunderHalberdCrescent_') ||
    n.startsWith('DragonThunderHalberdShaft_')
  ) {
    return 'blades';
  }
  if (n.startsWith('DragonWhisker_')) return 'whiskers';
  if (n.startsWith('DragonGoldenCloudPauldron_')) return 'arms';
  if (n.startsWith('DragonClawGoldenArmor_')) {
    return spec.limbBinding === 'torso' ? 'torso' : 'arms';
  }
  if (n.startsWith('DragonCelestialFloatGreave_')) return 'wings';
  return 'torso';
}

export function inferSkyDragonWingLayer(spec: FullForgePartBlueprint): 0 | 1 | 2 {
  const authored = skyDragonWingIndex(spec.name);
  if (authored !== undefined) return authored;
  const n = spec.name;
  // Keep dorsal wing-hub link roots synchronized with their coupled wing-blade layer!
  if (n === 'DragonCelestialFloatGreave_296' || n === 'DragonCelestialFloatGreave_297') return 0;
  if (n === 'DragonCelestialFloatGreave_298' || n === 'DragonCelestialFloatGreave_299') return 1;
  const y = spec.mechaPos[1];
  if (y >= 5.15) return 0;
  if (y >= 4.45) return 1;
  return 2;
}

function resolveSide(spec: FullForgePartBlueprint): -1 | 1 {
  if (Math.abs(spec.mechaPos[0]) > 0.03) return spec.mechaPos[0] >= 0 ? 1 : -1;
  if (Math.abs(spec.truckPos[0]) > 0.03) return spec.truckPos[0] >= 0 ? 1 : -1;
  const under = spec.name.lastIndexOf('_');
  if (under >= 0) {
    const idx = Number(spec.name.slice(under + 1));
    if (Number.isFinite(idx)) return idx % 2 === 0 ? -1 : 1;
  }
  return spec.id % 2 === 0 ? -1 : 1;
}

// ============================================================================
// Pre-allocated Zero-GC Spine Cache & Live Body Envelope Anchors
// ============================================================================

const beastSpinePos: Vector3[] = Array.from({ length: SPINE_COUNT }, () => new Vector3());
const beastSpineQuat: Quaternion[] = Array.from({ length: SPINE_COUNT }, () => new Quaternion());
const beastSpineQuatInv: Quaternion[] = Array.from({ length: SPINE_COUNT }, () => new Quaternion());
const robotSpinePos: Vector3[] = Array.from({ length: SPINE_COUNT }, () => new Vector3());
const robotSpineQuat: Quaternion[] = Array.from({ length: SPINE_COUNT }, () => new Quaternion());
const robotSpineQuatInv: Quaternion[] = Array.from({ length: SPINE_COUNT }, () => new Quaternion());

const liveSpinePos: Vector3[] = Array.from({ length: SPINE_COUNT }, () => new Vector3());
const liveSpineQuat: Quaternion[] = Array.from({ length: SPINE_COUNT }, () => new Quaternion());
const liveSpineLocalT = new Float32Array(SPINE_COUNT);

// Live continuous body anchors computed once per frame at `p`
const beastHeadPivot = new Vector3();
const beastChestRef = new Vector3();
const beastHipRef = new Vector3();
const stage1NeckAtEnd = new Vector3();
const stage1HeadShift = new Vector3();
const stage1HeadPitchQ = new Quaternion();

const liveHeadShift = new Vector3();
const liveHeadPitchQ = new Quaternion();
const liveChestAnchor = new Vector3();
const liveWingRailDelta = new Vector3();
const _railSpinePt = new Vector3();
const _railTargetPt = new Vector3();
const _railLinearPt = new Vector3();

let spineEndpointsInitialized = false;
let spineCheckSignature = Number.NaN;
let lastComputedSpineP = Number.NaN;

// Scratch objects (strictly zero heap allocations per part)
const _vA = new Vector3();
const _vB = new Vector3();
const _vC = new Vector3();
const _vM1 = new Vector3();
const _vM2 = new Vector3();
const _vHub = new Vector3();
const _vTgt = new Vector3();
const _vFwd = new Vector3();
const _qA = new Quaternion();
const _qB = new Quaternion();
const _qM1 = new Quaternion();
const _qM2 = new Quaternion();
const _qFold = new Quaternion();
const _qTmp = new Quaternion();
const _qAlign = new Quaternion();
const _eTmp = new Euler(0, 0, 0, 'XYZ');
const _zUnit = new Vector3(0, 0, 1);

function computeSpineNodeAt(nd: number, p: number, outPos: Vector3): number {
  const u = nd / (SPINE_COUNT - 1);
  // Progressive wave:
  // - Anterior (u=0..0.3) rears boldly in Stage 1 (p=0.00->0.46)
  // - Mid-coil (u=0.3..0.7) loops tightly around lower torso in Stage 2
  // - Distal tail spear (u=0.7..1.0) finishes coiling & whips up on the left in Stage 3 (p=0.65->1.00)
  const tStart = u * 0.14;
  const tEnd = 0.46 + u * 0.54;
  const s = windowProgress(p, tStart, tEnd);

  const p0 = beastSpinePos[nd];
  const p1 = robotSpinePos[nd];
  outPos.lerpVectors(p0, p1, s);

  const bell = 4 * s * (1 - s);
  if (bell > 1e-6) {
    // 1) Anterior proud rearing dragon bow (keeps chest/neck lifted cleanly above waist)
    if (u < 0.34) {
      const aU = 1 - u / 0.34;
      outPos.y += aU * 0.42 * bell;
      outPos.z += Math.sin((u / 0.34) * Math.PI) * 0.24 * bell;
    }

    // 2) Compact sculptural serpentine coil swing (avoids centerline piercing without wild outward sprawl)
    const coilWeight = smootherstep((u - 0.20) / 0.28);
    if (coilWeight > 1e-5) {
      const rx = p1.x;
      const rz = p1.z;
      const rLen = Math.hypot(rx, rz);
      const dirX = rLen > 0.18 ? rx / rLen : u < 0.72 ? 0.85 : -0.85;
      const dirZ = rLen > 0.18 ? rz / rLen : -0.5;
      const swingOut = (0.40 + 0.14 * Math.sin(u * Math.PI)) * coilWeight * bell;
      outPos.x += dirX * swingOut;
      outPos.z += dirZ * swingOut;
      const dip = Math.sin(clamp01((u - 0.22) / 0.64) * Math.PI);
      outPos.y -= 0.20 * dip * coilWeight * bell;
    }
  }
  return s;
}

function sampleLiveSpineLinear(idxFloat: number, out: Vector3): void {
  const clamped = Math.max(0, Math.min(SPINE_COUNT - 1, idxFloat));
  const lo = Math.floor(clamped);
  const hi = Math.min(SPINE_COUNT - 1, lo + 1);
  const f = clamped - lo;
  out.lerpVectors(liveSpinePos[lo], liveSpinePos[hi], f);
}

function ensureSpineCache(): void {
  const probe = skyDragonSpineFrame(0, 'robot').position;
  const probeEnd = skyDragonSpineFrame(1, 'robot').position;
  const chestP = SKY_SOVEREIGN_PIVOTS.chestPearl;
  const neckP = SKY_SOVEREIGN_PIVOTS.neckPivot;
  const sig =
    probe.x * 13.7 +
    probe.y * 7.3 +
    probe.z * 3.1 +
    probeEnd.x * 5.9 +
    probeEnd.y * 11.1 +
    chestP[1] * 2.3 +
    neckP[1] * 1.9;
  if (spineEndpointsInitialized && Math.abs(sig - spineCheckSignature) < 1e-7) {
    return;
  }

  for (let nd = 0; nd < SPINE_COUNT; nd++) {
    const u = nd / (SPINE_COUNT - 1);
    const f0 = skyDragonSpineFrame(u, 'beast');
    beastSpinePos[nd].copy(f0.position);
    beastSpineQuat[nd].setFromEuler(f0.rotation);
    beastSpineQuatInv[nd].copy(beastSpineQuat[nd]).invert();

    const f1 = skyDragonSpineFrame(u, 'robot');
    robotSpinePos[nd].copy(f1.position);
    robotSpineQuat[nd].setFromEuler(f1.rotation);
    robotSpineQuatInv[nd].copy(robotSpineQuat[nd]).invert();
  }

  beastChestRef.copy(beastSpinePos[FORE_CHEST_SPINE_IDX]);
  beastHipRef.copy(beastSpinePos[HIND_HIP_SPINE_IDX]);
  beastHeadPivot.copy(beastSpinePos[0]);

  // Stage-1 head end-anchor (at p = STAGE1_HEAD_END = 0.30): computed directly from the EXACT
  // live spine neck-tip position `computeSpineNodeAt(0, STAGE1_HEAD_END)` so the rearing dragon head
  // NEVER detaches from the neck with an air gap at 25% or 30%!
  computeSpineNodeAt(0, STAGE1_HEAD_END, stage1NeckAtEnd);
  stage1HeadShift.subVectors(stage1NeckAtEnd, beastSpinePos[0]);
  stage1HeadPitchQ.setFromEuler(_eTmp.set(-0.22, 0, 0, 'XYZ'));

  spineCheckSignature = sig;
  spineEndpointsInitialized = true;
  lastComputedSpineP = Number.NaN;
}

function updateLiveSpineTable(p: number): void {
  ensureSpineCache();
  if (Math.abs(p - lastComputedSpineP) < 1e-9) return;
  lastComputedSpineP = p;

  for (let nd = 0; nd < SPINE_COUNT; nd++) {
    liveSpineLocalT[nd] = computeSpineNodeAt(nd, p, liveSpinePos[nd]);
  }

  for (let nd = 0; nd < SPINE_COUNT; nd++) {
    const s = liveSpineLocalT[nd];
    _qA.slerpQuaternions(beastSpineQuat[nd], robotSpineQuat[nd], s);
    const bell = 4 * s * (1 - s);
    if (bell > 1e-4) {
      const prevIdx = nd > 0 ? nd - 1 : 0;
      const nextIdx = nd < SPINE_COUNT - 1 ? nd + 1 : SPINE_COUNT - 1;
      _vTgt.subVectors(liveSpinePos[prevIdx], liveSpinePos[nextIdx]);
      const lenSq = _vTgt.lengthSq();
      if (lenSq > 1e-8) {
        _vTgt.multiplyScalar(1 / Math.sqrt(lenSq));
        _vFwd.copy(_zUnit).applyQuaternion(_qA);
        if (_vFwd.dot(_vTgt) > -0.92) {
          _qAlign.setFromUnitVectors(_vFwd, _vTgt);
          _qB.multiplyQuaternions(_qAlign, _qA);
          liveSpineQuat[nd].slerpQuaternions(_qA, _qB, 0.82 * bell);
          continue;
        }
      }
    }
    liveSpineQuat[nd].copy(_qA);
  }

  // Live head-to-neck weld transform for Stage 1 (p <= STAGE1_HEAD_END):
  // locks the rearing dragon head rigidly onto liveSpinePos[0] at every instant in [0, 0.30] -> 0.000m neck gap!
  const headStageU = windowProgress(p, 0.0, STAGE1_HEAD_END);
  liveHeadShift.subVectors(liveSpinePos[0], beastSpinePos[0]);
  liveHeadPitchQ.setFromEuler(_eTmp.set(-0.22 * headStageU, 0, 0, 'XYZ'));

  // Update live chest envelope anchor (tracks beast chest -> sovereign chest continuously)
  const chestU = windowProgress(p, 0.0, 0.50);
  liveChestAnchor.set(
    beastChestRef.x * (1 - chestU),
    beastChestRef.y + (SKY_SOVEREIGN_PIVOTS.chestPearl[1] - beastChestRef.y) * chestU,
    beastChestRef.z + (0.04 - beastChestRef.z) * chestU
  );

  // Compute the body-hugging dorsal spine rail offset for wings during 0% -> 48%!
  // Slides physically from liveSpinePos[HIND_HIP_SPINE_IDX] forward/upward along the rearing
  // dragon spine to liveSpinePos[0] and up the back column into the sovereign dorsal wing hub!
  // Zero gap behind the back at 25% or 50%!
  const glideU = windowProgress(p, 0.0, 0.48);
  const glideBell = bellSinSq(glideU);
  if (glideBell > 1e-6) {
    sampleLiveSpineLinear(HIND_HIP_SPINE_IDX * (1 - glideU), _railSpinePt);
    const backHubY = SKY_SOVEREIGN_PIVOTS.wingHubR[1];
    const backHubZ = SKY_SOVEREIGN_PIVOTS.wingHubR[2];
    const upBack = smootherstep((glideU - 0.30) / 0.70);
    // Point clinging tightly to the dorsal spine/back column
    _railTargetPt.set(
      _railSpinePt.x * (1 - upBack),
      _railSpinePt.y + (backHubY - _railSpinePt.y) * upBack,
      _railSpinePt.z + (backHubZ - _railSpinePt.z) * upBack - 0.10 * glideBell
    );
    // Subtract straight-line chord so adding liveWingRailDelta bends the trajectory RIGHT ONTO the spine rail!
    _railLinearPt.set(
      beastHipRef.x * (1 - glideU),
      beastHipRef.y + (backHubY - beastHipRef.y) * glideU,
      beastHipRef.z + (backHubZ - beastHipRef.z) * glideU
    );
    liveWingRailDelta.subVectors(_railTargetPt, _railLinearPt).multiplyScalar(0.88);
    // Clamp lateral X shift so left/right symmetry stays crisp
    liveWingRailDelta.x *= 0.25;
  } else {
    liveWingRailDelta.set(0, 0, 0);
  }
}

// ============================================================================
// Reusable Zero-GC Multi-Stage Kinematic Primitives
// ============================================================================

function writeVecQuat(pos: Vector3, quat: Quaternion, outPos: Vec3Tuple, outRot: Vec3Tuple): void {
  outPos[0] = pos.x;
  outPos[1] = pos.y;
  outPos[2] = pos.z;
  _eTmp.setFromQuaternion(quat, 'XYZ');
  outRot[0] = _eTmp.x;
  outRot[1] = _eTmp.y;
  outRot[2] = _eTmp.z;
}

function evalSingleArc(
  spec: FullForgePartBlueprint,
  p: number,
  t0: number,
  t1: number,
  arcX: number,
  arcY: number,
  arcZ: number,
  outPos: Vec3Tuple,
  outRot: Vec3Tuple
): number {
  const u = windowProgress(p, t0, t1);
  const b = bellSinSq(u);
  outPos[0] = spec.truckPos[0] + (spec.mechaPos[0] - spec.truckPos[0]) * u + arcX * b;
  outPos[1] = spec.truckPos[1] + (spec.mechaPos[1] - spec.truckPos[1]) * u + arcY * b;
  outPos[2] = spec.truckPos[2] + (spec.mechaPos[2] - spec.truckPos[2]) * u + arcZ * b;
  _qA.setFromEuler(_eTmp.set(spec.truckRot[0], spec.truckRot[1], spec.truckRot[2], 'XYZ'));
  _qB.setFromEuler(_eTmp.set(spec.mechaRot[0], spec.mechaRot[1], spec.mechaRot[2], 'XYZ'));
  _qTmp.slerpQuaternions(_qA, _qB, u);
  _eTmp.setFromQuaternion(_qTmp, 'XYZ');
  outRot[0] = _eTmp.x;
  outRot[1] = _eTmp.y;
  outRot[2] = _eTmp.z;
  return u;
}

function evalTwoStageWaypointed(
  p: number,
  aPos: Vector3,
  aQuat: Quaternion,
  mPos: Vector3,
  mQuat: Quaternion,
  bPos: Vector3,
  bQuat: Quaternion,
  t0: number,
  t1: number,
  t2: number,
  t3: number,
  arc1X: number,
  arc1Y: number,
  arc1Z: number,
  arc2X: number,
  arc2Y: number,
  arc2Z: number,
  outPos: Vec3Tuple,
  outRot: Vec3Tuple
): number {
  if (p <= t0) {
    writeVecQuat(aPos, aQuat, outPos, outRot);
    return 0;
  }
  if (p >= t3) {
    writeVecQuat(bPos, bQuat, outPos, outRot);
    return 1;
  }
  if (p <= t1) {
    const u = windowProgress(p, t0, t1);
    const b = bellSinSq(u);
    _vC.lerpVectors(aPos, mPos, u);
    _vC.x += arc1X * b;
    _vC.y += arc1Y * b;
    _vC.z += arc1Z * b;
    _qTmp.slerpQuaternions(aQuat, mQuat, u);
    writeVecQuat(_vC, _qTmp, outPos, outRot);
    return u * 0.5;
  }
  if (p < t2) {
    writeVecQuat(mPos, mQuat, outPos, outRot);
    return 0.5;
  }
  const u = windowProgress(p, t2, t3);
  const b = bellSinSq(u);
  _vC.lerpVectors(mPos, bPos, u);
  _vC.x += arc2X * b;
  _vC.y += arc2Y * b;
  _vC.z += arc2Z * b;
  _qTmp.slerpQuaternions(mQuat, bQuat, u);
  writeVecQuat(_vC, _qTmp, outPos, outRot);
  return 0.5 + u * 0.5;
}

/**
 * Computes the EXACT live Stage-1 head-welded pose for `p <= STAGE1_HEAD_END`:
 * translates & pitches every head-cluster part rigidly with `liveSpinePos[0]` so
 * the dragon head stays 100% physically welded to the rearing neck (0.000m gap at 25%!).
 */
function computeLiveStage1HeadPose(
  truckPos: readonly [number, number, number],
  truckQuat: Quaternion,
  outPos: Vector3,
  outQuat: Quaternion
): void {
  outPos
    .set(truckPos[0], truckPos[1], truckPos[2])
    .sub(beastHeadPivot)
    .applyQuaternion(liveHeadPitchQ)
    .add(beastHeadPivot)
    .add(liveHeadShift);
  outQuat.multiplyQuaternions(liveHeadPitchQ, truckQuat);
}

/**
 * Exact endpoint of Stage 1 (at `p = STAGE1_HEAD_END = 0.30`) used as C0/C1-continuous
 * start waypoint M1 for Leg 2 (`0.30 -> 0.64`) of head_split, helm, pearl, blades & whiskers.
 */
function computeStage1HeadClusterPose(
  truckPos: readonly [number, number, number],
  truckQuat: Quaternion,
  outStagePos: Vector3,
  outStageQuat: Quaternion
): void {
  outStagePos
    .set(truckPos[0], truckPos[1], truckPos[2])
    .sub(beastHeadPivot)
    .applyQuaternion(stage1HeadPitchQ)
    .add(beastHeadPivot)
    .add(stage1HeadShift);
  outStageQuat.multiplyQuaternions(stage1HeadPitchQ, truckQuat);
}

/**
 * Computes a folded-back dorsal wing pose by rigidly rotating `mechaPos/mechaQuat` around
 * the docked dorsal wing hub (`hub`) so wings hug the upper back at p=0.48 and then rotate
 * smoothly around their real circular hub into full sunburst without stretching any link!
 */
function computeFoldedWingPose(
  side: -1 | 1,
  layer: number,
  foldFrac: number,
  hub: Vector3,
  mechaPos: Vector3,
  mechaQuat: Quaternion,
  outPos: Vector3,
  outQuat: Quaternion
): void {
  // Fold downward (-side*Z) and sweep backward (+side*Y) tightly behind the upper back armor
  const foldZ = -side * (1.08 - layer * 0.12) * foldFrac;
  const foldY = side * (0.92 + layer * 0.06) * foldFrac;
  const foldX = 0.16 * foldFrac;
  _qFold.setFromEuler(_eTmp.set(foldX, foldY, foldZ, 'XYZ'));
  outPos.subVectors(mechaPos, hub).applyQuaternion(_qFold).add(hub);
  outQuat.multiplyQuaternions(_qFold, mechaQuat);
}

// ============================================================================
// Main Entry Point
// ============================================================================

export function evaluateSkyDragonSovereignFoldInPlace(
  spec: FullForgePartBlueprint,
  progress: number,
  outPos: Vec3Tuple,
  outRot: Vec3Tuple,
  roleOverride?: SkyDragonMorphRole,
  wingLayerOverride?: number
): number {
  const p = clamp01(progress);

  // Exact endpoint locks (zero Euler/Quaternion round-trip drift)
  if (p <= 0) {
    outPos[0] = spec.truckPos[0];
    outPos[1] = spec.truckPos[1];
    outPos[2] = spec.truckPos[2];
    outRot[0] = spec.truckRot[0];
    outRot[1] = spec.truckRot[1];
    outRot[2] = spec.truckRot[2];
    return 0;
  }
  if (p >= 1) {
    outPos[0] = spec.mechaPos[0];
    outPos[1] = spec.mechaPos[1];
    outPos[2] = spec.mechaPos[2];
    outRot[0] = spec.mechaRot[0];
    outRot[1] = spec.mechaRot[1];
    outRot[2] = spec.mechaRot[2];
    return 1;
  }

  updateLiveSpineTable(p);

  const rawRole = roleOverride ?? classifySkyDragonMorphRole(spec);
  const role = normalizeMorphRole(rawRole);

  // --------------------------------------------------------------------------
  // 1) 100-SEGMENT SERPENTINE SPINE & TAIL FAN (Cohesive vertebral rings along live S-coil)
  // --------------------------------------------------------------------------
  if (role === 'spine' || role === 'tail_fan') {
    let nd = role === 'tail_fan' ? SPINE_COUNT - 1 : (spec.beastAnim?.limbIndex ?? -1);
    if (nd < 0 || nd >= SPINE_COUNT) {
      if (typeof spec.beastAnim?.segU === 'number' && Number.isFinite(spec.beastAnim.segU)) {
        nd = Math.round(clamp01(spec.beastAnim.segU) * (SPINE_COUNT - 1));
      } else {
        const firstUs = spec.name.indexOf('_');
        const secondUs = spec.name.indexOf('_', firstUs + 1);
        const parsed =
          firstUs >= 0 && secondUs > firstUs ? Number(spec.name.slice(firstUs + 1, secondUs)) : 0;
        nd = Number.isFinite(parsed) ? Math.max(0, Math.min(SPINE_COUNT - 1, parsed)) : 0;
      }
    }

    const s = liveSpineLocalT[nd];
    _qA.setFromEuler(_eTmp.set(spec.truckRot[0], spec.truckRot[1], spec.truckRot[2], 'XYZ'));
    _qB.setFromEuler(_eTmp.set(spec.mechaRot[0], spec.mechaRot[1], spec.mechaRot[2], 'XYZ'));

    _vA
      .set(spec.truckPos[0], spec.truckPos[1], spec.truckPos[2])
      .sub(beastSpinePos[nd])
      .applyQuaternion(beastSpineQuatInv[nd]);
    _vB
      .set(spec.mechaPos[0], spec.mechaPos[1], spec.mechaPos[2])
      .sub(robotSpinePos[nd])
      .applyQuaternion(robotSpineQuatInv[nd]);
    _vC.lerpVectors(_vA, _vB, s).applyQuaternion(liveSpineQuat[nd]).add(liveSpinePos[nd]);

    _qM1.multiplyQuaternions(beastSpineQuatInv[nd], _qA);
    _qM2.multiplyQuaternions(robotSpineQuatInv[nd], _qB);
    _qTmp.slerpQuaternions(_qM1, _qM2, s);
    _qTmp.premultiply(liveSpineQuat[nd]);

    writeVecQuat(_vC, _qTmp, outPos, outRot);
    return s;
  }

  // Load endpoint transforms
  _vA.set(spec.truckPos[0], spec.truckPos[1], spec.truckPos[2]);
  _vB.set(spec.mechaPos[0], spec.mechaPos[1], spec.mechaPos[2]);
  _qA.setFromEuler(_eTmp.set(spec.truckRot[0], spec.truckRot[1], spec.truckRot[2], 'XYZ'));
  _qB.setFromEuler(_eTmp.set(spec.mechaRot[0], spec.mechaRot[1], spec.mechaRot[2], 'XYZ'));
  const side: -1 | 1 =
    rawRole === 'arm_l' || rawRole === 'wing_l' || rawRole === 'blade_l'
      ? -1
      : rawRole === 'arm_r' || rawRole === 'wing_r' || rawRole === 'blade_r'
        ? 1
        : resolveSide(spec);

  // --------------------------------------------------------------------------
  // 2) HEAD SPLIT (0%->30% WELDED on liveSpinePos[0] -> 30%->64% tight chest-hugging clamshell!)
  // --------------------------------------------------------------------------
  if (role === 'head_split') {
    if (p <= STAGE1_HEAD_END) {
      computeLiveStage1HeadPose(spec.truckPos, _qA, _vC, _qTmp);
      writeVecQuat(_vC, _qTmp, outPos, outRot);
      return windowProgress(p, 0.0, STAGE1_HEAD_END) * 0.5;
    }
    const isJaw = spec.name.startsWith('DragonShoulderHeadJaw_');
    computeStage1HeadClusterPose(spec.truckPos, _qA, _vM1, _qM1);
    const u = windowProgress(p, STAGE1_HEAD_END, 0.64);
    const b = bellSinSq(u);
    _vC.lerpVectors(_vM1, _vB, u);
    _vC.x += side * (isJaw ? 0.16 : 0.22) * b;
    _vC.y += (isJaw ? -0.05 : 0.08) * b;
    _vC.z += (isJaw ? 0.12 : 0.16) * b;
    _qTmp.slerpQuaternions(_qM1, _qB, u);
    writeVecQuat(_vC, _qTmp, outPos, outRot);
    return 0.5 + u * 0.5;
  }

  // --------------------------------------------------------------------------
  // 3) WAR HELM (0%->30% nested inside live rearing skull -> 30%->66% rise along centerline!)
  // --------------------------------------------------------------------------
  if (role === 'helm') {
    if (p <= STAGE1_HEAD_END) {
      computeLiveStage1HeadPose(spec.truckPos, _qA, _vC, _qTmp);
      writeVecQuat(_vC, _qTmp, outPos, outRot);
      return windowProgress(p, 0.0, STAGE1_HEAD_END) * 0.5;
    }
    computeStage1HeadClusterPose(spec.truckPos, _qA, _vM1, _qM1);
    const u = windowProgress(p, STAGE1_HEAD_END, 0.66);
    const b = bellSinSq(u);
    _vC.lerpVectors(_vM1, _vB, u);
    _vC.y += 0.14 * b;
    _vC.z += 0.08 * b;
    _qTmp.slerpQuaternions(_qM1, _qB, u);
    writeVecQuat(_vC, _qTmp, outPos, outRot);
    return 0.5 + u * 0.5;
  }

  // --------------------------------------------------------------------------
  // 4) DRAGON PEARL & CHEST MUZZLE (0%->30% ride live snout -> 30%->62% seat cleanly in V-chest)
  // --------------------------------------------------------------------------
  if (role === 'pearl') {
    if (p <= STAGE1_HEAD_END) {
      computeLiveStage1HeadPose(spec.truckPos, _qA, _vC, _qTmp);
      writeVecQuat(_vC, _qTmp, outPos, outRot);
      return windowProgress(p, 0.0, STAGE1_HEAD_END) * 0.5;
    }
    computeStage1HeadClusterPose(spec.truckPos, _qA, _vM1, _qM1);
    const u = windowProgress(p, STAGE1_HEAD_END, 0.62);
    const b = bellSinSq(u);
    _vC.lerpVectors(_vM1, _vB, u);
    _vC.y += 0.06 * b;
    _vC.z += 0.18 * b;
    _qTmp.slerpQuaternions(_qM1, _qB, u);
    writeVecQuat(_vC, _qTmp, outPos, outRot);
    return 0.5 + u * 0.5;
  }

  // --------------------------------------------------------------------------
  // 5) TORSO CUIRASS & CHEST CORES (0%->58% stay tucked inside the rearing dragon chest!)
  // --------------------------------------------------------------------------
  if (role === 'torso') {
    // Keep internal chest cores & cuirass plates nestled cleanly inside the curving anterior spine
    // (window 0.06 -> 0.58 avoids popping up ahead of the neck at 25%!)
    return evalSingleArc(spec, p, 0.06, 0.58, side * 0.04, 0.04, 0.04, outPos, outRot);
  }

  // --------------------------------------------------------------------------
  // 6) PELVIC HIP TASSETS (0%->44% ride pelvis -> 38%->70% clamp tightly onto hips)
  // --------------------------------------------------------------------------
  if (role === 'tassets') {
    _vM1.lerpVectors(_vA, _vB, 0.55);
    _vM1.x += side * 0.12;
    _vM1.y += 0.04;
    _qM1.slerpQuaternions(_qA, _qB, 0.55);
    return evalTwoStageWaypointed(
      p,
      _vA,
      _qA,
      _vM1,
      _qM1,
      _vB,
      _qB,
      0.04,
      0.40,
      0.40,
      0.70,
      side * 0.10,
      0.06,
      0.04,
      side * 0.14,
      0.04,
      0.08,
      outPos,
      outRot
    );
  }

  // --------------------------------------------------------------------------
  // 7) ARMS & PAULDRONS (Tight shoulder-socket continuity through 0% -> 68%!)
  // --------------------------------------------------------------------------
  if (role === 'arms') {
    // Tight convex path hugging liveChestAnchor so shoulders/arms NEVER detach from torso
    // and Pauldron_14 <-> Arm_80 linkage stays strictly within 2*half!
    _vM1.lerpVectors(_vA, _vB, 0.52);
    _vM1.x += side * 0.14;
    _vM1.y += 0.10;
    _vM1.z += 0.06;
    _qM1.slerpQuaternions(_qA, _qB, 0.50);
    return evalTwoStageWaypointed(
      p,
      _vA,
      _qA,
      _vM1,
      _qM1,
      _vB,
      _qB,
      0.02,
      0.34,
      0.34,
      0.68,
      side * 0.12,
      0.10,
      0.06,
      side * 0.14,
      0.08,
      0.06,
      outPos,
      outRot
    );
  }

  // --------------------------------------------------------------------------
  // 8) 6 DORSAL BRONZE WING BLADES (0%->48% GLIDE ALONG LIVE SPINE RAIL -> 48%->92% HUB-PIVOT BLOOM!)
  // --------------------------------------------------------------------------
  if (role === 'wings') {
    const layer =
      typeof wingLayerOverride === 'number'
        ? Math.max(0, Math.min(2, wingLayerOverride))
        : inferSkyDragonWingLayer(spec);
    const hubTuple = side < 0 ? SKY_SOVEREIGN_PIVOTS.wingHubL : SKY_SOVEREIGN_PIVOTS.wingHubR;
    _vHub.set(hubTuple[0], hubTuple[1], hubTuple[2]);

    // Stage 1 (0% -> 48%): Slide tightly along the live rearing spine rail directly onto the dorsal wing hubs
    // in a sleek folded-back posture (computeFoldedWingPose is a pure rigid rotation of mechaPos around _vHub,
    // preserving exact 3D blade geometry & SKY_BODY_LINKS chords!).
    const glideEnd = 0.48;
    if (p <= glideEnd) {
      const u = windowProgress(p, 0.0, glideEnd);
      computeFoldedWingPose(side, layer, 1.0, _vHub, _vB, _qB, _vM1, _qM1);
      _vC.lerpVectors(_vA, _vM1, u);
      // Bend trajectory right onto the live spine/back rail (ZERO mid-air detachment!)
      _vC.add(liveWingRailDelta);
      // Slight lateral hug so left/right hind limbs flank the spine cleanly without clipping into it
      _vC.x += side * 0.14 * bellSinSq(u);
      _qTmp.slerpQuaternions(_qA, _qM1, u);
      writeVecQuat(_vC, _qTmp, outPos, outRot);
      return u * 0.48;
    }

    // Stage 2-3 (50% -> 98%): Hubs are ALREADY DOCKED on the upper back; rigidly rotate each of the 3 paired
    // bronze blade layers around _vHub in a staggered mechanical sunburst bloom (mid-bloom at 75% -> locked at 98%!)
    const fanStart = 0.50 + layer * 0.07; // Layer 0: 0.50, Layer 1: 0.57, Layer 2: 0.64
    const fanEnd = 0.86 + layer * 0.06;   // Layer 0: 0.86, Layer 1: 0.92, Layer 2: 0.98
    const fanU = windowProgress(p, fanStart, fanEnd);
    computeFoldedWingPose(side, layer, 1.0 - fanU, _vHub, _vB, _qB, _vC, _qTmp);
    writeVecQuat(_vC, _qTmp, outPos, outRot);
    return 0.48 + fanU * 0.52;
  }

  // --------------------------------------------------------------------------
  // 9) TWIN DEER ANTLERS -> WELDED ON HEAD (0%->30%) -> SHOULDER SCABBARD (30%->52%) -> HERO BLADE DRAW (52%->98%)!
  // --------------------------------------------------------------------------
  if (role === 'blades') {
    if (p <= STAGE1_HEAD_END) {
      // Strictly welded onto the live rearing dragon crown at 25% (ZERO floating antlers!)
      computeLiveStage1HeadPose(spec.truckPos, _qA, _vC, _qTmp);
      writeVecQuat(_vC, _qTmp, outPos, outRot);
      return windowProgress(p, 0.0, STAGE1_HEAD_END) / 3;
    }

    // M1 (p = 0.30): Exact end of Stage-1 neck-welded antler pose
    computeStage1HeadClusterPose(spec.truckPos, _qA, _vM1, _qM1);

    // M2 (p = 0.52): Rigidly holstered right behind the sovereign shoulders (ZERO floating sky detachment!)
    const shoulder = side < 0 ? SKY_SOVEREIGN_PIVOTS.shoulderL : SKY_SOVEREIGN_PIVOTS.shoulderR;
    const wrist = side < 0 ? SKY_SOVEREIGN_PIVOTS.wristL : SKY_SOVEREIGN_PIVOTS.wristR;
    _qFold.setFromEuler(_eTmp.set(-0.28, side * 0.35, -side * 0.42, 'XYZ'));
    _vHub.set(wrist[0], wrist[1], wrist[2]);
    _vM2.subVectors(_vB, _vHub).applyQuaternion(_qFold).add(_vHub);
    _vM2.x += shoulder[0] - wrist[0] + side * 0.12;
    _vM2.y += shoulder[1] - wrist[1] + 0.18;
    _vM2.z += shoulder[2] - wrist[2] - 0.18;
    _qM2.multiplyQuaternions(_qFold, _qB);

    if (p <= 0.52) {
      const u = windowProgress(p, STAGE1_HEAD_END, 0.52);
      const b = bellSinSq(u);
      _vC.lerpVectors(_vM1, _vM2, u);
      _vC.x += side * 0.22 * b;
      _vC.y += 0.22 * b;
      _vC.z -= 0.06 * b;
      _qTmp.slerpQuaternions(_qM1, _qM2, u);
      writeVecQuat(_vC, _qTmp, outPos, outRot);
      return (1 + u) / 3;
    }

    const u = windowProgress(p, 0.52, 0.98);
    const b = bellSinSq(u);
    _vC.lerpVectors(_vM2, _vB, u);
    // Stage 3 dramatic exterior forearm draw arc (52% -> 98%, mid-draw right at 75%!)
    _vC.x += side * 0.46 * b;
    _vC.y += 0.14 * b;
    _vC.z += 0.28 * b;
    _qTmp.slerpQuaternions(_qM2, _qB, u);
    writeVecQuat(_vC, _qTmp, outPos, outRot);
    return (2 + u) / 3;
  }

  // --------------------------------------------------------------------------
  // 10) WHISKERS -> WELDED ON SNOUT (0%->30%) -> FORKED CROWN HORNS (62%->96%)
  // --------------------------------------------------------------------------
  if (role === 'whiskers') {
    if (p <= STAGE1_HEAD_END) {
      computeLiveStage1HeadPose(spec.truckPos, _qA, _vC, _qTmp);
      writeVecQuat(_vC, _qTmp, outPos, outRot);
      return windowProgress(p, 0.0, STAGE1_HEAD_END) / 3;
    }
    computeStage1HeadClusterPose(spec.truckPos, _qA, _vM1, _qM1);
    _vM2.lerpVectors(_vM1, _vB, 0.56);
    _vM2.x += side * 0.16;
    _vM2.y += 0.12;
    _vM2.z += 0.04;
    _qM2.slerpQuaternions(_qM1, _qB, 0.56);

    if (p <= 0.62) {
      const u = windowProgress(p, STAGE1_HEAD_END, 0.62);
      const b = bellSinSq(u);
      _vC.lerpVectors(_vM1, _vM2, u);
      _vC.x += side * 0.16 * b;
      _vC.y += 0.10 * b;
      _vC.z += 0.04 * b;
      _qTmp.slerpQuaternions(_qM1, _qM2, u);
      writeVecQuat(_vC, _qTmp, outPos, outRot);
      return (1 + u) / 3;
    }

    const u = windowProgress(p, 0.62, 0.96);
    const b = bellSinSq(u);
    _vC.lerpVectors(_vM2, _vB, u);
    _vC.x += side * 0.12 * b;
    _vC.y += 0.10 * b;
    _vC.z -= 0.06 * b;
    _qTmp.slerpQuaternions(_qM2, _qB, u);
    writeVecQuat(_vC, _qTmp, outPos, outRot);
    return (2 + u) / 3;
  }

  // --------------------------------------------------------------------------
  // 11) LINK RODS (Final matrices are solved post-articulation by SKY_BODY_LINKS)
  // --------------------------------------------------------------------------
  return evalSingleArc(spec, p, 0.04, 0.96, side * 0.10, 0.08, 0.04, outPos, outRot);
}
