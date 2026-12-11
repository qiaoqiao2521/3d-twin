import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Vector3,PerspectiveCamera,Matrix4} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {octArm,octEyes,octIsCup} from './octopusBody';
import {restOctopusBed,stepOctopusBed,sampleOctopusBed} from './octopusForgeActions';
import {sampleSignatureArticulation,advanceOctopusContactPhase,octopusBattleDuration} from './signatureArticulation';
import {createCombatArenaState,resetCombatArena,stepCombatArena,resolveSignatureCombat,previewSignatureCombat,stepRegionalSignatureModes} from '../engine/cybertronCombatEngine';
import {sampleOctopusContactCamera} from '../engine/octopusContactCamera';
import type {SignatureActor,SignatureSlot} from '../engine/signatureTargeting';
const dt=1/60;
const dyn={wheelSpinRad:0,steerAngleRad:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt,elapsedSec:0};
test('Octopus has one immutable 2480-part drawn inventory across both temporal directions, and eight complete actuators',()=>{
 const parts=getCharacterBlueprints('m_octopus'),r=createCybertronForge514Rig(true,1,'m_octopus');
 try{
  const n=[...new Set(parts.map(p=>p.name))];assert.equal(n.length,2480);
  const eight=Array.from({length:8},(_,j)=>parts.filter(p=>octArm(p)===j));
  assert.deepEqual(eight.map(l=>l.length),[105,105,145,145,105,105,145,145]);
  for(const l of eight)assert.ok(l.filter(octIsCup).length>=12);
  assert.deepEqual(parts.filter(part=>part.matKey==='octEyeAmber').map(p=>p.name),octEyes);
  let baseline: {id:number; name:string; geometry:string; size:number[]}[]|undefined;
  for(const d of [1,-1]){
   const frames=Array.from({length:13},(_,i)=>i/12);if(d===-1)frames.reverse();
   for(const f of frames){
    r.update(f,{...dyn,dt,elapsedSec:f*3.2,dpDtAbs:.31});
    const snap=r.snapshotOctopusInspection()!;
    const check=snap.parts.map(p=>{
     const m=new Matrix4().fromArray(p.matrix),sz=new Vector3().setFromMatrixScale(m).toArray();
     assert.ok(m.elements.every(Number.isFinite)&&sz.every(v=>v>=.10),p.name);
     const planned=parts[p.id].baseScale;
     assert.ok(sz.every((v,j)=>Math.abs(v-planned[j])<2e-6),p.name+' has unchanged physical scale');
     return {id:p.id,name:p.name,geometry:p.geometryKey,size:planned};
    });
    assert.equal(check.length,2480);
    let physicalDrawn=0;
    r.root.traverse((o:any)=>{if(!o.isMesh||!o.visible||!o.parent?.visible||!o.geometry?.attributes.position)return;physicalDrawn+=o.isInstancedMesh?o.count:1;});
    assert.equal(physicalDrawn,2480,'opaque trims must not pop in and out outside conserved batches');
    if(!baseline)baseline=check;else assert.deepEqual(check,baseline);
    snap.dispose();
   }
  }
 }finally{r.dispose();}
});
type Mode='normal'|'stationary'|'wrong-slide'|'skip-R'|'skip-T'|'disjoint-T'|'floating';
function replay(form:'vehicle'|'robot', mode:Mode='normal'){
 const p=form==='robot'?1:0,s=createCombatArenaState();resetCombatArena(s,0,0,false);
 const r=createCybertronForge514Rig(true,p,'m_octopus');
 const robot=form==='robot',takeAt=robot?1.60:1.66,lead=-1 as const;
 let bed=restOctopusBed(),cast:{slot:SignatureSlot;clock:number;done:boolean}|null=null,x=0,z=0,holds:{time:number;shift:number}[]=[];
 let outcomeR:number[]=[],outcomeT:number[]=[],notes:string[]=[],poses:any[]=[],shot:any=null,pending:any=null;
 try {
 for(let i=0;i<=Math.ceil((takeAt+octopusBattleDuration(form,'T')+.1)*60);i++){
  const t=i*dt;
  const actor=(): SignatureActor=>({x,y:(robot?2.2:1.65)+r.root.position.y,z,yaw:0,swim:true,flight:false,form,speed:Math.hypot(bed.strafe,bed.drift),octopusLead:lead});
  if((i===0&&mode!=='skip-R')||(i===Math.round(takeAt/dt)&&mode!=='skip-T')){
   const slot=i===0?'R':'T', check=previewSignatureCombat(s,'m_octopus',slot,actor());
   if(check.gateHint)notes.push(check.gateHint);
   else if(!cast)cast={slot,clock:.001,done:false};
  }
  const slide=robot&&t>=.96&&t<1.26&&mode!=='stationary'&&mode!=='skip-R'?(mode==='wrong-slide'?-1:1):0;
  const speed=stepOctopusBed(bed,0,slide,!cast,form,dt);bed=speed;x+=speed.dx;z+=speed.dz;
  r.root.position.set(x,0,z);
  const tick:ReturnType<typeof advanceOctopusContactPhase>|null=cast?advanceOctopusContactPhase(cast.clock,dt,octopusBattleDuration(form,cast.slot),cast.slot,cast.done):null;
  if(cast&&tick)cast.clock=tick.elapsedSec;
  r.update(p,{...dyn,elapsedSec:t,signatureArticulation:cast&&tick?sampleSignatureArticulation('m_octopus',cast.slot,tick.phase,false,form,lead):sampleOctopusBed(speed,form)});
  const offset=.025-r.getOctopusBedFloor();
  r.root.position.y=Math.min(.15,Math.max(-.12,offset));
  if(cast?.slot==='T'){
   const cue={actor:actor(),mantle:[x,1.65,z] as [number,number,number],paths:r.getOctopusContactPaths(true),bounds:r.getOctopusBodyBounds(),aspect:9/16};
   pending=sampleOctopusContactCamera(tick?.phase??0,{...cue,subjects:{status:'pending',points:[[0,2,3]]}});
  }
  if(cast&&tick?.reachedContact){
   cast.done=true;const paths=r.getOctopusContactPaths(robot);
   poses.push({slot:cast.slot,t,paths,opposition:paths.filter(p=>p.supportY!==undefined&&p.supportY<=.10).map(p=>p.arm),x,z});
   const effective=mode==='disjoint-T'&&cast.slot==='T'?paths.map(p=>p.arm!==4||!robot?p:{...p,points:p.points.map(([a,b,c])=>[a,b+2,c] as const)}):
     mode==='floating'?paths.map(p=>({...p,supportY:undefined})):paths;
   const hit=resolveSignatureCombat(s,'m_octopus',cast.slot,actor(),effective);
   if(hit.gateHint)notes.push(hit.gateHint);
   if(cast.slot==='R')outcomeR=hit.ids;
   else {
    outcomeT=hit.ids;
    const subjects=hit.impact?{status:'hit' as const,points:[hit.impact]}:{status:'miss' as const,points:[] as const};
    const info={actor:actor(),mantle:[x,1.65,z] as [number,number,number],paths:r.getOctopusContactPaths(true),bounds:r.getOctopusBodyBounds(),aspect:9/16,subjects};
    shot=sampleOctopusContactCamera(tick.phase,info);
    if(shot){
     const c=new PerspectiveCamera(shot.fov,9/16,.03,140);c.position.fromArray(shot.position);c.lookAt(new Vector3().fromArray(shot.target));c.updateMatrixWorld(true);
     for(const b of [...info.bounds,...subjects.points]){const q=new Vector3().fromArray(b).project(c);assert.ok(Math.abs(q.x)<.85&&Math.abs(q.y)<.86&&q.z<1);}
     for(const flags of [{manual:true},{reducedMotion:true},{interrupted:true},{aspect:16/9}])assert.equal(sampleOctopusContactCamera(tick.phase,{...info,...flags}),null);
    }
   }
  }
  if(tick&&tick.phase>=1)cast=null;
  const pull=s.signatureTactics.octPull;
  if(pull?.confirmed.has(3)&&holds.length===0){
   const drone=s.drones[2],begin=pull.originDistance.get(3)!;
   holds.push({time:t,shift:begin-Math.hypot(drone.x-pull.actor.x,drone.z-pull.actor.z)});
  }
  stepRegionalSignatureModes(s,'m_octopus',actor(),dt);
  stepCombatArena(s,dt,t,x,r.root.position.y,z,false,false,0,z);
 }
 return {outcomeR,outcomeT,notes,poses,holds,shot,pending};
 }finally{r.dispose();}
}
test('Octopus 60 Hz true normal arena: Beast retains ≥1.35 m re-grasp and actual both-form portrait is hit-only',()=>{
 const a=replay('vehicle');assert.deepEqual(a.outcomeR,[3]);assert.deepEqual(a.outcomeT,[3]);
 assert.ok(a.holds[0].shift>=1.35);assert.ok(a.shot?.weight>.9);assert.equal(a.pending,null);
 assert.deepEqual(replay('vehicle','skip-R').outcomeT,[]);
});
test('Octopus 60 Hz true normal arena: Robot turns a real outer-arm contact into opposite inner-arm T only after the signed bed shift',()=>{
 const a=replay('robot');assert.deepEqual(a.outcomeR,[3]);assert.deepEqual(a.outcomeT,[3]);
 assert.deepEqual(a.poses[0].opposition,[3,6]);assert.deepEqual(a.poses[1].opposition,[2,7]);
 assert.ok(a.poses[1].x<=-.48&&a.poses[1].x>=-2.8);assert.ok(a.shot?.weight>.9);assert.equal(a.pending,null);
 assert.ok(!a.holds.every(h=>h.shift>=1.35),'Robot did not use beast pull distance');
 for(const mode of ['stationary','wrong-slide','skip-R','disjoint-T','floating'] as const){
  const b=replay('robot',mode);assert.deepEqual(b.outcomeT,[],mode);assert.equal(b.shot,null,mode);
 }
});
