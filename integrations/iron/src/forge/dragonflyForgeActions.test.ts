import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {advanceDragon,dragonBranch,dragonGate,dragonPath,dragonVaneRebound,dragonWindow,DRAGON_REBOUND_PHASE,newDragonDrift,sampleDragon,sampleDragonDrift,stepDragonDrift,
  DRAGON_BEATS,DRAGON_DEMO,DRAGON_DURATION,type DragonForm,type DragonMove,type DragonPoint} from './dragonflyForgeActions';
import {createCombatArenaState,readDragonCrossing,resetCombatArena,resolveDragonContact,resolveDragonVane,spendDragonLock,stepCombatArena,trackDragonFlights} from '../engine/cybertronCombatEngine';
import {triShieldSegments} from './triceratopsForgeActions';
import {dragonCameraDirections,sampleDragonCamera} from '../engine/dragonflyInterceptCamera';
import {readFalconAxes} from './falconForgeActions';
import {readRhinoPointers,setRhinoPointerHold,type RhinoPointerHolds} from './rhinoForgeActions';
const dt=1/60,base={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};

test('Dragonfly owns actual discrete beats, accessible forms, a real read gate, and no remote cast',()=>{
  assert.deepEqual(DRAGON_DEMO,['lift','shift','brake']);
  for(const move of Object.keys(DRAGON_DURATION) as DragonMove[]){
    assert.ok(dragonGate(move,'vehicle',false,false,true,0));
    assert.ok(dragonGate(move,'robot',true,true,true,0));
  }
  for(const m of ['basket','read','hinge'] as const)
    assert.ok(dragonGate(m,'robot',true,false,true,0));
  for(const m of ['vane','lance','guard','lock'] as const)
    assert.ok(dragonGate(m,'vehicle',true,false,true,0));
  assert.equal(dragonGate('basket','vehicle',true,false,true,2.3),null);
  assert.ok(dragonGate('basket','vehicle',true,false,true,3.45));
  assert.equal(dragonBranch('read',0,'basket'),false);
  assert.equal(dragonBranch('read',1,'shift'),true);
  assert.equal(dragonBranch('lance',1,'basket'),false);
  for(const [move,want] of Object.entries(DRAGON_BEATS) as [DragonMove,number[]][]){
    const hits=[];let t=0;
    while(t<DRAGON_DURATION[move]){const f=advanceDragon(t,.42,move,hits.length);t=f.clock;if(f.beat)hits.push(f.u);}
    assert.deepEqual(hits,want);
  }
});
test('Dragonfly wing pairs have distinct phases and held directions brake, release and cancel without phantom input',()=>{
  const p:RhinoPointerHolds={};const h=new Set<string>();
  setRhinoPointerHold(p,'forward',21,true);setRhinoPointerHold(p,'forward',22,true);
  setRhinoPointerHold(p,'forward',21,false);assert.equal(readFalconAxes(h,readRhinoPointers(p),true).forward,1);
  setRhinoPointerHold(p,'forward',22,false);assert.equal(readFalconAxes(h,readRhinoPointers(p),true).forward,0);
  let q=newDragonDrift();for(let k=0;k<40;k++)q=stepDragonDrift(q,true,1,1,dt,'vehicle');
  assert.ok(q.v>5&&q.side>2);
  assert.ok(stepDragonDrift(q,false,1,1,.1,'vehicle').v<q.v);
  assert.ok(stepDragonDrift(newDragonDrift(),true,-1,0,.1,'robot').v<0);
  const f=sampleDragonDrift(q,'vehicle',-1,false,.49).pose;
  assert.notEqual(f.lift[0],f.lift[1]);assert.notEqual(f.lift[0],f.lift[2]);
  const g=sampleDragon('brake',1,'vehicle',-1,-5,1),b=sampleDragon('arrest',1,'vehicle',-1,-5,1);
  assert.ok(g.dz<0&&b.dz<0&&Math.abs(g.dz)>Math.abs(b.dz)*2);
  assert.deepEqual([sampleDragon('arrest',1,'vehicle',-1,0).dz,sampleDragon('arrest',1,'vehicle',-1,0).dx],[0,0]);
  assert.ok(Math.abs(dragonPath(Math.PI/2,1,2).x-2)<1e-9);
});
test('Dragonfly checks actual flight history, locked same-target window and keeps an untouched bolt intact',()=>{
  const a=createCombatArenaState();resetCombatArena(a,0,0,true);const d=a.drones[0],other=a.drones[1];
  d.x=1.30;d.y=4.4;d.z=3.9;d.vx=-500;d.vz=-500;
  trackDragonFlights(a,.1);
  assert.equal(readDragonCrossing(a,[0,4.55,0],0,new Set()),null);
  d.z=4.03;trackDragonFlights(a,.1);
  assert.equal(readDragonCrossing(a,[0,4.55,0],0,new Set())?.id,d.id);
  assert.equal(readDragonCrossing(a,[0,4.55,0],0,new Set([d.id])),null);
  const point:DragonPoint=[d.x,d.y,d.z],n:DragonPoint=[other.x,other.y,other.z],prev=[d.hp,d.shield],m=a.overdrive01;
  assert.equal(resolveDragonContact(a,[point],'basket',0,3.55),null);
  assert.equal(resolveDragonContact(a,[point],'lance',0,0),d.id);
  assert.deepEqual([d.hp,d.shield],prev);assert.equal(a.overdrive01,m+18);
  assert.equal(resolveDragonContact(a,[n],'lock',0,0,1,d.id),null);
  assert.equal(resolveDragonContact(a,[point],'lock',0,0,1),null);
  assert.equal(resolveDragonContact(a,[point],'lock',0,0,0),d.id);
  assert.equal(resolveDragonContact(a,[point],'lock',0,0,1,d.id),d.id);
  a.bolts=[{id:22,x:-1,y:4,z:2,vx:0,vy:0,vz:-10,damage:10,active:true,lifeSec:.1,maxLifeSec:2.1},
    {id:23,x:1,y:4,z:2,vx:0,vy:0,vz:-10,damage:10,active:true,lifeSec:.1,maxLifeSec:2.1}];
  assert.equal(resolveDragonVane(a,[[0,4,1.9]],.06,'guard'),null);
  assert.equal(resolveDragonVane(a,[[-1,4,1.9]],.06,'vane'),22);
  assert.deepEqual(a.bolts.map(v=>[v.vz,v.damage,v.active]),[[-10,10,true],[-10,10,true]]);
  assert.equal(resolveDragonVane(a,[[-1,4,1.9]],.06,'guard'),22);
  assert.ok(Math.abs(a.bolts[0].vz+5.9)<1e-12);assert.ok(Math.abs(a.bolts[0].damage-5.8)<1e-12);assert.equal(a.bolts[1].damage,10);
  const ready=a.overdrive01;a.overdrive01=99;assert.equal(spendDragonLock(a),false);
  a.overdrive01=100;assert.ok(spendDragonLock(a));assert.equal(a.overdrive01,0);assert.ok(ready>m);
  trackDragonFlights(a,.1,true);
  assert.equal(readDragonCrossing(a,[0,4.55,0],0,new Set()),null);
});

function replay(move:DragonMove,form:DragonForm,yaw:number,start:number,side:-1|1=-1,reduced=false){
  const a=createCombatArenaState();resetCombatArena(a,0,0,true);
  if(move==='lock'){a.overdrive01=100;assert.equal(spendDragonLock(a),true);}
  const group=new Group(),p=new Group(),r=createCybertronForge514Rig(true,form==='vehicle'?0:1,'i_dragonfly');group.add(p);p.add(r.root);
  let t0=0,j=0,prior:number|undefined,graze:number|undefined;
  let push:{at:number;dx:number;dz:number}|undefined,shieldFirst=100;
  const results:{id:number|null;t:number;vertices:number}[]=[];
  let minimum=Infinity;
  for(let n=-24;n<Math.round(start/dt)+Math.ceil(DRAGON_DURATION[move]/dt)+6;n++){
    const now=Math.max(0,n*dt),q=n>=Math.round(start/dt)?advanceDragon(t0,dt,move,j):undefined;
    if(q)t0=q.clock;
    const f=q?sampleDragon(move,q.u,form,side,0,0,reduced):sampleDragonDrift(newDragonDrift(),form,side,reduced,now);
    const v=dragonPath(yaw+f.yaw,f.dx,f.dz);
    if(push&&q){
      const k=Math.min(1,Math.max(0,(q.u-push.at)/DRAGON_REBOUND_PHASE)),s=k*k*(3-2*k);
      v.x+=push.dx*s;v.z+=push.dz*s;f.roll+=.16*Math.sign(push.dx)*Math.sin(Math.PI*s);
    }
    group.position.set(v.x,0,v.z);group.rotation.y=yaw+f.yaw;
    p.position.y=1.58+f.dy;p.rotation.set(f.pitch,0,f.roll);
    if(q?.beat&&(move==='basket'||move==='lance'||move==='lock'))f.pose.probe=move==='basket'?'basket':'lance';
    if(q&&graze===undefined&&dragonWindow(move,q.u)){
      const shots=triShieldSegments(a.bolts,dt);if(shots.length){f.pose.probe='vane';f.pose.shots=shots;}
    }
    if(f.pose.probe==='basket'||f.pose.probe==='lance'){
      const only=move==='lock'&&j===1?prior:undefined;
      f.pose.targets=a.drones.filter(o=>o.alive&&(only===undefined||o.id===only)).map(d=>({point:[d.x,d.y,d.z],radius:d.radius+.56}));
    }
    r.update(form==='vehicle'?0:1,{...base,elapsedSec:now,signatureArticulation:f.pose});
    const g=r.getDragonGeometry();minimum=Math.min(minimum,g.floor);
    if(q?.beat&&(move==='basket'||move==='lance'||move==='lock')){
      const id=resolveDragonContact(a,g.vertices,move,now,0,j,prior);
      results.push({id,t:now,vertices:g.vertices.length});
      if(j===0&&id!==null)prior=id;
      j++;
    }
    if(q&&graze===undefined&&f.pose.probe==='vane'&&(move==='vane'||move==='guard')){
      const b=resolveDragonVane(a,g.vertices,dt,move);
      if(b!==null){
        graze=b;
        const bolt=a.bolts.find(o=>o.id===b),path=bolt&&dragonVaneRebound([v.x,v.z],bolt);
        if(move==='vane'&&path)push={at:q.u,...path};
      }
    }
    if(n>=0){
      stepCombatArena(a,dt,now,v.x,p.position.y,v.z,false,true,yaw+f.yaw,v.z);trackDragonFlights(a,dt);
      if(now<=3.08)shieldFirst=Math.min(shieldFirst,a.playerShield);
    }
    if(q?.done)break;
  }
  r.dispose();
  return {a,results,minimum,graze,shieldFirst};
}
test('Dragonfly real stock aerial basket hits with a chosen approach but misses a geometrically wrong heading',()=>{
  const correct=replay('basket','vehicle',-.27,0),wrong=replay('basket','vehicle',.27,0);
  assert.deepEqual(correct.results.map(x=>x.id),[3]);assert.deepEqual(wrong.results.map(x=>x.id),[null]);
  assert.ok(correct.results[0].vertices>100&&correct.minimum>.46);
  assert.ok(correct.a.drones[2].hp<115);
  const low=replay('basket','vehicle',-.27,0,-1,true);
  assert.deepEqual(low.results,correct.results);
});
test('Dragonfly moving left vane can physically leave bolt #4 behind, but the same timing on a wrong heading takes the hit',()=>{
  const right=replay('vane','robot',0,2.10),wrong=replay('vane','robot',-.38,2.10);
  assert.equal(right.graze,4);assert.equal(right.shieldFirst,100);
  assert.equal(wrong.graze,undefined);assert.equal(wrong.shieldFirst,90);
});
test('Dragonfly full gauge spends once and the two native needle phases can reach the same ordinary drone',()=>{
  const coupled=replay('lock','robot',-.45,0);
  assert.deepEqual(coupled.results.map(x=>x.id),[3,3]);assert.ok(coupled.a.drones[2].hp<115);
});
test('Dragonfly real-mesh 9:16 T tracks actual silhouette and returns to the neutral / reduced frame',()=>{
  const r=createCybertronForge514Rig(true,0,'i_dragonfly'),root=new Group();root.add(r.root);root.position.y=1.58;
  const args={yaw:0,aspect:9/16,phase:.58,side:-1 as const};
  const f=sampleDragon('basket',.58,'vehicle',-1);
  for(let i=0;i<20;i++)r.update(0,{...base,elapsedSec:1,signatureArticulation:f.pose});
  const points=r.getDragonProjection(dragonCameraDirections(args)),impact:DragonPoint=[-1.35,4.4,5.3];
  const shot=sampleDragonCamera({...args,points,impact,impactRadius:1.08});assert.ok(shot);
  const c=new PerspectiveCamera(shot.fov,args.aspect,.1,140);
  c.position.fromArray(shot.position);c.lookAt(...shot.target);c.updateMatrixWorld(true);
  for(const p of points)assert.ok(Math.abs(new Vector3(...p).project(c).x)<.94&&Math.abs(new Vector3(...p).project(c).y)<.94);
  assert.equal(sampleDragonCamera({...args,points,manual:true}),null);
  const neutral={yaw:args.yaw,aspect:args.aspect},np=r.getDragonProjection(dragonCameraDirections(neutral));
  assert.deepEqual(sampleDragonCamera({...neutral,points:np}),sampleDragonCamera({...args,phase:1,points:np}));
  assert.deepEqual(sampleDragonCamera({...neutral,points:np}),sampleDragonCamera({...args,reduced:true,points:np}));
  r.dispose();
});
