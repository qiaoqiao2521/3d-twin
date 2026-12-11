/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {Group,Matrix4,Vector3} from 'three';
import {chimpCorrection,chimpRest,chimpSupportPart} from './chimpForgeActions';
import {
  CannonMechaConstraintSolver,
  evaluateCannonConstrainedPartPose,
  evaluateConservedPartPose,
  resolveCharacterCannonMassProfile,
} from './forgeKinematics';
import {
  buildForge514Blueprints,
  createCybertronForge514Rig,
  getCharacterBlueprints,
} from './forgeAssembly514';
import { FORGE_CHARACTER_ROSTER, type CybertronCharacterId } from './forgeCharacters';
import { FLAGSHIP_EIGHT_IDS, isFlagshipCharacter } from './mechaDynamicsEngine';
import { getCharacterSkillLoadout, resolveSkillConstructMode } from './characterSignatureSkills';

test('Cannon.js constraint rig initializes 13 bodies, 6 ConeTwist, 6 Hinge, and 12 LockConstraints cleanly', () => {
  const solver = new CannonMechaConstraintSolver('optimus');
  assert.equal(solver.world.bodies.length, 13);
  assert.equal(solver.world.constraints.length, 24);
  assert.equal(solver.state.activeConeTwistCount, 6);
  assert.equal(solver.state.activeHingeCount, 6);
  assert.equal(solver.lockChannels.length, 12);
  // At static endpoint p = 0, all 12 mechanical LockConstraints are engaged and blend is 0
  assert.equal(solver.state.engagedLockCount, 12);
  assert.equal(solver.state.physicsBlend, 0);
});

test('Mid-transform unlocked limbs exhibit genuine gravitational tension sag, mass asymmetry, and buoyancy', () => {
  // 1. Compare Optimus at p = 0.36 under real Earth gravity (-9.82) vs zero gravity (0)
  const solverEarth = new CannonMechaConstraintSolver('optimus');
  const solverZeroG = new CannonMechaConstraintSolver('optimus');
  solverZeroG.world.gravity.set(0, 0, 0);

  for (let i = 0; i < 18; i++) {
    const p = Math.min(0.36, (i + 1) * 0.02);
    solverEarth.step('optimus', p, 1 / 60);
    // Keep ZeroG world at 0 gravity
    solverZeroG.step('optimus', p, 1 / 60);
    solverZeroG.world.gravity.set(0, 0, 0);
  }
  // Settle unlocked at p = 0.36 for 25 frames so gravitational tension establishes equilibrium against servo motors
  for (let i = 0; i < 25; i++) {
    solverEarth.step('optimus', 0.36, 1 / 60);
    solverZeroG.world.gravity.set(0, 0, 0);
    solverZeroG.step('optimus', 0.36, 1 / 60);
  }

  assert.equal(solverEarth.state.engagedLockCount, 0, 'Locks must disengage during Phase 1-2 unfolding');
  assert.ok(solverEarth.state.physicsBlend > 0.7, 'Physics blend must be active mid-transformation');
  assert.ok(
    solverEarth.state.forearmRVerticalSagM < -0.012,
    `Expected measurable downward gravitational tension sag on Optimus forearm, got ${solverEarth.state.forearmRVerticalSagM}`
  );
  assert.ok(
    solverEarth.state.elbowHingePivotErrorM < 0.06 && solverEarth.state.kneeHingePivotErrorM < 0.06,
    `HingeConstraint pivots must stay tightly articulated without linear seam drift (elbow=${solverEarth.state.elbowHingePivotErrorM}, knee=${solverEarth.state.kneeHingePivotErrorM})`
  );

  // 2. Heavy asymmetric Right-Arm T-Rex Skull (Grimlock 278kg) & Excavator Boom (Devastator 288kg)
  //    must sag deeper and roll the torso more than lightweight Bumblebee (94kg) / Spider (82kg)!
  const evalSagAt036 = (charId: CybertronCharacterId) => {
    const s = new CannonMechaConstraintSolver(charId);
    for (let i = 0; i < 18; i++) s.step(charId, (i + 1) * 0.02, 1 / 60);
    for (let i = 0; i < 24; i++) s.step(charId, 0.36, 1 / 60);
    return { ...s.state, profile: resolveCharacterCannonMassProfile(charId) };
  };

  const beeState = evalSagAt036('bumblebee');
  const spiderState = evalSagAt036('spider');
  const grimlockState = evalSagAt036('grimlock');
  const devastatorState = evalSagAt036('devastator');
  const whaleState = evalSagAt036('b_whale');

  assert.ok(
    grimlockState.profile.forearmRMassKg > grimlockState.profile.forearmLMassKg + 80,
    'Grimlock right T-Rex skull cannon forearm must substantially outweigh left tail-sword forearm'
  );
  assert.ok(
    grimlockState.forearmRVerticalSagM < beeState.forearmRVerticalSagM &&
      devastatorState.forearmRVerticalSagM < spiderState.forearmRVerticalSagM,
    `Heavy asymmetric limbs must exhibit deeper gravitational sag (grimlock=${grimlockState.forearmRVerticalSagM}, bee=${beeState.forearmRVerticalSagM}, dev=${devastatorState.forearmRVerticalSagM}, spider=${spiderState.forearmRVerticalSagM})`
  );
  assert.ok(
    Math.abs(grimlockState.torsoRollRad) > Math.abs(beeState.torsoRollRad),
    'Asymmetric 278kg right-arm skull load must induce measurable torso roll tension on Grimlock'
  );
  assert.ok(
    Math.abs(whaleState.profile.gravityY) < 4.0 &&
      Math.abs(whaleState.forearmRVerticalSagM) < Math.abs(devastatorState.forearmRVerticalSagM),
    'Buoyant abyssal ocean gravity (-2.45 m/s^2) on Whale must produce gentler vertical sag than land titans'
  );
});

test('Phase-3 joint-locking snaps 12 LockConstraints shut with recoil impulse and settles to 100% conserved endpoints', () => {
  const solver = new CannonMechaConstraintSolver('b_scorpion');
  let maxLockImpulse = 0;

  // Sweep transformation smoothly from 0 -> 1.0
  for (let stepIdx = 1; stepIdx <= 60; stepIdx++) {
    const p = stepIdx / 60;
    const st = solver.step('b_scorpion', p, 1 / 60);
    if (st.peakJointLockImpulse > maxLockImpulse) {
      maxLockImpulse = st.peakJointLockImpulse;
    }
  }

  assert.equal(solver.state.engagedLockCount, 12, 'All 12 mechanical LockConstraints must engage at p = 1.0');
  assert.ok(
    maxLockImpulse > 0.5,
    `Expected crisp Phase-3 joint-locking impulse recoil when detents snap shut, got ${maxLockImpulse}`
  );

  // Settle at p = 1.0 until post-lock settle decay completes -> exact 0.0000m endpoint conservation!
  for (let i = 0; i < 45; i++) {
    solver.step('b_scorpion', 1.0, 1 / 60);
  }
  assert.equal(solver.state.physicsBlend, 0, 'Settled p = 1.0 endpoint must converge to zero drift');

  const optimusParts = buildForge514Blueprints();
  const midSolver = new CannonMechaConstraintSolver('optimus');
  for (let i = 0; i < 20; i++) midSolver.step('optimus', 0.36, 1 / 60);

  const armPart = optimusParts.find((bp) => bp.limbBinding === 'arm_r')!;
  const linearPose = evaluateConservedPartPose(armPart, 0.36);
  const cannonPose = evaluateCannonConstrainedPartPose(armPart, 0.36, midSolver.state);

  assert.ok(
    cannonPose.pos[1] < linearPose.pos[1] - 0.005,
    `evaluateCannonConstrainedPartPose must reflect gravitational sag vs pure linear interpolation (${cannonPose.pos[1]} vs ${linearPose.pos[1]})`
  );

  // At settled p = 0 and p = 1, every part matches conserved blueprint 100% and stays >= 0 above ground
  const settledPose1 = evaluateCannonConstrainedPartPose(armPart, 1.0, solver.state);
  assert.deepEqual(settledPose1.pos, armPart.mechaPos);
});

test('Batch-2 Remastered Four (bumblebee, grimlock, skydragon, devastator) preserve 2,480 parts and bespoke features', () => {
  assert.equal(FLAGSHIP_EIGHT_IDS.length, 8);
  for (const id of FLAGSHIP_EIGHT_IDS) {
    assert.equal(isFlagshipCharacter(id), true);
  }

  // Verify bespoke blueprints & part conservation across all 32 characters (especially Batch-2 Four)
  for (const meta of FORGE_CHARACTER_ROSTER) {
    const bps = getCharacterBlueprints(meta.id);
    assert.equal(bps.length, 2480, `${meta.id} must have exactly 2,480 conserved parts`);
    for (const bp of bps) {
      // Ordinary armor bounds are unchanged; Octopus has real tapered distal hardware,
      // verified per-drawn stable dimensions in octopusNativeRole.test.ts.
      const minScale=meta.id==='m_octopus'?.10:meta.id==='m_crab'?.14:meta.id==='m_jellyfish'?.12:.18;
      assert.ok(bp.baseScale.every(v=>Number.isFinite(v)&&v>=minScale),
        `${meta.id} part ${bp.name} violates physical minScale >= ${minScale}`);

      // The silverback's loaded digits are the only local center exception;
      // their drawn world envelope is checked independently below.
      const loadedDigit=meta.id==='b_chimp'&&/^ChimpKnuckleHammer_[0-9]+$/.test(bp.name)&&chimpSupportPart(bp,'vehicle',true)>=0;
      assert.ok(bp.truckPos[1]>=(loadedDigit?-.018:0), `${meta.id} part ${bp.name} alt y too small (${bp.truckPos[1]})`);
      assert.ok(bp.mechaPos[1] >= 0, `${meta.id} part ${bp.name} mecha y < 0 (${bp.mechaPos[1]})`);
    }
  }

  // Bumblebee: gullwing door wings + twin forearm plasma stinger blades
  const beeParts = getCharacterBlueprints('bumblebee');
  assert.ok(beeParts.some((p) => p.name === 'BeePlasmaStingerBlade_R_Core'));
  assert.ok(beeParts.some((p) => p.name === 'BeePlasmaStingerBlade_L_Core'));
  assert.equal(
    resolveSkillConstructMode('bumblebee', getCharacterSkillLoadout('bumblebee').ultimate),
    'bumblebee_hornet_blitz'
  );

  // Grimlock: asymmetric Right-Arm T-Rex Skull Jaw Cannon + Left-Arm Rotating Tail Pincer Sword
  const grimParts = getCharacterBlueprints('grimlock');
  assert.ok(grimParts.some((p) => p.name.startsWith('RexLowerJawCannon')));
  assert.ok(grimParts.some((p) => p.name.startsWith('RexTailPincerBlade')));
  assert.equal(
    resolveSkillConstructMode('grimlock', getCharacterSkillLoadout('grimlock').ultimate),
    'grimlock_magma_tyrant'
  );

  // SkyDragon: airborne levitating war-god (all mechaPos.y >= 1.2m) + 100-segment living dragon coil
  const skyParts = getCharacterBlueprints('skydragon');
  const minSkyMechaY = Math.min(...skyParts.map((p) => p.mechaPos[1]));
  assert.ok(minSkyMechaY >= 1.2, `SkyDragon mecha must levitate airborne, got minY=${minSkyMechaY}`);
  assert.ok(skyParts.some((p) => p.name.startsWith('DragonLivingCoilSeg_')));
  assert.equal(
    resolveSkillConstructMode('skydragon', getCharacterSkillLoadout('skydragon').ultimate),
    'skydragon_celestial_tempest'
  );

  // Devastator: 100% bespoke Vortex Grinder chest + Right Grazing Excavator Ripper + Left Mixer Drum + Crane Siege Cannon
  const devParts = getCharacterBlueprints('devastator');
  assert.ok(devParts.some((p) => p.name.startsWith('DevastatorVortexGrinder_')));
  assert.ok(devParts.some((p) => p.name.startsWith('DevRipperClaw_')));
  assert.ok(devParts.some((p) => p.name.startsWith('DevMixerDrum_')));
  assert.ok(devParts.some((p) => p.name === 'DevCraneSiegeCannonBarrel'));
  assert.ok(devParts.some((p) => p.name.startsWith('DevastatorStrobeBeacon_')));
  assert.equal(
    resolveSkillConstructMode('devastator', getCharacterSkillLoadout('devastator').ultimate),
    'devastator_vortex_grinder'
  );
});


test('Silverback local knuckle pivot allowance still requires all visible hardware above the arena floor',()=>{
  const rig=createCybertronForge514Rig(true,0,'b_chimp'),pivot=new Group();
  pivot.add(rig.root);
  const base={wheelSpinRad:0,steerAngleRad:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,elapsedSec:0,dt:1/60};
  let bias=[0,0,0,0];
  try{
    for(let k=0;k<36;k++){
      const p=chimpRest('vehicle',-1);p.bias=bias;
      rig.update(0,{...base,signatureArticulation:p});
      const g=rig.getChimpGround(),s=chimpCorrection(g.floor,g.pads,p,base.dt);
      pivot.position.y+=s.dy;bias=s.next;
    }
    rig.root.updateWorldMatrix(true,true);
    const probe=new Matrix4(),v=new Vector3();let real=Infinity;
    for(let id=0;id<2480;id++){
      const part=rig.readInspectionPart(id,probe)!;probe.premultiply(rig.root.matrixWorld);
      const xyz=part.geometry.getAttribute('position');
      for(let i=0;i<xyz.count;i++)real=Math.min(real,v.fromBufferAttribute(xyz,i).applyMatrix4(probe).y);
    }
    assert.ok(real>=.0239&&real<=.025, 'geometry rather than part pivots defines neutral ground');
  }finally{rig.dispose();}
});
