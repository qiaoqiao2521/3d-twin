import assert from 'node:assert/strict';
import { test } from 'node:test';
import {Group} from 'three';
import {createCybertronForge514Rig} from '../forge/forgeAssembly514';
import {advancePanda,pandaBlock,pandaGroundFix,pandaHoldPose,pandaLoadedSeat,pandaRest,pandaTravel,pandaTurn,samplePanda,PANDA_BEATS,PANDA_KEYS,PANDA_LENGTH, type PandaGrip,type PandaMove} from '../forge/pandaForgeActions';
import type {PandaForm} from '../forge/pandaRoleBody';
import {createCombatArenaState,resetCombatArena,stepCombatArena,pandaGripContact,pandaResolve,pandaSpend} from './cybertronCombatEngine';
import {pandaCamera,pandaCameraAxes} from './pandaPortrait';

const dt=1/60, base={wheelSpinRad:0,steerAngleRad:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
type Outcome={id:number;meter:number;t:number};
function run(form:PandaForm,turn:number,plan:ReadonlyArray<readonly [number,PandaMove]>,end=2.8){
  const p=Number(form==='robot'),state=createCombatArenaState();
  resetCombatArena(state,0,0,false);
  const root=new Group(),pivot=new Group(),rig=createCybertronForge514Rig(true,p,'b_panda');
  root.add(pivot);pivot.add(rig.root);
  let lane=0,z=0,y=0,yaw=0,bias=[0,0,0,0],grip:PandaGrip|undefined,iPlan=0,hold=0;
  const side=-1 as const,inputs: Array<[PandaMove,boolean]>=[],outcomes:Outcome[]=[],seats: number[][]=[];
  let action:{move:PandaMove;clock:number;beat:number;x:number;z:number;grasp:number}|null=null;
  for(let i=-26;i<=Math.round(end/dt);i++){
    const now=Math.max(0,i*dt),e=plan[iPlan];
    if(e&&i===Math.round(e[0]/dt)){
      iPlan++;
      const ok=!action&&!pandaBlock(e[1],true,false,true,pandaLoadedSeat(grip,form,side,now,lane,z,yaw),0,state.overdrive01);
      inputs.push([e[1],ok]);
      if(ok){action={move:e[1],clock:0,beat:0,x:lane,z,grasp:hold};grip=undefined;hold=0;}
    }
    if(i>=0&&now<turn&&!action)yaw=pandaTurn(yaw,1,dt,form);
    const q=action?advancePanda(action.clock,dt,action.move,action.beat):null;
    const pose=q&&action?samplePanda(action.move,q.u,form,side,0,action.grasp):null;
    if(!action&&grip)hold=1;
    const cmd=pose?.pose??(hold>0?pandaHoldPose(form,side,hold):pandaRest(form,side));
    cmd.bias=bias;
    if(action&&q&&pose){
      action.clock=q.clock;
      const shift=pandaTravel(yaw,pose.x,pose.z);
      lane=action.x+shift.x;z=action.z+shift.z;
      if(q.beat){cmd.probe=action.move==='seat'?'seat':'strike';cmd.tip=1;action.beat++;}
    }
    root.position.set(lane,0,z);root.rotation.y=yaw;pivot.position.y=y;pivot.rotation.set(pose?.pitch??0,0,pose?.roll??0);
    rig.update(p,{...base,elapsedSec:now,signatureArticulation:cmd});
    const floor=rig.getPandaGround(),s=pandaGroundFix(floor.floor,floor.pads,cmd,dt);
    y+=s.dy;bias=s.next;pivot.position.y=y;
    if(action&&q?.beat){
      const g=rig.getPandaShapes();
      if(action.move==='seat'){
        if(pandaGripContact(form,side,s.loaded,g)){
          grip={form,side,until:now+2.30,supportX:lane,supportZ:z,supportYaw:yaw};
          seats.push(floor.pads.map(v=>v+s.dy));
        }
      }else if(action.move==='return'&&pandaGripContact(form,side,s.loaded,g,true)){
        const h=pandaResolve(state,'return',form,side,s.loaded,g.tip,now);
        if(h)outcomes.push({id:h.id,meter:state.overdrive01,t:now});
      }
    }
    if(q?.done)action=null;
    if(i>=0)stepCombatArena(state,dt,now,lane,y,z,false,false,yaw,z,false,undefined,false,undefined,undefined,undefined,undefined,undefined,rig.getPandaPlayerHull());
  }
  rig.dispose();
  return {outcomes,seats,inputs};
}
test('Panda stock R only seats real paws; contact-only T under tuned ordinary player yaw in both forms',()=>{
  for(const [form,correct,wrong] of [['vehicle',.34,.22],['robot',.61,.34]] as const){
    const plan=[[.65,'seat'],[1.85,'return']] as const;
    const hit=run(form,correct,plan),miss=run(form,wrong,plan);
    assert.deepEqual(hit.inputs,[['seat',true],['return',true]]);
    assert.deepEqual(hit.outcomes.map(x=>[x.id,x.meter]),[[3,53]]);
    assert.ok(Math.abs(hit.outcomes[0].t-2.7166666667)<1e-7);
    assert.equal(hit.seats.length,1);
    assert.ok(hit.seats[0].slice(2).every(v=>Math.abs(v-.024)<.001));
    if(form==='vehicle'){assert.ok(hit.seats[0][0]>1.2);assert.ok(Math.abs(hit.seats[0][1]-.024)<.001);}
    assert.deepEqual(miss.inputs,[['seat',true],['return',true]]);
    assert.deepEqual(miss.outcomes,[]);
  }
});
test('Panda grip cannot be created by arc, absent hands, lost support, changed form, heading or expiry',()=>{
  const g={left:[[-.01,1,1]] as [number,number,number][],right:[[.01,1,1]] as [number,number,number][],seat:[[0,1,1]] as [number,number,number][]};
  assert.equal(pandaGripContact('robot',-1,[false,false,true,true],g),true);
  assert.equal(pandaGripContact('robot',-1,[false,false,true,true],{...g,right:[]}),false);
  assert.equal(pandaGripContact('vehicle',-1,[false,true,true,true],{...g,right:[]}),true);
  assert.equal(pandaGripContact('vehicle',-1,[true,false,true,true],g),false);
  assert.equal(pandaGripContact('vehicle',-1,[false,true,true,true],{...g,seat:[]}),false);
  const grip:PandaGrip={form:'vehicle',side:-1,until:3,supportX:0,supportZ:0,supportYaw:0};
  assert.equal(pandaLoadedSeat(grip,'vehicle',-1,2,.08,0,.1),true);
  for(const [f,s,t,x,a] of [['robot',-1,2,0,0],['vehicle',1,2,0,0],['vehicle',-1,3.01,0,0],['vehicle',-1,2,.36,0],['vehicle',-1,2,0,.2]] as const)
    assert.equal(pandaLoadedSeat(grip,f,s,t,x,0,a),false);
  assert.equal(pandaBlock('return',true,false,true,false,0,100)?.includes('R'),true);
  assert.equal(pandaBlock('return',false,false,true,true,0,100)?.includes('落地'),true);
  assert.notEqual(pandaBlock('seat',true,true,true,true,0,100),null);
  assert.notEqual(pandaBlock('brake',true,false,true,true,0,100),null);
  assert.equal(pandaBlock('brake',true,false,true,true,-.6,100),null);
  const state=createCombatArenaState();resetCombatArena(state,0,0,false);
  assert.equal(pandaSpend(state),false);
  state.overdrive01=100;assert.equal(pandaSpend(state),true);assert.equal(state.overdrive01,0);
});
test('Panda contact beats cross exactly once; R to T carries the real grip position',()=>{
  assert.ok(pandaTurn(0,1,1/60,'vehicle')<0&&pandaTurn(0,-1,1/60,'vehicle')>0);
  assert.deepEqual(Object.keys(PANDA_KEYS).sort(),['KeyB','KeyF','KeyG','KeyJ','KeyO','KeyR','KeyT','KeyU','KeyV','KeyX']);
  for(const step of [1/120,1/60,1/30]){
    for(const [k,v] of Object.entries(PANDA_BEATS)){
      const move=k as PandaMove;let c=0,i=0;
      for(let guard=0;guard<600;guard++){const n=advancePanda(c,step,move,i); c=n.clock;if(n.beat)i++;if(n.done)break;}
      assert.equal(i,v.length);assert.ok(c>=PANDA_LENGTH[move]);
    }
  }
  for(const form of ['vehicle','robot'] as const){
    const pre=pandaHoldPose(form,-1,1);
    for(const cmd of ['return','tuck','curl','yield','seat','touch','brake'] as const){
      const now=samplePanda(cmd,0,form,-1,0,1).pose;
      // Opposite signed zeros from a mirrored pose are identical coordinates;
      // every nonzero value must still match exactly.
      const before=[...pre.rod,...pre.angles,...pre.paws.flat()],after=[...now.rod,...now.angles,...now.paws.flat()];
      assert.equal(after.every((value,i)=>Number.isFinite(value)&&value===before[i]),true,form+' '+cmd);
    }
  }
});
test('Panda portrait only gains weight after confirmed contact with reduced, wide and manual overrides',()=>{
  const a={form:'vehicle' as const,aspect:9/16,yaw:0,side:-1 as const},values=pandaCameraAxes(a).map(v=>v as [number,number,number]);
  const shot=(x:Partial<Parameters<typeof pandaCamera>[0]>)=>pandaCamera({...a,points:values,...x});
  assert.equal(shot({phase:.6,confirmed:.6,impact:[0,2,5]})?.weight,0);
  assert.equal(shot({phase:.72,impact:[0,2,5]})?.weight,0);
  assert.equal(shot({phase:.72,confirmed:.6,reduced:true})?.weight,0);
  assert.equal(shot({phase:.72,confirmed:.6,aspect:1.77})?.weight,0);
  assert.equal(shot({phase:.72,confirmed:.6,manual:true}),null);
  assert.ok((shot({phase:.72,confirmed:.6,impact:[0,2,5]})?.weight??0)>.4);
});
