import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Box3,Matrix4,Vector3,type Object3D} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {SPINO_LEGS,SPINO_OPTICS} from './spinosaurusBody';
import {idleSpino,poseSpino,restSpino} from './spinosaurusActions';
import {placeSpino} from '../engine/spinosaurusMatch';

const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};
test('Spinosaurus physical single sail, vertically deep taper and bilateral stance do not depend on glow or decorative part density',()=>{
 const bp=getCharacterBlueprints('j_spinosaurus'),m=new Map(bp.map(p=>[p.name,p]));
 assert.equal(bp.length,2480);assert.equal(m.size,2480);
 assert.ok(bp.every(p=>p.baseScale.every(x=>Number.isFinite(x)&&x>=.22)));
 for(const n of SPINO_OPTICS)assert.equal(m.get(n)?.geoKind,'spinoOptic');
 for(const n of SPINO_LEGS)assert.equal(m.get(n)?.geoKind,'spinoFoot');
 const sail=bp.filter(p=>p.geoKind==='spinoSailPanel');
 assert.ok(Math.max(...sail.map(p=>p.truckPos[1]))-Math.min(...sail.map(p=>p.truckPos[1]))>1.5);
 assert.ok(sail.every(p=>Math.abs(p.truckPos[0])<.10)&&sail.some(p=>p.mechaPos[0]>.9)&&sail.some(p=>p.mechaPos[0]<-.9));
 const tail=bp.filter(p=>p.geoKind==='spinoHydroFluke');
 const depth=tail.filter(p=>p.truckPos[2]<-2&&p.truckPos[2]>-3.6);
 assert.ok(Math.max(...depth.map(p=>p.truckPos[1]))-Math.min(...depth.map(p=>p.truckPos[1]))>.91);
 assert.ok(Math.max(...depth.map(p=>Math.abs(p.truckPos[0])))<.20);
 const r=createCybertronForge514Rig(true,0,'j_spinosaurus');
 try{
  for(const form of ['beast','robot'] as const){
   r.update(Number(form==='robot'),{...dyn,signatureArticulation:idleSpino(form,-1,true,restSpino())});
   const g=placeSpino(r.getSpinosaurusGeometry())!;
   assert.ok(g.pads.every(p=>Math.abs(p-.024)<.001),`${form} ${g.pads}`);
  }
 }finally{r.dispose();}
});

test('Spinosaurus keeps full-root opaque ID, attachments and scales in both fold directions and active attacks',()=>{
 const r=createCybertronForge514Rig(true,0,'j_spinosaurus');
 const seen=new Map<number,{name:string;geo:string;mat:string;scale:number[]}>();
 const v=new Vector3(),m=new Matrix4();
 function inspect(){
  const snap=r.snapshotSpinosaurusInspection()!;
  try{
   assert.equal(snap.parts.length,2480);
   let count=0;r.root.traverse((o:Object3D)=>{if('isMesh' in o&&o.isMesh){assert.ok(o.visible);count+=('count' in o)?Number(o.count):1;}});
   assert.equal(count,2480);
   const ids=new Set<number>();
   for(const p of snap.parts){
    assert.ok(!ids.has(p.id));ids.add(p.id);
    const g=snap.geometry.get(p.geometryKey)!,a=g.getAttribute('position'),bounds=new Box3();m.fromArray(p.matrix);
    for(let k=0;k<a.count;k++)bounds.expandByPoint(v.fromBufferAttribute(a,k).applyMatrix4(m));
    assert.ok(Number.isFinite(bounds.min.x)&&bounds.max.distanceTo(bounds.min)>.008,p.name);
    const scale=[0,4,8].map(k=>Math.hypot(...p.matrix.slice(k,k+3)));
    const old=seen.get(p.id);
    if(old){assert.ok(old.name===p.name&&old.geo===p.geometryKey&&old.mat===p.materialKey,p.name);
     assert.ok(scale.every((v,k)=>Math.abs(v-old.scale[k])<1.5e-5),p.name);}
    else seen.set(p.id,{name:p.name,geo:p.geometryKey,mat:p.materialKey,scale});
   }
  }finally{snap.dispose();}
 }
 try{
  const ps=Array.from({length:33},(_,i)=>i/32);
  [...ps,...ps.slice().reverse()].forEach((p,k)=>{r.update(p,{...dyn,elapsedSec:k*.1});inspect();});
  for(const form of ['beast','robot'] as const)for(const action of ['moor','ebb','shear','snap','fold','ferry','recede','deep','flood'] as const){
   const u=action==='ebb'?.64:action==='flood'?.43:action==='shear'?.61:.53;
   r.update(Number(form==='robot'),{...dyn,signatureArticulation:poseSpino(action,form,-1,true,u).pose});inspect();
  }
  r.setCharacter('b_crocodile');assert.equal(r.snapshotSpinosaurusInspection(),null);
 }finally{r.dispose();}
});
