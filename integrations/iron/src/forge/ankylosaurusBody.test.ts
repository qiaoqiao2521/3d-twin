import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Box3,Matrix4,Vector3,type Object3D} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {ANKYLO_SOLES,ANKYLO_OPTICS,ANKYLO_KNOBS} from './ankylosaurusBody';
import {idleAnkylo,poseAnkylo,restAnkylo} from './ankylosaurusActions';
import {placeAnkylo} from '../engine/ankylosaurusMatch';
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};

test('Ankylosaurus native paired terminal geometry, short skull and separate real feet remain visible',()=>{
 const bp=getCharacterBlueprints('j_ankylosaurus'),m=new Map(bp.map(p=>[p.name,p]));
 assert.equal(bp.length,2480);assert.equal(m.size,2480);
 assert.ok(bp.every(p=>p.baseScale.every(x=>Number.isFinite(x)&&x>=.22)));
 for(const n of ANKYLO_OPTICS)assert.equal(m.get(n)?.geoKind,'ankyloOptic',n);
 for(const n of ANKYLO_SOLES)assert.equal(m.get(n)?.geoKind,'ankyloFootTread',n);
 const [L,R]=ANKYLO_KNOBS.map(n=>m.get(n)!);
 assert.notEqual(L.geoKind,R.geoKind);
 assert.ok(L.truckPos[0]<-.21&&R.truckPos[0]>.21&&L.truckPos[2]<-3.70);
 const rig=createCybertronForge514Rig(true,0,'j_ankylosaurus');
 try{
  for(const form of ['beast','robot'] as const){
   rig.update(Number(form==='robot'),{...dyn,signatureArticulation:idleAnkylo(form,-1,true,restAnkylo())});
   const g=placeAnkylo(rig.getAnkylosaurusGeometry())!;
   assert.ok(g.pads.filter(Number.isFinite).length===(form==='beast'?4:2));
   assert.ok(g.pads.filter(Number.isFinite).every(p=>Math.abs(p-.023)<.002));
  }
 }finally{rig.dispose();}
});

test('All 2480 Ankylosaurus opaque identifiers, model/material bindings and scale persist in forward, reverse and action',()=>{
 const r=createCybertronForge514Rig(true,0,'j_ankylosaurus');
 const records=new Map<number,{name:string;geo:string;mat:string;scale:number[]}>();
 const v=new Vector3(),m=new Matrix4();
 function prove(){
  const s=r.snapshotAnkylosaurusInspection()!;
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
  for(const f of ['beast','robot'] as const)for(const a of ['plant','ram','brace','chisel','cover','sidle','withdraw','double'] as const){
   r.update(Number(f==='robot'),{...dyn,signatureArticulation:poseAnkylo(a,f,-1,true,.68,.89).pose});prove();
  }
  r.setCharacter('j_stegosaurus');assert.equal(r.snapshotAnkylosaurusInspection(),null);
 }finally{r.dispose();}
});
