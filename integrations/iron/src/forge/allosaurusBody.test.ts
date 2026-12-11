import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Box3,Matrix4,Vector3,type Object3D} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {ALLO_SOLES,ALLO_EYES} from './allosaurusBody';
import {idleAllo,poseAllo,restAllo} from './allosaurusActions';
import {placeAllo} from '../engine/allosaurusMatch';
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};

test('Allosaurus short eyebrow mounts, soles and eyes keep their real shape',()=>{
 const bp=getCharacterBlueprints('j_allosaurus'),m=new Map(bp.map(p=>[p.name,p]));
 assert.equal(bp.length,2480);assert.equal(m.size,2480);
 assert.ok(bp.every(p=>p.baseScale.every(x=>Number.isFinite(x)&&x>=.22)));
 for(const n of ALLO_EYES)assert.equal(m.get(n)?.geoKind,'alloSight',n);
 for(const n of ALLO_SOLES)assert.equal(m.get(n)?.geoKind,'alloTarsus',n);
 const horns=bp.filter(p=>p.name.startsWith('AlloCrimsonOniHorn_'));
 assert.equal(horns.length,96);assert.ok(horns.every(p=>p.truckPos[1]<2.91&&p.truckPos[2]>1.7));
 const tools=bp.filter(p=>/^AlloChainsaw(?:Axe|Tooth)_/.test(p.name));
 assert.equal(tools.filter(p=>+p.name.split('_').at(-1)!%2===0).length,180);
 assert.equal(tools.filter(p=>+p.name.split('_').at(-1)!%2===1).length,180);
 const rig=createCybertronForge514Rig(true,0,'j_allosaurus');
 try{
  for(const form of ['beast','robot'] as const){
   rig.update(Number(form==='robot'),{...dyn,signatureArticulation:idleAllo(form,-1,false,restAllo())});
   const g=placeAllo(rig.getAllosaurusGeometry())!;
   assert.ok(g.pads.filter(Number.isFinite).length===2);
   assert.ok(g.pads.filter(Number.isFinite).every(p=>Math.abs(p-.023)<.002));
  }
 }finally{rig.dispose();}
});

test('All 2480 Allosaurus opaque identifiers, model/material bindings and scale persist in forward, reverse and action',()=>{
 const r=createCybertronForge514Rig(true,0,'j_allosaurus');
 const records=new Map<number,{name:string;geo:string;mat:string;scale:number[]}>();
 const v=new Vector3(),m=new Matrix4();
 function prove(){
  const s=r.snapshotAllosaurusInspection()!;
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
  for(const f of ['beast','robot'] as const)for(const a of ["catch","counter","cross","jab","cover","turnout","retract","finish"] as const){
   r.update(Number(f==='robot'),{...dyn,signatureArticulation:poseAllo(a,f,-1,false,.68).pose});prove();
  }
  // Regression: root may be travelling only laterally while forward motion is still zero.
  for(const f of ['beast','robot'] as const)for(const side of [-1,1] as const)
   for(const [move,u] of [['cross',.145],['finish',.10],['finish',.47]] as const){
    r.update(Number(f==='robot'),{...dyn,signatureArticulation:poseAllo(move,f,side,false,u).pose});prove();
   }
  r.setCharacter('j_stegosaurus');assert.equal(r.snapshotAllosaurusInspection(),null);
 }finally{r.dispose();}
});


test('Allosaurus full leg transforms maintain loaded left/right pads through R and T at 60 Hz',()=>{
 for(const f of ['beast','robot'] as const){
  const r=createCybertronForge514Rig(true,Number(f==='robot'),'j_allosaurus');
  let y=0,loaded=0,air=0,tracked=0;
  try{
   for(const phase of ['catch','counter'] as const){
    const dur=phase==='catch'?1.12:.76;
    const before=new Map<string,{x:number;z:number;loaded:boolean}>();
    for(let frame=0;frame<=Math.ceil(dur*60);frame++){
     const q=poseAllo(phase,f,-1,false,Math.min(1,frame/60/dur));
     r.root.position.set(q.x,y,q.z);r.root.updateMatrixWorld(true);
     r.update(Number(f==='robot'),{...dyn,elapsedSec:frame/60,signatureArticulation:q.pose});
     const g=placeAllo(r.getAllosaurusGeometry())!;
     y+=g.y;assert.ok(Math.min(...g.pads)<.028);
     const s=r.snapshotAllosaurusInspection()!;
     try{
      for(const p of s.parts){
       const i=ALLO_SOLES.indexOf(p.name as typeof ALLO_SOLES[number]);if(i<0)continue;
       const row={x:p.matrix[12],z:p.matrix[14],loaded:g.pads[i]<.058&&q.pose.feetY[i]<.009};
       const old=before.get(p.name);
       if(old){
        const l=Math.hypot(row.x-old.x,row.z-old.z);
        if(old.loaded&&row.loaded){loaded=Math.max(loaded,l);tracked++;}
        else air=Math.max(air,l);
       }
       before.set(p.name,row);
      }
     }finally{s.dispose();}
    }
   }
   assert.ok(tracked>100&&loaded<.045&&air<.37,`${f}: loaded ${loaded}, other ${air}, count ${tracked}`);
  }finally{r.dispose();}
 }
});
