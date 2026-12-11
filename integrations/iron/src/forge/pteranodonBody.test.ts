import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Box3,Matrix4,Vector3,type Object3D} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {PTERA_SOLES,PTERA_EYES} from './pteranodonBody';
import {posePtera,restPtera,setPteraFlight,stepPtera,PTERA_MOVES} from './pteranodonActions';
import {placePtera} from '../engine/pteranodonMatch';
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};

test('Pteranodon native rear crest, tense membranes, soles and eyes keep their real shape',()=>{
 const bp=getCharacterBlueprints('j_pteranodon'),m=new Map(bp.map(p=>[p.name,p]));
 assert.equal(bp.length,2480);assert.equal(m.size,2480);
 assert.ok(bp.every(p=>p.baseScale.every(x=>Number.isFinite(x)&&x>=.22)));
 for(const n of PTERA_EYES)assert.equal(m.get(n)?.geoKind,'ptLens',n);
 for(const n of PTERA_SOLES)assert.equal(m.get(n)?.geoKind,'ptFoot',n);
 const crest=bp.filter(p=>p.name.startsWith('PteraStreamlineCrest_'));
 assert.equal(crest.length,96);assert.ok(crest.some(p=>p.truckPos[2]<-.4));
 const membranes=bp.filter(p=>p.name.startsWith('PteraHunterCloak')&&p.geoKind==='ptMembrane');
 assert.equal(membranes.length,264);assert.ok(membranes.some(p=>p.truckPos[0]<-3.88)&&membranes.some(p=>p.truckPos[0]>3.88));
 assert.ok(bp.filter(p=>p.name.startsWith('PteraPlasmaArrow')).every(p=>p.geoKind==='ptBeak'||p.geoKind==='ptCuff'));
 const rig=createCybertronForge514Rig(true,0,'j_pteranodon');
 try{
  for(const form of ['beast','robot'] as const){
   rig.update(Number(form==='robot'),{...dyn,signatureArticulation:posePtera(form,restPtera(),-1)});
   const g=placePtera(rig.getPteranodonGeometry(),0)!;
   assert.ok(g.pads.filter(Number.isFinite).length===2);
   assert.ok(g.pads.filter(Number.isFinite).every(p=>Math.abs(p-.023)<.002));
  }
 }finally{rig.dispose();}
});

test('All 2480 Pteranodon opaque identifiers, model/material bindings and scale persist in forward, reverse and action',()=>{
 const r=createCybertronForge514Rig(true,0,'j_pteranodon');
 const records=new Map<number,{name:string;geo:string;mat:string;scale:number[]}>();
 const v=new Vector3(),m=new Matrix4();
 function prove(){
  const s=r.snapshotPteranodonInspection()!;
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
  for(const f of ['beast','robot'] as const)for(const [side,bank] of [[-1,-.55],[1,.58]] as const){
   const d={...restPtera(),mode:'glide' as const,alt:1.5,bank,pitch:.37,speed:6.4};
   for(const a of Object.keys(PTERA_MOVES) as Array<keyof typeof PTERA_MOVES>)
    for(const u of [.05,.32,.51,.77]){r.update(Number(f==='robot'),{...dyn,signatureArticulation:posePtera(f,d,side,a,u)});prove();}
  }
  r.setCharacter('j_stegosaurus');assert.equal(r.snapshotPteranodonInspection(),null);
 }finally{r.dispose();}
});



test('Pteranodon actual named supports remain continuous through runway launch, bank and touchdown at 60 Hz',()=>{
 for(const f of ['beast','robot'] as const){
  const r=createCybertronForge514Rig(true,Number(f==='robot'),'j_pteranodon');
  let d=restPtera(),raise=0,loaded=0,untouched=0,landed=false,pairs=0;
  let previous:{a:number[];z:number[];loaded:boolean[]}|null=null;
  try{
   for(let i=0;i<=253;i++){
    if(i===24)d=setPteraFlight(d,true);
    if(i===119)d=setPteraFlight(d,false);
    const old=d.mode;
    d=stepPtera(d,f,i<20?.52:i>100&&i<119?-.70:0,i>73&&i<102?.25:0,1/60);
    const p=posePtera(f,d,-1);
    r.root.position.set(d.x,raise,d.z);r.root.rotation.y=d.yaw;r.root.updateMatrixWorld(true);
    r.update(Number(f==='robot'),{...dyn,elapsedSec:i/60,signatureArticulation:p});
    const g=r.getPteranodonGeometry(),q=placePtera(g,d.alt)!;raise+=q.y;
    assert.ok(Math.abs(g.floor+q.y-(.023+d.alt))<1e-6);
    if(old==='land'&&d.mode==='ground'){landed=true;assert.ok(Math.min(...q.pads)<.031);}
    const s=r.snapshotPteranodonInspection()!;
    try{
     const sole=PTERA_SOLES.map(n=>s.parts.find(p=>p.name===n)!);
     const v={a:sole.map(o=>o.matrix[12]),z:sole.map(o=>o.matrix[14]),loaded:q.pads.map((x,k)=>x<.058&&p.feet.y[k]<.009)};
     if(previous)for(let k=0;k<2;k++){
      const advance=Math.hypot(v.a[k]-previous.a[k],v.z[k]-previous.z[k]);
      if(v.loaded[k]&&previous.loaded[k]){loaded=Math.max(loaded,advance);pairs++;}
      else untouched=Math.max(untouched,advance);
     }
     previous=v;
    }finally{s.dispose();}
   }
   assert.ok(landed&&pairs>40&&loaded<.043&&untouched<.28,`${f}: landed ${landed}, moves ${loaded}/${untouched}, pairs ${pairs}`);
  }finally{r.dispose();}
 }
});
