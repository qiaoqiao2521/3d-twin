/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { FORGE_TARGET_PART_COUNT, SignatureGroupId } from './forgeKinematics';
import { FORGE_CHARACTER_CATEGORIES, FORGE_CHARACTER_ROSTER } from './forgeCharacters';
import {
  DEEP_SEA_FIVE_IDS,
  buildDeepSeaFive2480Blueprints,
  evaluateDeepSeaFiveWholeRigTrajectoryInPlace,
  formatDeepSeaFiveTransformPhaseReadout,
} from './deepSeaFiveBlueprints';
import {
  ABYSSAL_PACK_FIVE_IDS,
  applyAbyssalPackPartLiveDynamicsInPlace,
  buildAbyssalPackFive2480Blueprints,
  evaluateAbyssalPackWholeRigTrajectoryInPlace,
  formatAbyssalPackTransformPhaseReadout,
} from './deepSeaAbyssalPack';
import {
  INSECT_FIVE_IDS,
  applyInsectFivePartLiveDynamicsInPlace,
  buildInsectFive2480Blueprints,
  evaluateInsectFiveWholeRigTrajectoryInPlace,
  formatInsectFiveTransformPhaseReadout,
} from './insectFiveBlueprints';
import {
  FORGE_GLOBAL_SHADER_UNIFORMS,
  createForgeMaterialLibrary,
} from './forgeGeometriesAndMaterials';
import * as THREE from 'three';
import { DEFAULT_CLASSIC_TRAJECTORY_STATE, getCharacterSignatureGroups } from './classicSevenProfiles';
import { buildForgeFaceDetailPlan } from './forgeFaceDetails';
import {
  AERIAL_WING_IDS,
  MARINE_ABYSSAL_IDS,
  createAeroWingPhysicsState,
  createHydroWaterPhysicsState,
  getAerialWingSpec,
  isAerialWingCharacter,
  isMarineAbyssalCharacter,
  stepAeroWingPhysicsInPlace,
  stepHydroWaterPhysicsInPlace,
} from '../engine/aeroHydroPhysics';
import {
  applyMechaArchetypePartPoseInPlace,
  createMechaWholeRigMotionSample,
  evaluateMechaWholeRigMotionInPlace,
  getAerialFlightStyle,
  getMechaLocomotionArchetype,
} from './mechaLocomotionArchetypes';
import { getAerialAtmosphereTheme } from '../engine/stratosphereAerialBiome';

const EXACT_GROUP_QUOTAS: Record<SignatureGroupId, number> = {
  windshield_matrix: 360,
  grille_abdomen: 420,
  smokestack_shoulders: 480,
  six_wheels: 360,
  chassis_legs_wings: 580,
  commander_head_weapons: 280,
};

test('All 5 new Deep-Sea Marine characters strictly conserve 2,480 parts, zero wheels, valid faces & distinct marine trajectories', () => {
  const marineCategory = FORGE_CHARACTER_CATEGORIES.find((c) => c.id === 'marine');
  assert.ok(marineCategory, 'Dedicated marine category must exist');
  const marineRoster = FORGE_CHARACTER_ROSTER.filter((c) => c.category === 'marine');
  assert.equal(marineRoster.length, 12, 'Marine category must hold all 12 deep-sea characters');

  const traj = { ...DEFAULT_CLASSIC_TRAJECTORY_STATE };

  for (const id of DEEP_SEA_FIVE_IDS) {
    assert.equal(isMarineAbyssalCharacter(id), true, `${id} must trigger underwater abyssal biome`);
    const parts = buildDeepSeaFive2480Blueprints(id);
    assert.equal(parts.length, FORGE_TARGET_PART_COUNT, `${id} must have exactly 2,480 parts`);

    const counts: Record<SignatureGroupId, number> = {
      windshield_matrix: 0,
      grille_abdomen: 0,
      smokestack_shoulders: 0,
      six_wheels: 0,
      chassis_legs_wings: 0,
      commander_head_weapons: 0,
    };

    for (const p of parts) {
      counts[p.group]++;
      assert.notEqual(p.geoKind, 'wheelTire', `${id} marine blueprint must never contain wheels`);
      assert.notEqual(p.geoKind, 'wheelRim', `${id} marine blueprint must never contain wheel rims`);
      assert.ok(
        p.baseScale.every(v=>Number.isFinite(v)&&v>=(id==='m_octopus'?.10:id==='m_crab'?.14:.22)),
        `${id} part ${p.name} must keep a finite physical scale`
      );
      assert.ok(p.beastAnim, `${id} part ${p.name} must carry live marine beastAnim spec`);
    }
    assert.deepEqual(counts, EXACT_GROUP_QUOTAS, `${id} group quotas must match 360/420/480/360/580/280`);

    // Face detail plan resolves cleanly onto conserved anchor helm
    const facePlan = buildForgeFaceDetailPlan(id, parts);
    if(id==='m_octopus'){
      assert.deepEqual(facePlan,{alt:null,robot:null});
      assert.deepEqual(parts.filter(part=>part.geoKind==='octLens'&&part.matKey==='octEyeAmber').map(part=>part.name),['OctopusKrakenHelm_2','OctopusKrakenHelm_3']);
    }else if(id==='m_crab'){
      assert.deepEqual(facePlan,{alt:null,robot:null});
      assert.deepEqual(parts.filter(part=>part.geoKind==='crabIris'&&part.matKey==='crabLensAmber').map(part=>part.name),['CrabFortressHelm_2','CrabFortressHelm_3']);
    }else{
      assert.ok(facePlan.alt && facePlan.alt.pieces.length >= 2, `${id} must have sculpted alt face assembly`);
      assert.ok(facePlan.robot && facePlan.robot.pieces.length >= 2, `${id} must have sculpted mecha face assembly`);
    }

    // Signature X-Ray conservation groups exist
    const sigGroups = getCharacterSignatureGroups(id);
    assert.equal(sigGroups.length, 6, `${id} must define 6 X-Ray conservation groups`);

    // Transformation trajectory & phase readout work at start, mid, and end
    evaluateDeepSeaFiveWholeRigTrajectoryInPlace(id, 0.5, traj);
    assert.equal(traj.active, true, `${id} mid-transform trajectory must be active`);
    assert.ok(traj.liftY > 0.2, `${id} mid-transform must rise smoothly`);

    const altReadout = formatDeepSeaFiveTransformPhaseReadout(id, 0);
    const mechaReadout = formatDeepSeaFiveTransformPhaseReadout(id, 1);
    assert.ok(altReadout && mechaReadout && altReadout !== mechaReadout);
  }
});

test('Mecha Locomotion Archetypes eliminate monotonous two-leg swinging across flyers, swimmers, serpents, rabbits, and colossi', () => {
  assert.equal(getMechaLocomotionArchetype('cyber_falcon'), 'aerial_wing_glide');
  assert.equal(getMechaLocomotionArchetype('j_pteranodon'), 'aerial_wing_glide');
  assert.equal(getMechaLocomotionArchetype('m_octopus'), 'abyssal_hydro_swim');
  assert.equal(getMechaLocomotionArchetype('m_mantaray'), 'abyssal_hydro_swim');
  assert.equal(getMechaLocomotionArchetype('b_cobra'), 'serpent_coil_slither');
  assert.equal(getMechaLocomotionArchetype('b_rabbit'), 'saltatory_bound');
  assert.equal(getMechaLocomotionArchetype('devastator'), 'colossus_seismic_march');
  assert.equal(getMechaLocomotionArchetype('b_crane'), 'wuxia_float_glide');
  assert.equal(getMechaLocomotionArchetype('j_velociraptor'), 'agile_ninja_dash');

  const sampleFly = createMechaWholeRigMotionSample();
  const sampleSwim = createMechaWholeRigMotionSample();
  const sampleSerpent = createMechaWholeRigMotionSample();
  const sampleRabbit = createMechaWholeRigMotionSample();
  const sampleColossus = createMechaWholeRigMotionSample();

  evaluateMechaWholeRigMotionInPlace('cyber_falcon', 1.2, 1.4, 1.0, 1.0, 0.8, 1.0, sampleFly);
  evaluateMechaWholeRigMotionInPlace('m_mantaray', 1.2, 1.4, 1.0, 1.0, 0.8, 1.0, sampleSwim);
  evaluateMechaWholeRigMotionInPlace('b_cobra', 1.2, 1.4, 1.0, 1.0, 0.8, 1.0, sampleSerpent);
  evaluateMechaWholeRigMotionInPlace('b_rabbit', 1.2, 1.1, 1.0, 1.0, 0.0, 1.0, sampleRabbit);
  evaluateMechaWholeRigMotionInPlace('devastator', 1.2, 1.4, 1.0, 1.0, 0.0, 1.0, sampleColossus);

  assert.equal(sampleFly.emitsGroundFootsteps, false, 'Flyers must not emit dry ground footsteps');
  assert.equal(sampleSwim.emitsGroundFootsteps, false, 'Swimmers must not emit dry ground footsteps');
  assert.equal(sampleSerpent.emitsGroundFootsteps, false, 'Serpents must not emit ground footsteps');
  assert.ok(sampleFly.liftY > 0.5, 'Aerial flyer must hover well off ground while flying');
  assert.ok(sampleFly.rollRad > 0.35, 'Aerial flyer must bank sharply into turns');
  assert.ok(sampleRabbit.liftY > 0.4, 'Rabbit must bound off the ground in-phase');
  assert.ok(sampleColossus.cadenceMult < 0.8, 'Colossus must march with heavy slow cadence');

  // Verify limb-level differentiation: Flyer sweeps BOTH legs backward aerodynamically instead of alternating Z
  const leftShinSpec = {
    id: 1,
    name: 'TestShinL',
    group: 'chassis_legs_wings' as const,
    isExteriorArmor: true,
    truckPos: [0, 0, 0] as [number, number, number],
    truckRot: [0, 0, 0] as [number, number, number],
    mechaPos: [-0.5, 1.0, 0] as [number, number, number],
    mechaRot: [0, 0, 0] as [number, number, number],
    window: [0, 1] as [number, number],
    hingeArc: [0, 0, 0] as [number, number, number],
    limbBinding: 'shin_l' as const,
  };
  const rightShinSpec = { ...leftShinSpec, id: 2, name: 'TestShinR', limbBinding: 'shin_r' as const };

  const poseL = { pos: [-0.5, 1.0, 0] as [number, number, number], rot: [0, 0, 0] as [number, number, number] };
  const poseR = { pos: [0.5, 1.0, 0] as [number, number, number], rot: [0, 0, 0] as [number, number, number] };
  applyMechaArchetypePartPoseInPlace('cyber_falcon', leftShinSpec, 1.5, Math.PI * 0.5, 1.0, 0.5, 1.0, poseL);
  applyMechaArchetypePartPoseInPlace('cyber_falcon', rightShinSpec, 1.5, Math.PI * 0.5, 1.0, 0.5, 1.0, poseR);
  assert.ok(poseL.pos[2] < -0.3 && poseR.pos[2] < -0.3, 'Flyer legs must both sweep backward in flight instead of alternating');
});

test('Aerodynamic wing-airflow physics fires downwash gusts and vortex circulation for all 14 winged flyers (including Zhuque, Qinglong & Valkyrie)', () => {
  assert.equal(AERIAL_WING_IDS.length, 14);
  const state = createAeroWingPhysicsState();

  for (const id of AERIAL_WING_IDS) {
    assert.equal(isAerialWingCharacter(id), true);
    const spec = getAerialWingSpec(id);
    assert.ok(spec.halfSpanM >= 2.5);
    let gustCount = 0;
    let maxDownwash = 0;
    let maxVortex = 0;
    state.flapPhaseRad = 0;

    for (let i = 0; i < 120; i++) {
      stepAeroWingPhysicsInPlace(id, 1 / 60, 0.0, 18.0, 0.25, 0.8, 0.5, state);
      if (state.downstrokeGustTrigger) gustCount++;
      maxDownwash = Math.max(maxDownwash, state.downwashIntensity01);
      maxVortex = Math.max(maxVortex, state.vortexStrength01);
    }

    assert.equal(state.active, true);
    assert.ok(gustCount >= 1, `${id} must fire at least one downwash gust ring in 2 seconds`);
    assert.ok(maxDownwash > 0.5, `${id} must generate strong ground-effect downwash pressure`);
    assert.ok(maxVortex > 0.6, `${id} must generate wingtip vortex circulation`);
    assert.ok(state.tipLeftLocal[0] < -1.0 && state.tipRightLocal[0] > 1.0, `${id} wingtips must span outward`);
  }

  // Ground vehicles must NOT trigger aerial wing physics
  stepAeroWingPhysicsInPlace('optimus', 1 / 60, 0.0, 20.0, 0.0, 0.0, 0.0, state);
  assert.equal(state.active, false);
  assert.equal(state.downwashIntensity01, 0);
});

test('Underwater hydrodynamic water-contact physics simulates quadratic drag, buoyancy, silt plumes & vortex rings for all 12 marine characters', () => {
  assert.equal(MARINE_ABYSSAL_IDS.length, 12);
  const state = createHydroWaterPhysicsState();

  for (const id of MARINE_ABYSSAL_IDS) {
    state.fluidSpeedMps = 0;
    state.strokePhaseRad = 0;
    let ringCount = 0;
    let maxSilt = 0;
    let maxWake = 0;

    for (let i = 0; i < 150; i++) {
      stepHydroWaterPhysicsInPlace(id, 1 / 60, i / 60, 0.0, 16.0, 0.35, 0.5, 0.4, state);
      if (state.vortexRingTrigger) ringCount++;
      maxSilt = Math.max(maxSilt, state.siltPlumeIntensity01);
      maxWake = Math.max(maxWake, state.wakeTurbulence01);
    }

    assert.equal(state.active, true);
    assert.ok(state.fluidSpeedMps > 5.0 && state.fluidSpeedMps < 15.8, `${id} quadratic fluid drag must damp top speed below dry target`);
    assert.ok(ringCount >= 1, `${id} must emit underwater cavitation vortex rings`);
    assert.ok(maxSilt > 0.4, `${id} near seabed must disturb sand/silt contact clouds`);
    assert.ok(maxWake > 0.5, `${id} must generate cavitation wake turbulence`);
  }

  // Dry highway characters must remain inactive
  stepHydroWaterPhysicsInPlace('optimus', 1 / 60, 1.0, 0.0, 18.0, 0.0, 0.0, 0.0, state);
  assert.equal(state.active, false);
  assert.equal(state.siltPlumeIntensity01, 0);
});

test('All 5 new Abyssal Pack Deep-Sea organisms conserve 2,480 parts, use specialized aquatic textures, C² trajectories, and live fluid dynamics', () => {
  assert.equal(ABYSSAL_PACK_FIVE_IDS.length, 5);
  const traj = { ...DEFAULT_CLASSIC_TRAJECTORY_STATE };
  const usedAquaticMaterials = new Set<string>();

  for (const id of ABYSSAL_PACK_FIVE_IDS) {
    assert.equal(isMarineAbyssalCharacter(id), true, `${id} must activate underwater abyssal biome`);
    assert.equal(getMechaLocomotionArchetype(id), 'abyssal_hydro_swim', `${id} must use abyssal_hydro_swim locomotion`);

    const parts = buildAbyssalPackFive2480Blueprints(id);
    assert.equal(parts.length, FORGE_TARGET_PART_COUNT, `${id} must conserve strictly 2,480 parts`);

    const counts: Record<SignatureGroupId, number> = {
      windshield_matrix: 0,
      grille_abdomen: 0,
      smokestack_shoulders: 0,
      six_wheels: 0,
      chassis_legs_wings: 0,
      commander_head_weapons: 0,
    };

    for (const p of parts) {
      counts[p.group]++;
      if (
        p.matKey === 'abyssalIridescentChitin' ||
        p.matKey === 'biolumGelatinousBell' ||
        p.matKey === 'nautilusNacrePearl' ||
        p.matKey === 'orcaHydroCarbon'
      ) {
        usedAquaticMaterials.add(p.matKey);
      }
      assert.notEqual(p.geoKind, 'wheelTire', `${id} must never contain wheels`);
      assert.notEqual(p.geoKind, 'wheelRim', `${id} must never contain wheel rims`);
      const minPhysicalScale=id==='m_jellyfish'?.12:.22;
      assert.ok(
        p.baseScale.every(v=>Number.isFinite(v)&&v>=minPhysicalScale),
        `${id} part ${p.name} baseScale must stay >= ${minPhysicalScale}`
      );
      assert.ok(p.beastAnim, `${id} part ${p.name} must define beastAnim`);
    }
    assert.deepEqual(counts, EXACT_GROUP_QUOTAS, `${id} quotas must match 360/420/480/360/580/280`);

    // Face details and X-Ray signature groups
    const facePlan = buildForgeFaceDetailPlan(id, parts);
    if(id==='m_jellyfish'){
      assert.deepEqual(facePlan,{alt:null,robot:null});
      assert.deepEqual(parts.filter(p=>p.geoKind==='medusaLens'&&p.matKey==='medusaEye').map(p=>p.name),['MedusaOracleHelm_2','MedusaOracleHelm_3']);
      assert.ok(parts.some(p=>p.geoKind==='medusaFilm'&&p.matKey==='medusaMembrane'));
    }else{
      assert.ok(facePlan.alt && facePlan.alt.pieces.length >= 2, `${id} must have sculpted alt face`);
      assert.ok(facePlan.robot && facePlan.robot.pieces.length >= 2, `${id} must have sculpted mecha face`);
    }
    assert.equal(getCharacterSignatureGroups(id).length, 6, `${id} must have 6 X-Ray groups`);

    // C² boundary conditions on specialized aquatic transformation trajectories
    evaluateAbyssalPackWholeRigTrajectoryInPlace(id, 0.0, traj);
    assert.equal(traj.active, false, `${id} trajectory must be inactive at p=0`);
    assert.equal(traj.liftY, 0, `${id} liftY must be 0 at p=0`);

    evaluateAbyssalPackWholeRigTrajectoryInPlace(id, 1.0, traj);
    assert.equal(traj.active, false, `${id} trajectory must be inactive at p=1`);
    assert.equal(traj.liftY, 0, `${id} liftY must be 0 at p=1`);

    evaluateAbyssalPackWholeRigTrajectoryInPlace(id, 0.5, traj);
    assert.equal(traj.active, true, `${id} trajectory must be active at mid-transform`);
    assert.ok(traj.liftY > 0.8, `${id} must exhibit buoyant lift at mid-transform`);
    assert.ok(traj.vortexIntensity01 > 0.5, `${id} must drive aquatic vortex intensity at mid-transform`);

    // Phase readouts differ across alt, mid, and mecha states
    const r0 = formatAbyssalPackTransformPhaseReadout(id, 0);
    const r5 = formatAbyssalPackTransformPhaseReadout(id, 0.5);
    const r1 = formatAbyssalPackTransformPhaseReadout(id, 1);
    assert.ok(r0 && r5 && r1 && r0 !== r5 && r5 !== r1 && r0 !== r1);

    // Mid-transform per-part swirl & mecha secondary motion execute cleanly without NaN
    const samplePart = parts[100];
    const scratch = { pos: [...samplePart.mechaPos] as [number, number, number], rot: [...samplePart.mechaRot] as [number, number, number] };
    applyAbyssalPackPartLiveDynamicsInPlace(id, samplePart, 0.5, 0.5, 0.5, 2.5, scratch);
    assert.ok(scratch.pos.every(Number.isFinite) && scratch.rot.every(Number.isFinite));
    applyAbyssalPackPartLiveDynamicsInPlace(id, samplePart, 1.0, 0.0, 1.0, 2.5, scratch);
    assert.ok(scratch.pos.every(Number.isFinite) && scratch.rot.every(Number.isFinite));
  }

  assert.equal(usedAquaticMaterials.size, 4, 'All 4 specialized aquatic PBR materials must be used across the 5 new characters');
});

test('Specialized aquatic PBR materials expose procedural DataTextures, proper color spaces, live uTime uniform, and clean disposal', () => {
  assert.equal(typeof FORGE_GLOBAL_SHADER_UNIFORMS.uTime.value, 'number');
  const lib = createForgeMaterialLibrary(4, false);

  const chitin = lib.base.abyssalIridescentChitin;
  const bell = lib.base.biolumGelatinousBell;
  const nacre = lib.base.nautilusNacrePearl;
  const orca = lib.base.orcaHydroCarbon;

  assert.ok(chitin && bell && nacre && orca, 'All 4 aquatic materials must exist in library');
  assert.ok(chitin.normalMap instanceof THREE.DataTexture, 'Chitin must carry procedural aquatic scale DataTexture normalMap');
  assert.equal(chitin.normalMap.colorSpace, THREE.NoColorSpace, 'Normal map must stay linear (NoColorSpace)');
  assert.ok(chitin.roughnessMap instanceof THREE.DataTexture, 'Chitin must carry procedural wet roughness DataTexture');
  assert.equal(chitin.roughnessMap.colorSpace, THREE.NoColorSpace, 'Roughness map must stay linear (NoColorSpace)');

  assert.ok(nacre.map instanceof THREE.DataTexture, 'Nautilus pearl must carry procedural nacre flame DataTexture map');
  assert.equal(nacre.map.colorSpace, THREE.SRGBColorSpace, 'Albedo map must use SRGBColorSpace');

  assert.equal(bell.transparent, true, 'Jellyfish bell material must be translucent');
  assert.ok(bell.opacity < 0.95 && bell.opacity > 0.55, 'Jellyfish bell opacity must stay translucent yet readable');
  assert.ok(orca.clearcoat >= 0.9, 'Orca wet carbon material must have high clearcoat hydro-sheen');
  assert.ok(lib.base.insectEmeraldIridescent, 'Insect emerald iridescent chitin material must exist');
  assert.ok(lib.base.insectGossamerWing, 'Insect gossamer wing material must exist');

  assert.doesNotThrow(() => lib.dispose(), 'Material library disposal must cleanly release procedural textures');
});

test('All 5 distinctive Insect Cybertronians conserve 2,480 parts, use insect chitin/wing shaders, C² trajectories, and activate Stratosphere Sky for the 3 winged flyers', () => {
  assert.equal(INSECT_FIVE_IDS.length, 5);
  const arthropodCat = FORGE_CHARACTER_CATEGORIES.find((c) => c.id === 'arthropod_avian_marine');
  assert.ok(arthropodCat && arthropodCat.label.includes('(14)'), 'Insect/Avian category must display 14 characters');

  const traj = { ...DEFAULT_CLASSIC_TRAJECTORY_STATE };
  const usedInsectMats = new Set<string>();

  for (const id of INSECT_FIVE_IDS) {
    const isFlyer = id === 'i_dragonfly' || id === 'i_hornet' || id === 'i_butterfly';
    assert.equal(isAerialWingCharacter(id), isFlyer, `${id} aerial flyer classification mismatch`);
    assert.equal(isMarineAbyssalCharacter(id), false, `${id} must not activate marine underwater biome`);
    if (isFlyer) {
      assert.equal(getMechaLocomotionArchetype(id), 'aerial_wing_glide');
    }

    const parts = buildInsectFive2480Blueprints(id);
    assert.equal(parts.length, FORGE_TARGET_PART_COUNT, `${id} must conserve strictly 2,480 parts`);

    const counts: Record<SignatureGroupId, number> = {
      windshield_matrix: 0,
      grille_abdomen: 0,
      smokestack_shoulders: 0,
      six_wheels: 0,
      chassis_legs_wings: 0,
      commander_head_weapons: 0,
    };

    for (const p of parts) {
      counts[p.group]++;
      if (p.matKey === 'insectEmeraldIridescent' || p.matKey === 'insectGossamerWing') {
        usedInsectMats.add(p.matKey);
      }
      assert.notEqual(p.geoKind, 'wheelTire', `${id} must never contain wheels`);
      assert.notEqual(p.geoKind, 'wheelRim', `${id} must never contain wheel rims`);
      assert.ok(
        p.baseScale[0] >= 0.22 && p.baseScale[1] >= 0.22 && p.baseScale[2] >= 0.22,
        `${id} part ${p.name} baseScale must stay >= 0.22`
      );
      assert.ok(p.beastAnim, `${id} part ${p.name} must define beastAnim`);
    }
    assert.deepEqual(counts, EXACT_GROUP_QUOTAS, `${id} quotas must match 360/420/480/360/580/280`);

    const facePlan = buildForgeFaceDetailPlan(id, parts);
    assert.ok(facePlan.alt && facePlan.alt.pieces.length >= 2, `${id} must have sculpted alt face`);
    assert.ok(facePlan.robot && facePlan.robot.pieces.length >= 2, `${id} must have sculpted mecha face`);
    assert.equal(getCharacterSignatureGroups(id).length, 6, `${id} must have 6 X-Ray groups`);

    evaluateInsectFiveWholeRigTrajectoryInPlace(id, 0.0, traj);
    assert.equal(traj.active, false);
    assert.equal(traj.liftY, 0);

    evaluateInsectFiveWholeRigTrajectoryInPlace(id, 1.0, traj);
    assert.equal(traj.active, false);
    assert.equal(traj.liftY, 0);

    evaluateInsectFiveWholeRigTrajectoryInPlace(id, 0.5, traj);
    assert.equal(traj.active, true);
    assert.ok(traj.liftY > 0.6, `${id} must lift dynamically at mid-transform`);

    const r0 = formatInsectFiveTransformPhaseReadout(id, 0);
    const r5 = formatInsectFiveTransformPhaseReadout(id, 0.5);
    const r1 = formatInsectFiveTransformPhaseReadout(id, 1);
    assert.ok(r0 && r5 && r1 && r0 !== r5 && r5 !== r1 && r0 !== r1);

    const samplePart = parts[120];
    const scratch = {
      pos: [...samplePart.mechaPos] as [number, number, number],
      rot: [...samplePart.mechaRot] as [number, number, number],
    };
    applyInsectFivePartLiveDynamicsInPlace(id, samplePart, 0.5, 0.5, 0.5, 2.2, scratch);
    assert.ok(scratch.pos.every(Number.isFinite) && scratch.rot.every(Number.isFinite));
    applyInsectFivePartLiveDynamicsInPlace(id, samplePart, 1.0, 0.0, 1.0, 2.2, scratch);
    assert.ok(scratch.pos.every(Number.isFinite) && scratch.rot.every(Number.isFinite));
  }

  assert.equal(usedInsectMats.size, 2, 'Both procedural insect materials must be used across the 5 insects');
});

test('Flying characters are de-homogenized across 4 flight styles, 3 aerial sky biomes, and 3 distinct winged insect mecha silhouettes', () => {
  // 1. All 4 AerialFlightStyle profiles are represented across the 11 flyers
  const styles = new Set(AERIAL_WING_IDS.map((id) => getAerialFlightStyle(id)));
  assert.equal(styles.size, 4, 'All 4 distinct aerial flight styles must be represented');
  assert.equal(getAerialFlightStyle('superion'), 'supersonic_afterburner');
  assert.equal(getAerialFlightStyle('i_dragonfly'), 'hover_dart_insect');
  assert.equal(getAerialFlightStyle('b_bat'), 'nocturnal_predator_swoop');
  assert.equal(getAerialFlightStyle('i_butterfly'), 'celestial_ballet_soar');

  // 2. All 3 Atmospheric Aerial Sky Biomes are represented across the 11 flyers
  const themes = new Set(AERIAL_WING_IDS.map((id) => getAerialAtmosphereTheme(id)));
  assert.equal(themes.size, 3, 'All 3 distinct aerial sky themes must be represented');
  assert.equal(getAerialAtmosphereTheme('i_dragonfly'), 'supersonic_stratosphere');
  assert.equal(getAerialAtmosphereTheme('b_bat'), 'midnight_eclipse_canyon');
  assert.equal(getAerialAtmosphereTheme('b_owl'), 'midnight_eclipse_canyon');
  assert.equal(getAerialAtmosphereTheme('i_butterfly'), 'celestial_golden_clouds');
  assert.equal(getAerialAtmosphereTheme('skydragon'), 'celestial_golden_clouds');

  // 3. Whole-rig motion samples produce genuinely distinct cadence & hover/pitch curves per style
  const sJet = createMechaWholeRigMotionSample();
  const sInsect = createMechaWholeRigMotionSample();
  const sBat = createMechaWholeRigMotionSample();
  const sButterfly = createMechaWholeRigMotionSample();
  evaluateMechaWholeRigMotionInPlace('cyber_falcon', 1.4, 1.2, 0.8, 1.0, 0.4, 1.0, sJet);
  evaluateMechaWholeRigMotionInPlace('i_dragonfly', 1.4, 1.2, 0.8, 1.0, 0.4, 1.0, sInsect);
  evaluateMechaWholeRigMotionInPlace('b_bat', 1.4, 1.2, 0.8, 1.0, 0.4, 1.0, sBat);
  evaluateMechaWholeRigMotionInPlace('i_butterfly', 1.4, 1.2, 0.8, 1.0, 0.4, 1.0, sButterfly);
  assert.ok(sInsect.cadenceMult > 1.2 && sJet.cadenceMult < 0.9, 'Hover-dart insects must have snappier cadence than supersonic jets');
  assert.ok(Math.abs(sJet.pitchRad - sButterfly.pitchRad) > 0.12, 'Supersonic jet must pitch steeper forward than floating butterfly');

  // 4. Sculpted silhouettes of the 3 winged insect mechas are geometrically unmistakable
  const dfParts = buildInsectFive2480Blueprints('i_dragonfly');
  const hnParts = buildInsectFive2480Blueprints('i_hornet');
  const bfParts = buildInsectFive2480Blueprints('i_butterfly');

  // Dragonfly: colossal asymmetric right Needle-Lance reaching > +2.8m forward Z!
  const dfMaxLanceZ = Math.max(...dfParts.filter((p) => p.group === 'grille_abdomen').map((p) => p.mechaPos[2]));
  assert.ok(dfMaxLanceZ > 2.8, `Dragonfly Needle-Lance must project beyond +2.8m Z (got ${dfMaxLanceZ.toFixed(2)})`);

  // Hornet: arched striped wasp abdomen-tail extending behind back (z < -1.8m) in Mecha Mode!
  const hnMinTailZ = Math.min(...hnParts.filter((p) => p.name.startsWith('HornetTailAbdomen_')).map((p) => p.mechaPos[2]));
  assert.ok(hnMinTailZ < -1.8, `Hornet Mecha must retain its iconic arched wasp tail behind back (got ${hnMinTailZ.toFixed(2)})`);

  // Butterfly: billowing celestial petal battle-gown flaring wide (> 1.1m radial X) + asymmetric ballet legs!
  const bfMaxSkirtX = Math.max(...bfParts.filter((p) => p.group === 'six_wheels').map((p) => Math.abs(p.mechaPos[0])));
  assert.ok(bfMaxSkirtX > 1.1, `Butterfly Empress battle-gown must flare > 1.1m radially (got ${bfMaxSkirtX.toFixed(2)})`);
  const bfLeftLegs = bfParts.filter((p) => p.limbBinding === 'leg_l' || p.limbBinding === 'shin_l');
  const bfRightLegs = bfParts.filter((p) => p.limbBinding === 'leg_r' || p.limbBinding === 'shin_r');
  const meanLeftZ = bfLeftLegs.reduce((acc, p) => acc + p.mechaPos[2], 0) / bfLeftLegs.length;
  const meanRightZ = bfRightLegs.reduce((acc, p) => acc + p.mechaPos[2], 0) / bfRightLegs.length;
  assert.ok(meanLeftZ - meanRightZ > 0.35, 'Butterfly legs must hold an asymmetric floating ballet pose instead of parallel pipes');
});

test('Zero-NaN geometry safety across all insects and deep-sea characters, plus redesigned underwater mecha silhouettes', () => {
  // 1. Strict finite-number validation for every part of all 5 insects + all 10 deep-sea mechas
  const checkAllFinite = (label: string, parts: ReturnType<typeof buildDeepSeaFive2480Blueprints>) => {
    for (const p of parts) {
      const nums = [
        ...p.truckPos,
        ...p.truckRot,
        ...p.mechaPos,
        ...p.mechaRot,
        ...p.baseScale,
      ];
      for (const v of nums) {
        assert.ok(Number.isFinite(v), `${label} part ${p.name} contains non-finite value (${v})`);
      }
    }
  };

  for (const id of INSECT_FIVE_IDS) {
    checkAllFinite(id, buildInsectFive2480Blueprints(id));
  }
  for (const id of DEEP_SEA_FIVE_IDS) {
    checkAllFinite(id, buildDeepSeaFive2480Blueprints(id));
  }
  for (const id of ABYSSAL_PACK_FIVE_IDS) {
    checkAllFinite(id, buildAbyssalPackFive2480Blueprints(id));
  }

  // 2. Redesigned m_crab: 4-legged spider-crab siege walker + colossal crusher claws + no flat 0.64 radiator slabs
  const crabParts = buildDeepSeaFive2480Blueprints('m_crab');
  const crabLegParts = crabParts.filter(
    (p) => p.group === 'chassis_legs_wings' || p.group === 'six_wheels'
  );
  const crabMaxLegAbsX = Math.max(...crabLegParts.map((p) => Math.abs(p.mechaPos[0])));
  const crabMinLegZ = Math.min(...crabLegParts.map((p) => p.mechaPos[2]));
  const crabMaxLegZ = Math.max(...crabLegParts.map((p) => p.mechaPos[2]));
  assert.ok(
    crabMaxLegAbsX >= 1.45,
    `m_crab quad-legged spider-crab stance must splay wide (got maxAbsX=${crabMaxLegAbsX.toFixed(2)})`
  );
  assert.ok(
    crabMaxLegZ - crabMinLegZ >= 1.6,
    `m_crab front & rear spider legs must span >= 1.6m along Z (got ${(crabMaxLegZ - crabMinLegZ).toFixed(2)})`
  );
  const crabChestParts = crabParts.filter((p) => p.group === 'windshield_matrix');
  const crabMaxChestScaleX = Math.max(...crabChestParts.map((p) => p.baseScale[0]));
  assert.ok(
    crabMaxChestScaleX <= 0.60,
    `m_crab chest must use sculpted carapace plates instead of flat 0.64 radiator wall (got ${crabMaxChestScaleX.toFixed(2)})`
  );
  const crabMaxClawZ = Math.max(
    ...crabParts.filter((p) => p.group === 'smokestack_shoulders').map((p) => p.mechaPos[2])
  );
  assert.ok(
    crabMaxClawZ >= 1.8,
    `m_crab colossal crusher claws must project forward >= 1.8m Z (got ${crabMaxClawZ.toFixed(2)})`
  );

  // 3. Redesigned m_seahorse: legless S-coiled dragon-tail pedestal below pelvis
  const seahorseParts = buildDeepSeaFive2480Blueprints('m_seahorse');
  const seahorseTail = seahorseParts.filter(
    (p) => (p.group === 'chassis_legs_wings' || p.group === 'six_wheels') && p.mechaPos[1] < 2.6
  );
  const shTailSpanZ =
    Math.max(...seahorseTail.map((p) => p.mechaPos[2])) -
    Math.min(...seahorseTail.map((p) => p.mechaPos[2]));
  assert.ok(
    shTailSpanZ >= 1.4,
    `m_seahorse coiled dragon-tail pedestal must spiral >= 1.4m along Z (got ${shTailSpanZ.toFixed(2)})`
  );

  // 4. Redesigned m_mantaray: asymmetric buoyant hover legs
  const mantaParts = buildDeepSeaFive2480Blueprints('m_mantaray');
  const mantaLeft = mantaParts.filter((p) => p.limbBinding === 'leg_l' || p.limbBinding === 'shin_l');
  const mantaRight = mantaParts.filter((p) => p.limbBinding === 'leg_r' || p.limbBinding === 'shin_r');
  const mantaLeftMeanZ = mantaLeft.reduce((a, p) => a + p.mechaPos[2], 0) / mantaLeft.length;
  const mantaRightMeanZ = mantaRight.reduce((a, p) => a + p.mechaPos[2], 0) / mantaRight.length;
  assert.ok(
    Math.abs(mantaLeftMeanZ - mantaRightMeanZ) > 0.35,
    `m_mantaray hover legs must be distinctly asymmetric (deltaZ=${Math.abs(mantaLeftMeanZ - mantaRightMeanZ).toFixed(2)})`
  );

  // 5. Redesigned m_nautilus: 4-strut splayed armored hover-bastion pedestal + refined pearl-nacre cuirass
  const nautilusParts = buildAbyssalPackFive2480Blueprints('m_nautilus');
  const nautilusLower = nautilusParts.filter((p) => p.group === 'chassis_legs_wings');
  const nautMaxAbsX = Math.max(...nautilusLower.map((p) => Math.abs(p.mechaPos[0])));
  const nautSpanZ =
    Math.max(...nautilusLower.map((p) => p.mechaPos[2])) -
    Math.min(...nautilusLower.map((p) => p.mechaPos[2]));
  assert.ok(
    nautMaxAbsX >= 1.4,
    `m_nautilus 4-strut bastion pedestal must splay wide (got maxAbsX=${nautMaxAbsX.toFixed(2)})`
  );
  assert.ok(
    nautSpanZ >= 1.6,
    `m_nautilus bastion struts must span >= 1.6m along Z (got ${nautSpanZ.toFixed(2)})`
  );
  const nautMaxChestScaleX = Math.max(
    ...nautilusParts.filter((p) => p.group === 'windshield_matrix').map((p) => p.baseScale[0])
  );
  assert.ok(
    nautMaxChestScaleX <= 0.58,
    `m_nautilus cuirass plates must stay sculpted <= 0.58 (got ${nautMaxChestScaleX.toFixed(2)})`
  );

  // 6. Redesigned m_orca: asymmetric breaching hydro-skimmer surfer stance + sleek V-tapered cuirass
  const orcaParts = buildAbyssalPackFive2480Blueprints('m_orca');
  const orcaLeft = orcaParts.filter((p) => p.limbBinding === 'leg_l' || p.limbBinding === 'shin_l');
  const orcaRight = orcaParts.filter((p) => p.limbBinding === 'leg_r' || p.limbBinding === 'shin_r');
  const orcaLeftMeanZ = orcaLeft.reduce((a, p) => a + p.mechaPos[2], 0) / orcaLeft.length;
  const orcaRightMeanZ = orcaRight.reduce((a, p) => a + p.mechaPos[2], 0) / orcaRight.length;
  assert.ok(
    Math.abs(orcaRightMeanZ - orcaLeftMeanZ) >= 0.75,
    `m_orca breaching hydro-skimmer stance must be strongly asymmetric (deltaZ=${Math.abs(orcaRightMeanZ - orcaLeftMeanZ).toFixed(2)})`
  );
  const orcaMaxChestScaleX = Math.max(
    ...orcaParts.filter((p) => p.group === 'windshield_matrix').map((p) => p.baseScale[0])
  );
  assert.ok(
    orcaMaxChestScaleX <= 0.58,
    `m_orca tuxedo cuirass must stay sculpted <= 0.58 (got ${orcaMaxChestScaleX.toFixed(2)})`
  );

  // 7. Redesigned m_squid: legless 8-tendril radial Kraken wraith skirt + needle-tapered bodice
  const squidParts = buildAbyssalPackFive2480Blueprints('m_squid');
  const squidLower = squidParts.filter((p) => p.group === 'chassis_legs_wings');
  const squidMaxAbsX = Math.max(...squidLower.map((p) => Math.abs(p.mechaPos[0])));
  const squidSpanZ =
    Math.max(...squidLower.map((p) => p.mechaPos[2])) -
    Math.min(...squidLower.map((p) => p.mechaPos[2]));
  assert.ok(
    squidMaxAbsX >= 1.35,
    `m_squid 8-tendril Kraken skirt must radiate wide (got maxAbsX=${squidMaxAbsX.toFixed(2)})`
  );
  assert.ok(
    squidSpanZ >= 1.6,
    `m_squid 8-tendril Kraken skirt must span >= 1.6m along Z (got ${squidSpanZ.toFixed(2)})`
  );
  const squidMaxChestScaleX = Math.max(
    ...squidParts.filter((p) => p.group === 'windshield_matrix').map((p) => p.baseScale[0])
  );
  assert.ok(
    squidMaxChestScaleX <= 0.58,
    `m_squid bodice plates must stay sculpted <= 0.58 (got ${squidMaxChestScaleX.toFixed(2)})`
  );
});


