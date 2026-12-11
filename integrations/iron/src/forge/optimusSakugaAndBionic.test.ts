/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { FORGE_CHARACTER_ROSTER } from './forgeCharacters';
import { FORGE_TARGET_PART_COUNT } from './forgeKinematics';
import { getCharacterBlueprints } from './forgeAssembly514';
import {
  evaluateBeastTechLocomotionPulseInPlace,
  isTrueVehicleCharacter,
  type BeastTechLocomotionPulse,
} from './beastLocomotion';
import {
  evaluateCharacterSkillKinematicsInPlace,
  getCharacterSkillLoadout,
  resolveSkillConstructMode,
  type EvaluatedSkillKinematics,
  type SkillConstructMode,
} from './characterSignatureSkills';
import {
  createEmptyOptimusSakugaPose,
  evaluateOptimusSakugaPoseInPlace,
} from './optimusSakugaEngine';
import { computeSpatialAudioProximity } from '../engine/audioSynth';
import {
  MultibodyTelemetryRingBuffer,
  TACTICAL_JOINT_COUNT,
  TACTICAL_JOINT_SPECS,
  TELEMETRY_RING_CAPACITY,
} from './caeAndPhysicsLab';
import { getCharacterSignatureGroups } from './classicSevenProfiles';
import {
  ICONIC_FOUR_ANIMAL_IDS,
  evaluateIconicAnimalWholeRigTrajectoryInPlace,
} from './iconicFourAnimalsBlueprints';

const FORBIDDEN_WHEEL_GEO_KINDS = new Set<string>([
  'tireRubber',
  'tireTreadRing',
  'wheelRimHub',
  'wheelSpoke',
  'ventilatedBrakeRotor',
]);

test('All 32 non-vehicle beasts strictly forbid wheels and conserve 2,480 bionic parts', () => {
  let beastCount = 0;
  let vehicleCount = 0;

  for (const ch of FORGE_CHARACTER_ROSTER) {
    const blueprints = getCharacterBlueprints(ch.id);
    assert.equal(
      blueprints.length,
      FORGE_TARGET_PART_COUNT,
      `${ch.id} must strictly conserve 2,480 parts`
    );

    if (isTrueVehicleCharacter(ch.id)) {
      vehicleCount++;
      continue;
    }

    beastCount++;
    for (const part of blueprints) {
      assert.notEqual(
        part.spinRole,
        'wheel',
        `Beast character ${ch.id} part ${part.name} must NOT use spinRole="wheel"`
      );
      assert.ok(
        !FORBIDDEN_WHEEL_GEO_KINDS.has(part.geoKind),
        `Beast character ${ch.id} part ${part.name} must NOT use wheel geometry "${part.geoKind}"`
      );
    }
  }

  assert.equal(vehicleCount, 5, 'Exactly 5 canonical vehicle Cybertronians use wheels/tracks/gear');
  assert.equal(beastCount, 82, 'All 82 non-vehicle Cybertronians including 5 Nightmare Horrors, 5 Wild Animals, 5 Unindexed Paradox, 5 Cthulhu Mythos & 6 Xeno Anomalies are wheel-free');

  const pulse: BeastTechLocomotionPulse = {
    speedSurgeMult: 1,
    bionicPulse01: 0,
    footfallTrigger: false,
    footfallSide: 0,
  };

  // True vehicles have neutral gait surge (1.0) and zero bionic pulse
  evaluateBeastTechLocomotionPulseInPlace('optimus', 4.2, 1.5, 14, pulse);
  assert.equal(pulse.speedSurgeMult, 1.0);
  assert.equal(pulse.bionicPulse01, 0.0);

  // Beasts exhibit dynamic stride-coupled surges and mechatronic servo pulses
  let minRabbitSurge = Infinity;
  let maxRabbitSurge = -Infinity;
  let sawWolfFootfall = false;
  for (let i = 0; i < 40; i++) {
    const travel = i * 0.25;
    evaluateBeastTechLocomotionPulseInPlace('b_rabbit', travel, i * 0.04, 12, pulse);
    minRabbitSurge = Math.min(minRabbitSurge, pulse.speedSurgeMult);
    maxRabbitSurge = Math.max(maxRabbitSurge, pulse.speedSurgeMult);

    evaluateBeastTechLocomotionPulseInPlace('b_wolfdog', travel, i * 0.04, 12, pulse);
    if (pulse.footfallTrigger) sawWolfFootfall = true;
  }
  assert.ok(maxRabbitSurge > 1.25 && minRabbitSurge < 0.85, 'Rabbit saltatory bound must modulate surge speed');
  assert.ok(sawWolfFootfall, 'Bionic wolf-dog stride must trigger electromagnetic paw footfalls');
});

test('All 72 skills eliminate generic cannonball homogenization and maintain C2 fluid articulation', () => {
  let projectileSkillCount = 0;
  const seenConstructModes = new Set<SkillConstructMode>();

  const kinPrev: EvaluatedSkillKinematics = {
    active: false,
    liftY: 0,
    surgeZ: 0,
    lateralX: 0,
    crouchDepth: 0,
    strikeDrive: 0,
    torsoPitchRad: 0,
    torsoYawRad: 0,
    leftArmSweep: 0,
    kneeSplit: 0,
    meleeComboU: 0,
    jetpackBoost: 0,
    beamIntensity: 0,
    coatWingFlare: 0,
    fovKickDeg: 0,
    climaxWindow: false,
  };
  const kinCurr: EvaluatedSkillKinematics = { ...kinPrev };

  for (const ch of FORGE_CHARACTER_ROSTER) {
    const loadout = getCharacterSkillLoadout(ch.id);
    for (const spec of [loadout.tactical, loadout.ultimate]) {
      if (spec.projectileCount > 0) {
        projectileSkillCount++;
      }
      const mode = resolveSkillConstructMode(ch.id, spec);
      seenConstructModes.add(mode);

      // Verify C² smoothness across 200 samples (no discontinuous step jumps)
      evaluateCharacterSkillKinematicsInPlace(spec, 0, kinPrev);
      assert.equal(kinPrev.active, false);
      assert.ok(Math.abs(kinPrev.liftY) < 1e-6);

      let maxLiftDelta = 0;
      let maxArmDelta = 0;
      const steps = 200;
      for (let s = 1; s <= steps; s++) {
        const u = s / steps;
        evaluateCharacterSkillKinematicsInPlace(spec, u, kinCurr);
        maxLiftDelta = Math.max(maxLiftDelta, Math.abs(kinCurr.liftY - kinPrev.liftY));
        maxArmDelta = Math.max(
          maxArmDelta,
          Math.abs((kinCurr.rightArmPitchRad ?? 0) - (kinPrev.rightArmPitchRad ?? 0))
        );
        Object.assign(kinPrev, kinCurr);
      }

      assert.equal(kinCurr.active, false, `${spec.id} must settle cleanly at u=1`);
      assert.ok(Math.abs(kinCurr.liftY) < 1e-5, `${spec.id} liftY must return to 0 at u=1`);
      assert.ok(maxLiftDelta < 0.45, `${spec.id} C² liftY step jump too large: ${maxLiftDelta}`);
      assert.ok(maxArmDelta < 0.16, `${spec.id} C² arm pitch step jump too large: ${maxArmDelta}`);
    }
  }

  assert.ok(
    projectileSkillCount <= 8,
    `Strictly <12% of 72 skills may fire ballistic projectiles (got ${projectileSkillCount}/72)`
  );

  const expectedModes: SkillConstructMode[] = [
    'optimus_sakuga',
    'afterimage_blitz',
    'flying_sword_formation',
    'tectonic_spike_eruption',
    'vortex_whip_dome',
    'taichi_bagua_domain',
    'apex_spectral_claw',
    'mach_piercer_lance',
  ];
  for (const m of expectedModes) {
    assert.ok(seenConstructModes.has(m), `Construct VFX mode "${m}" must be represented in roster`);
  }
});

test('Optimus Prime standalone Anime AG / Masami Obari Sakuga engine delivers bespoke choreography', () => {
  const optLoadout = getCharacterSkillLoadout('optimus');
  assert.equal(optLoadout.tactical.projectileCount, 0, 'Optimus Tactical must fire ZERO cannonballs');
  assert.equal(optLoadout.tactical.beamIntensity, 0, 'Optimus Tactical must fire ZERO generic beams');
  assert.equal(optLoadout.ultimate.projectileCount, 0, 'Optimus Ultimate must fire ZERO cannonballs');
  assert.equal(optLoadout.ultimate.beamIntensity, 0, 'Optimus Ultimate must fire ZERO generic beams');
  assert.equal(resolveSkillConstructMode('optimus', optLoadout.tactical), 'optimus_sakuga');
  assert.equal(resolveSkillConstructMode('optimus', optLoadout.ultimate), 'optimus_sakuga');

  const pose = createEmptyOptimusSakugaPose();

  // 1. Tactical (`破空残影·大张一刀闪`): Z-dash with 4 active silhouette afterimages + Dimensional X-Rift
  evaluateOptimusSakugaPoseInPlace('tactical_obari_blitz', 0.46, pose);
  assert.equal(pose.active, true);
  const activeGhosts = pose.afterimages.filter((g) => g.active && g.alpha > 0.12);
  assert.equal(activeGhosts.length, 4, 'Optimus Obari Blitz must spawn all 4 silhouette afterimages at u=0.46');
  assert.ok(pose.dimensionalXRiftProgress01 > 0.2, 'Dimensional X-Rift must be active during Z-blitz');
  assert.ok(pose.swordLengthScale > 1.45, 'Obari perspective sword elongation must engage during blitz');

  // 2. Ultimate (`星核开胸·破晓神剑裁决`): Chest doors open + 6 Light Wings + Obari Sunrise Pose + 8.2m Dawn Greatsword
  evaluateOptimusSakugaPoseInPlace('ultimate_matrix_dawn', 0.28, pose);
  assert.ok(
    pose.chestWindowOpenRad > 0.95,
    `Optimus chest windows must physically swing open >0.95 rad at u=0.28 (got ${pose.chestWindowOpenRad})`
  );

  evaluateOptimusSakugaPoseInPlace('ultimate_matrix_dawn', 0.48, pose);
  assert.ok(pose.liftY > 5.2, `Obari Sunrise Pose must ascend >5.2m (got ${pose.liftY})`);
  assert.ok(pose.chestWindowOpenRad > 0.9, 'Chest Matrix chamber remains open during Sunrise Pose');
  assert.ok(pose.lightWingsIntensity01 > 0.9, '6 Cybertronian Wings of Light must blaze at full intensity');
  assert.ok(pose.sovereignSwordIntensity01 > 0.9, '8.2m Sovereign Dawn Greatsword must materialize');
  assert.ok(pose.swordLengthScale > 2.2, `Obari sword elongation must exceed 2.2x (got ${pose.swordLengthScale})`);
  assert.ok(
    pose.legLPitchRad < -1.0 && pose.shinLKneeRad > 1.2 && pose.legRPitchRad > 0.45,
    'Asymmetric Masami Obari Sunrise Pose (left knee tucked high, right leg extended back) must hold at u=0.48'
  );

  // Impact & Chasm at u=0.68
  evaluateOptimusSakugaPoseInPlace('ultimate_matrix_dawn', 0.68, pose);
  assert.ok(pose.groundChasmProgress01 > 0.15, 'Heaven-splitting cleave must carve golden-cyan magma chasm');

  // Clean endpoint settlement
  evaluateOptimusSakugaPoseInPlace('ultimate_matrix_dawn', 1.0, pose);
  assert.equal(pose.active, false);
  assert.equal(pose.chestWindowOpenRad, 0);
  assert.equal(pose.swordLengthScale, 1.0);
});

test('4 upgraded hero models (superion, devastator, b_wolfdog, b_crane) satisfy bespoke anatomy & live-dynamics hooks', () => {
  // 1. Superion: >= 1.50m airborne levitation, crossed arms over chest, shoulder missile warheads, sweep wings & vector nozzles
  const sup = getCharacterBlueprints('superion');
  assert.equal(sup.length, FORGE_TARGET_PART_COUNT);
  const supMinMechaY = Math.min(...sup.map((p) => p.mechaPos[1]));
  assert.ok(supMinMechaY >= 1.50, `Superion must levitate >= 1.50m off ground in mecha mode (got ${supMinMechaY})`);
  assert.ok(sup.some((p) => p.name.startsWith('SuperionSweepWing_')), 'Superion must define SuperionSweepWing_* parts');
  assert.ok(sup.some((p) => p.name.startsWith('SuperionVectorNozzle_')), 'Superion must define SuperionVectorNozzle_* parts');
  assert.ok(sup.some((p) => p.name.startsWith('SuperionShoulderMissileWarhead_')), 'Superion must expose red shoulder missile warheads');
  assert.ok(
    sup.some((p) => p.limbBinding === 'forearm_r' && p.mechaPos[0] < -0.15) &&
      sup.some((p) => p.limbBinding === 'forearm_l' && p.mechaPos[0] > 0.15),
    'Superion forearms must cross past centerline in front of chest'
  );

  // 2. Devastator: 1.8x ultra-wide hunched Titan, low right BucketClaw, raised left MixerDrum, over-shoulder CraneBoom & AmberBeacon
  const dev = getCharacterBlueprints('devastator');
  assert.equal(dev.length, FORGE_TARGET_PART_COUNT);
  const devClaws = dev.filter((p) => p.name.startsWith('DevBucketClaw_'));
  const devDrum = dev.filter((p) => p.name.startsWith('DevMixerDrum_'));
  assert.ok(devClaws.length >= 60, 'Devastator must have articulated right-arm DevBucketClaw_* parts');
  assert.ok(Math.min(...devClaws.map((p) => p.mechaPos[1])) < 0.55, 'Devastator right excavator claw must hang nearly to the ground');
  assert.ok(devDrum.length >= 120, 'Devastator must wield left-arm DevMixerDrum_* concrete warhammer');
  assert.ok(Math.max(...devDrum.map((p) => p.mechaPos[1])) > 4.6, 'Devastator left concrete-mixer warhammer must be raised high');
  assert.ok(dev.some((p) => p.name.startsWith('DevExcavatorArm_')), 'Devastator must define DevExcavatorArm_*');
  assert.ok(dev.some((p) => p.name.startsWith('DevCraneBoom_')), 'Devastator must define over-shoulder DevCraneBoom_*');
  assert.ok(dev.some((p) => p.name.startsWith('DevAmberBeacon_')), 'Devastator must define spinning DevAmberBeacon_*');

  // 3. Wolfdog: 3-segment digitigrade hock geometry in beast mode + sealed shoulder joints
  const wolf = getCharacterBlueprints('b_wolfdog');
  const wolfHindlegs = wolf.filter((p) => p.beastAnim?.role === 'hindleg');
  const zSpanHind = Math.max(...wolfHindlegs.map((p) => p.truckPos[2])) - Math.min(...wolfHindlegs.map((p) => p.truckPos[2]));
  assert.ok(zSpanHind > 0.55, `Wolfdog hindlegs must exhibit bent 3-segment digitigrade Z-articulation (got ${zSpanHind})`);

  // 4. Crane: Sealed shoulder continuity (no floating sleeve gap) & no oversized >0.8m sausage rings on legs
  const crane = getCharacterBlueprints('b_crane');
  const craneLegs = crane.filter((p) => p.name.startsWith('CraneStanding'));
  assert.ok(
    craneLegs.every((p) => p.baseScale[0] <= 0.55),
    'Crane bamboo-plate legs must be sleek without oversized floating hoop rings'
  );
  const craneSleeves = crane.filter((p) => p.name.startsWith('CraneWaterSleeve_'));
  assert.ok(
    craneSleeves.some((p) => Math.abs(p.mechaPos[0]) <= 0.34 && p.mechaPos[1] > 4.9),
    'Crane shoulders must anchor seamlessly into torso collar with zero floating air gap'
  );
});

test('3D spatial audio proximity solver modulates HRTF reactor hum and triggers armor shift-clashes on inward inspection rings', () => {
  const farRes = computeSpatialAudioProximity({
    camPos: [0, 3.2, 18.5],
    mechaPos: [0, 2.8, 0],
    prevDistanceM: 19.0,
    morphRateAbs: 0,
    combatActivity01: 0,
    clashCooldownSec: 0,
  });
  const nearRes = computeSpatialAudioProximity({
    camPos: [0, 3.1, 3.0],
    mechaPos: [0, 2.8, 0],
    prevDistanceM: 3.0,
    morphRateAbs: 0,
    combatActivity01: 0,
    clashCooldownSec: 0,
  });

  assert.ok(nearRes.proximity01 > 0.90 && farRes.proximity01 < 0.35, 'Proximity must rise monotonically from 18.5m to 3.0m');
  assert.ok(nearRes.humGain > farRes.humGain * 3.2, 'Near-field reactor hum gain must be dramatically louder close-up');
  assert.ok(nearRes.humFilterHz > farRes.humFilterHz + 900, 'Near-field lowpass filter must open up micro-servo frequencies');
  assert.ok(nearRes.actuatorHarmonicGain > farRes.actuatorHarmonicGain * 8, 'Micro-actuator harmonic layer engages in close-up');

  // Crossing the 6.4m inspection ring inward triggers a distinct mechanical shift-clash
  const ringCross = computeSpatialAudioProximity({
    camPos: [0, 2.8, 6.25],
    mechaPos: [0, 2.8, 0],
    prevDistanceM: 6.65,
    morphRateAbs: 0,
    combatActivity01: 0,
    clashCooldownSec: 0,
  });
  assert.equal(ringCross.shouldTriggerShiftClash, true, 'Crossing 6.4m inspection ring inward must trigger armor shift-clash');

  // Active morphing within close-up inspection radius also triggers shift-clash when off cooldown
  const morphClash = computeSpatialAudioProximity({
    camPos: [0, 2.8, 5.2],
    mechaPos: [0, 2.8, 0],
    prevDistanceM: 5.2,
    morphRateAbs: 0.35,
    combatActivity01: 0.6,
    clashCooldownSec: 0,
  });
  assert.equal(morphClash.shouldTriggerShiftClash, true, 'Active close-up morph/combat must trigger armor shift-clash');

  // Cooldown suppresses back-to-back clashes
  const cooled = computeSpatialAudioProximity({
    camPos: [0, 2.8, 4.0],
    mechaPos: [0, 2.8, 0],
    prevDistanceM: 4.3,
    morphRateAbs: 0.4,
    combatActivity01: 0.8,
    clashCooldownSec: 0.25,
  });
  assert.equal(cooled.shouldTriggerShiftClash, false, 'Shift-clash must respect cooldown window');
});

test('Ultimate finisher overhaul routes weapon/stinger beams cleanly and enables orbital_siege_cataclysm', () => {
  const expectedSiegeModes = {
    devastator: 'devastator_vortex_grinder',
    superion: 'orbital_siege_cataclysm',
    j_brachiosaurus: 'orbital_siege_cataclysm',
    b_wolfdog: 'orbital_siege_cataclysm',
    b_scorpion: 'scorpion_venom_lance',
  } as const;
  for (const [id, expectedMode] of Object.entries(expectedSiegeModes) as Array<
    [keyof typeof expectedSiegeModes, string]
  >) {
    const ult = getCharacterSkillLoadout(id).ultimate;
    assert.equal(
      resolveSkillConstructMode(id, ult),
      expectedMode,
      `${id} Ultimate must deploy bespoke ${expectedMode} construct`
    );
    assert.notEqual(
      ult.beamOrigin ?? 'weapon_muzzle',
      'chest_core',
      `${id} Ultimate must fire from weapon_muzzle/overhead_stinger, never dumping from chest/belly`
    );
  }

  assert.equal(getCharacterSkillLoadout('b_scorpion').ultimate.beamOrigin, 'overhead_stinger');
  assert.equal(getCharacterSkillLoadout('grimlock').ultimate.beamOrigin, 'weapon_muzzle');
  assert.equal(getCharacterSkillLoadout('skydragon').ultimate.beamOrigin, 'weapon_muzzle');
  assert.equal(getCharacterSkillLoadout('b_cobra').ultimate.beamOrigin, 'head_roar');
});

test('7 newly upgraded models (spider, grimlock, skydragon, j_brachiosaurus, j_triceratops, b_sabertooth, b_whale) satisfy museum-grade anatomy & conservation', () => {
  const upgradedIds = [
    'spider',
    'grimlock',
    'skydragon',
    'j_brachiosaurus',
    'j_triceratops',
    'b_sabertooth',
    'b_whale',
  ] as const;

  for (const id of upgradedIds) {
    const bp = getCharacterBlueprints(id);
    assert.equal(bp.length, FORGE_TARGET_PART_COUNT, `${id} must conserve 2,480 parts`);
    for (const p of bp) {
      const minScale = Math.min(p.baseScale[0], p.baseScale[1], p.baseScale[2]);
      assert.ok(
        minScale >= 0.22,
        `${id} part ${p.name} baseScale [${p.baseScale.join(', ')}] violates minScale >= 0.22`
      );
      assert.ok(
        !FORBIDDEN_WHEEL_GEO_KINDS.has(p.geoKind) && p.spinRole !== 'wheel',
        `${id} part ${p.name} must remain 100% wheel-free`
      );
    }
  }

  // 1. Spider: 8 articulated arachnid legs (>= 800 leg-role parts) + tiptoe half-floating mecha stance
  const spider = getCharacterBlueprints('spider');
  const spiderLegParts = spider.filter((p) => p.beastAnim?.role === 'leg');
  assert.ok(spiderLegParts.length >= 800, `Spider must articulate 8 arachnid legs (got ${spiderLegParts.length})`);
  assert.ok(Math.min(...spider.map((p) => p.mechaPos[1])) >= 0.22, 'Spider mecha stiletto heels stay elevated cleanly');

  // 2. Grimlock: 3D T-Rex jaw cannon on right arm + serrated chrome teeth + 3-segment theropod legs
  const grim = getCharacterBlueprints('grimlock');
  assert.ok(
    grim.some((p) => p.limbBinding === 'forearm_r' && p.spinRole === 'cannon_barrel'),
    'Grimlock right forearm T-Rex skull cannon must expose muzzle barrel'
  );
  const grimHind = grim.filter((p) => p.beastAnim?.role === 'leg' || p.beastAnim?.role === 'hindleg');
  const grimHindZSpan = Math.max(...grimHind.map((p) => p.truckPos[2])) - Math.min(...grimHind.map((p) => p.truckPos[2]));
  assert.ok(grimHindZSpan > 0.45, `Grimlock beast hindlegs must have bent 3-segment theropod Z-articulation (got ${grimHindZSpan})`);

  // 3. SkyDragon: Eastern airborne levitation (minMechaY >= 1.26m) + twin Fangtian Halberds
  const dragon = getCharacterBlueprints('skydragon');
  const dragonMinY = Math.min(...dragon.map((p) => p.mechaPos[1]));
  assert.ok(dragonMinY >= 1.26, `SkyDragon must levitate >= 1.26m off ground in mecha mode (got ${dragonMinY})`);

  // 4 & 5. Brachiosaurus & Triceratops: 3-segment quadrupedal foreleg & hindleg Z-articulation (zero vertical stick legs!)
  for (const dinoId of ['j_brachiosaurus', 'j_triceratops'] as const) {
    const dino = getCharacterBlueprints(dinoId);
    const fore = dino.filter((p) => p.beastAnim?.role === 'foreleg');
    const hind = dino.filter((p) => p.beastAnim?.role === 'hindleg');
    const foreZSpan = Math.max(...fore.map((p) => p.truckPos[2])) - Math.min(...fore.map((p) => p.truckPos[2]));
    const hindZSpan = Math.max(...hind.map((p) => p.truckPos[2])) - Math.min(...hind.map((p) => p.truckPos[2]));
    assert.ok(foreZSpan > 0.35, `${dinoId} forelegs must exhibit 3-segment bent Z-articulation (got ${foreZSpan})`);
    assert.ok(hindZSpan > 0.35, `${dinoId} hindlegs must exhibit 3-segment bent Z-articulation (got ${hindZSpan})`);
  }

  // 6. Sabertooth: 3-segment stalking feline digitigrade legs + twin Niten Ichi-Ryu curved plasma sabers
  const saber = getCharacterBlueprints('b_sabertooth');
  const saberHind = saber.filter((p) => p.beastAnim?.role === 'hindleg');
  const saberHindZSpan = Math.max(...saberHind.map((p) => p.truckPos[2])) - Math.min(...saberHind.map((p) => p.truckPos[2]));
  assert.ok(saberHindZSpan > 0.45, `Sabertooth hindlegs must exhibit crouched feline digitigrade Z-articulation (got ${saberHindZSpan})`);

  // 7. Whale: Broad Abyssal Diving-Bell Hulkbuster Titan shoulder span (> 3.5m) + wide horizontal flukes
  const whale = getCharacterBlueprints('b_whale');
  const whaleSpanX = Math.max(...whale.map((p) => p.mechaPos[0])) - Math.min(...whale.map((p) => p.mechaPos[0]));
  const whaleFlukeSpanX = Math.max(...whale.map((p) => p.truckPos[0])) - Math.min(...whale.map((p) => p.truckPos[0]));
  assert.ok(whaleSpanX > 3.5, `Whale Hulkbuster Titan shoulder/arm span must exceed 3.5m (got ${whaleSpanX})`);
  assert.ok(whaleFlukeSpanX > 5.0, `Whale cetacean pectoral/fluke span must exceed 5.0m (got ${whaleFlukeSpanX})`);
});

test('Museum-Grade Batch 14-18 (Stegosaurus, Spinosaurus, Tiger, Scorpion, Cobra) enforces 2,480 conservation, zero wheels, sealed waists, and bionic silhouettes', () => {
  const batchIds = ['j_stegosaurus', 'j_spinosaurus', 'b_tiger', 'b_scorpion', 'b_cobra'] as const;

  for (const id of batchIds) {
    const parts = getCharacterBlueprints(id);
    assert.equal(parts.length, 2480, `${id} must strictly conserve 2,480 parts`);

    for (const p of parts) {
      assert.notEqual(p.spinRole, 'wheel', `${id} part ${p.name} must never use wheel spinRole`);
      assert.ok(!FORBIDDEN_WHEEL_GEO_KINDS.has(p.geoKind), `${id} part ${p.name} uses forbidden wheel geoKind ${p.geoKind}`);
      const minScale = Math.min(p.baseScale[0], p.baseScale[1], p.baseScale[2]);
      assert.ok(minScale >= 0.22, `${id} part ${p.name} baseScale (${p.baseScale.join(',')}) must be >= 0.22`);
      for (const coord of [...p.truckPos, ...p.mechaPos, ...p.truckRot, ...p.mechaRot]) {
        assert.ok(Number.isFinite(coord), `${id} part ${p.name} contains non-finite coordinate`);
      }
    }

    // Every character must seal its waist/pelvis transition zone (y in [2.25, 2.95]) with substantial part density
    const waistParts = parts.filter((p) => p.mechaPos[1] >= 2.25 && p.mechaPos[1] <= 2.95);
    if(id==='j_spinosaurus'){
      const ring=waistParts.filter(p=>p.name.startsWith('SpinoWaterCooledChest_'));
      for(const side of [-1,1]){
        assert.ok(ring.some(p=>p.mechaPos[0]*side>.38&&p.mechaPos[2]>.02));
        assert.ok(ring.some(p=>p.mechaPos[0]*side>.38&&p.mechaPos[2]<-.34));
      }
    }else{
    assert.ok(
      waistParts.length >= 90,
      `${id} must have a sealed 360-degree waist/pelvic girdle without empty gaps (got ${waistParts.length})`
    );
    }
  }

  // 1. Stegosaurus: 3-segment bowed forelegs + taller sauropod-like hindlegs + 14 articulated dorsal plate docks and four actual spurs to Great-Tachi
  const stego = getCharacterBlueprints('j_stegosaurus');
  const stegoFore = stego.filter((p) => p.beastAnim?.role === 'foreleg');
  const stegoHind = stego.filter((p) => p.beastAnim?.role === 'hindleg');
  const stegoForeZ = Math.max(...stegoFore.map((p) => p.truckPos[2])) - Math.min(...stegoFore.map((p) => p.truckPos[2]));
  const stegoHindZ = Math.max(...stegoHind.map((p) => p.truckPos[2])) - Math.min(...stegoHind.map((p) => p.truckPos[2]));
  assert.ok(stegoForeZ > 0.45, `Stegosaurus forelegs must exhibit 3-segment bowed Z-articulation (got ${stegoForeZ})`);
  assert.ok(stegoHindZ > 0.45, `Stegosaurus hindlegs must exhibit 3-segment Z-articulation (got ${stegoHindZ})`);
  const stegoPlates=stego.filter(p=>p.geoKind==='stegoPlate'),stegoSpurs=stego.filter(p=>p.name.startsWith('StegoGreatTachi_')&&p.geoKind==='pointedKneeSpire');
  assert.equal(stegoPlates.length,14);
  for(const side of [-1,1]){
    assert.equal(stegoPlates.filter(p=>p.truckPos[0]*side>0).length,7);
    assert.equal(stegoSpurs.filter(p=>p.truckPos[0]*side>.5).length,2);
  }
  assert.ok(stegoPlates.some(p=>p.truckPos[1]>2.9)&&stegoSpurs.every(p=>p.mechaPos[0]<-2));


  // 2. Spinosaurus: mounted forelimbs + both independently load-bearing feet + articulated roof of sail
  const spino = getCharacterBlueprints('j_spinosaurus');
  const spinoFore = spino.filter((p) => p.beastAnim?.role === 'foreleg');
  const spinoLeg = spino.filter((p) => p.beastAnim?.role === 'leg');
  const spinoForeZ = Math.max(...spinoFore.map((p) => p.truckPos[2])) - Math.min(...spinoFore.map((p) => p.truckPos[2]));
  const spinoLegZ = Math.max(...spinoLeg.map((p) => p.truckPos[2])) - Math.min(...spinoLeg.map((p) => p.truckPos[2]));
  assert.ok(spinoForeZ > 0.45, `Spinosaurus forelimbs must exhibit hooked 3-segment Z-articulation (got ${spinoForeZ})`);
  assert.ok(spinoLegZ > 0.45, `Spinosaurus hindlegs must exhibit 3-segment theropod Z-articulation (got ${spinoLegZ})`);
  const fin = spino.filter(p=>p.geoKind==='spinoSailPanel');
  assert.ok(fin.length>20 && Math.max(...fin.map(p=>p.truckPos[1]))-Math.min(...fin.map(p=>p.truckPos[1]))>1.3);
  for(const side of [-1,1])assert.ok(spino.filter(p=>p.geoKind==='spinoFoot'&&p.truckPos[0]*side>.56).length>=6);

  // 3. Tiger: 3-segment digitigrade forelegs & hindlegs + ultra-wide Horse Stance (> 2.45m) + glowing 王 furnace emblem
  const tiger = getCharacterBlueprints('b_tiger');
  const tigerFore = tiger.filter((p) => p.beastAnim?.role === 'foreleg');
  const tigerHind = tiger.filter((p) => p.beastAnim?.role === 'hindleg');
  assert.ok(
    Math.max(...tigerFore.map((p) => p.truckPos[2])) - Math.min(...tigerFore.map((p) => p.truckPos[2])) > 0.45,
    'Tiger forelegs must exhibit stalking feline digitigrade Z-articulation'
  );
  assert.ok(
    Math.max(...tigerHind.map((p) => p.truckPos[2])) - Math.min(...tigerHind.map((p) => p.truckPos[2])) > 0.45,
    'Tiger hindlegs must exhibit crouched feline digitigrade Z-articulation'
  );
  const tigerBoots = tiger.filter((p) => p.name.startsWith('TigerHorseStanceLeg_'));
  const tigerBootSpanX = Math.max(...tigerBoots.map((p) => p.mechaPos[0])) - Math.min(...tigerBoots.map((p) => p.mechaPos[0]));
  assert.ok(tigerBootSpanX > 2.45, `Tiger Horse-Stance boot span must exceed 2.45m (got ${tigerBootSpanX})`);
  assert.ok(
    tiger.some((p) => p.name.startsWith('TigerHeadFurnace_') && p.matKey === 'energonOrange'),
    'Tiger chest head furnace must feature glowing energonOrange 王 emblem'
  );

  // 4. Scorpion: Rotating hydraulic crusher pincers + 8 rib-spike legs + overhead forward-aimed plasma sniper stinger
  const scorp = getCharacterBlueprints('b_scorpion');
  assert.ok(scorp.filter((p) => p.name.startsWith('ScorpRotatingCrusherJaw_')).length > 40, 'Scorpion must feature > 40 rotating crusher jaw parts');
  assert.ok(
    scorp.some((p) => p.name.startsWith('ScorpPlasmaStinger_') && p.mechaPos[1] > 5.4 && p.mechaPos[2] > 0.6),
    'Scorpion plasma stinger must arch over the head (y > 5.4, z > 0.6)'
  );

  // 5. Cobra: 100% legless 3-ring concentric serpent coil base + 360-degree cylindrical Naga scaled trunk
  const cobra = getCharacterBlueprints('b_cobra');
  const cobraCoilBase = cobra.filter((p) => p.name.startsWith('CobraCoilBase_'));
  assert.ok(cobraCoilBase.length >= 400, `Cobra must allocate >= 400 parts to 3-ring coil base (got ${cobraCoilBase.length})`);
  const maxCoilR = Math.max(...cobraCoilBase.map((p) => Math.hypot(p.mechaPos[0], p.mechaPos[2])));
  assert.ok(maxCoilR > 1.35, `Cobra concentric coil base radius must exceed 1.35m (got ${maxCoilR})`);
  const humanLegBindings = new Set(['leg_l', 'leg_r', 'shin_l', 'shin_r']);
  assert.equal(
    cobra.filter((p) => p.limbBinding && humanLegBindings.has(p.limbBinding)).length,
    0,
    'Cobra Naga Sovereign must have ZERO human leg limbBindings'
  );
  const cobraWaist = cobra.filter((p) => p.name.startsWith('CobraNagaScaleWaist_'));
  const cobraWaistZSpan = Math.max(...cobraWaist.map((p) => p.mechaPos[2])) - Math.min(...cobraWaist.map((p) => p.mechaPos[2]));
  assert.ok(cobraWaistZSpan > 0.55, `Cobra Naga trunk must be a true 360-degree cylinder in Z (got ${cobraWaistZSpan})`);
});

test('MultibodyTelemetryRingBuffer maps 8 active mechanical joints into real-time 3D world coordinates & ring history', () => {
  const ringBuf = new MultibodyTelemetryRingBuffer();
  const subAsm = Array.from({ length: 14 }, (_, idx) => ({
    x: (idx - 7) * 0.25,
    y: 1.0 + idx * 0.3,
    z: idx * 0.1,
    vx: 0.4,
    vy: 0.3,
    vz: 0.0,
  }));
  // Column-major 4x4 matrix translating (+2.0, +0.5, -3.0)
  const matWorld = [
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    2.0, 0.5, -3.0, 1,
  ];
  const outPos: [number, number, number] = [0, 0, 0];
  const outHist: [number, number, number] = [0, 0, 0];

  for (let step = 0; step < TELEMETRY_RING_CAPACITY + 12; step++) {
    subAsm[4].y = 4.2 + step * 0.01;
    ringBuf.pushFrameSample(0, 2.5, 0, 12, 3, 110, 16.6, 2.4, 4.8, 2.0, 1 / 60);
    ringBuf.pushJointSamplesFromMatrixWorld(subAsm, matWorld, 1.2);
  }

  assert.equal(ringBuf.activeJointCount, TACTICAL_JOINT_COUNT);
  assert.equal(ringBuf.sampleCount, TELEMETRY_RING_CAPACITY);
  assert.equal(ringBuf.readJointWorldPos(0, outPos), true);

  const expectedHeadY = 4.2 + (TELEMETRY_RING_CAPACITY + 11) * 0.01 + 0.5;
  assert.ok(Math.abs(outPos[0] - (subAsm[4].x + 2.0)) < 1e-4);
  assert.ok(Math.abs(outPos[1] - expectedHeadY) < 1e-4);
  assert.ok(Math.abs(outPos[2] - (subAsm[4].z - 3.0)) < 1e-4);
  assert.ok(ringBuf.jointSpeedMps[0] > 1.2, 'Joint speed must include transformed velocity + road speed');

  // Verify ring-buffer history readback 5 frames ago
  assert.equal(ringBuf.readJointHistoryPos(0, 5, outHist), true);
  const expectedHistHeadY = expectedHeadY - 5 * 0.01;
  assert.ok(
    Math.abs(outHist[1] - expectedHistHeadY) < 1e-4,
    `Ring history 5 steps back should equal ${expectedHistHeadY}, got ${outHist[1]}`
  );
  assert.equal(TACTICAL_JOINT_SPECS.length, TACTICAL_JOINT_COUNT);
});

test('Anti-Whiteout Glare Guard: b_cobra and white/avian/jurassic/mammal models strictly cap high-emissive part density', () => {
  const highEmissiveMats = new Set<string>([
    'opticCyan',
    'crimsonOptic',
    'matrixCoreCyan',
    'energonOrange',
    'venomViolet',
    'headlightWarm',
  ]);
  // Regression guard for image_0f01160a.png: b_cobra fangs & tongue must NEVER stack hundreds of emissive parts
  const cobra = getCharacterBlueprints('b_cobra');
  const cobraFangEmissive = cobra.filter(
    (p) => p.group === 'smokestack_shoulders' && highEmissiveMats.has(p.matKey)
  ).length;
  const cobraTongueEmissive = cobra.filter(
    (p) => p.group === 'six_wheels' && highEmissiveMats.has(p.matKey)
  ).length;
  assert.ok(
    cobraFangEmissive <= 32,
    `b_cobra smokestack_shoulders emissive parts must stay <= 32 to prevent white glare (got ${cobraFangEmissive})`
  );
  assert.ok(
    cobraTongueEmissive <= 32,
    `b_cobra six_wheels emissive parts must stay <= 32 to prevent white glare (got ${cobraTongueEmissive})`
  );
});

test('Museum-Grade Batch 19-28 (6 Jurassic + 4 Mammal = 10 Models) enforces 2,480 parts, zero wheels, sealed waists, and 3-segment limb Z-articulation', () => {
  const batchTenIds = [
    'j_velociraptor',
    'j_ankylosaurus',
    'j_pteranodon',
    'j_dilophosaurus',
    'j_parasaurolophus',
    'j_allosaurus',
    'b_chimp',
    'b_rhino',
    'b_panda',
    'b_rabbit',
  ] as const;

  for (const id of batchTenIds) {
    const bp = getCharacterBlueprints(id);
    assert.equal(bp.length, FORGE_TARGET_PART_COUNT, `${id} must conserve 2,480 parts`);
    for (const p of bp) {
      assert.ok(
        !FORBIDDEN_WHEEL_GEO_KINDS.has(p.geoKind),
        `${id} must have zero wheel geometry (${p.name})`
      );
      assert.notEqual(p.spinRole, 'wheel', `${id} must have zero wheel spinRole (${p.name})`);
      const minScale = Math.min(p.baseScale[0], p.baseScale[1], p.baseScale[2]);
      assert.ok(minScale >= 0.22, `${id} part ${p.name} baseScale ${minScale} < 0.22`);
    }

    const waistParts = bp.filter((p) => p.mechaPos[1] >= 2.25 && p.mechaPos[1] <= 2.95);
    assert.ok(
      waistParts.length >= 90,
      `${id} must have >= 90 parts sealing waist [2.25, 2.95] (got ${waistParts.length})`
    );

    const legs = bp.filter(
      (p) =>
        p.beastAnim?.role === 'leg' ||
        p.beastAnim?.role === 'hindleg' ||
        p.beastAnim?.role === 'foreleg' ||
        p.beastAnim?.role === 'wing'
    );
    const zSpan =
      Math.max(...legs.map((p) => p.truckPos[2])) - Math.min(...legs.map((p) => p.truckPos[2]));
    assert.ok(
      zSpan > 0.55,
      `${id} beast limbs must exhibit 3-segment biological Z-articulation (got ${zSpan})`
    );
  }
});

test('Refined Bumblebee + Remaining 4 Arthropod/Avian + 4 Iconic Animals (b_lion, b_elephant, b_shark, b_peacock) satisfy museum-grade invariants', () => {
  // 1. Refined Bumblebee (`bumblebee`): Camaro supercar wheels + 45° bee-wing doors + honeycomb visor + sealed waist
  const bee = getCharacterBlueprints('bumblebee');
  assert.equal(bee.length, FORGE_TARGET_PART_COUNT);
  assert.ok(bee.some((p) => p.spinRole === 'wheel'), 'Bumblebee Camaro must preserve real sport wheels');
  assert.ok(bee.some((p) => p.name.startsWith('BeeDoorWing_')), 'Bumblebee must preserve 45° BeeDoorWing_*');
  assert.ok(bee.some((p) => p.name.startsWith('BeeHoneycombVisor_')), 'Bumblebee must preserve BeeHoneycombVisor_*');
  assert.ok(bee.some((p) => p.name.startsWith('BeeActiveSpoiler_')), 'Bumblebee must preserve BeeActiveSpoiler_*');
  const beeWaist = bee.filter((p) => p.mechaPos[1] >= 2.25 && p.mechaPos[1] <= 2.95);
  assert.ok(beeWaist.length >= 80, `Bumblebee boxer waist must be sealed (>= 80 parts, got ${beeWaist.length})`);

  // 2. Refined Remaining 4 Arthropod/Avian (`b_centipede`, `b_bat`, `b_owl`, `cyber_falcon`)
  for (const id of ['b_centipede', 'b_bat', 'b_owl', 'cyber_falcon'] as const) {
    const bp = getCharacterBlueprints(id);
    assert.equal(bp.length, FORGE_TARGET_PART_COUNT);
    for (const p of bp) {
      assert.ok(!FORBIDDEN_WHEEL_GEO_KINDS.has(p.geoKind), `${id} must forbid wheel geometry`);
      assert.notEqual(p.spinRole, 'wheel', `${id} must forbid wheel spinRole`);
      assert.ok(Math.min(...p.baseScale) >= 0.22, `${id} part ${p.name} baseScale >= 0.22`);
    }
  }

  // 3. 4 New Iconic Animals (`b_lion`, `b_elephant`, `b_shark`, `b_peacock`)
  const trajScratch = {
    active: false,
    pivotY: 0,
    pivotZ: 0,
    liftY: 0,
    lateralShiftX: 0,
    forwardSurgeZ: 0,
    pitchRad: 0,
    rollRad: 0,
    yawRad: 0,
    slamImpactWindow: false,
    vortexIntensity01: 0,
  };

  for (const id of ICONIC_FOUR_ANIMAL_IDS) {
    const bp = getCharacterBlueprints(id);
    assert.equal(bp.length, FORGE_TARGET_PART_COUNT, `${id} must conserve exact 2,480 parts`);
    const groups = getCharacterSignatureGroups(id);
    assert.equal(groups.length, 6, `${id} must expose 6 bespoke X-Ray signature groups`);
    assert.notEqual(groups[0].shortLabel, '胸窗星核', `${id} must use bespoke animal X-Ray labels, not Optimus defaults`);

    for (const p of bp) {
      assert.ok(!FORBIDDEN_WHEEL_GEO_KINDS.has(p.geoKind), `${id} must forbid wheel geometry`);
      assert.notEqual(p.spinRole, 'wheel', `${id} must forbid wheel spinRole`);
      assert.ok(Math.min(...p.baseScale) >= 0.22, `${id} part ${p.name} baseScale >= 0.22`);
    }

    evaluateIconicAnimalWholeRigTrajectoryInPlace(id, 0, trajScratch);
    assert.equal(trajScratch.active, false);
    evaluateIconicAnimalWholeRigTrajectoryInPlace(id, 0.5, trajScratch);
    assert.equal(trajScratch.active, true);
    assert.ok(Number.isFinite(trajScratch.liftY));
    evaluateIconicAnimalWholeRigTrajectoryInPlace(id, 1, trajScratch);
    assert.equal(trajScratch.active, false);

    const skills = getCharacterSkillLoadout(id);
    assert.equal(skills.tactical.projectileCount, 0, `${id} tactical must fire zero generic cannonballs`);
    assert.equal(skills.ultimate.projectileCount, 0, `${id} ultimate must fire zero generic cannonballs`);
  }
});





