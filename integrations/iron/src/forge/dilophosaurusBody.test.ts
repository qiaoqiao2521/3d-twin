import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Box3,Matrix4,Vector3,type Object3D} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {DILO_SOLES,DILO_EYES} from './dilophosaurusBody';
import {idleDilo,poseDilo,restDilo} from './dilophosaurusActions';
import {placeDilo} from '../engine/dilophosaurusMatch';
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};

test('Dilophosaurus native paired crowns, soles and eyes keep their real shape',()=>{
 const bp=getCharacterBlueprints('j_dilophosaurus'),m=new Map(bp.map(p=>[p.name,p]));
 assert.equal(bp.length,2480);assert.equal(m.size,2480);
 assert.ok(bp.every(p=>p.baseScale.every(x=>Number.isFinite(x)&&x>=.22)));
 for(const n of DILO_EYES)assert.equal(m.get(n)?.geoKind,'diloEye',n);
 for(const n of DILO_SOLES)assert.equal(m.get(n)?.geoKind,'diloToe',n);
 assert.ok(bp.filter(p=>p.name.startsWith('DilophoTwinMoonCrest_')).some(p=>p.truckPos[1]>3.05));
 assert.equal(bp.filter(p=>p.name.startsWith('DilophoIronFan_L_')).length,180);
 assert.equal(bp.filter(p=>p.name.startsWith('DilophoIronFan_R_')).length,180);
 const rig=createCybertronForge514Rig(true,0,'j_dilophosaurus');
 try{
  for(const form of ['beast','robot'] as const){
   rig.update(Number(form==='robot'),{...dyn,signatureArticulation:idleDilo(form,-1,false,restDilo())});
   const g=placeDilo(rig.getDilophosaurusGeometry())!;
   assert.ok(g.pads.filter(Number.isFinite).length===2);
   assert.ok(g.pads.filter(Number.isFinite).every(p=>Math.abs(p-.023)<.002));
  }
 }finally{rig.dispose();}
});

test('All 2480 Dilophosaurus opaque identifiers, model/material bindings and scale persist in forward, reverse and action',()=>{
 const r=createCybertronForge514Rig(true,0,'j_dilophosaurus');
 const records=new Map<number,{name:string;geo:string;mat:string;scale:number[]}>();
 const v=new Vector3(),m=new Matrix4();
 function prove(){
  const s=r.snapshotDilophosaurusInspection()!;
  try{
   assert.equal(s.parts.length,2480);let total=0;
   r.root.traverse((o:Object3D)=>{if('isMesh' in o&&o.isMesh){assert.ok(o.visible);total+=('count' in o)?Number(o.count):1;}});
   assert.equal(total,2480);const ids=new Set<number>();
   for(const p of s.parts){
    assert.ok(!ids.has(p.id));ids.add(p.id);
    const g=s.geometry.get(p.geometryKey)!,a=g.getAttribute('position'),b=new Box3();m.fromArray(p.matrix);
    for(let i=0;i<a.count;i++)b.expandByPoint(v.fromBufferAttribute(a,i).applyMatrix4(m));
    assert.ok(Number.isFinite(b.min.x)&&b.max.distanceTo(b.min)>.01,p.name);
    const scale=[0,4,8].map(k=>Math.hypot(...p.matrix.slice(k,k+3))),old=records.get(p.id);
    if(old){
     assert.ok(old.name===p.name&&old.geo===p.geometryKey&&old.mat===p.materialKey,p.name);
     assert.ok(scale.every((v,i)=>Math.abs(v-old.scale[i])<2e-5),p.name);
    }else records.set(p.id,{name:p.name,geo:p.geometryKey,mat:p.materialKey,scale});
   }
  }finally{s.dispose();}
 }
 try{
  const stages=Array.from({length:33},(_,i)=>i/32);
  [...stages,...stages.slice().reverse()].forEach((p,i)=>{r.update(p,{...dyn,elapsedSec:i*.1});prove();});
  for(const f of ['beast','robot'] as const)for(const a of ["veil","snap","cross","jab","slash","screen","sidestep","finale"] as const){
   r.update(Number(f==='robot'),{...dyn,signatureArticulation:poseDilo(a,f,-1,false,.68).pose});prove();
  }
  // Regression: root may be travelling only laterally while forward motion is still zero.
  for(const f of ['beast','robot'] as const)for(const side of [-1,1] as const)
   for(const [move,u] of [['cross',.15],['finale',.50]] as const){
    r.update(Number(f==='robot'),{...dyn,signatureArticulation:poseDilo(move,f,side,false,u).pose});prove();
   }
  r.setCharacter('j_stegosaurus');assert.equal(r.snapshotDilophosaurusInspection(),null);
 }finally{r.dispose();}
});

test('Dilophosaurus robot quick clamp keeps each loaded sole on its legitimate 60Hz contact',()=>{
 const rig=createCybertronForge514Rig(true,1,'j_dilophosaurus'),root=rig.root;
 const before=new Map<string,{x:number;z:number;loaded:boolean}>();
 let height=0,max=0,maximumSwing=0,count=0;
 try{
  for(let i=0;i<=54;i++){
   const u=Math.min(1,i/60/.89),q=poseDilo('snap','robot',-1,false,u);
   root.position.set(q.x,height,q.z);root.updateMatrixWorld(true);
   rig.update(1,{...dyn,elapsedSec:i/60,signatureArticulation:q.pose});
   const ground=placeDilo(rig.getDilophosaurusGeometry())!;
   height+=ground.y;
   const s=rig.snapshotDilophosaurusInspection()!;
   try{
    for(const p of s.parts){
     const k=DILO_SOLES.indexOf(p.name as typeof DILO_SOLES[number]);if(k<0)continue;
     const row={x:p.matrix[12],z:p.matrix[14],loaded:ground.pads[k]<.058&&q.pose.feetY[k]<.009};
     const prev=before.get(p.name);
     if(prev){
      const delta=Math.hypot(row.x-prev.x,row.z-prev.z);
      if(row.loaded&&prev.loaded){max=Math.max(max,delta);count++;}
      else maximumSwing=Math.max(maximumSwing,delta);
     }
     before.set(p.name,row);
    }
   }finally{s.dispose();}
  }
  assert.ok(count>45&&max<.046,`loaded sole jump ${max} m over ${count} pairs`);
  assert.ok(maximumSwing<.59,`unloaded sole jumped ${maximumSwing} m over 1/60 s`);
 }finally{rig.dispose();}
});
