import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createCombatArenaState,resetCombatArena,stepCombatArena,type EnemyPlasmaBolt} from '../engine/cybertronCombatEngine';
import {absorbAnkyloBolt,placeAnkylo} from '../engine/ankylosaurusMatch';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {bleedAnkylo,driveAnkylo,emptyAnkyloPressure,gateAnkylo,isAnkyloKey,poseAnkylo,restAnkylo,type AnkyloPoint} from './ankylosaurusActions';
import {replayAnkylo,type AnkyloInput} from './ankylosaurusReplay';
const B=(at:number,sign:number):AnkyloInput[]=>[{at:0,turn:sign},{at,turn:0}];
const hold=()=>[{at:.27,key:'plant'}] as AnkyloInput[];
test('Ankylosaurus native bindings consume real compression, with no cached target or position',()=>{
 for(const c of ['KeyR','KeyT','KeyF','KeyX','KeyU','KeyV','KeyB','KeyJ','KeyG','KeyO']){
  assert.ok(isAnkyloKey('cybertron_forge_514','j_ankylosaurus',c));
  assert.equal(isAnkyloKey('transformium_glb','j_ankylosaurus',c),false);
  assert.equal(isAnkyloKey('cybertron_forge_514','j_spinosaurus',c),false);
 }
 assert.match(gateAnkylo('plant',false,true,1.21,emptyAnkyloPressure(),100)!,/先卸/);
 const load={value:1,cycle:1};
 assert.match(gateAnkylo('ram',false,true,1.01,load,100)!,/先减速/);
 assert.match(gateAnkylo('ram',false,true,0,emptyAnkyloPressure(),100)!,/先 R/);
 assert.match(gateAnkylo('double',false,true,0,load,99)!,/满格/);
 assert.equal(gateAnkylo('double',false,true,0,load,100),null);
 const stationary=bleedAnkylo(load,1.6,0,0),fast=bleedAnkylo(load,1.6,3,0);
 assert.ok(stationary.value>.93);assert.equal(fast.value,0);
 let d=restAnkylo();for(let k=0;k<60;k++)d=driveAnkylo(d,'beast',1,0,1/60);
 assert.ok(d.speed>2.9&&d.z>2.29);
 for(let k=0;k<150;k++)d=driveAnkylo(d,'beast',-1,0,1/60);
 assert.ok(d.speed<-2.9&&d.z<0);
});
for(const f of ['beast','robot'] as const){
 test(`Ankylosaurus ${f} R settles actual support, T contacts stock #3 (wrong side miss), true-hit only portrait`,()=>{
  const a=replayAnkylo(f,[...hold(),{at:1.27,key:'ram'}],2.46);
  assert.deepEqual(a.hits.map(h=>[h.key,h.id,h.u]),[['ram',3,.68]]);
  assert.ok(a.beats.every(b=>b.pads.filter((x):x is number=>x!==null).every(x=>Math.abs(x-.023)<.002)));
  assert.equal(a.beats[0].pressure,1);assert.equal(a.pressure.value,0);
  assert.equal(a.shots.length,1);
  const s=a.shots[0];assert.ok(s.weight>.94&&s.maxNdc<.84&&s.manual===null&&s.reduced===null&&s.expired===null);
  const miss=replayAnkylo(f,[...B(.13,-1),...hold(),{at:1.27,key:'ram'}],2.46);
  assert.equal(miss.rejects.length,0);assert.equal(miss.hits.length,0);assert.equal(miss.shots.length,0);
  const no=replayAnkylo(f,[{at:.01,key:'ram'}],.06);
  assert.match(no.rejects[0].reason,/先 R/);
 });
 test(`Ankylosaurus ${f} short brace/X contact and held O consumes both arena energy and mechanical load`,()=>{
  const a=replayAnkylo(f,[...(f==='beast'?B(.13,1):[]),{at:.63,key:'brace'}],1.36);
  assert.deepEqual(a.hits.map(h=>[h.key,h.id,h.u]),[['brace',3,.56]]);
  const x=replayAnkylo(f,[{at:.63,key:'chisel'}],1.51);
  assert.deepEqual(x.hits.map(h=>[h.key,h.id,h.u]),[['chisel',3,.61]]);
  const o=replayAnkylo(f,[...hold(),{at:1.27,key:'double'}],2.92,{seed:100});
  assert.equal(o.rejects.length,0);assert.equal(o.beats.filter(x=>x.key==='double').length,2);assert.equal(o.pressure.value,0);
  assert.deepEqual(o.hits.map(h=>[h.key,h.id,h.u]),[['double',3,.43]]);
  assert.ok(o.meter>0&&o.meter<100&&o.shots.length===0);
  const none=replayAnkylo(f,[{at:.01,key:'double'}],.07,{seed:100});
  assert.equal(none.meter,100);assert.match(none.rejects[0].reason,/先 R/);
 });
 test(`Ankylosaurus ${f} cover finite real geometry absorbs a covered bolt, but exposed leg still takes damage`,()=>{
  const rig=createCybertronForge514Rig(true,Number(f==='robot'),'j_ankylosaurus');
  const control=createCombatArenaState();resetCombatArena(control,0,0,false);
  const dt=.03;
  try{
   const pose=poseAnkylo('cover',f,-1,true,.53,.92).pose;assert.ok(pose.guard);
   rig.update(Number(f==='robot'),{wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt,signatureArticulation:pose});
   const g=rig.getAnkylosaurusGeometry(),ground=placeAnkylo(g)!,armor=g.plate.map(ground.shift);
   assert.ok(armor.length>180);
   const toward=(id:number,[x,y,z]:AnkyloPoint):EnemyPlasmaBolt=>({id,x,y,z:z+.26,vx:0,vy:0,vz:-12.2,lifeSec:0,maxLifeSec:3,damage:15,active:true});
   const surface=armor.find(p=>p[1]>.9)!;assert.ok(surface);
   let pressure={value:.91,cycle:1};
   for(let id=100;id<103;id++){
    const tip=toward(id,surface);control.bolts=[tip];
    const stopped=absorbAnkyloBolt(control,armor,dt,pressure);assert.equal(stopped.id,id);assert.equal(tip.active,false);
    pressure=stopped.pressure;
   }
   const exhausted=toward(103,surface);control.bolts=[exhausted];
   assert.equal(absorbAnkyloBolt(control,armor,dt,pressure).id,null);assert.equal(exhausted.active,true);
   const leg=g.shell[7],point=ground.shift(leg.min.map((a,i)=>(a+leg.max[i])*.5) as AnkyloPoint);
   const open=toward(104,point);control.bolts=[open];
   assert.equal(absorbAnkyloBolt(control,armor,dt,{value:.91,cycle:1}).id,null);
   const hit=stepCombatArena(control,dt,.03,0,ground.y,0,false,false,0,0,false,undefined,false,undefined,undefined,undefined,undefined,undefined,ground.shell);
   assert.ok(hit.playerDamaged);assert.ok(control.playerShield<control.playerMaxShield);
  }finally{rig.dispose();}
 });
}
