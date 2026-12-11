import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { BoxGeometry, BufferGeometry, Color, FrontSide, InstancedMesh, NoBlending, MeshPhysicalMaterial, Plane, ShaderMaterial, Vector3 } from 'three';
import { createForgeXrayPresentation, applyForgeXrayPresentation } from './forgeXrayPresentation';
import { createCybertronForge514Rig } from './forgeAssembly514';
import { getCharacterSignatureGroups } from './classicSevenProfiles';

const base = () => ({ metal: new MeshPhysicalMaterial({ color: 'red' }), glass: new MeshPhysicalMaterial({ color: '#243647', opacity: .18, transparent: true, depthWrite: false }) });

test('one bounded unlit context, shared shader and solid colored focus without PBR/transmission/shadow maps', () => {
  const b=base(), m=createForgeXrayPresentation(b);
  assert.equal(m.context.blending,NoBlending);
  assert.match(m.context.fragmentShader,/mod\(floor\(gl_FragCoord.xy\), 4.0\)/);
  assert.match(m.context.fragmentShader,/discard/);
  assert.equal(m.context.depthWrite,false);assert.equal(m.context.side,FrontSide);
  for(const s of Object.values(m.selected)) {
    assert.equal(s.vertexShader,m.context.vertexShader);assert.equal(s.fragmentShader,m.context.fragmentShader);
    assert.equal(s.transparent,true);assert.equal(s.opacity,1);assert.equal(s.depthWrite,true);assert.equal(s.depthTest,true);
    assert.equal(s.lights,false);assert.equal(s.forceSinglePass,true);
    assert.ok(!s.fragmentShader.includes('texture2D'));
  }
  assert.notDeepEqual(m.selected.metal.uniforms.focusColor.value,m.selected.glass.uniforms.focusColor.value);
  assert.equal(b.glass.opacity,.18);assert.equal(b.glass.depthWrite,false);
  const plane=new Plane(new Vector3(1,0,0),1);
  m.setClippingPlane(plane);assert.equal(m.selected.glass.clippingPlanes?.[0],plane);
  m.setClippingPlane(null);assert.equal(m.context.clippingPlanes,null);
  let disposed=0;for(const s of [m.context,...Object.values(m.selected)])s.addEventListener('dispose',()=>disposed++);
  m.dispose();assert.equal(disposed,3);Object.values(b).forEach(v=>v.dispose());
});

test('batch selection restores exact material/shadow flags and does not rebuild geometry or read matrices', () => {
  const b=base(),m=createForgeXrayPresentation(b),g=new BoxGeometry();
  const batches=[{group:'inner',matKey:'glass',mesh:new InstancedMesh(g,b.glass,1)},{group:'outer',matKey:'metal',mesh:new InstancedMesh(g,b.metal,1)}];
  batches[0].mesh.castShadow=true;batches[1].mesh.receiveShadow=true;
  const refs=batches.map(v=>({geometry:v.mesh.geometry,matrix:v.mesh.instanceMatrix,array:v.mesh.instanceMatrix.array,bytes:Array.from(v.mesh.instanceMatrix.array)}));
  for(const v of batches)v.mesh.getMatrixAt=()=>{throw new Error('No selection readback');};
  const clone=BufferGeometry.prototype.clone;BufferGeometry.prototype.clone=()=>{throw new Error('No selection clone');};
  try {
    for(let n=0;n<20;n++)for(const group of ['inner','outer',null]) {
      applyForgeXrayPresentation(batches,group,b,m);
      for(let i=0;i<batches.length;i++){
        const mesh=batches[i].mesh,ref=refs[i];
        assert.equal(mesh.geometry,ref.geometry);assert.equal(mesh.instanceMatrix,ref.matrix);assert.equal(mesh.instanceMatrix.array,ref.array);
        assert.deepEqual(Array.from(mesh.instanceMatrix.array),ref.bytes);
        assert.equal(mesh.renderOrder,group?(group===batches[i].group?2:1):0);
      }
    }
    assert.equal(batches[0].mesh.material,b.glass);assert.equal(batches[0].mesh.castShadow,true);assert.equal(batches[0].mesh.receiveShadow,false);
    assert.equal(batches[1].mesh.castShadow,false);assert.equal(batches[1].mesh.receiveShadow,true);
  }finally{BufferGeometry.prototype.clone=clone;m.dispose();g.dispose();batches.forEach(v=>v.mesh.dispose());Object.values(b).forEach(v=>v.dispose());}
});

test('actual rig switches all six groups, closes/reopens and conserves the same 2480 source parts', () => {
  const rig=createCybertronForge514Rig(true,1,'optimus');
  try {
    const meshes=rig.root.children.filter((o):o is InstancedMesh=>o instanceof InstancedMesh);
    const before=meshes.map(o=>({g:o.geometry,m:o.instanceMatrix,bytes:Array.from(o.instanceMatrix.array),mat:o.material}));
    for(const {id} of getCharacterSignatureGroups('optimus')) {
      rig.setXRayGroup(id);
      assert.equal(rig.getXRayGroup(),id);
      assert.equal(rig.auditConservation().totalParts,2480);
      assert.ok(meshes.some(o=>o.material instanceof ShaderMaterial&&o.material.name==='ForgeXraySelected'));
      assert.equal(new Set(meshes.filter(o=>o.renderOrder===1).map(o=>o.material)).size,1);
      rig.setXRayGroup(null);rig.setXRayGroup(id);rig.setXRayGroup(null);
    }
    meshes.forEach((o,i)=>{assert.equal(o.geometry,before[i].g);assert.equal(o.instanceMatrix,before[i].m);assert.deepEqual(Array.from(o.instanceMatrix.array),before[i].bytes);assert.equal(o.material,before[i].mat);});
  }finally{rig.dispose();}
});

test('static anomaly phase ghost keeps its original PBR .18 behavior, independent of xray', () => {
  const source=readFileSync(new URL('./forgeAssembly514.ts',import.meta.url),'utf8');
  assert.match(source,/useGhost \? matLib\.ghostAll\[batch\.matKey\] : matLib\.base\[batch\.matKey\]/);
  const materials=readFileSync(new URL('./forgeGeometriesAndMaterials.ts',import.meta.url),'utf8');
  assert.match(materials,/g\.opacity = 0\.18/);
});

test('HUD xray callback leaves the sole draw to the animation loop', () => {
  const source=readFileSync(new URL('../components/CybertronForgeViewport.tsx',import.meta.url),'utf8');
  const callback=source.split('toggleXRayGroup: (group: SignatureGroupId | null) => {')[1].split('setAnomalyBehaviorMode:')[0];
  assert.match(callback,/forgeRig\.setXRayGroup\(group\)/);
  assert.doesNotMatch(callback,/\.render\(|\.compile\(|\.clone\(|getMatrixAt|readPixels/);
});
