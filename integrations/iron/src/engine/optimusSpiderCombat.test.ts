import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createCombatArenaState,resetCombatArena,resolveOptimusStrike,resolveSpiderStrike,makeOptimusPacket,stepOptimusPacket,
  makeSilkBolt,stepSilkBolt,placeSpiderCombatWeb,stepSpiderCombatWeb,spendDuoFinisher,stepCombatArena,type DuoCombatActor} from './cybertronCombatEngine';
import {advanceOp,OP_TIME} from '../forge/optimusRoadActions';
import {advanceSilk,SILK_MOVES} from '../forge/spiderSilkStance';

const body:DuoCombatActor={x:0,y:0,z:0,yaw:0,form:'robot'};
function arena(){
  const s=createCombatArenaState();resetCombatArena(s,0,0);
  for(const [i,d] of s.drones.entries())Object.assign(d,{x:i*2-2,y:3,z:4,shield:60,hp:1000,maxHp:1000,fireCooldownSec:100});
  s.overdrive01=0;return s;
}
test('Optimus three authored X beats damage shield and hull; a miss cannot charge energy',()=>{
  const s=arena(),d=s.drones[1],before=d.hp+d.shield;
  let t=0,beat=0;
  while(t<OP_TIME.backhand){const a=advanceOp(t,1/30,'backhand',beat);t=a.sec;if(a.hit)resolveOptimusStrike(s,'backhand',body,beat++);}
  assert.equal(beat,3);assert.ok(d.hp+d.shield<before);assert.ok(d.hp<1000);assert.ok(s.overdrive01>0);
  for(const enemy of s.drones)Object.assign(enemy,{x:0,z:-15});
  const energy=s.overdrive01;
  assert.deepEqual(resolveOptimusStrike(s,'backhand',body,0),[]);assert.equal(s.overdrive01,energy);
});
test('Optimus R breaks armor and knocks forward; T is a finite forward strike',()=>{
  const s=arena(),front=s.drones[0],rear=s.drones[1],distant=s.drones[2];
  Object.assign(front,{x:0,z:4});Object.assign(rear,{x:0,z:-6});Object.assign(distant,{x:0,z:35});
  resolveOptimusStrike(s,'screen',body,0);resolveOptimusStrike(s,'screen',body,1);
  assert.equal(front.shield,0);assert.ok(front.parts.hull_core.degradation01>0);
  assert.ok(s.signatureTactics.impulses.get(front.id)!.z>0);
  const rearHp=rear.hp,distantHp=distant.hp;s.overdrive01=100;assert.equal(spendDuoFinisher(s),true);
  assert.deepEqual(resolveOptimusStrike(s,'clearance',body,0),[front.id]);
  assert.equal(s.overdrive01,0);assert.equal(spendDuoFinisher(s),false);
  assert.equal(rear.hp,rearHp);assert.equal(distant.hp,distantHp);
});
test('Ion cannon sweeps the traveled segment, damages the first enemy and expires',()=>{
  const s=arena(),[near,far,side]=s.drones;
  Object.assign(near,{x:0,y:3,z:5});Object.assign(far,{x:0,y:3,z:9});Object.assign(side,{x:5,y:3,z:4});
  const shot=makeOptimusPacket([0,3,0],[0,0,1])!;
  let hit:number|null=null;while(shot.remaining>0){const id=stepOptimusPacket(s,shot,.12);if(id!==null)hit=id;}
  assert.equal(hit,near.id);assert.ok(near.shield+near.hp<1060);assert.equal(far.hp+far.shield,1060);
  assert.equal(side.hp+side.shield,1060);assert.equal(shot.remaining,0);
  assert.equal(makeOptimusPacket([0,3,0],[0,0,0]),null);
  const miss=makeOptimusPacket([0,3,0],[0,0,-1])!,energy=s.overdrive01;
  while(miss.remaining>0)stepOptimusPacket(s,miss,.1);
  assert.equal(s.overdrive01,energy);
});
test('Noncombat cannon and silk previews travel without applying hits or gaining energy',()=>{
  const s=arena();s.active=false;
  for(const make of [makeOptimusPacket,makeSilkBolt]){
    const shot=make([0,3,0],[0,0,1])!;
    while(shot.remaining>0)stepOptimusPacket(s,shot,.1);
    assert.ok(shot.p[2]>15);assert.equal(s.overdrive01,0);
  }
  assert.ok(s.drones.every(d=>d.shield===60&&d.hp===1000));
  assert.equal(s.explosions.length,0);
});

test('One swept shot yields one contact, peel or disassembly; a lethal shield break selects only disassembly',()=>{
  for(const [shield,hp,expected] of [[200,500,'contact'],[1,500,'shield'],[1,1,'kill']] as const){
    const s=arena(), target=s.drones[0];
    for(const d of s.drones)d.x=25;
    Object.assign(target,{x:0,y:3,z:4,yawRad:1.4,shield,hp});
    const shot=makeOptimusPacket([0,3,0],[0,0,1])!;
    while(shot.remaining>0)stepOptimusPacket(s,shot,.08);
    assert.deepEqual(s.explosions.map(e=>[e.result,e.part,e.yaw,e.droneKind]),[[expected,target.lastHitPartId,1.4,target.kind]]);
  }
});
test('Spider R can be placed in an empty arena; late entrants are slowed and damaged once',()=>{
  const s=arena(),d=s.drones[0];for(const e of s.drones)e.x=20;
  const web=placeSpiderCombatWeb({...body,form:'beast'},0)!;
  assert.deepEqual(stepSpiderCombatWeb(s,web,.1),[]);assert.equal(s.overdrive01,0);
  Object.assign(d,{x:0,z:6,y:3});assert.deepEqual(stepSpiderCombatWeb(s,web,.2),[d.id]);
  assert.equal(s.signatureControl.get(d.id)?.kind,'web');const hp=d.hp+d.shield,energy=s.overdrive01;
  for(let i=3;i<40;i++)stepSpiderCombatWeb(s,web,i/10);
  assert.equal(d.hp+d.shield,hp);assert.equal(s.overdrive01,energy);
  s.signatureControl.clear();assert.deepEqual(stepSpiderCombatWeb(s,web,6.1),[]);assert.equal(s.signatureControl.size,0);
  resetCombatArena(s,0,0);assert.equal(s.signatureControl.size,0);
});
test('Spider net control changes actual enemy travel and never captures above the visible cage',()=>{
  const slow=arena(),free=arena();
  for(const s of [slow,free])for(const d of s.drones)Object.assign(d,{x:0,z:6,y:3,orbitAngle:4,orbitRadius:6});
  const web=placeSpiderCombatWeb(body,0)!;stepSpiderCombatWeb(slow,web,.1);
  stepCombatArena(slow,.1,.1,0,0,0,false,false);stepCombatArena(free,.1,.1,0,0,0,false,false);
  assert.ok(Math.abs(slow.drones[0].x)<Math.abs(free.drones[0].x));
  slow.drones[0].y=20;slow.signatureControl.clear();stepSpiderCombatWeb(slow,web,.2);
  assert.equal(slow.signatureControl.has(slow.drones[0].id),false);
});
test('Spider F damages a target and briefly slows it without needing an existing net',()=>{
  const s=arena(),d=s.drones[0];for(const e of s.drones)e.x=20;Object.assign(d,{x:0,y:3,z:5});
  const bolt=makeSilkBolt([0,3,0],[0,0,1])!;let hit:number|null=null;
  while(bolt.remaining>0){const id=stepSilkBolt(s,bolt,.12);if(id!==null)hit=id;}
  assert.equal(hit,d.id);assert.ok(d.hp+d.shield<1060);assert.equal(s.signatureControl.get(d.id)?.kind,'web');
});
test('Spider both forms have a real basic attack and a three-beat finisher without an R prerequisite',()=>{
  for(const form of ['beast','robot'] as const){
    const s=arena(),actor={...body,form},d=s.drones[0];d.shield=0;
    resolveSpiderStrike(s,'rake',actor,0);resolveSpiderStrike(s,'rake',actor,1);assert.ok(d.hp<1000);
    s.overdrive01=100;assert.equal(spendDuoFinisher(s),true);let t=0,beat=0;
    while(t<SILK_MOVES.nip.time){const a=advanceSilk('nip',t,1/30,beat);t=a.t;if(a.beat)resolveSpiderStrike(s,'nip',actor,beat++);}
    assert.equal(beat,3);assert.ok(d.hp<750);assert.equal(s.overdrive01,0);
  }
});
test('Native volumes rotate with the actor and exclude rear, distant and high enemies',()=>{
  for(const role of ['optimus','spider'] as const){
    const s=arena();Object.assign(s.drones[0],{x:5,z:0});Object.assign(s.drones[1],{x:-5,z:0});Object.assign(s.drones[2],{x:5,z:0,y:25});
    const a={...body,yaw:Math.PI/2};
    const hits=role==='optimus'?resolveOptimusStrike(s,'backhand',a):resolveSpiderStrike(s,'rake',a);
    assert.deepEqual(hits,[s.drones[0].id]);
  }
});
test('Both finite trials build T from zero, finish three waves, and restart cleanly',()=>{
  for(const role of ['optimus','spider'] as const){
    const s=createCombatArenaState();resetCombatArena(s,0,0,false,false,role);assert.equal(s.overdrive01,0);
    let finishes=0,clock=0;
    for(let action=0;action<45&&!s.duoTrial?.result;action++){
      if(s.overdrive01>=100){
        assert.ok(spendDuoFinisher(s));finishes++;
        if(role==='optimus')resolveOptimusStrike(s,'clearance',body);
        else for(let b=0;b<3;b++)resolveSpiderStrike(s,'nip',body,b);
      }else if(role==='optimus')for(let b=0;b<3;b++)resolveOptimusStrike(s,'backhand',body,b);
      else for(let b=0;b<2;b++)resolveSpiderStrike(s,'rake',body,b);
      for(let f=0;f<22;f++){clock+=.1;stepCombatArena(s,.1,clock,0,0,0,true,false);}
    }
    assert.equal(s.duoTrial?.result,'victory',role);assert.equal(s.wave,3);assert.ok(finishes>0,role);
    const kills=s.kills;stepCombatArena(s,.1,clock+1,0,0,0,false,false);assert.equal(s.wave,3);assert.equal(s.kills,kills);
    resetCombatArena(s,0,0,false,false,role);assert.equal(s.duoTrial?.result,null);assert.equal(s.wave,1);assert.equal(s.overdrive01,0);assert.equal(s.kills,0);
  }
});
test('A trial can fail instead of clamping player health above zero; legacy arenas retain their mode',()=>{
  const s=createCombatArenaState();resetCombatArena(s,0,0,false,false,'optimus');
  s.playerShield=1;s.bolts=[{id:999,x:0,y:2.2,z:0,vx:0,vy:0,vz:0,lifeSec:0,maxLifeSec:1,damage:40,active:true}];
  stepCombatArena(s,.1,.1,0,0,0,false,false);assert.equal(s.playerShield,0);assert.equal(s.duoTrial?.result,'defeat');
  resetCombatArena(s,0,0);assert.equal(s.duoTrial,undefined);assert.equal(s.overdrive01,25);
});
