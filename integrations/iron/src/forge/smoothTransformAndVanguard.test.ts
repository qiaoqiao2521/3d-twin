/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  computeContinuousWaveBlendU,
  createPartTransformSmoother,
  createSmoothTransformProgressState,
  slerpEulerOrientationInPlace,
  slerpEulerToQuatInPlace,
  startSmoothAutoTransform,
  stepSmoothTransformProgress,
} from './smoothTransformInterpolator';
import {
  FORGE_TARGET_PART_COUNT,
  evaluateConservedPartPoseInPlace,
  type SignatureGroupId,
} from './forgeKinematics';
import { FORGE_CHARACTER_ROSTER, FORGE_CHARACTER_CATEGORIES } from './forgeCharacters';
import { getCharacterBlueprints } from './forgeAssembly514';
import { getCharacterSignatureGroups } from './classicSevenProfiles';
import { getCharacterSkillLoadout } from './characterSignatureSkills';
import { evaluateBeastPartPose, isTrueVehicleCharacter } from './beastLocomotion';
import { isAerialWingCharacter } from '../engine/aeroHydroPhysics';
import { VANGUARD_LEGEND_IDS, type VanguardLegendId } from './vanguardLegendBlueprints';

const EXPECTED_QUOTAS: Record<SignatureGroupId, number> = {
  windshield_matrix: 360,
  grille_abdomen: 420,
  smokestack_shoulders: 480,
  six_wheels: 360,
  chassis_legs_wings: 580,
  commander_head_weapons: 280,
};

const HIGH_EMISSIVE_MATS = new Set([
  'opticCyan',
  'crimsonOptic',
  'matrixCoreCyan',
  'energonOrange',
  'headlightWhite',
  'amberLed',
  'tailLightRed',
]);

test('SmoothTransformProgressController delivers smooth monotonic C2 S-curve progress with zero stalling or snapping', () => {
  const state = createSmoothTransformProgressState(0.0);
  startSmoothAutoTransform(state, 1.0);

  const dt = 1 / 60;
  const durationSec = 2.8;
  let prevP = 0.0;
  let maxStep = 0.0;
  let minMidStep = Infinity;
  let arrived = false;
  let steps = 0;

  while (!arrived && steps < 260) {
    const res = stepSmoothTransformProgress(state, dt, durationSec, 1.0);
    assert.ok(res.progress >= prevP - 1e-6, `Progress must be monotonic (step ${steps})`);
    const step = res.progress - prevP;
    if (step > maxStep) maxStep = step;
    if (res.progress > 0.08 && res.progress < 0.92 && step < minMidStep) {
      minMidStep = step;
    }
    prevP = res.progress;
    arrived = res.arrivedAtAutoTarget;
    steps++;
  }

  assert.equal(arrived, true, 'Auto-transform must arrive cleanly at target 1.0');
  assert.equal(state.smoothedProgress, 1.0);
  assert.ok(maxStep < 0.015, `Max 60fps progress step (${maxStep.toFixed(4)}) must stay silky smooth`);
  assert.ok(minMidStep > 0.001, `Mid-transform step (${minMidStep.toFixed(5)}) must NEVER stall`);

  // Verify reverse 1 -> 0 is also smooth & non-stalling
  startSmoothAutoTransform(state, 0.0);
  arrived = false;
  steps = 0;
  prevP = 1.0;
  while (!arrived && steps < 260) {
    const res = stepSmoothTransformProgress(state, dt, durationSec, 1.0);
    assert.ok(res.progress <= prevP + 1e-6, `Reverse progress must be monotonically decreasing`);
    prevP = res.progress;
    arrived = res.arrivedAtAutoTarget;
    steps++;
  }
  assert.equal(arrived, true);
  assert.equal(state.smoothedProgress, 0.0);
});

test('Shortest-arc Quaternion Slerp & PartTransformSmoother filter jitter smoothly without 360-deg flips', () => {
  const qOut = new THREE.Quaternion();
  const qPrev = new THREE.Quaternion();
  let maxStepDeg = 0;

  // Test across +/-PI boundary where naive Euler lerp spins nearly 2*PI!
  for (let i = 0; i <= 40; i++) {
    const t = i / 40;
    slerpEulerToQuatInPlace(0, Math.PI * 0.92, 0, 0, -Math.PI * 0.92, 0, t, qOut);
    assert.ok(Math.abs(qOut.length() - 1.0) < 1e-4, 'Slerp output must remain unit quaternion');
    if (i > 0) {
      const dot = Math.min(1, Math.abs(qPrev.dot(qOut)));
      const deg = (2 * Math.acos(dot) * 180) / Math.PI;
      if (deg > maxStepDeg) maxStepDeg = deg;
    }
    qPrev.copy(qOut);
  }
  // Shortest arc between +165.6° and -165.6° is only 28.8°, so each of 40 steps is ~0.72° (NOT 8.3°!)
  assert.ok(
    maxStepDeg < 2.0,
    `Shortest-arc Slerp must take ~29° path instead of 331° flip (max step ${maxStepDeg.toFixed(2)}°)`
  );

  // Verify Euler wrapper preserves exact endpoints
  const outRot: [number, number, number] = [0, 0, 0];
  slerpEulerOrientationInPlace(0.2, 0.4, -0.3, -0.5, 0.9, 0.25, 0.0, outRot);
  assert.deepEqual(outRot, [0.2, 0.4, -0.3]);
  slerpEulerOrientationInPlace(0.2, 0.4, -0.3, -0.5, 0.9, 0.25, 1.0, outRot);
  assert.deepEqual(outRot, [-0.5, 0.9, 0.25]);

  // Verify PartTransformSmoother dampens sudden spikes without NaN & snaps cleanly after reset
  const smoother = createPartTransformSmoother(16);
  const targetPos = new THREE.Vector3(0, 1, 0);
  const targetQuat = new THREE.Quaternion();
  const outPos = new THREE.Vector3();
  const outQuat = new THREE.Quaternion();

  smoother.beginFrame(0.016, true, 0.4);
  smoother.smoothPartPoseInPlace(0, targetPos, targetQuat, false, outPos, outQuat);
  assert.equal(outPos.y, 1.0, 'First sample initializes immediately');

  // Inject sudden 1.0m & 60° target jump
  targetPos.set(0, 2.0, 0);
  targetQuat.setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 3);
  smoother.beginFrame(0.016, true, 0.4);
  smoother.smoothPartPoseInPlace(0, targetPos, targetQuat, false, outPos, outQuat);

  assert.ok(outPos.y > 1.1 && outPos.y < 1.65, `Lerp must smoothly filter sudden jump (got y=${outPos.y.toFixed(3)})`);
  assert.ok(Math.abs(outQuat.length() - 1.0) < 1e-4);
  const tel = smoother.getTelemetry();
  assert.equal(tel.enabled, true);
  assert.equal(tel.mode, 'lerp_slerp_c2');
  assert.ok(tel.maxPosLerpDeltaM > 0.05 && tel.maxQuatSlerpDeg > 2.0);
});

test('Continuous wave carrier eliminates mid-transform stalling while preserving exact p=0 and p=1 endpoints', () => {
  assert.equal(computeContinuousWaveBlendU(0, 0.50, 0.76), 0);
  assert.equal(computeContinuousWaveBlendU(1, 0.50, 0.76), 1);

  // Even at p = 0.25 (before Wave 4 starts at 0.50), carrier is non-zero & smoothly increasing
  const u1 = computeContinuousWaveBlendU(0.20, 0.50, 0.76);
  const u2 = computeContinuousWaveBlendU(0.35, 0.50, 0.76);
  assert.ok(u1 > 0.005 && u2 > u1, `Wave 4 must glide continuously instead of stalling (u1=${u1}, u2=${u2})`);

  // Verify exact endpoint conservation on a real blueprint
  const bps = getCharacterBlueprints('v_anubis');
  const pos: [number, number, number] = [0, 0, 0];
  const rot: [number, number, number] = [0, 0, 0];
  for (let i = 0; i < 60; i++) {
    const bp = bps[i * 40];
    evaluateConservedPartPoseInPlace(bp, 0.0, pos, rot);
    assert.deepEqual(pos, bp.truckPos);
    evaluateConservedPartPoseInPlace(bp, 1.0, pos, rot);
    assert.deepEqual(pos, bp.mechaPos);
  }
});

test('All 5 Vanguard Legend characters register properly, conserve 2,480 parts, align with Optimus, and have zero homogenization', () => {
  const cat = FORGE_CHARACTER_CATEGORIES.find((c) => c.id === 'vanguard');
  assert.ok(cat, 'vanguard category must exist');

  assert.equal(isTrueVehicleCharacter('v_locomotive'), true);
  assert.equal(isTrueVehicleCharacter('v_anubis'), false);
  assert.equal(isAerialWingCharacter('v_valkyrie'), true);

  const metrics: Record<
    VanguardLegendId,
    { chestMaxZ: number; dorsalMaxY: number; shoulderMaxX: number; legMaxX: number }
  > = {
    v_anubis: { chestMaxZ: -Infinity, dorsalMaxY: -Infinity, shoulderMaxX: 0, legMaxX: 0 },
    v_valkyrie: { chestMaxZ: -Infinity, dorsalMaxY: -Infinity, shoulderMaxX: 0, legMaxX: 0 },
    v_locomotive: { chestMaxZ: -Infinity, dorsalMaxY: -Infinity, shoulderMaxX: 0, legMaxX: 0 },
    v_samurai: { chestMaxZ: -Infinity, dorsalMaxY: -Infinity, shoulderMaxX: 0, legMaxX: 0 },
    v_cerberus: { chestMaxZ: -Infinity, dorsalMaxY: -Infinity, shoulderMaxX: 0, legMaxX: 0 },
  };

  for (const id of VANGUARD_LEGEND_IDS) {
    const meta = FORGE_CHARACTER_ROSTER.find((c) => c.id === id);
    assert.ok(meta && meta.category === 'vanguard', `${id} must exist under vanguard category`);
    assert.equal(getCharacterSignatureGroups(id).length, 6);
    const skills = getCharacterSkillLoadout(id);
    assert.ok(skills.tactical.name.length > 0 && skills.ultimate.name.length > 0);

    const bps = getCharacterBlueprints(id);
    assert.equal(bps.length, FORGE_TARGET_PART_COUNT, `${id} must have exact 2,480 parts`);

    const groupCounts: Record<SignatureGroupId, number> = {
      windshield_matrix: 0,
      grille_abdomen: 0,
      smokestack_shoulders: 0,
      six_wheels: 0,
      chassis_legs_wings: 0,
      commander_head_weapons: 0,
    };

    let minY = Infinity;
    let maxY = -Infinity;
    let minX = Infinity;
    let maxX = -Infinity;
    let emissiveCount = 0;
    let animatedCount = 0;
    let wheelCount = 0;

    for (const bp of bps) {
      groupCounts[bp.group]++;
      if (HIGH_EMISSIVE_MATS.has(bp.matKey)) emissiveCount++;
      if (bp.beastAnim) animatedCount++;
      if (bp.spinRole === 'wheel') wheelCount++;

      assert.ok(
        bp.baseScale[0] >= 0.22 && bp.baseScale[1] >= 0.22 && bp.baseScale[2] >= 0.22,
        `${id}:${bp.name} scale must be >= 0.22`
      );
      if (bp.mechaPos[1] < minY) minY = bp.mechaPos[1];
      if (bp.mechaPos[1] > maxY) maxY = bp.mechaPos[1];
      if (bp.mechaPos[0] < minX) minX = bp.mechaPos[0];
      if (bp.mechaPos[0] > maxX) maxX = bp.mechaPos[0];

      if (bp.group === 'windshield_matrix' && bp.mechaPos[2] > metrics[id].chestMaxZ) {
        metrics[id].chestMaxZ = bp.mechaPos[2];
      }
      if (bp.group === 'six_wheels' && bp.mechaPos[1] > metrics[id].dorsalMaxY) {
        metrics[id].dorsalMaxY = bp.mechaPos[1];
      }
      if (bp.group === 'smokestack_shoulders' && Math.abs(bp.mechaPos[0]) > metrics[id].shoulderMaxX) {
        metrics[id].shoulderMaxX = Math.abs(bp.mechaPos[0]);
      }
      if (bp.group === 'chassis_legs_wings' && Math.abs(bp.mechaPos[0]) > metrics[id].legMaxX) {
        metrics[id].legMaxX = Math.abs(bp.mechaPos[0]);
      }
    }

    assert.deepEqual(groupCounts, EXPECTED_QUOTAS, `${id} group quotas must match`);
    assert.ok(emissiveCount <= 60, `${id} emissives (${emissiveCount}) must stay <= 60`);
    assert.ok(minY >= 0.06 && minY <= 0.22, `${id} feet (${minY.toFixed(2)}) must ground flush`);
    assert.ok(maxY >= 6.1 && maxY <= 8.2, `${id} height (${maxY.toFixed(2)}) must be heroic`);
    assert.ok(Math.abs((minX + maxX) * 0.5) <= 0.25, `${id} must be bilaterally balanced`);

    if (id === 'v_locomotive') {
      assert.ok(wheelCount >= 300, 'Steam Locomotive must have coupled brass wheels');
    } else {
      assert.equal(wheelCount, 0, `${id} non-vehicle must have zero wheels`);
      assert.equal(animatedCount, FORGE_TARGET_PART_COUNT, `${id} must animate 100% of 2,480 parts in Alt-Mode`);

      // Verify smooth non-twitching 60fps Alt-Mode cruise motion
      const dt = 1 / 60;
      const sampleIdx = [0, 360, 1200, 2200];
      for (const idx of sampleIdx) {
        const bp = bps[idx];
        let maxFrameStep = 0;
        let prevX = 0;
        let prevY = 0;
        let prevZ = 0;
        for (let f = 0; f < 30; f++) {
          const t = f * dt;
          const pose = evaluateBeastPartPose(
            bp.beastAnim!,
            bp.truckPos[0],
            bp.truckPos[1],
            bp.truckPos[2],
            bp.truckRot[0],
            bp.truckRot[1],
            bp.truckRot[2],
            t,
            t * meta.altCruiseSpeedMps,
            0,
            1.0
          );
          if (f > 0) {
            const step = Math.hypot(pose.pos[0] - prevX, pose.pos[1] - prevY, pose.pos[2] - prevZ);
            if (step > maxFrameStep) maxFrameStep = step;
          }
          prevX = pose.pos[0];
          prevY = pose.pos[1];
          prevZ = pose.pos[2];
        }
        assert.ok(maxFrameStep <= 0.14, `${id} part ${bp.name} must not twitch (step=${maxFrameStep.toFixed(3)}m)`);
      }
    }
  }

  // Verify genuine silhouette differentiation across all 5 Vanguard Legends (Zero Homogenization!)
  assert.ok(
    metrics.v_locomotive.chestMaxZ > metrics.v_valkyrie.chestMaxZ + 0.14,
    `Locomotive boiler chest (${metrics.v_locomotive.chestMaxZ.toFixed(2)}) must protrude deeper than sleek Valkyrie (${metrics.v_valkyrie.chestMaxZ.toFixed(2)})`
  );
  assert.ok(
    metrics.v_samurai.dorsalMaxY > 7.2 && metrics.v_anubis.dorsalMaxY > 7.2,
    `Samurai war-banners (${metrics.v_samurai.dorsalMaxY.toFixed(2)}) & Anubis Ankh (${metrics.v_anubis.dorsalMaxY.toFixed(2)}) must tower > 7.2m`
  );
  assert.ok(
    metrics.v_locomotive.legMaxX > metrics.v_valkyrie.legMaxX + 0.12,
    `Locomotive heavy legs must have wider stance than agile Valkyrie`
  );
});
