import test from 'node:test';
import assert from 'node:assert/strict';
import {Group} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {newRooDrive,stepRooDrive,rooDrivePose,rooGate,rooGround,rooReady,rooSeatSupported,rooSpace,sampleRoo,tickRoo,rooAdvanceFrame,rooRMove,ROO_TIMES,ROO_BINDINGS,type RooMove,type RooPose,type RooSeat} from './kangarooImpulse';
import type {RooForm,RooSide} from './kangarooRoleBody';
import {createCombatArenaState,resetCombatArena,stepCombatArena,rooStrike,rooSpend} from '../engine/cybertronCombatEngine';
import {rooFinishStage,rooContactWitness} from '../engine/kangarooFinishStage';
import {rooFoldCues} from './kangarooRoleBody';
import {rooPortrait,rooPortraitAxes} from '../engine/kangarooPortrait';

const dt=1/60;
const opt={wheelSpinRad:0,steerAngleRad:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
function play(form:RooForm,inputs:[number,RooMove][],opts:{yaw?:number;push?:number;meter?:boolean}={}){
 const s=createCombatArenaState();resetCombatArena(s,0,0,false);if(opts.meter)s.overdrive01=100;
 const a=Number(form==='robot'),rig=createCybertronForge514Rig(true,a,'b_kangaroo'),root=new Group(),body=new Group();
 root.add(body);body.add(rig.root);
 const side:RooSide=-1;
 let x=0,y=0,z=0,yaw=0,bias=[0,0,0,0,0],last:RooPose|undefined,seat:RooSeat|undefined,driver=newRooDrive(form),support=[true,true,false,false,false];
 let action:{move:RooMove;from?:RooPose;x:number;z:number;yaw:number;net:number;clock:number;beat:number;seen:Set<number>}|undefined;
 const hits:{at:number;id:number;move:RooMove}[]=[],began:boolean[]=[],feet:number[][]=[];
 try{
  for(let frame=-42;frame<=237;frame++){
   const t=Math.max(0,frame*dt),w=frame>=0&&t<(opts.push??.52)?1:0;
   if(seat&&!rooReady(seat,form,side,Math.max(t,seat.ready),x,z,yaw))seat=undefined;
   for(const [start,key] of inputs)if(frame===Math.round(start/dt)){
    const m=key==='compress'?rooRMove(true,rooReady(seat,form,side,t,x,z,yaw)):key;
    const stable=(last?.rootLift??0)<.075&&((m!=='compress'&&m!=='release')||support[0]&&support[1]);
    const ok=!action&&!rooGate(m,stable,false,true,rooReady(seat,form,side,t,x,z,yaw),driver.net,s.overdrive01)&&(m!=='tandem'||rooSpend(s));
    began.push(ok);
    if(ok){action={move:m,from:last,x,z,yaw,net:driver.net,clock:0,beat:0,seen:new Set()};driver=newRooDrive(form);seat=undefined;}
   }
   const k=action?tickRoo(action.clock,dt,action.move,action.beat):undefined;
   const v=action&&k?sampleRoo(action.move,k.u,form,side,action.net,action.from):undefined;
   if(!action){if(frame>=0&&t<(opts.yaw??.12))yaw-=dt*(form==='vehicle'?1.2:.92);
      driver=stepRooDrive(driver,w,dt,form,yaw,{x,z});const d=rooSpace(yaw,0,driver.d);
      x=Math.min(5.2,Math.max(-5.2,x+d.x));z=Math.min(14,Math.max(-9,z+d.z));}
   const p=v?.p??rooDrivePose(driver,form,side);p.bias=bias;
   let lead=side as RooSide;
   if(action&&k&&v){
    action.clock=k.clock;const d=rooSpace(action.yaw,v.x,v.z);x=action.x+d.x;z=action.z+d.z;yaw=action.yaw+v.yaw;
    if(k.beat&&action.move!=='compress'){
     const foot=action.move==='release'||action.move==='tandem'; lead=action.move==='tandem'&&action.beat===1?1:side;
     p.probe=foot?'feet':'hands';p.probeSide=foot&&form==='vehicle'?0:lead;
    }
   }
   root.position.set(x,0,z);root.rotation.y=yaw;body.position.y=y;body.rotation.set(v?.pitch??0,0,v?.roll??0);
   rig.update(a,{...opt,elapsedSec:t,signatureArticulation:p});
   const g=rig.getRooGround(),fix=rooGround(g.floor,g.pads,p,dt);
   y+=fix.dy;body.position.y=y;bias=fix.bias;last=p;support=fix.loaded;
   assert.ok([x,y,z,g.floor,...g.pads.filter((_,i)=>form==='vehicle'||i<2||i===4),...p.lift].every(Number.isFinite));
   assert.ok(g.floor+fix.dy>=.0249,'true rendered minimum remains above stage');
   if(action&&k?.beat){
    if(action.move==='compress'&&rooSeatSupported(form,support)){
     const ready=t+ROO_TIMES.compress*(1-.67);seat={form,side,ready,expires:ready+.98,x,z,yaw};feet.push(g.pads.map(n=>n+fix.dy));
    }else if(action.move==='release'||action.move==='tandem'||action.move==='push'||action.move==='catch'){
     const hit=rooStrike(s,action.move,form,lead,support,p.rootLift,rig.getRooSurface(),t,yaw,action.seen);
     if(hit){assert.ok(!action.seen.has(hit.id));action.seen.add(hit.id);hits.push({at:t,move:action.move,id:hit.id});feet.push(g.pads.map(n=>n+fix.dy));}
    }
    action.beat++;
   }
   if(k?.done)action=undefined;
   if(frame>=0)stepCombatArena(s,dt,t,x,y,z,false,false,yaw,z,false,undefined,false,undefined,undefined,undefined,undefined,undefined,rig.getRooHull());
  }
  return {began,hits,feet,meter:s.overdrive01};
 }finally{rig.dispose();}
}

test('Roo normal inputs load both real soles; late shape-only release hits stock #3 in each form',()=>{
 for(const form of ['vehicle','robot'] as const){
  const yes=play(form,[[.9333,'compress'],[1.9833,'release']]);
  assert.deepEqual(yes.began,[true,true]);assert.deepEqual(yes.hits,[{at:2.65,id:3,move:'release'}]);assert.equal(yes.meter,53);
  assert.ok(yes.feet[0][0]<.08&&yes.feet[0][1]<.08);
  if(form==='vehicle'){
   assert.ok(yes.feet[0][4]<.08&&yes.feet[1][0]>.85&&yes.feet[1][1]>.85,'load with tail then actual simultaneous rebound');
  }else assert.ok(yes.feet[1][1]<.08,'opposite rendered boot still planted at hit');
  assert.deepEqual(play(form,[[1.9833,'release']]).began,[false]);
 }
 const wrong=play('robot',[[.9333,'compress'],[1.9833,'release']],{yaw:.31});
 assert.deepEqual(wrong.began,[true,true]);assert.deepEqual(wrong.hits,[]);
 const drift=play('vehicle',[[1.0167,'compress'],[2.0667,'release']],{yaw:.14});
 assert.deepEqual(drift.began,[true,true]);assert.deepEqual(drift.hits,[]);

});

test('Low palms reach actual stock hull; seeded tandem spends once and the second real beat misses',()=>{
 for(const form of ['vehicle','robot'] as const){
  for(const [move,meter] of [['push',40],['catch',34],['tandem',14]] as const){
   const got=play(form,[[.9333,'compress'],[1.9833,move]],{meter:move==='tandem'});
   assert.deepEqual(got.began,[true,true],move);
   assert.deepEqual(got.hits.map(h=>[h.move,h.id]),[[move,3]],move);
   assert.equal(got.meter,meter);
  }
 }
});

test('Roo keyboard scope, support, resource, signed movement and portrait override are explicit',()=>{
 assert.deepEqual(Object.values(ROO_BINDINGS).sort(),['brake','catch','compress','gather','guard','lift','push','release','sidestep','tandem']);
 assert.ok(rooGate('compress',true,false,true,false,1.25,25));
 assert.ok(rooGate('release',false,false,true,true,0,25));
 assert.ok(rooGate('tandem',true,false,true,true,0,99));
 assert.ok(rooGate('brake',true,false,true,true,0,100));
 let d=newRooDrive('vehicle');for(let i=0;i<50;i++)d=stepRooDrive(d,1,dt,'vehicle',0,{x:0,z:14});
 assert.equal(d.net,0);assert.ok(Math.abs(rooDrivePose(d,'vehicle',-1).rootLift)<1e-6);
 d=newRooDrive('vehicle');for(let i=0;i<31;i++)d=stepRooDrive(d,-1,dt,'vehicle',0,{x:0,z:0});
 assert.ok(d.net<-.14&&d.profile==='penta');
 const neutral={form:'vehicle',side:-1,yaw:0,aspect:9/16} as const;
 const points=rooPortraitAxes(neutral).map(()=>[0,2,0] as [number,number,number]);
 const basis={...neutral,points,impact:[1.3,1,3] as [number,number,number],phase:.72};
 assert.equal(rooPortrait(basis)?.weight,0);
 assert.equal(rooPortrait({...basis,confirmed:.72})?.weight,0);
 assert.ok((rooPortrait({...basis,confirmed:.53})?.weight??0)>0);
 assert.equal(rooPortrait({...basis,confirmed:.53,reduced:true})?.weight,0);
 assert.equal(rooPortrait({...basis,confirmed:.53,aspect:16/9})?.weight,0);
 assert.equal(rooPortrait({...basis,confirmed:.53,manual:true}),null);
 const preload=rooPortrait({...basis,load:.51}),rest=rooPortrait(basis);
 assert.ok(preload&&rest&&preload.weight===0&&preload.position[1]<rest.position[1], 'anticipation is lower and actor-only, not hit confirmation');
 assert.deepEqual(rooPortrait({...basis,load:.51,reduced:true}),rooPortrait({...basis,reduced:true}));
 const settled=rooPortrait({...basis,recover:.20});
 assert.ok(settled&&rest&&settled.weight===0&&settled.fov>rest.fov, 'return has a wider, quiet two-foot read');
});

test('Roo practice finishes its physical poses with no arena resolution',()=>{
 for(const move of ['compress','push','catch'] as const){
  let clock=0,index=0,done=false;
  for(let i=0;i<73&&!done;i++){
   const step=rooAdvanceFrame(clock,dt,move,index,false);
   assert.equal(step.contact,-1);
   clock=step.clock;index=step.index;done=step.done;
  }
  assert.ok(done);assert.equal(index,1);
 }
 const beat=rooAdvanceFrame(.60,.033,'compress',0,true);
 assert.equal(beat.index,1);assert.equal(beat.contact,0);
});


test('Deliberate R twice reaches exact same supported finisher as compatibility T',()=>{
 for(const form of ['vehicle','robot'] as const){
  const got=play(form,[[.9333,'compress'],[1.9833,'compress']]);
  assert.deepEqual(got.began,[true,true]);assert.deepEqual(got.hits,[{at:2.65,id:3,move:'release'}]);assert.equal(got.meter,53);
 }
 const unsupported=play('vehicle',[[.8667,'compress'],[.95,'compress']],{push:.59});
 assert.deepEqual(unsupported.hits,[]);
 const wrong=play('robot',[[.9333,'compress'],[1.9833,'compress']],{yaw:.31});
 assert.deepEqual(wrong.began,[true,true]);assert.deepEqual(wrong.hits,[]);
 assert.equal(rooRMove(false,true),'compress');assert.equal(rooRMove(true,false),'compress');
});

test('Mechanical half-fold has separated operating phases; theatrical cue cannot fake a hit',()=>{
 const at0=rooFoldCues(0),at1=rooFoldCues(1);
 for(const k of ['unlock','covers','carriage','ankle','shoulder','cowl','rearBrace','seat'] as const){
   assert.equal(at0[k],0);assert.equal(at1[k],0);
 }
 const unlocked=rooFoldCues(.17),rails=rooFoldCues(.44),hips=rooFoldCues(.67),seated=rooFoldCues(.81);
 assert.ok(unlocked.unlock>.95&&unlocked.shoulder===0&&unlocked.rearBrace===0);
 assert.ok(rails.carriage>.95&&rails.legIndex>rails.skullIndex+.40);
 assert.ok(rooFoldCues(.32).covers>.95&&rooFoldCues(.70).covers===0);
 assert.ok(hips.rearBrace>.95&&hips.unlock===0);
 assert.ok(seated.seat>.95);
 assert.ok(rooFinishStage('compress',.52).amber>70);
 assert.ok(rooFinishStage('release',.48).cyan>100);
 assert.equal(rooFinishStage('release',.60).contact,0);
 assert.equal(rooFinishStage('release',.529,.53).contact,0);
 assert.ok(rooFinishStage('release',.58,.53).contact>.8);
 assert.equal(rooFinishStage('release',.58,.53,true).contact,0);
 assert.equal(rooFinishStage('recover',1).amber,0);
 assert.equal(rooFinishStage('compress',0).aim,0);
 assert.deepEqual(rooContactWitness([[4,0,0],[1,0,0]],[0,0,0]),[1,0,0]);
});
