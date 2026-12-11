/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ANOMALY_BEHAVIOR_OPTIONS,
  CTHULHU_ANOMALY_REGISTRY,
  HORROR_ANOMALY_REGISTRY,
  PARADOX_ANOMALY_REGISTRY,
  RECENT_ANIMAL_ANOMALY_REGISTRY,
  type AnomalyPartTransformScratch,
  applyAnomalyBehaviorOverlayInPlace,
  filterAnomalyRegistry,
  getAnomalyRegistryByTab,
  isStaticAnomalyCharacter,
  shouldAnomalyBatchUseGhostMaterial,
  uncannyDetentAngle,
  uncannyHeartbeat,
  uncannySaccade,
  uncannyTenseBreath,
} from './anomalyRegistry';
import { ELDRITCH_CTHULHU_IDS } from './eldritchCthulhuBlueprints';
import { UNINDEXED_PARADOX_IDS } from './unindexedParadoxBlueprints';
import { XENO_ANOMALY_IDS } from './xenoAnomalyBlueprints';
import { WILD_FIVE_ANIMAL_IDS } from './wildFiveAnimalsBlueprints';
import { NIGHTMARE_HORROR_IDS } from './nightmareHorrorBlueprints';
import { FORGE_CHARACTER_ROSTER } from './forgeCharacters';
import {
  createMechaWholeRigMotionSample,
  evaluateMechaWholeRigMotionInPlace,
  getMechaLocomotionArchetype,
} from './mechaLocomotionArchetypes';
import {
  type BeastTechLocomotionPulse,
  evaluateBeastTechLocomotionPulseInPlace,
} from './beastLocomotion';

test('Anomaly Registry lists 5 recent animals (with classification tags), 5 nightmare horrors, 5 Cthulhu, and 5 Paradox with unique procedural IDs and search retrieval', () => {
  assert.equal(RECENT_ANIMAL_ANOMALY_REGISTRY.length, 5);
  assert.equal(HORROR_ANOMALY_REGISTRY.length, 5);
  assert.equal(CTHULHU_ANOMALY_REGISTRY.length, 5);
  assert.equal(PARADOX_ANOMALY_REGISTRY.length, 5);

  assert.deepEqual(
    RECENT_ANIMAL_ANOMALY_REGISTRY.map((e) => e.proceduralId),
    [...WILD_FIVE_ANIMAL_IDS]
  );
  assert.deepEqual(
    HORROR_ANOMALY_REGISTRY.map((e) => e.proceduralId),
    [...NIGHTMARE_HORROR_IDS]
  );
  assert.deepEqual(
    CTHULHU_ANOMALY_REGISTRY.map((e) => e.proceduralId),
    [...ELDRITCH_CTHULHU_IDS]
  );

  const rosterIds = new Set(FORGE_CHARACTER_ROSTER.map((c) => c.id));
  const seenCodes = new Set<string>();
  const allEntries = [
    ...RECENT_ANIMAL_ANOMALY_REGISTRY,
    ...HORROR_ANOMALY_REGISTRY,
    ...CTHULHU_ANOMALY_REGISTRY,
    ...PARADOX_ANOMALY_REGISTRY,
  ];
  for (const entry of allEntries) {
    assert.ok(rosterIds.has(entry.proceduralId), `${entry.proceduralId} must exist in FORGE_CHARACTER_ROSTER`);
    assert.ok(!seenCodes.has(entry.archiveCode), `Duplicate archiveCode ${entry.archiveCode}`);
    seenCodes.add(entry.archiveCode);
    assert.ok(entry.antiLogicalTrait.length >= 20, `${entry.proceduralId} needs detailed trait description`);
    assert.ok(entry.uncannyIdleCadence.length >= 10, `${entry.proceduralId} needs cadence description`);
  }

  // Every recent animal entry must have >= 3 animal-specific classification tags & dynamic staging
  for (const animal of RECENT_ANIMAL_ANOMALY_REGISTRY) {
    assert.equal(animal.stagingMode, 'dynamic_beast');
    assert.ok(
      Array.isArray(animal.classificationTags) && animal.classificationTags.length >= 3,
      `${animal.proceduralId} must carry >= 3 animal-specific classification tags`
    );
  }

  // Animal classification tag search retrieval
  const byAnimalTag = filterAnomalyRegistry(getAnomalyRegistryByTab('animals'), '鳄目');
  assert.equal(byAnimalTag.length, 1);
  assert.equal(byAnimalTag[0].proceduralId, 'b_crocodile');

  const byAnimalId = filterAnomalyRegistry(getAnomalyRegistryByTab('animals'), 'b_chameleon');
  assert.equal(byAnimalId.length, 1);
  assert.equal(byAnimalId[0].proceduralId, 'b_chameleon');

  // Horror tab retrieval
  const byHorrorId = filterAnomalyRegistry(getAnomalyRegistryByTab('horror'), 'h_spider_bridge');
  assert.equal(byHorrorId.length, 1);
  assert.equal(byHorrorId[0].proceduralId, 'h_spider_bridge');

  // Exact procedural ID retrieval (Cthulhu)
  const byId = filterAnomalyRegistry(getAnomalyRegistryByTab('cthulhu'), 'c_hastur');
  assert.equal(byId.length, 1);
  assert.equal(byId[0].proceduralId, 'c_hastur');

  // Trait keyword retrieval
  const byTrait = filterAnomalyRegistry(CTHULHU_ANOMALY_REGISTRY, '非欧');
  assert.ok(byTrait.some((e) => e.proceduralId === 'c_cthulhu'));

  // Empty query returns full list
  assert.equal(filterAnomalyRegistry(CTHULHU_ANOMALY_REGISTRY, '   ').length, 5);
});

test('Static monolith staging applies strictly to the 21 non-humanoid/horror anomalies and NEVER to vehicles, marine, aerial, snakes, or animals', () => {
  const staticIds = [
    ...ELDRITCH_CTHULHU_IDS,
    ...UNINDEXED_PARADOX_IDS,
    ...XENO_ANOMALY_IDS,
    ...NIGHTMARE_HORROR_IDS,
  ];
  assert.equal(staticIds.length, 21);

  const motionSample = createMechaWholeRigMotionSample();
  const beastPulse: BeastTechLocomotionPulse = {
    speedSurgeMult: 1.0,
    bionicPulse01: 0.0,
    footfallTrigger: false,
    footfallSide: 0,
  };

  for (const id of staticIds) {
    assert.equal(isStaticAnomalyCharacter(id), true, `${id} must be static anomaly`);
    assert.equal(
      getMechaLocomotionArchetype(id),
      'static_anomaly_monolith',
      `${id} must use static_anomaly_monolith archetype`
    );

    const meta = FORGE_CHARACTER_ROSTER.find((c) => c.id === id);
    assert.ok(meta, `${id} must exist in roster`);
    assert.equal(meta.altCruiseSpeedMps, 0.0, `${id} must have 0.0 altCruiseSpeedMps (no highway cruise)`);

    // Zero whole-rig wobble / bounce / sway even over active time!
    evaluateMechaWholeRigMotionInPlace(id, 4.25, 2.1, 1.0, 1.0, 1.0, 1.0, motionSample);
    assert.equal(motionSample.liftY, 0);
    assert.equal(motionSample.pitchRad, 0);
    assert.equal(motionSample.rollRad, 0);
    assert.equal(motionSample.yawSwayRad, 0);
    assert.equal(motionSample.emitsGroundFootsteps, false);

    // Zero beast locomotion surge / footfalls
    evaluateBeastTechLocomotionPulseInPlace(id, 12.0, 3.1, 0.0, beastPulse);
    assert.equal(beastPulse.speedSurgeMult, 1.0);
    assert.equal(beastPulse.bionicPulse01, 0.0);
    assert.equal(beastPulse.footfallTrigger, false);
  }

  // Vehicles, marine, aerial flyers, snakes, and legged animals (including the 5 new wild animals) keep dynamic motion staging!
  const dynamicCharacters = [
    'optimus',
    'bumblebee',
    'devastator',
    'v_locomotive',
    'superion',
    'skydragon',
    'sh_zhuque',
    'sh_qinglong',
    'b_whale',
    'm_octopus',
    'b_cobra',
    'sh_yamata',
    'b_tiger',
    'j_velociraptor',
    ...WILD_FIVE_ANIMAL_IDS,
  ] as const;
  for (const id of dynamicCharacters) {
    assert.equal(isStaticAnomalyCharacter(id), false, `${id} must retain dynamic motion staging`);
    const meta = FORGE_CHARACTER_ROSTER.find((c) => c.id === id);
    assert.ok(meta && meta.altCruiseSpeedMps > 0, `${id} must retain positive cruise speed`);
  }
});

test('Uncanny idle waveforms produce finite, non-constant eerie cadences with dead-still pauses and sharp beats', () => {
  // 1. Heartbeat: high peak during beat, near-zero during dead pause
  const hbPeak = uncannyHeartbeat(2.6 * 0.14, 2.6, 0);
  const hbPause = uncannyHeartbeat(2.6 * 0.72, 2.6, 0);
  assert.ok(Number.isFinite(hbPeak) && hbPeak > 0.85, `Expected sharp heartbeat peak, got ${hbPeak}`);
  assert.ok(Number.isFinite(hbPause) && hbPause < 0.01, `Expected eerie pause, got ${hbPause}`);

  // 2. Detent rotation: holds flat during [0.05..0.65] of interval, then snaps cleanly to next notch
  const detA = uncannyDetentAngle(0.2, 2.0, Math.PI / 6, 0);
  const detB = uncannyDetentAngle(1.1, 2.0, Math.PI / 6, 0);
  const detNext = uncannyDetentAngle(2.2, 2.0, Math.PI / 6, 0);
  assert.equal(detA, detB, 'Detent angle must hold dead-still during dwell window');
  assert.ok(Math.abs(detNext - detA - Math.PI / 6) < 1e-6, 'Detent angle must snap by exact step notch');

  // 3. Saccade gaze: dead-still inside dwell window, abrupt shift after snap
  const sacA = uncannySaccade(0.2, 2.0, 3.1);
  const sacB = uncannySaccade(1.2, 2.0, 3.1);
  const sacNext = uncannySaccade(2.2, 2.0, 3.1);
  assert.equal(sacA, sacB, 'Saccade gaze must freeze dead-still before snapping');
  assert.notEqual(sacA, sacNext, 'Saccade gaze must snap to new target angle');

  // 4. Tense breath: creeps up, holds near 1.0, snaps back to 0.0 rest
  const brHold = uncannyTenseBreath(4.0 * 0.5, 4.0, 0);
  const brRest = uncannyTenseBreath(4.0 * 0.9, 4.0, 0);
  assert.ok(brHold > 0.95 && brHold < 1.05, `Expected peak tension hold ~1.0, got ${brHold}`);
  assert.equal(brRest, 0.0, 'Expected dead-still rest at 0.0');
});

test('Anomaly Behavior modes drive finite distinct overlays on static anomalies, trigger ghost material swaps, and leave dynamic characters untouched', () => {
  assert.equal(ANOMALY_BEHAVIOR_OPTIONS.length, 4);
  assert.deepEqual(
    ANOMALY_BEHAVIOR_OPTIONS.map((o) => o.id),
    ['signature_default', 'heartbeat_tremor', 'translucent_phase_shift', 'gravity_offset_rhythm']
  );

  // Non-anomaly characters (e.g. optimus or b_cheetah) must remain completely untouched
  for (const dynId of ['optimus', 'b_cheetah', 'b_stag'] as const) {
    const scratch: AnomalyPartTransformScratch = { pos: [1.2, 3.1, -0.4], rot: [0.1, 0.2, 0.3] };
    applyAnomalyBehaviorOverlayInPlace(dynId, 'heartbeat_tremor', 1.2, 17, 1.85 * 0.14, scratch);
    applyAnomalyBehaviorOverlayInPlace(dynId, 'translucent_phase_shift', 1.2, 17, 1.3, scratch);
    applyAnomalyBehaviorOverlayInPlace(dynId, 'gravity_offset_rhythm', 1.2, 17, 1.6, scratch);
    assert.deepEqual(scratch.pos, [1.2, 3.1, -0.4]);
    assert.deepEqual(scratch.rot, [0.1, 0.2, 0.3]);
    assert.equal(
      shouldAnomalyBatchUseGhostMaterial(dynId, 'translucent_phase_shift', 0, true, 1.2),
      false
    );
  }

  // Heartbeat tremor expands radially & shudders at beat peak
  const hbScratch: AnomalyPartTransformScratch = { pos: [1.0, 3.65, 0.5], rot: [0, 0, 0] };
  applyAnomalyBehaviorOverlayInPlace('c_cthulhu', 'heartbeat_tremor', 1.0, 10, 1.85 * 0.14, hbScratch);
  assert.ok(hbScratch.pos[0] > 1.05, `Expected radial X pulse, got ${hbScratch.pos[0]}`);
  assert.ok(Number.isFinite(hbScratch.rot[0]) && Number.isFinite(hbScratch.rot[2]));

  // Translucent phase shift displaces strata laterally/in-depth AND activates ghost materials on exterior batches
  const phaseScratch: AnomalyPartTransformScratch = { pos: [0.5, 2.8, 0.2], rot: [0, 0, 0] };
  applyAnomalyBehaviorOverlayInPlace('p_escher_stair', 'translucent_phase_shift', 1.1, 3, 1.4, phaseScratch);
  assert.ok(
    Math.abs(phaseScratch.pos[0] - 0.5) > 0.05 || Math.abs(phaseScratch.pos[2] - 0.2) > 0.05,
    'Expected phase shift spatial offset'
  );
  let ghostCount = 0;
  for (let b = 0; b < 6; b++) {
    if (shouldAnomalyBatchUseGhostMaterial('c_cthulhu', 'translucent_phase_shift', b, true, 1.2)) {
      ghostCount++;
    }
  }
  assert.ok(ghostCount >= 2, `Expected multiple exterior batches phased translucent, got ${ghostCount}`);
  assert.equal(
    shouldAnomalyBatchUseGhostMaterial('c_cthulhu', 'heartbeat_tremor', 0, true, 1.2),
    false
  );

  // Gravity offset rhythm drives upper tier upward and lower tier downward in opposing directions
  const upperScratch: AnomalyPartTransformScratch = { pos: [0.8, 3.8, 0.0], rot: [0, 0, 0] };
  const lowerScratch: AnomalyPartTransformScratch = { pos: [-0.8, 1.5, 0.0], rot: [0, 0, 0] };
  applyAnomalyBehaviorOverlayInPlace('x_bullton', 'gravity_offset_rhythm', 1.0, 4, 1.6, upperScratch);
  applyAnomalyBehaviorOverlayInPlace('x_bullton', 'gravity_offset_rhythm', 1.0, 5, 1.6, lowerScratch);
  assert.ok(upperScratch.pos[1] > 3.9, `Expected upper tier anti-gravity lift, got ${upperScratch.pos[1]}`);
  assert.ok(lowerScratch.pos[1] >= 0.24, 'Lower tier must respect floor clamp');
});
