import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group, PerspectiveCamera, Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {advanceFalconDemo,stepFalconHeading,advanceFalconMove,boostFalconCruise,FALCON_MOVE_TIME,falconMoveGate,falconWorldTravel,initialFalconCruise,readFalconAxes,sampleFalconCruise,sampleFalconForgeMove,solveFalconDock,stepFalconCruise,type FalconForm} from './falconForgeActions';
import {sampleFalconContactCamera} from '../engine/falconContactCamera';
import {createCombatArenaState,resetCombatArena,resolveFalconPhysicalStrike,resolveFalconOpticSurvey,resolveFalconWingWake,resolveFalconWristIntercept,stepCombatArena} from '../engine/cybertronCombatEngine';

const dt=1/60,dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};

test('Falcon input is signed, portable and cannot boost or repeat launch from the wrong mode',()=>{
  const keyboard=new Set(['KeyS','KeyA']);
  assert.deepEqual(readFalconAxes(keyboard,{forward:true,right:true},true),{forward:0,turn:0});
  assert.deepEqual(readFalconAxes(keyboard,{forward:true,right:true},false),{forward:-1,turn:1});
  assert.deepEqual(readFalconAxes(new Set(),{},true),{forward:0,turn:0});
  assert.equal(falconMoveGate('launch',true,false),'猎鹰已离台');
  assert.equal(falconMoveGate('recover',false,false),'先按 J 或 L 离台');
  assert.equal(falconMoveGate('bank',true,true),'先完成猎鹰形态转换');
  const off=initialFalconCruise(1.58);
  assert.equal(boostFalconCruise(off,true,-1),off);
  const on=boostFalconCruise(off,true,1);
  assert.ok(on.boost>0);
  assert.equal(boostFalconCruise(on,true,1),on);
  let normal=off,hot=on,rev=off;
  for(let i=0;i<45;i++){
    normal=stepFalconCruise(normal,true,1,dt);hot=stepFalconCruise(hot,true,1,dt);
    rev=stepFalconCruise(rev,true,-1,dt);
  }
  assert.ok(hot.speed>normal.speed+2&&rev.speed<0&&hot.height>normal.height);
  const delta=falconWorldTravel(Math.PI/2,2,3);assert.ok(Math.abs(delta.x-3)<1e-9&&Math.abs(delta.z+2)<1e-9);
});

test('Falcon two-bank impact clocks cannot skip a beat with a slow frame',()=>{
  let clock=0,mask=0;
  const phases=[];
  for(let i=0;i<25;i++){
    const t=advanceFalconMove(clock,.4,'shear',mask);clock=t.clock;mask|=t.bit;
    if(t.beat!==null)phases.push(t.u);
  }
  assert.deepEqual(phases,[.43,.70]);
});

test('actual both-form talons hold the deck plane through launch and landing without body/wing penetration',()=>{
  for(const form of ['vehicle','robot'] as const){
    const p=form==='vehicle'?0:1,rig=createCybertronForge514Rig(true,p,'cyber_falcon'),root=new Group();root.add(rig.root);
    let floor=0,bias:readonly[number,number]=[0,0],time=0,landed=false;
    const tick=(frame:ReturnType<typeof sampleFalconForgeMove>,y:number)=>{
      root.position.set(0,y,0);root.rotation.set(frame.pitch,0,frame.bank);
      const pose={...frame.articulation,probeGround:true,toeBias:bias};
      rig.update(p,{...dyn,elapsedSec:time+=dt,signatureArticulation:pose});
      const raw=rig.getFalconDockHeights(),fix=solveFalconDock(raw,frame.deck,bias);
      if(fix){bias=fix.toeBias;if(frame.deck>.95)floor=y+fix.dy;if(fix.contact)landed=true;}
      assert.ok(Math.min(...raw)+(fix?.dy??0)>=-.025,form+': deck penetration '+time+' '+JSON.stringify(raw));
    };
    const idle=sampleFalconCruise(initialFalconCruise(),form,0,true);
    for(let i=0;i<24;i++)tick({...idle,height:0,travel:0,strafe:0,yaw:0,deck:1},floor);
    assert.ok(landed,form+' initial support');
    for(let k=0;k<2;k++){
      const move=k?'recover':'launch';
      landed=false;
      for(let i=0;i<=Math.ceil(FALCON_MOVE_TIME[move]/dt);i++){
        const frame=sampleFalconForgeMove(move,i*dt/FALCON_MOVE_TIME[move],form);
        tick(frame,k?(1.58+frame.height)*(1-frame.deck)+floor*frame.deck:frame.height*(1-frame.deck)+floor*frame.deck);
      }
    }
    assert.ok(landed,form+' real dual-talon landing');
    rig.dispose();
  }
});

function stock(form:FalconForm,move:'rake'|'shear',side:1|-1,height=1.58){
  const p=form==='vehicle'?0:1,rig=createCybertronForge514Rig(true,p,'cyber_falcon'),world=new Group();world.add(rig.root);
  const state=createCombatArenaState();resetCombatArena(state,0,0,true);const once=new Set<number>();
  let clock=0,mask=0;const result:number[][]=[];
  for(let i=0;i<Math.ceil(FALCON_MOVE_TIME[move]/dt);i++){
    const t=i*dt,step=advanceFalconMove(clock,dt,move,mask);clock=step.clock;mask|=step.bit;
    const frame=sampleFalconForgeMove(move,step.u,form,false,side);
    const delta=falconWorldTravel(0,frame.strafe,frame.travel),y=height+frame.height;
    world.position.set(delta.x,y,delta.z);world.rotation.y=frame.yaw;
    rig.root.rotation.set(frame.pitch,0,frame.bank);
    rig.update(p,{...dyn,elapsedSec:t,signatureArticulation:frame.articulation});
    if(step.beat!==null){
      const a=new Map(rig.getFalconForgeAnchors().map(a=>[a.key,a.point]));
      const wing=step.beat===0?side:-side;
      const paths=move==='rake'?['L','R'].map(k=>[246,267,289].map(n=>a.get('FalconAirborneLeg_'+k+'_'+n)!)):
        (wing<0?[0,2]:[1,3]).map(k=>[64,84,104].map(n=>a.get('FalconXWingBlade_'+k+'_'+n)!));
      result.push(resolveFalconPhysicalStrike(state,paths,move,once));
      assert.deepEqual(resolveFalconPhysicalStrike(state,paths,move,once),[]);
    }
    stepCombatArena(state,dt,t,delta.x,y,delta.z,false,true,0,delta.z);
  }
  rig.dispose();return result;
}

test('Falcon actual talons and mirrored dorsal banks connect to ordinary active stock, without phantom repeats or altitude hits',()=>{
  assert.deepEqual(stock('vehicle','rake',-1),[[3]]);
  assert.deepEqual(stock('robot','rake',-1),[[3]]);
  assert.deepEqual(stock('vehicle','shear',-1),[[2],[]]);
  assert.deepEqual(stock('vehicle','shear',+1),[[],[2]]);
  assert.deepEqual(stock('robot','shear',-1),[[1],[]]);
  assert.deepEqual(stock('robot','shear',+1),[[],[1]]);
  assert.deepEqual(stock('robot','shear',-1,19),[[],[]]);
});

test('Falcon native portrait fit holds actual sampled mesh bounds during bank and handback, not manual orbit',()=>{
  for(const form of ['vehicle','robot'] as const){
    const p=form==='vehicle'?0:1,rig=createCybertronForge514Rig(true,p,'cyber_falcon'),world=new Group();
    world.rotation.y=.4;world.position.set(1,1.58,3);world.add(rig.root);
    const aspect=9/16;
    for(const phase of [.12,.24,.43,.55,.70,.91,1]){
      const f=sampleFalconForgeMove('shear',phase,form,false,-1);
      rig.root.rotation.set(f.pitch,0,f.bank);
      for(let i=0;i<9;i++)rig.update(p,{...dyn,elapsedSec:phase+i*dt,signatureArticulation:f.articulation});
      const tel=rig.getLiveTelemetry(),anchors=rig.getFalconForgeAnchors().map(a=>a.point);
      for(const x of [tel.bboxMin.x-.43,tel.bboxMax.x+.43])
        for(const y of [tel.bboxMin.y-.31,tel.bboxMax.y+.31])
          for(const z of [tel.bboxMin.z-.48,tel.bboxMax.z+.48])anchors.push(rig.root.localToWorld(new Vector3(x,y,z)).toArray());
      const input={point:rig.root.localToWorld(new Vector3(tel.comX,tel.comY,tel.comZ)).toArray(),yaw:world.rotation.y,aspect,form,phase,anchors};
      assert.equal(sampleFalconContactCamera({...input,manual:true}),null);
      assert.equal(sampleFalconContactCamera({...input,reduced:true})?.weight,0);
      const shot=sampleFalconContactCamera(input)!;
      const c=new PerspectiveCamera(shot.fov,aspect,.01,400);
      c.position.fromArray(shot.position);c.lookAt(new Vector3(...shot.target));c.updateMatrixWorld();
      for(const a of anchors){const q=new Vector3(...a).project(c);assert.ok(Math.abs(q.x)<=.76&&Math.abs(q.y)<=.69);}
    }
    rig.dispose();
  }
});


test('Falcon cockpit C uses the exact scoped no-combat departure, bank, arrival sequence',()=>{
  assert.deepEqual(advanceFalconDemo(0),{stage:1,move:'launch'});
  assert.deepEqual(advanceFalconDemo(1,'launch'),{stage:2,move:'bank'});
  assert.deepEqual(advanceFalconDemo(2,'bank'),{stage:3,move:'recover'});
  assert.deepEqual(advanceFalconDemo(3,'recover'),{stage:0});
  assert.deepEqual(advanceFalconDemo(1,'rake'),{stage:0});
  assert.ok(stepFalconHeading(0,-1,1)<-.12); // Slow frame clamps, held direction accumulates.
  let yaw=0;for(let i=0;i<58;i++)yaw=stepFalconHeading(yaw,-1,dt);
  assert.ok(yaw<-.98&&yaw>-1.03);
  assert.equal(falconMoveGate('feather',true,false,'vehicle'),'腕刃仅在猎鹰人形开放');
  assert.equal(falconMoveGate('feather',true,false,'robot'),null);
});

test('Falcon thermal bank and wing brake have opposite verifiable flight effects; no fake deck motion',()=>{
  for(const form of ['vehicle','robot'] as const){
    const q=sampleFalconForgeMove('thermal',.56,form,false,-1),u=sampleFalconForgeMove('brake',.41,form,false,-1);
    assert.ok(q.height>1.5&&q.strafe<0&&u.height<-.90&&u.travel<0);
    assert.ok(u.articulation.fold>.98&&q.articulation.fold<.31);
    assert.ok(!q.deck&&!u.deck);
    assert.equal(sampleFalconForgeMove('thermal',1,form).height,0);
    assert.ok(Math.abs(sampleFalconForgeMove('brake',1,form).height)<1e-10);
  }
});

test('Falcon dual optics and downstream wing wash move the untouched selected ordinary #3 in both forms, no HP or shield side effect',()=>{
  for(const form of ['vehicle','robot'] as const){
    const p=form==='vehicle'?0:1,rig=createCybertronForge514Rig(true,p,'cyber_falcon'),world=new Group();world.add(rig.root);
    const state=createCombatArenaState();resetCombatArena(state,0,0,true);
    const reference=createCombatArenaState();resetCombatArena(reference,0,0,true);
    const target=state.drones.find(d=>d.id===3)!;
    const referenceTarget=reference.drones.find(d=>d.id===3)!;
    const invariant=state.drones.map(d=>[d.hp,d.shield]);state.overdrive01=100;
    let marked:number|null=null,hit:number|null=null,clock=0,mask=0,elapsed=0,gap=0;
    for(const move of ['survey','wake'] as const){
      clock=0;mask=0;
      while(clock<FALCON_MOVE_TIME[move]){
        const t=advanceFalconMove(clock,dt,move,mask);clock=t.clock;mask|=t.bit;
        const pose=sampleFalconForgeMove(move,t.u,form,false,-1);
        const y=1.58+pose.height;
        world.position.set(pose.strafe,y,pose.travel);rig.root.rotation.set(pose.pitch,0,pose.bank);
        rig.update(p,{...dyn,elapsedSec:elapsed,signatureArticulation:pose.articulation});
        if(t.beat!==null){
          const a=new Map(rig.getFalconForgeAnchors().map(v=>[v.key,v.point]));
          const path=(key:string,numbers:number[])=>numbers.map(n=>a.get(key+n)!);
          if(move==='survey'){
            const eyes=path('FalconPeregrineHelm_',[44,45,48,49]);
            const eye=eyes.reduce<[number,number,number]>((z,e)=>[z[0]+e[0]/4,z[1]+e[1]/4,z[2]+e[2]/4],[0,0,0]);
            assert.equal(resolveFalconOpticSurvey(state,eye,[0,0,-1],target.id),null);
            const ray:[number,number,number]=[target.x-eye[0],target.y-eye[1],target.z-eye[2]];
            marked=resolveFalconOpticSurvey(state,eye,ray,target.id);
          }else{
            assert.equal(marked,3);
            const span=[...path('FalconXWingBlade_2_',[64,104]),...path('FalconXWingBlade_3_',[64,104])];
            assert.equal(resolveFalconWingWake(state,span,900),null);
            hit=resolveFalconWingWake(state,span,marked!);
            assert.equal(target.y,referenceTarget.y); // No one-frame enemy teleport.
          }
        }
        for(const s of [state,reference])stepCombatArena(s,dt,elapsed,pose.strafe,y,pose.travel,false,true,0,pose.travel);
        gap=Math.max(gap,referenceTarget.y-target.y);elapsed+=dt;
      }
    }
    assert.equal(hit,3,form);assert.ok(gap>.36&&gap<.88,form+' eased drop '+gap);
    assert.deepEqual(state.drones.map(d=>[d.hp,d.shield]),invariant);
    assert.ok(state.drones.filter(d=>d.id!==3).every(d=>d.y===reference.drones.find(v=>v.id===d.id)?.y));
    rig.dispose();
  }
});

test('Falcon physical right wrist intercepts a real timed stock bolt with no guard and cannot stop distant bolts',()=>{
  const rig=createCybertronForge514Rig(true,1,'cyber_falcon'),world=new Group();
  world.add(rig.root);world.rotation.y=-1;
  const testAt=(start:number)=>{
    const st=createCombatArenaState();resetCombatArena(st,0,0,true);let clock=0,mask=0;
    let id:number|null=null;
    for(let i=0;i<start+55;i++){
      const t=Math.max(0,i*dt),active=i>=start;
      const action=active?advanceFalconMove(clock,dt,'feather',mask):{clock:0,u:0,bit:0};
      clock=action.clock;mask|=action.bit;
      const f=sampleFalconForgeMove('feather',action.u,'robot',false,-1);
      const delta=falconWorldTravel(-1,f.strafe,f.travel);
      world.position.set(delta.x,1.15+f.height,delta.z);rig.root.rotation.set(f.pitch,0,f.bank);
      if(i>=start-32){
        rig.update(1,{...dyn,elapsedSec:t,signatureArticulation:f.articulation});
        if(action.u>=.32&&action.u<=.60){
          const a=new Map(rig.getFalconForgeAnchors().map(v=>[v.key,v.point]));
          const edge=[56,120,179].map(n=>a.get('FalconWristPlasmaBlade_R_'+n)!);
          assert.equal(resolveFalconWristIntercept(st,edge.map(v=>[v[0]+20,v[1],v[2]])),null);
          id=resolveFalconWristIntercept(st,edge);
          if(id!==null){
            assert.equal(st.bolts.find(b=>b.id===id)?.active,false);
            assert.equal(st.guardTimerSec,0);assert.equal(st.parryCount,0);
            return id;
          }
        }
      }
      stepCombatArena(st,dt,t,delta.x,1.15,delta.z,false,true,-1,delta.z);
    }
    return id;
  };
  const caught=[339,340,341,342].some(t=>testAt(t)===8);
  rig.dispose();assert.ok(caught,'legitimate heading −1 and low cruise must catch stock bolt #8 in its timed window');
});
