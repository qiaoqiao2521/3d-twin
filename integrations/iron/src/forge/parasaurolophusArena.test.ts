import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createCombatArenaState,resetCombatArena} from '../engine/cybertronCombatEngine';
import {marchParaWave,startParaWave} from '../engine/parasaurolophusMatch';
import {isParaKey,paraTune,gatePara,drivePara,restPara,posePara} from './parasaurolophusActions';
import {replayPara,type ParaInput} from './parasaurolophusReplay';
const turn=(n:number):ParaInput[]=>[{at:0,turn:1},{at:n,turn:0}];
const R=(at:number):ParaInput=>({at,key:'listen'}),T=(at:number):ParaInput=>({at,key:'call'});
const travel:ParaInput[]=[{at:0,turn:1,forward:1},{at:.11,turn:0},{at:.55,forward:0}];

test('Parasaurolophus timed registers use elapsed windows, native bindings and finite ground steering',()=>{
 for(const e of ['R','T','F','X','U','V','B','J','G','O']){
  assert.ok(isParaKey('cybertron_forge_514','j_parasaurolophus','Key'+e));
  assert.equal(isParaKey('cybertron_forge_514','j_ankylosaurus','Key'+e),false);
  assert.equal(isParaKey('transformium_glb','j_parasaurolophus','Key'+e),false);
 }
 const r=paraTune('focus',2);
 assert.match(gatePara('call',false,true,'focus',r,2.72,0,25)!,/起振/);
 assert.match(gatePara('call',false,true,'focus',r,6.71,0,25)!,/应答/);
 assert.match(gatePara('call',false,true,'open',r,3.92,0,25)!,/R 听管/);
 assert.match(gatePara('counterpoint',false,true,'focus',r,3.92,0,99)!,/满战斗能量/);
 assert.equal(gatePara('counterpoint',false,true,'focus',r,3.92,0,100),null);
 const d=Array.from({length:60}).reduce<ReturnType<typeof restPara>>(p=>drivePara(p,'beast',1,1,1/60),restPara());
 assert.ok(d.speed>3&&d.x<-.85&&d.z>1.35&&d.yaw<-.9);
 const v=posePara('crossover','robot',-1,'open',1),b=posePara('backbeat','robot',-1,'open',1);
 assert.ok(v.x<-1.2&&v.z>.5&&b.z<-1.3&&Math.abs(b.x)<.25);
});

for(const f of ['beast','robot'] as const){
 const isRobot=f==='robot',aim=isRobot?.40:.20,re=isRobot?.76:.29,ti=isRobot?1.72:1.25;
 test(`Parasaurolophus ${f} stock travelling T hits only after actual emission, dark timing and U suppression`,()=>{
  const a=replayPara(f,[...turn(aim),R(re),T(ti)],ti+1.4);
  assert.equal(a.hits.filter(h=>h.key==='call').length,1);
  const h=a.hits[0];assert.ok(h.id===3&&h.band==='open'&&h.flight!>.11&&h.range!>1.30);
  assert.equal(a.launches.length,1);
  const e=a.launches[0];assert.ok(e.origin[2]>1.65&&e.axis[0]<-.22&&e.axis[2]>.69);
  assert.ok(a.beats.every(x=>x.pads.filter((v):v is number=>v!==null).every(v=>Math.abs(v-.023)<.003)));
  assert.ok(a.shots.length===1&&a.shots[0].weight>.94&&a.shots[0].maxNdc<.85);
  assert.equal(a.shots[0].manual,null);assert.equal(a.shots[0].reduced,null);assert.equal(a.shots[0].expired,null);
  const wrong=replayPara(f,[R(re),T(ti)],ti+1.4);
  assert.equal(wrong.launches.length,1);assert.equal(wrong.hits.length,0);assert.equal(wrong.shots.length,0);
  const u=replayPara(f,[...turn(aim),R(re),T(ti),{at:e.sec+.060,key:'muffle'}],ti+1.4);
  assert.equal(u.launches.length,1);assert.equal(u.hits.length,0);assert.equal(u.damped.at(-1)?.waves,1);
  const restored=replayPara(f,[...turn(aim),R(re),T(ti),{at:e.sec+.06,key:'muffle'},T(ti+1.51)],ti+1.60);
  assert.match(restored.rejects.at(-1)?.reason??'',/听管/);
 });
 test(`Parasaurolophus ${f} actual narrower fused aperture gives the distinct long call plus physical F and X`,()=>{
  const focus=replayPara(f,[...turn(isRobot?.41:.24),{at:.73,key:'focus'},R(1.70),T(3.16)],4.32);
  const wide=replayPara(f,[...turn(aim),R(re),T(ti)],ti+1.30);
  assert.ok(focus.launches[0].radius+.041<wide.launches[0].radius);
  assert.ok(focus.hits[0]?.id===3&&focus.hits[0].band==='focus'&&focus.hits[0].range!>wide.hits[0].range!+.36);
  const short=replayPara(f,[...turn(isRobot?.41:.24),{at:.73,key:'focus'},R(1.70),T(2.69)],2.79);
  assert.match(short.rejects.at(-1)?.reason??'',/起振/);
  const shortContact=replayPara(f,isRobot?[...travel,{at:1,key:'nudge'}]:[...turn(.20),{at:.54,key:'nudge'}],1.66);
  assert.equal(shortContact.hits[0]?.id,3);
  const w=replayPara(f,isRobot?[...travel,{at:1,key:'ruffle'}]:[...turn(.12),{at:.54,key:'ruffle'}],1.98);
  assert.equal(w.hits[0]?.id,3);
  assert.equal(replayPara(f,[{at:0,turn:-1},{at:.31,turn:0},{at:isRobot?1:.54,key:'ruffle'}],1.98).hits.length,0);
 });
 test(`Parasaurolophus ${f} already used front hull stops O's second packet physically`,()=>{
  const ordinary=replayPara(f,[...turn(aim),R(re),T(ti)],ti+1.15);
  const {origin,axis,radius}=ordinary.launches[0];
  const arena=createCombatArenaState();resetCombatArena(arena,0,0,false);
  const [near,far,inner]=arena.drones;
  for(const [p,d,x] of [[near,1.50,0],[far,3.45,0],[inner,2.8,-4]] as const)
   Object.assign(p,{x:origin[0]+axis[0]*d+x,y:origin[1]+axis[1]*d,z:origin[2]+axis[2]*d,hp:400,shield:60});
  const hit=(exclude:ReadonlySet<number>,clear:boolean)=>{
   near.x=origin[0]+axis[0]*1.50+(clear?4:0);
   const wave=startParaWave({origin,axis,radius},'focus',0,2,f,new Set(exclude));
   for(let t=0;t<2;t+=1/60){
    const k=marchParaWave(arena,wave,t,1/60);
    if(k.done)return {k,d:wave.distance};
   }
   throw new Error('wave did not finish');
  };
  const blocked=hit(new Set([near.id]),false);
  assert.equal(blocked.k.hit,null);assert.ok(blocked.d<2);assert.equal(near.shield,60);assert.equal(far.shield,60);
  assert.equal(hit(new Set([near.id]),true).k.hit?.id,far.id);
 });
 test(`Parasaurolophus ${f} ordinary unseeded energy reaches 100 then native O actually hits`,()=>{
  const q:ParaInput[]=isRobot?[...turn(.4),R(.76),T(1.72),R(2.99),T(3.95),{at:5.62,turn:1},{at:5.80,turn:0},R(5.86),T(6.82),R(8.55),T(9.51),R(11.26),{at:12.22,key:'counterpoint'}]
    :[...turn(.20),R(.29),T(1.25),R(2.52),T(3.48),R(5.21),T(6.17),R(7.90),T(8.86),R(10.61),{at:11.57,key:'counterpoint'}];
  const run=replayPara(f,q,15.2);
  assert.ok(run.hits.some(h=>h.key==='call'&&h.meter===100));
  assert.ok(run.hits.some(h=>h.key==='counterpoint'));
  assert.deepEqual(run.launches.filter(h=>h.stage>0).map(h=>h.band),['open','focus']);
  assert.ok(run.meter>0&&run.meter<100);
  const quiet=replayPara(f,q.filter(e=>e.at!==q.at(-2)!.at),13.82);
  assert.equal(quiet.meter,100);assert.match(quiet.rejects.at(-1)?.reason??'',/听管/);
 });
}
