/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  type BeastGaitFamily,
  type BeastPoseResult,
  evaluateBeastPartPose,
} from './beastLocomotion';
import { FORGE_CHARACTER_ROSTER } from './forgeCharacters';
import { getCharacterBlueprints } from './forgeAssembly514';

test('Spider arachnid_tetrapod gait rotates each leg coherently around its coxa socket in alternating 4+4 tetrapods', () => {
  const spiderBps = getCharacterBlueprints('spider');
  const legParts = spiderBps.filter((bp) => bp.beastAnim?.role === 'leg');
  assert.ok(legParts.length >= 900, `Expected >= 900 spider leg parts, got ${legParts.length}`);

  // Pick proximal femur vs distal tarsus on Left Front Leg (side=-1, limbIndex=0)
  const l0Femur = legParts.find(
    (p) => p.beastAnim?.side === -1 && p.beastAnim?.limbIndex === 0 && p.beastAnim.segU > 0.15 && p.beastAnim.segU < 0.35
  );
  const l0Tarsus = legParts.find(
    (p) => p.beastAnim?.side === -1 && p.beastAnim?.limbIndex === 0 && p.beastAnim.segU > 0.85
  );
  const r0Tarsus = legParts.find(
    (p) => p.beastAnim?.side === 1 && p.beastAnim?.limbIndex === 0 && p.beastAnim.segU > 0.85
  );
  const r1Tarsus = legParts.find(
    (p) => p.beastAnim?.side === 1 && p.beastAnim?.limbIndex === 1 && p.beastAnim.segU > 0.85
  );

  assert.ok(l0Femur && l0Tarsus && r0Tarsus && r1Tarsus, 'Missing expected spider leg test segments');
  assert.deepEqual(
    l0Femur.beastAnim!.pivot,
    l0Tarsus.beastAnim!.pivot,
    'All segments of the same spider leg MUST share the exact same coxa socket pivot!'
  );

  const outLF: BeastPoseResult = { pos: [0, 0, 0], rot: [0, 0, 0] };
  const outLT: BeastPoseResult = { pos: [0, 0, 0], rot: [0, 0, 0] };
  const outRT: BeastPoseResult = { pos: [0, 0, 0], rot: [0, 0, 0] };
  const outR1: BeastPoseResult = { pos: [0, 0, 0], rot: [0, 0, 0] };

  // Sample at travel = 0.05m (Group A in front grounded stance, Group B in airborne swing)
  // and travel = 0.25m to measure instantaneous foot velocity relative to chassis!
  evaluateBeastPartPose(l0Femur.beastAnim!, ...l0Femur.truckPos, ...l0Femur.truckRot, 0.1, 0.05, 0, 1.0, outLF);
  evaluateBeastPartPose(l0Tarsus.beastAnim!, ...l0Tarsus.truckPos, ...l0Tarsus.truckRot, 0.1, 0.05, 0, 1.0, outLT);
  evaluateBeastPartPose(r0Tarsus.beastAnim!, ...r0Tarsus.truckPos, ...r0Tarsus.truckRot, 0.1, 0.05, 0, 1.0, outRT);
  evaluateBeastPartPose(r1Tarsus.beastAnim!, ...r1Tarsus.truckPos, ...r1Tarsus.truckRot, 0.1, 0.05, 0, 1.0, outR1);

  const dzLF = outLF.pos[2] - l0Femur.truckPos[2];
  const dzLT = outLT.pos[2] - l0Tarsus.truckPos[2];
  const dzRT = outRT.pos[2] - r0Tarsus.truckPos[2];
  const dzR1 = outR1.pos[2] - r1Tarsus.truckPos[2];

  assert.equal(
    Math.sign(dzLF),
    Math.sign(dzLT),
    `Femur (${dzLF}) and Tarsus (${dzLT}) of SAME leg L0 must sweep in the exact same direction (zero jelly-leg wobble!)`
  );
  assert.ok(
    dzLT * dzRT < 0,
    `Contralateral Spider legs L0 (${dzLT}) and R0 (${dzRT}) must alternate 180° out of phase`
  );
  assert.ok(
    dzLT * dzR1 > 0,
    `Diagonal Tetrapod Spider legs L0 (${dzLT}) and R1 (${dzR1}) must step together in Tetrapod Group A`
  );

  // Measure foot sweep velocity across +0.20m ground travel: Group A (L0, R1) pushes backward (<0), Group B (R0) swings forward (>0) and lifts high!
  const outLT2: BeastPoseResult = { pos: [0, 0, 0], rot: [0, 0, 0] };
  const outRT2: BeastPoseResult = { pos: [0, 0, 0], rot: [0, 0, 0] };
  const outR12: BeastPoseResult = { pos: [0, 0, 0], rot: [0, 0, 0] };
  evaluateBeastPartPose(l0Tarsus.beastAnim!, ...l0Tarsus.truckPos, ...l0Tarsus.truckRot, 0.1, 0.25, 0, 1.0, outLT2);
  evaluateBeastPartPose(r0Tarsus.beastAnim!, ...r0Tarsus.truckPos, ...r0Tarsus.truckRot, 0.1, 0.25, 0, 1.0, outRT2);
  evaluateBeastPartPose(r1Tarsus.beastAnim!, ...r1Tarsus.truckPos, ...r1Tarsus.truckRot, 0.1, 0.25, 0, 1.0, outR12);

  assert.ok(
    outLT2.pos[2] < outLT.pos[2] && outR12.pos[2] < outR1.pos[2],
    'Tetrapod Group A legs L0 & R1 must push backward in grounded stance as spider advances'
  );
  assert.ok(
    outRT2.pos[2] > outRT.pos[2] && outRT2.pos[1] > outLT2.pos[1] + 0.15,
    `Swinging spider leg R0 (y=${outRT2.pos[1]}) must swing forward and lift higher than grounded stance leg L0 (y=${outLT2.pos[1]})`
  );
});

test('All 13 BeastGaitFamily biomechanical engines produce distinct zoological motion and respect asphalt floor', () => {
  // 1. Rabbit (`lagomorph_bound`) kicks BOTH left & right hind legs IN-PHASE (`dzL === dzR`)!
  const outL: BeastPoseResult = { pos: [0, 0, 0], rot: [0, 0, 0] };
  const outR: BeastPoseResult = { pos: [0, 0, 0], rot: [0, 0, 0] };
  evaluateBeastPartPose(
    { gait: 'lagomorph_bound', role: 'hindleg', side: -1, limbIndex: 1, segU: 0.9, pivot: [-0.56, 1.38, -0.68] },
    -0.56, 0.18, -0.52, 0, 0, 0, 1.0, 0.65, 0, 1.0, outL
  );
  evaluateBeastPartPose(
    { gait: 'lagomorph_bound', role: 'hindleg', side: 1, limbIndex: 1, segU: 0.9, pivot: [0.56, 1.38, -0.68] },
    0.56, 0.18, -0.52, 0, 0, 0, 1.0, 0.65, 0, 1.0, outR
  );
  assert.ok(
    Math.abs(outL.pos[2] - outR.pos[2]) < 1e-6 && Math.abs(outL.pos[1] - outR.pos[1]) < 1e-6,
    'Rabbit saltatory bound must kick left & right hind legs synchronously in-phase!'
  );
  assert.ok(outL.pos[1] > 0.45, `Rabbit bound mid-hop should launch hind feet airborne (>0.45m), got ${outL.pos[1]}`);

  // 2. King Cobra (`serpentine_slither`) generates traveling lateral S-wave along segU while keeping head poised
  const cobraHead: BeastPoseResult = { pos: [0, 0, 0], rot: [0, 0, 0] };
  const cobraMid: BeastPoseResult = { pos: [0, 0, 0], rot: [0, 0, 0] };
  const cobraTail: BeastPoseResult = { pos: [0, 0, 0], rot: [0, 0, 0] };
  evaluateBeastPartPose(
    { gait: 'serpentine_slither', role: 'spine_seg', side: 1, limbIndex: 0, segU: 0.02, pivot: [0, 2.3, 1.9] },
    0, 2.3, 1.9, 0, 0, 0, 1.2, 1.8, 0, 1.0, cobraHead
  );
  evaluateBeastPartPose(
    { gait: 'serpentine_slither', role: 'spine_seg', side: 1, limbIndex: 12, segU: 0.42, pivot: [0, 0.35, -0.5] },
    0, 0.35, -0.5, 0, 0, 0, 1.2, 1.8, 0, 1.0, cobraMid
  );
  evaluateBeastPartPose(
    { gait: 'serpentine_slither', role: 'spine_seg', side: 1, limbIndex: 26, segU: 0.88, pivot: [0, 0.25, -2.8] },
    0, 0.25, -2.8, 0, 0, 0, 1.2, 1.8, 0, 1.0, cobraTail
  );
  assert.ok(
    Math.abs(cobraTail.pos[0]) > Math.abs(cobraHead.pos[0]) || Math.abs(cobraMid.pos[0]) > Math.abs(cobraHead.pos[0]),
    'Cobra lateral S-wave undulation must exceed stabilized raised cobra hood sway'
  );

  // 3. Whale (`cetacean_swim`) sweeps horizontal tail flukes vertically (dorso-ventral) with zero lateral fish wiggle!
  let minFlukeY = Infinity;
  let maxFlukeY = -Infinity;
  const flukeOut: BeastPoseResult = { pos: [0, 0, 0], rot: [0, 0, 0] };
  for (let s = 0; s < 20; s++) {
    evaluateBeastPartPose(
      { gait: 'cetacean_swim', role: 'fluke', side: 1, limbIndex: 0, segU: 0.95, pivot: [0, 1.68, -1.15] },
      1.2, 1.6, -3.2, 0, 0, 0, s * 0.15, s * 0.5, 0, 1.0, flukeOut
    );
    assert.equal(flukeOut.pos[0], 1.2, 'Whale fluke must swim dorso-ventrally (zero sideways fish wiggle at steer=0)');
    minFlukeY = Math.min(minFlukeY, flukeOut.pos[1]);
    maxFlukeY = Math.max(maxFlukeY, flukeOut.pos[1]);
  }
  assert.ok(maxFlukeY - minFlukeY > 0.9, `Expected Whale tail fluke vertical stroke > 0.9m, got ${maxFlukeY - minFlukeY}`);

  // 4. Verify all 28 non-vehicle beast/dinosaur characters (including cyber_falcon) carry active beastAnim families covering all 13 gaits!
  const seenGaits = new Set<BeastGaitFamily>();
  for (const ch of FORGE_CHARACTER_ROSTER) {
    if (
      ch.id === 'optimus' ||
      ch.id === 'bumblebee' ||
      ch.id === 'superion' ||
      ch.id === 'devastator' ||
      ch.id === 'v_locomotive' ||
      ch.category === 'horror'
    )
      continue;
    const bps = getCharacterBlueprints(ch.id);
    const animParts = bps.filter((p) => p.beastAnim !== undefined);
    assert.ok(
      animParts.length >= 250,
      `Beast/Dino character ${ch.id} should have >= 250 biomechanically animated parts, got ${animParts.length}`
    );
    for (const p of animParts) {
      seenGaits.add(p.beastAnim!.gait);
      // Pteranodon bypasses this legacy evaluator in forgeAssembly514. Its native
      // runway/glide regression checks transformed vertices and named soles at 60 Hz,
      // instead of asking an unapplied center-coordinate fixture to clear the road.
      if (ch.id === 'j_pteranodon' || ch.id === 'sh_zhuque') continue;
      // Sample gait across 6 travel distances and verify zero NaN & road floor clearance
      for (const dist of [0, 0.7, 1.4, 2.1, 2.8, 3.5]) {
        const res = evaluateBeastPartPose(
          p.beastAnim!,
          p.truckPos[0],
          p.truckPos[1],
          p.truckPos[2],
          p.truckRot[0],
          p.truckRot[1],
          p.truckRot[2],
          0.8,
          dist,
          0.12,
          1.0
        );
        assert.ok(
          Number.isFinite(res.pos[0]) && Number.isFinite(res.pos[1]) && Number.isFinite(res.pos[2]),
          `NaN pose in ${ch.id} (${p.name})`
        );
        assert.ok(res.pos[1] >= 0.06, `Part ${p.name} of ${ch.id} clipped road (${res.pos[1]}) at dist=${dist}`);
      }
    }
  }

  assert.equal(
    seenGaits.size,
    29,
    `Expected all 29 zoological BeastGaitFamily engines to be active across the beasts, got ${seenGaits.size}: ${Array.from(seenGaits).join(', ')}`
  );
});
