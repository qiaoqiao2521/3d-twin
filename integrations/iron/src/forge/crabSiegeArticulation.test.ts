import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PerspectiveCamera, Vector3 } from 'three';
import { createCybertronForge514Rig } from './forgeAssembly514';
import { buildDeepSeaFive2480Blueprints } from './deepSeaFiveBlueprints';
import { advanceCrabCast, applyCrabArticulationPart, crabBattleDuration, CRAB_BEAT_PHASE, sampleCrabArticulation } from './crabSiegeArticulation';
import { createCombatArenaState, previewSignatureCombat, resetCombatArena, resolveSignatureCombat, stepCombatArena, stepRegionalSignatureModes } from '../engine/cybertronCombatEngine';
import { sampleCrabSiegeCamera } from '../engine/crabSiegeCamera';
import { CRAB_SHIELD_CHARGE, type SignatureActor } from '../engine/signatureTargeting';

const neutral:SignatureActor={x:0,y:2.2,z:0,yaw:0,speed:0,form:'robot',swim:true};
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:1,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:.016};
type Rig=ReturnType<typeof createCybertronForge514Rig>;
const sample=(rig:Rig,slot:'R'|'T',u:number,charge=false,reduced=false,elapsedSec=1)=>{
  for(let i=0;i<14;i++)rig.update(1,{...dyn,elapsedSec,signatureArticulation:sampleCrabArticulation(slot,u,charge,reduced)});
  return rig.getCrabSiegePincers();
};

test('Crab side-step actuates only two opposite robot feet and exact brace beat survives coarse frames',()=>{
  const model=buildDeepSeaFive2480Blueprints('m_crab');
  const names=['CrabFortressLeg_L_0_144','CrabFortressLeg_L_1_144',
    'CrabFortressLeg_R_0_144','CrabFortressLeg_R_1_144'];
  const deltas=names.map(name=>{
    const toe=model.find(p=>p.name===name)!;
    const [x,y,z]=toe.mechaPos;
    const out={x,y,z,rx:0,ry:0,rz:0};
    assert.ok(applyCrabArticulationPart(sampleCrabArticulation('R',.23),toe,x,y,z,out));
    return [out.x-x,out.y-y,out.z-z];
  });
  for(const i of [1,2])assert.ok(Math.hypot(...deltas[i])<1e-10);
  for(const i of [0,3])assert.ok(deltas[i][1]>.15);
  let t=.001,mask=0,count=0;
  for(let i=0;i<8;i++){
    const frame=advanceCrabCast(t,.4,1.62,'R',false,mask);t=frame.elapsedSec;
    if(frame.beat){
      assert.equal(frame.beat,'brace');
      assert.equal(frame.phase,CRAB_BEAT_PHASE.brace);
      mask|=frame.bit;count++;
    }
  }
  assert.equal(count,1);
});

test('Crab robot collar lowers and diagonal support stance keeps the same physical model; jaw gaps never invert',()=>{
  const rig=createCybertronForge514Rig(true,1,'m_crab');
  try {
    const idle=sample(rig,'R',0);
    const ranged=sample(rig,'R',CRAB_BEAT_PHASE.brace);
    for(const [i,jaw] of ranged.entries()){
      assert.ok(jaw.upper[1]<idle[i].upper[1]-1);
      assert.ok(jaw.upper[2]>idle[i].upper[2]+1.5);
    }
    for(const slot of ['R','T'] as const) for(const time of [0,1,2.3,4.7]) for(let i=0;i<=16;i++){
      const phase=i/16;
      const [l,r]=sample(rig,slot,phase,true,false,time);
      for(const p of [l,r])assert.ok(p.upper[1]-p.lower[1]>.11,JSON.stringify({slot,phase,time,p}));
    }
    const side=sample(rig,'T',CRAB_BEAT_PHASE.sides,true);
    const close=sample(rig,'T',CRAB_BEAT_PHASE.center,true);
    assert.ok(close[1].upper[0]-close[0].upper[0]<.35);
    assert.ok(side[1].upper[0]-side[0].upper[0]>3.2);
    const reduced=sample(rig,'T',CRAB_BEAT_PHASE.sides,true,true);
    for(const [i,p] of reduced.entries())for(const finger of ['upper','lower'] as const)
      assert.ok(Math.hypot(...p[finger].map((v,k)=>v-side[i][finger][k]))<.012);
    assert.equal(rig.auditConservation().totalParts,2480);
    rig.update(0,{...dyn,signatureArticulation:sampleCrabArticulation('T',.55,true)});
    assert.deepEqual(rig.getCrabSiegePincers(),[]);
  } finally {rig.dispose();}
});

test('Crab neutral first-wave can land actual R then T, a shifted stage really obtains shield-backed center',()=>{
  const rig=createCybertronForge514Rig(true,1,'m_crab');
  try {
    for(const primed of [false,true]) {
      const state=createCombatArenaState();
      resetCombatArena(state,0,0);
      for(let i=1;i<=10;i++)stepCombatArena(state,.1,i*.1,0,0,0,false,false);
      const actorR={...neutral,x:primed?-3.85:0};
      rig.root.position.x=actorR.x;
      const targetR=state.drones[primed?1:2];
      const shield=targetR.shield;
      const r=resolveSignatureCombat(state,'m_crab','R',actorR,undefined,{
        beat:'brace',pincers:sample(rig,'R',CRAB_BEAT_PHASE.brace),
      });
      assert.deepEqual(r.ids,[targetR.id]);
      assert.equal(state.signatureTactics.crabCharge?.absorbed,shield-targetR.shield);
      assert.equal((shield-targetR.shield)>=CRAB_SHIELD_CHARGE,primed);
      for(let i=1;i<=10;i++)stepCombatArena(state,.1,1+i*.1,0,0,0,false,false);
      const actorT={...neutral,x:primed?-3.05:0};
      rig.root.position.x=actorT.x;
      const ids=new Set<number>(), beats:string[]=[];
      let t=0,mask=0;
      for(let i=0;i<12;i++) {
        const frame=advanceCrabCast(t,.4,2.74,'T',primed,mask);
        t=frame.elapsedSec;
        if(frame.phase>=1)break;
        const pincers=sample(rig,'T',frame.phase,primed);
        if(!frame.beat)continue;
        mask|=frame.bit;
        const result=resolveSignatureCombat(state,'m_crab','T',actorT,undefined,{beat:frame.beat,pincers,alreadyHit:ids});
        beats.push(frame.beat);
        if(frame.beat==='center') assert.deepEqual(result.ids,[targetR.id]);
        else assert.deepEqual(result.ids,[state.drones[2].id]);
        result.ids.forEach(id=>{assert.ok(!ids.has(id));ids.add(id);});
      }
      assert.deepEqual(beats,primed?['sides','center']:['sides']);
      assert.equal(state.signatureTactics.crabCharge,null);
    }
  } finally {rig.dispose();}
});

test('Crab near-miss with genuine jaw points cannot grant pressure and mode exits clear primed state',()=>{
  const rig=createCybertronForge514Rig(true,1,'m_crab');
  try {
    const state=createCombatArenaState();resetCombatArena(state,0,0);
    for(const d of state.drones){d.x=-1;d.z=4.2;d.y=5.2;}
    const jaw=sample(rig,'R',CRAB_BEAT_PHASE.brace);
    const hp=state.drones.map(d=>d.hp+d.shield);
    const contact=resolveSignatureCombat(state,'m_crab','R',neutral,undefined,{beat:'brace',pincers:jaw});
    assert.deepEqual(contact.ids,[]);
    assert.deepEqual(state.drones.map(d=>d.hp+d.shield),hp);
    assert.equal(state.signatureTactics.crabCharge,null);
    for(const actor of [{...neutral,swim:false},{...neutral,flight:true},{...neutral,transforming:true},{...neutral,form:'vehicle' as const}]) {
      state.signatureTactics.crabCharge={actor:neutral,absorbed:18,sec:4};
      assert.equal(resolveSignatureCombat(state,'m_crab','R',actor,undefined,{beat:'brace',pincers:jaw}).accepted,false);
      stepRegionalSignatureModes(state,'m_crab',actor,.015);
      assert.equal(state.signatureTactics.crabCharge,null);
    }
  } finally {rig.dispose();}
});

test('Crab submerged Beast has native left then right support; Fortress keeps its two-arm charge, with unmodified stock time',()=>{
  for(const form of ['vehicle','robot'] as const)for(const scenario of ['ordinary','omit-R','wrong-yaw','expire'] as const){
    const p=form==='vehicle'?0:1,dt=1/60,rig=createCybertronForge514Rig(true,p,'m_crab');
    const state=createCombatArenaState();resetCombatArena(state,0,0,false);
    let cast:null|{slot:'R'|'T';elapsed:number;mask:number;hits:Set<number>} = null;
    const outcomes:number[][]=[], gates:Record<string,string|null>={};
    try {
      for(let i=0;i<= (scenario==='expire'?576:297);i++){
        const elapsedSec=i*dt,yaw=scenario==='wrong-yaw'?Math.PI:0;
        const actor={...neutral,form,yaw,y:rig.root.position.y+(p?2.2:1.65)};
        rig.root.rotation.y=yaw;
        const tickT=scenario==='expire'?540:form==='robot'?130:112;
        const slot=i===27&&scenario!=='omit-R'?'R':i===tickT?'T':null;
        if(slot){
          const gate=previewSignatureCombat(state,'m_crab',slot,actor).gateHint;gates[slot]=gate;
          if(!cast&&!gate)cast={slot,elapsed:.001,mask:0,hits:new Set()};
        }
        if(cast){
          const duration=crabBattleDuration(form,cast.slot,cast.slot==='R'?1.62:2.74);
          const frame=advanceCrabCast(cast.elapsed,dt,duration,cast.slot,false,cast.mask);
          cast.elapsed=frame.elapsedSec;cast.mask|=frame.bit;
          rig.update(p,{...dyn,dt,elapsedSec,signatureArticulation:sampleCrabArticulation(cast.slot,Math.min(1,frame.phase),false,false,form)});
          const floor=Math.min(...rig.getCrabRolePads());
          rig.root.position.y+=Math.max(-.16,Math.min(.21,.025-floor));
          actor.y=rig.root.position.y+(p?2.2:1.65);
          if(frame.beat){
            const pads=rig.getCrabRolePads(),pincers=rig.getCrabSiegePincers();
            if(form==='vehicle'&&scenario==='ordinary'){
              for(const k of cast.slot==='R'?[1,3,5]:[0,2,4])assert.ok(pads[k]>=.02499&&pads[k]<.032);
              if(cast.slot==='R'){
                const airborne=resolveSignatureCombat(state,'m_crab','R',actor,undefined,{beat:frame.beat,pincers,pads:pads.map(h=>h+.40)});
                assert.equal(airborne.accepted,false);
              }
            }
            const result=resolveSignatureCombat(state,'m_crab',cast.slot,actor,undefined,{beat:frame.beat,pincers,pads,beastTip:cast.slot==='T'&&form==='vehicle'?{vertices:rig.getCrabBeastTipVertices(),clock:elapsedSec}:undefined,alreadyHit:cast.hits});
            outcomes.push(result.ids);result.ids.forEach(id=>cast?.hits.add(id));
            if(form==='vehicle'&&scenario==='ordinary'&&cast.slot==='R')assert.equal(state.signatureTactics.crabCharge?.absorbed,0);
          }
          if(frame.phase>=1)cast=null;
        }
        stepRegionalSignatureModes(state,'m_crab',actor,dt);
        stepCombatArena(state,dt,elapsedSec,0,0,0,false,false,actor.yaw,0);
      }
      if(scenario==='ordinary'){
        assert.deepEqual(outcomes,[[3],[3]],form);
        assert.equal(gates.T,null);
      } else {
        assert.ok(gates.T,form+' '+scenario);
        assert.deepEqual(outcomes,scenario==='omit-R'?[]:scenario==='expire'?[[3]]:[[]]);
      }
    }finally{rig.dispose();}
  }
});

test('Crab only confirmed T gains the portrait cue; real body, jaws and impact are framed',()=>{
  for(const form of ['vehicle','robot'] as const){
    const rig=createCybertronForge514Rig(true,form==='robot'?1:0,'m_crab');
    try {
      const actor={...neutral,form};
      const p=form==='robot'?1:0,hits:[[number,number,number]]=[[.2,2.12,4.21]];
      for(const phase of [0,.32,.55,.75,.84,.94,1]){
        for(let i=0;i<14;i++)rig.update(p,{...dyn,signatureArticulation:sampleCrabArticulation('T',phase,form==='robot',false,form)});
        const pincers=rig.getCrabSiegePincers(),bounds=rig.getCrabRoleBounds();
        const input={actor,pincers,bounds,aspect:9/16};
        const shot=sampleCrabSiegeCamera({...input,phase,hits})!,steady=sampleCrabSiegeCamera(input)!;
        assert.equal(steady.weight,0);
        assert.deepEqual(sampleCrabSiegeCamera({...input,phase}),steady);
        assert.deepEqual(sampleCrabSiegeCamera({...input,phase,hits,reducedMotion:true}),steady);
        assert.equal(sampleCrabSiegeCamera({...input,phase,hits,manual:true}),null);
        assert.equal(sampleCrabSiegeCamera({...input,phase,hits,aspect:16/9})!.weight,0);
        if(phase===0||phase===1)assert.deepEqual(shot,steady);
        else assert.ok(shot.weight>0);
        const cam=new PerspectiveCamera(shot.fov,9/16,.14,110);
        cam.position.fromArray(shot.position);cam.lookAt(new Vector3().fromArray(shot.target));cam.updateMatrixWorld(true);
        for(const point of [...bounds,...pincers.flatMap(p=>[p.upper,p.lower]),...(shot.weight===1?hits:[])]){
          const v=new Vector3().fromArray(point).project(cam);
          assert.ok(Math.abs(v.x)<.95&&Math.abs(v.y)<.94,JSON.stringify({form,phase,v,point}));
        }
      }
    } finally {rig.dispose();}
  }
});
