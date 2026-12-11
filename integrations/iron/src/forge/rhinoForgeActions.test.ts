import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {advanceRhinoMove,brakeRhinoDrive,INITIAL_RHINO_PADS,initialRhinoDrive,RHINO_MOVE_DURATION,RHINO_SHOWCASE,
  rhinoGate,rhinoLoadSupport,planRhinoShuntTurn,rhinoShuntHeading,rhinoHeading,rhinoWorldTravel,sampleRhinoMove,sampleRhinoMarch,solveRhinoGround,rhinoPadIntent,stepRhinoDrive,
  setRhinoPointerHold,readRhinoPointers,rhinoBarrelAim,rhinoHeatAction,rhinoHot,
  type RhinoPose,type RhinoForm,type RhinoMove,type RhinoPads,type RhinoPointerHolds} from './rhinoForgeActions';
import {sampleRhinoGroundCamera} from '../engine/rhinoGroundCamera';
import {createCombatArenaState,resetCombatArena,stepCombatArena,resolveRhinoContact,resolveRhinoRotorPacket,resolveRhinoPlateLoad,spendRhinoSiegeCharge,type RhinoPoint} from '../engine/cybertronCombatEngine';

const dt=1/60,dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};

test('Rhino march creates genuine signed speed, T refuses stand/reverse/wrong form, B actually brakes and touch tracks distinct pointers',()=>{
  let s=initialRhinoDrive(),t=0,before=t;
  assert.notEqual(rhinoGate('drive','vehicle',false,s.speed),null);
  for(let i=0;i<24;i++){const n=stepRhinoDrive(s,true,1,0,dt,'vehicle');s=n;t+=n.travel;}
  assert.equal(rhinoGate('drive','vehicle',false,s.speed),null);assert.ok(t>1.25&&s.speed>7);
  assert.notEqual(rhinoGate('drive','robot',false,s.speed),null);
  const braked=brakeRhinoDrive(s);
  let b=braked;
  for(let i=0;i<24;i++)b=stepRhinoDrive(b,true,1,0,dt,'vehicle');
  assert.ok(Math.abs(b.speed)<.2&&b.brake>0);
  for(let i=0;i<60;i++){const n=stepRhinoDrive(s,true,-1,0,dt,'vehicle');s=n;before+=n.travel;}
  assert.ok(before<0&&s.speed<0);assert.notEqual(rhinoGate('drive','vehicle',false,s.speed),null);
  assert.equal(rhinoGate('vulcan','vehicle',false,0),'此机械组仅在人形展开');
  let yaw=0;for(let i=0;i<58;i++)yaw=rhinoHeading(yaw,-1,dt);assert.ok(yaw< -1.16);
  const d=rhinoWorldTravel(Math.PI/2,2,4);assert.ok(Math.abs(d.x-4)<1e-8&&Math.abs(d.z+2)<1e-8);
  const hold:RhinoPointerHolds={};
  setRhinoPointerHold(hold,'forward',1,true);setRhinoPointerHold(hold,'forward',2,true);
  setRhinoPointerHold(hold,'left',8,true);setRhinoPointerHold(hold,'forward',1,false);
  assert.deepEqual(readRhinoPointers(hold),{forward:true,back:false,left:true,right:false});
  setRhinoPointerHold(hold,'forward',2,false);setRhinoPointerHold(hold,'left',8,false);
  assert.deepEqual(readRhinoPointers(hold),{forward:false,back:false,left:false,right:false});
});

test('Rhino phase gates draw named beats exactly once even in a coarse frame',()=>{
  for(const [move,expected] of [['drive',[.39,.55,.68]],['vulcan',[.34,.48,.61,.75]],['siege',[.68]]] as const){
    let clock=0,mask=0;const seen=[];
    while(clock<RHINO_MOVE_DURATION[move]){
      const t=advanceRhinoMove(clock,.4,move,mask);
      clock=t.clock;mask|=t.bit;if(t.beat!==null)seen.push(t.u);
    }
    assert.deepEqual(seen,expected);
  }
});

const makeRig=(form:RhinoForm)=>{
  const p=form==='vehicle'?0:1,rig=createCybertronForge514Rig(true,p,'b_rhino'),root=new Group(),pivot=new Group();
  root.add(pivot);pivot.add(rig.root);let pads:RhinoPads=INITIAL_RHINO_PADS;
  const frame=(pose:RhinoPose,x:number,z:number,base:number,yaw:number,pitch:number,roll:number,elapsed:number)=>{
    root.position.set(x,0,z);root.rotation.y=yaw;pivot.position.y=base;pivot.rotation.set(pitch,0,roll);
    pose.pads=pads;rig.update(p,{...dyn,elapsedSec:elapsed,signatureArticulation:pose});
    const raw=rig.getRhinoGroundPads(),fix=solveRhinoGround(pose,raw,pads)!;
    assert.ok(fix,pose.move+'/foot data');
    pads=fix.pads;pivot.position.y+=fix.dy;
    return {y:pivot.position.y,feet:raw.map(y=>y+fix.dy),anchors:new Map(rig.getRhinoForgeAnchors().map(a=>[a.key,a.point]))};
  };
  const warm=()=>{
    const base=sampleRhinoMarch(initialRhinoDrive(),form).articulation;
    for(let i=0;i<24;i++)frame(base,0,0,0,0,0,0,i*dt);
  };
  return {rig,warm,frame};
};

test('Rhino active refined rig measures its own supported hoof vertices in both forms',()=>{
  for(const form of ['vehicle','robot'] as const){
    const {rig,frame,warm}=makeRig(form);warm();
    for(const move of ['rear','rack','shoulder','hook','drive','outrigger','siege'] as const){
      let support=0,rack=0;
      for(let i=0;i<=Math.ceil(RHINO_MOVE_DURATION[move]/dt);i++){
        const u=Math.min(1,i*dt/RHINO_MOVE_DURATION[move]),p=sampleRhinoMove(move,u,form,-1);
        const result=frame(p.articulation,p.lateral,p.travel,p.height,p.yaw,p.pitch,p.roll,i*dt);
        const feet=result.feet.slice(form==='robot'?2:0);
        assert.ok(feet.every(y=>y>=.011),form+'/'+move+'/below floor '+JSON.stringify(feet));
        const intent=rhinoPadIntent(p.articulation).slice(form==='robot'?2:0);
        if(move==='rear'&&form==='vehicle'&&u>.31&&u<.48){
          assert.ok(feet[0]>.24&&feet[1]>.24,'real fore-pair should lift');
          assert.ok(feet[2]<.085||feet[3]<.085,'rear support remains');
        }
        if(move==='outrigger'&&u>.31&&u<.70&&rhinoLoadSupport(form,-1,result.feet))support++;
        if(move==='rack'&&u>.27&&u<.60)rack=Math.max(rack,...feet.map((y,k)=>y-intent[k]));
      }
      if(move==='rack')assert.ok(rack<.062,form+' rack float='+rack);
      if(move==='outrigger')assert.ok(support>15,form+' usable balanced window '+support);
    }
    rig.dispose();
  }
});

test('Rhino grounded side dolly fits transformed production rig bounds in 9:16, and manual/reduced modes do not jump',()=>{
  const {rig,frame,warm}=makeRig('vehicle');warm();
  for(const t of [.12,.26,.39,.55,.68,.91,1]){
    const m=sampleRhinoMove('drive',t,'vehicle',-1);
    const r=frame(m.articulation,0,m.travel,m.height,-.24,m.pitch,m.roll,t);
    const anchors=[...r.anchors.values()],live=rig.getLiveTelemetry();
    for(const x of [live.bboxMin.x-.33,live.bboxMax.x+.33])
      for(const y of [live.bboxMin.y-.24,live.bboxMax.y+.24])
        for(const z of [live.bboxMin.z-.39,live.bboxMax.z+.39])anchors.push(rig.root.localToWorld(new Vector3(x,y,z)).toArray());
    const center=rig.root.localToWorld(new Vector3(live.comX,live.comY,live.comZ)).toArray(),aspect=9/16;
    const config={center,points:anchors,yaw:-.24,aspect,phase:t};
    assert.equal(sampleRhinoGroundCamera({...config,manual:true}),null);
    assert.equal(sampleRhinoGroundCamera({...config,reduced:true})?.weight,0);
    const shot=sampleRhinoGroundCamera(config)!;
    const cam=new PerspectiveCamera(shot.fov,aspect,.05,100);
    cam.position.fromArray(shot.position);cam.lookAt(new Vector3(...shot.target));cam.updateMatrixWorld();
    assert.ok(anchors.every(a=>{const v=new Vector3(...a).project(cam);return Math.abs(v.x)<=.81&&Math.abs(v.y)<=.69;}));
  }
  rig.dispose();
});

function readNamed(map:Map<string,RhinoPoint>,base:string,ids:readonly number[]){
  return ids.map(n=>map.get(base+n)!);
}
const hornPaths=(a:Map<string,RhinoPoint>)=>[readNamed(a,'RhinoSpiralDrillHorn_',[128,224,228]),readNamed(a,'RhinoSpiralDrillHorn_',[128,225,229])];
const mech=(m:RhinoMove)=>m==='siege'?'robot':'vehicle' as RhinoForm;
function physicalHorn(move:'hook'|'drive'|'siege',yaw:number){
  const form=mech(move),{rig,frame,warm}=makeRig(form);
  const s=createCombatArenaState();resetCombatArena(s,0,0,false);
  let z=0,elapsed=0,clock=0,mask=0,x=0;
  warm();
  let speed=initialRhinoDrive();
  for(let i=0;i<18;i++){
    if(move==='drive'){
      const n=stepRhinoDrive(speed,true,1,0,dt,form),w=rhinoWorldTravel(yaw,0,n.travel);
      speed=n;x+=w.x;z+=w.z;
    }
    stepCombatArena(s,dt,elapsed,x,0,z,false,false,yaw,z);elapsed+=dt;
  }
  assert.equal(rhinoGate(move,form,false,speed.speed),null);
  const seen=new Set<number>();
  for(let i=0;i<Math.ceil(RHINO_MOVE_DURATION[move]/dt)+10&&clock<RHINO_MOVE_DURATION[move];i++){
    const tick=advanceRhinoMove(clock,dt,move,mask);clock=tick.clock;mask|=tick.bit;
    const f=sampleRhinoMove(move,tick.u,form,-1);
    const w=rhinoWorldTravel(yaw,f.lateral,f.travel);
    const result=frame(f.articulation,x+w.x,z+w.z,f.height,yaw+f.yaw,f.pitch,f.roll,elapsed);
    if(tick.beat!==null){
      const feet=result.feet.slice(form==='robot'?2:0);
      if(move==='siege')assert.ok(feet.every(q=>q>=.006&&q<=.085),'chest drill must use real boot-supported beat');
      const paths=hornPaths(result.anchors);
      assert.deepEqual(resolveRhinoContact(s,paths.map(p=>p.map(a=>[a[0],a[1]+20,a[2]])),move,yaw,-1,seen),[]);
      const hit=resolveRhinoContact(s,paths,move,yaw,-1,seen);
      if(hit.length&&move!=='drive')assert.deepEqual(resolveRhinoContact(s,paths,move,yaw,-1,seen),[]);
    }
    stepCombatArena(s,dt,elapsed,x+w.x,result.y,z+w.z,false,false,yaw,z+w.z);elapsed+=dt;
  }
  rig.dispose();
  return {s,seen};
}

test('Rhino R and true L→T contact distinct ordinary unmodified drones; pitch-only predictions miss',()=>{
  const r=physicalHorn('hook',-.25),t=physicalHorn('drive',0);
  assert.ok(r.seen.has(3)&&r.seen.size===1);
  const lifted=r.s.drones.find(d=>d.id===3)!;
  assert.equal(lifted.hp,115);assert.ok(lifted.parts.left_wing.integrity===17||lifted.parts.right_wing.integrity===17);
  assert.ok(t.seen.has(3)&&t.seen.size<=2);
  assert.equal(t.s.drones.find(d=>d.id===3)?.hp,32);
});

test('Rhino robot O truly presses the chest drill against stock with both boots near deck',()=>{
  const energy=createCombatArenaState();energy.overdrive01=100;
  assert.equal(spendRhinoSiegeCharge(energy),false);
  resetCombatArena(energy,0,0,false);energy.overdrive01=99;
  assert.equal(spendRhinoSiegeCharge(energy),false);assert.equal(energy.overdrive01,99);
  energy.overdrive01=100;assert.equal(spendRhinoSiegeCharge(energy),true);assert.equal(energy.overdrive01,0);
  assert.deepEqual(RHINO_SHOWCASE,['rear','rack','shoulder']);
  const r=physicalHorn('siege',-.94);
  assert.ok(r.seen.has(2)||r.seen.has(3),'reachable robot facing should supply a physical drill contact');
});

test('Rhino F uses four independently propagated packets from alternating same-barrel pairs; Q restores mechanical heat',()=>{
  const {rig,warm,frame}=makeRig('robot');warm();
  let clock=0,elapsed=0,mask=0,heat=0;
  const arena=createCombatArenaState();resetCombatArena(arena,0,0,false);
  const live=arena.drones.find(d=>d.id===1)!;
  const shots:Array<{pos:Vector3;dir:Vector3;life:number;side:-1|1}>=[];
  const launched:number[]=[],hits:number[]=[];
  while(clock<RHINO_MOVE_DURATION.vulcan+.52){
    const tick=advanceRhinoMove(clock,dt,'vulcan',mask);clock=tick.clock;mask|=tick.bit;
    const f=sampleRhinoMove('vulcan',tick.u,'robot',-1);
    f.articulation.aimL=rhinoBarrelAim({x:0,z:0,yaw:0},-1,0,0,live);
    f.articulation.aimR=rhinoBarrelAim({x:0,z:0,yaw:0},1,0,0,live);
    const r=frame(f.articulation,0,0,f.height,0,f.pitch,f.roll,elapsed);
    if(tick.beat!==null){
      const k=tick.beat%2,[a,b]=readNamed(r.anchors,'RhinoVulcanBarrel_',[72+k,276+k]);
      const dir=new Vector3(...b).sub(new Vector3(...a)).normalize();
      shots.push({pos:new Vector3(...b).addScaledVector(dir,.10),dir,life:.45,side:k===0?-1:1});
      launched.push(k);heat=rhinoHeatAction(heat,'packet');
    }
    for(const s of shots){
      if(s.life<=0)continue;
      const a=s.pos.toArray();s.pos.addScaledVector(s.dir,28.5*dt);s.life-=dt;
      const i=resolveRhinoRotorPacket(arena,a,s.pos.toArray(),s.side);
      if(i!==null){hits.push(i);s.life=0;}
    }
    heat=rhinoHeatAction(heat,'tick',dt);
    stepCombatArena(arena,dt,elapsed,0,r.y,0,false,false,0,0);elapsed+=dt;
  }
  assert.deepEqual(launched,[0,1,0,1]);assert.deepEqual(hits,[1,1,1,1]);
  assert.equal(live.hp,100);assert.equal(live.shield,0);
  assert.ok(rhinoHot(heat));assert.equal(rhinoHot(rhinoHeatAction(heat,'vent')),false);
  rig.dispose();
});

test('Rhino U only rewards load crossing the actual braced pauldron; no hidden guard or canceled shot, X clamps x/z without push',()=>{
  const {rig,frame,warm}=makeRig('robot');warm();
  const state=createCombatArenaState();resetCombatArena(state,0,0,false);
  const anchors=sampleRhinoMove('outrigger',.50,'robot',-1);
  let r=frame(anchors.articulation,0,0,anchors.height,0,anchors.pitch,anchors.roll,.8);
  const path=readNamed(r.anchors,'RhinoBlastPauldron_',[64,192,368]);
  const collision=path[1],i=700;
  const bolt={id:i,x:collision[0],y:collision[1],z:collision[2],vx:0,vy:0,vz:-4,lifeSec:.8,maxLifeSec:1,damage:10,active:true};
  state.bolts.push(bolt);
  const ids=new Set<number>(),energy=state.overdrive01,shield=state.playerShield;
  assert.equal(resolveRhinoPlateLoad(state,path.map(p=>[p[0]+6,p[1],p[2]]),ids),null);
  assert.equal(resolveRhinoPlateLoad(state,path,ids),i);assert.equal(state.overdrive01,energy+12);
  assert.equal(resolveRhinoPlateLoad(state,path,ids),null);
  assert.equal(state.playerShield,shield);assert.equal(state.guardTimerSec,0);assert.ok(bolt.active);
  assert.equal(rhinoLoadSupport('vehicle',-1,[.021,.031,.026,.13]),true);
  assert.equal(rhinoLoadSupport('vehicle',1,[.021,.031,.026,.13]),false);
  assert.equal(rhinoLoadSupport('robot',-1,[Infinity,Infinity,.011,.056]),true);
  assert.equal(rhinoLoadSupport('robot',1,[Infinity,Infinity,.011,.19]),false);
  const x=sampleRhinoMove('shunt',.57,'robot',-1);
  r=frame(x.articulation,x.lateral,0,x.height,0,x.pitch,x.roll,1);
  const shoulder=readNamed(r.anchors,'RhinoBlastPauldron_',[64,192,368]),point=shoulder[1];
  const target=state.drones[2],before=[target.hp,target.shield]; // Explicit on-shell fixture for local X.
  Object.assign(target,{x:point[0],y:point[1],z:point[2]});
  assert.deepEqual(resolveRhinoContact(state,[shoulder],'shunt',0,-1,new Set()),[target.id]);
  const original=[target.x,target.z];
  for(let k=0;k<20;k++)stepCombatArena(state,dt,1+k*dt,0,0,0,false,false,0,0);
  assert.deepEqual([target.x,target.z],original);
  assert.deepEqual([target.hp,target.shield],before);
  for(let k=0;k<42;k++)stepCombatArena(state,dt,1.4+k*dt,0,0,0,false,false,0,0);
  assert.notDeepEqual([target.x,target.z],original);
  rig.dispose();
});


test('Rhino X has a finite honest near-stock route using the planned visible shoulder turn',()=>{
  for(const form of ['vehicle','robot'] as const){
    const {rig,frame,warm}=makeRig(form);warm();
    let hit:number|undefined;
    for(const start of [.20,.62,1.0,1.6,2.2,3.0]){
      const s=createCombatArenaState();resetCombatArena(s,0,0,false);
      let elapsed=0,clock=0,mask=0;
      while(elapsed<start){stepCombatArena(s,dt,elapsed,0,0,0,false,false,0,0);elapsed+=dt;}
      const side=-1;
      const committed=planRhinoShuntTurn({x:0,z:0,yaw:0,form},side,s.drones);
      assert.ok(Math.abs(committed)<1.55);
      while(clock<RHINO_MOVE_DURATION.shunt){
        const tick=advanceRhinoMove(clock,dt,'shunt',mask);clock=tick.clock;mask|=tick.bit;
        const f=sampleRhinoMove('shunt',tick.u,form,side);
        const heading=rhinoShuntHeading(0,committed,tick.u),pos=rhinoWorldTravel(committed,f.lateral,f.travel);
        const w=frame(f.articulation,pos.x,pos.z,f.height,heading+f.yaw,f.pitch,f.roll,elapsed);
        if(tick.beat!==null){
          const visible=readNamed(w.anchors,'RhinoBlastPauldron_',[64,192,368]);
          hit=resolveRhinoContact(s,[visible],'shunt',heading,side,new Set())[0];
          if(hit!==undefined)break;
        }
        stepCombatArena(s,dt,elapsed,pos.x,w.y,pos.z,false,false,heading,pos.z);elapsed+=dt;
      }
      if(hit!==undefined)break;
    }
    rig.dispose();assert.ok(hit!==undefined,form+' can contact untouched ordinary stock from rest');
  }
});
