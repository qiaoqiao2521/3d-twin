import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Matrix4,Vector3,Quaternion} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {sampleSpiderTransform,spiderTransformCarrier} from './heroTransformPaths';
type V=[number,number,number];
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};

test('Spider transforms by coherent leg carriers and separate body roles, with exact original endpoints',()=>{
 const bps=getCharacterBlueprints('spider'),out:V=[0,0,0],rot:V=[0,0,0],phases=new Map<string,number>();
 for(const b of bps){
  for(const p of [0,1]){sampleSpiderTransform(b,p,out,rot);assert.deepEqual(out,p?b.mechaPos:b.truckPos,b.name);assert.deepEqual(rot,p?b.mechaRot:b.truckRot,b.name);}
  const key=spiderTransformCarrier(b),t=sampleSpiderTransform(b,.35,out,rot);
  if(phases.has(key))assert.equal(t,phases.get(key),`${key} has inconsistent part phases`);else phases.set(key,t);
 }
 const legs=[0,1,2,3].map(i=>phases.get(`leg-L-${i}`)!);
 assert.ok(legs[0]>legs[2]&&legs[2]>legs[1]&&legs[1]>legs[3],'successive support pairs should retract in their authored order');
 assert.ok(legs[0]-legs[3]>.3,'the eight legs must not share one whole-body lerp');
 assert.equal(phases.get('prosoma-crown'),0,'crown waits for the chest opening');
 assert.ok(phases.get('standing-leg--1')!>phases.get('abdomen-chest')!,'standing supports deploy before the abdomen locks');
});

test('Spider preserves every actual instance and dimension; reversals cannot accumulate a second gait, physics pose or filter',()=>{
 const rig=createCybertronForge514Rig(true,0,'spider'),bps=getCharacterBlueprints('spider'),m=new Matrix4(),v=new Vector3(),scale=new Vector3(),q=new Quaternion();
 const source=new Map<number,{geometry:unknown;material:unknown}>(),capture=()=>bps.map(b=>{rig.readInspectionPart(b.id,m);return m.toArray();});
 try{
  for(const p of [0,.12,.25,.5,.75,.92,1,.5,.25,0]){
   rig.update(p,dyn);assert.equal(rig.totalPartCount,2480);
   for(const b of bps){const part=rig.readInspectionPart(b.id,m)!;assert.ok(part);assert.equal(part.name,b.name);
    const old=source.get(b.id);if(old){assert.equal(part.geometry,old.geometry);assert.equal(part.material,old.material);}else source.set(b.id,part);
    m.decompose(v,q,scale);assert.ok(scale.toArray().every((v,i)=>Math.abs(v-b.baseScale[i])<3e-6),`${b.name} scaled at ${p}`);
    const out:V=[0,0,0],rot:V=[0,0,0];sampleSpiderTransform(b,p,out,rot);assert.ok(v.distanceTo(new Vector3(...out))<2e-6,`${b.name} acquired a second transform at ${p}`);
   }
  }
  rig.update(.47,dyn);const expected=capture();
  for(const p of [.12,.9,1,.2])rig.update(p,{...dyn,elapsedSec:14,walkAmplitude:1,walkPhaseRad:2,dt:1/24});
  rig.update(.47,{...dyn,elapsedSec:31,dt:1/144,solverKernel:'curl_noise'});assert.deepEqual(capture(),expected);
 }finally{rig.dispose();}
});
