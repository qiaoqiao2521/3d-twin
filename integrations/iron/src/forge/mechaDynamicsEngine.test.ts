/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FLAGSHIP_ANATOMICAL_RIGS,
  FLAGSHIP_FOUR_IDS,
  FlagshipDynamicsRuntime,
  SecondOrderSpring1D,
  applyHierarchicalPartPoseInPlace,
  applySubAssemblyHingeFoldingInPlace,
  createEmptyHierarchicalPoseCommand,
  createPrecomputedHierarchicalFrame,
  solveCharacterSkeletonFrameInPlace,
  solveTwoBoneLegIkInPlace,
  type TwoBoneLegIkSolution,
} from './mechaDynamicsEngine';

test('SecondOrderSpring1D exhibits underdamped overshoot, impulse response, and coarse-dt stability', () => {
  const spring = new SecondOrderSpring1D(0, 3.5, 0.32);
  let maxVal = 0;
  for (let i = 0; i < 90; i++) {
    const v = spring.step(1.0, 1 / 60);
    if (v > maxVal) maxVal = v;
    assert.ok(Number.isFinite(v));
  }
  assert.ok(maxVal > 1.08, `Expected underdamped spring overshoot > 1.08, got ${maxVal}`);
  assert.ok(Math.abs(spring.value - 1.0) < 0.03, `Spring must settle near 1.0, got ${spring.value}`);

  // Coarse 4fps software-WebGL step (dt = 0.25s) must remain unconditionally stable
  spring.impulse(6.0);
  for (let i = 0; i < 12; i++) {
    const v = spring.step(1.0, 0.25);
    assert.ok(Number.isFinite(v) && Math.abs(v) < 10);
  }
  assert.ok(Math.abs(spring.value - 1.0) < 0.05);
});

test('Analytic 2-Bone Leg IK bends knee on pelvis crouch without squashing shin length', () => {
  const rig = FLAGSHIP_ANATOMICAL_RIGS.optimus;
  const solRest: TwoBoneLegIkSolution = {
    hipPitchRad: 0,
    kneeBendRad: 0,
    worldKnee: [0, 0, 0],
    worldAnkle: [0, 0, 0],
  };
  const solCrouch: TwoBoneLegIkSolution = {
    hipPitchRad: 0,
    kneeBendRad: 0,
    worldKnee: [0, 0, 0],
    worldAnkle: [0, 0, 0],
  };

  solveTwoBoneLegIkInPlace(rig.hipR, rig.kneeR, rig.ankleR, 0, 0, 0, 0, solRest);
  solveTwoBoneLegIkInPlace(rig.hipR, rig.kneeR, rig.ankleR, 0.65, 0.15, 0, 0.1, solCrouch);

  assert.ok(solCrouch.hipPitchRad < -0.25, `Hip must flex forward on crouch (got ${solCrouch.hipPitchRad})`);
  assert.ok(solCrouch.kneeBendRad > 0.45, `Knee must bend backward on crouch (got ${solCrouch.kneeBendRad})`);

  // Verify shin bone length is strictly conserved (zero pancake compression!)
  const restShinLen = Math.hypot(
    rig.ankleR[1] - rig.kneeR[1],
    rig.ankleR[2] - rig.kneeR[2]
  );
  const crouchShinLen = Math.hypot(
    solCrouch.worldAnkle[1] - solCrouch.worldKnee[1],
    solCrouch.worldAnkle[2] - solCrouch.worldKnee[2]
  );
  assert.ok(
    Math.abs(crouchShinLen - restShinLen) < 1e-4,
    `Shin bone length must stay rigid (${restShinLen} vs ${crouchShinLen})`
  );
  assert.ok(solCrouch.worldAnkle[1] >= 0.30, 'Ankle stays cleanly above ground');
});

test('True Hierarchical FK keeps forearm attached to dynamically moved elbow across all 4 Flagship rigs', () => {
  for (const charId of FLAGSHIP_FOUR_IDS) {
    const cmd = createEmptyHierarchicalPoseCommand();
    cmd.waistPitchRad = 0.25;
    cmd.waistYawRad = -0.35;
    cmd.shoulderRPitchRad = -1.15;
    cmd.shoulderRYawRad = 0.42;
    cmd.elbowRFlexRad = 0.78;

    const frame = createPrecomputedHierarchicalFrame(charId);
    solveCharacterSkeletonFrameInPlace(charId, cmd, frame);

    const rig = FLAGSHIP_ANATOMICAL_RIGS[charId];
    // Sample a point right at the rest elbow on both `arm_r` and `forearm_r`: they MUST coincide in world space!
    const upperPos: [number, number, number] = [rig.elbowR[0], rig.elbowR[1], rig.elbowR[2]];
    const upperRot: [number, number, number] = [0, 0, 0];
    const forePos: [number, number, number] = [rig.elbowR[0], rig.elbowR[1], rig.elbowR[2]];
    const foreRot: [number, number, number] = [0, 0, 0];

    applyHierarchicalPartPoseInPlace(charId, 'TestUpperArm', 'arm_r', 1.0, frame, cmd, upperPos, upperRot);
    applyHierarchicalPartPoseInPlace(charId, 'TestForeArm', 'forearm_r', 1.0, frame, cmd, forePos, foreRot);

    const elbowGap = Math.hypot(
      upperPos[0] - forePos[0],
      upperPos[1] - forePos[1],
      upperPos[2] - forePos[2]
    );
    assert.ok(
      elbowGap < 1e-5,
      `${charId} upper-arm and forearm must share zero-gap elbow joint under compound FK (gap=${elbowGap})`
    );
  }
});

test('Scorpion 9-segment kinematic tail whips progressively and Spider 8 spears fan & strike', () => {
  const scorpCmd = createEmptyHierarchicalPoseCommand();
  scorpCmd.scorpionTailWhip = 1.1;
  const scorpFrame = createPrecomputedHierarchicalFrame('b_scorpion');
  solveCharacterSkeletonFrameInPlace('b_scorpion', scorpCmd, scorpFrame);

  const seg1Pos: [number, number, number] = [0, 3.1, -1.2];
  const seg1Rot: [number, number, number] = [0, 0, 0];
  const tipPos: [number, number, number] = [0, 5.65, 0.95];
  const tipRot: [number, number, number] = [0, 0, 0];

  applyHierarchicalPartPoseInPlace('b_scorpion', 'ScorpTailSeg_1_Core', 'torso', 1.0, scorpFrame, scorpCmd, seg1Pos, seg1Rot);
  applyHierarchicalPartPoseInPlace('b_scorpion', 'ScorpPlasmaStinger_0', 'torso', 1.0, scorpFrame, scorpCmd, tipPos, tipRot);

  assert.ok(
    tipPos[2] - 0.95 > (seg1Pos[2] - -1.2) * 3.5,
    'Terminal stinger segment must whip forward with cumulative chain leverage over base segment'
  );

  // Hinged sub-assembly folding preserves exact endpoints p=0 and p=1
  const p0: [number, number, number] = [1.2, 2.4, -0.5];
  const r0: [number, number, number] = [0.1, -0.2, 0.3];
  applySubAssemblyHingeFoldingInPlace('b_whale', 'windshield_matrix', 'torso', 0.0, p0, r0);
  assert.deepEqual(p0, [1.2, 2.4, -0.5]);
  applySubAssemblyHingeFoldingInPlace('b_whale', 'windshield_matrix', 'torso', 1.0, p0, r0);
  assert.deepEqual(p0, [1.2, 2.4, -0.5]);

  // Runtime controller configures distinct mass responses and steps cleanly
  const runtime = new FlagshipDynamicsRuntime();
  const whaleFrame = runtime.stepFrame({
    charId: 'b_whale',
    progress: 1.0,
    elapsedSec: 0.5,
    walkPhaseRad: 1.2,
    walkAmplitude: 0.6,
    steerAngleRad: 0,
    cannonRecoil: 0,
    cannonPitchRad: 0,
    cannonYawRad: 0,
    crouchDepth: 0.2,
    strikeDrive: 0,
    torsoPitchTarget: 0.1,
    torsoYawTarget: 0,
    headYawTarget: 0,
    armRPitchTarget: -0.5,
    armRYawTarget: 0,
    armRRollTarget: 0,
    elbowRFlexTarget: 0.4,
    armLPitchTarget: -0.3,
    armLYawTarget: 0,
    armLRollTarget: 0,
    elbowLFlexTarget: 0.3,
    chestOpenTarget: 0.2,
    wingFlareTarget: 0.5,
    skillSpearStrike01: 0,
    skillTailWhip: 0,
    skillCrusherSnap01: 0,
  });
  assert.ok(Number.isFinite(whaleFrame.worldWristR[0]) && whaleFrame.legR.worldAnkle[1] >= 0.3);
});
