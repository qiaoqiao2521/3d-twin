import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Box3,Matrix4,Vector3,type Object3D} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {placeRaptor} from '../engine/velociraptorMatch';
import {sampleRaptorMove} from './velociraptorActions';

const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};
test('Raptor native visible optics, independent Digit II and load toes have distinct material slots and clear anatomy',()=>{
 const bp=getCharacterBlueprints('j_velociraptor'),names=new Set(bp.map(p=>p.name));
 assert.equal(bp.length,2480);assert.equal(names.size,2480);
 for(const i of [260,261,280,332])assert.ok(names.has('RaptorReverseBlade_'+i));
 assert.ok(names.has('ShinGreaveGuard_Raptor_552')&&names.has('ShinGreaveGuard_Raptor_553'));
 const r=createCybertronForge514Rig(true,0,'j_velociraptor');
 try{
  r.update(0,{...dyn,signatureArticulation:sampleRaptorMove('register','beast',-1,true,0).pose});
  const snapped=r.snapshotVelociraptorInspection()!;
  const b=new Map(snapped.parts.map(p=>[p.name,p]));
  const tip=(name:string)=>{
   const p=b.get(name)!,g=snapped.geometry.get(p.geometryKey)!,a=g.getAttribute('position'),mat=new Matrix4().fromArray(p.matrix),v=new Vector3();
   return Math.min(...Array.from({length:a.count},(_,i)=>v.fromBufferAttribute(a,i).applyMatrix4(mat).y));
  };
  const ground=placeRaptor(r.getVelociraptorGeometry())!;
  for(const [tooth,pad] of [[260,552],[261,553]]){
   assert.ok(tip('RaptorReverseBlade_'+tooth)-tip('ShinGreaveGuard_Raptor_'+pad)>.16);
  }
  assert.ok(ground.pads.every(p=>Math.abs(p-.022)<.001));
  snapped.dispose();
 }finally{r.dispose();}
});

test('Raptor identities and real geometry persist in both folds and sharp action; no alternate root solids',()=>{
 const r=createCybertronForge514Rig(true,0,'j_velociraptor');
 const seen=new Map<number,{name:string;geo:string;mat:string;scale:number[]}>();
 const v=new Vector3(),m=new Matrix4();
 const pseq=Array.from({length:33},(_,i)=>i/32);
 function prove() {
  const s=r.snapshotVelociraptorInspection()!;
  try{
   assert.equal(s.parts.length,2480);
   let rootMesh=0;
   r.root.traverse((o:Object3D)=>{if('isMesh' in o&&o.isMesh){assert.equal(o.visible,true);rootMesh+=('count' in o)?Number(o.count):1;}});
   assert.equal(rootMesh,s.parts.length);
   const used=new Set<number>();
   for(const p of s.parts){
    assert.ok(!used.has(p.id),p.name);used.add(p.id);m.fromArray(p.matrix);
    const a=s.geometry.get(p.geometryKey)!.getAttribute('position');
    const bounds=new Box3();
    for(let k=0;k<a.count;k++)bounds.expandByPoint(v.fromBufferAttribute(a,k).applyMatrix4(m));
    assert.ok(Number.isFinite(bounds.min.x)&&bounds.max.distanceTo(bounds.min)>.006,p.name);
    const scale=[0,4,8].map(k=>Math.hypot(...p.matrix.slice(k,k+3)));
    const old=seen.get(p.id);
    if(old){
     assert.ok(old.name===p.name&&old.geo===p.geometryKey&&old.mat===p.materialKey,p.name);
     assert.ok(scale.every((v,k)=>Math.abs(old.scale[k]-v)<2e-5),p.name);
    }else seen.set(p.id,{name:p.name,geo:p.geometryKey,mat:p.materialKey,scale});
   }
  }finally{s.dispose();}
 }
 try{
  [...pseq,...pseq.slice().reverse()].forEach((p,i)=>{r.update(p,{...dyn,elapsedSec:i*.10});prove();});
  for(const form of ['beast','robot'] as const){
   for(const move of ['slice','cross','low','tuck','retreat','up','down','exchange'] as const){
    const pose=sampleRaptorMove(move,form,-1,true,.56).pose;
    r.update(Number(form==='robot'),{...dyn,signatureArticulation:pose});
    prove();assert.ok(placeRaptor(r.getVelociraptorGeometry())?.pads.some(p=>Math.abs(p-.022)<.001));
   }
  }
  r.setCharacter('j_dilophosaurus');assert.equal(r.snapshotVelociraptorInspection(),null);
 }finally{r.dispose();}
});
