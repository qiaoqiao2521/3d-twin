import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Box3,Matrix4,Vector3} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {BRACHIO_TERMINALS} from './brachiosaurusBody';
import {sampleBrachioMove} from './brachiosaurusActions';

const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};
const from=(a:number[])=>new Vector3().fromArray(a);
test('Brachiosaurus has longer front pillars and a conserved material rail and native head, not a face overlay',()=>{
 const bp=getCharacterBlueprints('j_brachiosaurus'),byName=new Map(bp.map(p=>[p.name,p]));
 assert.equal(bp.length,new Set(bp.map(p=>p.id)).size);
 assert.equal(bp.length,new Set(bp.map(p=>p.name)).size);
 for(const name of Object.values(BRACHIO_TERMINALS))assert.ok(byName.has(name),name);
 const eye=bp.filter(p=>p.geoKind==='brachioLens');
 assert.equal(eye.length,4);
 assert.ok(eye.some(p=>p.truckPos[0]>.30&&p.truckPos[1]>5.65));
 assert.ok(eye.some(p=>p.truckPos[0]<-.30&&p.truckPos[1]>5.65));
 const front=byName.get('BrachioCradleArm_0')!,rear=byName.get('BrachioKneelThigh_0')!,muzzle=byName.get(BRACHIO_TERMINALS.muzzle)!;
 assert.ok(front.truckPos[1]>rear.truckPos[1]+.48);
 assert.ok(muzzle.truckPos[1]>front.truckPos[1]+3.0);
 assert.ok(muzzle.mechaPos[2]-byName.get(BRACHIO_TERMINALS.railBack)!.mechaPos[2]>4.8);
 assert.ok(bp.filter(p=>p.geoKind==='brachioTrunnionCast').length>=25);
});

test('Brachiosaurus actual drawn instance assignments and scale persist both ways; full root has no alternate swappable solids',()=>{
 const r=createCybertronForge514Rig(true,0,'j_brachiosaurus');
 const baselines=new Map<number,[string,string,string,number,number,number]>();
 const geoRef=new Map<string,number>();
 let bounds:{min:Vector3;max:Vector3}[]=[];
 const M=new Matrix4(),v=new Vector3();
 try{
  for(const p of [0,.12,.24,.36,.48,.50,.61,.75,.89,1,.89,.75,.61,.50,.48,.36,.24,.12,0]){
   r.update(p,{...dyn,elapsedSec:Math.sin(p)*2.1});
   const snapshot=r.snapshotBrachiosaurusInspection()!;
   assert.equal(snapshot.parts.length,2480);
   let all=0;r.root.traverse(o=>{if('isMesh' in o&&o.isMesh){assert.ok(o.visible);all+=('isInstancedMesh' in o&&o.isInstancedMesh)?(o as any).count:1;}});
   assert.equal(all,snapshot.parts.length);
   bounds=[];
   try{
    for(const part of snapshot.parts){
     const mat=M.fromArray(part.matrix),g=snapshot.geometry.get(part.geometryKey)!;
     const ar=g.getAttribute('position'),expectedN=geoRef.get(part.geometryKey);
     if(expectedN)assert.equal(ar.count,expectedN);else geoRef.set(part.geometryKey,ar.count);
     const unit=[0,4,8].map(k=>Math.hypot(...part.matrix.slice(k,k+3)));
     const evidence:[string,string,string,number,number,number]=[part.name,part.geometryKey,part.materialKey,unit[0],unit[1],unit[2]];
     const previous=baselines.get(part.id);
     if(previous){
      assert.deepEqual(evidence.slice(0,3),previous.slice(0,3));
      unit.forEach((e,k)=>assert.ok(Math.abs(e-Number(previous[k+3]))<2e-5));
     }else baselines.set(part.id,evidence);
     const b=new Box3();
     for(let k=0;k<ar.count;k++)b.expandByPoint(v.fromBufferAttribute(ar,k).applyMatrix4(mat));
     bounds.push(b);
    }
   }finally{snapshot.dispose();}
   // Floor and span from actual transformed vertices, no viewport image assumption.
   assert.ok(bounds.every(b=>Number.isFinite(b.min.x)&&b.max.distanceTo(b.min)>.006));
   const bus=r.getBrachioGeometry().muzzle!;
   assert.ok(Math.abs(Math.hypot(...bus.axis)-1)<1e-6&&bus.origin[1]>2.6);
  }
  r.setCharacter('skydragon');assert.equal(r.snapshotBrachiosaurusInspection(),null);
 }finally{r.dispose();}
});

test('native Brachio move keeps true four feet / kneeling shoes, and neck bends without changing any component identity',()=>{
 const r=createCybertronForge514Rig(true,0,'j_brachiosaurus');
 const last=new Map<string,number>();
 try{
  for(const form of ['beast','robot'] as const){
   for(const move of ['survey','press','bump','step','brace','back','high','low','indexed'] as const){
    const pose=sampleBrachioMove(move,form,-1,true,.58,-.1,.20).pose;pose.sample=true;
    r.update(form==='robot'?1:0,{...dyn,signatureArticulation:pose});
    const g=r.getBrachioGeometry(),live=g.pads.filter(v=>Number.isFinite(v)&&v-g.floor<.118);
    assert.ok(live.length>=(form==='beast'?3:2),`${form} ${move}: ${g.pads}`);
    assert.ok(g.head.length>100&&g.left.length>100&&g.right.length>100);
    assert.ok(g.muzzle);
    if(move==='survey')last.set(form,g.muzzle.origin[1]);
    if(move==='press'&&form==='beast')assert.ok(g.muzzle.origin[1]<last.get(form)!-1.0);
   }
  }
 }finally{r.dispose();}
});

test('Robot rear spade visibly hinges clear before X/B travel, then redeploys without a mesh swap',()=>{
 const rig=createCybertronForge514Rig(true,1,'j_brachiosaurus');
 for(const action of ['step','back'] as const){
  for(const phase of [0,.13,.32,.57,.86,1]){
   const p=sampleBrachioMove(action,'robot',1,true,phase).pose;
   rig.update(1,{...dyn,signatureArticulation:p});
   const g=rig.getBrachioGeometry();
   const lifted=g.pads[4]-g.floor;
   if(phase===.32||phase===.57)assert.ok(lifted>.24,`${action} spade clearance ${lifted}`);
   if(phase===1)assert.ok(Math.abs(lifted)<.01);
  }
 }
 rig.dispose();
});
