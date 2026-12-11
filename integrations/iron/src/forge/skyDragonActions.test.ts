import assert from 'node:assert/strict';
import {test} from 'node:test';
import {InstancedMesh,Mesh} from 'three';
import { getCharacterBlueprints, createCybertronForge514Rig } from './forgeAssembly514';
import { createSkyDragonBodyGeometries, skyDragonSpineFrame, SKY_BODY_LINKS } from './skyDragonBody';
import { advanceSkyAction, createSkyProbeGeometry, restrictSkyContact, sampleSkyAction, sampleSkyIdle, setSkyPart, skyMoveGate, skyHullLane, stepSkyPilot, skyProbePart, SKY_MOVES, type SkyForm, type SkyMove } from './skyDragonActions';
import { advanceSkyMouthPulse, createCombatArenaState, launchSkyMouthPulse, resetCombatArena, resolveSkyBodyContact, stepCombatArena } from '../engine/cybertronCombatEngine';

test('Dragon role has one continuous tapered physical centerline and distinct alts',()=>{
 const parts=getCharacterBlueprints('skydragon'),names=new Set(parts.map(p=>p.name));
 assert.equal(names.size,parts.length);
 const spine=parts.filter(p=>p.name.startsWith('DragonLivingCoilSeg_'));
 assert.equal(new Set(spine.map(p=>p.beastAnim?.limbIndex)).size,100);
 assert.ok(spine.some(p=>p.geoKind==='skyDragonSpineKeel'));
 assert.ok(!getCharacterBlueprints('sh_qinglong').some(p=>p.geoKind.startsWith('skyDragon')));
 const g=createSkyDragonBodyGeometries();
 for(const mesh of Object.values(g)){
  assert.ok(mesh.getAttribute('position').array.every(Number.isFinite));
  assert.ok(mesh.getAttribute('normal').array.every(Number.isFinite));mesh.dispose();
 }
 for(const form of ['beast','robot'] as const){
  for(let k=1;k<=100;k++){
   const a=skyDragonSpineFrame((k-1)/100,form),b=skyDragonSpineFrame(k/100,form);
   assert.ok(a.position.distanceTo(b.position)<.14);
   assert.ok(a.z.dot(b.z)>.8);
  }
 }
 const a=skyDragonSpineFrame(0,'beast'),b=skyDragonSpineFrame(1,'beast');
 assert.ok(a.position.z-b.position.z>5.7);
});

test('native control gates and authored phases are finite at coarse dt without repeated beat damage',()=>{
 for(const key of Object.keys(SKY_MOVES) as SkyMove[]){
  let t=0,found=0,done=false;
  for(let tries=0;tries<50&&!done;tries++){
   const a=advanceSkyAction(key,t,.43,found);
   t=a.t;done=a.done;
   if(a.beat){assert.equal(a.u,SKY_MOVES[key].beats[found]);found++;}
  }
  assert.ok(done);
  assert.equal(found,SKY_MOVES[key].beats.length);
 }
 assert.ok(skyMoveGate('survey','beast',false,true,false,4,false,0));
 assert.ok(skyMoveGate('survey','beast',false,true,true,1.2,false,0));
 assert.equal(skyMoveGate('survey','beast',false,true,true,2.8,false,0),null);
 assert.equal(skyMoveGate('survey','robot',false,true,false,0,false,0),null);
 assert.ok(skyMoveGate('return','robot',false,true,false,0,false,0));
 assert.ok(skyMoveGate('converge','robot',false,true,false,0,true,99));
 assert.equal(skyMoveGate('converge','robot',false,true,false,0,true,100),null);
});

test('actual rig returned named samples from world matrices on both endpoints, active pressure at tail and hooks',()=>{
 (globalThis as any).document??={createElement:()=>({getContext:()=>null})};
 for(const form of ['beast','robot'] as const){
  const p=form==='beast'?0:1, rig=createCybertronForge514Rig(true,p,'skydragon');
  const sample=(state:ReturnType<typeof sampleSkyIdle>)=>{
    for(let k=0;k<3;k++)rig.update(p,{wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60,signatureArticulation:state});
    const g=rig.getSkyDragonGeometry();
    return {mouth:g.mouth,q:Object.fromEntries(Object.entries(g.path).map(([k,v])=>[k,v.map(n=>[...n])]))};
  };
  const idle=sample(sampleSkyIdle(form,1,0,false)),cast=sample(sampleSkyAction('return',form,1,.74).pose);
  assert.ok(idle.mouth&&Math.abs(Math.hypot(...idle.mouth.axis)-1)<1e-5);
  for(const k of form==='beast'?['lead','belt','tail']:['hookL','belt','hookR']){
    assert.ok(cast.q[k].length>=12,k);
    assert.notDeepEqual(cast.q[k],idle.q[k],k);
  }
  rig.dispose();
 }
});

test('native contact only treats signed physical point samples and finite muzzle pulses; no empty-center hit',()=>{
 const state=createCombatArenaState();resetCombatArena(state,0,0,false);
 const hit=state.drones.find(x=>x.alive)!;
 const point=[hit.x,hit.y,hit.z] as [number,number,number];
 assert.equal(resolveSkyBodyContact(state,[],new Set(),0),null);
 assert.equal(resolveSkyBodyContact(state,[[point[0],point[1]+3,point[2]]],new Set(),0),null);
 assert.equal(resolveSkyBodyContact(state,[point],new Set([hit.id]),0),null);
 assert.equal(resolveSkyBodyContact(state,[point],new Set(),0),hit.id);
 const empty=launchSkyMouthPulse([100,5,100],[0,0,1]);assert.ok(empty);
 for(let i=0;i<7;i++)assert.equal(advanceSkyMouthPulse(state,empty,.08,i*.08),null);
 assert.ok(empty.life<=0);
 assert.equal(launchSkyMouthPulse([0,0,0],[0,0,2]),null);
});

test('a fixed trace only admits nearby matching real vertices and does not deal its own damage',()=>{
 assert.deepEqual(restrictSkyContact([[0,0,0],[0,2,0],[3,0,0],[2,1,0]], [0,0,0]),[[0,0,0],[2,1,0]]);
 assert.deepEqual(restrictSkyContact([[0,0,0]],null),[]);
});

test('signed SkyDragon locomotion is reachable at game clock speed and retains actual forward/reverse world movement',()=>{
 let p={x:0,z:0,yaw:0,speed:0};
 for(let i=0;i<40;i++)p=stepSkyPilot(p,1,0,1/60,'beast',true);
 assert.ok(p.z>2.1&&p.z<3.1&&p.x===0);
 const start=p.z;
 for(let i=0;i<54;i++)p=stepSkyPilot(p,-1,0,1/60,'beast',true);
 assert.ok(p.z<start-2.2);
 for(let i=0;i<60;i++)p=stepSkyPilot(p,0,1,1/60,'robot',false);
 assert.ok(p.yaw< -1.2&&p.yaw> -1.32);
 for(let i=0;i<700;i++)p=stepSkyPilot(p,1,0,1/60,'robot',true);
 assert.ok(p.x>=-6.6&&p.z<=18);
});

test('actual drawn SkyDragon parts keep every identity and same scale through the player fold; joint endpoints really dock',()=>{
 (globalThis as any).document??={createElement:()=>({getContext:()=>null})};
 const rig=createCybertronForge514Rig(true,0,'skydragon'),expected=getCharacterBlueprints('skydragon');
 const runs=new Map<string, {id:number;dims:number[];geometry:string}>();
 let fullRootMeshes:number[]|null=null;
 const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};
 const post=(m:readonly number[],u:number)=>[m[12]+m[8]*u,m[13]+m[9]*u,m[14]+m[10]*u];
 const distance=(a:number[],b:number[])=>Math.hypot(...a.map((x,i)=>x-b[i]));
 let checked=0;
 function verify(){
  const draws:InstancedMesh[]=[];
  // Inspect every renderable below the actual root, including any non-batched
  // face attachment. No physical extra may sneak into the uncounted subtree.
  rig.root.traverse(o=>{
   if(!(o instanceof Mesh))return;
   assert.ok(o instanceof InstancedMesh,`foreign opaque renderable: ${o.name}`);
   draws.push(o);
  });
  const visible:InstancedMesh[]=[];
  rig.root.traverseVisible(o=>{if(o instanceof InstancedMesh)visible.push(o);});
  assert.deepEqual(visible.map(m=>m.id),draws.map(m=>m.id));
  assert.equal(draws.reduce((n,m)=>n+m.count,0),expected.length);
  const drawIds=draws.map(m=>m.id);
  if(fullRootMeshes)assert.deepEqual(drawIds,fullRootMeshes);
  else fullRootMeshes=drawIds;
  const snap=rig.snapshotSkyDragonInspection()!;
  try{
   assert.equal(snap.parts.length,expected.length);
   const spots=new Map(snap.parts.map(part=>[part.name,part]));
   assert.equal(spots.size,expected.length);
   for(const bd of expected){
    const p=spots.get(bd.name)!; assert.equal(p.id,bd.id); assert.equal(p.geometryKey,bd.geoKind);
    const m=p.matrix,dims=[0,4,8].map(k=>Math.hypot(m[k],m[k+1],m[k+2]));
    assert.ok(dims.every(x=>x>.05&&Number.isFinite(x)),p.name);
    const first=runs.get(p.name);
    if(!first)runs.set(p.name,{id:p.id,dims,geometry:p.geometryKey});
    else{
     assert.equal(p.geometryKey,first.geometry);
     assert.ok(distance(dims,first.dims)<.0001,p.name);
    }
   }
   for(const j of SKY_BODY_LINKS){
    const a=spots.get(j.from)!.matrix,b=spots.get(j.to)!.matrix;
    const h1=spots.get(j.slots[0])!.matrix,h2=spots.get(j.slots[1])!.matrix;
    const k=j.half/(2*(j.half+.072));
    assert.ok(distance(post(a,0),post(h1,-k))<.001,j.from);
    assert.ok(distance(post(h1,k),post(h2,-k))<.001,j.slots.join('/'));
    assert.ok(distance(post(b,0),post(h2,k))<.001,j.to);
   }
   checked++;
  }finally{snap.dispose();}
 }
 try{
  for(let n=-20;n<=192;n++){
   const f=Math.max(n,0)/192;
   rig.update(f,{...dyn,elapsedSec:f*3.2,dpDtAbs:1/(192*dyn.dt)});
   if(n>=0&&n%6===0)verify();
  }
  for(let n=192;n>=0;n--){
   const f=n/192;
   rig.update(f,{...dyn,elapsedSec:6.4-f*3.2,dpDtAbs:1/(192*dyn.dt)});
   if(n%6===0)verify();
  }
  for(const form of ['beast','robot'] as const){
   for(const side of [-1,1] as const){
    for(const key of ['return','converge','breath','fold'] as const){
     for(const phase of [.23,.4,.58,.74,.86]){
      rig.update(form==='beast'?0:1,{...dyn,elapsedSec:8+phase,signatureArticulation:sampleSkyAction(key,form,side,phase).pose});
      verify();
     }
    }
   }
  }
  assert.equal(checked,146);
 }finally{rig.dispose();}
});

test('actual separated SkyDragon body volumes receive real bolt hits with no automatic guard or dodge',()=>{
 (globalThis as any).document??={createElement:()=>({getContext:()=>null})};
 const rig=createCybertronForge514Rig(true,0,'skydragon');
 try{
  const pose=sampleSkyAction('fold','beast',1,.64).pose;pose.sample=false;
  rig.update(0,{wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60,signatureArticulation:pose});
  const g=rig.getSkyDragonGeometry(),tailIndex=skyHullLane('DragonLivingCoilSeg_96_400','beast');
  assert.ok(tailIndex>skyHullLane('DragonLivingCoilSeg_11_50','beast'));
  assert.equal(g.path.lead.length,0,'rest/guard should not allocate attack points');
  assert.ok(g.mouth);
  const visibleHull=g.hull.filter(b=>Number.isFinite(b.min[0]));
  const tail=g.hull[tailIndex],center=tail.min.map((v,k)=>(v+tail.max[k])*.5);
  assert.ok(tail.max[2]<0);
  assert.ok(visibleHull.length>=30);
  const shot=(x:number)=>{
   const state=createCombatArenaState();resetCombatArena(state,0,0,false);
   state.bolts.push({id:9854,x,y:center[1],z:center[2]-.5,vx:0,vy:0,vz:11,lifeSec:.15,maxLifeSec:2.2,damage:9,active:true});
   const result=stepCombatArena(state,.09,.09,0,0,0,false,false,0,0,false,undefined,false,
    undefined,undefined,undefined,undefined,undefined,visibleHull);
   return {result,playerShield:state.playerShield,before:state.playerMaxShield,parries:state.parryCount};
  };
  const hit=shot(center[0]),miss=shot(center[0]+5);
  assert.ok(hit.result.playerDamaged);
  assert.ok(hit.playerShield<hit.before);
  assert.equal(hit.result.perfectDodged,false);
  assert.equal(hit.parries,0);
  assert.equal(miss.result.playerDamaged,false);
 }finally{rig.dispose();}
});

test('the four actual claws each have two separately splayed shaped tips and bilateral stepped axles',()=>{
 (globalThis as any).document??={createElement:()=>({getContext:()=>null})};
 const rig=createCybertronForge514Rig(true,0,'skydragon');
 rig.update(0,{wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60});
 const snap=rig.snapshotSkyDragonInspection()!;
 try{
  const pair=snap.parts.filter(p=>p.geometryKey==='skyDragonCurvedTalon');
  assert.equal(pair.length,8);
  for(const family of ['DragonClawGoldenArmor','DragonCelestialFloatGreave']){
   for(const side of [0,1]){
    const claws=pair.filter(p=>p.name.startsWith(family)&&Number(p.name.split('_').at(-1))%2===side);
    assert.equal(claws.length,2);
    const tipX=claws.map(({matrix:m})=>m[12]-.107*m[4]+.195*m[8]);
    assert.ok(Math.abs(tipX[0]-tipX[1])>.28,`${family}/${side} must read as two real points`);
   }
  }
  const axles=snap.parts.filter(p=>p.geometryKey==='skyDragonShoulderAxle');
  assert.equal(axles.length,2);
  assert.ok(axles[0].matrix[12]*axles[1].matrix[12]<0);
 }finally{snap.dispose();rig.dispose();}
});
