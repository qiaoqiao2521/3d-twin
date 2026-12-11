import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {DILO_MOVES,diloBranch,driveDilo,gateDilo,isDiloKey,poseDilo,restDilo,type DiloForm} from './dilophosaurusActions';
import {replayDilo,type DiloInput} from './dilophosaurusReplay';
import {placeDilo,screenDiloBolt,type DiloCast} from '../engine/dilophosaurusMatch';
import {createCombatArenaState,resetCombatArena,stepCombatArena,type EnemyPlasmaBolt} from '../engine/cybertronCombatEngine';
const turning=(sec:number,side:number):DiloInput[]=>[{at:0,turn:side},{at:sec,turn:0}];
const r=(at:number):DiloInput=>({at,key:'veil'}),t=(at:number):DiloInput=>({at,key:'answer'});
const early=[r(.17),t(.66)];
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};

test('Dilophosaurus input is native; early/late appearance changes only on actual ongoing veil windows',()=>{
 for(const key of ['R','T','F','X','U','V','B','J','G','O']){
  assert.ok(isDiloKey('cybertron_forge_514','j_dilophosaurus','Key'+key));
  assert.equal(isDiloKey('cybertron_forge_514','j_parasaurolophus','Key'+key),false);
  assert.equal(isDiloKey('transformium_glb','j_dilophosaurus','Key'+key),false);
 }
 assert.deepEqual([.10,.36,.65,.95,1.40].map(diloBranch),[null,'snap',null,'cross',null]);
 assert.match(gateDilo('veil',false,true,2.12,100)!,/步速/);
 assert.match(gateDilo('finale',false,true,0,99)!,/满/);
 assert.equal(gateDilo('finale',false,true,0,100),null);
 let d=restDilo();for(let i=0;i<60;i++)d=driveDilo(d,'beast',1,0,1/60);
 assert.ok(d.speed>4.1&&d.z>3.49);
 const v=poseDilo('sidestep','beast',-1,false,1),b=poseDilo('backstep','beast',-1,false,1);
 assert.ok(v.x<-1.2&&v.z>.4&&b.z<-1.3&&Math.abs(b.x)<.31);
 for(const form of ['beast','robot'] as const)for(const move of ['snap','cross','slash','finale','sidestep','backstep'] as const)
  for(const side of [-1,1] as const)for(let i=0;i<=200;i++){
   const p=poseDilo(move,form,side,false,i/200).pose;
   assert.ok([...p.feetX,...p.feetY,...p.feetZ].every(Number.isFinite),`${form}/${move}/${side}/${i}`);
  }
});
for(const f of ['beast','robot'] as const){
 const robot=f==='robot',left=robot?.47:.30,vr=robot?.525:.355,vt=vr+.99;
 test(`Dilophosaurus ${f} opens an early same-side contact and a late opposite contact; true-hit portrait only`,()=>{
  const first=replayDilo(f,early,1.85,{debug:true});
  assert.deepEqual(first.hits.map(h=>[h.key,h.id]),[['snap',3]]);
  assert.equal(first.accepts[0].side,first.accepts[1].side);
  const late=replayDilo(f,[...turning(left,1),r(vr),t(vt)],vt+1.2);
  assert.deepEqual(late.hits.map(h=>[h.key,h.id]),[['cross',3]]);
  assert.equal(late.accepts[0].side,-late.accepts[1].side);
  for(const data of [first,late]){
   const c=data.cuts[0];assert.ok(c&&c.maxNdc<.843&&c.weight>.94);
   assert.deepEqual([c.manual,c.reduced,c.expired],[null,null,null]);
  }
  const wrong=replayDilo(f,[...turning(.43,-1),r(.55),t(1.04)],2.04);
  assert.equal(wrong.accepts.at(-1)?.key,'snap');assert.equal(wrong.hits.length,0);assert.equal(wrong.cuts.length,0);
  const trap=replayDilo(f,[t(.02),r(.15),t(.90),t(1.76)],2.08);
  assert.deepEqual(trap.accepts.map(x=>x.key),['veil']);assert.equal(trap.rejects.length,3);
 });
 test(`Dilophosaurus ${f} preserves the live fan pose on opposite branch handoff`,()=>{
  const rig=createCybertronForge514Rig(true,Number(robot),'j_dilophosaurus');
  try{
   const q=poseDilo('veil',f,-1,false,.67).pose,after=poseDilo('cross',f,1,false,0,q).pose;
   rig.update(Number(robot),{...dyn,signatureArticulation:q});
   const s=rig.snapshotDilophosaurusInspection()!,a=s.parts.filter(x=>x.name.startsWith('DilophoIronFan')).map(x=>x.matrix);s.dispose();
   rig.update(Number(robot),{...dyn,signatureArticulation:after});
   const h=rig.snapshotDilophosaurusInspection()!,b=h.parts.filter(x=>x.name.startsWith('DilophoIronFan')).map(x=>x.matrix);h.dispose();
   assert.equal(a.length,360);assert.equal(b.length,360);
   for(let i=0;i<a.length;i++)assert.ok(a[i].every((v,j)=>Math.abs(v-b[i][j])<1e-5),String(i));
  }finally{rig.dispose();}
 });
 test(`Dilophosaurus ${f} F, X and funded O contact real stock hull with native geometry and no generic fallback`,()=>{
  const fSeq:DiloInput[]=robot?[{at:.47,key:'jab'}]:[...turning(.10,1),{at:.47,key:'jab'}];
  const xSeq:DiloInput[]=robot?[{at:.47,key:'slash'}]:[{at:0,forward:1},{at:.82,forward:0},{at:1.03,key:'slash'}];
  assert.equal(replayDilo(f,fSeq,1.55).hits[0]?.id,3);
  assert.equal(replayDilo(f,xSeq,2.34).hits[0]?.id,3);
  const final=replayDilo(f,[{at:.47,key:'finale'}],2.78,{seed:100});
  assert.equal(final.beats.filter(x=>x.key==='finale').length,2);
  assert.equal(final.hits[0]?.id,3);assert.ok(final.meter>0&&final.meter<100);
  const short=replayDilo(f,[{at:.03,key:'finale'}],.20);
  assert.equal(short.meter,25);assert.match(short.rejects[0].why,/满/);
 });
 test(`Dilophosaurus ${f} actual cover is one intercepted shot; exposed sole takes damage`,()=>{
  const rig=createCybertronForge514Rig(true,Number(robot),'j_dilophosaurus');
  const arena=createCombatArenaState();resetCombatArena(arena,0,0,false);
  const dt=.03,cast:DiloCast={move:'screen',side:-1,form:f,high:false,origin:restDilo(),time:0,beat:0,
   combat:true,carry:null,hit:new Set(),screenUsed:false};
  try{
   const p=poseDilo('screen',f,-1,false,.53).pose;
   rig.update(Number(robot),{...dyn,dt,signatureArticulation:p});
   const g=rig.getDilophosaurusGeometry(),floor=placeDilo(g)!,pts=g.screen.map(floor.shift);
   assert.ok(pts.length>125);
   const target=pts.find(a=>a[1]>1.5)!;
   const aim=(id:number,[x,y,z]:[number,number,number]):EnemyPlasmaBolt=>({id,x,y,z:z+.21,vx:0,vy:0,vz:-12,
     active:true,lifeSec:0,maxLifeSec:3,damage:15});
   const shot=aim(200,target);arena.bolts=[shot];assert.equal(screenDiloBolt(arena,cast,p,pts,dt),200);assert.equal(shot.active,false);
   const next=aim(201,target);arena.bolts=[next];assert.equal(screenDiloBolt(arena,cast,p,pts,dt),null);assert.equal(next.active,true);
   const leg=g.shell[7],outside=floor.shift(leg.min.map((v,i)=>(v+leg.max[i])*.5) as [number,number,number]);
   const exposed=aim(202,outside);arena.bolts=[exposed];cast.screenUsed=false;
   assert.equal(screenDiloBolt(arena,cast,p,pts,dt),null);
   const f1=stepCombatArena(arena,dt,.12,0,floor.y,0,false,false,0,0,false,undefined,false,undefined,undefined,undefined,undefined,floor.shell);
   assert.ok(f1.playerDamaged&&arena.playerShield<arena.playerMaxShield);
  }finally{rig.dispose();}
 });
}
