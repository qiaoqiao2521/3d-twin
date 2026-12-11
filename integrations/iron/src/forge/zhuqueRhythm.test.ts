import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {beginZhuStroke,stampZhuStroke,cancelZhuReturn,canZhuSweep,gateZhu,poseZhu,restZhu,setZhuFlight,stepZhu,zhuGlow,isZhuKey,zhuMatchForm,type ZhuForm} from './zhuqueActions';
import {replayZhu,type ZhuInput} from './zhuqueReplay';
import {placeZhu,zhuScreen,type ZhuCast} from '../engine/zhuqueMatch';
import {createCombatArenaState,resetCombatArena,type EnemyPlasmaBolt} from '../engine/cybertronCombatEngine';
const r:ZhuInput[]=[{at:0,key:'toggle',forward:1},{at:.13,key:'stroke'},{at:.81,key:'sweep'}];
for(const f of ['beast','robot'] as const){
 test(`Zhuque ${f}: ordinary R makes no target mark; current real T lands and drives only hit-bound portrait`,()=>{
  const q=replayZhu(f,r,1.77,{inspect:true});
  assert.deepEqual(q.hits.map(x=>[x.key,x.id,x.sec]),[['sweep',1,1.25]]);
  assert.equal(q.beats[0].key,'stroke');
  assert.ok(q.beats[1].pads.every(x=>x>1.55));
  const a=q.cuts[0];assert.ok(a.maxNdc<=.85&&a.weight>.95);assert.deepEqual([a.manual,a.reduced,a.expired,a.wide],[null,null,null,null]);
  const wrong=replayZhu(f,[r[0],{at:.10,key:'swap'},...r.slice(1)],1.77);
  assert.equal(wrong.accepts.at(-1)?.key,'sweep');
  assert.equal(wrong.hits.length,0);assert.equal(wrong.cuts.length,0);
  assert.match(replayZhu(f,[r[0],r[2]],1.25).rejects[0].why,/落拍/);
  assert.match(replayZhu(f,[...r.slice(0,2),{at:.48,key:'sweep'}],.9).rejects[0].why,/回位/);
  assert.match(replayZhu(f,[...r.slice(0,2),{at:1.42,key:'sweep'}],1.6).rejects[0].why,/落拍/);
 });
 test(`Zhuque ${f} named lead switches; same-side second R blocked; opposite actual bank sustains height`,()=>{
  const first=r.slice(0,2),a=replayZhu(f,[...first,{at:1.12,key:'stroke'}],2.00,{inspect:true});
  assert.match(a.rejects[0].why,/另一侧翼/);
  const b=replayZhu(f,[...first,{at:.94,key:'swap'},{at:1.12,key:'stroke'}],2.00,{inspect:true});
  assert.deepEqual(b.accepts.map(x=>x.side),[-1,1]);assert.equal(b.d.altStreak,2);assert.equal(b.hits.length,0);
  assert.ok(b.d.height>a.d.height+.33,'height must differ, not only an icon');
  const noEnergy=replayZhu(f,[...first,{at:.81,key:'crown'}],1.2);
  assert.match(noEnergy.rejects[0].why,/满能量/);
  const o=replayZhu(f,[...first,{at:.81,key:'crown'}],2.32,{seed:100});
  assert.deepEqual(o.hits.map(h=>[h.key,h.id]),[['crown',1]]);assert.equal(o.beats.filter(x=>x.key==='crown').length,2);
  assert.ok(o.meter>0&&o.meter<100);
 });
 test(`Zhuque ${f} F and X contact distinct stock meshes without prior R`,()=>{
  const base={at:0,key:'toggle' as const,forward:1,turn:1};
  const fSeq:ZhuInput[]=[base,{at:f==='beast'?.17:.20,turn:0},{at:f==='beast'?1.12:1.03,key:'peck'}];
  const xSeq:ZhuInput[]=f==='beast'?[base,{at:.09,turn:0},{at:1.17,key:'heel'}]:[{at:0,key:'toggle',forward:1},{at:.60,key:'heel'}];
  assert.deepEqual(replayZhu(f,fSeq,2).hits.map(x=>[x.key,x.id]),[['peck',f==='beast'?3:2]]);
  assert.deepEqual(replayZhu(f,xSeq,2).hits.map(x=>[x.key,x.id]),[['heel',3]]);
 });
 test(`Zhuque ${f}: actual folded wing intercepts a single crossed pulse; uncovered path still approaches`,()=>{
  const rig=createCybertronForge514Rig(true,Number(f==='robot'),'sh_zhuque'),s=createCombatArenaState();resetCombatArena(s,0,0,false);
  try{
   const d=restZhu(),p=poseZhu(f,d,-1,'screen',.57);
   const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:.4,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};
   rig.update(Number(f==='robot'),{...dyn,signatureArticulation:p});
   const g=rig.getZhuqueGeometry(),q=placeZhu(g,0)!,shape=g.screen.map(q.shift);assert.ok(shape.length>130);
   const [x,y,z]=shape[70],c:ZhuCast={move:'screen',form:f,side:-1,time:.43,beat:0,battle:true,screenUsed:false,hit:new Set()};
   const make=(id:number):EnemyPlasmaBolt=>({id,x,y,z:z+.19,vx:0,vy:0,vz:-12,active:true,lifeSec:0,maxLifeSec:2,damage:15});
   const first=make(71);s.bolts=[first];assert.equal(zhuScreen(s,c,p,shape,.03),71);assert.equal(first.active,false);
   const second=make(72);s.bolts=[second];assert.equal(zhuScreen(s,c,p,shape,.03),null);assert.equal(second.active,true);
   c.screenUsed=false;
   const far={...make(73),x:x+6,y:y+.5};s.bolts=[far];assert.equal(zhuScreen(s,c,p,shape,.03),null);assert.equal(far.active,true);
  }finally{rig.dispose();}
 });
}
test('Role-local input, bank vs settle, real glint and no phantom R readiness',()=>{
 const form:ZhuForm='beast',d=restZhu();
 assert.deepEqual([0,.12,.84,1].map(zhuMatchForm),[0,0,1,1]);
 assert.equal(gateZhu('stroke',d,-1,false,25,true)!==null,true);
 let a=setZhuFlight(d,true);for(let f=0;f<10;f++)a=stepZhu(a,form,1,0,1/60);
 assert.equal(gateZhu('stroke',a,-1,false,25,true),null);
 assert.equal(canZhuSweep(beginZhuStroke(a,-1)),false);
 const ready=stampZhuStroke(beginZhuStroke(a,-1));assert.ok(canZhuSweep(ready));
 assert.ok(!canZhuSweep(cancelZhuReturn(ready)));assert.ok(!canZhuSweep(setZhuFlight(ready,false)));
 assert.ok(zhuGlow(.44,true,false)>zhuGlow(.92,true,false)*4);assert.equal(zhuGlow(.44,false,false),.10);
 let plain=a,wheel=a,gather=a;
 for(let i=0;i<34;i++){
  plain=stepZhu(plain,form,0,0,1/60);
  wheel=stepZhu(wheel,form,0,0,1/60,{m:'wheel',u:Math.min(1,i/(.51*60)),side:-1});
  gather=stepZhu(gather,form,0,0,1/60,{m:'gather',u:Math.min(1,i/(.56*60)),side:-1});
 }
 assert.ok(wheel.x<plain.x-.23&&wheel.yaw<plain.yaw-.06);assert.ok(gather.height<plain.height-.12);
 for(const k of 'LRTFXUBVJGOCQ'){
  assert.equal(isZhuKey('cybertron_forge_514','sh_zhuque','Key'+k),true);
  assert.equal(isZhuKey('cybertron_forge_514','j_pteranodon','Key'+k),false);
  assert.equal(isZhuKey('transformium_glb','sh_zhuque','Key'+k),false);
 }
});
