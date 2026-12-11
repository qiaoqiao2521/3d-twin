import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Group, InstancedMesh, Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { createCybertronForge514Rig } from '../forge/forgeAssembly514';
import { newGrimPose } from '../forge/grimlockCommandStance';
import { cutawayModule, fitGrimlockInspection, makeGrimlockCutawayModel, previewMatrix, createGroundedGrimlockSnapshot } from './grimlockCutawayModel';

const keys = (list:readonly {matrix:readonly number[]}[])=>list.map(x=>x.matrix.join(',')).sort();
const sampleDynamic = (form:'beast'|'robot', elapsedSec=0) => ({
  wheelSpinRad:0,steerAngleRad:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,
  cannonRecoil:0,dt:1/60,elapsedSec,signatureArticulation:newGrimPose(form,-1),
});

test('inspection captures actual instanced matrices in world coordinates and leaves live pose and geometry intact', () => {
  const rig=createCybertronForge514Rig(true,1,'grimlock');
  const outside=new Group();outside.add(rig.root);
  outside.position.set(1.1,.6,-.4);outside.rotation.y=.19;
  rig.root.position.set(-.33,.45,1.1);
  for(let i=0;i<8;i++) rig.update(1,sampleDynamic('robot'));
  outside.updateMatrixWorld(true);
  const live:InstancedMesh[]=[];
  rig.root.traverse(o=>{if(o instanceof InstancedMesh&&o.visible)live.push(o);});
  const worldBefore=outside.matrixWorld.toArray();
  const nodeBefore=live.map(m=>({world:m.matrixWorld.toArray(),arr:Array.from(m.instanceMatrix.array)}));
  const expected=live.flatMap(m=>Array.from({length:m.count},(_,i)=>{
    const matrix=new Matrix4();m.getMatrixAt(i,matrix);matrix.premultiply(m.matrixWorld);
    return { matrix: matrix.toArray() };
  }));
  const shot=rig.snapshotGrimlockInspection();
  assert.ok(shot);
  let disposed=0;
  for(const geo of shot.geometry.values())geo.addEventListener('dispose',()=>disposed++);
  let model;
  try {
    assert.equal(shot.parts.length,rig.totalPartCount);
    // Compare at Float32 precision since original instance buffers and review
    // display use it. The getter itself composes world transforms at doubles.
    const rounded=(xs:readonly {matrix:readonly number[]}[])=>keys(xs.map(x=>({matrix:x.matrix.map(v=>Math.fround(v)||0)})));
    assert.deepEqual(rounded(shot.parts),rounded(expected));
    assert.equal(new Set(shot.parts.map(e=>e.id)).size,shot.parts.length);
    assert.equal(new Set(shot.parts.map(e=>e.name)).size,shot.parts.length);
    assert.ok(shot.parts.some(p=>cutawayModule(p.name)==='jaw'));
    assert.ok([...shot.geometry.values()].every(g=>live.every(m=>m.geometry.getAttribute('position').array!==g.getAttribute('position').array)));
    model=makeGrimlockCutawayModel(shot,'robot');
    const before=keys(shot.parts), whole=model.layout('all',0), full=model.layout('all',1);
    assert.ok(full.getSize(new Vector3()).length()>whole.getSize(new Vector3()).length());
    const jaw=model.layout('jaw',1), jawOriginal=model.layout('jaw',0);
    assert.ok(jaw.equals(jawOriginal),'isolated part stays on real datum even after exploded view');
    assert.ok(model.root.children.every(o=>o.visible===(o.name==='GrimlockInspection_jaw')));
    model.layout('all',0);
    assert.deepEqual(keys(shot.parts),before);
    assert.deepEqual(outside.matrixWorld.toArray(),worldBefore);
    assert.deepEqual(live.map(m=>({world:m.matrixWorld.toArray(),arr:Array.from(m.instanceMatrix.array)})),nodeBefore);
    const copied=shot.geometry.size;
    model.dispose();model.dispose();
    assert.equal(disposed,copied,'review resources must dispose exactly once');
    assert.deepEqual(live.map(m=>({world:m.matrixWorld.toArray(),arr:Array.from(m.instanceMatrix.array)})),nodeBefore);
    rig.setCharacter('optimus');
    assert.equal(rig.snapshotGrimlockInspection(),null);
  } finally { if(model)model.dispose();else shot.dispose();rig.dispose(); }
});

test('both clean inspection poses have real geometry and stable comparable assembly classifications', () => {
  const beast=createGroundedGrimlockSnapshot('beast'), robot=createGroundedGrimlockSnapshot('robot');
  try{
    assert.equal(beast.parts.length,robot.parts.length);
    assert.deepEqual(beast.parts.map(p=>[p.id,p.name,cutawayModule(p.name)]),robot.parts.map(p=>[p.id,p.name,cutawayModule(p.name)]));
    const groups=new Set(beast.parts.map(p=>cutawayModule(p.name)));
    for(const name of ['skull','jaw','tail','hindLeg','hindFoot','spine','helm'] as const) assert.ok(groups.has(name),name);
    const matrix=new Matrix4();
    for(const assembled of [beast,robot]){
      let floor=Infinity;
      for(const p of assembled.parts){
        matrix.fromArray(p.matrix);
        const e=matrix.elements, v=assembled.geometry.get(p.geometryKey)!.getAttribute('position');
        for(let i=0;i<v.count;i++)floor=Math.min(floor,e[13]+e[1]*v.getX(i)+e[5]*v.getY(i)+e[9]*v.getZ(i));
      }
      assert.ok(Math.abs(floor-.022)<.004, 'static model actually rests at arena floor: '+floor);
    }
    const root=beast.parts.find(p=>cutawayModule(p.name)==='jaw')!;
    assert.notDeepEqual(root.matrix,robot.parts[root.id].matrix);
    const pose=new Matrix4().fromArray(root.matrix);
    assert.deepEqual(previewMatrix(root.matrix,new Vector3(2,-1,4),0).toArray(),pose.toArray());
    assert.deepEqual(previewMatrix(root.matrix,new Vector3(2,-1,4),NaN).toArray(),pose.toArray());
    assert.equal(previewMatrix(root.matrix,new Vector3(2,-1,4),8).elements[12],pose.elements[12]+2);
  } finally {beast.dispose();robot.dispose();}
});

test('portrait framing keeps all actual transformed inspection bounds on screen, in assembled and exploded views', () => {
  for(const form of ['beast','robot'] as const){
    const model=makeGrimlockCutawayModel(createGroundedGrimlockSnapshot(form),form);
    try {
      const aspect=390/680,camera=new PerspectiveCamera(38,aspect,.035,180);
      for(const view of [new Vector3(.73,.36,1),new Vector3(1,.13,0),new Vector3(.31,.22,-1)]){
        for(const amount of [0,1]){
          const bounds=model.layout('all',amount);
          const p=fitGrimlockInspection(bounds,view,aspect);
          camera.position.copy(p.eye);camera.lookAt(p.center);camera.updateMatrixWorld(true);
          for(const x of [bounds.min.x,bounds.max.x])for(const y of [bounds.min.y,bounds.max.y])for(const z of [bounds.min.z,bounds.max.z]){
            const viewPoint=new Vector3(x,y,z).project(camera);
            assert.ok(Math.abs(viewPoint.x)<=.821&&Math.abs(viewPoint.y)<=.821);
            assert.ok(viewPoint.z>-1&&viewPoint.z<1);
          }
        }
      }
    } finally { model.dispose(); }
  }
});
