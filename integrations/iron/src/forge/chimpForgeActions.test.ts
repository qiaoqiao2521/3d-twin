import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,Matrix4,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {advanceChimp,chimpCanReturn,chimpCorrection,chimpFoldStance,chimpGate,chimpRest,chimpSupported,chimpTravel,chimpWalk,
 newChimpStride,sampleChimp,stepChimpStride,CHIMP_BEATS,CHIMP_DEMO,CHIMP_TIME,type ChimpForm,type ChimpLoad,type ChimpMove,type ChimpPoint} from './chimpForgeActions';
import {chimpPortrait,chimpPortraitAxes} from '../engine/chimpPortrait';
import {closeChimpChain,createCombatArenaState,resetCombatArena,resolveChimpStroke,spendChimpChain,stepCombatArena} from '../engine/cybertronCombatEngine';
import {buildForgeFaceDetailPlan} from './forgeFaceDetails';
import {getCharacterBlueprints} from './forgeAssembly514';
const dt=1/60,dyn={wheelSpinRad:0,steerAngleRad:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,elapsedSec:0,dt};

test('Silverback ground drives have signed travel; actions reject high speed, invalid load and imaginary brakes',()=>{
  for(const form of ['vehicle','robot'] as const){
    let positive=newChimpStride(),negative=newChimpStride();
    for(let i=0;i<60;i++){positive=stepChimpStride(positive,1,dt,form);negative=stepChimpStride(negative,-1,dt,form);}
    assert.ok(positive.v>1.2&&negative.v<-.95&&positive.ds>0&&negative.ds<0);
    assert.equal(chimpWalk(positive,form,1).kit,'b_chimp');
    assert.equal(chimpGate('return',true,false,true,false,0)!==null,true);
    assert.equal(chimpGate('return',true,false,true,true,0),null);
    assert.ok(chimpGate('double',true,false,false,true,0));
    assert.ok(chimpGate('pulse',true,false,true,true,1.5));
    assert.ok(chimpGate('brake',true,false,true,true,0));
    assert.ok(sampleChimp('brake',1,form,1,-.87).z<0);
    assert.equal(sampleChimp('tuck',.5,form,1).pose.probe,undefined);
  }
  assert.deepEqual(CHIMP_DEMO,['gather','frame','slip']);
  const load={form:'vehicle' as const,side:-1 as const,expires:2,x:0,z:0,yaw:0};
  assert.equal(chimpCanReturn(load,'vehicle',-1,1,0,0,0),true);
  for(const [form,side,t,x,z,yaw] of [['robot',-1,1,0,0,0],['vehicle',1,1,0,0,0],['vehicle',-1,3,0,0,0],
      ['vehicle',-1,1,.23,0,0],['vehicle',-1,1,0,0,.16]] as [ChimpForm,-1|1,number,number,number,number][]){
    assert.equal(chimpCanReturn(load,form,side,t,x,z,yaw),false);
  }
  for(const move of Object.keys(CHIMP_TIME) as ChimpMove[]){
    let q=0;const got=[];
    while(q<CHIMP_TIME[move]){
      const n=advanceChimp(q,.7,move,got.length);q=n.clock;if(n.beat)got.push(n.u);
    }
    assert.deepEqual(got,CHIMP_BEATS[move]??[]);
  }
});

test('Silverback requires the actual form-specific chain, support, and shell contact; no proxied radial damage',()=>{
  const s=createCombatArenaState();resetCombatArena(s,0,0,false);
  const d=s.drones[2],pos:ChimpPoint=[d.x,d.y,d.z],nose:ChimpPoint=[d.x,d.y+.12,d.z+.1];
  const far:ChimpPoint=[60,12,48],ground=[false,true,true,true],feet=[false,false,true,true];
  const stage={left:[pos],right:[far],chest:[nose]};
  assert.equal(chimpSupported('vehicle',-1,ground),true);
  assert.equal(closeChimpChain('vehicle',-1,ground,stage),false,'a separated hand cannot arm a follow-up');
  assert.equal(closeChimpChain('vehicle',-1,ground,{...stage,chest:[pos]}),true);
  assert.equal(closeChimpChain('vehicle',-1,feet,{...stage,chest:[pos]}),false,'do not simulate opposing hand support');
  assert.equal(closeChimpChain('robot',-1,feet,{...stage,right:[pos]}),true);
  assert.equal(closeChimpChain('robot',-1,feet,{...stage,chest:[pos]}),false,'boot-braced robot uses opposed cuff, not chest relay');
  assert.equal(resolveChimpStroke(s,'return','vehicle',-1,feet,[pos],0),null);
  assert.equal(resolveChimpStroke(s,'return','vehicle',-1,ground,[far],0),null);
  assert.equal(s.overdrive01,25);
  assert.equal(spendChimpChain(s),false);
  s.overdrive01=100;assert.equal(spendChimpChain(s),true);assert.equal(s.overdrive01,0);
  assert.equal(resolveChimpStroke(s,'double','robot',-1,feet,[pos],0,new Set([d.id])),null);
});

test('Silverback has no face overlay or hardware replacement, and both transitions maintain world clearance',()=>{
  const blueprint=getCharacterBlueprints('b_chimp'),plan=buildForgeFaceDetailPlan('b_chimp',blueprint);
  assert.equal(plan.alt,null);assert.equal(plan.robot,null);
  const eyes=blueprint.filter(b=>/^ChimpRoaringFangHelm_AmberLens/.test(b.name));assert.equal(eyes.length,2);
  for(const reverse of [false,true]){
    const room=new Group(),rig=createCybertronForge514Rig(true,reverse?1:0,'b_chimp'),m=new Matrix4();
    room.add(rig.root);
    const init=reverse?'robot':'vehicle',pose=chimpRest(init,-1),seen=new Map<number,{name:string;geo:object;scale:number[]}>();
    try{
      for(let i=0;i<=24;i++){
        const u=reverse?1-i/24:i/24,p=chimpFoldStance(u,-1,pose);
        rig.update(u,{...dyn,signatureArticulation:p});
        const ground=rig.getChimpGround();assert.ok(Number.isFinite(ground.floor));
        const factor=chimpCorrection(ground.floor,ground.pads,p??pose,dt);
        room.position.y+=factor.dy;assert.ok(ground.floor+factor.dy>=.02399);
        if(i%4)continue;
        let count=0;
        rig.root.traverseVisible((o:any)=>{if(o.isInstancedMesh)count+=o.count;else if(o.isMesh)count++;});
        assert.equal(count,2480);
        for(let j=0;j<2480;j++){
          const q=rig.readInspectionPart(j,m)!;
          const scale=new Vector3().setFromMatrixScale(m).toArray(),before=seen.get(j);
          assert.ok(m.elements.every(Number.isFinite)&&m.determinant()>0);
          if(!before)seen.set(j,{name:q.name,geo:q.geometry,scale});
          else assert.ok(before.name===q.name&&before.geo===q.geometry&&before.scale.every((x,k)=>Math.abs(x-scale[k])<2e-6),q.name);
        }
      }
      for(const e of eyes)assert.ok(seen.has(e.id));
    }finally{rig.dispose();}
  }
});

test('Silverback portrait only starts after confirmation and ignores misses, wide, manual, and reduced',()=>{
  const rig=createCybertronForge514Rig(true,0,'b_chimp');
  const pose=sampleChimp('return',.63,'vehicle',-1).pose;
  for(let i=0;i<18;i++)rig.update(0,{...dyn,signatureArticulation:pose});
  const args={form:'vehicle' as const,yaw:-.28,aspect:9/16,side:-1 as const,phase:.62,confirmed:.62};
  const call=(v:typeof args&{reduced?:boolean;manual?:boolean})=>chimpPortrait({...v,points:rig.getChimpProjection(chimpPortraitAxes(v)),impact:[-1.5,1.9,4.1]});
  assert.equal(call(args)?.weight,0);
  assert.equal(call({...args,phase:.805,manual:true}),null);
  assert.equal(call({...args,phase:.805,reduced:true})?.weight,0);
  assert.equal(call({...args,phase:.805,aspect:16/9})?.weight,0);
  const frames=Array.from({length:7},(_,i)=>call({...args,phase:.62+i*dt/CHIMP_TIME.return})!);
  assert.equal(frames[0].weight,0);
  assert.ok(frames.slice(1).every((x,i)=>x.weight>frames[i].weight));
  assert.ok(frames.slice(1).every((x,i)=>new Vector3(...x.position).distanceTo(new Vector3(...frames[i].position))<1.25));
  const key={...args,phase:.805};
  const shot=call(key)!;assert.ok(shot.weight>.96);
  const cam=new PerspectiveCamera(shot.fov,args.aspect,.1,120);cam.position.fromArray(shot.position);cam.lookAt(...shot.target);cam.updateMatrixWorld(true);
  for(const v of rig.getChimpProjection(chimpPortraitAxes(key))){
    const q=new Vector3(...v).project(cam);assert.ok(Math.abs(q.x)<.94&&Math.abs(q.y)<.94);
  }
  rig.dispose();
});


function ordinaryReturn(form:ChimpForm,heading:number,frame=true){
  const m=Number(form==='robot'),arena=createCombatArenaState();resetCombatArena(arena,0,0,false);
  const world=new Group(),pivot=new Group(),rig=createCybertronForge514Rig(true,m,'b_chimp');
  world.add(pivot);pivot.add(rig.root);
  let cast:'frame'|'return'|undefined,clock=0,beats=0,x=0,y=0,z=0,bias=[0,0,0,0],load:ChimpLoad|undefined;
  let found:number|null=null,loaded=0,opened=false,started=false,hitPhase:number|undefined,hitAt=-1;
  const shots:{t:number;w:number;p:Vector3;target:Vector3}[]=[];
  try{
    for(let i=-50;i<=156;i++){
      const t=Math.max(0,i*dt);
      if(i===0&&frame){cast='frame';clock=0;beats=0;}
      if(i===88&&!cast&&chimpCanReturn(load,form,-1,t,x,z,heading)){
        cast='return';clock=0;beats=0;started=true;load=undefined;
      }
      const beat=cast?advanceChimp(clock,dt,cast,beats):undefined;
      const f=cast&&beat?sampleChimp(cast,beat.u,form,-1):undefined;
      const p=f?.pose??chimpRest(form,-1);p.bias=bias;
      if(f&&beat&&cast){
        clock=beat.clock;const v=chimpTravel(heading,f.x,f.z);x=v.x;z=v.z;
        if(beat.beat){p.probe=cast==='frame'?'loop':'strike';p.checking=-1;beats++;}
      }
      world.position.set(x,0,z);world.rotation.y=heading;pivot.position.y=y;
      pivot.rotation.set(f?.pitch??0,0,f?.roll??0);
      rig.update(m,{...dyn,elapsedSec:t,signatureArticulation:p});
      const g=rig.getChimpGround(),stand=chimpCorrection(g.floor,g.pads,p,dt);
      pivot.position.y=y+=stand.dy;bias=stand.next;
      if(beat?.beat&&cast){
        const geometry=rig.getChimpPads();
        if(cast==='frame'){
          opened=closeChimpChain(form,-1,stand.loaded,geometry);
          if(opened)load={x,z,yaw:heading,side:-1,form,expires:t+2.35};
        }else{
          loaded=stand.loaded.filter(Boolean).length;
          const hit=resolveChimpStroke(arena,cast,form,-1,stand.loaded,geometry.left,t);
          if(hit){found=hit.id;hitPhase=beat.u;hitAt=t;}
        }
      }
      if(cast==='return'&&beat&&i>=130){
        const a={form,yaw:heading,side:-1 as const,phase:beat.u,confirmed:hitPhase,aspect:9/16};
        const v=found?arena.drones.find(d=>d.id===found):undefined;
        const shot=chimpPortrait({...a,points:rig.getChimpProjection(chimpPortraitAxes(a)),
          impact:v?[v.x,v.y,v.z]:undefined,radius:v?.radius})!;
        shots.push({t,w:shot.weight,p:new Vector3(...shot.position),target:new Vector3(...shot.target)});
      }
      if(beat?.done)cast=undefined;
      if(i>=0)stepCombatArena(arena,dt,t,x,y,z,false,false,heading,z,false,undefined,false,
        undefined,undefined,undefined,undefined,undefined,rig.getChimpHull());
    }
  }finally{rig.dispose();}
  return {found,loaded,opened,started,shots,hitAt};
}

test('Silverback actual untouched stock targets require self-contact, supporting hardware and correct lane in both forms',()=>{
  for(const [form,yaw,target,pads] of [['vehicle',-.12,3,3],['robot',-.28,2,2]] as const){
    const ok=ordinaryReturn(form,yaw);
    assert.equal(ok.opened,true);assert.equal(ok.started,true);
    assert.equal(ok.found,target);assert.equal(ok.loaded,pads);
    const entrance=ok.shots.filter(x=>x.t>=ok.hitAt&&x.t<=ok.hitAt+.101);
    assert.ok(ok.shots.filter(x=>x.t<ok.hitAt).every(x=>x.w===0));assert.equal(entrance[0].w,0);
    assert.equal(entrance.length,7);
    assert.ok(entrance.slice(1).every((v,i)=>v.w>entrance[i].w&&v.p.distanceTo(entrance[i].p)<1.55&&v.target.distanceTo(entrance[i].target)<.38));
  }
  const wrong=ordinaryReturn('vehicle',0);
  assert.equal(wrong.opened,true);assert.equal(wrong.started,true);assert.equal(wrong.found,null);
  assert.ok(wrong.shots.every(x=>x.w===0));
  const notArmed=ordinaryReturn('robot',-.28,false);
  assert.equal(notArmed.started,false);assert.equal(notArmed.found,null);
});
