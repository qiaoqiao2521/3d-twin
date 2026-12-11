import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {evaluateConservedPartPoseInPlace} from './forgeKinematics';
import {advanceDev,devGate,devGround,devPad,devToolPart,devTransportFloor,devWorld,earnDevPressure,isDevPart,newDevDrive,newDevPose,plantDev,
 sampleDevastatorHydraulics,sampleDevDrive,setDevPart,spendDevPressure,stepDevDrive,stepDevPressure,suppressDevRepeat,DEV_TUNE,
 type DevForm,type DevMove,type DevPlant,type DevPoint} from './devastatorHydraulics';
import {createCombatArenaState,resetCombatArena,resolveDevastatorTool,spendDevastatorRoller,stepCombatArena} from '../engine/cybertronCombatEngine';
import {devastatorToolDirections,sampleDevastatorToolCamera} from '../engine/devastatorToolCamera';
import {readFalconAxes} from './falconForgeActions';
import {readRhinoPointers,setRhinoPointerHold,type RhinoPointerHolds} from './rhinoForgeActions';
const dt=1/60,forms=['vehicle','robot'] as const;
const arena=()=>{const a=createCombatArenaState();resetCombatArena(a,0,0,false);return a;};
test('Devastator intercepts the role keys once without swallowing actual held direction or a canceled pointer',()=>{
 for(const k of 'JGX F VRTQUOLBCK'.replaceAll(' ','').split('')){
  assert.equal(suppressDevRepeat('devastator','Key'+k,true),true);
  assert.equal(suppressDevRepeat('devastator','Key'+k,false),false);
  assert.equal(suppressDevRepeat('superion','Key'+k,true),false);
 }
 assert.equal(suppressDevRepeat('devastator','KeyA',true),false);
 const p:RhinoPointerHolds={};setRhinoPointerHold(p,'right',1,true);setRhinoPointerHold(p,'right',2,true);
 setRhinoPointerHold(p,'right',1,false);assert.equal(readFalconAxes(new Set(),readRhinoPointers(p),true).turn,-1);
 setRhinoPointerHold(p,'right',2,false);assert.equal(readFalconAxes(new Set(),readRhinoPointers(p),true).turn,0);
});
test('Devastator keeps the 2,480 model-derived parts with one connected classical transport timing',()=>{
 const m=getCharacterBlueprints('devastator');
 assert.equal(m.length,2480);assert.ok(m.every(q=>isDevPart(q.name)));
 const links=m.filter(q=>q.name.startsWith('DevastatorCaterpillarTrackLink_'));
 assert.equal(links.length,260);assert.equal(m.filter(q=>q.name.startsWith('DevastatorDozerClevis_')).length,2);
 assert.equal(m.filter(q=>q.name.startsWith('DevMixerDrum_')).length,180);
 for(const p of [0,.14,.26,.35,.5,.6,.78,.91,1]){
  const pose=(q:typeof m[number])=>evaluateConservedPartPoseInPlace(q,p,[0,0,0],[0,0,0]).localT;
  assert.ok(m.every(q=>pose(q)===pose(m[0])),String(p));
 }
 for(const form of forms){
  assert.ok(links.some(q=>devPad(q,form)===0)&&links.some(q=>devPad(q,form)===1));
  assert.ok(m.some(q=>devToolPart(q,'press'))&&m.some(q=>devToolPart(q,'lever')));
 }
});
test('Devastator lays two signed closed tread runs around the existing rollers',()=>{
 const m=getCharacterBlueprints('devastator').filter(q=>q.name.startsWith('DevastatorCaterpillarTrackLink_')&&q.truckPos[0]<0);
 const pose=newDevPose('vehicle',0);
 for(const travel of [0,.15,1.7,-2.8,9.1]){
  pose.track=[travel,0];
  const q=m.map(b=>{
   const o={x:b.truckPos[0],y:b.truckPos[1],z:b.truckPos[2],rx:0,ry:0,rz:0};
   assert.ok(setDevPart(pose,b,o));return o;
  });
  assert.ok(q.filter(o=>o.y<.19).length>44);
  assert.ok(q.filter(o=>o.z>2.09).length>=9);
  assert.ok(q.filter(o=>o.z< -2.17).length>=9);
  assert.ok(q.every(o=>o.y>=.17&&o.y<=.87));
 }
 let a=newDevDrive();for(let i=0;i<60;i++)a=stepDevDrive(a,dt,'vehicle',true,0,1);
 assert.ok(a.left>.52&&a.right< -.52);
});
test('Devastator fixture pressure is independent of a target: no payload if either real support is missing, green T remains available',()=>{
 assert.ok(devGate('pump','vehicle',false,true,true,true,0,0));
 assert.ok(devGate('pump','vehicle',true,true,true,true,.70,0));
 assert.equal(devGate('press','vehicle',true,true,true,false,0,0),null);
 assert.equal(devGate('press','robot',true,true,true,false,0,0),null);
 assert.ok(devGate('roller','vehicle',true,true,true,false,0,100));
 assert.ok(devGate('roller','robot',true,true,true,false,0,99));
 assert.equal(earnDevPressure(0,1),0);
 const p=earnDevPressure(earnDevPressure(earnDevPressure(0,2),2),2);
 assert.equal(p,1);assert.ok(spendDevPressure('reposition',p)<.5);
 assert.equal(spendDevPressure('press',p),0);
 assert.ok(stepDevPressure(p,1,2.4,.6)<stepDevPressure(p,1,0,0)-.30);
 assert.equal(stepDevPressure(.02,1,2.4,.6),0);
 for(const form of forms){
  const basic=sampleDevastatorHydraulics('press',.64,form,-1,0,0),loaded=sampleDevastatorHydraulics('press',.64,form,-1,1,0);
  const high=sampleDevastatorHydraulics('press',.64,form,-1,1,1);
  assert.ok(loaded.pose.reach>basic.pose.reach+.25&&loaded.z>basic.z+.70);
  assert.ok(high.pose.reach<loaded.pose.reach-.70&&high.z<loaded.z-.6&&high.pose.toolY>loaded.pose.toolY+.16);
 }
});
test('Devastator coarse frames preserve each native pressure beat and a single exact contact sample',()=>{
 for(const move of Object.keys(DEV_TUNE) as DevMove[]){
  const beats:number[]=[];let current=0,done=false;
  for(let i=0;i<16&&!done;i++){
   const next=advanceDev(move,current,.77,beats.length);
   current=next.t;done=next.done;if(next.beat)beats.push(next.u);
  }
  assert.deepEqual(beats,DEV_TUNE[move].beats,move);assert.equal(done,true);
 }
});
test('Devastator correct per-foot signed world anchor is stable at low pose, and wrong support cannot award pressure',()=>{
 const base={x:0,z:0,yaw:.25};
 const p=newDevPose('robot',0),a=plantDev(p,null,base);
 assert.deepEqual(a.loaded,[true,true]);
 const q=newDevPose('robot',0),root={x:.08,z:.10,yaw:.31},b=plantDev(q,a.state,root);
 for(const i of [0,1] as const){
  const o=q.offset[i],w=devWorld(root.yaw,(i===0?-1.24:1.24)+o[0],.1+o[2]),target=b.state!.anchor[i]!;
  assert.ok(Math.abs(w.x+root.x-target.x)<1e-8&&Math.abs(w.z+root.z-target.z)<1e-8);
 }
 const support=devGround(p,{floor:.02,pads:[.02,.03],partPoints:[],body:[]},[true,false],[0,0])!;
 assert.equal(support.count,1);assert.equal(earnDevPressure(.46,support.count),.46);
});
test('Devastator engine requires mounted geometry and two supports for every physical outcome; no air cone',()=>{
 const a=arena(),d=a.drones[0];d.x=-.65;d.y=2.9;d.z=3.7;
 const p:DevPoint=[d.x,d.y,d.z],miss:DevPoint=[5,5,7],b=structuredClone(d);
 for(const key of ['chisel','lever','press','roller'] as const){
  assert.equal(resolveDevastatorTool(a,key,[p,p,p],0,.9,0,1),null);
  assert.equal(resolveDevastatorTool(a,key,[miss,miss,miss],0,.9,0,2),null);
 }
 assert.equal(resolveDevastatorTool(a,'chisel',[p,p,p],0,.9,0,2),d.id);
 assert.deepEqual(d,b);assert.equal(a.overdrive01,37);
 assert.equal(resolveDevastatorTool(a,'press',[p,p,p],0,1,0,2),d.id);
 assert.ok(d.hp<b.hp||d.shield<b.shield);
 assert.equal(spendDevastatorRoller(a),false);a.overdrive01=100;
 assert.equal(spendDevastatorRoller(a),true);assert.equal(spendDevastatorRoller(a),false);
});
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
test('Devastator exact composed tool/support and portrait fit in both modes without camera steering the outcome',()=>{
 (globalThis as any).document??={createElement:()=>({getContext:()=>null})};
 for(const form of forms){
  const k=form==='robot'?1:0,rig=createCybertronForge514Rig(true,k,'devastator'),pivot=new Group();
  pivot.add(rig.root);let bias:[number,number]=[0,0],p=newDevPose(form,0);
  for(let i=0;i<30;i++){
   p=sampleDevastatorHydraulics('press',.64,form,-1,1,0,true).pose;p.bias=bias;p.probe=i===29?'press':undefined;
   pivot.updateMatrixWorld(true);rig.update(k,{...dyn,signatureArticulation:p});
   const g=rig.getDevastatorGeometry(),con=devGround(p,g,[true,true],bias)!;
   pivot.position.y+=con.dy;bias=con.next;
  }
  const g=rig.getDevastatorGeometry();assert.ok(g.partPoints.length>200&&g.body.length>=3&&g.pads.every(Number.isFinite));
  const params={yaw:0,aspect:9/16,form,link:0,phase:.64,side:-1 as const},points=rig.getDevastatorProjection(devastatorToolDirections(params));
  const q=sampleDevastatorToolCamera({...params,points,hit:{center:[-.65,2.4,3.9],radius:.9}})!;
  assert.ok(q);const c=new PerspectiveCamera(q.fov,params.aspect,.05,100);
  c.position.fromArray(q.position);c.lookAt(new Vector3(...q.target));c.updateMatrixWorld(true);
  for(const v of points){const a=new Vector3(...v).project(c);assert.ok(Math.abs(a.x)<.96&&Math.abs(a.y)<.96);}
  assert.equal(sampleDevastatorToolCamera({...params,points,manual:true}),null);
  assert.equal(sampleDevastatorToolCamera({...params,points,reduced:true})?.weight,0);
  for(const phase of [0,1])assert.deepEqual(sampleDevastatorToolCamera({...params,points,phase,side:-1}),
    sampleDevastatorToolCamera({...params,points,phase,side:1}));
  rig.dispose();
 }
});

test('Devastator samples real stock R charging and T impact in both forms; a wrong heading never fabricates contact',()=>{
 (globalThis as any).document??={createElement:()=>({getContext:()=>null})};
 for(const [form,heading,expected] of [['vehicle',-.42,3],['vehicle',-.20,null],['robot',-.92,2],['robot',-.52,null]] as const){
  const a=arena(),p=form==='vehicle'?0:1,rig=createCybertronForge514Rig(true,p,'devastator'),pivot=new Group(),root=new Group();root.add(pivot);pivot.add(rig.root);
  let clock=0,y=0,x=0,z=0,yaw:number=heading,power=0,duration=0,i=0,level=0,bias:[number,number]=[0,0],plant:DevPlant|null=null;
  let hit:number|null=null,answered=false;
  const actual:number[]=[];
  for(let k=-24;k<200;k++){
   clock=Math.max(0,k*dt);
   const move=k<0?'idle':k<=87?'pump':k<90?'idle':'press';
   if(k===90){i=0;duration=0;level=power;power=spendDevPressure('press',power);}
   const advance=(move==='idle')?null:advanceDev(move,duration,dt,i);
   const poseAt=(u:number)=>move==='idle'?null:sampleDevastatorHydraulics(move,u,form,-1,move==='press'?level:0,0);
   const f=advance?poseAt(advance.u):null,pose=f?.pose??sampleDevDrive(newDevDrive(),form,0);
   if(advance&&f){
    duration=advance.t;if(advance.beat)i++;
    const d=devWorld(heading,f.x,f.z);x=d.x;z=d.z;yaw=heading+f.yaw;
    pose.track=[f.z+(yaw-heading)*1.28,f.z-(yaw-heading)*1.28];
   }
   if(move==='press'&&advance?.beat)pose.probe='press';
   const load=plantDev(pose,plant,{x,z,yaw},()=>{
    const q=poseAt(Math.min(1,(advance?.u??0)+.15));if(!q)return {x,z,yaw};
    const w=devWorld(heading,q.x,q.z);return {x:w.x,z:w.z,yaw:heading+q.yaw};
   });
   plant=load.state;pose.bias=bias;
   root.position.set(x,0,z);root.rotation.y=yaw;pivot.position.y=y;root.updateMatrixWorld(true);
   rig.update(p,{...dyn,elapsedSec:clock,signatureArticulation:pose});
   const g=rig.getDevastatorGeometry(),support=devGround(pose,g,load.loaded,bias)!;assert.ok(support);
   y+=support.dy;bias=support.next;
   const body=g.body.map(b=>({min:[b.min[0],b.min[1]+support.dy,b.min[2]] as DevPoint,max:[b.max[0],b.max[1]+support.dy,b.max[2]] as DevPoint}));
   if(k<0)continue;
   if(move==='idle')power=stepDevPressure(power,dt,0,0);
   if(advance?.beat&&move==='pump'){
    assert.equal(support.count,2);power=earnDevPressure(power,support.count);actual.push(power);
    assert.equal(a.overdrive01,25,'no pre-emptive target mark, damage, or overload');
   }
   if(advance?.beat&&move==='press'){
    assert.equal(support.count,2);assert.ok(g.partPoints.length>50);
    hit=resolveDevastatorTool(a,'press',g.partPoints.map(([x,y,z])=>[x,y+support.dy,z]),clock,level,0,support.count);
    answered=true;break;
   }
   stepCombatArena(a,dt,clock,x,y,z,false,false,yaw,z,false,undefined,false,undefined,undefined,body);
  }
  assert.deepEqual(actual,[.34,.68,1]);
  assert.ok(answered);
  assert.equal(hit,expected,`${form} yaw=${heading}`);
  rig.dispose();
 }
});


test('Devastator composed continuous morph always clears the floor without granting fake support',()=>{
 (globalThis as any).document??={createElement:()=>({getContext:()=>null})};
 const rig=createCybertronForge514Rig(true,0,'devastator'),root=new Group();root.add(rig.root);
 let y=0,min=Infinity;
 for(let k=0;k<=64;k++){
  const p=k/64;root.position.y=y;root.updateMatrixWorld(true);
  rig.update(p,{...dyn,elapsedSec:k/20,walkAmplitude:0});
  const g=rig.getDevastatorGeometry();
  assert.ok(Number.isFinite(g.floor),String(p));min=Math.min(min,g.floor-y);
  assert.deepEqual(g.pads,[Infinity,Infinity]);
  const d=devTransportFloor(g.floor);y+=d;
  assert.ok(Math.abs(g.floor+d-.022)<1e-10);
 }
 assert.ok(min<-.12,'repro of the uncorrected raw floor clip');
 rig.dispose();
});
