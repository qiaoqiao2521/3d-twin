import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {DOMParser} from 'linkedom';
import {NodeIO} from '@gltf-transform/core';
import {KHRDracoMeshCompression} from '@gltf-transform/extensions';
import draco from 'draco3dgltf';
import * as T from 'three';
import {directG1,g1Group,installG1Display} from './g1Display.ts';

async function fixture(){
  const path = 'public/robotics_glb/unitree_g1_humanoid.glb';
  const bytes=await readFile(path);
  assert.equal(createHash('sha256').update(bytes).digest('hex'),
    '7ad8f9e29f6b53f93353a1f5d6484e2077a7bd4a584badb3e731e4866b63ba51',
    'G1 model revision changed; re-measure before fitting display optics');
  const io=new NodeIO().registerExtensions([KHRDracoMeshCompression]).registerDependencies({'draco3d.decoder':await draco.createDecoderModule()});
  const doc=await io.readBinary(bytes);
  const nodes=doc.getRoot().listNodes(), inventory:T.Mesh[]=[];
  const model=new T.Group();
  const material=new T.MeshStandardMaterial();
  const objects=new Map(nodes.map(node=>{
    let obj:T.Object3D;
    const prim=node.getMesh()?.listPrimitives()[0];
    if(prim){
      const g=new T.BufferGeometry();
      const attr=prim.getAttribute('POSITION')!;
      g.setAttribute('position',new T.BufferAttribute(new Float32Array(attr.getArray()!),3));
      g.setIndex(new T.BufferAttribute(new Uint32Array(prim.getIndices()!.getArray()!),1));
      const mesh=new T.Mesh(g,material);
      inventory.push(mesh);
      obj=mesh;
    }else obj=new T.Group();
    obj.name=node.getName();obj.position.fromArray(node.getTranslation());obj.quaternion.fromArray(node.getRotation());obj.scale.fromArray(node.getScale());
    return [node,obj];
  }));
  for(const [node,obj] of objects) (objects.get(node.getParentNode()!) || model).add(obj);
  model.updateMatrixWorld(true);
  return {model,inventory,material};
}
const init=fixture();
const sum=(ms:T.Mesh[])=>ms.reduce((s,m)=>s+(m.geometry.index?.count||m.geometry.attributes.position.count)/3,0);

test('actual rev-1.0 G1: axes, limits, soles and original mesh inventory',async()=>{
  const {model,inventory,material}=await init;
  const xml=await readFile('public/baselines/03-宇树Unitree四足与人形全系_URDF/unitree_ros/robots/g1_description/g1_29dof_with_hand_rev_1_0.urdf','utf8');
  const doc=new DOMParser().parseFromString(xml,"text/xml");
  const poses=[];
  for(const m of inventory){
    const before=m.quaternion.clone(),pivot=m.position.clone();
    directG1(m);
    assert.ok(pivot.equals(m.position));
    assert.notEqual(m.material,material);
    const delta=before.invert().multiply(m.quaternion);
    if(delta.angleTo(new T.Quaternion())<1e-6)continue;
    const j=doc.querySelector('joint > child[link="'+m.name+'"]')!.parentElement!;
    assert.equal(j.getAttribute('type'),'revolute');
    const axis=new T.Vector3().fromArray(j.querySelector('axis')!.getAttribute('xyz')!.split(' ').map(Number));
    const v=new T.Vector3(delta.x,delta.y,delta.z);
    assert.ok(v.clone().cross(axis).length()<1e-6,m.name);
    const angle=2*Math.atan2(v.dot(axis),delta.w);
    const lim=j.querySelector('limit')!;
    assert.ok(angle>=Number(lim.getAttribute('lower')) && angle<=Number(lim.getAttribute('upper')),m.name);
    poses.push(m.name);
  }
  model.updateMatrixWorld(true);
  assert.equal(material.color.getHex(),0xffffff);
  assert.equal(inventory.length,49);
  assert.equal(sum(inventory),117085);
  assert.equal(poses.filter(n=>n.includes('hand_')).length,14);
  const heights=['left','right'].map(side=>new T.Box3().setFromObject(model.getObjectByName(side+'_ankle_roll_link')!,true).min.y*1000);
  const gap=Math.abs(heights[1]-heights[0]);
  console.log('original meshes / triangles / URDF rotations / sole gap mm:', inventory.length,sum(inventory),poses.length,gap);
  assert.ok(gap < 1, 'sole delta '+gap+'mm');
});

test('a click on any of the three digits selects only the correct palm + 7 links',async()=>{
  const {inventory}=await init;
  for(const side of ['left','right']){
    const ms=inventory.filter(m=>m.name.startsWith(side+'_hand_'));
    assert.equal(ms.length,8);
    for(const m of ms)assert.deepEqual(g1Group(inventory,m),ms);
    console.log(side,'palm and fingers:',sum(ms));
  }
  const body=inventory.find(m=>m.name==='torso_link')!;
  assert.deepEqual(g1Group(inventory,body),[body]);
});

test('opening is filled in 3D; every insert follows its real host in scan and explosion',async()=>{
  const {inventory,model}=await init;
  const head=model.getObjectByName('head_link') as T.Mesh;
  const ray=new T.Raycaster(head.localToWorld(new T.Vector3(.2,0,.43)),
     new T.Vector3(-1,0,0).transformDirection(head.matrixWorld));
  const empty=ray.intersectObject(head,false);
  assert.equal(empty.length,0);
  const display=installG1Display(inventory);model.updateMatrixWorld(true);
  const hit=ray.intersectObject(head,true)[0];
  assert.ok(hit && hit.distance>.135 && hit.distance<.165);
  assert.equal(display.hostOf(hit.object as T.Mesh),head);
  const extra=display.pickables.filter(m=>!inventory.includes(m));
  const added=sum(extra);
  console.log('extra drawables / display-only triangles / visor from head origin mm:',extra.length,added,1000*(.2-hit.distance));
  assert.ok(extra.length>0 && extra.length<42 && added<56000);
  const scan=new T.MeshBasicMaterial(), ghost=new T.MeshBasicMaterial();
  for(const m of extra){
    const h=display.hostOf(m);
    assert.equal(m.parent,h);
    assert.ok(inventory.includes(h));
    assert.ok(/head_link|knee_link|_hand_/.test(h.name));
    assert.ok(m.geometry.attributes.position.array.every(Number.isFinite));
    const p=m.getWorldPosition(new T.Vector3()),old=h.position.clone(),mat=h.material;
    h.position.x+=.125;model.updateMatrixWorld(true);
    assert.ok(Math.abs(p.distanceTo(m.getWorldPosition(new T.Vector3()))-.125)<1e-6);
    h.position.copy(old);model.updateMatrixWorld(true);
    h.material=scan;display.sync(scan,ghost);assert.equal(m.material,scan);
    h.material=ghost;display.sync(scan,ghost);assert.equal(m.material,ghost);
    h.material=mat;display.reset();assert.notEqual(m.material,ghost);
  }
});

test('do not cover a future revision which ships a native sensor',async()=>{
  const {inventory,model}=await fixture();
  model.getObjectByName('d435_link')!.add(new T.Group());
  const {pickables}=installG1Display(inventory);
  assert.equal(pickables.length,inventory.length);
});
