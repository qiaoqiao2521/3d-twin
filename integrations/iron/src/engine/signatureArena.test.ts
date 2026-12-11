import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createCombatArenaState, resetCombatArena, previewSignatureCombat, resolveSignatureCombat, stepCombatArena, stepRegionalSignatureModes } from './cybertronCombatEngine';
import { evaluateCharacterSkillKinematicsInPlace,getCharacterSkillLoadout,type EvaluatedSkillKinematics } from '../forge/characterSignatureSkills';
import { stepRoadPhysicsCoupling } from '../forge/caeAndPhysicsLab';
import { BEAST_COMBAT_CENTER,HORNET_BOOST_SECONDS,stepInsectBattleFlight,stepCraneBattleLift,type SignatureActor } from './signatureTargeting';

const robot: SignatureActor = { x:0,y:2.2,z:0,yaw:0,speed:0,form:'robot', flight:false };
const beast: SignatureActor = {...robot,form:'vehicle'};
function fixture() {
  const state = createCombatArenaState();
  resetCombatArena(state,0,0);
  const [front,deep,side] = state.drones;
  Object.assign(front,{x:0,y:2.4,z:4,orbitAngle:0,orbitRadius:4,hp:400,shield:60});
  Object.assign(deep,{x:.5,y:2.4,z:11,orbitAngle:.5,orbitRadius:11,hp:400,shield:60});
  Object.assign(side,{x:6,y:3,z:5,orbitAngle:6,orbitRadius:5,hp:400,shield:60});
  return {state,front,deep,side};
}
test('same arena: Bee opens a flank, then hits one; Grimlock holds one and interrupts its fire',()=>{
  const {state,front,deep,side}=fixture();
  assert.equal(resolveSignatureCombat(state,'bumblebee','T',robot).accepted,false);
  assert.equal(resolveSignatureCombat(state,'bumblebee','R',{...beast,speed:12}).kind,'flank');
  assert.equal(front.shield,60);
  const bee=resolveSignatureCombat(state,'bumblebee','T',{...robot,x:-2,flankReady:true});
  assert.deepEqual(bee.ids,[front.id]);
  assert.ok(front.parts.left_wing.degradation01>0);
  assert.equal(deep.shield,60);
  assert.equal(side.shield,60);
  assert.equal(resolveSignatureCombat(state,'grimlock','T',robot).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'grimlock','T',beast).ids,[front.id]);
  front.fireCooldownSec=0;
  const coords=[front.x,front.y,front.z];
  stepCombatArena(state,.1,.1,0,0,0,false,false);
  assert.deepEqual([front.x,front.y,front.z],coords);
  assert.equal(state.bolts.length,0);
  for(let i=0;i<26;i++)stepCombatArena(state,.1,.2+i*.1,0,0,0,false,false);
  assert.equal(state.signatureControl.has(front.id),false);
});
test('native Spider and Optimus do not invoke retired shared fields or parry prerequisites',()=>{
  const {state,front}=fixture(),before=front.hp+front.shield;
  for(const kit of ['optimus','spider'] as const)for(const slot of ['R','T'] as const)
    assert.equal(resolveSignatureCombat(state,kit,slot,robot).accepted,false);
  assert.equal(front.hp+front.shield,before);assert.equal(state.signatureWeb,null);
  assert.equal(state.signatureTactics.riposte,0);
});
test('same arena: Superion needs altitude, Devastator shoots through a narrow line but misses the side',()=>{
  const {state,front,deep,side}=fixture();
  assert.equal(resolveSignatureCombat(state,'superion','R',{...robot,altitude:5}).accepted,false);
  const dive=resolveSignatureCombat(state,'superion','R',{...robot,flight:true,y:5,altitude:5});
  assert.ok(dive.ids.includes(front.id));
  assert.ok(front.parts.crest_visor.degradation01>0);
  assert.equal(side.shield,60);
  assert.equal(resolveSignatureCombat(state,'devastator','T',{...robot,charge:1,speed:5}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'devastator','T',robot).accepted,false);
  assert.equal(resolveSignatureCombat(state,'devastator','R',robot).kind,'charge');
  const shot=resolveSignatureCombat(state,'devastator','T',{...robot,charge:1});
  assert.deepEqual(shot.ids,[front.id,deep.id]);
  assert.ok(front.parts.hull_core.degradation01>0);
  assert.equal(side.shield,60);
});

const advance = (state: ReturnType<typeof fixture>['state'], yaw = 0) =>
  stepCombatArena(state, .1, .1, 0, 0, 0, false, false, yaw);
function nextBolt(state: ReturnType<typeof fixture>['state'], x: number, z: number) {
  state.bolts.push({id: 999, x, y: 2.2, z, vx: -x, vy: 0, vz: -z, lifeSec: 0, maxLifeSec: 2, damage: 20, active: true});
}

test('Silverback real-contact role cannot fall back to legacy fire bait or radius',()=>{
  const {state,front,side}=fixture();
  const clock=front.fireCooldownSec,hp=side.hp;
  for(const form of [beast,robot]){
    assert.equal(resolveSignatureCombat(state,'b_chimp','R',form).accepted,false);
    assert.equal(resolveSignatureCombat(state,'b_chimp','T',form).accepted,false);
  }
  assert.equal(front.fireCooldownSec,clock);
  assert.equal(side.hp,hp);
  assert.equal(state.signatureTactics.rage,0);
});

test('Triceratops cannot enter shared line/radius damage in either actual form',()=>{
  const {state}=fixture();
  for(const actor of [robot,beast])for(const slot of ['R','T'] as const)
    assert.equal(resolveSignatureCombat(state,'j_triceratops',slot,actor).accepted,false);
});

test('Chameleon common resolver cannot suppress real firing or manufacture long-range pulls',()=>{
  const {state,front,deep}=fixture();
  const hp=front.hp,shield=front.shield,z=front.z;
  assert.equal(resolveSignatureCombat(state,'b_chameleon','R',beast).accepted,false);
  front.fireCooldownSec=0;
  assert.equal(advance(state).enemyShotFired,true);
  assert.deepEqual(resolveSignatureCombat(state,'b_chameleon','T',beast).ids,[]);
  assert.ok(front.z>=z-.2);assert.equal(front.shield,shield);assert.equal(front.hp,hp);
  assert.equal(deep.shield,60);
});

test('Whale marks the old pack, never hits an unmarked arrival, and loses marks on reset', () => {
  const {state,front,deep,side}=fixture();
  side.x = 32;
  deep.z = -10;
  assert.equal(resolveSignatureCombat(state, 'b_whale', 'T', beast).accepted, false);
  resolveSignatureCombat(state, 'b_whale', 'R', beast);
  assert.equal(front.shield, 60);
  side.x = 5;
  const hit = resolveSignatureCombat(state, 'b_whale', 'T', beast);
  assert.deepEqual(new Set(hit.ids), new Set([front.id, deep.id]));
  assert.equal(side.shield, 60);
  const z = deep.z;
  advance(state);
  assert.ok(deep.z < z);
  resolveSignatureCombat(state, 'b_whale', 'R', beast);
  resetCombatArena(state, 0, 0);
  assert.equal(state.signatureTactics.marked.size, 0);
  assert.equal(state.signatureTactics.impulses.size, 0);
});

test('Scorpion legacy targeting cannot cause a cone hit or timed damage', () => {
  const {state,front}=fixture();
  const initial=[front.hp,front.shield];
  for(const actor of [beast,robot])for(const slot of ['R','T'] as const){
    const result=resolveSignatureCombat(state,'b_scorpion',slot,actor);
    assert.equal(result.accepted,false);assert.equal(result.ids.length,0);
  }
  assert.deepEqual([front.hp,front.shield],initial);
  assert.equal(state.signatureTactics.venom.size,0);
});

test('Falcon old area resolver never applies projected X damage in either flight form', () => {
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:3.4,z:4});
  Object.assign(deep,{x:-3.4,z:4});
  Object.assign(side,{x:0,z:4});
  assert.equal(resolveSignatureCombat(state,'cyber_falcon','T',beast).accepted,false);
  for(const form of ['vehicle','robot'] as const){
    const hit=resolveSignatureCombat(state,'cyber_falcon','T',{...beast,form,flight:true});
    assert.deepEqual(hit.ids,[]);
  }
  assert.equal(side.shield,60);
});

test('Shark legacy cone and radius cannot bypass the actual two-arch contact', () => {
  const {state,front}=fixture();
  assert.equal(resolveSignatureCombat(state,'b_shark','T',beast).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'b_shark','R',beast).ids,[]);
  assert.equal(resolveSignatureCombat(state,'b_shark','T',beast).accepted,false);
  assert.equal(front.shield,60);
});

test('Stego rejects radial and forecast hits; actual tail spans only reach the near rear target',()=>{
  const {state,front,deep,side}=fixture();
  Object.assign(side,{x:-1.65,z:-3.6,y:1.9});
  Object.assign(deep,{x:0,z:-10,y:1.9});
  Object.assign(front,{x:0,z:-1,y:1.9});
  assert.equal(resolveSignatureCombat(state,'j_stegosaurus','R',beast).accepted,false);
  const spans=Array.from({length:4},()=>({a:[-1.7,1.8,-3.6] as const,b:[-1.6,2.0,-3.9] as const}));
  const hit=resolveSignatureCombat(state,'j_stegosaurus','R',beast,undefined,undefined,{spans,beat:'whip'});
  assert.deepEqual(hit.ids,[side.id]);
  const t=resolveSignatureCombat(state,'j_stegosaurus','T',beast,undefined,undefined,{spans,beat:'left',alreadyHit:new Set(hit.ids)});
  assert.deepEqual(t.ids,[]);
  assert.equal(front.shield,60);
  assert.equal(deep.shield,60);
});

test('Rhino rejects a stationary charge and the old projected lane never hits even at speed', () => {
  const {state,front,deep,side}=fixture();
  assert.equal(resolveSignatureCombat(state,'b_rhino','T',beast).accepted,false);
  const hit=resolveSignatureCombat(state,'b_rhino','T',{...beast,speed:8});
  assert.deepEqual(hit.ids,[]);
  assert.equal(front.shield,60);
  assert.equal(deep.shield,60);
  assert.equal(side.shield,60);
});

test('Crocodile grips a single live target, then rolls only that target and frees it sideways', () => {
  const {state,front,side}=fixture();
  assert.equal(resolveSignatureCombat(state,'b_crocodile','T',beast).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'b_crocodile','R',beast).ids,[front.id]);
  side.z=2; side.x=0;
  const currentX=front.x;
  assert.deepEqual(resolveSignatureCombat(state,'b_crocodile','T',beast).ids,[front.id]);
  assert.equal(state.signatureControl.has(front.id),false);
  advance(state);
  assert.ok(front.x>currentX);
  assert.equal(side.shield,60);
  assert.equal(resolveSignatureCombat(state,'b_crocodile','T',beast).accepted,false);
});

test('Bat cannot regain the historical mark or echo cone without a real rig witness',()=>{
  const {state,front,deep}=fixture();front.fireCooldownSec=.32;deep.fireCooldownSec=.31;
  const before=[front.hp,front.shield,front.fireCooldownSec,deep.hp,deep.shield,deep.fireCooldownSec];
  for(const actor of [beast,robot,{...beast,flight:true}])for(const slot of ['R','T'] as const){
    const hit=resolveSignatureCombat(state,'b_bat',slot,actor);
    assert.equal(hit.accepted,false);assert.deepEqual(hit.ids,[]);
  }
  assert.deepEqual([front.hp,front.shield,front.fireCooldownSec,deep.hp,deep.shield,deep.fireCooldownSec],before);
});

test('Mammoth may not reuse the old moving shock lane, brace state, or entangle without its real rig',()=>{
  const {state,front,deep,side}=fixture();
  const original=[front,deep,side].map(d=>[d.x,d.y,d.z,d.hp,d.shield,d.orbitAngle]);
  for(const actor of [beast,robot,{...beast,speed:12},{...robot,speed:12}])for(const slot of ['R','T'] as const){
    const hit=resolveSignatureCombat(state,'b_elephant',slot,actor);
    assert.equal(hit.accepted,false);assert.deepEqual(hit.ids,[]);
  }
  assert.deepEqual([front,deep,side].map(d=>[d.x,d.y,d.z,d.hp,d.shield,d.orbitAngle]),original);
  assert.equal(state.signatureControl.has(front.id),false);
  resetCombatArena(state,0,0);
  assert.equal(resolveSignatureCombat(state,'b_elephant','T',robot).accepted,false);
});

test('K9 scans up to three when braked; volley will not reacquire new or rear targets', () => {
  const {state,front,deep,side}=fixture();
  const late = {...side,id:777,x:0,z:3,y:2.4,alive:false};
  state.drones.push(late);
  assert.equal(resolveSignatureCombat(state,'b_wolfdog','R',{...beast,speed:4}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'b_wolfdog','R',robot).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'b_wolfdog','R',beast).ids,[]);
  assert.equal(front.shield,60);
  late.alive = true;
  deep.z = -8;
  assert.deepEqual(resolveSignatureCombat(state,'b_wolfdog','T',beast).ids,[front.id,side.id]);
  assert.equal(deep.shield,60);
  assert.equal(resolveSignatureCombat(state,'b_wolfdog','T',beast).accepted,false);
  resolveSignatureCombat(state,'b_wolfdog','R',beast);
  for(const drone of state.drones) drone.fireCooldownSec=100;
  for(let i=0;i<83;i++) advance(state);
  assert.equal(resolveSignatureCombat(state,'b_wolfdog','T',beast).accepted,false);
});

test('Cheetah slalom requires speed, reads alternating sides; intercept uses momentum once, on first in lane', () => {
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:1.8,z:3});
  Object.assign(deep,{x:-1.8,z:9});
  Object.assign(side,{x:0,z:3});
  assert.equal(resolveSignatureCombat(state,'b_cheetah','R',{...beast,speed:8.9}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'b_cheetah','R',{...beast,speed:14,flight:true}).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'b_cheetah','R',{...beast,speed:14}).ids,[front.id,deep.id]);
  assert.equal(side.shield,60);
  deep.x=0;
  assert.deepEqual(resolveSignatureCombat(state,'b_cheetah','T',beast).ids,[side.id]);
  assert.equal(resolveSignatureCombat(state,'b_cheetah','T',beast).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'b_cheetah','R',{...beast,speed:14,yaw:Math.PI}).ids,[]);
  assert.equal(resolveSignatureCombat(state,'b_cheetah','T',beast).accepted,false);
});

test('Kangaroo cannot activate a generic range cone, freeze or store an airborne target',()=>{
  const {state}=fixture(),before=state.drones.map(d=>[d.id,d.x,d.y,d.z,d.hp,d.shield]);
  for(const a of [beast,robot])for(const k of ['R','T'] as const){
    const r=resolveSignatureCombat(state,'b_kangaroo',k,a);
    assert.equal(r.accepted,false);assert.deepEqual(r.ids,[]);
  }
  assert.deepEqual(state.drones.map(d=>[d.id,d.x,d.y,d.z,d.hp,d.shield]),before);
  assert.equal(state.signatureTactics.impulses.size,0);
});

test('Rabbit side hop alone is not a counter; an actual bolt crossing the old hitbox enables a ground landing', () => {
  const {state,front,deep,side}=fixture();
  const high={...side,id:580,x:-2.1,y:beast.y+2,z:7};
  state.drones.push(high);
  const hop=resolveSignatureCombat(state,'b_rabbit','R',beast);
  assert.equal(hop.sidestepX,2.1);
  assert.equal(resolveSignatureCombat(state,'b_rabbit','T',beast).accepted,false);
  assert.equal(resolveSignatureCombat(state,'b_rabbit','R',beast).accepted,false);
  for(let i=0;i<31;i++) advance(state);
  nextBolt(state,0,1.2);
  const newHop=resolveSignatureCombat(state,'b_rabbit','R',beast);
  assert.equal(newHop.sidestepX,-2.1);
  const dodge=stepCombatArena(state,.1,4,-2.1,0,0,false,false);
  assert.equal(dodge.perfectDodged,true);
  assert.equal(dodge.playerDamaged,false);
  Object.assign(front,{x:-2.1,y:2.4,z:7});
  Object.assign(deep,{x:-2.1,y:2.4,z:3});
  assert.deepEqual(resolveSignatureCombat(state,'b_rabbit','T',{...beast,x:-2.1}).ids,[front.id]);
  assert.equal(high.shield,60);
  assert.equal(resolveSignatureCombat(state,'b_rabbit','T',beast).accepted,false);
});

test('Stag draws three frozen lanes; each takes its first target, and leaving the anchor cancels T', () => {
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:0,z:6,y:2.4});
  Object.assign(deep,{x:0,z:10,y:2.4});
  Object.assign(side,{x:3.4,z:10,y:2.4});
  const left={...deep,id:584,x:-3.4,z:10,y:2.4};
  const gap={...deep,id:585,x:3.0,z:16,y:2.4};
  state.drones.push(left,gap);
  assert.equal(resolveSignatureCombat(state,'b_stag','T',beast).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'b_stag','R',beast).ids,[front.id,side.id,left.id]);
  assert.equal(state.signatureControl.get(side.id)?.kind,'web');
  assert.deepEqual(resolveSignatureCombat(state,'b_stag','T',{...beast,x:1.5,yaw:Math.PI}).ids,[front.id,side.id,left.id]);
  assert.equal(deep.shield,60);
  assert.equal(gap.shield,60);
  assert.equal(resolveSignatureCombat(state,'b_stag','T',beast).accepted,false);
  resolveSignatureCombat(state,'b_stag','R',beast);
  stepCombatArena(state,.1,1,2.5,0,0,false,false);
  assert.equal(state.signatureTactics.stagAnchor,null);
  assert.equal(resolveSignatureCombat(state,'b_stag','T',beast).accepted,false);
});

test('Tiger has no legacy generic cone, target cache, HP damage or repulsion', () => {
  const {state,front,deep,side}=fixture();
  const unchanged=[front,deep,side].map(d=>[d.hp,d.shield]);
  for(const pilot of [beast,robot]){
    for(const key of ['R','T'] as const){
      const result=resolveSignatureCombat(state,'b_tiger',key,pilot);
      assert.equal(result.accepted,false);
      assert.deepEqual(result.ids,[]);
    }
  }
  assert.deepEqual([front,deep,side].map(d=>[d.hp,d.shield]),unchanged);
  assert.equal(state.signatureTactics.impulses.size,0);
});

test('Panda cannot route through obsolete target-ID/ring selection in either form', () => {
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:.02,z:1.4});Object.assign(deep,{x:0,z:10});Object.assign(side,{x:0,z:-4});
  const values=state.drones.map(d=>[d.id,d.hp,d.shield,d.x,d.z]);
  for(const actor of [beast,{...beast,form:'robot' as const,followUpReady:true}]){
    for(const k of ['R','T'] as const)assert.equal(resolveSignatureCombat(state,'b_panda',k,actor).accepted,false);
  }
  assert.deepEqual(state.drones.map(d=>[d.id,d.hp,d.shield,d.x,d.z]),values);
  assert.equal(state.signatureTactics.impulses.size,0);
});

test('Sabertooth learns an opening side; the two strikes hit only the correct near and far slots', () => {
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:-1.7,z:4});
  Object.assign(deep,{x:2.3,z:11});
  Object.assign(side,{x:-2.3,z:11});
  const center={...front,id:794,x:0,z:5};
  const rear={...deep,id:795,z:-3};
  const lateNear={...front,id:796,z:6};
  state.drones.push(center,rear,lateNear);
  assert.equal(resolveSignatureCombat(state,'b_sabertooth','T',beast).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'b_sabertooth','R',beast).ids,[front.id]);
  assert.equal(state.signatureTactics.saberLead?.side,-1);
  assert.deepEqual(resolveSignatureCombat(state,'b_sabertooth','T',beast).ids,[front.id,deep.id]);
  for(const missed of [side,center,rear,lateNear]) assert.equal(missed.shield,60);
  assert.equal(resolveSignatureCombat(state,'b_sabertooth','T',beast).accepted,false);
  const rightOpening={...beast,yaw:Math.PI};
  assert.equal(resolveSignatureCombat(state,'b_sabertooth','R',rightOpening).accepted,true);
  resetCombatArena(state,0,0);
  assert.equal(state.signatureTactics.saberLead,null);
});

test('Lion must land the beast flare then fire in robot form; first shield stops the beam even if broken', () => {
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:0,z:4,shield:0});
  Object.assign(deep,{x:0,z:11,shield:40});
  side.x=8;
  const behind={...deep,id:797,z:15,shield:30};
  state.drones.push(behind);
  assert.equal(resolveSignatureCombat(state,'b_lion','R',robot).accepted,false);
  assert.equal(resolveSignatureCombat(state,'b_lion','T',robot).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'b_lion','R',beast).ids,[front.id]);
  assert.equal(resolveSignatureCombat(state,'b_lion','T',beast).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'b_lion','T',robot).ids,[front.id,deep.id]);
  assert.equal(deep.shield,0);
  assert.equal(behind.shield,30);
  assert.equal(side.shield,60);
  assert.equal(resolveSignatureCombat(state,'b_lion','T',robot).accepted,false);
});

test('Centipede closes the same S-track segment by segment, rather than an actor-centered sweep', () => {
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:2.65,z:3});
  Object.assign(deep,{x:-2.65,z:9});
  Object.assign(side,{x:2.65,z:15,y:2.4});
  const center={...deep,id:881,x:0,z:9};
  const second={...front,id:882,x:2.5,z:4};
  state.drones.push(center,second);
  assert.equal(resolveSignatureCombat(state,'b_centipede','T',beast).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'b_centipede','R',beast).ids,[front.id,deep.id]);
  assert.equal(resolveSignatureCombat(state,'b_centipede','T',{...beast,x:5}).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'b_centipede','T',{...beast,x:2,yaw:Math.PI}).ids,
    [front.id,deep.id,side.id]);
  assert.ok(state.signatureTactics.impulses.get(deep.id)!.x>0);
  assert.equal(second.shield,60);
  assert.equal(center.shield,60);
  assert.equal(resolveSignatureCombat(state,'b_centipede','T',beast).accepted,false);
});

test('Cobra first makes contact, only then can the split hit the two diagonal branches', () => {
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:0,z:4,y:2.4});
  Object.assign(deep,{x:0,z:11,y:2.4});
  Object.assign(side,{x:2.76,z:10,y:2.4});
  const left={...side,id:884,x:-2.76};
  const high={...side,id:885,y:8};
  state.drones.push(left,high);
  assert.equal(resolveSignatureCombat(state,'b_cobra','R',{...beast,speed:6}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'b_cobra','T',beast).accepted,false);
  assert.equal(resolveSignatureCombat(state,'b_cobra','R',beast).accepted,true);
  const split=resolveSignatureCombat(state,'b_cobra','T',beast);
  assert.deepEqual(split.ids,[front.id,left.id,side.id]);
  assert.equal(split.branchImpacts.length,2);
  assert.equal(deep.shield,60);
  assert.equal(high.shield,60);
  assert.equal(resolveSignatureCombat(state,'b_cobra','T',beast).accepted,false);
  resolveSignatureCombat(state,'b_cobra','R',beast);
  assert.deepEqual(resolveSignatureCombat(state,'b_cobra','T',{...beast,yaw:Math.PI}).ids,[]);
});

test('Crane sword rain stays bound to a world point; high or distant targets do not become homing hits', () => {
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:0,y:2.4,z:7});
  Object.assign(deep,{x:0,y:2.4,z:13});
  Object.assign(side,{x:4,y:2.4,z:7});
  const high={...side,id:886,x:0,y:6,z:7};
  state.drones.push(high);
  const flight={...beast,y:6.5,altitude:6.5,flight:true};
  assert.equal(resolveSignatureCombat(state,'b_crane','R',beast).accepted,true);
  assert.equal(resolveSignatureCombat(state,'b_crane','T',beast).accepted,false);
  assert.equal(resolveSignatureCombat(state,'b_crane','T',{...flight,z:-20}).accepted,false);
  front.x=9;
  side.x=1;
  const rain=resolveSignatureCombat(state,'b_crane','T',{...flight,x:3,yaw:Math.PI});
  assert.deepEqual(rain.ids,[side.id]);
  assert.deepEqual(rain.impact,[0,2.4,7]);
  assert.equal(front.shield,60);
  assert.equal(high.shield,60);
  assert.equal(resolveSignatureCombat(state,'b_crane','T',flight).accepted,false);
});

test('Owl can track one low rear-quarter foe, not its dead-aft or higher neighbor', () => {
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:0,z:-3,y:2});
  Object.assign(side,{x:5,z:-3,y:2.4});
  Object.assign(deep,{x:0,z:3,y:9});
  const flight={...beast,y:6,altitude:6,flight:true};
  assert.equal(resolveSignatureCombat(state,'b_owl','R',beast).accepted,false);
  assert.equal(resolveSignatureCombat(state,'b_owl','R',{...flight,speed:16}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'b_owl','R',flight).accepted,true);
  assert.equal(state.signatureTactics.owlQuarry?.id,side.id);
  front.z=2;
  assert.deepEqual(resolveSignatureCombat(state,'b_owl','T',flight).ids,[side.id]);
  assert.equal(front.shield,60);
  assert.equal(deep.shield,60);
  assert.equal(resolveSignatureCombat(state,'b_owl','T',flight).accepted,false);
});

test('Peacock absorbs at most one bolt per front bank and returns only that bank', () => {
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:0,z:6});
  Object.assign(deep,{x:5,z:3});
  Object.assign(side,{x:-5,z:3});
  assert.equal(resolveSignatureCombat(state,'b_peacock','R',beast).accepted,true);
  assert.equal(resolveSignatureCombat(state,'b_peacock','T',beast).accepted,false);
  nextBolt(state,1.2,0.5);
  assert.equal(advance(state).counterParried,true);
  nextBolt(state,1.2,0.5);
  assert.equal(advance(state).playerDamaged,true);
  nextBolt(state,0,-1.2);
  assert.equal(advance(state).playerDamaged,true);
  // Freeze impact layout after advancing the moving arena.
  Object.assign(front,{x:0,z:6});
  Object.assign(deep,{x:5,z:3,y:2.4});
  Object.assign(side,{x:-5,z:3});
  assert.deepEqual(resolveSignatureCombat(state,'b_peacock','T',beast).ids,[deep.id]);
  assert.equal(front.shield,60);
  assert.equal(side.shield,60);
  assert.equal(resolveSignatureCombat(state,'b_peacock','T',beast).accepted,false);
});

test('Dragonfly hover enables one hit in each height band, not the whole vertical lane', () => {
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:0,z:4,y:2});
  Object.assign(deep,{x:0,z:8,y:6});
  Object.assign(side,{x:0,z:11,y:11});
  const sameBand={...front,id:914,z:5};
  const offAxis={...side,id:916,x:4,z:6};
  const behind={...side,id:917,z:-2};
  state.drones.push(sameBand,offAxis,behind);
  const flight={...beast,y:6,altitude:6,flight:true};
  assert.equal(resolveSignatureCombat(state,'i_dragonfly','R',beast).accepted,false);
  assert.equal(resolveSignatureCombat(state,'i_dragonfly','R',{...flight,speed:18}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'i_dragonfly','T',flight).accepted,false);
  assert.equal(resolveSignatureCombat(state,'i_dragonfly','R',flight).accepted,true);
  assert.equal(resolveSignatureCombat(state,'i_dragonfly','T',{...flight,flight:false}).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'i_dragonfly','T',flight).ids,[front.id,deep.id,side.id]);
  assert.equal(sameBand.shield,60);
  assert.equal(offAxis.shield,60);
  assert.equal(behind.shield,60);
  assert.equal(resolveSignatureCombat(state,'i_dragonfly','T',flight).accepted,false);
});


test('mantis only closes on living R-cut targets and keeps a missed finishing window',()=>{
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:-2,z:5}); Object.assign(side,{x:2,z:6});
  assert.equal(resolveSignatureCombat(state,'i_mantis','R',{...beast,speed:6}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'i_mantis','R',{...beast,flight:true}).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'i_mantis','R',beast).ids,[front.id,side.id]);
  assert.equal(resolveSignatureCombat(state,'i_mantis','T',{...beast,yaw:Math.PI}).ids.length,0);
  assert.equal(state.signatureTactics.mantisCuts?.ids.size,2);
  const hit=resolveSignatureCombat(state,'i_mantis','T',beast);
  assert.deepEqual(hit.ids,[front.id,side.id]);
  assert.equal(hit.branchImpacts.length,1);
  assert.equal(deep.shield,60);
  assert.equal(resolveSignatureCombat(state,'i_mantis','T',beast).accepted,false);
});

test('beetle horn really needs forward speed and twin shield lanes leave center open',()=>{
  const {state,front,deep,side}=fixture();
  assert.equal(resolveSignatureCombat(state,'i_beetle','R',{...beast,speed:5.9}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'i_beetle','R',{...beast,speed:7,flight:true}).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'i_beetle','R',{...beast,speed:6}).ids,[front.id]);
  const centerShield=front.shield;
  Object.assign(deep,{x:-3.1,z:8}); Object.assign(side,{x:3.1,z:7});
  assert.deepEqual(resolveSignatureCombat(state,'i_beetle','T',beast).ids,[side.id,deep.id]);
  assert.equal(front.shield,centerShield);
  assert.ok((state.signatureTactics.impulses.get(deep.id)?.x ?? 0)<0);
  assert.ok((state.signatureTactics.impulses.get(side.id)?.x ?? 0)>0);
  assert.equal(resolveSignatureCombat(state,'i_beetle','T',beast).accepted,false);
});

test('hornet needs real altitude loss and speed, and follows its own still-lower mark only',()=>{
  const {state,front,deep,side}=fixture();
  const fly={...beast,y:11,altitude:11,flight:true,speed:18};
  assert.equal(resolveSignatureCombat(state,'i_hornet','R',{...fly,flight:false}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'i_hornet','R',{...fly,form:'robot'}).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'i_hornet','R',fly).ids,[front.id]);
  assert.equal(resolveSignatureCombat(state,'i_hornet','T',fly).accepted,false);
  const dive={...fly,y:8.5,altitude:8.5};
  assert.equal(resolveSignatureCombat(state,'i_hornet','T',{...dive,speed:13}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'i_hornet','T',{...dive,flight:false}).accepted,false);
  Object.assign(front,{z:-4}); Object.assign(deep,{z:3,x:0});
  assert.equal(resolveSignatureCombat(state,'i_hornet','T',dive).ids.length,0);
  assert.equal(state.signatureTactics.hornetTag?.id,front.id);
  front.z=5;
  assert.deepEqual(resolveSignatureCombat(state,'i_hornet','T',dive).ids,[front.id]);
  assert.equal(deep.shield,60);
  assert.equal(side.shield,60);
  assert.equal(resolveSignatureCombat(state,'i_hornet','T',dive).accepted,false);
});

test('all insect preparation expires and reset clears the three independent states',()=>{
  const {state}=fixture();
  state.signatureTactics.mantisCuts={ids:new Set([state.drones[0].id]),sec:.08};
  state.signatureTactics.beetleBrace=.08;
  state.signatureTactics.hornetTag={id:state.drones[0].id,sec:.08,altitude:10};
  stepCombatArena(state,.1,.1,0,0,0,false,false);
  assert.equal(state.signatureTactics.mantisCuts,null);
  assert.equal(state.signatureTactics.beetleBrace,0);
  assert.equal(state.signatureTactics.hornetTag,null);
  state.signatureTactics.mantisCuts={ids:new Set(),sec:5};
  state.signatureTactics.beetleBrace=6;
  state.signatureTactics.hornetTag={id:1,sec:9,altitude:11};
  resetCombatArena(state,0,0);
  assert.equal(state.signatureTactics.mantisCuts,null);
  assert.equal(state.signatureTactics.beetleBrace,0);
  assert.equal(state.signatureTactics.hornetTag,null);
});

test('butterfly stamps four separate world petals, not its current heading or a full floor',()=>{
  const {state,front,deep,side}=fixture();
  const fly={...beast,y:4,altitude:4,flight:true,speed:8};
  assert.equal(resolveSignatureCombat(state,'i_butterfly','R',{...fly,flight:false}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'i_butterfly','R',{...fly,altitude:2.5}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'i_butterfly','R',{...fly,speed:9.1}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'i_butterfly','R',fly).accepted,true);
  Object.assign(front,{x:-3.4,z:5.5,y:2});
  Object.assign(deep,{x:0,z:11.5,y:2});
  Object.assign(side,{x:3.4,z:11.5,y:2});
  const tooHigh={...front,id:961,x:3.4,y:4};
  const samePetal={...front,id:962,x:-2.7};
  state.drones.push(tooHigh,samePetal);
  assert.equal(resolveSignatureCombat(state,'i_butterfly','T',{...fly,x:4.6}).accepted,false);
  assert.deepEqual(previewSignatureCombat(state,'i_butterfly','T',{...fly,yaw:Math.PI}).targets.map(d=>d.id),[front.id,side.id]);
  const result=resolveSignatureCombat(state,'i_butterfly','T',{...fly,yaw:Math.PI});
  assert.deepEqual(result.ids,[front.id,side.id]);
  assert.equal(result.branchImpacts.length,1);
  assert.equal(deep.shield,60);
  assert.equal(tooHigh.shield,60);
  assert.equal(samePetal.shield,60);
  assert.equal(state.signatureTactics.butterflySeed,null);
});

test('manta wake needs actual swim direction, distance, and two first contact fin hits',()=>{
  const {state,front,deep,side}=fixture();
  const swimmer={...beast,swim:true,speed:10};
  assert.equal(resolveSignatureCombat(state,'m_mantaray','R',{...swimmer,swim:false}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'m_mantaray','R',{...swimmer,flight:true}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'m_mantaray','R',{...swimmer,speed:-12}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'m_mantaray','R',swimmer).accepted,true);
  for(let k=0;k<4;k++) stepRegionalSignatureModes(state,'m_mantaray',{...swimmer,speed:-12},.1);
  assert.equal(state.signatureTactics.mantaWake?.meters,0);
  assert.equal(resolveSignatureCombat(state,'m_mantaray','T',swimmer).accepted,false);
  for(let k=0;k<3;k++) stepRegionalSignatureModes(state,'m_mantaray',swimmer,.1);
  assert.equal(state.signatureTactics.mantaWake?.meters,3);
  assert.equal(resolveSignatureCombat(state,'m_mantaray','T',{...swimmer,yaw:1.1}).accepted,false);
  Object.assign(front,{x:2.9,z:2});
  Object.assign(deep,{x:3,z:4});
  Object.assign(side,{x:-2,z:4});
  const fartherSameFin={...front,id:963,x:-2.65,z:14};
  state.drones.push(fartherSameFin);
  assert.deepEqual(resolveSignatureCombat(state,'m_mantaray','T',swimmer).ids,[front.id,side.id]);
  assert.equal(deep.shield,60);
  assert.equal(fartherSameFin.shield,60);
  assert.equal(state.signatureTactics.mantaWake,null);
});

test('ankylosaur echoes from tail contact, skips crater center, and kicks outward',()=>{
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:0,z:-4,y:1.9});
  Object.assign(deep,{x:3.6,z:-4,y:1.9});
  Object.assign(side,{x:-3.2,z:-4,y:4.0});
  assert.equal(resolveSignatureCombat(state,'j_ankylosaurus','T',beast).accepted,false);
  assert.equal(resolveSignatureCombat(state,'j_ankylosaurus','R',{...beast,flight:true}).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'j_ankylosaurus','R',beast).ids,[front.id]);
  const firstShield=front.shield;
  assert.equal(resolveSignatureCombat(state,'j_ankylosaurus','T',{...beast,speed:3.1}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'j_ankylosaurus','T',{...beast,x:3.3}).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'j_ankylosaurus','T',{...beast,x:.5}).ids,[deep.id]);
  assert.equal(front.shield,firstShield);
  assert.equal(side.shield,60);
  assert.ok((state.signatureTactics.impulses.get(deep.id)?.x ?? 0)>6);
  assert.equal(state.signatureTactics.ankyloPoint,null);
});

test('new preparations die on flight/swim/form exit and on timeout/reset',()=>{
  const {state}=fixture();
  const fly={...beast,y:4,flight:true}, swim={...beast,swim:true,speed:10};
  const fill=()=>{
    state.signatureTactics.butterflySeed={actor:fly,sec:.09};
    state.signatureTactics.mantaWake={yaw:0,meters:1,sec:.09};
    state.signatureTactics.ankyloPoint={x:0,z:-4,originX:0,originZ:0,sec:.09};
  };
  const empty=()=>['butterflySeed','mantaWake','ankyloPoint'].forEach(prop=>
    assert.equal(state.signatureTactics[prop as 'butterflySeed'],null));
  fill();
  stepRegionalSignatureModes(state,'i_butterfly',beast,.1);
  stepRegionalSignatureModes(state,'m_mantaray',{...swim,form:'robot'},.1);
  stepRegionalSignatureModes(state,'j_ankylosaurus',fly,.1);
  empty();
  fill();
  stepCombatArena(state,.1,.1,0,0,0,false,false);
  empty();
  fill();
  resetCombatArena(state,0,0);
  empty();
});

test('raptor needs forward acceleration and real lateral displacement before a diagonal return',()=>{
  const {state,front,deep,side}=fixture();
  const motion={roadSpeedMps:0,wheelOmegaRadPerSec:0,brakingIntensity01:0,jetSkatePitchRad:0};
  for(let k=0;k<20;k++) stepRoadPhysicsCoupling({progress:0,currentRoadSpeedMps:motion.roadSpeedMps,altCruiseSpeedMps:18.5,
    fwdInput:1,mechaWalkSpeedMps:6.5,mechaJetSkateCruise:false,jetpackBarrageActive:false,dt:.025},motion);
  assert.ok(motion.roadSpeedMps>7);
  assert.equal(resolveSignatureCombat(state,'j_velociraptor','R',{...beast,speed:-10}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'j_velociraptor','R',{...beast,flight:true,speed:9}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'j_velociraptor','R',{...beast,speed:motion.roadSpeedMps}).accepted,true);
  assert.equal(resolveSignatureCombat(state,'j_velociraptor','T',{...beast,x:1.14}).accepted,false);
  Object.assign(front,{x:2-.48*4,z:4});
  Object.assign(deep,{x:2-.48*8,z:8});
  Object.assign(side,{x:2+.48*4,z:4});
  assert.deepEqual(resolveSignatureCombat(state,'j_velociraptor','T',{...beast,x:2,yaw:1}).ids,[front.id,deep.id]);
  assert.equal(side.shield,60);
  assert.equal(state.signatureTactics.raptorPlant,null);
});

test('parasaur waits for real tuning time then activates two fixed frontal rings, with a safe gap',()=>{
  const {state,front,deep,side}=fixture();
  const motion={roadSpeedMps:16,wheelOmegaRadPerSec:0,brakingIntensity01:0,jetSkatePitchRad:0};
  for(let k=0;k<28;k++) stepRoadPhysicsCoupling({progress:1,currentRoadSpeedMps:motion.roadSpeedMps,altCruiseSpeedMps:15.2,
    fwdInput:0,mechaWalkSpeedMps:6.5,mechaJetSkateCruise:false,jetpackBarrageActive:false,dt:.025},motion);
  assert.ok(motion.roadSpeedMps<3);
  assert.equal(resolveSignatureCombat(state,'j_parasaurolophus','R',beast).accepted,false);
  assert.equal(resolveSignatureCombat(state,'j_parasaurolophus','R',{...robot,speed:3.1}).accepted,false);
  const parked={...robot,speed:motion.roadSpeedMps};
  assert.equal(resolveSignatureCombat(state,'j_parasaurolophus','R',parked).accepted,true);
  assert.equal(resolveSignatureCombat(state,'j_parasaurolophus','T',parked).accepted,false);
  for(let k=0;k<6;k++) stepCombatArena(state,.1,.1*k,0,0,0,false,false);
  Object.assign(front,{x:1,z:5,y:2.2});
  Object.assign(deep,{x:-2,z:11,y:2.1});
  Object.assign(side,{x:0,z:8,y:2.1});
  const rear={...front,id:971,z:-5};
  const high={...deep,id:972,y:5};
  state.drones.push(rear,high);
  assert.equal(resolveSignatureCombat(state,'j_parasaurolophus','T',{...parked,x:2.11}).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'j_parasaurolophus','T',{...parked,yaw:Math.PI}).ids,[front.id,deep.id]);
  for(const d of [side,rear,high])assert.equal(d.shield,60);
  assert.equal(state.signatureTactics.parasaurTune,null);
});

test('brachio shoulder ray keeps the original range solution instead of following an actor or drone',()=>{
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:0,z:8,y:3});
  Object.assign(deep,{x:0,z:14,y:1.75});
  Object.assign(side,{x:0,z:16,y:4.6});
  assert.equal(resolveSignatureCombat(state,'j_brachiosaurus','R',{...robot,flight:true}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'j_brachiosaurus','R',robot).accepted,true);
  assert.equal(front.shield,60);
  assert.deepEqual(state.signatureTactics.brachioRail?.target,{x:0,y:3,z:8});
  assert.equal(resolveSignatureCombat(state,'j_brachiosaurus','T',{...robot,transforming:true}).accepted,false);
  front.x=4;
  assert.equal(resolveSignatureCombat(state,'j_brachiosaurus','T',{...robot,x:1.26}).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'j_brachiosaurus','T',{...robot,yaw:Math.PI}).ids,[deep.id]);
  assert.equal(front.shield,60);
  assert.equal(side.shield,60);
  assert.equal(state.signatureTactics.brachioRail,null);
});

test('Jurassic preparations clear on incompatible modes, expiry, and restart',()=>{
  const {state}=fixture();
  const fill=()=>{
    state.signatureTactics.raptorPlant={actor:beast,sec:.09};
    state.signatureTactics.parasaurTune={actor:robot,sec:.09};
    state.signatureTactics.brachioRail={actor:robot,target:{x:0,y:3,z:8},sec:.09};
  };
  const empty=()=>['raptorPlant','parasaurTune','brachioRail'].forEach(prop=>
    assert.equal(state.signatureTactics[prop as 'raptorPlant'],null));
  fill();
  stepRegionalSignatureModes(state,'j_velociraptor',robot,.1);
  stepRegionalSignatureModes(state,'j_parasaurolophus',{...robot,transforming:true},.1);
  stepRegionalSignatureModes(state,'j_brachiosaurus',{...robot,flight:true},.1);
  empty();
  fill(); stepCombatArena(state,.1,.1,0,0,0,false,false); empty();
  fill(); resetCombatArena(state,0,0); empty();
});

test('spinosaur displaces both flank targets outward, then hits the remembered low middle only',()=>{
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:-2,z:5,y:2.2});
  Object.assign(side,{x:2,z:7,y:2.2});
  Object.assign(deep,{x:0,z:11,y:2.2});
  const sky={...deep,id:1001,z:9,y:4.1};
  state.drones.push(sky);
  assert.equal(resolveSignatureCombat(state,'j_spinosaurus','R',beast).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'j_spinosaurus','R',robot).ids,[front.id,side.id]);
  assert.ok(state.signatureTactics.impulses.get(front.id)!.x<0);
  assert.ok(state.signatureTactics.impulses.get(side.id)!.x>0);
  stepCombatArena(state,.10,.1,0,0,0,false,false);
  assert.ok(front.x < -2.7 && side.x > 2.7);
  Object.assign(deep,{x:0,z:11,y:2.2});
  Object.assign(sky,{x:0,z:9,y:4.1});
  assert.equal(resolveSignatureCombat(state,'j_spinosaurus','T',{...robot,x:3.41}).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'j_spinosaurus','T',{...robot,x:2,yaw:Math.PI}).ids,[deep.id]);
  assert.equal(sky.shield,60);
  assert.equal(state.signatureTactics.spinoOrigin,null);
});

test('dilophosaur must transform between casts, keeps only two living endpoints and checks the live 3D segment',()=>{
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:-2.8,z:8,y:2.3});
  Object.assign(deep,{x:3.2,z:8.5,y:2.8});
  Object.assign(side,{x:0,z:16,y:2.5});
  assert.equal(resolveSignatureCombat(state,'j_dilophosaurus','R',robot).accepted,false);
  assert.equal(resolveSignatureCombat(state,'j_dilophosaurus','R',beast).accepted,true);
  assert.equal(front.shield,60);
  assert.equal(resolveSignatureCombat(state,'j_dilophosaurus','T',beast).accepted,false);
  assert.equal(resolveSignatureCombat(state,'j_dilophosaurus','T',{...robot,transforming:true}).accepted,false);
  stepRegionalSignatureModes(state,'j_dilophosaurus',{...robot,transforming:true},.1);
  assert.equal(state.signatureTactics.diloPair?.a,front.id);
  deep.alive=false;
  assert.equal(resolveSignatureCombat(state,'j_dilophosaurus','T',robot).accepted,false);
  deep.alive=true; deep.x=16;
  assert.equal(resolveSignatureCombat(state,'j_dilophosaurus','T',robot).accepted,false);
  Object.assign(deep,{x:3.2,z:9.2,y:2.7});
  Object.assign(side,{x:0,z:8.55,y:2.5});
  const above={...side,id:1002,y:5.5};
  const nearButOutside={...side,id:1003,z:6,y:2.5};
  state.drones.push(above,nearButOutside);
  assert.deepEqual(resolveSignatureCombat(state,'j_dilophosaurus','T',robot).ids,[front.id,deep.id,side.id]);
  assert.equal(above.shield,60);
  assert.equal(nearButOutside.shield,60);
  assert.equal(state.signatureTactics.diloPair,null);
});

test('allosaur axe pin holds its original position after the victim moves and hits once per cross stroke',()=>{
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:0,z:6,y:2.2});
  Object.assign(side,{x:4,z:7,y:2.2});
  Object.assign(deep,{x:0,z:12,y:2.2});
  assert.equal(resolveSignatureCombat(state,'j_allosaurus','T',robot).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'j_allosaurus','R',robot).ids,[front.id]);
  Object.assign(front,{x:0,z:10,y:2.2}); // its new point is outside both diagonal strokes
  Object.assign(side,{x:-2.58,z:9,y:2.2});
  Object.assign(deep,{x:1.72,z:8,y:2.2});
  const further={...side,id:1004,x:-4.3,z:11};
  state.drones.push(further);
  assert.equal(resolveSignatureCombat(state,'j_allosaurus','T',{...robot,flight:true}).accepted,false);
  const oldShield=front.shield;
  assert.deepEqual(resolveSignatureCombat(state,'j_allosaurus','T',{...robot,x:1,yaw:Math.PI}).ids,[deep.id,side.id]);
  assert.equal(front.shield,oldShield);
  assert.equal(further.shield,60);
  assert.equal(state.signatureTactics.alloPoint,null);
});

test('Jurassic 13 prep clears on incompatible modes as applicable, expiry, and restart',()=>{
  const {state,front,deep}=fixture();
  const fill=()=>{
    state.signatureTactics.spinoOrigin={actor:robot,sec:.09};
    state.signatureTactics.diloPair={a:front.id,b:deep.id,sec:.09};
    state.signatureTactics.alloPoint={x:0,z:7,yaw:0,sec:.09};
  };
  const empty=()=>['spinoOrigin','diloPair','alloPoint'].forEach(prop=>
    assert.equal(state.signatureTactics[prop as 'spinoOrigin'],null));
  fill();
  stepRegionalSignatureModes(state,'j_spinosaurus',beast,.1);
  stepRegionalSignatureModes(state,'j_dilophosaurus',{...beast,flight:true},.1);
  stepRegionalSignatureModes(state,'j_allosaurus',{...robot,transforming:true},.1);
  empty();
  fill();stepCombatArena(state,.1,.1,0,0,0,false,false);empty();
  fill();resetCombatArena(state,0,0);empty();
});

test('ordinary Crane Flight toggle physically builds and releases a reachable hover with the unchanged mark/range gates',()=>{
  const {state,front}=fixture();
  const baseY=1.65;
  const y=(lift:number, flight:boolean)=>({...beast,y:baseY+lift,altitude:baseY+lift,flight});
  Object.assign(front,{x:0,z:6,y:2.2});
  const ground=y(0,false);
  assert.equal(resolveSignatureCombat(state,'b_crane','R',ground).accepted,true);
  let lift=stepCraneBattleLift(0,true,1/60);
  assert.ok(lift>0 && lift<.3);
  assert.equal(resolveSignatureCombat(state,'b_crane','T',y(lift,true)).accepted,false);
  for(let i=0;i<59;i++) lift=stepCraneBattleLift(lift,true,1/60);
  assert.ok(baseY+lift>4.5);
  assert.equal(resolveSignatureCombat(state,'b_crane','T',{...y(lift,true),z:-30}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'b_crane','T',y(lift,false)).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'b_crane','T',y(lift,true)).ids,[front.id]);
  const descent=stepCraneBattleLift(lift,false,1/60);
  assert.ok(descent>0 && descent<lift && lift-descent<.25);
  for(let i=0;i<100;i++) lift=stepCraneBattleLift(lift,false,1/60);
  assert.ok(lift < .01);
});

test('Pteranodon glider seeds two forward bow windows on ordinary reachable flight; gap/high/late targets miss',()=>{
  const {state,front,deep,side}=fixture();
  const drive={roadSpeedMps:0,wheelOmegaRadPerSec:0,brakingIntensity01:0,jetSkatePitchRad:0};
  for(let i=0;i<30;i++) stepRoadPhysicsCoupling({progress:0,currentRoadSpeedMps:drive.roadSpeedMps,
    altCruiseSpeedMps:23,fwdInput:1,mechaWalkSpeedMps:6.5,mechaJetSkateCruise:false,jetpackBarrageActive:false,dt:.025},drive);
  assert.ok(drive.roadSpeedMps>14);
  const gliding={...beast,flight:true,y:3,altitude:3,speed:drive.roadSpeedMps};
  const archer={...robot,flight:true,y:3.37,altitude:3.37};
  assert.equal(resolveSignatureCombat(state,'j_pteranodon','R',{...gliding,altitude:2.5}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'j_pteranodon','R',{...gliding,speed:-16}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'j_pteranodon','R',gliding).accepted,true);
  assert.equal(resolveSignatureCombat(state,'j_pteranodon','T',gliding).accepted,false);
  stepRegionalSignatureModes(state,'j_pteranodon',{...archer,transforming:true},.05);
  assert.ok(state.signatureTactics.pteraRail);
  Object.assign(front,{x:.8,y:2.55,z:5});
  Object.assign(deep,{x:-.5,y:1.7,z:16});
  Object.assign(side,{x:0,y:2.1,z:11});
  const high={...front,id:1021,y:4,z:5}, late={...front,id:1022,y:2.4,z:8};
  state.drones.push(high,late);
  assert.equal(resolveSignatureCombat(state,'j_pteranodon','T',{...archer,flight:false}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'j_pteranodon','T',{...archer,x:4.3}).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'j_pteranodon','T',{...archer,yaw:Math.PI}).ids,[front.id,deep.id]);
  for (const d of [side,high,late]) assert.equal(d.shield,60);
  assert.equal(state.signatureTactics.pteraRail,null);
});

test('SkyDragon returns once per fixed ellipse arc, not to the original targets, center, or nearby duplicate',()=>{
  const {state,front,deep,side}=fixture();
  const serpent={...beast,flight:true,y:3,altitude:3};
  assert.equal(resolveSignatureCombat(state,'skydragon','R',{...serpent,form:'robot'}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'skydragon','R',{...serpent,flight:false}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'skydragon','R',serpent).accepted,true);
  Object.assign(front,{x:-5.2,z:6.4,y:2.25});
  Object.assign(deep,{x:4.5,z:10.9,y:2.25});
  Object.assign(side,{x:0,z:7,y:2.25});
  const top={...side,id:1023,x:0,z:14.8}, same={...front,id:1024,x:-5.7}, high={...top,id:1025,y:4.6};
  state.drones.push(top,same,high);
  assert.equal(resolveSignatureCombat(state,'skydragon','T',{...serpent,x:18}).accepted,false);
  const strike=resolveSignatureCombat(state,'skydragon','T',{...serpent,yaw:Math.PI});
  assert.equal(strike.ids.length,3);
  assert.deepEqual(new Set(strike.ids),new Set([front.id,deep.id,top.id]));
  for(const d of [side,same,high])assert.equal(d.shield,60);
  assert.equal(strike.branchImpacts.length,2);
  assert.equal(state.signatureTactics.skyCoil,null);
});

test('Zhuque legacy target aliases do not produce marks, remote damage or a ready state',()=>{
  const {state,front,deep,side}=fixture();
  Object.assign(front,{x:.2,z:6,y:2.25});
  Object.assign(deep,{x:0,z:10,y:5.6});
  Object.assign(side,{x:-6,z:3,y:2.8});
  const alive=state.drones.map(v=>v.hp+v.shield);
  for(const alt of [{...robot,flight:true,y:3.42,altitude:3.42},{...beast,flight:true,y:3.42,altitude:3.42},robot])
   for(const k of ['R','T'] as const){
    const r=resolveSignatureCombat(state,'sh_zhuque',k,alt);
    assert.equal(r.accepted,false);assert.deepEqual(r.ids,[]);
   }
  for(let i=0;i<16;i++) stepCombatArena(state,.1,.1*(i+1),0,1,0,false,true);
  assert.deepEqual(state.drones.map(v=>v.hp+v.shield),alive);
});

test('flight prep stops on leaving a live flight mode, ages out, and resets',()=>{
  const {state}=fixture();
  const fill=()=>{
    state.signatureTactics.pteraRail={actor:beast,sec:.08};
    state.signatureTactics.skyCoil={x:0,z:8,yaw:0,sec:.08};
  };
  const empty=()=>{
    assert.equal(state.signatureTactics.pteraRail,null);
    assert.equal(state.signatureTactics.skyCoil,null);
  };
  fill();
  stepRegionalSignatureModes(state,'j_pteranodon',beast,.1);
  stepRegionalSignatureModes(state,'skydragon',{...robot,flight:true},.1);
  stepRegionalSignatureModes(state,'sh_zhuque',robot,.1);
  empty(); fill(); stepCombatArena(state,.1,.1,0,0,0,false,false);
  empty(); fill(); resetCombatArena(state,0,0); empty();
});

test('Octopus rejects synthetic hit-range damage and requires live tentacle contact for both phases',()=>{
  const {state,front,deep,side}=fixture();
  const water={...beast,swim:true};
  Object.assign(front,{x:-3.2,z:5,y:2.2});
  Object.assign(side,{x:3.2,z:6,y:2.2});
  Object.assign(deep,{x:0,z:9,y:2.2});
  const contact = (a:number,z:number)=>({side:(a<0?-1:1) as -1|1,points:[[a,2.2,z-.6],[a,2.2,z+.2]] as const});
  assert.equal(resolveSignatureCombat(state,'m_octopus','R',water).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'m_octopus','R',water,[contact(-3.2,5),contact(3.2,6)]).ids,[front.id,side.id]);
  assert.equal(resolveSignatureCombat(state,'m_octopus','T',water,[contact(-1,5)]).accepted,false);
  for(let i=0;i<6;i++)stepCombatArena(state,.1,.1*i,0,0,0,false,false);
  assert.ok(front.x>-2 && side.x<2);
  assert.equal(state.signatureTactics.octPull?.confirmed.size,2);
  assert.ok(front.z<4&&side.z<5);
  side.z+=5; // marked but not re-contacted by the active closing arm
  const hit=resolveSignatureCombat(state,'m_octopus','T',water,[contact(front.x,front.z)]);
  assert.deepEqual(hit.ids,[front.id]);
  assert.equal(deep.shield,60);
  assert.equal(state.signatureControl.has(front.id),false);
  assert.equal(state.signatureControl.has(side.id),false);
});

test('crab pressure opens only measured pincer contacts and shield-backed center closure',()=>{
  for(const shield of [0,60]) {
    const {state,front,deep,side}=fixture();
    const water={...robot,swim:true};
    const jaw=(side:-1|1,x:number,z:number)=>({side,upper:[x,2.55,z] as const,lower:[x,2.0,z] as const});
    Object.assign(front,{x:0,z:3.6,y:2.2,shield});
    assert.equal(resolveSignatureCombat(state,'m_crab','R',water).accepted,false,'legacy range alone no longer grants charge');
    const contact={beat:'brace' as const,pincers:[jaw(-1,-.22,3.6),jaw(1,.22,3.6)]};
    assert.equal(resolveSignatureCombat(state,'m_crab','R',{...water,flight:true},undefined,contact).accepted,false);
    assert.deepEqual(resolveSignatureCombat(state,'m_crab','R',water,undefined,contact).ids,[front.id]);
    assert.equal(state.signatureTactics.crabCharge?.absorbed,shield-front.shield);
    Object.assign(side,{x:1.95,z:4.1,y:2.2});
    Object.assign(deep,{x:0,z:4.2,y:2.2});
    const left={...side,id:1041,x:-1.95,z:4.1,y:2.2};
    const oldRangeGhost={...front,id:1042,x:-1.95,z:10,y:2.2};
    front.z=-5;
    state.drones.push(left,oldRangeGhost);
    const sides={beat:'sides' as const,pincers:[jaw(-1,left.x,left.z),jaw(1,side.x,side.z)]};
    assert.equal(resolveSignatureCombat(state,'m_crab','T',{...water,x:3.51},undefined,sides).accepted,false);
    const hit=resolveSignatureCombat(state,'m_crab','T',water,undefined,sides);
    assert.deepEqual(hit.ids,[left.id,side.id]);
    assert.equal(deep.shield,60);
    if(shield){
      const charged=state.signatureTactics.crabCharge;
      const oneFinger=resolveSignatureCombat(state,'m_crab','T',water,undefined,{
        beat:'center',pincers:[jaw(-1,-.1,4.2),jaw(1,4,4.2)],alreadyHit:new Set(hit.ids),
      });
      assert.deepEqual(oneFinger.ids,[]);
      state.signatureTactics.crabCharge=charged;
    }
    const center=resolveSignatureCombat(state,'m_crab','T',water,undefined,{
      beat:'center',pincers:[jaw(-1,-.1,4.2),jaw(1,.1,4.2)],alreadyHit:new Set(hit.ids),
    });
    assert.deepEqual(center.ids,shield?[deep.id]:[]);
    assert.equal(state.signatureTactics.crabCharge,null);
  }
});

test('Jellyfish cannot enter superseded shared x/z field pipeline in either form',()=>{
  const {state}=fixture();
  for(const actor of [{...beast,swim:true},{...robot,swim:true}])
    for(const slot of ['R','T'] as const)
      assert.equal(resolveSignatureCombat(state,'m_jellyfish',slot,actor).accepted,false);
});

const insectActor = (lift:number,speed:number,flight=true):SignatureActor =>
  ({...beast,flight,speed,y:BEAST_COMBAT_CENTER+lift,altitude:BEAST_COMBAT_CENTER+lift});
const authoredLead = (id:'i_hornet'|'i_dragonfly',slot:'R'|'T')=>{
  const kit=getCharacterSkillLoadout(id), spec=slot==='R'?kit.tactical:kit.ultimate;
  const out={} as EvaluatedSkillKinematics;
  for(let frame=1;frame<spec.durationSec*60;frame++){
    evaluateCharacterSkillKinematicsInPlace(spec,frame/(60*spec.durationSec),out);
    if(out.climaxWindow)return {frames:frame,poseY:out.liftY};
  }
  throw new Error('authored climax missing');
};

test('Dragonfly ordinary flight and neutral throttle reach both casts without synthetic pose height',()=>{
  const {state,front}=fixture();
  let flight={lift:0,boost:0};
  const drive={roadSpeedMps:24.8,wheelOmegaRadPerSec:0,brakingIntensity01:0,jetSkatePitchRad:0};
  const frame=()=>{
    flight=stepInsectBattleFlight(flight,'i_dragonfly',true,1/60);
    stepRoadPhysicsCoupling({progress:0,currentRoadSpeedMps:drive.roadSpeedMps,altCruiseSpeedMps:0,
      fwdInput:0,mechaWalkSpeedMps:6.5,mechaJetSkateCruise:false,jetpackBarrageActive:false,dt:1/60},drive);
  };
  assert.equal(resolveSignatureCombat(state,'i_dragonfly','R',insectActor(0,24.8)).accepted,false);
  for(let i=0;i<60;i++)frame();
  assert.ok(BEAST_COMBAT_CENTER+flight.lift>4.2&&drive.roadSpeedMps<12);
  for(let i=0;i<authoredLead('i_dragonfly','R').frames;i++)frame();
  assert.equal(resolveSignatureCombat(state,'i_dragonfly','R',insectActor(flight.lift,drive.roadSpeedMps)).accepted,true);
  for(let i=0;i<authoredLead('i_dragonfly','T').frames;i++)frame();
  Object.assign(front,{x:0,z:4,y:2.25});
  assert.ok(resolveSignatureCombat(state,'i_dragonfly','T',insectActor(flight.lift,drive.roadSpeedMps)).ids.includes(front.id));
  stepRegionalSignatureModes(state,'i_dragonfly',insectActor(flight.lift,0,false),.1);
  assert.equal(state.signatureTactics.dragonflyHover,0);
});

test('Hornet existing B pulse supports the authored R lead, natural drop, and live forward T impact',()=>{
  const {state,front}=fixture();
  let flight={lift:0,boost:0};
  const drive={roadSpeedMps:0,wheelOmegaRadPerSec:0,brakingIntensity01:0,jetSkatePitchRad:0};
  const frame=()=>{
    flight=stepInsectBattleFlight(flight,'i_hornet',true,1/60);
    stepRoadPhysicsCoupling({progress:0,currentRoadSpeedMps:drive.roadSpeedMps,altCruiseSpeedMps:23.2,
      fwdInput:1,mechaWalkSpeedMps:6.5,mechaJetSkateCruise:false,jetpackBarrageActive:false,dt:1/60},drive);
  };
  for(let i=0;i<60;i++)frame();
  assert.ok(BEAST_COMBAT_CENTER+flight.lift>4.2&&BEAST_COMBAT_CENTER+flight.lift<7);
  assert.equal(resolveSignatureCombat(state,'i_hornet','R',insectActor(flight.lift,drive.roadSpeedMps)).accepted,false);
  flight.boost=HORNET_BOOST_SECONDS;
  for(let i=0;i<22;i++)frame();
  assert.ok(BEAST_COMBAT_CENTER+flight.lift>7);
  const brief=authoredLead('i_hornet','R');
  assert.ok(brief.poseY>0);
  for(let i=0;i<brief.frames;i++)frame();
  Object.assign(front,{x:0,z:5,y:2.3});
  assert.deepEqual(resolveSignatureCombat(state,'i_hornet','R',insectActor(flight.lift,drive.roadSpeedMps)).ids,[front.id]);
  assert.equal(resolveSignatureCombat(state,'i_hornet','T',insectActor(flight.lift,drive.roadSpeedMps)).accepted,false);
  for(let i=0;i<120;i++)frame(); // B timeout and natural fall; L is still on.
  const dive=authoredLead('i_hornet','T');
  for(let i=0;i<dive.frames;i++)frame();
  const live=insectActor(flight.lift,drive.roadSpeedMps);
  assert.ok(live.y>=4.2&&state.signatureTactics.hornetTag!.altitude-live.y>=2&&live.speed>=14);
  assert.equal(resolveSignatureCombat(state,'i_hornet','T',{...live,speed:-18}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'i_hornet','T',{...live,flight:false}).accepted,false);
  assert.equal(resolveSignatureCombat(state,'i_hornet','T',{...live,altitude:live.y+dive.poseY}).accepted,false);
  assert.deepEqual(resolveSignatureCombat(state,'i_hornet','T',live).ids,[front.id]);
  const descent=stepInsectBattleFlight(flight,'i_hornet',false,1/60);
  assert.ok(descent.lift>0&&descent.lift<flight.lift&&descent.boost===0);
});

test('marine preparation is scoped to the live biome and clears on leaving water, timeout or arena reset',()=>{
  const {state,front}=fixture();
  const alt={...beast,swim:true}, mech={...robot,swim:true};
  const fill=()=>{
    state.signatureTactics.octPull={actor:alt,originDistance:new Map([[front.id,2]]),confirmed:new Set([front.id]),sec:.07};
    state.signatureTactics.crabCharge={actor:mech,absorbed:18,sec:.07};
  };
  const empty=()=>{
    assert.equal(state.signatureTactics.octPull,null);
    assert.equal(state.signatureTactics.crabCharge,null);
  };
  fill();
  stepRegionalSignatureModes(state,'m_octopus',{...alt,swim:false},.1);
  stepRegionalSignatureModes(state,'m_crab',{...mech,flight:true},.1);
  empty();fill();stepCombatArena(state,.1,.1,0,0,0,false,false);empty();fill();resetCombatArena(state,0,0);empty();
});
