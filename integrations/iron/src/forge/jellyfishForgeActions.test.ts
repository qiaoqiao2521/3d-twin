import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {advanceJelly,blendJellyPose,coastJelly,jellyCanBranch,jellyGate,jellyLocal,jellyReadWindow,jellyWaterCorrection,newJellyDrift,sampleJelly,sampleJellyDrift,stepJellyDrift,JELLY_BEATS,JELLY_DEMO,JELLY_DURATION,type JellyMove,type JellyPoint} from './jellyfishForgeActions';
import {brushJellyBolt,createCombatArenaState,readJellyCurrent,resetCombatArena,resolveJellyDepth,spendJellyLadder,stepCombatArena} from '../engine/cybertronCombatEngine';
import {jellyShotDirections,sampleJellyCurtainCamera} from '../engine/jellyfishCurtainCamera';
import {readFalconAxes} from './falconForgeActions';
const dt=1/60;
const arena=()=>{const a=createCombatArenaState();resetCombatArena(a,0,0);return a;};
const bolt=(id:number,x:number,y:number,z:number)=>({id,x,y,z,vx:0,vy:0,vz:-10,lifeSec:.1,maxLifeSec:2,damage:10,active:true});
test('Jellyfish gates deep water, form and actual timing; read pose hands off into jink or curtain, not arbitrary commands',()=>{
  assert.deepEqual(JELLY_DEMO,['contract','settle','jink']);
  for(const m of Object.keys(JELLY_DURATION) as JellyMove[]){
    assert.ok(jellyGate(m,'vehicle',false,false,true));assert.ok(jellyGate(m,'robot',true,true,true));
  }
  for(const m of ['brush','cradle','ladder'] as const)assert.ok(jellyGate(m,'vehicle',true,false,true));
  for(const m of ['read','curtain'] as const){assert.equal(jellyGate(m,'robot',true,false,true),null);assert.ok(jellyGate(m,'robot',true,false,false));}
  assert.ok(jellyGate('read','vehicle',true,false,false));assert.equal(jellyGate('curtain','vehicle',true,false,false),null);
  assert.equal(jellyCanBranch('read',0,'jink'),false);assert.equal(jellyCanBranch('read',1,'jink'),true);
  assert.equal(jellyCanBranch('read',1,'curtain'),true);assert.equal(jellyCanBranch('read',1,'ladder'),false);
  const old=sampleJelly('read',.46,'vehicle').articulation;
  const branch=blendJellyPose(sampleJelly('jink',0,'vehicle',1).articulation,old,0);
  assert.equal(branch.halo,old.halo);assert.equal(branch.bell,old.bell);
  for(const [m,beats] of Object.entries(JELLY_BEATS) as [JellyMove,readonly number[]][]){
    let clock=0;const done=[];
    while(clock<JELLY_DURATION[m]){
      const n=advanceJelly(clock,.41,m,done.length);clock=n.clock;if(n.beat)done.push(n.u);
    }
    assert.deepEqual(done,beats);
  }
});
test('Jellyfish pulse coasts with no extra thrust and deliberate ascent/descent preserve depth boundaries',()=>{
  const q=newJellyDrift();assert.equal(coastJelly(q,true,0),q);
  let run=q;for(let i=0;i<108;i++)run=stepJellyDrift(run,true,1,dt);
  assert.ok(run.speed>.6);assert.ok(run.depth>q.depth);
  const coast=coastJelly(run,true,0);assert.notEqual(coast,run);assert.equal(coast.speed,run.speed);
  const c=stepJellyDrift(coast,true,0,.36),n=stepJellyDrift(run,true,0,.36);
  assert.ok(c.speed<run.speed&&c.speed>n.speed);
  assert.ok(stepJellyDrift(q,true,-1,.31).planned<0);
  assert.equal(jellyWaterCorrection(-.12,6),.18);assert.ok(Math.abs(jellyWaterCorrection(3,15.3)+.36)<1e-12);
  assert.equal(jellyWaterCorrection(.2,6),0);
  const local=jellyLocal(Math.PI/2,1,2);assert.ok(Math.abs(local.x-2)<1e-10&&Math.abs(local.z+1)<1e-10);
  for(const form of ['vehicle','robot'] as const){
    assert.ok(sampleJelly('contract',.50,form).lift>.6);assert.ok(sampleJelly('settle',.5,form).lift<-.20);
    const k=.0001,speed=1.8,actual=sampleJelly('settle',k,form,-1,false,speed).forward/(k*JELLY_DURATION.settle);
    assert.ok(Math.abs(speed-actual)<.002);
  }
});
test('Jellyfish responds to already-flying bolts only, physically changes one touched drone, and cannot farm exhausted depth',()=>{
  const a=arena();a.bolts=[bolt(902,-1,2,3),bolt(913,0,9,3)];
  const q=a.bolts.map(x=>({...x}));
  assert.equal(readJellyCurrent(a,[[0,3.35,0],[.1,3.35,0],[-.1,3.35,0]],0)?.id,902);
  assert.deepEqual(a.bolts,q);
  a.bolts=[bolt(20,-1,2,1)];assert.equal(brushJellyBolt(a,[[-1.4,2,.6]],.06),null);
  assert.equal(brushJellyBolt(a,[[-1,2,.6]],.06),20);
  assert.equal(a.bolts[0].maxLifeSec,.47);assert.equal(a.bolts[0].active,true);assert.equal(a.bolts[0].damage,10);
  const [d,e]=a.drones;const point=(x:typeof d):JellyPoint=>[x.x,x.y,x.z],both=[[point(d)],[point(e)]];
  const charge=a.overdrive01;
  assert.equal(resolveJellyDepth(a,[[[d.x+12,d.y,d.z]]],'cradle',0),null);assert.equal(a.overdrive01,charge);
  const hp=d.hp,shield=d.shield,baseline=d.baseHeightY;
  assert.equal(resolveJellyDepth(a,both,'cradle',0,d.id),d.id);assert.equal(d.baseHeightY,Math.max(1.23,baseline-.63));
  assert.deepEqual([d.hp,d.shield],[hp,shield]);assert.equal(a.overdrive01,charge+18);
  for(let n=0;n<8&&d.baseHeightY>1.24;n++)resolveJellyDepth(a,[[point(d)]],'cradle',0,d.id);
  assert.ok(d.baseHeightY<=1.241+1e-9);
  const meter=a.overdrive01;assert.equal(resolveJellyDepth(a,[[point(d)]],'cradle',0,d.id),null);assert.equal(a.overdrive01,meter);
  a.overdrive01=99;assert.equal(spendJellyLadder(a),false);a.overdrive01=100;assert.equal(spendJellyLadder(a),true);assert.equal(a.overdrive01,0);
  assert.equal(resolveJellyDepth(a,[[point(d)]],'ladder',0,undefined,new Set([d.id])),null);
  assert.equal(resolveJellyDepth(a,[[point(e)]],'ladder',0,undefined,new Set([d.id])),e.id);
});
test('Jellyfish exact model both forms, sampled contact pieces are disjoint, water bounded, manually controlled camera hands back',()=>{
  const p=new Group(),rig=createCybertronForge514Rig(true,0,'m_jellyfish');p.add(rig.root);
  const d=arena().drones[2],impact:JellyPoint=[d.x,d.y,d.z];
  for(const form of ['vehicle','robot'] as const){
    const move=form==='vehicle'?'curtain':'cradle',u=form==='vehicle'?.56:.57;
    let before:JellyPoint[]=[];
    for(const phase of [0,u]){
      const s=sampleJelly(move,phase,form,-1);s.articulation.probe=true;
      p.position.y=.69+s.lift;p.rotation.set(s.pitch,0,s.roll);
      for(let i=0;i<18;i++)rig.update(form==='vehicle'?0:1,{wheelSpinRad:0,steerAngleRad:0,elapsedSec:1,
        walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt,signatureArticulation:s.articulation});
      const contact=rig.getJellyContactVertices(),hull=rig.getJellyHullProjection([[0,-1,0],[0,1,0]]);
      assert.ok(contact.leftLeft.length>25&&contact.rightRight.length>25);
      assert.ok(Math.abs(hull[1][1]-hull[0][1])>3);
      assert.ok(hull[0][1]+jellyWaterCorrection(hull[0][1],hull[1][1])>=.06-1e-8);
      if(!phase)before=contact.leftLeft;else assert.ok(Math.abs(contact.leftLeft[0][2]-before[0][2])>.3);
    }
    for(const side of [-1,1] as const){
      const v={yaw:0,aspect:9/16,side,phase:.68,hitPhase:.56},points=rig.getJellyHullProjection(jellyShotDirections(v));
      const shot=sampleJellyCurtainCamera({...v,points,impact})!;
      const cam=new PerspectiveCamera(shot.fov,v.aspect,.01,100);
      cam.position.fromArray(shot.position);cam.lookAt(new Vector3(...shot.target));cam.updateMatrixWorld();
      for(const b of [...points,impact]){
        const s=new Vector3(...b).project(cam);assert.ok(Math.abs(s.x)<.998&&Math.abs(s.y)<.998);
      }
      assert.equal(sampleJellyCurtainCamera({...v,points,manual:true}),null);
      const hand={...v,phase:1},neutral={...v,phase:undefined,side:undefined};
      assert.deepEqual(jellyShotDirections(hand),jellyShotDirections(neutral));
      assert.deepEqual(jellyShotDirections({...v,reduced:true}),jellyShotDirections(neutral));
    }
  }
  rig.dispose();
});
test('Jellyfish stock encounter: read a flying bolt, make the timely right choice or get hit; curtain requires facing',()=>{
  const root=new Group(),p=new Group(),rig=createCybertronForge514Rig(true,0,'m_jellyfish');
  root.add(p);p.add(rig.root);
  const solve=(turn:number,branch:'jink'|'curtain',side:-1|1)=>{
    const a=arena();let action:{move:JellyMove;clock:number;index:number;old?:ReturnType<typeof sampleJelly>['articulation']}|null=null;
    let cue:{id:number;side:number;time:number}|null=null,strike:number|null=null,earlyDamage=0;
    const start=2.4,branchAt=2.7333333333333334;
    for(let frame=0;frame<=240;frame++){
      const t=frame*dt;
      if(frame===144)action={move:'read',clock:0,index:0};
      if(t>=branchAt-1e-8&&action?.move==='read'){
        assert.ok(jellyCanBranch('read',cue?1:0,branch));
        action={move:branch,clock:0,index:0,old:sampleJelly('read',action.clock/JELLY_DURATION.read,'vehicle',side).articulation};
      }
      const q=action?advanceJelly(action.clock,dt,action.move,action.index):null;
      const s=action&&q?sampleJelly(action.move,q.u,'vehicle',side):null;
      const pose=s&&q&&action?blendJellyPose(s.articulation,action.old,q.u):sampleJellyDrift(newJellyDrift(),'vehicle',side,0).articulation;
      const point=jellyLocal(turn,s?.lateral??0,s?.forward??0);
      let y=.69+(s?.lift??0);
      root.position.set(point.x,0,point.z);root.rotation.y=turn; p.position.y=y;p.rotation.set(s?.pitch??0,0,s?.roll??0);
      if(q?.beat||(action?.move==='read'&&q&&jellyReadWindow(q.u)&&!cue))pose.probe=true;
      if(t>=start){
        rig.update(0,{wheelSpinRad:0,steerAngleRad:0,elapsedSec:t,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt,signatureArticulation:pose});
        const ex=rig.getJellyHullProjection([[0,-1,0],[0,1,0]]);p.position.y=y+=jellyWaterCorrection(ex[0][1],ex[1][1]);
      }
      if(action&&q){
        action.clock=q.clock;
        if(action.move==='read'&&pose.probe&&!cue)cue=readJellyCurrent(a,rig.getJellyContactVertices().ring,turn,q.beat);
        if(q.beat){
          action.index++;
          const {leftLeft,rightRight}=rig.getJellyContactVertices();
          if(action.move==='curtain')strike=resolveJellyDepth(a,[leftLeft,rightRight],'curtain',t);
        }
        if(q.done)break;
      }
      const before=a.playerShield;
      stepCombatArena(a,dt,t,point.x,y,point.z,false,false,turn,point.z);
      if(t<3.15&&a.playerShield<before)earlyDamage+=before-a.playerShield;
    }
    return {cue,strike,earlyDamage};
  };
  const right=solve(0,'jink',1),wrong=solve(0,'jink',-1);
  assert.equal(right.cue?.id,4);assert.equal(right.cue?.side,-1);assert.ok(right.cue.time>.15&&right.cue.time<.33);
  assert.equal(right.earlyDamage,0);assert.ok(wrong.earlyDamage>0);
  const exact=solve(-.55,'curtain',-1),square=solve(0,'curtain',-1);
  assert.equal(exact.cue?.id,4);assert.equal(exact.strike,3);assert.ok(exact.earlyDamage>0);
  assert.equal(square.strike,null);
  rig.dispose();
});

test('Jellyfish earns 100 within one unseeded arena, across both mounted forms; wrong depth cannot buy O',()=>{
  const root=new Group(),pivot=new Group(),rig=createCybertronForge514Rig(true,0,'m_jellyfish');
  root.add(pivot);pivot.add(rig.root);
  const simulate=(deep:boolean,oFrame=540,turnBeforeO=false)=>{
    const a=arena(),watch:JellyMove[]=['curtain','curtain','cradle','ladder'];
    // Before opening the stock wave, one D tick chooses the right sleeve; ArrowRight 52 further ticks turns without changing it.
    const before=readFalconAxes(new Set(['ArrowRight']),{},true).turn;
    let yaw=53*before*.74*dt;
    let x=0,z=0,cast:{move:JellyMove;clock:number;index:number;x:number;z:number;seen:Set<number>}|null=null;
    const press=new Map([[0,watch[0]],[123,watch[1]],[412,watch[2]],[oFrame,watch[3]]]);
    const ledger:[JellyMove,number|null,number][]=[];
    let didSpend=false;
    for(let frame=-21;frame<=705;frame++){
      // Use a complete 2.8s normal rig transition, grouping the untouched wave and energy in one arena.
      const t=frame*dt,raw=Math.max(0,Math.min(1,(t-4.04)/2.8)),progress=raw*raw*(3-2*raw),form=progress<.25?'vehicle':'robot';
      if(turnBeforeO&&!cast&&frame>=oFrame-60&&frame<oFrame)yaw+=readFalconAxes(new Set(['ArrowLeft']),{},true).turn*.74*dt;
      const request=press.get(frame);
      if(request){assert.equal(jellyGate(request,form,true,raw>0&&raw<1,true),null);assert.equal(cast,null);
        const ok=request!=='ladder'||spendJellyLadder(a);
        if(ok){cast={move:request,clock:0,index:0,x,z,seen:new Set()};if(request==='ladder')didSpend=true;}
      }
      const q=cast?advanceJelly(cast.clock,dt,cast.move,cast.index):null;
      const side=deep?1:-1,shape=q&&cast?sampleJelly(cast.move,q.u,form,side):null;
      if(cast&&shape){
        const p=jellyLocal(yaw,shape.lateral,shape.forward);
        x=Math.max(-5.2,Math.min(5.2,cast.x+p.x));z=Math.max(-9,Math.min(14,cast.z+p.z));
      }
      let y=.69+(shape?.lift??0);
      root.position.set(x,0,z);root.rotation.y=yaw;pivot.position.y=y;pivot.rotation.set(shape?.pitch??0,0,shape?.roll??0);
      const articulation=shape?.articulation??sampleJellyDrift(newJellyDrift(),form,side,0).articulation;
      articulation.probe=q?.beat;
      rig.update(progress,{wheelSpinRad:0,steerAngleRad:0,elapsedSec:Math.max(0,t),walkPhaseRad:0,walkAmplitude:0,
        swordSlashPhase:0,cannonRecoil:0,dt,signatureArticulation:articulation});
      const ext=rig.getJellyHullProjection([[0,-1,0],[0,1,0]]);pivot.position.y=y+=jellyWaterCorrection(ext[0][1],ext[1][1]);
      if(cast&&q){
        cast.clock=q.clock;
        if(q.beat&&(cast.move==='curtain'||cast.move==='cradle'||cast.move==='ladder')){
          cast.index++;
          const {leftLeft,rightRight}=rig.getJellyContactVertices();
          const paths=cast.move==='ladder'?[cast.index===1?leftLeft:rightRight]:[leftLeft,rightRight];
          const id=resolveJellyDepth(a,paths,cast.move,t,undefined,cast.seen);
          if(id!==null)cast.seen.add(id);
          ledger.push([cast.move,id,a.overdrive01]);
        }
        if(q.done)cast=null;
      }
      if(frame>0)stepCombatArena(a,dt,t,x,y,z,false,false,yaw,z);
    }
    return {didSpend,ledger};
  };
  assert.deepEqual(simulate(true),{didSpend:true,ledger:[['curtain',2,54],['curtain',2,82],['cradle',3,100],['ladder',null,0],['ladder',null,0]]});
  assert.deepEqual(simulate(false),{didSpend:false,ledger:[['curtain',2,54],['curtain',2,82],['cradle',null,82]]});
  const [lateNeutral,lateSteered]=[simulate(true,585),simulate(true,585,true)];
  assert.equal(lateNeutral.didSpend,true);
  assert.deepEqual(lateNeutral.ledger.slice(-2),[['ladder',null,0],['ladder',null,0]]);
  assert.equal(lateSteered.didSpend,true);
  assert.deepEqual(lateSteered.ledger.slice(-2),[['ladder',2,0],['ladder',null,0]]);
  rig.dispose();
});
