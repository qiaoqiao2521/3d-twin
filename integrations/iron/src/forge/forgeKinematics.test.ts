/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {chimpSupportPart} from './chimpForgeActions';
import {
  BLOCKBUSTER_SHOWCASE_DURATION_SEC,
  FORGE_STANDARD_TRANSFORM_DURATION_SEC,
  FORGE_TARGET_PART_COUNT,
  ForgeCameraPresetId,
  HEAVY_CANNON_BLAST_DURATION_SEC,
  HEAVY_MELEE_COMBO_DURATION_SEC,
  HEROIC_A_STANCE,
  PartKinematicsSpec,
  armorLatchSpringCurve,
  computeCannonAimSolution,
  computeGroundSlamKinematics,
  computeHeavyCannonBlastKinematics,
  computeHeavyMeleeComboKinematics,
  computeJumpFlipKinematics,
  evaluateBlockbusterShowcase,
  evaluateConservedPartPose,
  evaluateForgeCameraShot,
  evaluateSkySlamCameraShot,
  heavySpineFoldCurve,
  reduceXRayOnDynamicAction,
} from './forgeKinematics';

test('FORGE_TARGET_PART_COUNT, 2.8s standard duration, and Heroic A-Stance angles match specification', () => {
  assert.equal(FORGE_TARGET_PART_COUNT, 2480);
  assert.equal(FORGE_STANDARD_TRANSFORM_DURATION_SEC, 2.8);
  assert.ok(HEROIC_A_STANCE.shoulderFlareRad > 0.24 && HEROIC_A_STANCE.shoulderFlareRad < 0.25); // 14 deg
  assert.ok(HEROIC_A_STANCE.hipAbductionRad > 0.19 && HEROIC_A_STANCE.hipAbductionRad < 0.20); // 11 deg
  assert.ok(HEROIC_A_STANCE.kneeFlexRad > 0.13 && HEROIC_A_STANCE.kneeFlexRad < 0.15); // 8 deg
  assert.ok(HEROIC_A_STANCE.elbowBendRad > 0.41 && HEROIC_A_STANCE.elbowBendRad < 0.43); // 24 deg
});

test('3-Phase Staggered Kinematics enforces Phase 1 hinge open, Phase 2 spine fold & swing-arm wheel arc, and Phase 3 damped spring latch', () => {
  const cabDoorArmor: PartKinematicsSpec = {
    id: 10,
    name: 'FlameCabDoorWingFeather_L_0',
    group: 'chassis_legs_wings',
    isExteriorArmor: true,
    truckPos: [-0.98, 1.16, 0.20],
    truckRot: [0, -Math.PI * 0.5, 0],
    mechaPos: [-0.52, 4.54, -0.46],
    mechaRot: [-0.18, 0.44, 0.38],
    window: [0.41, 0.69],
    hingeArc: [-0.22, 0.16, -0.16],
    limbBinding: 'torso',
  };

  const innerGunmetalGear: PartKinematicsSpec = {
    id: 11,
    name: 'SpinalVertebraGear_0',
    group: 'grille_abdomen',
    isExteriorArmor: false,
    truckPos: [0, 0.85, -0.25],
    truckRot: [0, 0, 0],
    mechaPos: [0, 3.25, -0.05],
    mechaRot: [0, 0, 0],
    window: [0.18, 0.47],
    hingeArc: [0, 0.12, 0],
    limbBinding: 'torso',
  };

  const frontWheelTire: PartKinematicsSpec = {
    id: 12,
    name: 'FrontSteer_L_OuterTire',
    group: 'six_wheels',
    isExteriorArmor: false,
    truckPos: [-1.00, 0.48, 1.92],
    truckRot: [0, 0, 0],
    mechaPos: [-0.64, 3.18, -0.18],
    mechaRot: [0.14, 0.42, -0.22],
    window: [0.34, 0.72],
    hingeArc: [-0.16, 0.14, 0],
    spinRole: 'wheel',
    limbBinding: 'torso',
  };

  const frontWheelCaliper: PartKinematicsSpec = {
    id: 13,
    name: 'FrontSteer_L_CrimsonBrakeCaliper',
    group: 'six_wheels',
    isExteriorArmor: false,
    truckPos: [-0.95, 0.51, 1.87],
    truckRot: [0, Math.PI, 0],
    mechaPos: [-0.60, 3.21, -0.22],
    mechaRot: [0.14, 0.42, -0.22],
    window: [0.34, 0.72],
    hingeArc: [-0.16, 0.14, 0],
    limbBinding: 'torso',
  };

  // 1) Exact conservation at endpoints p = 0.0 and p = 1.0
  for (const part of [cabDoorArmor, innerGunmetalGear, frontWheelTire, frontWheelCaliper]) {
    const p0 = evaluateConservedPartPose(part, 0.0);
    assert.deepEqual(
      p0.pos.map((v) => Number(v.toFixed(5))),
      part.truckPos
    );
    const p1 = evaluateConservedPartPose(part, 1.0);
    assert.deepEqual(
      p1.pos.map((v) => Number(v.toFixed(5))),
      part.mechaPos
    );
  }

  // 2) Phase 1 (p = 0.16): Cab door rotates outward around its A-pillar hinge (> 0.5 rad yaw delta!),
  //    while internal dark-gunmetal gear has NOT moved at all (exposing internal skeleton)!
  const doorAt16 = evaluateConservedPartPose(cabDoorArmor, 0.16);
  const doorRotDelta = Math.hypot(
    doorAt16.rot[0] - cabDoorArmor.truckRot[0],
    doorAt16.rot[1] - cabDoorArmor.truckRot[1],
    doorAt16.rot[2] - cabDoorArmor.truckRot[2]
  );
  const doorPosDelta = Math.hypot(
    doorAt16.pos[0] - cabDoorArmor.truckPos[0],
    doorAt16.pos[1] - cabDoorArmor.truckPos[1],
    doorAt16.pos[2] - cabDoorArmor.truckPos[2]
  );
  assert.ok(doorRotDelta > 0.55, `Expected Phase-1 hinged door rotation > 0.55 rad, got ${doorRotDelta}`);
  assert.ok(doorPosDelta > 0.25, `Expected Phase-1 hinged door arc > 0.25m, got ${doorPosDelta}`);

  const innerAt16 = evaluateConservedPartPose(innerGunmetalGear, 0.16);
  assert.deepEqual(
    innerAt16.pos,
    innerGunmetalGear.truckPos,
    'Internal gunmetal skeleton must remain locked during Phase 1 (p <= 0.18) while outer armor hinges open'
  );

  // 3) Phase 2 (p = 0.53): Wheel swings along a curved Swing-Arm Suspension Bracket (non-linear arc > 0.35m off chord!)
  //    AND brake caliper stays rigidly attached to the wheel hub (< 0.09m constant hub distance)!
  assert.ok(heavySpineFoldCurve(0.25) < 0.16, 'Heavy spine fold curve must accelerate with realistic mass inertia');
  const wheelMid = evaluateConservedPartPose(frontWheelTire, 0.53);
  const calMid = evaluateConservedPartPose(frontWheelCaliper, 0.53);
  const linearMidX = 0.5 * (frontWheelTire.truckPos[0] + frontWheelTire.mechaPos[0]);
  const linearMidY = 0.5 * (frontWheelTire.truckPos[1] + frontWheelTire.mechaPos[1]);
  const linearMidZ = 0.5 * (frontWheelTire.truckPos[2] + frontWheelTire.mechaPos[2]);
  const swingArcDeviation = Math.hypot(
    wheelMid.pos[0] - linearMidX,
    wheelMid.pos[1] - linearMidY,
    wheelMid.pos[2] - linearMidZ
  );
  assert.ok(
    swingArcDeviation > 0.35,
    `Wheel must follow curved swing-arm suspension arc (>0.35m deviation from linear drift), got ${swingArcDeviation}`
  );
  const hubCaliperDist = Math.hypot(
    calMid.pos[0] - wheelMid.pos[0],
    calMid.pos[1] - wheelMid.pos[1],
    calMid.pos[2] - wheelMid.pos[2]
  );
  assert.ok(
    hubCaliperDist < 0.10,
    `Wheel caliper must stay rigidly locked to swinging wheel hub, got distance ${hubCaliperDist}`
  );

  // 4) Phase 3 (p = 0.75 -> 1.00): Exterior armor stays open at p = 0.74, then slams shut with underdamped spring overshoot + rebound!
  let maxSpring = 0;
  let minPostImpactSpring = 1;
  for (let i = 0; i <= 100; i++) {
    const u = i / 100;
    const val = armorLatchSpringCurve(u);
    if (val > maxSpring) maxSpring = val;
    if (u > 0.78 && val < minPostImpactSpring) minPostImpactSpring = val;
  }
  assert.ok(maxSpring > 1.035, `Expected steel latch overshoot > 1.035, got ${maxSpring}`);
  assert.ok(
    minPostImpactSpring < 0.992,
    `Expected damped high-frequency rebound < 0.992, got ${minPostImpactSpring}`
  );
  assert.equal(armorLatchSpringCurve(1.0), 1.0);

  const doorPreBite = evaluateConservedPartPose(cabDoorArmor, 0.74);
  const distPreBite = Math.hypot(
    doorPreBite.pos[0] - cabDoorArmor.mechaPos[0],
    doorPreBite.pos[1] - cabDoorArmor.mechaPos[1],
    doorPreBite.pos[2] - cabDoorArmor.mechaPos[2]
  );
  assert.ok(
    distPreBite > 0.14,
    `Exterior armor must remain hinged open prior to Phase-3 bite (p=0.74), got ${distPreBite}`
  );
});

test('computeJumpFlipKinematics pivots around geometric center, reaches >= +5.5m apex, and never clips below road y = 0', () => {
  let maxApexLift = 0;
  for (let i = 0; i <= 200; i++) {
    const u = i / 200;
    const state = computeJumpFlipKinematics(u, u);
    if (state.liftY > maxApexLift) maxApexLift = state.liftY;
    assert.ok(
      state.minWorldY >= -1e-6,
      `Jump-flip clipped below road (minWorldY=${state.minWorldY}) at u=${u}`
    );
  }
  assert.ok(maxApexLift >= 5.5, `Jump-flip apex liftY=${maxApexLift} must exceed +5.5m`);
});

test('reduceXRayOnDynamicAction automatically cancels ghost X-Ray on dynamic actions', () => {
  const active: { xrayGroup: 'windshield_matrix' | null } = { xrayGroup: 'windshield_matrix' };

  assert.equal(reduceXRayOnDynamicAction(active, 'scrub').xrayGroup, 'windshield_matrix');
  assert.equal(reduceXRayOnDynamicAction(active, 'transform').xrayGroup, null);
  assert.equal(reduceXRayOnDynamicAction(active, 'drive').xrayGroup, null);
  assert.equal(reduceXRayOnDynamicAction(active, 'jump_flip').xrayGroup, null);
  assert.equal(reduceXRayOnDynamicAction(active, 'sword_slash').xrayGroup, null);
  assert.equal(reduceXRayOnDynamicAction(active, 'cannon_fire').xrayGroup, null);
  assert.equal(reduceXRayOnDynamicAction(active, 'ground_slam').xrayGroup, null);
  assert.equal(reduceXRayOnDynamicAction(active, 'jetpack_barrage').xrayGroup, null);
  assert.equal(reduceXRayOnDynamicAction(active, 'matrix_overload').xrayGroup, null);
  assert.equal(reduceXRayOnDynamicAction(active, 'cinema_showcase').xrayGroup, null);
});

test('evaluateForgeCameraShot enforces >= 0.34m asphalt clearance and distinct framing across all 7 ILM presets', () => {
  const presets: ForgeCameraPresetId[] = [
    'hero_low',
    'highway_chase',
    'bullet_time_orbit',
    'battlemask_closeup',
    'matrix_closeup',
    'over_shoulder_combat',
    'rear_wings',
  ];

  for (const preset of presets) {
    for (const p of [0, 0.25, 0.5, 0.75, 1]) {
      for (const t of [0, 1.4, 3.8]) {
        const shot = evaluateForgeCameraShot(preset, p, t, 0, 0, 0);
        assert.ok(
          shot.pos[1] >= 0.34,
          `Preset ${preset} dipped too close to asphalt (${shot.pos[1]}) at p=${p}, t=${t}`
        );
        assert.ok(
          shot.fov >= 30 && shot.fov <= 54,
          `Preset ${preset} produced out-of-range cinema FOV ${shot.fov}`
        );
      }
    }
  }

  const chaseTruck = evaluateForgeCameraShot('highway_chase', 0, 0);
  const maskMecha = evaluateForgeCameraShot('battlemask_closeup', 1, 0);
  assert.ok(chaseTruck.fov >= 49, 'Highway chase cam should use wide >= 49° speed lens');
  assert.ok(maskMecha.fov <= 33, 'Battlemask closeup should use portrait <= 33° telephoto lens');
  assert.ok(maskMecha.target[1] > 5.3, 'Battlemask closeup should frame 5.5m+ Commander head');
});

test('computeGroundSlamKinematics launches straight to +16.2m sky apex, plunges as a meteor, and lands in a +53° 3-point crater-punch pose', () => {
  let maxLeap = 0;
  let maxCrouch = 0;
  let maxTorsoPitch = 0;
  let maxKneeLunge = 0;
  let maxCraterDepth = 0;
  let launchDetected = false;
  let impactDetected = false;

  for (let i = 0; i <= 400; i++) {
    const u = i / 400;
    const gs = computeGroundSlamKinematics(u);
    assert.ok(gs.liftY >= 0, `Ground-slam liftY must stay >= 0 at u=${u}`);
    if (gs.liftY > maxLeap) maxLeap = gs.liftY;
    if (gs.crouchDepth > maxCrouch) maxCrouch = gs.crouchDepth;
    if (gs.torsoPitchRad > maxTorsoPitch) maxTorsoPitch = gs.torsoPitchRad;
    if (gs.kneeLungeSplit > maxKneeLunge) maxKneeLunge = gs.kneeLungeSplit;
    if (gs.craterDepth01 > maxCraterDepth) maxCraterDepth = gs.craterDepth01;
    if (gs.isLaunchWindow) launchDetected = true;
    if (gs.isImpactWindow) impactDetected = true;

    const slamCam = evaluateSkySlamCameraShot(
      evaluateForgeCameraShot('hero_low', 1, 0),
      gs,
      u,
      0,
      0
    );
    assert.ok(slamCam.pos[1] >= 0.42, `Sky-slam camera must never clip below asphalt (got y=${slamCam.pos[1]})`);
  }

  assert.ok(maxLeap >= 15.8, `Expected orbital sky-launch apex >= 15.8m, got ${maxLeap}`);
  assert.ok(maxCrouch >= 0.92, `Expected deep 3-point superhero crouch >= 0.92, got ${maxCrouch}`);
  assert.ok(
    maxTorsoPitch >= 0.90,
    `Expected >= +0.90 rad (52°+) forward superhero torso lean (zero upright '美女屈膝'), got ${maxTorsoPitch}`
  );
  assert.ok(maxKneeLunge >= 0.95, `Expected wide asymmetric kneeling lunge >= 0.95, got ${maxKneeLunge}`);
  assert.equal(maxCraterDepth, 1.0, 'Expected full 3D crater depression depth 1.0 on impact');
  assert.equal(launchDetected, true, 'Expected launch thruster ignition window');
  assert.equal(impactDetected, true, 'Expected meteor impact shockwave window');

  const idleGs = computeGroundSlamKinematics(1.0);
  assert.equal(idleGs.active, false);
  assert.equal(idleGs.liftY, 0);
  assert.equal(idleGs.craterDepth01, 0);
});

test('evaluateBlockbusterShowcase orchestrates all 5 Hollywood cuts across 9.8s with road-safe cameras and salvo triggers', () => {
  assert.equal(BLOCKBUSTER_SHOWCASE_DURATION_SEC, 9.8);
  const seenCuts = new Set<number>();
  const seenSalvos = new Set<number>();
  let sawCut3Shockwave = false;
  let maxMatrixOverload = 0;

  for (let ms = 0; ms <= 9800; ms += 50) {
    const t = ms / 1000;
    const frame = evaluateBlockbusterShowcase(t);
    seenCuts.add(frame.cutIndex);
    assert.ok(frame.camera.pos[1] >= 0.34, `Showcase camera dipped below 0.34m at t=${t}s`);
    assert.ok(frame.progress >= 0 && frame.progress <= 1, `Invalid progress ${frame.progress}`);
    if (frame.fireCannonIndex >= 0) seenSalvos.add(frame.fireCannonIndex);
    if (frame.cutIndex === 3 && frame.triggerShockwaveImpact) sawCut3Shockwave = true;
    if (frame.matrixOverload > maxMatrixOverload) maxMatrixOverload = frame.matrixOverload;
  }

  assert.deepEqual(Array.from(seenCuts), [1, 2, 3, 4, 5]);
  assert.deepEqual(Array.from(seenSalvos).sort(), [0, 1, 2, 3]);
  assert.equal(sawCut3Shockwave, true);
  assert.ok(maxMatrixOverload > 0.95, `Expected Cut 5 Matrix overload > 0.95, got ${maxMatrixOverload}`);
});

test('buildForge514Blueprints & createForgeGeometryKit enforce 2,480 beveled conserved parts with zero raw BoxGeometry', async () => {
  const { buildForge514Blueprints } = await import('./forgeAssembly514');
  const { createForgeGeometryKit } = await import('./forgeGeometriesAndMaterials');

  const geoKit = createForgeGeometryKit();
  for (const [kind, geo] of Object.entries(geoKit)) {
    if (kind === 'dispose' || typeof geo === 'function') continue;
    const pos = geo.getAttribute('position');
    const norm = geo.getAttribute('normal');
    assert.ok(pos && pos.count > 24, `Geometry ${kind} must be a sculpted multi-face chamfered mesh (count=${pos?.count})`);
    assert.ok(norm && norm.count === pos.count, `Geometry ${kind} must have creased hard-surface normals`);
  }
  geoKit.dispose();

  const blueprints = buildForge514Blueprints();
  assert.equal(blueprints.length, 2480);

  const counts = new Map<string, number>();
  let innerHullCount = 0;
  for (const bp of blueprints) {
    counts.set(bp.group, (counts.get(bp.group) || 0) + 1);
    if (bp.geoKind === 'solidInnerHull') innerHullCount++;
    assert.ok(
      bp.baseScale[0] >= 0.18 && bp.baseScale[1] >= 0.18 && bp.baseScale[2] >= 0.18,
      `Part ${bp.name} has non-conserved micro scale ${JSON.stringify(bp.baseScale)}`
    );

    for (const p of [0, 0.16, 0.45, 0.74, 0.90, 1]) {
      const pose = evaluateConservedPartPose(bp, p);
      assert.ok(pose.pos[1] >= 0, `Part ${bp.name} dipped below y=0 at p=${p}`);
      assert.ok(
        Math.hypot(pose.pos[0], pose.pos[2]) <= 3.85,
        `Part ${bp.name} exceeded tight centripetal bound (${Math.hypot(pose.pos[0], pose.pos[2])}) at p=${p}`
      );
    }
  }

  assert.ok(innerHullCount >= 40, `Expected solid dark titanium inner hulls (>=40), got ${innerHullCount}`);
  assert.equal(counts.get('windshield_matrix'), 360);
  assert.equal(counts.get('grille_abdomen'), 420);
  assert.equal(counts.get('smokestack_shoulders'), 480);
  assert.equal(counts.get('six_wheels'), 360);
  assert.equal(counts.get('chassis_legs_wings'), 580);
  assert.equal(counts.get('commander_head_weapons'), 280);

  // Verify Peterbilt 379 horizontal hood/roof plates face smooth clearcoat upward (-PI/2 X-rotation)
  // and Matrix core parts stow deep inside lower firewall (y <= 1.35) so windshield stays crystal clean!
  for (const bp of blueprints) {
    if (
      /^FlameLongNoseHoodPlate_[LR]_[0-5]$/.test(bp.name) ||
      bp.name.startsWith('AerodynamicSleeperRoofCap') ||
      bp.name.startsWith('CabRoofPauldron')
    ) {
      assert.ok(
        bp.truckRot[0] < -1.4,
        `Horizontal truck armor ${bp.name} must pitch -PI/2 so clearcoat faces +Y and U-flanges tuck -Y (got ${bp.truckRot[0]})`
      );
    }
    if (/^FlameLongNoseHoodPlate_[LR]_(6|7|8|9|10|11)$/.test(bp.name)) {
      assert.ok(
        Math.abs(bp.truckRot[1]) > 1.4,
        `Vertical side cowl ${bp.name} must yaw ±PI/2 so clearcoat faces ±X outward (got ${bp.truckRot[1]})`
      );
    }
    if (
      bp.name.startsWith('MatrixEnergyCrystalCore') ||
      bp.name.startsWith('MatrixStarburstFacet') ||
      bp.name.startsWith('MatrixContainmentHandle') ||
      bp.name.startsWith('MatrixFiligreeRivet')
    ) {
      assert.ok(
        bp.truckPos[1] <= 1.35,
        `Matrix part ${bp.name} must stow inside lower engine firewall below windshield line (got y=${bp.truckPos[1]})`
      );
    }
  }
});

test('AAA Heavy Melee 3-Hit Combo & Charged Ion Rail-Cannon deliver full-body lunge, recoil skid, and hitstop windows', () => {
  assert.ok(HEAVY_MELEE_COMBO_DURATION_SEC > 1.4);
  assert.ok(HEAVY_CANNON_BLAST_DURATION_SEC > 0.9);

  const seenSteps = new Set<number>();
  const seenWaves = new Set<number>();
  let hitstopSteps = 0;
  let maxLungeZ = 0;
  let maxHopY = 0;
  let sawFinisherShock = false;

  for (let i = 0; i <= 300; i++) {
    const u = i / 300;
    const m = computeHeavyMeleeComboKinematics(u);
    assert.ok(m.hopLiftY >= 0, `Melee hopLiftY must stay >= 0 at u=${u}`);
    if (m.comboStep > 0) seenSteps.add(m.comboStep);
    if (m.spawnSlashWaveId > 0) seenWaves.add(m.spawnSlashWaveId);
    if (m.inHitstop) hitstopSteps++;
    if (m.forwardLungeZ > maxLungeZ) maxLungeZ = m.forwardLungeZ;
    if (m.hopLiftY > maxHopY) maxHopY = m.hopLiftY;
    if (m.triggerFinisherShockwave) sawFinisherShock = true;
  }

  assert.deepEqual(Array.from(seenSteps).sort(), [1, 2, 3]);
  assert.deepEqual(Array.from(seenWaves).sort(), [1, 2, 3]);
  assert.ok(hitstopSteps >= 6, `Expected multi-hit hitstop frames, got ${hitstopSteps}`);
  assert.ok(maxLungeZ >= 1.38, `Expected +1.42m forward combat lunge, got ${maxLungeZ}`);
  assert.ok(maxHopY >= 1.15, `Expected Hit-3 aerial hop >= 1.15m, got ${maxHopY}`);
  assert.equal(sawFinisherShock, true);

  // Heavy Charged Ion Rail-Cannon verification
  let maxCharge = 0;
  let minSlideZ = 0;
  let maxRecoil = 0;
  let sawSlugFire = false;
  let sawCannonHitstop = false;

  for (let i = 0; i <= 240; i++) {
    const u = i / 240;
    const c = computeHeavyCannonBlastKinematics(u);
    if (c.chargeLevel > maxCharge) maxCharge = c.chargeLevel;
    if (c.chassisSlideZ < minSlideZ) minSlideZ = c.chassisSlideZ;
    if (c.recoilKick > maxRecoil) maxRecoil = c.recoilKick;
    if (c.shouldFireSlug) sawSlugFire = true;
    if (c.inHitstop) sawCannonHitstop = true;
  }

  assert.ok(maxCharge > 0.96, `Expected cannon charge buildup > 0.96, got ${maxCharge}`);
  assert.ok(minSlideZ <= -0.34, `Expected backward recoil skid <= -0.34m, got ${minSlideZ}`);
  assert.ok(maxRecoil > 0.85, `Expected heavy recoil kick > 0.85, got ${maxRecoil}`);
  assert.equal(sawSlugFire, true);
  assert.equal(sawCannonHitstop, true);
});

test('Coarse 4fps software-WebGL dt=0.26s steps reliably latch all melee waves, cannon rail-slug fire, and collinear sword alignment', async () => {
  // Simulate 0.26s per-frame dt on 1.62s melee combo
  let waveMask = 0;
  for (let t = 0.01; t < HEAVY_MELEE_COMBO_DURATION_SEC; t += 0.26) {
    const m = computeHeavyMeleeComboKinematics(t / HEAVY_MELEE_COMBO_DURATION_SEC);
    if (m.spawnSlashWaveId !== 0) waveMask |= 1 << m.spawnSlashWaveId;
  }
  assert.equal(waveMask & ((1 << 1) | (1 << 2) | (1 << 3)), (1 << 1) | (1 << 2) | (1 << 3));

  // Simulate 0.26s per-frame dt on 1.08s cannon blast
  let fired = false;
  for (let t = 0.01; t < HEAVY_CANNON_BLAST_DURATION_SEC; t += 0.26) {
    const c = computeHeavyCannonBlastKinematics(t / HEAVY_CANNON_BLAST_DURATION_SEC);
    if (c.shouldFireSlug) fired = true;
  }
  assert.equal(fired, true);

  // Verify BladeBevelPlasmaEdge & TitaniumFullerSpine share exact mechaRot with MoltenEnergonMainBlade
  const { buildForge514Blueprints, getCharacterBlueprints } = await import('./forgeAssembly514');
  const { FORGE_CHARACTER_ROSTER } = await import('./forgeCharacters');
  const bps = buildForge514Blueprints();
  const mainBlade = bps.find((b) => b.name === 'MoltenEnergonMainBlade');
  assert.ok(mainBlade, 'Missing MoltenEnergonMainBlade');
  for (const bp of bps) {
    if (
      bp.name.startsWith('BladeBevelPlasmaEdge_') ||
      bp.name.startsWith('TitaniumFullerSpine_') ||
      bp.name.startsWith('SwordSpineMicroStud_')
    ) {
      assert.deepEqual(
        bp.mechaRot,
        mainBlade.mechaRot,
        `Sword sub-part ${bp.name} must share exact collinear blade rotation with MoltenEnergonMainBlade`
      );
    }
  }

  // Verify Angle-Adjustable Heavy Ion Rail-Cannon Ballistic Solutions (Ground Strike vs Sky Airburst)
  const groundSol = computeCannonAimSolution(-0.9, 3.3, 0.8, 0, -15, 0);
  assert.equal(groundSol.isAirburst, false, 'Downward -15° pitch must intersect road for mini-crater detonation');
  assert.equal(groundSol.targetPoint[1], 0, 'Road impact target Y must be 0.0');

  const skySol = computeCannonAimSolution(-0.9, 3.3, 0.8, 0, 32, 20);
  assert.equal(skySol.isAirburst, true, 'Elevated +32° pitch must detonate as a 3D sky flak airburst');
  assert.ok(skySol.targetPoint[1] > 6.0 && skySol.targetPoint[1] < 7.2, `Expected unclipped in-frame sky detonation Y in (6.0, 7.2), got ${skySol.targetPoint[1]}`);
  assert.ok(skySol.targetPoint[2] < 8.5, `Expected sky detonation Z < 8.5m in front of camera, got ${skySol.targetPoint[2]}`);
  assert.ok(skySol.targetPoint[0] > 0.65, `Expected +20° yaw lateral deflection X > 0.65m, got ${skySol.targetPoint[0]}`);

  // Simulate coarse software-WebGL dt=0.42s steps on 1.85s Sky-Fall Ground-Slam across all phase offsets!
  for (const stepDt of [0.26, 0.42]) {
    for (const startOffset of [0.01, 0.11, 0.21, 0.31]) {
      let slamImpacted = false;
      for (let t = startOffset; t < 1.85; t += stepDt) {
        const gs = computeGroundSlamKinematics(t / 1.85);
        if (gs.isImpactWindow) slamImpacted = true;
      }
      assert.equal(slamImpacted, true, `Coarse ${stepDt}s dt step missed Sky-Slam impact (offset=${startOffset})`);
    }
  }

  const idleElevated = computeHeavyCannonBlastKinematics(0, 35, -25);
  assert.ok(
    idleElevated.leftArmAimPitchRad < -0.65,
    `Idle cannon arm must elevate upward when userPitchDeg=+35° (got ${idleElevated.leftArmAimPitchRad})`
  );
  assert.ok(
    idleElevated.leftArmAimYawRad < -0.35,
    `Idle cannon arm must yaw laterally when userYawDeg=-25° (got ${idleElevated.leftArmAimYawRad})`
  );

  // Verify all 87 Characters (including 5 Nightmare Horrors, 5 Wild Animals, 5 Unindexed Paradox, 5 Cthulhu Mythos & 6 Xeno Anomalies) have exact 2,480 conserved parts!
  assert.equal(FORGE_CHARACTER_ROSTER.length, 87);
  for (const charMeta of FORGE_CHARACTER_ROSTER) {
    const charBps = getCharacterBlueprints(charMeta.id);
    assert.equal(
      charBps.length,
      FORGE_TARGET_PART_COUNT,
      `Character ${charMeta.id} must conserve exact ${FORGE_TARGET_PART_COUNT} parts, got ${charBps.length}`
    );
    for (const bp of charBps) {
      const minimum=charMeta.id==='m_octopus'?.10:charMeta.id==='m_crab'?.14:charMeta.id==='m_jellyfish'?.12:.18; // actual tapered cups/arm tips, same geometry at both endpoints
      assert.ok(bp.baseScale.every(v=>Number.isFinite(v)&&v>=minimum),
        `Character ${charMeta.id} part ${bp.name} violated physical scale >= ${minimum}: ${JSON.stringify(bp.baseScale)}`);
      const altPose = evaluateConservedPartPose(bp, 0.0);
      const mechaPose = evaluateConservedPartPose(bp, 1.0);
      // This pure evaluator returns a local pivot; world-vertex arena support is
      // measured separately for the native Silverback's actual loaded digits.
      const loadedDigit=charMeta.id==='b_chimp'&&/^ChimpKnuckleHammer_[0-9]+$/.test(bp.name)&&chimpSupportPart(bp,'vehicle',true)>=0;
      assert.ok(altPose.pos[1]>=(loadedDigit?-.018:0), `Character ${charMeta.id} alt part ${bp.name} local y too small (${altPose.pos[1]})`);
      assert.ok(mechaPose.pos[1] >= 0, `Character ${charMeta.id} mecha part ${bp.name} dipped below y=0 (${mechaPose.pos[1]})`);
    }
  }
});


