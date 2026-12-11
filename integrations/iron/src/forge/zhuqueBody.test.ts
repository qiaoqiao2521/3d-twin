import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Group,Matrix4,Vector3,Box3,type Object3D} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {restZhu,setZhuFlight,stepZhu,poseZhu,beginZhuStroke,stampZhuStroke,ZHU_MOVES,type ZhuMove} from './zhuqueActions';
import {placeZhu} from '../engine/zhuqueMatch';
import {ZHU_EYES,ZHU_SOLES,ZHU_BLADE,zhuSideOf,zhuIndex} from './zhuqueBody';
const dt=1/60,zero={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
test('Zhuque actual inventory, fixed positive scales, five ordered plumes, pinned halo and fitted optics persist',()=>{
 const bp=getCharacterBlueprints('sh_zhuque');
 assert.equal(bp.length,2480);assert.equal(new Set(bp.map(p=>p.name)).size,2480);
 assert.deepEqual(bp.filter(p=>p.geoKind==='zhuEye').map(p=>p.name).sort(),[...ZHU_EYES]);
 const tips=Array.from({length:5},(_,k)=>bp[360+84*k+83].truckPos),dock=Array.from({length:5},(_,k)=>bp[360+84*k].truckPos);
 assert.ok(tips.every((v,k)=>!k||v[0]-tips[k-1][0]>.42));
 assert.ok(tips[2][2]<Math.min(tips[0][2],tips[4][2])-.5);
 assert.ok(dock.every(t=>Math.abs(t[0])<.29&&t[2]>-.78));
 assert.ok(bp.find(b=>b.name===ZHU_BLADE)!.mechaPos[2]>2.55);
 for(const limb of ['Leg','ArmPauldron'] as const){
  const l=bp.filter(p=>p.name.includes('_'+limb+'_L_')),r=bp.filter(p=>p.name.includes('_'+limb+'_R_'));
  assert.equal(l.length,limb==='Leg'?290:240);assert.equal(r.length,l.length);
  for(const group of [l,r])assert.equal(new Set(group.map(p=>zhuIndex(p.name))).size,group.length);
  assert.ok(l.every(p=>p.truckPos[0]<0&&zhuSideOf(p.name)===-1),limb);
  assert.ok(r.every(p=>p.truckPos[0]>0&&zhuSideOf(p.name)===1),limb);
 }
 const s0=bp.find(p=>p.name===ZHU_SOLES[0])!,s1=bp.find(p=>p.name===ZHU_SOLES[1])!;
 for(const k of ['truckPos','mechaPos'] as const){
  assert.ok(s0[k][0]<-.37&&s1[k][0]>.37);
  assert.ok(Math.abs(s0[k][0]+s1[k][0])<1e-12&&s0[k][1]===s1[k][1]&&s0[k][2]===s1[k][2]);
 }
 const r=createCybertronForge514Rig(true,0,'sh_zhuque'),m=new Matrix4(),v=new Vector3();
 const saved=new Map<number,{name:string;geo:string;mat:string;scale:number[]}>();
 const check=()=>{
  const s=r.snapshotZhuqueInspection();assert.ok(s);
  try{
   let rootDrawn=0;r.root.traverse((o:Object3D)=>{if('isMesh' in o&&o.isMesh){assert.ok(o.visible);rootDrawn+=('count' in o)?Number(o.count):1;}});
   assert.equal(rootDrawn,2480);assert.equal(s.parts.length,2480);
   const id=new Set<number>();
   for(const p of s.parts){
    assert.ok(!id.has(p.id));id.add(p.id);assert.ok(p.matrix.every(Number.isFinite),p.name);
    const g=s.geometry.get(p.geometryKey)!,a=g.getAttribute('position'),b=new Box3();m.fromArray(p.matrix);
    for(let n=0;n<a.count;n++)b.expandByPoint(v.fromBufferAttribute(a,n).applyMatrix4(m));assert.ok(b.max.distanceTo(b.min)>.014,p.name);
    const scale=[0,4,8].map(k=>Math.hypot(...p.matrix.slice(k,k+3))),old=saved.get(p.id);
    if(old){assert.ok(old.name===p.name&&old.geo===p.geometryKey&&old.mat===p.materialKey,p.name);assert.ok(scale.every((x,k)=>Math.abs(old.scale[k]-x)<2e-5),p.name);}
    else saved.set(p.id,{name:p.name,geo:p.geometryKey,mat:p.materialKey,scale});
   }
  }finally{s.dispose();}
 };
 try{
  const ts=Array.from({length:33},(_,k)=>k/32);
  [...ts,...ts.slice().reverse()].forEach((u,k)=>{r.update(u,{...zero,elapsedSec:k*.1});check();});
  for(const f of ['beast','robot'] as const)for(const s of [-1,1] as const){
   const d={...restZhu(),wing:'hover' as const,height:1.2,bank:s*.39,lean:.09,pulse:.34};
   for(const a of Object.keys(ZHU_MOVES) as ZhuMove[])for(const u of [.21,.44,.65,.86]){
    r.update(Number(f==='robot'),{...zero,signatureArticulation:poseZhu(f,d,s,a,u)});check();
   }
  }
  r.setCharacter('sh_qinglong');assert.equal(r.snapshotZhuqueInspection(),null);
 }finally{r.dispose();}
});
test('Zhuque drawn motion is continuous over initial rise, alternate R, bank and actual settling at 60 Hz',()=>{
 for(const f of ['beast','robot'] as const){
  const r=createCybertronForge514Rig(true,Number(f==='robot'),'sh_zhuque'),root=new Group();root.add(r.root);
  const receipt={loaded:0,air:0,pairs:0,land:0,min:Infinity},last=[] as [number,number,boolean][];
  let d=restZhu(),offset=0;
  r.update(Number(f==='robot'),{...zero,signatureArticulation:poseZhu(f,d,-1)});
  const initial=placeZhu(r.getZhuqueGeometry(),0)!;
  assert.ok(initial.pads.every(y=>Math.abs(y-.023)<.003),`named bilateral pads: ${initial.pads}`);

  try{
   for(let i=0;i<300;i++){
    const t=i*dt;
    if(i===24)d=setZhuFlight(d,true);
    if(i===32)d=beginZhuStroke(d,-1);
    if(i===48)d=stampZhuStroke(d);
    if(i===92)d=beginZhuStroke(d,1);
    if(i===108)d=stampZhuStroke(d);
    if(i===149)d=setZhuFlight(d,false);
    const a=(i>=32&&i<68||i>=92&&i<128)?{m:'stroke' as const,u:(i-(i<68?32:92))/36,side:(i<68?-1:1) as -1|1}:undefined;
    const before=d.wing;
    d=stepZhu(d,f,i<24?.43:i<148?.71:0,i>=70&&i<97?.24:0,dt,a);
    const pose=poseZhu(f,d,a?.side??-1,a?.m,a?.u);
    root.position.set(d.x,offset,d.z);root.rotation.y=d.yaw;root.updateMatrixWorld(true);
    r.update(Number(f==='robot'),{...zero,elapsedSec:t,signatureArticulation:pose});
    const g=r.getZhuqueGeometry(),q=placeZhu(g,d.height)!;assert.ok(q);
    offset+=q.y;root.position.y=offset;root.updateMatrixWorld(true);
    receipt.min=Math.min(receipt.min,g.floor+q.y);
    if(before==='settle'&&d.wing==='ground'){
     receipt.land++;assert.ok(Math.min(...q.pads)<.061);
    }
    const snap=r.snapshotZhuqueInspection()!;
    try{
     for(let j=0;j<2;j++){
      const v=snap.parts.find(o=>o.name===ZHU_SOLES[j])!.matrix,x=v[12],z=v[14],loaded=q.pads[j]<=.065&&pose.legY[j]<=.016;
      if(last[j]){
       const w=Math.hypot(x-last[j][0],z-last[j][1]);
       if(loaded&&last[j][2]){receipt.loaded=Math.max(receipt.loaded,w);receipt.pairs++;}
       else receipt.air=Math.max(receipt.air,w);
      }
      last[j]=[x,z,loaded];
     }
    }finally{snap.dispose();}
   }
   assert.ok(Math.abs(receipt.min-.023)<1e-6&&receipt.land===1&&receipt.pairs>85,JSON.stringify(receipt));
   assert.ok(receipt.loaded<.081&&receipt.air<.13,JSON.stringify(receipt));
   assert.ok(last.every(x=>x[2]),'both actual pads settle, not a generic single root');
  }finally{r.dispose();}
 }
});
