import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,Matrix4,Vector3,PerspectiveCamera} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {advanceJelly,advanceJellyDwell,blendJellyPose,jellyDuration,jellyReady,jellySleeveWindow,jellyLocal,jellyWaterCorrection,
  newJellyDrift,sampleJelly,sampleJellyDrift,stepJellyDrift,type JellyDwell,type JellyForm,type JellyPose} from './jellyfishForgeActions';
import {createCombatArenaState,jellyCuffHullContacts,resetCombatArena,resolveJellyDepth,stepCombatArena} from '../engine/cybertronCombatEngine';
import {jellyShotDirections,sampleJellyCurtainCamera} from '../engine/jellyfishCurtainCamera';
import {readFalconAxes} from './falconForgeActions';
const dt=1/60,dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
const tick=(x:number)=>Math.round(x*60);

test('Medusa conserves the same 2,480 physical visible parts and mounted lenses in both directions',()=>{
  const b=getCharacterBlueprints('m_jellyfish'),r=createCybertronForge514Rig(true,0,'m_jellyfish');
  const matrix=new Matrix4(),size=new Vector3();
  try{
    assert.equal(new Set(b.map(p=>p.name)).size,2480);
    for(const sign of ['L','R']) {
      assert.deepEqual([0,1,2,3].map(k=>b.filter(p=>p.name.startsWith(`MedusaStingerTentacle_${sign}_${k}_`)).length),[73,73,72,72]);
      assert.deepEqual([0,1].map(k=>b.filter(p=>p.name.startsWith(`MedusaOralWhipArm_${sign}_${k}_`)).length),[105,105]);
    }
    let base:string[]|undefined;
    const phases=Array.from({length:21},(_,i)=>i/20);
    for(const p of [...phases,...phases.reverse()]){
      r.update(p,{...dyn,elapsedSec:2.8*p,dpDtAbs:.35});
      const view=r.snapshotJellyInspection()!;
      let draw=0; r.root.traverse((o:any)=>{if(o.isMesh&&o.visible&&o.parent?.visible)draw+=o.isInstancedMesh?o.count:1;});
      assert.equal(draw,2480);
      const id=view.parts.map(p=>{
        const expected=b[p.id];
        assert.equal(p.name,expected.name); matrix.fromArray(p.matrix);
        assert.ok(matrix.elements.every(Number.isFinite));
        const sizes=size.setFromMatrixScale(matrix).toArray();
        assert.ok(sizes.every((v,i)=>v>=.1199&&Math.abs(v-expected.baseScale[i])<2e-6),p.name);
        return `${p.id}|${p.name}|${p.geometryKey}`;
      });
      if(base)assert.deepEqual(id,base);else base=id;
      view.dispose();
    }
  }finally{r.dispose();}
});

test('Medusa real pulse, recovery and direction controls leave computed water depth finite throughout both forms',()=>{
  for(const form of ['vehicle','robot'] as const){
    const r=createCybertronForge514Rig(true,form==='robot'?1:0,'m_jellyfish'),pivot=new Group();pivot.add(r.root);
    try{
      let current=newJellyDrift(),yaw=0,signedTotal=0,baseline=[Infinity,-Infinity];
      for(let i=0;i<170;i++){
        const direction=i<37?1:i<77?0:-1,turn=i<20?1:0;
        current=stepJellyDrift(current,true,direction,dt,.69);yaw+=turn*dt*.74;signedTotal+=current.planned;
        const pose=sampleJellyDrift(current,form,-1,turn);
        r.root.rotation.y=yaw;pivot.rotation.set(pose.pitch,0,pose.roll);pivot.position.y=current.depth;
        r.update(form==='robot'?1:0,{...dyn,elapsedSec:i*dt,signatureArticulation:pose.articulation});
        const h=r.getJellyHullProjection([[0,-1,0],[0,1,0]]);
        const delta=jellyWaterCorrection(h[0][1],h[1][1]);const min=h[0][1]+delta,max=h[1][1]+delta;
        assert.ok(min>=.06-1e-7&&max<=14.94+1e-7&&min<max);
        baseline=[Math.min(baseline[0],min),Math.max(baseline[1],max)];
      }
      assert.ok(signedTotal<0&&current.speed<-.5&&baseline[1]-baseline[0]>3);
    }finally{r.dispose();}
  }
});

type Cast={move:'read'|'curtain'; clock:number;index:number;x:number;z:number;old?:JellyPose;linked?:boolean;id?:number};
function liveRobot(rPress:number,tPress:number){
  const r=createCybertronForge514Rig(true,1,'m_jellyfish'),root=new Group(),pivot=new Group();
  root.add(pivot);pivot.add(r.root);
  const s=createCombatArenaState();resetCombatArena(s,0,0);
  let drift=newJellyDrift(),yaw=0,x=0,z=0,cast:Cast|null=null,dwell:JellyDwell|null=null,accepted=false,first:number|null=null,contact:number|null=null,drop:number|null=null,
    hit:number|null=null,which:number|undefined,preImpactWeight=0;
  try{
    for(let i=-20;i<=tick(tPress+1.30);i++){
      const t=i*dt;
      const turn=i>=0&&i<16?readFalconAxes(new Set(['ArrowLeft']),{},true).turn:0;
      // L cruise: hold Left for 16 ticks without changing the preferred cuff (the A/D letter keys do both).
      if(i>=0&&!cast){drift=stepJellyDrift(drift,true,0,dt,.69);yaw+=turn*dt*.74;}
      if(i===tick(rPress))cast={move:'read',clock:0,index:0,x,z,old:sampleJellyDrift(drift,'robot',-1,0).articulation};
      if(i===tick(tPress)){
        const ready:number|undefined=cast?.move==='read'?jellyReady(dwell):undefined;
        if(cast&&ready!==undefined){
          const old:JellyPose=sampleJelly('read',cast.clock/jellyDuration('read','robot'),'robot',-1).articulation;
          cast={move:'curtain',clock:0,index:0,x,z,old,linked:true,id:ready};accepted=true;which=ready;
        }
      }
      const frame:ReturnType<typeof advanceJelly>|null=cast?advanceJelly(cast.clock,dt,cast.move,cast.index,'robot'):null;
      const shape:ReturnType<typeof sampleJelly>|null=cast&&frame?sampleJelly(cast.move,frame.u,'robot',-1):null;
      const pose=cast&&frame&&shape?blendJellyPose(shape.articulation,cast.old,frame.u):sampleJellyDrift(drift,'robot',-1,turn).articulation;
      if(cast&&shape){const p=jellyLocal(yaw,shape.lateral,shape.forward);x=cast.x+p.x;z=cast.z+p.z;}
      root.position.set(x,0,z);root.rotation.y=yaw;pivot.position.y=.69+(shape?.lift??0);pivot.rotation.set(shape?.pitch??0,0,shape?.roll??0);
      pose.continuous=!!(cast?.move==='curtain'&&cast.linked&&frame&&frame.u<.43);
      pose.probe=!!(frame?.beat||pose.continuous||cast?.move==='read'&&frame&&jellySleeveWindow(frame.u));
      r.update(1,{...dyn,elapsedSec:Math.max(0,t),signatureArticulation:pose});
      const bounds=r.getJellyHullProjection([[0,-1,0],[0,1,0]]);
      pivot.position.y+=jellyWaterCorrection(bounds[0][1],bounds[1][1]);
      if(cast&&frame){
        const advance=frame.clock-cast.clock;cast.clock=frame.clock;if(frame.beat)cast.index++;
        if(cast.move==='read'){
          const p=r.getJellyContactVertices(),ids=pose.probe&&jellySleeveWindow(frame.u)?jellyCuffHullContacts(s,p.leftLeft,t):[];
          if(ids.length&&first===null)first=t;
          dwell=advanceJellyDwell(dwell,ids,advance);
          if(jellyReady(dwell)!==undefined&&contact===null)contact=t;
        }else{
          const args={yaw,aspect:9/16,side:-1 as const,phase:frame.u};
          const cam=sampleJellyCurtainCamera({...args,points:r.getJellyHullProjection(jellyShotDirections(args))})!;
          if(hit===null)preImpactWeight=Math.max(preImpactWeight,cam.weight);
          const p=r.getJellyContactVertices();
          if(cast.linked&&pose.continuous&&!jellyCuffHullContacts(s,[...p.leftLeft,...p.rightRight],t).includes(cast.id!)){
            cast.linked=false;drop=t;
          }
          if(frame.beat&&cast.linked)hit=resolveJellyDepth(s,[p.leftLeft,p.rightRight],'curtain',t,cast.id);
        }
        if(frame.done)cast=null;
      }
      if(i>0)stepCombatArena(s,dt,t,x,pivot.position.y,z,false,false,yaw,z);
    }
    return {accepted,first,contact,drop,hit,which,preImpactWeight};
  }finally{r.dispose();}
}

test('Medusa normal arena Robot R/T requires 0.65 seconds of live cuff contact, cannot borrow another target, and T does not chase a dropout',()=>{
  let d:JellyDwell|null=null;
  for(let i=0;i<35;i++)d=advanceJellyDwell(d,[2],dt);
  assert.equal(jellyReady(d),undefined);
  d=advanceJellyDwell(d,[],dt);assert.equal(d,null);
  for(let i=0;i<15;i++)d=advanceJellyDwell(d,[3],dt);
  assert.equal(jellyReady(d),undefined);
  d=advanceJellyDwell(d,[1],dt);assert.deepEqual(d,{id:1,held:0});
  for(let i=0;i<39;i++)d=advanceJellyDwell(d,[1,2],dt);
  assert.equal(jellyReady(d),1);
  const a=liveRobot(.40,1.45),early=liveRobot(.40,1.29),lost=liveRobot(.70,1.75),miss=liveRobot(.45,1.50);
  assert.equal(a.accepted,true);assert.equal(a.which,3);assert.equal(a.hit,3);assert.ok(a.contact!-a.first!>=.6498);
  assert.equal(a.preImpactWeight,0);
  assert.equal(early.accepted,false);assert.equal(early.hit,null);
  assert.equal(lost.accepted,true);assert.ok(lost.drop!==null);assert.equal(lost.hit,null);
  assert.equal(miss.accepted,true);assert.equal(miss.hit,null);
});

test('Medusa actual water-cast vertical framing has a verified-hit-only arc; reduced, landscape and manual preserve their control',()=>{
  for(const form of ['vehicle','robot'] as JellyForm[]){
    const r=createCybertronForge514Rig(true,form==='robot'?1:0,'m_jellyfish'),g=new Group();g.add(r.root);g.position.y=.69;
    try{
      const attack=form==='robot'?.43:.56,phase=attack+.17;
      const pose=sampleJelly('curtain',phase,form,-1).articulation;
      r.update(form==='robot'?1:0,{...dyn,signatureArticulation:pose});
      const neutral={yaw:.20,aspect:9/16,side:-1 as const,phase},active={...neutral,hitPhase:attack};
      const impact:[number,number,number]=[-1.28,2.10,4.91];
      const support=(v:Parameters<typeof jellyShotDirections>[0])=>r.getJellyHullProjection(jellyShotDirections(v));
      const withHit=sampleJellyCurtainCamera({...active,points:support(active),impact})!;
      const plain=sampleJellyCurtainCamera({...neutral,points:support(neutral),impact})!;
      assert.ok(withHit.weight>.99);assert.equal(plain.weight,0);
      for(const flags of [{...active,reduced:true},{...active,aspect:16/9}]){
        assert.equal(sampleJellyCurtainCamera({...flags,points:support(flags),impact})?.weight,0);
      }
      assert.equal(sampleJellyCurtainCamera({...active,manual:true,points:support(active),impact}),null);
      const camera=new PerspectiveCamera(withHit.fov,9/16,.02,120);camera.position.fromArray(withHit.position);
      camera.lookAt(new Vector3().fromArray(withHit.target));camera.updateMatrixWorld(true);
      for(const p of [...support(active),impact]){
        const v=new Vector3().fromArray(p).project(camera);
        assert.ok(Math.abs(v.x)<.91&&Math.abs(v.y)<.89);
      }
    }finally{r.dispose();}
  }
});
