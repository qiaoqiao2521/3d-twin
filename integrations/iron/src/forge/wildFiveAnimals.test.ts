/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {articulateRoo,sampleRoo} from './kangarooImpulse';
import {Matrix4,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {
  WILD_FIVE_ANIMAL_IDS,
  WILD_FIVE_SIGNATURE_GROUPS,
  applyWildFivePartLiveDynamicsInPlace,
  buildWildFiveAnimal2480Blueprints,
  evaluateWildFiveWholeRigTrajectoryInPlace,
  formatWildFiveTransformPhaseReadout,
  isWildFiveAnimalCharacter,
} from './wildFiveAnimalsBlueprints';
import { FORGE_CHARACTER_ROSTER } from './forgeCharacters';
import {
  DEFAULT_CLASSIC_TRAJECTORY_STATE,
  getCharacterSignatureGroups,
} from './classicSevenProfiles';
import { getCharacterSkillLoadout } from './characterSignatureSkills';
import { buildForgeFaceDetailPlan } from './forgeFaceDetails';
import { CHARACTER_CANNON_MASS_PROFILES } from './cannonMechaConstraints';
import { isStaticAnomalyCharacter } from './anomalyRegistry';
import { getMechaLocomotionArchetype } from './mechaLocomotionArchetypes';

test('All 5 Wild Bionic Animals conserve exact 2,480 parts, zero wheels, valid face anchors, and dynamic land locomotion', () => {
  assert.equal(WILD_FIVE_ANIMAL_IDS.length, 5);

  for (const id of WILD_FIVE_ANIMAL_IDS) {
    assert.equal(isWildFiveAnimalCharacter(id), true);
    assert.equal(isStaticAnomalyCharacter(id), false, `${id} must NOT be a static monolith anomaly`);

    const meta = FORGE_CHARACTER_ROSTER.find((c) => c.id === id);
    assert.ok(meta, `${id} must be registered in FORGE_CHARACTER_ROSTER`);
    assert.ok(meta.altCruiseSpeedMps >= 14.0, `${id} must have dynamic positive cruise speed`);

    const arch = getMechaLocomotionArchetype(id);
    assert.notEqual(arch, 'static_anomaly_monolith', `${id} must have dynamic locomotion archetype`);

    const parts = buildWildFiveAnimal2480Blueprints(id);
    assert.equal(parts.length, 2480, `${id} must conserve exact 2,480 parts`);

    // Verify zero wheels & finite transforms across all 2,480 parts
    for (const p of parts) {
      assert.notEqual(p.geoKind, 'tireTreadRing', `${id} must have zero tires/wheels`);
      assert.notEqual(p.geoKind, 'wheelRimHub', `${id} must have zero wheel rims`);
      for (const n of [...p.truckPos, ...p.mechaPos, ...p.truckRot, ...p.mechaRot, ...p.baseScale]) {
        assert.ok(Number.isFinite(n), `${id} part ${p.name} has non-finite transform`);
      }
    }
    const facePlan = buildForgeFaceDetailPlan(id, parts);
    if(id==='b_crocodile'){
      assert.equal(facePlan.alt,null,'Croc uses no separate morph-only face mesh');
      assert.equal(facePlan.robot,null,'Croc uses the same two mounted parts in both forms');
      const eyes=parts.filter(p=>/^CrocDreadHelm_[23]$/.test(p.name));
      assert.equal(eyes.length,2);
      assert.ok(eyes.every(p=>p.geoKind==='opticVisorStrip'&&p.matKey==='energonOrange'&&p.baseScale.every(s=>s>=.28)));
      assert.ok(eyes[0].truckPos[0]*eyes[1].truckPos[0]<0&&eyes[0].mechaPos[0]*eyes[1].mechaPos[0]<0);
      const rig=createCybertronForge514Rig(true,0,id);
      const matrix=new Matrix4(),params={wheelSpinRad:0,steerAngleRad:0,walkPhaseRad:0,walkAmplitude:0,
        swordSlashPhase:0,cannonRecoil:0,dt:1/60,elapsedSec:0};
      try{
        const snapshot=(form:number)=>{
          for(let i=0;i<28;i++)rig.update(form,params);
          return eyes.map(eye=>{
            const part=rig.readInspectionPart(eye.id,matrix)!;
            assert.equal(part.name,eye.name);
            return {geometry:part.geometry,center:new Vector3().setFromMatrixPosition(matrix),
              scales:new Vector3().setFromMatrixScale(matrix).toArray()};
          });
        };
        const lower=snapshot(0),higher=snapshot(1);
        for(let i=0;i<2;i++){
          assert.equal(lower[i].geometry,higher[i].geometry,'same drawn hardware, even as mount moves');
          assert.ok(lower[i].center.distanceTo(higher[i].center)>2);
          assert.ok(lower[i].scales.every((x,k)=>x>=.28&&Math.abs(x-higher[i].scales[k])<2e-6));
        }
      }finally{rig.dispose();}

    }else if(id==='b_kangaroo'){
      assert.deepEqual(facePlan,{alt:null,robot:null});
      const eyes=parts.filter(p=>/^RooStrikerHelm_1[23]$/.test(p.name));
      assert.equal(eyes.length,2);
      assert.ok(eyes.every(p=>p.matKey==='opticCyan'&&p.truckPos[0]*p.mechaPos[0]>0&&p.baseScale.every(v=>v>.23)));
      assert.equal(parts.filter(p=>/^RooSpringLeg_[LR]_239$/.test(p.name)&&p.geoKind==='rooSoleRail').length,2);
      assert.ok(parts.filter(p=>p.name.startsWith('RooEarFin_')).every(p=>p.geoKind==='rooLeafFin'));
    }else{
      assert.ok(facePlan && facePlan.robot !== null, `${id} must build a sculpted robot face detail plan`);
    }

    // Signature groups, skills, and Cannon.js physics mass profile
    const groups = getCharacterSignatureGroups(id);
    assert.equal(groups.length, 6, `${id} must expose 6 signature X-Ray groups`);
    assert.equal(WILD_FIVE_SIGNATURE_GROUPS[id].length, 6);

    const skills = getCharacterSkillLoadout(id);
    assert.ok(skills.tactical.name.length >= 2 && skills.ultimate.name.length >= 2);

    const cannonProfile = CHARACTER_CANNON_MASS_PROFILES[id];
    assert.ok(cannonProfile && cannonProfile.headMassKg > 0 && cannonProfile.gravityY < 0);
  }
});

test('Wild Five Animals whole-rig trajectories and per-part live dynamics are finite and produce visible Form 1 bionic motion', () => {
  const traj = { ...DEFAULT_CLASSIC_TRAJECTORY_STATE };

  for (const id of WILD_FIVE_ANIMAL_IDS) {
    const parts = buildWildFiveAnimal2480Blueprints(id);

    for (const u of [0, 0.25, 0.5, 0.85, 1.0]) {
      evaluateWildFiveWholeRigTrajectoryInPlace(id, u, traj);
      for (const v of [
        traj.liftY,
        traj.pitchRad,
        traj.yawRad,
        traj.rollRad,
        traj.forwardSurgeZ,
        traj.lateralShiftX,
        traj.pivotY,
      ]) {
        assert.ok(Number.isFinite(v), `${id} trajectory at u=${u} must be finite`);
      }
      const readout = formatWildFiveTransformPhaseReadout(id, u);
      assert.ok(readout !== null && readout.length > 8, `${id} phase readout at u=${u} must be non-empty`);
    }

    // Verify Form 1 bionic live dynamics move real parts (tail/spine/jaw/antlers/gloves/turret eyes/tongue)
    let movedCount = 0;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const scratch = {
        pos: [...p.truckPos] as [number, number, number],
        rot: [...p.truckRot] as [number, number, number],
      };
      if(id==='b_kangaroo')articulateRoo(p.name,sampleRoo('release',.53,'vehicle',-1).p,scratch.pos,scratch.rot);
      else applyWildFivePartLiveDynamicsInPlace(id, p, 0.0, 1.0, 0.0, 1.7, scratch);
      for (const v of [...scratch.pos, ...scratch.rot]) {
        assert.ok(Number.isFinite(v), `${id} live dynamics on ${p.name} produced non-finite value`);
      }
      const delta =
        Math.hypot(
          scratch.pos[0] - p.truckPos[0],
          scratch.pos[1] - p.truckPos[1],
          scratch.pos[2] - p.truckPos[2]
        ) +
        Math.hypot(
          scratch.rot[0] - p.truckRot[0],
          scratch.rot[1] - p.truckRot[1],
          scratch.rot[2] - p.truckRot[2]
        );
      if (delta > 0.002) movedCount++;
    }
    assert.ok(
      movedCount >= 40,
      `${id} expected active Form 1 bionic motion across anatomy, got ${movedCount}`
    );
  }
});
