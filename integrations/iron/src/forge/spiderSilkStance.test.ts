import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {sampleSpiderTransform,spiderTransformCarrier} from './heroTransformPaths';
import {advanceSilk,newSilkDrive,newSilkPose,plantSilk,sampleSilkWalk,sampleSilkLegJoints,sampleSpiderSilk,setSilkPart,
 settleSilk,silkGate,silkLoaded,silkPad,silkWorld,stepSilkDrive,suppressSilkRepeat,SILK_MOVES,
 type SilkForm,type SilkMove,type SilkPlants,type SilkPoint} from './spiderSilkStance';
import {spiderSilkCameraDirections,sampleSpiderSilkCamera} from '../engine/spiderSilkCamera';
import {readFalconAxes} from './falconForgeActions';
import {readRhinoPointers,setRhinoPointerHold,type RhinoPointerHolds} from './rhinoForgeActions';
const forms=['beast','robot'] as const,dt=1/60;
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
const mock=()=>{(globalThis as any).document??={createElement:()=>({getContext:()=>null})};};
const length=(a:SilkPoint,b:SilkPoint)=>Math.hypot(...a.map((x,i)=>x-b[i]));

test('Spider preview uses the full two-form move set without a target, meter or walk-mode prerequisite',()=>{
 for(const code of 'JGXFVRTQUOLBCK')assert.equal(suppressSilkRepeat('spider','Key'+code,true),true);
 assert.equal(suppressSilkRepeat('spider','KeyW',true),false);
 for(const f of forms)for(const move of Object.keys(SILK_MOVES) as SilkMove[]){
  assert.equal(silkGate(move,f,true,false,0,5.4,false),null,`${f} ${move} empty preview`);
  assert.ok(silkGate(move,f,false,true,100,0,true),'a half-transformed rig cannot begin another move');
 }
 const pointers:RhinoPointerHolds={};
 setRhinoPointerHold(pointers,'left',38,true);setRhinoPointerHold(pointers,'left',19,true);
 setRhinoPointerHold(pointers,'left',38,false);assert.equal(readFalconAxes(new Set(),readRhinoPointers(pointers),true).turn,1);
 setRhinoPointerHold(pointers,'left',19,false);assert.equal(readFalconAxes(new Set(),readRhinoPointers(pointers),true).turn,0);
});

test('Spider preserves its 2,480 model while whole limb carriers transform on distinct clocks',()=>{
 const p=getCharacterBlueprints('spider');
 assert.equal(p.length,2480);
 assert.equal(p.filter(x=>x.name==='SpiderSpinneretSilkAnchorCore').length,1);
 for(const f of forms){
  const m=new Set(p.map(x=>silkPad(x,f)).filter(x=>x>=0));assert.equal(m.size,f==='robot'?2:8);
 }
 const pos:SilkPoint=[0,0,0],rot:SilkPoint=[0,0,0],d=p.filter(x=>x.name.startsWith('Spider'));
 for(const t of [.15,.35,.63]){
  const carriers=new Map<string,number>();
  for(const part of d){
   const key=spiderTransformCarrier(part),local=sampleSpiderTransform(part,t,pos,rot);
   if(carriers.has(key))assert.equal(local,carriers.get(key),'parts on one carrier remain together');
   else carriers.set(key,local);
  }
  if(t===.35){
   assert.ok(carriers.get('leg-L-0')!>carriers.get('leg-L-2')!);
   assert.ok(carriers.get('leg-L-2')!>carriers.get('leg-L-1')!);
   assert.ok(carriers.get('leg-L-1')!>carriers.get('leg-L-3')!);
   assert.ok(carriers.get('leg-L-0')!-carriers.get('leg-L-3')!>.3,'different limbs no longer share one transport clock');
  }
 }
});

test('Spider attack receipts cannot skip or repeat a beat at coarse frame times',()=>{
 for(const [move,def] of Object.entries(SILK_MOVES) as [SilkMove,{time:number;beats:number[]}][]){
  for(const step of [.013,.083,.77,11]){
   let time=0,index=0,done=false,n=0;const beats:number[]=[];
   while(!done&&n++<300){const q=advanceSilk(move,time,step,index);time=q.t;done=q.done;if(q.beat){index++;beats.push(q.u);}}
   assert.ok(done,move);assert.deepEqual(beats,def.beats);
  }
 }
 assert.ok(SILK_MOVES.nip.time>=3&&SILK_MOVES.nip.time<=4,'T is a complete authored climax');
 assert.equal(SILK_MOVES.rake.beats.length,2,'X delivers both independent blade strokes');
 assert.equal(SILK_MOVES.nip.beats.length,3,'T has alternating penetrations and a final contraction');
});

test('Spider walking articulates all eight chains while keeping their bone lengths',()=>{
 for(const form of forms){
  const rest=Array.from({length:form==='beast'?8:2},(_,i)=>sampleSilkLegJoints(newSilkPose(form,-1,0),i));
  const travelled=new Set<number>();let maxRotation=0;
  const blueprints=getCharacterBlueprints('spider');
  for(let k=0;k<=48;k++){
   const pose=sampleSilkWalk({...newSilkDrive(),speed:4,turn:.45,phase:k/48*Math.PI*2},form,-1,0);
   for(let i=0;i<pose.lift.length;i++){
    const joints=sampleSilkLegJoints(pose,i);
    for(let j=0;j<3;j++)assert.ok(Math.abs(length(joints[j],joints[j+1])-length(rest[i][j],rest[i][j+1]))<1e-7,'walk does not stretch a link');
    if(joints[3][1]-rest[i][3][1]>.20)travelled.add(i);
   }
   const sample=blueprints.find(x=>form==='beast'?x.beastAnim?.role==='leg'&&x.beastAnim.limbIndex===0&&x.beastAnim.side===-1&&x.beastAnim.segU>.5:x.name==='SpiderReverseJointLeg_300')!;
   const pos=form==='beast'?sample.truckPos:sample.mechaPos,o={x:pos[0],y:pos[1],z:pos[2],rx:0,ry:0,rz:0};
   setSilkPart(pose,sample,o);maxRotation=Math.max(maxRotation,Math.hypot(o.rx,o.ry,o.rz));
  }
  assert.equal(travelled.size,form==='beast'?8:2,'every visible foot takes a swing');
  assert.ok(maxRotation>.2,'leg motion must rotate joints, not only slide pieces');
  const forward=sampleSilkWalk({...newSilkDrive(),speed:3,phase:1},form,-1,0),backward=sampleSilkWalk({...newSilkDrive(),speed:-3,phase:1},form,-1,0);
  assert.ok(forward.reach[0][2]*backward.reach[0][2]<0,'backward motion reverses the reach');
 }
 const turning=sampleSilkWalk({...newSilkDrive(),turn:.9,phase:1},'beast',-1,0);
 assert.ok(turning.reach.some(p=>Math.abs(p[0])>.05),'turning redistributes the lateral footprint');
});

test('Spider planted feet remain fixed through forward, reverse and turning motion',()=>{
 for(const form of forms){
  let drive=newSilkDrive(),plants:SilkPlants|null=null,root={x:0,z:0,yaw:0},previous:{x:number;z:number;loaded:boolean}[]=[],fixedSamples=0;
  for(let k=0;k<240;k++){
   drive=stepSilkDrive(drive,dt,form,true,k<140?1:-1,k>60&&k<120?.7:0);
   root.yaw+=drive.yaw;const move=silkWorld(root.yaw,0,drive.z);root.x+=move.x;root.z+=move.z;
   const pose=sampleSilkWalk(drive,form,-1,0),support=plantSilk(pose,plants,root,()=>{
    const ahead=silkWorld(root.yaw,0,drive.speed*.14);return{x:root.x+ahead.x,z:root.z+ahead.z,yaw:root.yaw+drive.turn*.115};
   });plants=support.state;
   const next=[];
   for(let i=0;i<pose.lift.length;i++){
    const toe=sampleSilkLegJoints(pose,i)[3],local=silkWorld(root.yaw,toe[0],toe[2]),pt={x:root.x+local.x,z:root.z+local.z,loaded:support.loaded[i]};
    if(pt.loaded&&previous[i]?.loaded){assert.ok(Math.hypot(pt.x-previous[i].x,pt.z-previous[i].z)<.015,'stance foot must not slide with the root');fixedSamples++;}
    next.push(pt);
   }
   previous=next;
  }
  assert.ok(fixedSamples>100,'the run actually exercised repeated loaded supports');
 }
 const p=newSilkPose('robot',-1,0);p.lift[0]=.2;
 const support=plantSilk(p,null,{x:0,z:0,yaw:0});assert.deepEqual(support.loaded,[false,true]);
 const settled=settleSilk(p,{floor:-.033,pads:[.167,-.033],groups:[[],[],[]],muzzle:null,body:[]},support.loaded)!;
 assert.equal(silkLoaded('robot',settled.count),false,'a raised foot is not a support');
});

test('Spider T opens, alternates eight weapons, contracts and recovers without a long root rush',()=>{
 for(const form of forms){
  const a=sampleSpiderSilk('nip',.48,form,-1,0).pose,b=sampleSpiderSilk('nip',.66,form,-1,0).pose;
  assert.equal(a.spearStab.filter(x=>x>.9).length,4);assert.equal(b.spearStab.filter(x=>x>.9).length,4);
  for(let i=0;i<8;i++)assert.ok((a.spearStab[i]>.9)!==(b.spearStab[i]>.9),'second beat uses the other four weapons');
  const start=sampleSpiderSilk('nip',0,form,-1,0).pose,end=sampleSpiderSilk('nip',1,form,-1,0).pose;
  assert.deepEqual(end.spearFan,start.spearFan);assert.deepEqual(end.spearStab,start.spearStab);
  for(const k of ['drop','tilt','roll','dorsal','head','mouth','fang','arm','armYaw','armZ','spinner','spinnerY'] as const)assert.ok(Math.abs(end[k])<1e-10,`${k} returns to rest`);
  for(let k=0;k<=60;k++){
   const q=sampleSpiderSilk('nip',k/60,form,-1,0);assert.ok(Math.hypot(q.x,q.z)<.65);
   assert.deepEqual(sampleSpiderSilk('loop',k/60,form,-1,0),q,'O compatibility has the very same T choreography');
   assert.deepEqual(sampleSpiderSilk('nip',k/60,form,-1,0,true),q,'reduced camera motion never deletes attacks');
  }
 }
 assert.ok(Math.abs(sampleSpiderSilk('change',1,'beast',1,0).x)>2,'purpose-built evasive motion keeps its travel');
});

test('Spider actual dorsal spears move as separate mounted groups and return to their original meshes',()=>{
 const parts=getCharacterBlueprints('spider').filter(p=>p.name.startsWith('SpiderDorsalSpear_')&&Number(p.name.slice(p.name.lastIndexOf('_')+1))===49);
 assert.equal(parts.length,8);
 let displaced=0;
 for(const part of parts){
  const base=part.mechaPos,at=(t:number)=>{const o={x:base[0],y:base[1],z:base[2],rx:0,ry:0,rz:0};setSilkPart(sampleSpiderSilk('nip',t,'robot',-1,0).pose,part,o);return o;};
  const first=at(.48),second=at(.66),last=at(1);
  if(Math.hypot(first.x-second.x,first.y-second.y,first.z-second.z)>.5)displaced++;
  assert.ok(Math.hypot(last.x-base[0],last.y-base[1],last.z-base[2])<1e-7,'same mounted spear returns without a replacement');
  let prior=at(0);
  for(let k=1;k<=360;k++){const now=at(k/360);assert.ok(Math.hypot(now.x-prior.x,now.y-prior.y,now.z-prior.z)<.25,'no frame-sized teleport along a weapon path');prior=now;}
 }
 assert.equal(displaced,8,'both alternating groups have visibly different attack paths');
});

test('Spider raised abdomen and its mounted emitter share the same carried transform',()=>{
 const position:SilkPoint=[0,1.04,-2.38];
 const shell={name:'SpiderAbdomenShell_359',truckPos:position,mechaPos:position};
 const emitter={name:'SpiderSpinneretNozzle_120',truckPos:position,mechaPos:position};
 for(const move of ['nip','stake','weave'] as const)for(const t of [.2,.4,.48,.66,.77,.9]){
  const pose=sampleSpiderSilk(move,t,'beast',-1,0).pose;
  // The carried attachment point must remain identical through both coil and
  // recoil. The visible barrel may project from it, but cannot float away.
  pose.gripX=0;pose.spinnerYaw=0;
  const a={x:position[0],y:position[1],z:position[2],rx:0,ry:0,rz:0},b={...a};
  setSilkPart(pose,shell,a);setSilkPart(pose,emitter,b);
  assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<1e-9,'emitter stays attached to the abdomen during large coils');
 }
});

test('Spider full finisher fits actual posed meshes in portrait and landscape; manual and reduced motion retain priority',()=>{
 mock();
 for(const form of forms){
  const progress=form==='beast'?0:1,rig=createCybertronForge514Rig(true,progress,'spider'),root=new Group();root.add(rig.root);
  for(const phase of [0,.18,.48,.66,.77,1]){
   const pose=sampleSpiderSilk('nip',phase,form,-1,0).pose;rig.update(progress,{...dyn,signatureArticulation:pose});root.updateMatrixWorld(true);
   for(const aspect of [9/16,16/9]){
    const args={form,yaw:0,aspect,phase,side:-1 as const},points=rig.getSpiderSilkProjection(spiderSilkCameraDirections(args));
    const shot=sampleSpiderSilkCamera({...args,points})!;assert.ok(shot);
    const camera=new PerspectiveCamera(shot.fov,aspect,.1,150);camera.position.fromArray(shot.position);camera.lookAt(new Vector3(...shot.target));camera.updateMatrixWorld(true);
    assert.ok(points.every(p=>{const v=new Vector3(...p).project(camera);return Math.abs(v.x)<.96&&Math.abs(v.y)<.96;}),'weapons remain in frame throughout T');
    assert.equal(sampleSpiderSilkCamera({...args,points,manual:true}),null);
    assert.equal(sampleSpiderSilkCamera({...args,points,reduced:true})?.weight,0);
   }
  }
  rig.dispose();
 }
});
