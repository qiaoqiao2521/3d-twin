import assert from 'node:assert/strict';
import { PerspectiveCamera, Vector3 } from 'three';
import { test } from 'node:test';
import { createCombatArenaState, previewSignatureCombat, resetCombatArena, resolveSignatureCombat, signatureFollowUpReady, stepCombatArena, stepRegionalSignatureModes } from '../engine/cybertronCombatEngine';
import { getSignatureGateHint, type SignatureActor } from '../engine/signatureTargeting';
import { createCybertronForge514Rig } from './forgeAssembly514';
import { advanceOctopusContactPhase,OCTOPUS_CONTACT_PHASE,sampleSignatureArticulation } from './signatureArticulation';
import { blendOctopusCameraPose, sampleOctopusContactCamera,type OctopusCameraSubjects } from '../engine/octopusContactCamera';

const overlay={wheelSpinRad:4,steerAngleRad:0,elapsedSec:1,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0};
const at=(frame:ReturnType<ReturnType<typeof createCybertronForge514Rig>['getOctopusContactPaths']>,arm=0)=>frame[arm].points.at(-1)!;

test('Octopus actual rig matrices extend then curl four separated living front arms, independent from VFX',()=>{
  const rig=createCybertronForge514Rig(true,1,'m_octopus');
  try {
    const art=(slot:'R'|'T',u:number,rm=false)=>{
      for(let i=0;i<24;i++)rig.update(0,{...overlay,signatureArticulation:sampleSignatureArticulation('m_octopus',slot,u,rm)});
      return rig.getOctopusContactPaths();
    };
    const idle=art('R',0), reach=art('R',.57), curl=art('T',.64), recover=art('T',1);
    assert.equal(reach.length,4);
    assert.equal(new Set(reach.map(value=>value.points.at(-1)!.join(','))).size,4);
    for(let arm=0;arm<4;arm++) {
      const base=at(idle,arm), limb=at(reach,arm), tuck=at(curl,arm);
      assert.ok(limb[2]>base[2]+2.5);
      assert.ok(Math.abs(tuck[0])<Math.abs(limb[0])-.6);
      assert.ok(Math.hypot(...at(recover,arm).map((v,i)=>v-base[i]))<.025);
    }
    for(const [arm,path] of art('R',.57,true).entries()) for(const [index,point] of path.points.entries()) {
      assert.ok(Math.hypot(...point.map((v,i)=>v-reach[arm].points[index][i]))<.025);
    }
    assert.equal(rig.auditConservation().totalParts,2480);
    rig.update(1,{...overlay,signatureArticulation:sampleSignatureArticulation('m_octopus','R',OCTOPUS_CONTACT_PHASE.R)});
    assert.equal(rig.getOctopusContactPaths().length,4);
    assert.equal(rig.getOctopusContactPaths(true).length,8);
    rig.update(0,overlay);
    assert.equal(rig.getOctopusContactPaths().length,4,'settled beast geometry is also available for idle camera framing');
  } finally {rig.dispose();}
});

test('actual transformed Octopus arm geometry lands R and T on the ordinary simulated first wave, not the high targets',()=>{
  const rig=createCybertronForge514Rig(true,1,'m_octopus');
  try {
    const state=createCombatArenaState();resetCombatArena(state,0,0);
    const actor:SignatureActor={x:0,y:1.85,z:0,yaw:0,speed:0,form:'vehicle',flight:false,swim:true};
    rig.root.position.y=.2;
    for(let i=1;i<10;i++)stepCombatArena(state,.1,i*.1,0,.2,0,false,false);
    rig.update(0,{...overlay,signatureArticulation:sampleSignatureArticulation('m_octopus','R',OCTOPUS_CONTACT_PHASE.R)});
    const reach=rig.getOctopusContactPaths();
    assert.equal(reach.length,4);
    assert.equal(resolveSignatureCombat(state,'m_octopus','R',actor).accepted,false);
    const grabbed=resolveSignatureCombat(state,'m_octopus','R',actor,reach);
    assert.deepEqual(grabbed.ids,[state.drones[2].id]);
    const untouched=state.drones[0].hp+state.drones[0].shield;
    for(let i=0;i<23;i++)stepCombatArena(state,.1,1+i*.1,0,.2,0,false,false);
    assert.ok(state.signatureTactics.octPull?.confirmed.has(grabbed.ids[0]));
    rig.update(0,{...overlay,signatureArticulation:sampleSignatureArticulation('m_octopus','T',OCTOPUS_CONTACT_PHASE.T)});
    const pending=previewSignatureCombat(state,'m_octopus','T',actor);
    assert.deepEqual(pending.targets.map(d=>d.id),grabbed.ids);
    const robot={...actor,form:'robot' as const,followUpReady:true};
    assert.equal(getSignatureGateHint('m_octopus','R',robot),null);
    assert.equal(getSignatureGateHint('m_octopus','T',robot),null);
    assert.equal(resolveSignatureCombat(state,'m_octopus','T',robot,rig.getOctopusContactPaths()).accepted,false);
    const close=resolveSignatureCombat(state,'m_octopus','T',actor,rig.getOctopusContactPaths());
    assert.deepEqual(close.ids,grabbed.ids);
    assert.equal(state.drones[0].hp+state.drones[0].shield,untouched);
    assert.equal(state.signatureTactics.octPull,null);
  } finally {rig.dispose();}
});


test('Octopus live-pivot portrait projection ignores pending/miss, follows real confirmed contact and hands safely back to neutral',()=>{
  const rig=createCybertronForge514Rig(true,1,'m_octopus');
  const actor:SignatureActor={x:1.2,y:1.85,z:2.1,yaw:.6,speed:0,form:'vehicle',flight:false,swim:true};
  try {
    rig.root.position.set(actor.x,.2,actor.z);
    rig.root.rotation.y=actor.yaw;
    for(const phase of [0,.18,.41,OCTOPUS_CONTACT_PHASE.T,.78,.86,.93,1]) {
      for(let n=0;n<22;n++)rig.update(0,{...overlay,signatureArticulation:sampleSignatureArticulation('m_octopus','T',phase)});
      const paths=rig.getOctopusContactPaths(true);
      assert.equal(paths.length,8);
      const victim=Array.from(at(paths,2)) as [number,number,number];
      const mantle:[number,number,number]=[actor.x,1.8,actor.z];
      const subject:OctopusCameraSubjects={status:phase<OCTOPUS_CONTACT_PHASE.T?'pending':'hit',points:[victim]};
      const input={actor,mantle,paths,subjects:subject,aspect:9/16};
      const inputWithBody={...input,bounds:rig.getOctopusBodyBounds()};
      const neutral=sampleOctopusContactCamera(0,{...input,subjects:{status:'miss',points:[]},framing:'neutral'})!;
      const shot=sampleOctopusContactCamera(phase,inputWithBody);
      if(phase<OCTOPUS_CONTACT_PHASE.T){
        assert.equal(shot,null);
        assert.ok(sampleOctopusContactCamera(phase,{...inputWithBody,subjects:{status:'miss',points:[]},framing:'neutral'}));
        continue;
      }
      assert.ok(shot);const frame=blendOctopusCameraPose(neutral.position,neutral.target,neutral.fov,shot);
      if(phase===0||phase===1) {
        assert.equal(shot.weight,0);
        assert.ok(Math.hypot(...frame.position.map((v,i)=>v-neutral.position[i]))<1e-10);
        assert.deepEqual(frame.target,neutral.target);
        assert.equal(frame.fov,neutral.fov);
      }
      const camera=new PerspectiveCamera(frame.fov,input.aspect,.1,60);
      camera.position.fromArray(frame.position);
      camera.lookAt(new Vector3().fromArray(frame.target));camera.updateMatrixWorld(true);
      for(const p of [mantle,...paths.flatMap(path=>path.points),victim]) {
        const ndc=new Vector3().fromArray(p).project(camera);
        assert.ok(Math.abs(ndc.x)<.90&&Math.abs(ndc.y)<.88,JSON.stringify({phase,p,ndc}));
        assert.ok(ndc.z>0&&ndc.z<1);
      }
      if(phase===OCTOPUS_CONTACT_PHASE.T) {
        assert.equal(shot.weight,1);
        for(const disabled of [{manual:true},{reducedMotion:true},{interrupted:true}])
          assert.equal(sampleOctopusContactCamera(phase,{...input,...disabled}),null);
        assert.equal(sampleOctopusContactCamera(phase,{...inputWithBody,aspect:16/9}),null);
        for (const illegal of [{...actor,swim:false},{...actor,flight:true},{...actor,transforming:true}])
          assert.equal(sampleOctopusContactCamera(phase,{...input,actor:illegal}),null);
        assert.ok(sampleOctopusContactCamera(0,{...input,reducedMotion:true,framing:'neutral'}));
        assert.equal(sampleOctopusContactCamera(phase,{...input,paths:[]}),null);
      }
    }
  } finally {rig.dispose();}
});

test('Octopus target readiness releases on changing into robot, exiting water, or replacing the character',()=>{
  const beast:SignatureActor={x:0,y:2,z:0,yaw:0,speed:0,form:'vehicle',flight:false,swim:true};
  for(const {actor,kit} of [
    {actor:{...beast,form:'robot' as const},kit:'m_octopus' as const},
    {actor:{...beast,flight:true},kit:'m_octopus' as const},
    {actor:{...beast,swim:false},kit:'m_octopus' as const},
    {actor:{...beast,transforming:true},kit:'m_octopus' as const},
    {actor:beast,kit:'m_crab' as const},
  ]) {
    const state=createCombatArenaState();
    resetCombatArena(state,0,0);
    const id=state.drones[0].id;
    state.signatureTactics.octPull={actor:beast,originDistance:new Map([[id,7]]),confirmed:new Set([id]),sec:3};
    state.signatureControl.set(id,{kind:'bite',sec:3});
    state.signatureTactics.impulses.set(id,{x:1,z:1,sec:3});
    assert.ok(signatureFollowUpReady(state,'m_octopus'));
    stepRegionalSignatureModes(state,kit,actor,.01);
    assert.equal(state.signatureTactics.octPull,null);
    assert.equal(state.signatureControl.has(id),false);
    assert.equal(state.signatureTactics.impulses.has(id),false);
    assert.equal(signatureFollowUpReady(state,'m_octopus'),false);
    assert.ok(getSignatureGateHint('m_octopus','T',{...beast,followUpReady:false}));
    assert.equal(getSignatureGateHint('m_octopus','R',beast),null);
  }
});


test('Octopus contact beat survives coarse software frames without impacting a late pose or repeating',()=>{
  for (const [slot,duration] of [['R',1.62],['T',2.74]] as const) {
    let elapsed=.001,resolved=false,beats=0;
    for (let frame=0;frame<12;frame++) {
      const tick=advanceOctopusContactPhase(elapsed,.4,duration,slot,resolved);
      if(tick.reachedContact) {
        assert.equal(tick.phase,OCTOPUS_CONTACT_PHASE[slot]);
        assert.ok(elapsed<tick.elapsedSec && tick.elapsedSec<elapsed+.4);
        assert.equal(resolved,false);
        resolved=true;beats++;
      } else {
        assert.equal(tick.elapsedSec,elapsed+.4);
      }
      elapsed=tick.elapsedSec;
      if(elapsed>=duration)break;
    }
    assert.equal(beats,1);
  }
});

test('coarse exact T contact against an eligible pulled victim cannot damage without physical overlap',()=>{
  const rig=createCybertronForge514Rig(true,1,'m_octopus');
  const actor:SignatureActor={x:0,y:1.85,z:0,yaw:0,speed:0,form:'vehicle',flight:false,swim:true};
  try{
    rig.root.position.y=.2;
    for(const miss of [false,true]) {
      const state=createCombatArenaState();resetCombatArena(state,0,0);
      for(let i=1;i<10;i++)stepCombatArena(state,.1,i*.1,0,.2,0,false,false);
      rig.update(0,{...overlay,signatureArticulation:sampleSignatureArticulation('m_octopus','R',OCTOPUS_CONTACT_PHASE.R)});
      const grabbed=resolveSignatureCombat(state,'m_octopus','R',actor,rig.getOctopusContactPaths());
      for(let i=0;i<23;i++)stepCombatArena(state,.1,1+i*.1,0,.2,0,false,false);
      const victim=state.drones.find(d=>d.id===grabbed.ids[0])!;
      if(miss) victim.y=actor.y+3;
      assert.deepEqual(previewSignatureCombat(state,'m_octopus','T',actor).targets.map(d=>d.id),[victim.id]);
      const hp=victim.hp+victim.shield;
      let elapsed=.001,resolved=false,beats=0;
      for(let i=0;i<10;i++) {
        const tick=advanceOctopusContactPhase(elapsed,.4,2.74,'T',resolved);
        elapsed=tick.elapsedSec;
        if(tick.phase>=1)break;
        rig.update(0,{...overlay,signatureArticulation:sampleSignatureArticulation('m_octopus','T',tick.phase)});
        if(!tick.reachedContact)continue;
        const strike=resolveSignatureCombat(state,'m_octopus','T',actor,rig.getOctopusContactPaths());
        assert.deepEqual(strike.ids,miss?[]:[victim.id]);
        assert.equal(strike.impact!==null,!miss);
        resolved=true;beats++;
      }
      assert.equal(beats,1);
      assert.equal(victim.hp+victim.shield<hp,!miss);
    }
  } finally{rig.dispose();}
});
