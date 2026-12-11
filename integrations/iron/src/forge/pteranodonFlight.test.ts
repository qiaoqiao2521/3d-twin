import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {canPteraGlide,gatePtera,isPteraKey,posePtera,restPtera,setPteraFlight,stepPtera,type PteraForm} from './pteranodonActions';
import {pteraCover,placePtera,type PteraCast} from '../engine/pteranodonMatch';
import {createCombatArenaState,resetCombatArena,type EnemyPlasmaBolt} from '../engine/cybertronCombatEngine';
import {replayPtera,type PteraInput} from './pteranodonReplay';
const dt=1/60;const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
function launch(form:PteraForm){
 let d=setPteraFlight(restPtera(),true);
 for(let i=0;i<66;i++)d=stepPtera(d,form,0,0,dt);
 return d;
}
for(const f of ['beast','robot'] as const){
 test(`Pteranodon ${f} only gets initiation power; W dives and S pays speed for flare; genuine continuous landing`,()=>{
  const a=launch(f),n=a.alt+a.speed**2/12;
  assert.equal(a.mode,'glide');assert.ok(a.alt>1.2&&a.speed>4.5);assert.ok(canPteraGlide(a));
  const w={...a},s={...a};let x=w,y=s,r=a,fold={...a,wide:false};
  for(let i=0;i<18;i++){
   x=stepPtera(x,f,1,0,dt);y=stepPtera(y,f,-1,0,dt);r=stepPtera(r,f,0,0,dt);fold=stepPtera(fold,f,0,0,dt);
   for(const d of [x,y])assert.ok(d.alt+d.speed**2/12<n+.01);
  }
  assert.ok(x.speed>r.speed&&r.speed>y.speed&&x.alt<r.alt&&r.alt<y.alt);
  assert.ok(fold.alt<r.alt&&fold.span<r.span);
  const wall=stepPtera({...a,x:-6.6,z:18,yaw:-.48},f,0,0,dt);
  assert.ok(wall.alt>1&&wall.speed>5&&wall.advance<.02&&!canPteraGlide(wall));

  const steps=[setPteraFlight(a,false)];
  for(let i=0;i<220;i++)steps.push(stepPtera(steps.at(-1)!,f,0,0,dt));
  assert.ok(steps.some(x=>x.mode==='land'));assert.equal(steps.at(-1)!.mode,'ground');
  assert.equal(steps.at(-1)!.alt,0);
  for(let i=1;i<steps.length;i++){
   assert.ok(steps[i].alt>=0);
   assert.ok(Math.abs(steps[i].speed-steps[i-1].speed)<.72);
  }
 });
 test(`Pteranodon ${f} usual launch closes an actual T path; wrong heading and ground T are distinct negatives`,()=>{
  const basic:PteraInput[]=[{at:0,key:'toggle',turn:f==='beast'?1:0},...(f==='beast'?[{at:.32,turn:0}]:[]),{at:.87,forward:1},{at:1.05,key:'pass'}];
  const hit=replayPtera(f,basic,1.77,{inspect:true});
  assert.deepEqual(hit.hits.map(x=>[x.key,x.id]),[['pass',3]]);
  assert.equal(hit.flights[0].mode,'launch');assert.equal(hit.flights[1].mode,'glide');
  const b=hit.beats[0];assert.ok(b.pads.every(v=>v>.65));
  if(f==='robot'){
   assert.ok(b.aperture&&Math.abs(Math.hypot(...b.aperture.axis)-1)<1e-7);
   assert.ok(hit.hits[0].sec>b.sec,'not an instantaneous lane hit');
  }else assert.equal(b.aperture,null);
  const c=hit.cuts[0];assert.ok(c&&c.maxNdc<.855&&c.weight>.94);
  assert.deepEqual([c.manual,c.reduced,c.expired],[null,null,null]);
  const miss:PteraInput[]=[{at:0,key:'toggle',turn:-1},{at:.61,turn:0},...basic.slice(-2)];
  const wrong=replayPtera(f,miss,1.77);
  assert.equal(wrong.accepts[0]?.key,'pass');assert.equal(wrong.hits.length,0);assert.equal(wrong.cuts.length,0);
  assert.match(replayPtera(f,[{at:0,key:'pass'}],.20).rejects[0].why,/滑翔/);
  const noMeter=replayPtera(f,[{at:0,key:'toggle'},{at:1.12,key:'finale'}],1.35);
  assert.match(noMeter.rejects[0].why,/满战斗能量/);assert.equal(noMeter.meter,25);
 });
 test(`Pteranodon ${f} independent F and X hit ordinary geometry and fueled O can actually arrive`,()=>{
  const key=(at:number,turn:number,m:'peck'|'edge')=>[
   {at:0,key:'toggle',turn:turn?1:0},...(turn?[{at:turn,turn:0}]:[]),{at,key:m},
  ].sort((a,b)=>a.at-b.at) as PteraInput[];
  const fKey=f==='beast'?key(1.65,1,'peck'):key(.60,.70,'peck');
  const xKey=f==='beast'?key(.55,0,'edge'):key(.83,.50,'edge');
  assert.equal(replayPtera(f,fKey,2.2).hits[0]?.id,f==='beast'?2:1);
  assert.equal(replayPtera(f,xKey,1.75).hits[0]?.id,1);
  const q:PteraInput[]=[{at:0,key:'toggle',turn:f==='beast'?1:0},...(f==='beast'?[{at:.32,turn:0}]:[]),
   {at:.87,forward:f==='beast'?0:1},{at:1.05,key:'finale'}];
  const o=replayPtera(f,q,2.46,{seed:100});
  assert.equal(o.hits.find(x=>x.key==='finale')?.id,3);
  assert.ok(o.meter>0&&o.meter<100);
 });
 test(`Pteranodon ${f} cover acts only on an actual piece once; uncovered enemy trajectory remains`,()=>{
  const r=createCybertronForge514Rig(true,Number(f==='robot'),'j_pteranodon'),a=createCombatArenaState();resetCombatArena(a,0,0,false);
  const cast:PteraCast={move:'cover',form:f,side:-1,time:.31,beat:0,battle:true,guardUsed:false,hit:new Set()};
  try{
   const d=restPtera(),p=posePtera(f,d,-1,'cover',.53);
   r.update(Number(f==='robot'),{...dyn,signatureArticulation:p});
   const g=r.getPteranodonGeometry(),ground=placePtera(g,0)!,v=g.cover.map(ground.shift);
   assert.ok(v.length>80);
   const [x,y,z]=v.at(-10)!;
   const bolt=(id:number):EnemyPlasmaBolt=>({id,x,y,z:z+.19,vx:0,vy:0,vz:-12,active:true,lifeSec:0,maxLifeSec:3,damage:15});
   const a0=bolt(72);a.bolts=[a0];assert.equal(pteraCover(a,cast,p,v,.03),72);assert.equal(a0.active,false);
   const a1=bolt(73);a.bolts=[a1];assert.equal(pteraCover(a,cast,p,v,.03),null);assert.equal(a1.active,true);
   const a2={...bolt(74),x:6,y:.36,z:1};a.bolts=[a2];cast.guardUsed=false;
   assert.equal(pteraCover(a,cast,p,v,.03),null);assert.equal(a2.active,true);
  }finally{r.dispose();}
 });
}
test('native pilot dispatch, spirit shot energy and flight requirements are isolated',()=>{
 for(const code of ['L','R','T','F','X','U','V','B','J','G','O','Q','C']){
  assert.ok(isPteraKey('cybertron_forge_514','j_pteranodon','Key'+code));
  assert.equal(isPteraKey('cybertron_forge_514','j_allosaurus','Key'+code),false);
  assert.equal(isPteraKey('transformium_glb','j_pteranodon','Key'+code),false);
 }
 assert.equal(gatePtera('finale',launch('robot'),true,100,false),null);
 assert.notEqual(gatePtera('finale',restPtera(),true,100,false),null);
});
