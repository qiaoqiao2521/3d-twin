import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,Matrix4,Vector3,PerspectiveCamera} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {STEGO_THORNS} from './stegosaurusRoleBody';
import {advanceStegoCast,sampleStegoArticulation} from './stegoTailArticulation';
import {advanceStegoForgeMove,sampleStegoForgeMove,stegoGripSupported,stegoGroundingCorrection,
  STEGO_SEAT_WINDOW,initialStegoGround,stegoGroundStride,sampleStegoGround} from './stegoForgeActions';
import {createCombatArenaState,resetCombatArena,resolveSignatureCombat,resolveStegoDraw,stepCombatArena} from '../engine/cybertronCombatEngine';
import {sampleStegoSweepCamera} from '../engine/stegoSweepCamera';
import {readFalconAxes} from './falconForgeActions';
const dt=1/60,dyn={wheelSpinRad:0,steerAngleRad:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
const trim=(x:number)=>Math.round(x*60);

test('Stego dual physical form conserves identities and box sizes across visible roots, with 14 alternating paired plates and 4 true spurs',()=>{
  const role=getCharacterBlueprints('j_stegosaurus'),r=createCybertronForge514Rig(true,0,'j_stegosaurus');
  const m=new Matrix4(),x=new Vector3(),seen=new Set<string>();
  try{
    assert.equal(role.length,2480);assert.equal(new Set(role.map(p=>p.name)).size,2480);
    const plates=role.filter(p=>p.name.startsWith('StegoHaloBlade_')&&p.geoKind==='stegoPlate')
      .sort((a,b)=>b.truckPos[2]-a.truckPos[2]);
    assert.equal(plates.length,14);
    assert.ok(plates.every((a,i)=>a.truckPos[0]*(i%2===0?-1:1)>0));
    assert.deepEqual(role.filter(p=>p.name.startsWith('StegoGreatTachi_')&&p.geoKind==='pointedKneeSpire')
      .map(p=>Number(p.name.split('_').at(-1))),[...STEGO_THORNS]);
    assert.deepEqual(role.filter(p=>p.geoKind==='stegoLens').map(p=>p.name),['StegoSwordDemonMask_188','StegoSwordDemonMask_189']);
    const list=Array.from({length:17},(_,i)=>i/16);
    for(const p of [...list,...list.reverse()]){
      r.update(p,{...dyn,elapsedSec:1+2.8*p,dpDtAbs:.38});
      let draw=0;r.root.traverse((o:any)=>{if(o.isMesh&&o.visible&&o.parent?.visible)draw+=o.isInstancedMesh?o.count:1;});
      assert.equal(draw,2480);
      const s=r.snapshotStegoInspection()!;
      for(const q of s.parts){
        const b=role[q.id],sig=q.id+'|'+q.name+'|'+q.geometryKey;
        if(seen.size!==2480)seen.add(sig);else assert.ok(seen.has(sig));
        assert.equal(q.name,b.name);assert.ok(q.matrix.every(Number.isFinite));
        m.fromArray(q.matrix);x.setFromMatrixScale(m);
        assert.ok(x.toArray().every((v,i)=>v>=.2199&&Math.abs(v-b.baseScale[i])<2e-6),q.name);
      }
      s.dispose();
    }
    assert.equal(seen.size,2480);
  }finally{r.dispose();}
});

function simulateDraw(turnKey?:string,start=.4,follow=1.033333333,unseated=false,advance=false){
  const arena=createCombatArenaState();resetCombatArena(arena,0,0,false,true);
  const rig=createCybertronForge514Rig(true,1,'j_stegosaurus'),root=new Group(),pivot=new Group();root.add(pivot);pivot.add(rig.root);
  let pose=initialStegoGround(),speed=0,angle=0,x=0,z=0,accepted=false;
  let action:{move:'sheathe'|'draw';clock:number;mask:number;seen:Set<number>;priorX:number;priorZ:number;ready:boolean}|null=null;
  const hits:[number,number][]=[];
  try {
    for(let i=0;i<trim(follow+1.8);i++){
      const t=i*dt;
      if(i===trim(start)&&!unseated){action={move:'sheathe',clock:0,mask:0,seen:new Set(),priorX:x,priorZ:z,ready:false};}
      if(i===trim(follow)&&action?.move==='sheathe'&&action.ready){
        action={move:'draw',clock:0,mask:0,seen:new Set(),priorX:x,priorZ:z,ready:false};accepted=true;
      }
      if(!action){
        const axes=readFalconAxes(new Set(i<20?[...(turnKey?[turnKey]:[]),...(advance?['ArrowUp']:[])]:[]),{},true);
        angle+=axes.turn*dt*1.12;speed+=(axes.forward*2.6-speed)*(1-Math.exp(-8.3*dt));
        x+=Math.sin(angle)*speed*dt;z+=Math.cos(angle)*speed*dt;pose=stegoGroundStride(pose,speed,dt);
      }else{speed=0;pose=stegoGroundStride(pose,0,dt);}
      const tick:ReturnType<typeof advanceStegoForgeMove>|null=action?advanceStegoForgeMove(action.clock,dt,action.move,action.mask):null;
      const f=tick&&action?sampleStegoForgeMove(action.move,tick.u,'robot',false,turnKey==='KeyD'?1:-1):null;
      if(action&&f&&tick){
        action.clock=tick.elapsed;action.mask|=tick.bit;
        x=action.priorX+f.travel*Math.sin(angle);z=action.priorZ+f.travel*Math.cos(angle);
      }
      root.position.set(x,0,z);root.rotation.y=angle;pivot.position.y=0;
      rig.update(1,{...dyn,elapsedSec:t,signatureArticulation:f?.articulation??(pose.mix>.002?sampleStegoGround(pose,'robot'):undefined)});
      const feet=()=>[...rig.getStegoFootOrigins('fore'),...rig.getStegoFootOrigins('hind')];
      if(action||pose.mix>.002)pivot.position.y+=stegoGroundingCorrection(feet());
      if(action&&tick){
        const held=stegoGripSupported(feet(),rig.getStegoTachiGrip());
        if(action.move==='sheathe')action.ready=held&&tick.u>=STEGO_SEAT_WINDOW[0]&&tick.u<=STEGO_SEAT_WINDOW[1];
        if(action.move==='draw'&&held&&(tick.contact==='draw-oblique'||tick.contact==='draw-axial')){
          const id=resolveStegoDraw(arena,rig.getStegoDrawVertices(true),t,action.seen,tick.contact);
          if(id!==null){action.seen.add(id);hits.push([id,tick.u]);}
        }
        if(tick.u>=1)action=null;
      }
      if(i>0)stepCombatArena(arena,dt,t,x,pivot.position.y,z,false,false,angle,z,true);
    }
  }finally{rig.dispose();}
  return {accepted,hits};
}
test('Stego Robot true R seat and independently aimed T hit two real phases, without early/late/incorrect-direction/unsupported false positives',()=>{
  assert.deepEqual(simulateDraw(),{accepted:true,hits:[[1,.50]]});
  assert.deepEqual(simulateDraw('ArrowRight',.4,1.033333333,false,true),{accepted:true,hits:[[1,.73]]});
  assert.deepEqual(simulateDraw('KeyA'),{accepted:true,hits:[]});
  assert.deepEqual(simulateDraw(undefined,.4,.70),{accepted:false,hits:[]});
  assert.deepEqual(simulateDraw(undefined,.4,1.61),{accepted:false,hits:[]});
  assert.deepEqual(simulateDraw(undefined,.4,1.03,true),{accepted:false,hits:[]});
  assert.equal(stegoGripSupported([[0,0,0],[1,.22,0]],[[0,0,0],[0,0,0],[0,0,0]]),false);
  assert.equal(stegoGripSupported([[0,0,0],[1,0,0]],[[0,0,0],[0,0,0],[0,0,3]]),false);
});

test('Stego Beast strict live-thorn path retains ordinary rear hits and rejects legacy broad-pad near-miss',()=>{
  const solve=(aSteps:number)=>{
    const arena=createCombatArenaState();resetCombatArena(arena,0,0,false,true);
    const r=createCybertronForge514Rig(true,0,'j_stegosaurus'),root=new Group();root.add(r.root);
    let a=0,cast:{slot:'R'|'T';clock:number;mask:number;seen:Set<number>}|null=null;
    const hits:[string,number[]][]=[];
    try{
      for(let i=-aSteps;i<trim(4.3);i++){
        const t=i*dt;
        if(i<0)a+=readFalconAxes(new Set(['ArrowLeft']),{},true).turn*.74*dt;
        if(i===0||i===88)cast={slot:i===0?'R':'T',clock:0,mask:0,seen:new Set()};
        const q:ReturnType<typeof advanceStegoCast>|null=cast?advanceStegoCast(cast.clock,dt,cast.slot==='R'?1.38:2.55,cast.slot,cast.mask):null;
        root.rotation.y=a;r.update(0,{...dyn,elapsedSec:Math.max(0,t),signatureArticulation:q&&cast?sampleStegoArticulation(cast.slot,q.phase):undefined});
        if(q&&cast){
          cast.clock=q.elapsedSec;cast.mask|=q.bit;
          if(q.beat){
            const result=resolveSignatureCombat(arena,'j_stegosaurus',cast.slot,{form:'vehicle',x:0,y:1.65,z:0,yaw:a,speed:0},
              undefined,undefined,{spans:r.getStegoTailSpans(),edge:r.getStegoDrawVertices(false),clock:t,beat:q.beat,alreadyHit:cast.seen});
            result.ids.forEach(id=>cast?.seen.add(id));hits.push([q.beat,result.ids]);
          }
          if(q.phase>=1)cast=null;
        }
        if(i>0)stepCombatArena(arena,dt,t,0,0,0,false,false,a,0,true);
      }
    }finally{r.dispose();}
    return hits;
  };
  assert.deepEqual(solve(0),[['whip',[3]],['left',[3]],['right',[]]]);
  assert.deepEqual(solve(26),[['whip',[]],['left',[]],['right',[]]]);
});

test('Stego confirmed-hit vertical arc includes actual part extents and has no miss, manual, wide or reduced takeover',()=>{
  for(const form of ['vehicle','robot'] as const){
    const p=form==='vehicle'?0:1;
    const r=createCybertronForge514Rig(true,p,'j_stegosaurus');
    try{
      const part=form==='vehicle'?sampleStegoArticulation('T',.67):sampleStegoForgeMove('draw',.67,'robot').articulation;
      r.update(p,{...dyn,elapsedSec:2,signatureArticulation:part});
      const d=r.getStegoHullProjection([[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]);
      const xs=[d[0][0],d[1][0]],ys=[d[2][1],d[3][1]],zs=[d[4][2],d[5][2]],body:[number,number,number][]=[];
      for(const x of xs)for(const y of ys)for(const z of zs)body.push([x,y,z]);
      const actor={form,x:0,y:form==='vehicle'?1.65:2.2,z:0,yaw:0,speed:0};
      const hit:[number,number,number]=[-1.4,2.85,p?3.6:-3.5],hitPhase=p?.50:.49;
      const c={actor,body,aspect:9/16,phase:.68,spans:r.getStegoTailSpans(),hitOnly:true};
      assert.equal(sampleStegoSweepCamera(c)?.weight,0);
      assert.equal(sampleStegoSweepCamera({...c,manual:true,hitPhase,hits:[hit]}),null);
      for(const mods of [{...c,reducedMotion:true},{...c,aspect:16/9},{...c,phase:hitPhase-.01}]){
        assert.equal(sampleStegoSweepCamera({...mods,hitPhase,hits:[hit]})?.weight,0);
      }
      const q=sampleStegoSweepCamera({...c,hitPhase,hits:[hit]})!;assert.ok(q.weight>.95);
      const cam=new PerspectiveCamera(q.fov,c.aspect,.03,125);
      cam.position.fromArray(q.position);cam.lookAt(new Vector3().fromArray(q.target));cam.updateMatrixWorld(true);
      for(const v of [...body,hit]){const a=new Vector3().fromArray(v).project(cam);assert.ok(Math.abs(a.x)<.86&&Math.abs(a.y)<.88);}
    }finally{r.dispose();}
  }
});

test('Beast ground solve bounds actual foot-bank vertices during loaded R/T/G/U, not a single old toe proxy',()=>{
  const r=createCybertronForge514Rig(true,0,'j_stegosaurus');
  const root=new Group();root.add(r.root);
  const role=getCharacterBlueprints('j_stegosaurus'),m=new Matrix4(),v=new Vector3();
  try{
    for(const move of ['R','T','drop','buckler'] as const)for(const phase of [.15,.24,.30,.41,.49,.62,.78]){
      const old=move==='R'||move==='T',a=old?sampleStegoArticulation(move,phase):sampleStegoForgeMove(move,phase,'vehicle');
      r.update(0,{...dyn,elapsedSec:2.13+phase,signatureArticulation:'articulation' in a?a.articulation:a});
      const snapshot=r.snapshotStegoInspection()!;let lowest=Infinity;
      for(const p of snapshot.parts){
        const tag=role[p.id].beastAnim;
        if(!tag||tag.role!=='foreleg'&&tag.role!=='hindleg')continue;
        const ary=snapshot.geometry.get(p.geometryKey)!.getAttribute('position');m.fromArray(p.matrix);
        for(let i=0;i<ary.count;i++)lowest=Math.min(lowest,v.fromBufferAttribute(ary,i).applyMatrix4(m).y);
      }
      snapshot.dispose();
      assert.ok(lowest>=.019,JSON.stringify({move,phase,lowest}));
      const pads=[...r.getStegoFootOrigins('fore'),...r.getStegoFootOrigins('hind')];
      assert.equal(pads.length,4);
      assert.ok(pads.filter(p=>p[1]<=.14).length>=2,JSON.stringify({move,phase,pads}));
    }
  }finally{r.dispose();}
});
