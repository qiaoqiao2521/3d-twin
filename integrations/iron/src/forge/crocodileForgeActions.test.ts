import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,Matrix4,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {advanceCroc,crocBranch,crocFoldStance,crocGate,crocLockedPitch,crocPath,crocRest,crocWindow,newCrocStride,plantCroc,sampleCroc,sampleCrocStride,solveCrocGround,
  stepCrocStride,CROC_BEATS,CROC_DURATION,CROC_DEMO,type CrocForm,type CrocMove,type CrocPlants,type CrocPoint} from './crocodileForgeActions';
import {catchCrocShoulder,crocNativeGrip,createCombatArenaState,resetCombatArena,resolveCrocNative,releaseCrocGrip,recheckCrocGrip,
  spendCrocVise,stepCombatArena,trackCrocTraffic} from '../engine/cybertronCombatEngine';
import {crocCameraDirections,sampleCrocCamera} from '../engine/crocodilePocketCamera';
import {readFalconAxes} from './falconForgeActions';
import {setRhinoPointerHold,readRhinoPointers,type RhinoPointerHolds} from './rhinoForgeActions';
import {triShieldSegments} from './triceratopsForgeActions';
import {crocFoldClearance} from './crocodileRoleBody';
import {createSmoothTransformProgressState,startSmoothAutoTransform,stepSmoothTransformProgress} from './smoothTransformInterpolator';
const dt=1/60,dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const arena=()=>{const a=createCombatArenaState();resetCombatArena(a,0,0,false);return a;};
const feet={count:4,planted:[true,true,true,true]};
test('Crocodile restricts native actions to live ground/form and preserves authored contact beats on coarse time',()=>{
  assert.deepEqual(CROC_DEMO,['rise','set','sidle']);
  for(const move of Object.keys(CROC_DURATION) as CrocMove[]){
    assert.ok(crocGate(move,'vehicle',false,false,true,false));
    assert.ok(crocGate(move,'robot',true,true,true,false));
  }
  for(const m of ['snare','press','pivot'] as const)assert.ok(crocGate(m,'robot',true,false,true,true));
  for(const m of ['mace','gauntlet','shoulder','vise'] as const)assert.ok(crocGate(m,'vehicle',true,false,true,true));
  assert.ok(crocGate('press','vehicle',true,false,true,false));
  assert.equal(crocGate('press','vehicle',true,false,true,true),null);
  assert.ok(crocGate('snare','vehicle',true,false,true,false,1.4));
  assert.equal(crocBranch('snare','press',false),false);
  assert.equal(crocBranch('snare','sidle',true),true);
  assert.equal(crocBranch('shoulder','gauntlet',false,false),false);
  assert.equal(crocBranch('shoulder','gauntlet',false,true),true);
  assert.equal(crocWindow('shoulder',.5),true);
  for(const [move,want] of Object.entries(CROC_BEATS) as [CrocMove,number[]][]){
    let t=0;const got=[];
    while(t<CROC_DURATION[move]){
      const k=advanceCroc(t,.70,move,got.length);t=k.clock;if(k.beat)got.push(k.u);
    }
    assert.deepEqual(got,want);
  }
});
test('Crocodile keeps signed low-way travel, independently anchors supported pads, and B has no speed from rest',()=>{
  const pointers:RhinoPointerHolds={};setRhinoPointerHold(pointers,'back',4,true);setRhinoPointerHold(pointers,'back',6,true);
  setRhinoPointerHold(pointers,'back',4,false);
  const held=new Set<string>();
  assert.equal(readFalconAxes(held,readRhinoPointers(pointers),true).forward,-1);
  setRhinoPointerHold(pointers,'back',6,false);assert.equal(readFalconAxes(held,readRhinoPointers(pointers),true).forward,0);
  let q=newCrocStride();for(let i=0;i<50;i++)q=stepCrocStride(q,true,-1,dt,'vehicle');
  assert.ok(q.speed<-.90&&q.travel<0);
  const b=sampleCroc('brace',1,'vehicle',1,q.speed),g=sampleCroc('set',1,'vehicle',1,q.speed);
  assert.ok(b.z<0&&g.z<0&&Math.abs(g.z)>2*Math.abs(b.z));
  assert.deepEqual([sampleCroc('brace',1,'robot',1).x,sampleCroc('brace',1,'robot',1).z],[0,0]);
  const initial=crocRest('vehicle',-1),saved=plantCroc(initial,null,{x:0,z:0,yaw:0},()=>undefined);
  const after=crocRest('vehicle',-1),planted=plantCroc(after,saved.state,{x:.10,z:.30,yaw:0},()=>undefined);
  assert.ok(planted.loaded.every(Boolean));assert.ok(after.dx.every(x=>Math.abs(x+.10)<1e-8));assert.ok(after.dz.every(x=>Math.abs(x+.30)<1e-8));
});
test('Crocodile native jaws require both real faces and a valid held foe; braced U leaves bolt unchanged',()=>{
  const a=arena(),subject=a.drones[2];subject.x=-.6;subject.y=1.6;subject.z=3.65;
  trackCrocTraffic(a,.12);
  const p:CrocPoint=[subject.x,subject.y,subject.z],target={upper:[p],lower:[p],mace:[p],shoulder:[]};
  const actor={x:0,z:0,yaw:0};
  assert.equal(resolveCrocNative(a,target,'press',0,feet,-1,actor),null);
  assert.equal(resolveCrocNative(a,{...target,upper:[[0,6,4]]},'snare',0,feet,-1,actor),null);
  assert.equal(resolveCrocNative(a,target,'snare',0,feet,-1,actor),subject.id);
  assert.equal(crocNativeGrip(a,0)?.d.id,subject.id);
  assert.equal(recheckCrocGrip(a,target,.2),true);
  assert.equal(resolveCrocNative(a,target,'press',.2,{count:3,planted:[false,true,true,true]},-1,actor),null);
  assert.equal(resolveCrocNative(a,target,'press',.2,feet,-1,actor),subject.id);
  assert.equal(crocNativeGrip(a,.3),undefined);assert.ok(subject.hp<115);
  const high=CrocPointCheck(a,6);assert.equal(high,null);
  a.bolts=[{id:91,x:-1,y:2,z:2,vx:0,vy:0,vz:-10,damage:10,active:true,lifeSec:.21,maxLifeSec:3}];
  assert.equal(catchCrocShoulder(a,[[-1,2,1.8]],.04,1),null);
  assert.equal(catchCrocShoulder(a,[[-1,2,1.8]],.04,2),91);
  assert.deepEqual([a.bolts[0].active,a.bolts[0].vz,a.bolts[0].damage],[true,-10,10]);
  a.overdrive01=99;assert.equal(spendCrocVise(a),false);
  a.overdrive01=100;assert.ok(spendCrocVise(a));assert.equal(a.overdrive01,0);
  function CrocPointCheck(a:ReturnType<typeof arena>,y:number){subject.y=y;const p:CrocPoint=[subject.x,y,subject.z];return resolveCrocNative(a,{...target,upper:[p],lower:[p]},'snare',.3,feet,-1,actor);}
});
test('Crocodile right jaw at yaw 90 degrees constrains local lateral, never world X or ordinary fire',()=>{
  const a=arena(),d=a.drones[2];d.x=2;d.y=1.75;d.z=3.35;
  trackCrocTraffic(a,.1);
  d.x+=.3;trackCrocTraffic(a,.1);
  const faces=()=>{const p:CrocPoint=[d.x,d.y,d.z];return {upper:[p],lower:[p],mace:[],shoulder:[]};};
  const actor={x:0,z:0,yaw:Math.PI/2},old=a.overdrive01;
  assert.equal(resolveCrocNative(a,faces(),'gauntlet',0,feet,1,actor),null);
  d.z-=.28;trackCrocTraffic(a,.1);
  assert.equal(resolveCrocNative(a,faces(),'gauntlet',0,feet,1,actor),d.id);
  assert.equal(a.overdrive01,old+23);const fixedZ=d.z;const startX=d.x,priorFire=d.fireCooldownSec;
  for(let i=0;i<14;i++)stepCombatArena(a,dt,i*dt,2,0,12,false,false,0,12);
  assert.ok(Math.abs(d.z-fixedZ)<=.095001);
  assert.ok(Math.abs(startX-d.x)>.4&&d.fireCooldownSec<priorFire);
  trackCrocTraffic(a,.1,true);assert.equal(crocNativeGrip(a,0),undefined);
});
type CrocInput={move:CrocMove;time:number;side?:-1|1;lock?:number};
function ordinaryCroc(yaw0:number,form:CrocForm,plan:readonly CrocInput[],end:number,charge?:number){
  const a=arena(),r=createCybertronForge514Rig(true,form==='robot'?1:0,'b_crocodile'),root=new Group(),body=new Group();
  root.add(body);body.add(r.root);
  if(charge!==undefined)a.overdrive01=charge;
  let yaw=yaw0,x=0,z=0,y=0,bias=[0,0,0,0],plants:CrocPlants|null=null,lastInput=0,nextProbe=0;
  type Cast={move:CrocMove;side:-1|1;x:number;z:number;yaw:number;clock:number;beat:number;first?:number;seen?:number;lock?:number;track:number;aim:number;inherit?:ReturnType<typeof sampleCroc>['pose'];pose?:ReturnType<typeof sampleCroc>['pose']};
  let c:Cast|null=null;
  const hits:Array<{move:CrocMove;id:number|null;supports:number}>=[],camera:Array<{
    time:number;weight:number;delta:Vector3;shot:Vector3;hitTime?:number;phase:number;
  }>=[];
  let focus:{id:number;phase:number;time:number;point:CrocPoint;radius:number}|undefined;
  const inputs:Array<{move:CrocMove;accepted:boolean;branched:boolean}>=[];
  let minimum=Infinity;
  let positionAt240={x:0,z:0};
  for(let n=-25;n<=Math.floor(end/dt);n++){
    const time=Math.max(0,n*dt),grip=crocNativeGrip(a,time),held=!!grip,req=plan[lastInput];
    if(req&&n===Math.round(req.time/dt)){
      lastInput++;
      const branch:boolean=!!c&&crocBranch(c.move,req.move,held,c.seen!==undefined);
      const allowed=(!c||branch)&&!crocGate(req.move,form,true,false,true,held)&&(req.move!=='vise'||spendCrocVise(a));
      inputs.push({move:req.move,accepted:allowed,branched:branch});
      if(allowed){
        if(held&&req.move!=='press')releaseCrocGrip(a,req.move==='sidle');
        const inherit:Cast["pose"]=branch?(c as Cast|null)?.pose:undefined;
        const locked=a.drones.find(d=>d.alive&&d.id===req.lock);
        const d=locked?Math.atan2(locked.x-x,locked.z-z)-yaw:0;
        const track=clamp(Math.atan2(Math.sin(d),Math.cos(d)),-.73,.73);
        const aim=locked?crocLockedPitch(y,locked.y,Math.hypot(locked.x-x,locked.z-z)):0;
        c={move:req.move,side:req.side??-1,x,z,yaw,clock:0,beat:0,inherit,lock:locked?.id,track,aim};
      }
    }
    const tick=c?advanceCroc(c.clock,dt,c.move,c.beat):null;
    const bodyAt=(v:Cast,u:number)=>{
      const f=sampleCroc(v.move,u,form,v.side,0,false,held,v.first!==undefined);
      const bounded=clamp(u/.48,0,1),track=bounded*bounded*(3-2*bounded);
      f.pose.aim+=v.aim*track;
      const p=crocPath(v.yaw+v.track*track*.57,f.x,f.z);
      return {f,x:clamp(v.x+p.x,-5.2,5.2),z:clamp(v.z+p.z,-9,14),yaw:v.yaw+f.yaw+v.track*track};
    };
    const model=c&&tick?bodyAt(c,tick.u):null;
    const pose=model?.f.pose??(held?sampleCroc('snare',.72,form,-1,0,false,true).pose:crocRest(form,-1));
    if(c&&tick&&model){
      c.clock=tick.clock;c.pose=pose;
      x=model.x;z=model.z;yaw=model.yaw;
      if(c.inherit&&tick.u<.25){
        const s=clamp(tick.u/.25,0,1),w=s*s*(3-2*s),prior=c.inherit;
        for(const k of ['neck','thrust','jaw','turn','body','tail','push','left','right','rightYaw','aim'] as const)pose[k]=prior[k]*(1-w)+pose[k]*w;
      }
      if(tick.beat)pose.probe=c.move==='mace'||c.move==='vise'&&c.beat===0?'mace':'jaw';
      if(c.seen===undefined&&crocWindow(c.move,tick.u)){
        const shots=triShieldSegments(a.bolts,dt);if(shots.length){pose.probe='shoulder';pose.shots=shots;}
      }
    }
    if(held&&(!c||c.move==='snare')&&!tick?.beat&&time>=nextProbe){
      nextProbe=time+.15;pose.probe='jaw';
    }
    if(pose.probe==='jaw'||pose.probe==='mace'){
      pose.targets=a.drones.filter(d=>d.alive&&(c?.move!=='press'||grip?.d.id===d.id)).map(d=>({point:[d.x,d.y,d.z],radius:d.radius+.55}));
    }
    const p=plantCroc(pose,plants,{x,z,yaw},(_,t)=>c?bodyAt(c,t):undefined);
    plants=p.state;pose.bias=bias;
    root.position.set(x,0,z);root.rotation.y=yaw;body.position.y=y;body.rotation.set(model?.f.pitch??0,0,model?.f.roll??0);
    r.update(form==='robot'?1:0,{...dyn,elapsedSec:time,signatureArticulation:pose});
    const ground=r.getCrocGround(),solved=solveCrocGround(pose,ground,p.loaded,bias);
    if(solved){
      y+=solved.dy;body.position.y=y;bias=solved.next;
      minimum=Math.min(minimum,ground.floor+solved.dy);
      if(pose.probe){
        const f=r.getCrocFaces();
        if(c&&tick?.beat&&(c.move==='snare'||c.move==='press'||c.move==='gauntlet'||c.move==='mace'||c.move==='vise')){
          const id=resolveCrocNative(a,f,c.move,time,solved,c.side,{x,z,yaw},c.beat,c.first,c.lock);
          hits.push({id,move:c.move,supports:solved.count});
          if(c.move==='press'&&id!==null){
            const d=a.drones.find(row=>row.id===id)!;
            focus={id,phase:tick.u,time,point:[d.x,d.y,d.z],radius:d.radius};
          }
          if(c.move==='vise'&&c.beat===0&&id!==null)c.first=id;c.beat++;
        }else if(c?.move==='shoulder'&&pose.probe==='shoulder'){
          const h=catchCrocShoulder(a,f.shoulder,dt,solved.count);
          if(h!==null)c.seen=h;
        }else if(!c||c.move==='snare')recheckCrocGrip(a,f,time);
      }
    }
    if(c?.move==='press'&&tick){
      const args={yaw,aspect:9/16,phase:tick.u,hitPhase:focus?.phase,side:c.side};
      const d=a.drones.find(row=>row.alive&&row.id===focus?.id);
      const p=r.getCrocProjection(crocCameraDirections(args));
      const shot=sampleCrocCamera({...args,points:p,impact:d?[d.x,d.y,d.z]:focus?.point,impactRadius:focus?.radius})!;
      const neutral={...args,hitPhase:undefined},np=r.getCrocProjection(crocCameraDirections(neutral));
      const base=sampleCrocCamera({...neutral,points:np})!;
      camera.push({time,phase:tick.u,weight:shot.weight,hitTime:focus?.time,
        shot:new Vector3(...shot.position),delta:new Vector3(...shot.position).sub(new Vector3(...base.position))});
    }
    if(n===144)positionAt240={x,z};
    if(tick?.done)c=null;
    if(n>=0){stepCombatArena(a,dt,time,x,y,z,false,false,yaw,z);trackCrocTraffic(a,dt);}
  }
  r.dispose();return {a,hits,inputs,x,y,z,minimum,camera,positionAt240};
}
test('Crocodile ordinary real jaws seize an inside-lane target; wrong heading cannot manufacture a grip',()=>{
  const aligned=ordinaryCroc(-.27,'vehicle',[{move:'snare',time:0}],1.1);
  const outside=ordinaryCroc(.65,'vehicle',[{move:'snare',time:0}],1.1);
  assert.deepEqual(aligned.hits,[{move:'snare',id:3,supports:4}]);
  assert.equal(outside.hits[0].id,null);
  assert.ok(aligned.minimum>.02&&outside.minimum>.02);
});
test('Crocodile real low hold offers grounded drag or a genuine movement abort in the same stock wave',()=>{
  const hold={move:'snare',time:0} as const;
  const press=ordinaryCroc(-.27,'vehicle',[hold,{move:'press',time:1.10}],2.59);
  const abort=ordinaryCroc(-.27,'vehicle',[hold,{move:'sidle',time:1.10},{move:'press',time:2.58}],2.68);
  assert.equal(press.inputs[1].branched,true);
  assert.deepEqual(press.hits.map(h=>h.id),[3,3]);
  assert.equal(press.hits[1].supports,4);
  assert.ok(press.a.drones[2].hp<115&&press.minimum>.02);
  assert.equal(abort.inputs[1].branched,true);assert.equal(abort.inputs[2].accepted,false);
  assert.deepEqual(abort.hits.map(h=>h.id),[3]);assert.equal(abort.a.drones[2].hp,115);
  assert.ok(Math.abs(abort.x-press.positionAt240.x)>.55&&Math.abs(abort.z-press.positionAt240.z)>.25);
  const confirmation=press.camera.find(c=>c.hitTime!==undefined)!;
  assert.ok(confirmation&&confirmation.weight===0&&confirmation.delta.length()<1e-9);
  assert.ok(press.camera.filter(c=>c.time<confirmation.time).every(c=>c.weight===0));
  const entrance=press.camera.filter(c=>c.time>=confirmation.time&&c.time<=confirmation.time+.101);
  assert.equal(entrance.length,7);
  assert.ok(entrance.at(-1)!.weight>.25&&entrance.at(-1)!.weight<.65);
  assert.ok(entrance.slice(1).every((b,i)=>b.weight>=entrance[i].weight&&b.delta.distanceTo(entrance[i].delta)<1.4));
  assert.ok(abort.camera.every(c=>c.weight===0));
});
test('Crocodile real left mace stops the outside retreat of one stock drone and misses the next bearing',()=>{
  const lane=ordinaryCroc(.35,'robot',[{move:'mace',time:0}],.95),wrong=ordinaryCroc(.45,'robot',[{move:'mace',time:0}],.95);
  assert.deepEqual(lane.hits,[{move:'mace',id:1,supports:2}]);
  assert.equal(wrong.hits[0].id,null);assert.equal(lane.a.drones[0].hp,135);
  assert.equal(lane.a.drones[0].shield,25);assert.ok(lane.a.drones[0].orbitRadius>wrong.a.drones[0].orbitRadius);
});
test('Crocodile low robot jaw can wedge a natural moving drone without damage or stopping its fire',()=>{
  const c=ordinaryCroc(-.45,'robot',[{move:'gauntlet',time:0,lock:3}],1.35);
  assert.deepEqual(c.hits,[{move:'gauntlet',id:3,supports:2}]);assert.equal(c.a.overdrive01,48);
  assert.equal(c.a.drones[2].hp,115);assert.equal(c.a.drones[2].shield,0);
});
test('Crocodile O pays gauge and uses physically distinct targets on its two sides without a phantom follow-through',()=>{
  const left=ordinaryCroc(.20,'robot',[{move:'vise',time:0,side:-1}],1.85,100);
  const other=ordinaryCroc(.20,'robot',[{move:'vise',time:0,side:1}],1.85,100);
  assert.equal(left.inputs[0].accepted,true);
  assert.deepEqual(left.hits.map(e=>e.id),[1,3]);
  assert.deepEqual(left.hits.map(e=>e.supports),[2,2]);
  assert.deepEqual(other.hits.map(e=>e.id),[1,null]);
  assert.ok(left.a.drones[2].hp<115&&other.a.drones[2].hp===115);
});
test('Crocodile real-mesh 9:16 keeps the low long body in portrait, and manual/reduced returns neutral',()=>{
  const root=new Group(),rig=createCybertronForge514Rig(true,0,'b_crocodile');root.add(rig.root);
  const f=sampleCroc('press',.61,'vehicle',-1);
  for(let i=0;i<20;i++)rig.update(0,{...dyn,elapsedSec:1,signatureArticulation:f.pose});
  const args={yaw:0,aspect:9/16,phase:.745,hitPhase:.61,side:-1 as const},points=rig.getCrocProjection(crocCameraDirections(args));
  const shot=sampleCrocCamera({...args,points,impact:[-1,1.85,4]});assert.ok(shot&&shot.weight>.95);
  const c=new PerspectiveCamera(shot.fov,args.aspect,.1,160);c.position.fromArray(shot.position);c.lookAt(...shot.target);c.updateMatrixWorld(true);
  for(const p of points){const v=new Vector3(...p).project(c);assert.ok(Math.abs(v.x)<.95&&Math.abs(v.y)<.95);}
  assert.equal(sampleCrocCamera({...args,points,manual:true}),null);
  for(const q of [{...args,hitPhase:undefined},{...args,phase:.61},{...args,aspect:16/9}]){
    const actual=rig.getCrocProjection(crocCameraDirections(q));
    assert.equal(sampleCrocCamera({...q,points:actual,impact:[-1,1.85,4]})?.weight,0);
  }
  const plain={yaw:0,aspect:9/16},rest=rig.getCrocProjection(crocCameraDirections(plain));
  assert.deepEqual(sampleCrocCamera({...plain,points:rest}),sampleCrocCamera({...args,points:rest,phase:1}));
  assert.deepEqual(sampleCrocCamera({...plain,points:rest}),sampleCrocCamera({...args,points:rest,reduced:true}));
  rig.dispose();
});

test('Crocodile fold carries hardware and grounded pose through both directions without contact or face substitutions',()=>{
  const matrix=new Matrix4(),v=new Vector3();
  for(const from of [0,1] as const){
    const a=createSmoothTransformProgressState(from),parent=new Group(),rig=createCybertronForge514Rig(true,from,'b_crocodile');
    parent.add(rig.root);
    const departing=sampleCroc(from?'mace':'press',.54,from?'robot':'vehicle',-1,0,false,true).pose;
    const identity=new Map<number,{name:string;geometry:object;scale:number[]}>();
    let lifty=0;
    try{
      startSmoothAutoTransform(a,1-from);
      for(let i=0;i<48;i++){
        const elapsed=i/15;
        const p=i===0?from:stepSmoothTransformProgress(a,1/15,2.8).progress;
        const pose=crocFoldStance(p,-1,departing);
        assert.equal(pose?.probe,undefined);
        rig.update(p,{...dyn,elapsedSec:elapsed,dpDtAbs:a.velocityAbs,signatureArticulation:pose});
        const floor=rig.getCrocGround().floor,dy=crocFoldClearance(floor,1/15);
        assert.ok(Number.isFinite(floor));
        assert.ok(floor+dy>=.023999);
        parent.position.y=lifty+=dy;
        if(i%4!==0&&i!==47)continue;
        let drawn=0;
        rig.root.traverseVisible(o=>{if('isInstancedMesh' in o)drawn+=Number((o as unknown as {count:number}).count);
          else if('isMesh' in o)drawn++;});
        assert.equal(drawn,2480);
        for(let part=0;part<2480;part++){
          const row=rig.readInspectionPart(part,matrix)!;
          const scale=v.setFromMatrixScale(matrix).toArray();
          assert.ok(matrix.elements.every(Number.isFinite)&&matrix.determinant()>0);
          const prior=identity.get(part);
          if(!prior)identity.set(part,{name:row.name,geometry:row.geometry,scale});
          else{
            assert.equal(row.name,prior.name);assert.equal(row.geometry,prior.geometry);
            assert.ok(scale.every((x,k)=>x>=.22&&Math.abs(x-prior.scale[k])<2e-6),row.name);
          }
        }
      }
      assert.equal(identity.size,2480);
    }finally{rig.dispose();}
  }
});
