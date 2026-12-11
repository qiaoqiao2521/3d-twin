import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Box3,Group,Matrix4,Vector3} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {plantTri,restTri,sampleTriMarch,solveTriGround,triFoldClearance,triFoldStance,type TriPlants,type TriPose} from './triceratopsForgeActions';
import {createSmoothTransformProgressState,startSmoothAutoTransform,stepSmoothTransformProgress} from './smoothTransformInterpolator';

const dt=1/60,neutral={wheelSpinRad:0,steerAngleRad:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
function connected(boxes:Box3[],limit:number){
  let count=boxes.length;
  const active=boxes.map((a,i)=>({a,i})).sort((x,y)=>x.a.min.x-y.a.min.x),p=boxes.map((_,i)=>i);
  const find=(i:number):number=>p[i]===i?i:p[i]=find(p[i]);
  const link=(i:number,j:number)=>{const x=find(i),y=find(j);if(x!==y){p[y]=x;count--;}};
  for(let i=0;i<active.length;i++){
    const a=active[i];
    for(let j=i+1;j<active.length;j++){
      const b=active[j],dx=Math.max(0,b.a.min.x-a.a.max.x);
      if(dx>limit)break;
      const dy=Math.max(0,b.a.min.y-a.a.max.y,a.a.min.y-b.a.max.y);
      const dz=Math.max(0,b.a.min.z-a.a.max.z,a.a.min.z-b.a.max.z);
      if(dx*dx+dy*dy+dz*dz<=limit*limit)link(a.i,b.i);
    }
  }
  return count;
}

test('Triceratops fold conserves all visible roots including native optics, seats the actual helmet and waist hardware, and never falls below the floor',()=>{
  const ids=new Map<number,{name:string;uuid:string;scale:number[]}>();
  for(const reverse of [false,true]){
    const initial=reverse?1:0,pivot=new Group(),rig=createCybertronForge514Rig(true,initial,'j_triceratops');
    const fold=createSmoothTransformProgressState(initial);
    pivot.add(rig.root);
    const mat=new Matrix4(),v=new Vector3(),scale=new Vector3(),n=2480;
    const boxes=Array.from({length:n},()=>new Box3());
    let correctionPrev=NaN;
    try{
      for(let i=-28;i<=168;i++){
        if(i===1)startSmoothAutoTransform(fold,1-initial);
        const p=i>0?stepSmoothTransformProgress(fold,dt,2.8).progress:initial;
        pivot.position.y=0;
        rig.update(p,{...neutral,elapsedSec:Math.max(0,i)*dt,dpDtAbs:fold.velocityAbs});
        if(i<0)continue;
        const raw=rig.getTriGround().floor;
        assert.ok(Number.isFinite(raw));
        const clearance=triFoldClearance(raw);
        assert.ok(Math.abs(clearance)<.7,'the real fold never warrants an excessive translation');
        if(Number.isFinite(correctionPrev))assert.ok(Math.abs(clearance-correctionPrev)<.10,'no one-tick clearance jump >10 cm');
        correctionPrev=clearance;
        pivot.position.y=clearance;
        rig.root.updateWorldMatrix(true,true);
        if(i%12!==0&&i!==168)continue;
        let actualCount=0;
        rig.root.traverseVisible(object=>{const o=object as any;if(o.isMesh)actualCount+=o.isInstancedMesh?o.count:1;});
        assert.equal(actualCount,n,'extra generated endpoints must not pop in over the meshes');
        let floor=Infinity;
        for(let k=0;k<n;k++){
          const read=rig.readInspectionPart(k,mat);assert.ok(read);
          mat.premultiply(rig.root.matrixWorld);
          const ax=scale.setFromMatrixScale(mat).toArray();
          const identity=ids.get(k);
          assert.ok(mat.elements.every(Number.isFinite)&&mat.determinant()>0,read.name);
          assert.ok(ax.every(x=>x>.2199));
          if(!identity)ids.set(k,{name:read.name,uuid:read.geometry.uuid,scale:ax});
          else {
            assert.equal(read.name,identity.name);
            // The second rig can share the same role blueprint but allocate separate object UUIDs.
            if(!reverse)assert.equal(read.geometry.uuid,identity.uuid);
            assert.ok(ax.every((x,i)=>Math.abs(x-identity.scale[i])<=2e-6),read.name);
          }
          const attr=read.geometry.getAttribute('position'),box=boxes[k].makeEmpty();
          for(let j=0;j<attr.count;j++)box.expandByPoint(v.fromBufferAttribute(attr,j).applyMatrix4(mat));
          floor=Math.min(floor,box.min.y);
        }
        assert.ok(Math.abs(floor-.026)<.00002,JSON.stringify({p,i,reverse,floor}));
        assert.equal(connected(boxes,.04),1,JSON.stringify({p,i,reverse}));
      }
    }finally{rig.dispose();}
  }
  assert.equal(new Set(Array.from(ids.values(),v=>v.name)).size,2480);
});

test('A solved robot stance can immediately reverse without jumping the literal back boot to the other end of its leg',()=>{
  const pivot=new Group(),rig=createCybertronForge514Rig(true,1,'j_triceratops');
  pivot.add(rig.root);
  const id=getCharacterBlueprints('j_triceratops').find(x=>x.name==='ShinGreaveGuard_Tricera_577')!.id;
  const matrix=new Matrix4(),from=new Vector3(),to=new Vector3(),stepper=createSmoothTransformProgressState(1);
  let y=0,bias:number[]=[],plants:TriPlants|null=null,departure:TriPose|undefined;
  const boot=(out:Vector3)=>{
    assert.ok(rig.readInspectionPart(id,matrix));
    rig.root.updateWorldMatrix(true,false);
    return out.setFromMatrixPosition(matrix.premultiply(rig.root.matrixWorld));
  };
  try{
    for(let i=0;i<42;i++){
      const pose=sampleTriMarch(restTri(),'robot',-1);
      const foot=plantTri(pose,plants,{x:0,z:0,yaw:0,dx:0,dz:0,dt});plants=foot.state;pose.bias=bias;
      pivot.position.y=y;rig.update(1,{...neutral,elapsedSec:0,signatureArticulation:pose});
      const solved=solveTriGround(pose,rig.getTriGround(),bias,y,foot.loaded);assert.ok(solved);
      bias=solved.bias;y+=solved.dy;pivot.position.y=y;departure=pose;
    }
    boot(from);
    startSmoothAutoTransform(stepper,0);
    const p=stepSmoothTransformProgress(stepper,dt,2.8).progress;
    assert.ok(p<1&&p>.99);
    const pose=triFoldStance(p,-1,departure);
    assert.ok(pose&&pose.foldMix===1&&!pose.defend&&pose.probe===undefined);
    rig.update(p,{...neutral,elapsedSec:0,dpDtAbs:stepper.velocityAbs,signatureArticulation:pose});
    const floor=rig.getTriGround().floor,dy=triFoldClearance(floor,dt);
    pivot.position.y=y+dy;boot(to);
    assert.ok(to.distanceTo(from)<.08,JSON.stringify({phase:p,from:from.toArray(),to:to.toArray()}));
    assert.ok(floor+dy>=.02599);
  }finally{rig.dispose();}
});
