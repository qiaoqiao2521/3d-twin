import assert from 'node:assert/strict';
import test from 'node:test';
import {Group,Matrix4,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {sampleTiger,stepTigerDrive,tigerGroundGate,tigerNewDrive,tigerRest,tigerSpace,tigerSupported,tigerTick,tigerTurn,tigerWalking,tigerWindow,solveTigerFloor,TIGER_DUR,TIGER_KEYS,type TigerImpulse,type TigerMove,type TigerPose} from './tigerProwlActions';
import type {TigerForm,TigerSide} from './tigerRoleBody';
import {createCombatArenaState,resetCombatArena,stepCombatArena,tigerResolve,spendTigerCross} from '../engine/cybertronCombatEngine';
import {tigerCamera,tigerCameraAxes} from '../engine/tigerContactCamera';
import {createSmoothTransformProgressState,startSmoothAutoTransform,stepSmoothTransformProgress} from './smoothTransformInterpolator';

const dt=1/60;
const formSet=['vehicle','robot'] as const;
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
type Route={turn?:number;walk?:number;pounce?:number;reentry?:[number,number];reverse?:[number,number];next?:TigerMove;meter?:number};
type Cast={move:TigerMove;clock:number;i:number;x:number;z:number;yaw:number;entry:number;from:TigerPose|undefined;seen:Set<number>};
function replay(form:TigerForm,q:Route={}){
  const arena=createCombatArenaState();
  resetCombatArena(arena,0,0,false);
  if(q.meter!==undefined)arena.overdrive01=q.meter;
  const progress=form==='robot'?1:0,side=-1 as TigerSide,frames=190;
  const root=new Group(),pivot=new Group(),rig=createCybertronForge514Rig(true,progress,'b_tiger');
  root.add(pivot);pivot.add(rig.root);
  let y=0,x=0,z=0,yaw=0,bias=[0,0,0,0],load:TigerImpulse|undefined,cast:Cast|null=null,last:TigerPose|undefined,drive=tigerNewDrive();
  const accepted:TigerMove[]=[],hits:{id:number,t:number,pads:number[],move:TigerMove}[]=[],plant:number[][]=[],positions:number[]=[],weights:number[]=[];
  const nowAt=(n:number)=>Math.round(n/dt);
  let confirmed:number|undefined,floor=Infinity;
  try{
    for(let j=-36;j<=frames;j++){
      const now=Math.max(0,j*dt),inWindow=(w:[number,number]|undefined)=>w&&now>=w[0]&&now<w[1];
      const fwd=j<0?0:inWindow(q.reverse)?-1:now<(q.walk??.64)||inWindow(q.reentry)?1:0;
      if(load&&(fwd<0||!tigerWindow(load,form,side,Math.max(now,load.readyAt),x,z,yaw)))load=undefined;
      let go:TigerMove|undefined;
      if(j===nowAt(.64))go='compress';
      if(j===nowAt(q.pounce??1.62))go=q.next??'pounce';
      if(go&&!cast&&!tigerGroundGate(go,true,false,true,tigerWindow(load,form,side,now,x,z,yaw),drive.net,arena.overdrive01)&&
        (go!=='cross'||spendTigerCross(arena))){
        const entry=go==='pounce'?load?.entry??0:drive.net;
        accepted.push(go);cast={move:go,clock:0,i:0,x,z,yaw,entry,from:last,seen:new Set()};drive=tigerNewDrive();load=undefined;
      }
      const k=cast?tigerTick(cast.clock,dt,cast.move,cast.i):undefined;
      const anim=k&&cast?sampleTiger(cast.move,k.u,form,side,cast.entry,false,cast.from):undefined;
      if(!cast){
        yaw=tigerTurn(yaw,j>=0&&now<(q.turn??.21)?1:0,dt,form);
        drive=stepTigerDrive(drive,fwd,dt,form,yaw);
        const d=tigerSpace(yaw,0,drive.ds);x+=d.x;z+=d.z;
      }
      const pose=anim?.pose??tigerWalking(drive,form,side);pose.bias=bias;
      if(k&&anim&&cast){
        cast.clock=k.clock;
        const d=tigerSpace(cast.yaw,anim.x,anim.z);x=cast.x+d.x;z=cast.z+d.z;yaw=cast.yaw+anim.yaw;
        if(k.beat){pose.probe=cast.move==='compress'?'plant':'tip';pose.checking=cast.move==='cross'&&cast.i===1?1:side;}
      }
      root.position.set(x,0,z);root.rotation.y=yaw;pivot.position.y=y;pivot.rotation.set(anim?.pitch??0,0,anim?.roll??0);
      rig.update(progress,{...dyn,elapsedSec:now,signatureArticulation:pose});
      const g=rig.getTigerGround(),correction=solveTigerFloor(g.floor,g.pads,pose,dt);y+=correction.dy;
      pivot.position.y=y;bias=correction.bias;last=pose;
      floor=Math.min(floor,g.floor+correction.dy);
      if(cast&&k?.beat&&pose.checking!==undefined){
        const pads=g.pads.map(h=>h+correction.dy);
        if(cast.move==='compress'){
          if(tigerSupported(form,pose.checking,correction.loaded)){
            const readyAt=now+TIGER_DUR.compress*(1-.71);
            load={form,side,readyAt,until:readyAt+1.14,fromX:x,fromZ:z,yaw,entry:cast.entry};
            plant.push(pads);
          }
        }else if(cast.move==='pounce'||cast.move==='tap'||cast.move==='slash'||cast.move==='cross'){
          const mark=tigerResolve(arena,cast.move,form,pose.checking,correction.loaded,rig.getTigerClaws(),now,yaw,cast.seen);
          if(mark){
            cast.seen.add(mark.id);hits.push({id:mark.id,t:now,pads,move:cast.move});
            if(cast.move==='pounce')confirmed=k.u;
          }
        }
        cast.i++;
      }
      if(cast?.move==='pounce'&&k){
        const args={form,yaw,aspect:9/16,side,phase:k.u,confirmed};
        const points=rig.getTigerProjection(tigerCameraAxes(args));
        weights.push(tigerCamera({...args,points})!.weight);
      }
      if(k?.done)cast=null;
      if(j>=0){
        positions.push(z);
        stepCombatArena(arena,dt,now,x,y,z,false,false,yaw,z,false,undefined,false,undefined,undefined,undefined,undefined,undefined,rig.getTigerHull());
      }
    }
    return {accepted,hits,plant,floor,positions,weights,meter:arena.overdrive01};
  }finally{rig.dispose();}
}

test('both Tiger forms use timed ordinary front steps, real support and actual hook vertices only',()=>{
  for(const form of formSet){
    const result=replay(form);
    assert.deepEqual(result.accepted,['compress','pounce']);
    assert.deepEqual(result.hits.map(h=>[h.move,h.id,h.t]),[['pounce',3,2.35]]);
    assert.equal(result.plant.length,1);
    assert.ok(result.plant[0].slice(form==='vehicle'?1:2).every(v=>v>=.024&&v<.078));
    assert.ok(result.hits[0].pads.slice(form==='vehicle'?1:2).every(v=>v>=.024&&v<.078));
    assert.ok(result.floor>=.024&&result.meter===53);
    assert.equal(result.weights[0],0);
    assert.ok(Math.max(...result.weights)>.94);
    const wrong=replay(form,{turn:.46});
    assert.deepEqual(wrong.accepted,['compress','pounce']);
    assert.deepEqual(wrong.hits,[]);
    assert.ok(wrong.weights.every(w=>w===0));
  }
});

test('no W, reversing, walking beyond the brace and expired strike cannot reuse Tiger handoff',()=>{
  for(const form of formSet){
    const idle=replay(form,{walk:0});
    assert.deepEqual(idle.accepted,[]);
    assert.equal(idle.positions.at(-1),0);
    const expiry=replay(form,{pounce:2.79});
    assert.deepEqual(expiry.accepted,['compress']);
    assert.deepEqual(replay(form,{reverse:[1.55,1.61]}).accepted,['compress']);
    assert.deepEqual(replay(form,{reentry:[1.55,2.16],pounce:2.27}).accepted,['compress']);
  }
});

test('actual Tiger claw can independently F and X and those actions do different work',()=>{
  for(const form of formSet){
    const route={pounce:1.93,reentry:[1.55,1.82] as [number,number],turn:.12};
    const f=replay(form,{...route,next:'tap'});
    const x=replay(form,{...route,next:'slash'});
    assert.deepEqual(f.hits.map(h=>[h.move,h.id]),[['tap',3]]);
    assert.deepEqual(x.hits.map(h=>[h.move,h.id]),[['slash',3]]);
    assert.equal(f.meter,41);assert.equal(x.meter,35);
  }
});

test('pilot release has an exactly defined signed recovery; no fake B or O when unavailable',()=>{
  for(const form of formSet){
    let state=tigerNewDrive(),travel=0;
    for(let i=0;i<39;i++){state=stepTigerDrive(state,1,dt,form);travel+=state.ds;}
    assert.ok(travel>.64&&state.v>1.28);
    for(let i=0;i<145;i++){state=stepTigerDrive(state,0,dt,form);travel+=state.ds;}
    assert.ok(state.v<.0001);
    assert.ok(tigerGroundGate('compress',true,false,true,false,state.v,25));
    assert.ok(tigerGroundGate('brake',true,false,true,false,state.v,25));
    assert.ok(tigerGroundGate('cross',true,false,true,false,0,99));
    assert.ok(tigerGroundGate('lower',false,false,true,true,0,100));
    assert.equal(tigerGroundGate('brake',true,false,true,false,-.37,25),null);
    for(let i=0;i<39;i++){state=stepTigerDrive(state,-1,dt,form);travel+=state.ds;}
    assert.ok(state.v<0&&travel<1.26);
  }
  const againstEdge=stepTigerDrive(tigerNewDrive(),1,dt,'vehicle',0,{x:0,z:14});
  assert.equal(againstEdge.net,0);
  assert.ok(tigerGroundGate('compress',true,false,true,false,againstEdge.net,25));
  assert.equal(Object.keys(TIGER_KEYS).length,10);
  assert.equal(new Set(Object.values(TIGER_KEYS)).size,10);
});

test('relocating the same 2,480 true Tiger solids keeps dimension, ID and geometry across both folds',()=>{
  for(const direction of [0,1]){
    const rig=createCybertronForge514Rig(true,direction,'b_tiger'),m=new Matrix4(),scale=new Vector3(),initial=new Map<number,[string,number,number[]]>();
    const carry=createSmoothTransformProgressState(direction);
    try{
      for(let j=0;j<=168;j++){
        if(j===1)startSmoothAutoTransform(carry,1-direction);
        const p=j?stepSmoothTransformProgress(carry,dt,2.8).progress:direction;
        rig.update(p,{...dyn,elapsedSec:j*dt,dpDtAbs:carry.velocityAbs,signatureArticulation:j?tigerRest(p<.5?'vehicle':'robot',-1):undefined});
        if(j%6&&j!==168)continue;
        let actualDraw=0;rig.root.traverseVisible((o:any)=>{if(o.isMesh)actualDraw+=o.isInstancedMesh?o.count:1;});
        assert.equal(actualDraw,2480);
        for(let i=0;i<actualDraw;i++){
          const q=rig.readInspectionPart(i,m)!;
          assert.ok(q&&m.elements.every(Number.isFinite)&&m.determinant()>0);
          scale.setFromMatrixScale(m);
          if(j===0)initial.set(i,[q.name,q.geometry.id,scale.toArray()]);
          else{
            const [nm,geo,span]=initial.get(i)!;
            assert.equal(nm,q.name);assert.equal(geo,q.geometry.id);
            assert.ok(scale.toArray().every((v,k)=>v>.02&&Math.abs(v-span[k])<2e-6),q.name);
          }
        }
      }
    }finally{rig.dispose();}
  }
});

test('native Tiger portrait is physically framed only after confirmed impact, never on a miss/manual override',()=>{
  const rig=createCybertronForge514Rig(true,0,'b_tiger');
  try{
    rig.update(0,dyn);
    const args={form:'vehicle' as const,yaw:0,aspect:9/16,side:-1 as const};
    const at=(phase:number,opts:Partial<Parameters<typeof tigerCamera>[0]>={})=>{
      const a={...args,phase,...opts};return tigerCamera({...a,points:rig.getTigerProjection(tigerCameraAxes(a))});
    };
    assert.equal(at(.8)?.weight,0);
    assert.equal(at(.6,{confirmed:.60})?.weight,0);
    assert.ok((at(.6166667,{confirmed:.60})?.weight??1)<.025);
    assert.ok((at(.90,{confirmed:.60})?.weight??0)>.94);
    assert.equal(at(.9,{confirmed:.60,manual:true}),null);
    assert.equal(at(.9,{confirmed:.60,reduced:true})?.weight,0);
    assert.equal(at(.9,{confirmed:.60,aspect:16/9})?.weight,0);
  }finally{rig.dispose();}
});
