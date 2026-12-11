import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {getCharacterBlueprints,createCybertronForge514Rig} from './forgeAssembly514';
import {classifyPartWave,evaluateConservedPartPoseInPlace} from './forgeKinematics';
import {advanceSuperion,newSuperionDrive,sampleSuperionCruise,sampleSuperionVector,stepSuperionDrive,superionBranch,superionGate,
 superionGeometryPart,superionLeadSpeed,superionWorld,suppressSuperionRepeat,SUPERION_TIMES,type SuperionForm,type SuperionMove,type SuperionPoint} from './superionVectorFlight';
import {advanceSuperionPulse,clearSuperionEffects,createCombatArenaState,launchSuperionPulse,resetCombatArena,resolveSuperionVector,spendSuperionVector,stepCombatArena,tapSuperionCanard} from '../engine/cybertronCombatEngine';
import {sampleSuperionCamera,superionCameraDirections} from '../engine/superionVectorCamera';
import {readFalconAxes} from './falconForgeActions';
import {readRhinoPointers,setRhinoPointerHold,type RhinoPointerHolds} from './rhinoForgeActions';
const forms=['vehicle','robot'] as const,dt=1/60;
const state=()=>{const a=createCombatArenaState();resetCombatArena(a,0,0,true);return a;};
test('Superion key repeats never retrigger and keyboard/touch releases keep independent pointer state',()=>{
 for(const k of 'JGX F VRTQUOLBCK'.replaceAll(' ','').split('')){
  assert.equal(suppressSuperionRepeat('superion','Key'+k,true),true,k);
  assert.equal(suppressSuperionRepeat('superion','Key'+k,false),false,k);
  assert.equal(suppressSuperionRepeat('i_dragonfly','Key'+k,true),false,k);
 }
 for(const k of ['KeyA','KeyD','KeyW','KeyS'])assert.equal(suppressSuperionRepeat('superion',k,true),false,k);
 const touch:RhinoPointerHolds={};
 setRhinoPointerHold(touch,'forward',3,true);setRhinoPointerHold(touch,'forward',17,true);
 setRhinoPointerHold(touch,'forward',3,false);
 assert.equal(readFalconAxes(new Set(),readRhinoPointers(touch),true).forward,1);
 setRhinoPointerHold(touch,'forward',17,false);
 assert.equal(readFalconAxes(new Set(),readRhinoPointers(touch),true).forward,0);
});
test('Superion cohorts keep canonical hardware and linked group timing during actual morph',()=>{
 const p=getCharacterBlueprints('superion');
 assert.equal(p.length,2480);
 const main=p.filter(q=>q.name.startsWith('SuperionSweepWing_')),dorsal=p.filter(q=>q.name.startsWith('SuperionDorsalSubWing_'));
 assert.equal(main.length,280);assert.equal(dorsal.length,136);
 assert.equal(p.filter(q=>q.name.startsWith('SuperionVectorNozzle_')).length,160);
 assert.deepEqual(p.filter(q=>superionGeometryPart(q.name,'vehicle','pulse',-1)).map(q=>q.name),['SuperionRotaryGatlingPod_279']);
 for(const u of [.20,.25,.275,.3,.325,.35,.375,.4,.425,.45,.5,.8]){
  const row=(q:typeof p[number])=>evaluateConservedPartPoseInPlace(q,u,[0,0,0],[0,0,0]).localT;
  assert.ok([...main,...dorsal].every(q=>Math.abs(row(q)-row(main[0]))<1e-12),String(u));
  assert.deepEqual(classifyPartWave(main[0]),classifyPartWave(dorsal[0]));
 }
});
test('Superion exact beat scheduler cannot skip pass or pulse while simulating coarse frames',()=>{
 for(const move of Object.keys(SUPERION_TIMES) as SuperionMove[]){
  const actual:number[]=[];let t=0,done=false;
  for(let n=0;n<12&&!done;n++){
   const r=advanceSuperion(move,t,.68,actual.length);if(r.beat)actual.push(r.u);t=r.t;done=r.done;
  }
  assert.deepEqual(actual,SUPERION_TIMES[move].beats,move);assert.equal(done,true,move);
 }
});
test('Superion R earns no magic token: exit uses measured forward derivative and T still needs its own height and speed',()=>{
 assert.equal(superionBranch('lead',.22,'pass'),false);
 assert.equal(superionBranch('lead',.33,'pass'),true);
 assert.equal(superionBranch('lead',.58,'peel'),true);
 assert.equal(superionBranch('lead',.91,'pass'),false);
 assert.equal(superionBranch('lead',.58,'pulse'),false);
 for(const f of forms){
  const sample=(u:number)=>sampleSuperionVector('lead',u,f,-1,8.2,0);
  const u=.47,d=(sample(u+.00001).z-sample(u-.00001).z)/(.00002*SUPERION_TIMES.lead.duration);
  assert.ok(Math.abs(d-superionLeadSpeed(8.2,u))<.001);
  assert.ok(superionGate('pass',f,true,true,true,true,4.7,3.9,25,1));
  assert.ok(superionGate('pass',f,true,true,true,true,7,2.9,100,1));
  assert.equal(superionGate('pass',f,true,true,true,true,7,3.9,25,1),null);
  const p=sampleSuperionVector('pass',1,f,-1,d,0),v=sampleSuperionVector('peel',1,f,-1,d,0);
  assert.ok(p.y<0&&v.y>1.0&&p.z>v.z+1.2&&v.x< -1.75);
  const q=sampleSuperionVector('pass',.62,f,1,d,0),reduced=sampleSuperionVector('pass',.62,f,1,d,0,true);
  assert.deepEqual(q,reduced,'accessibility cannot change collision geometry');
 }
});
test('Superion trim trades speed for altitude, surge builds signed speed, and G settles without false landing',()=>{
 const run=(trim:number)=>{let d=newSuperionDrive();for(let i=0;i<300;i++)d=stepSuperionDrive(d,dt,true,1,0,trim);return d;};
 const low=run(0),high=run(1);assert.ok(low.v>high.v+3);assert.ok(high.y>low.y+.21);
 assert.ok(superionGate('surge','vehicle',true,true,true,true,7,4,20,0));
 const v=(u:number)=>sampleSuperionVector('surge',u,'vehicle',1,7,0).z;
 assert.ok((v(.93)-v(.91))>(v(.1)-v(.08))*1.48);
 const brake=sampleSuperionVector('brake',1,'robot',-1,8,1);
 assert.ok(brake.y< -1&&brake.z>2);
 let glide=stepSuperionDrive(low,dt,false,1,0,0);
 for(let i=0;i<350;i++)glide=stepSuperionDrive(glide,dt,false,1,0,0);
 assert.ok(glide.v<.01&&glide.y<.01);
 const quarter=superionWorld(Math.PI/2,1,4);
 assert.ok(Math.abs(quarter.x-4)<1e-9&&Math.abs(quarter.z+1)<1e-9);
});
test('Superion valid meshes are phase gated, F changes only one finite height correction and O spends once',()=>{
 const a=state(),d=a.drones[0];d.x=0;d.y=3;d.z=.55;d.vy=1.1;
 const hp=d.hp,shield=d.shield,h=d.baseHeightY,stock=a.overdrive01;
 const v:SuperionPoint=[d.x,d.y,d.z];
 assert.equal(resolveSuperionVector(a,'pass',[v,v,v],.1,4.7),null);
 assert.equal(resolveSuperionVector(a,'pincer',[],.1,8),null);
 assert.equal(a.overdrive01,stock);
 const p=launchSuperionPulse({origin:[0,3,0],axis:[0,0,1]})!;
 assert.equal(advanceSuperionPulse(a,p,.06,0),d.id);
 assert.equal(d.hp,hp);assert.equal(d.shield,shield);assert.equal(d.baseHeightY,h);
 assert.equal(a.overdrive01,stock+17);assert.equal(advanceSuperionPulse(a,p,.06,0),null);
 assert.equal(launchSuperionPulse({origin:[0,3,0],axis:[0,0,5]}),null);
 assert.equal(spendSuperionVector(a),false);a.overdrive01=100;
 assert.equal(spendSuperionVector(a),true);assert.equal(spendSuperionVector(a),false);
 assert.equal(resolveSuperionVector(a,'pincer',[v,v,v],.1,6),d.id);
 assert.equal(d.baseHeightY,h);assert.equal(d.hp,hp);assert.equal(d.shield,shield);
 clearSuperionEffects(a);
});
test('Superion X can only pause the same physically touched projectile and never rewrites its position, speed or damage',()=>{
 const a=state();
 const b={id:99,x:5,y:3,z:5,vx:-10,vy:-2,vz:0,active:true,lifeSec:.1,maxLifeSec:3,damage:10};a.bolts.push(b);
 const p:SuperionPoint=[4.91,2.98,5],unused:SuperionPoint=[4,0,7];
 assert.equal(tapSuperionCanard(a,[unused,unused,unused],dt),null);
 const prior={...b};assert.equal(tapSuperionCanard(a,[p,p,p],dt),99);
 assert.deepEqual(b,prior);assert.equal(tapSuperionCanard(a,[p,p,p],dt),null);
 const h=[{min:[-1,2,-1] as SuperionPoint,max:[1,3,1] as SuperionPoint}];
 stepCombatArena(a,dt,0,0,0,0,false,true,0,0,false,undefined,false,undefined,h);
 assert.equal(b.x,5);
 assert.equal(b.vx,-10);assert.equal(b.damage,10);
 for(let n=1;n<=7;n++)stepCombatArena(a,dt,n*dt,0,0,0,false,true,0,0,false,undefined,false,undefined,h);
 assert.ok(b.x<5&&b.x>4.4);assert.equal(b.active,true);
});
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
test('Superion measured both rendered forms and portrait fit at pass: no fake runway support, exact hardware, manual neutral handback',()=>{
 (globalThis as any).document??={createElement:()=>({getContext:()=>null})};
 for(const form of forms){
  const p=form==='robot'?1:0,rig=createCybertronForge514Rig(true,p,'superion');
  const pivot=new Group();pivot.add(rig.root);const s=sampleSuperionVector('pass',.62,form,-1,7,0);
  s.pose.probe='pass';s.pose.probeSide=-1;pivot.position.y=3.7+s.y;pivot.rotation.set(s.pitch,0,s.roll);
  for(let i=0;i<20;i++){pivot.updateMatrixWorld(true);rig.update(p,{...dyn,signatureArticulation:s.pose});}
  const g=rig.getSuperionFlightGeometry();
  assert.ok(g.floor>.05&&g.ceiling<14.2);
  assert.ok(g.vertices.length>200,form);
  assert.ok(g.body.length>=3,form);
  const args={yaw:0,aspect:9/16,phase:.62,form,side:-1 as const},d=superionCameraDirections(args);
  const points=rig.getSuperionProjection(d);assert.equal(points.length,10);
  const shot=sampleSuperionCamera({...args,points,hit:{point:[-.4,4.6,4.2],radius:.98}})!;
  const camera=new PerspectiveCamera(shot.fov,args.aspect,.05,200);camera.position.fromArray(shot.position);camera.lookAt(new Vector3(...shot.target));camera.updateMatrixWorld(true);
  for(const q of points){const a=new Vector3(...q).project(camera);assert.ok(Math.abs(a.x)<.96&&Math.abs(a.y)<.96,form);}
  assert.equal(sampleSuperionCamera({...args,manual:true,points}),null);
  for(const phase of [0,1]){
   const left=sampleSuperionCamera({...args,phase,side:-1,points}),right=sampleSuperionCamera({...args,phase,side:1,points});
   assert.deepEqual(left,right);
  }
  const reduced=sampleSuperionCamera({...args,phase:.62,reduced:true,points});assert.equal(reduced?.weight,0);
  const muzzle=sampleSuperionCruise(form,0,0,0,0).pose;muzzle.probe='pulse';
  rig.update(p,{...dyn,signatureArticulation:muzzle});
  const m=rig.getSuperionFlightGeometry().muzzle;assert.ok(m&&m.axis[2]>.53,form);
  rig.dispose();
 }
});

test('Superion both forms run ordinary stock L/W→R→T, measured entry speed and exact side, no target movement cheat',()=>{
 (globalThis as any).document??={createElement:()=>({getContext:()=>null})};
 for(const form of forms)for(const side of [-1,1] as const){
  const a=state(),p=form==='robot'?1:0,rig=createCybertronForge514Rig(true,p,'superion'),root=new Group(),pivot=new Group();
  root.add(pivot);pivot.add(rig.root);
  let x=0,z=0,y=0,yaw=0,speed=0,d=newSuperionDrive(),t=0,done=false,hit:number|null=null,seenLead=false;
  type C={move:'lead'|'pass';sec:number;i:number;x:number;y:number;z:number;yaw:number;speed:number};
  let c:C|null=null;
  for(let k=-18;k<=215;k++){
   t=Math.max(0,k*dt);
   if(k===75){assert.equal(superionGate('lead',form,true,true,true,true,speed,y,a.overdrive01,1),null);c={move:'lead',sec:0,i:0,x,y,z,yaw,speed};}
   if(k===126){
    assert.ok(c&&seenLead);const u:number=c.sec/SUPERION_TIMES.lead.duration;
    assert.equal(superionBranch('lead',u,'pass'),true);
    assert.ok(a.drones.every(q=>q.hp===q.maxHp)); // lead has no automatic hit or target gate.
    const live=Math.min(speed,superionLeadSpeed(c.speed,u));
    assert.ok(live>5.2&&live<5.7);
    assert.equal(superionGate('pass',form,true,true,true,true,live,y,a.overdrive01,1),null);
    c={move:'pass',sec:0,i:0,x,y,z,yaw,speed:live};
   }
   const px=x,pz=z;
   let f,activeBeat=false;
   if(c){
    const r=advanceSuperion(c.move,c.sec,dt,c.i);c.sec=r.t;if(r.beat)c.i++;
    if(r.beat&&c.move==='lead')seenLead=true;
    f=sampleSuperionVector(c.move,r.u,form,side,c.speed,0);
    const w=superionWorld(c.yaw,f.x,f.z);x=Math.max(-6,Math.min(6,c.x+w.x));z=Math.max(-9,Math.min(23,c.z+w.z));y=Math.max(0,Math.min(7.1,c.y+f.y));
    yaw=c.yaw+f.yaw;
    if(c.move==='pass'&&r.beat){activeBeat=true;f.pose.probe='pass';f.pose.probeSide=side;}
   }else{
    d=stepSuperionDrive({...d,y},k<0?0:dt,true,1,k<26?-1:0,0);yaw+=d.rotate;
    const w=superionWorld(yaw,0,d.forward);x+=w.x;z+=w.z;y=d.y;
    f=sampleSuperionCruise(form,0,d.v,d.u,0);
   }
   speed=((x-px)*Math.sin(yaw)+(z-pz)*Math.cos(yaw))/dt;
   root.position.set(x,0,z);root.rotation.y=yaw;pivot.position.y=y;pivot.rotation.set(f.pitch,0,f.roll);root.updateMatrixWorld(true);
   rig.update(p,{...dyn,elapsedSec:t,signatureArticulation:f.pose});
   if(k<0)continue;
   const h=rig.getSuperionFlightGeometry();assert.ok(h.floor>.05&&h.ceiling<14.2);
   if(activeBeat){
    assert.equal(done,false);done=true;
    hit=resolveSuperionVector(a,'pass',h.vertices,t,c!.speed);
    break;
   }
   stepCombatArena(a,dt,t,x,y,z,false,true,yaw,z,false,undefined,false,undefined,h.body);
  }
  assert.ok(done);assert.equal(hit,side<0?3:null,`${form} ${side} ${t}`);
  assert.ok(side<0?a.overdrive01>25:a.overdrive01===25);
  rig.dispose();
 }
});

test('Superion O chooses the neighboring layer only for the literal contacted target and returns naturally',()=>{
 const solo=state(),up=state(),down=state();
 const planes=[{min:[-1,1,-2] as SuperionPoint,max:[1,2,2] as SuperionPoint}];
 for(const a of [solo,up,down]){
  for(let n=0;n<100;n++)stepCombatArena(a,dt,n*dt,0,0,0,false,true,0,0,false,undefined,false,undefined,planes);
  a.overdrive01=100;
 }
 const d=solo.drones[0], p:SuperionPoint=[d.x,d.y,d.z];
 for(const [a,trim] of [[down,0],[up,1]] as const){
  assert.ok(spendSuperionVector(a));
  assert.equal(resolveSuperionVector(a,'pincer',[p,p,p],100*dt,6.5,trim),d.id);
 }
 for(let n=0;n<180;n++){
  for(const a of [solo,up,down])stepCombatArena(a,dt,(n+100)*dt,0,0,0,false,true,0,0,false,undefined,false,undefined,planes);
  if(n===45){
   assert.ok(up.drones[0].y>solo.drones[0].y+.12);
   assert.ok(down.drones[0].y<solo.drones[0].y-.50);
   assert.equal(up.drones[1].y,solo.drones[1].y);
   assert.equal(up.drones[0].hp,solo.drones[0].hp);
   assert.equal(down.drones[0].shield,solo.drones[0].shield);
  }
 }
 assert.equal(up.drones[0].baseHeightY,down.drones[0].baseHeightY);
 for(const a of [up,down])assert.ok(Math.abs(a.drones[0].y-solo.drones[0].y)<.02);
});
