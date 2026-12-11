import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Euler,Quaternion,Vector3,Group,Matrix4,Ray,Triangle} from 'three';
import {alloTransformCues,foldAllo,ALLO_SOLES} from './allosaurusBody';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {FORGE_STANDARD_TRANSFORM_DURATION_SEC} from './forgeKinematics';
import {createSmoothTransformProgressState,startSmoothAutoTransform,stepSmoothTransformProgress} from './smoothTransformInterpolator';
import {placeAllo} from '../engine/allosaurusMatch';
type V=[number,number,number];
function before(p:ReturnType<typeof getCharacterBlueprints>[number],f:number){
 const t=f*f*(3-2*f);
 const xyz=p.truckPos.map((x,i)=>(1-t)*x+t*p.mechaPos[i]) as V;
 const q=new Quaternion().setFromEuler(new Euler(...p.truckRot)).slerp(new Quaternion().setFromEuler(new Euler(...p.mechaRot)),t);
 const e=new Euler().setFromQuaternion(q);
 return {xyz,e:[e.x,e.y,e.z] as V,q};
}

test('Allosaurus phase windows are separate, and real hardware (rather than whole-model spin) makes large excursions',()=>{
 const p=new Map(getCharacterBlueprints('j_allosaurus').map(x=>[x.name,x]));
 const witnesses=[
  ['AlloMuscularAbdomen_244',80,.55],
  ['AlloBeastChestJaw_355',120,1.62],
  ['AlloBerserkerArm_406',80,.85],
  ['AlloChainsawTooth_346',85,1.01],
  ['AlloChainsawTooth_347',85,1.26],
  ['ShinGreaveGuard_Allo_560',85,.75],
 ] as const;
 for(const [id,aa,dd] of witnesses){
  const b=p.get(id)!;let maxA=0,maxD=0;
  for(let k=0;k<=160;k++){
   const f=k/160,x:V=[0,0,0],e:V=[0,0,0],v=before(b,f);
   foldAllo(b,f,x,e);
   const q=new Quaternion().setFromEuler(new Euler(...e));
   maxA=Math.max(maxA,q.angleTo(v.q)*180/Math.PI);
   maxD=Math.max(maxD,new Vector3(...x).distanceTo(new Vector3(...v.xyz)));
  }
  assert.ok(maxA>aa&&maxD>dd,`${id} measured ${maxA.toFixed(3)} degrees, ${maxD.toFixed(3)}m`);
 }
 assert.ok(alloTransformCues(.085).rock>.95&&alloTransformCues(.085).jaw===0);
 assert.ok(alloTransformCues(.25).doors>.95&&alloTransformCues(.25).tail===0);
 assert.ok(alloTransformCues(.56).jaw>.95&&alloTransformCues(.56).visor===0);
 assert.ok(alloTransformCues(.69).bladeL>.9&&alloTransformCues(.69).bladeR<.3);
 assert.ok(alloTransformCues(.83).bladeR>.95&&alloTransformCues(.83).bladeL<.5);
 assert.ok(alloTransformCues(.952).latch>.95);
 for(const b of p.values())for(const f of [0,1]){
  const x:V=[0,0,0],e:V=[0,0,0],v=before(b,f);foldAllo(b,f,x,e);
  assert.deepEqual(x,v.xyz,b.name);assert.deepEqual(e,v.e,b.name);
 }
});

test('Allosaurus auto fold keeps its 2.8s control, resolves same matrices after interruption/reversal, and supports real feet',()=>{
 assert.equal(FORGE_STANDARD_TRANSFORM_DURATION_SEC,2.8);
 const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};
 const root=new Group(),rig=createCybertronForge514Rig(true,0,'j_allosaurus');
 root.add(rig.root);
 const m=new Matrix4(),ids=new Map<string,number>();
 for(let i=0;i<2480;i++){const p=rig.readInspectionPart(i,m);if(p)ids.set(p.name,i);}
 const group=['AlloMuscularAbdomen_244','AlloBeastChestJaw_355','AlloBerserkerArm_406','AlloChainsawTooth_346','AlloOniBerserkerHelm_96',...ALLO_SOLES];
 let y=0;
 function frame(p:number,dpDtAbs:number){
  root.position.y=y;root.updateMatrixWorld(true);rig.update(p,{...dyn,dpDtAbs});
  const q=placeAllo(rig.getAllosaurusGeometry())!;y+=q.y;
  assert.ok(Number.isFinite(y)&&q.pads.some(y=>Math.abs(y-.023)<.002),'at least one true sole is on deck');
  return group.map(n=>{assert.ok(rig.readInspectionPart(ids.get(n)!,m));return m.toArray();});
 }
 const state=createSmoothTransformProgressState(0);
 const end=Number(FORGE_STANDARD_TRANSFORM_DURATION_SEC);
 const sample=(dir:0|1)=>{startSmoothAutoTransform(state,dir);const q=stepSmoothTransformProgress(state,dyn.dt,end);return q;};
 try{
  startSmoothAutoTransform(state,1);
  let v=stepSmoothTransformProgress(state,dyn.dt,end);
  while(v.progress<.465)v=stepSmoothTransformProgress(state,dyn.dt,end);
  const at=v.progress,fixture=frame(at,state.velocityAbs);
  for(let i=0;i<6;i++)assert.deepEqual(frame(at,0),fixture);
  const back=sample(0);
  frame(back.progress,state.velocityAbs);
  let v2=back;
  for(let i=0;i<17;i++)v2=stepSmoothTransformProgress(state,dyn.dt,end);
  assert.ok(v2.progress<at);
  assert.deepEqual(frame(at,0),fixture,'revisiting a physical progress point restores exact local matrices');
  const again=sample(1);assert.ok(again.progress>=v2.progress);
  let q=again;
  for(let i=0;i<Math.ceil(end/dyn.dt);i++){
    q=stepSmoothTransformProgress(state,dyn.dt,end);frame(q.progress,state.velocityAbs);
  }
  assert.equal(q.progress,1);
 }finally{rig.dispose();}
});

test('Allosaurus tail rail clears the actual engine, cheek and chest triangles at the discovered regressions',()=>{
 const rig=createCybertronForge514Rig(true,0,'j_allosaurus');
 const m=new Matrix4(),identities=new Map<string,number>();
 const opts={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};
 for(let i=0;i<2480;i++){const item=rig.readInspectionPart(i,m);if(item)identities.set(item.name,i);}
 const surfaces=(name:string)=>{
  const id=identities.get(name);assert.notEqual(id,undefined,name);
  const p=rig.readInspectionPart(id!,m)!;
  const a=p.geometry.getAttribute('position'),idx=p.geometry.getIndex();
  const n=idx?idx.count:a.count;
  const vi=(i:number)=>new Vector3().fromBufferAttribute(a,idx?idx.getX(i):i).applyMatrix4(m);
  const tt:Vector3[][]=[];
  for(let i=0;i<n;i+=3)tt.push([vi(i),vi(i+1),vi(i+2)]);
  return tt;
 };
 const ray=new Ray(),D=new Vector3(),H=new Vector3(),bary=new Vector3();
 const strikes=(a:Vector3[][],b:Vector3[][])=>a.some(verts=>verts.some((origin,i)=>{
  D.subVectors(verts[(i+1)%3],origin);const len=D.length();
  if(len<1e-8)return false;
  ray.set(origin,D.divideScalar(len));
  return b.some(([p,q,r])=>{
   if(!ray.intersectTriangle(p,q,r,false,H))return false;
   const t=origin.distanceTo(H);
   if(t<1e-5||t>len-1e-5)return false;
   Triangle.getBarycoord(H,p,q,r,bary);
   return Math.min(bary.x,bary.y,bary.z)>1e-5;
  });
 }));
 try{
  for(const [f,x,y] of [
   [.5,'AlloChainsawAxe_146','AlloBerserkerExhaust_129'],
   [.5,'AlloChainsawAxe_177','AlloBerserkerExhaust_101'],
   [.7,'AlloChainsawTooth_337','AlloMuscularAbdomen_199'],
   [.75,'AlloChainsawTooth_348','AlloOniBerserkerHelm_201'],
   [.75,'AlloChainsawAxe_216','AlloBeastChestJaw_310'],
   [.75,'AlloChainsawTooth_279','AlloBeastChestJaw_357'],
  ] as const){
   rig.update(f,opts);
   const a=surfaces(x),b=surfaces(y);
   assert.ok(!strikes(a,b)&&!strikes(b,a),f+' '+x+' × '+y);
  }
 }finally{rig.dispose();}
});
