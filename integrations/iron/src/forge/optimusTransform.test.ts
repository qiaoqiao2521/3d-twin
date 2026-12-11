import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Matrix4,Vector3,Quaternion,Euler,Box3,Ray,Triangle,MeshPhysicalMaterial} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {isOptimusSword,sampleOptimusTransform,OPTIMUS_STOWED_HILT} from './heroTransformPaths';

const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};
const points=[0,.12,.25,.5,.75,.92,1,.75,.25,0];
type V=[number,number,number];

test('Forge batches keep enamel, bare piston, sleeve and tread distinct even with clearcoat disabled',()=>{
 const rig=createCybertronForge514Rig(true,1,'optimus'),bps=getCharacterBlueprints('optimus');
 const surface=(accept:(p:typeof bps[number])=>boolean)=>{
   const material=rig.readInspectionPart(bps.find(accept)!.id,new Matrix4())!.material;
   assert.ok(material instanceof MeshPhysicalMaterial);return material;
 };
 try{
   const paint=surface(p=>p.matKey==='crimsonFlameCoat'),steel=surface(p=>p.geoKind==='hydraulicInnerRod');
   const joint=surface(p=>p.geoKind==='hydraulicOuterBarrel'),tread=surface(p=>p.geoKind==='tireTreadRing');
   const zones=[paint,steel,joint,tread];
   assert.ok(zones.every(m=>m.clearcoat===0&&m.normalMap));
   assert.equal(new Set(zones.map(m=>m.normalMap)).size,4);
   assert.ok(steel.metalness>.9 && tread.metalness<.1 && steel.metalness>joint.metalness && joint.metalness>paint.metalness);
   assert.ok(tread.roughness-joint.roughness>.25 && joint.roughness-paint.roughness>.18);
 }finally{rig.dispose();}
});

test('Optimus uses the same 2480 visible meshes, material bindings and full dimensions throughout the authored fold',()=>{
 const rig=createCybertronForge514Rig(true,0,'optimus'),bps=getCharacterBlueprints('optimus'),m=new Matrix4(),q=new Quaternion(),v=new Vector3(),scale=new Vector3();
 const identities=new Map<number,{name:string;geometry:unknown;material:unknown}>();
 try{
  assert.equal(bps.length,2480);
  for(const p of points){
   rig.update(p,dyn);assert.equal(rig.totalPartCount,2480);
   for(const bp of bps){
    const item=rig.readInspectionPart(bp.id,m)!;assert.ok(item,bp.name);assert.equal(item.name,bp.name);
    const previous=identities.get(bp.id);
    if(previous){assert.equal(item.geometry,previous.geometry,bp.name);assert.equal(item.material,previous.material,bp.name);}
    else identities.set(bp.id,item);
    m.decompose(v,q,scale);assert.ok(scale.toArray().every((a,i)=>Math.abs(a-bp.baseScale[i])<3e-6),`${bp.name} changed scale at ${p}`);
    const expected:V=[0,0,0],rotation:V=[0,0,0];sampleOptimusTransform(bp,p,expected,rotation);
    assert.ok(v.distanceTo(new Vector3(...expected))<2e-6,`${bp.name} acquired a second position transform at ${p}`);
    const target=new Quaternion().setFromEuler(new Euler(...rotation));assert.ok(Math.abs(q.dot(target))>1-2e-6,`${bp.name} acquired a second rotation at ${p}`);
   }
   rig.root.traverse(o=>{if('isInstancedMesh' in o&&o.isInstancedMesh)assert.ok(o.visible,'a main mesh batch was hidden');});
  }
 }finally{rig.dispose();}
});

test('The full Optimus sword stays one rigid assembly while leaving the chassis and docking to the wrist',()=>{
 const rig=createCybertronForge514Rig(true,0,'optimus'),bps=getCharacterBlueprints('optimus').filter(isOptimusSword),m=new Matrix4(),base=new Matrix4(),relative=new Matrix4();
 const expected=new Map<number,number[]>();
 try{
  assert.equal(bps.length,199);assert.ok(OPTIMUS_STOWED_HILT[1]>0);
  for(const p of [0,.2,.34,.45,.58,.67,.76,.84,.92,1]){
   rig.update(p,dyn);rig.readInspectionPart(bps[0].id,base);base.invert();
   for(const bp of bps){rig.readInspectionPart(bp.id,m);relative.multiplyMatrices(base,m);
    if(p===0)expected.set(bp.id,relative.toArray());
    else assert.ok(relative.elements.every((v,i)=>Math.abs(v-expected.get(bp.id)![i])<8e-6),`${bp.name} broke away from the sword at ${p}`);
   }
  }
  const emitter=getCharacterBlueprints('optimus').find(p=>p.name==='WaistPlasmaEmitterCore')!;
  assert.deepEqual(emitter.truckPos,[0,.84,2.86]);assert.deepEqual(emitter.truckRot,[0,0,0]);
 }finally{rig.dispose();}
});

test('Optimus revisiting an interrupted progress point gives identical matrices regardless of history, frame time or debug solver',()=>{
 const rig=createCybertronForge514Rig(true,0,'optimus'),bps=getCharacterBlueprints('optimus'),m=new Matrix4();
 const capture=()=>bps.map(b=>{rig.readInspectionPart(b.id,m);return m.toArray();});
 try{
  rig.update(.53,dyn);const expected=capture();
  for(const p of [.91,.2,.7,1,0])rig.update(p,{...dyn,elapsedSec:100,dt:1/24});
  rig.update(.53,{...dyn,elapsedSec:143,dt:1/144,solverKernel:'curl_noise',wheelSpinRad:42,walkAmplitude:1});
  assert.deepEqual(capture(),expected);
 }finally{rig.dispose();}
});

test('The discovered chest/hood, helmet/header and sword/sole triangle crossings stay clear through the whole fold',()=>{
 const rig=createCybertronForge514Rig(true,0,'optimus'),m=new Matrix4(),bps=getCharacterBlueprints('optimus');
 const pairs=[
  ...(['L','R'] as const).flatMap(s=>[0,1,2].map(i=>[`WindshieldPane_${s}`,`FlameLongNoseHoodPlate_${s}_${i}`])),
  ['HelmetMainSapphireCrown','UpperCabHeaderCrown'],
  ['MoltenEnergonMainBlade','MainFootChassisSole_R'],
  ['MoltenEnergonMainBlade','SculptedThighArmorPlate_R_2'],
 ];
 const names=[...new Set(pairs.flat())],catalog=new Map(names.map(name=>{
  const bp=bps.find(b=>b.name===name)!,part=rig.readInspectionPart(bp.id,m)!,g=part.geometry;
  const a=g.getAttribute('position'),idx=g.getIndex(),vertices=Array.from({length:a.count},(_,i)=>new Vector3().fromBufferAttribute(a,i));
  return [name,{bp,vertices,indices:Array.from({length:idx?idx.count:a.count},(_,i)=>idx?idx.getX(i):i)}];
 }));
 const ray=new Ray(),direction=new Vector3(),hit=new Vector3(),bary=new Vector3();
 type Surface={box:Box3;tri:Vector3[][]};
 const crosses=(a:Surface,b:Surface)=>{
  if(!a.box.intersectsBox(b.box))return false;
  for(const triangle of a.tri)for(let edge=0;edge<3;edge++){
   const origin=triangle[edge];direction.subVectors(triangle[(edge+1)%3],origin);const length=direction.length();
   if(length<1e-8)continue;ray.set(origin,direction.divideScalar(length));
   for(const [p,q,r] of b.tri){if(!ray.intersectTriangle(p,q,r,false,hit))continue;
    const along=origin.distanceTo(hit);if(along<1e-5||along>length-1e-5)continue;
    Triangle.getBarycoord(hit,p,q,r,bary);if(Math.min(bary.x,bary.y,bary.z)>1e-5)return true;
   }
  }return false;
 };
 try{
  for(let sample=0;sample<=100;sample++){
   rig.update(sample/100,dyn);const surfaces=new Map<string,Surface>();
   for(const [name,{bp,vertices,indices}] of catalog){rig.readInspectionPart(bp.id,m);const posed=vertices.map(v=>v.clone().applyMatrix4(m)),tri:Vector3[][]=[];
    for(let i=0;i<indices.length;i+=3)tri.push([posed[indices[i]],posed[indices[i+1]],posed[indices[i+2]]]);
    surfaces.set(name,{box:new Box3().setFromPoints(posed),tri});
   }
   for(const [a,b] of pairs)assert.ok(!crosses(surfaces.get(a)!,surfaces.get(b)!)&&!crosses(surfaces.get(b)!,surfaces.get(a)!),`${a} crosses ${b} at ${sample}%`);
  }
 }finally{rig.dispose();}
});
