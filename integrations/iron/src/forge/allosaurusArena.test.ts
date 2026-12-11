import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {ALLO_MOVES,driveAllo,gateAllo,isAlloKey,poseAllo,restAllo,type AlloForm,type AlloSide} from './allosaurusActions';
import {replayAllo,type AlloInput} from './allosaurusReplay';
import {liveAlloCatch,placeAllo,coverAlloBolt,type AlloCast} from '../engine/allosaurusMatch';
import {createCombatArenaState,resetCombatArena,stepCombatArena,type EnemyPlasmaBolt} from '../engine/cybertronCombatEngine';
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};
const basic:AlloInput[]=[{at:0,turn:1},{at:.18,turn:0},{at:.42,key:'catch'},{at:1.04,key:'answer'}];
test('Allosaurus two native ground forms, signed step and fixed role dispatch only',()=>{
 for(const k of ['R','T','F','X','U','V','B','J','G','Q','O','L','C']){
  assert.ok(isAlloKey('cybertron_forge_514','j_allosaurus','Key'+k));
  assert.equal(isAlloKey('cybertron_forge_514','j_dilophosaurus','Key'+k),false);
  assert.equal(isAlloKey('transformium_glb','j_allosaurus','Key'+k),false);
 }
 assert.match(gateAllo('catch',false,true,2.1,100)!,/收住/);
 assert.match(gateAllo('finish',false,true,0,99)!,/满/);
 assert.match(gateAllo('catch',true,true,0,100)!,/地面/);
 assert.equal(gateAllo('finish',false,true,0,100),null);
 let forward=restAllo(),backward=restAllo();
 for(let i=0;i<60;i++){forward=driveAllo(forward,'beast',1,0,1/60);backward=driveAllo(backward,'robot',-1,0,1/60);}
 assert.ok(forward.z>3.7&&backward.z< -2.7);
 assert.ok(poseAllo('turnout','robot',-1,false,1).x< -1.25&&poseAllo('retract','robot',-1,false,1).z< -1.2);
 for(const f of ['beast','robot'] as const)for(const side of [-1,1] as const)for(const m of Object.keys(ALLO_MOVES) as Array<keyof typeof ALLO_MOVES>)
  for(let i=0;i<=200;i++){
   const p=poseAllo(m,f,side,false,i/200).pose;
   assert.ok([...p.feetX,...p.feetY,...p.feetZ,p.lean,p.twist,p.up].every(Number.isFinite),`${f}/${side}/${m}/${i}`);
  }
});
for(const f of ['beast','robot'] as const){
 const robot=f==='robot';
 test(`Allosaurus ${f} ordinary live catch and counter only hit actual hull; portrait true-hit only`,()=>{
  const hit=replayAllo(f,basic,1.85,{debug:true});
  assert.deepEqual(hit.accepts.map(x=>x.key),['catch','counter']);
  assert.deepEqual(hit.hits.map(x=>[x.key,x.id]),[['counter',3]]);
  assert.equal(hit.beats[0].side,robot?1:-1);
  assert.ok(hit.beats[0].pads.every(y=>y>=.02&&y<=.03));
  const c=hit.cuts[0];assert.ok(c&&c.maxNdc<.86&&c.weight>.92);
  assert.deepEqual([c.manual,c.reduced,c.expired],[null,null,null]);
  const no=[...basic.slice(0,2),{at:1.04,key:'answer'} as const];
  assert.equal(replayAllo(f,no,1.34).accepts.length,0);
  const wait=[...basic.slice(0,3),{at:1.59,key:'answer'} as const];
  const expired=replayAllo(f,wait,1.84);
  assert.equal(expired.rejects.at(-1)?.key,'answer');assert.equal(expired.hits.length,0);
  const early=[...basic.slice(0,3),{at:.88,key:'answer'} as const];
  assert.equal(replayAllo(f,early,1.30).rejects.at(-1)?.key,'answer');
 });
 test(`Allosaurus ${f} loses an actual live obstruction without retaining the enemy; U remains a one-use surface`,()=>{
  const rig=createCybertronForge514Rig(true,Number(robot),'j_allosaurus'),arena=createCombatArenaState();
  resetCombatArena(arena,0,0,false);
  const dt=.03,side=-1 as AlloSide,base:AlloCast={move:'catch',side,form:f,high:false,origin:restAllo(),time:.74,beat:0,
    combat:true,carry:null,hit:new Set(),coverUsed:false};
  try{
   const q=poseAllo('catch',f,side,false,.67).pose;
   rig.update(Number(robot),{...dyn,signatureArticulation:q});
   const g=rig.getAllosaurusGeometry(),ground=placeAllo(g)!;
   assert.ok(g.closure.length>100);
   const [x,y,z]=ground.shift(g.closure[0]),target=arena.drones[2];
   Object.assign(target,{x,y,z});
   const before={...target},meter=arena.overdrive01;
   assert.equal(liveAlloCatch(base,g,ground,arena,.8),true);
   assert.equal(arena.overdrive01,meter);assert.deepEqual(target,before);assert.equal(base.hit.size,0);
   target.z+=8;
   assert.equal(liveAlloCatch(base,g,ground,arena,.8),false);
   const p=poseAllo('cover',f,side,false,.49).pose;
   rig.update(Number(robot),{...dyn,dt,signatureArticulation:p});
   const grd=placeAllo(g)!,pts=g.cover.map(grd.shift);
   assert.ok(pts.length>80);
   const origin=pts.find(v=>v[1]>1.3)!;
   const aim=(id:number,[x,y,z]:[number,number,number]):EnemyPlasmaBolt=>({id,x,y,z:z+.21,vx:0,vy:0,vz:-12,active:true,lifeSec:0,maxLifeSec:3,damage:15});
   const shot=aim(200,origin);arena.bolts=[shot];base.move='cover';
   assert.equal(coverAlloBolt(arena,base,p,pts,dt),200);
   const next=aim(201,origin);arena.bolts=[next];
   assert.equal(coverAlloBolt(arena,base,p,pts,dt),null);assert.ok(next.active);
   const leg=g.shell[7],outside=grd.shift(leg.min.map((v,i)=>(v+leg.max[i])*.5) as [number,number,number]);
   const expose=aim(202,outside);arena.bolts=[expose];base.coverUsed=false;
   assert.equal(coverAlloBolt(arena,base,p,pts,dt),null);
   assert.ok(stepCombatArena(arena,dt,.12,0,grd.y,0,false,false,0,0,false,undefined,false,undefined,undefined,undefined,undefined,grd.shell).playerDamaged);
  }finally{rig.dispose();}
 });
 test(`Allosaurus ${f} handoff transfers current part matrices, including support foot`,()=>{
  const rig=createCybertronForge514Rig(true,Number(robot),'j_allosaurus');
  try{
   const a=poseAllo('catch',f,-1,false,.59).pose;
   rig.update(Number(robot),{...dyn,signatureArticulation:a});
   const before=rig.snapshotAllosaurusInspection()!,entries=before.parts.map(x=>x.matrix);before.dispose();
   const b=poseAllo('counter',f,-1,false,0,a).pose;
   rig.update(Number(robot),{...dyn,signatureArticulation:b});
   const after=rig.snapshotAllosaurusInspection()!;
   try{
    assert.equal(after.parts.length,2480);
    for(let i=0;i<after.parts.length;i++)assert.ok(entries[i].every((v,j)=>Math.abs(v-after.parts[i].matrix[j])<1.2e-5),after.parts[i].name);
   }finally{after.dispose();}
  }finally{rig.dispose();}
 });
}
