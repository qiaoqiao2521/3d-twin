import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,InstancedMesh,Matrix4,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {sampleBatFrame,sampleBatBrake,sampleBatDrift,initialBatDrift,stepBatDrift,holdBatGlide,advanceBatMove,gateBatMove,
  batHeading,batPaths,batWorldTravel,planBatCast,BAT_HOVER,BAT_DURATION,BAT_SHOWCASE,type BatForm,type BatMove,type BatPoint,type BatPose} from './batForgeActions';
import {createCombatArenaState,resetCombatArena,stepCombatArena,resolveBatContact,sampleBatEarApproach,spendBatCurtain,
  blockBatWindup,type BatContact} from '../engine/cybertronCombatEngine';
import {sampleBatMembraneCamera,batMembraneSupport} from '../engine/batMembraneCamera';
const DT=1/60;
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:DT};
function rigFixture(form:BatForm){
  const p=form==='robot'?1:0,parent=new Group(),pivot=new Group(),rig=createCybertronForge514Rig(true,p,'b_bat');
  parent.add(pivot);pivot.add(rig.root);
  const tick=(articulation:BatPose,x:number,y:number,z:number,yaw:number,pitch:number,roll:number,sec:number)=>{
    parent.position.set(x,0,z);parent.rotation.y=yaw;
    pivot.position.y=y;pivot.rotation.set(pitch,0,roll);
    rig.update(p,{...dyn,elapsedSec:sec,signatureArticulation:articulation});
    const raw=rig.getBatFloor(),extra=Math.max(0,.58-raw);
    assert.ok(Number.isFinite(raw));pivot.position.y+=extra;
    return {y:pivot.position.y,floor:raw+extra,anchors:rig.getBatForgeAnchors()};
  };
  const warm=()=>{
    const id=sampleBatDrift(initialBatDrift(),form,-1,0,false);
    for(let i=0;i<26;i++)tick(id.articulation,0,BAT_HOVER[form],0,0,id.pitch,id.roll,i*DT);
  };
  return {rig,tick,warm};
}
test('Bat forms, C sequencing and 100% O never silently fall back to common actions',()=>{
  assert.deepEqual(BAT_SHOWCASE,['rise','slip','hang']);
  for(const move of ['hook','membrane'] as const){assert.ok(gateBatMove(move,'robot',false));assert.equal(gateBatMove(move,'vehicle',false),null);}
  for(const move of ['rapier','orb','cocoon'] as const){assert.ok(gateBatMove(move,'vehicle',false));assert.equal(gateBatMove(move,'robot',false),null);}
  assert.ok(gateBatMove('rise','vehicle',true));assert.ok(gateBatMove('earFold','robot',false));
  const a=createCombatArenaState();assert.equal(spendBatCurtain(a),false);
  resetCombatArena(a,0,0,true);a.overdrive01=99.9;assert.equal(spendBatCurtain(a),false);
  a.overdrive01=100;assert.equal(spendBatCurtain(a),true);assert.equal(a.overdrive01,0);
});
test('Bat L/B use optional signed flight and unpowered drift rather than turbo or teleport',()=>{
  let s=initialBatDrift();
  assert.equal(holdBatGlide(s,true,0),s);
  for(let i=0;i<61;i++)s=stepBatDrift(s,true,1,DT,'vehicle');
  assert.ok(s.speed>6.1);
  assert.equal(holdBatGlide(s,true,.7),s);assert.equal(holdBatGlide(s,false,0),s);
  let released=s;
  for(let i=0;i<21;i++)released=stepBatDrift(released,true,0,DT,'vehicle');
  assert.ok(released.speed<s.speed&&released.speed>2);
  assert.ok(holdBatGlide(released,true,0).glide>0);
  let power=s,glide=holdBatGlide(s,true,0);
  for(let i=0;i<45;i++){power=stepBatDrift(power,true,0,DT,'vehicle');glide=stepBatDrift(glide,true,0,DT,'vehicle');}
  assert.ok(glide.speed<s.speed&&glide.speed>power.speed+3&&glide.height<.96);
  const art=sampleBatDrift(glide,'vehicle',1,0,false).articulation;
  assert.equal(art.flapL,0);assert.equal(art.flapR,0);assert.ok(art.foldL<0);
  glide=stepBatDrift(glide,true,-1,DT,'vehicle');assert.equal(glide.glide,0);
  for(let i=0;i<90;i++)glide=stepBatDrift(glide,true,-1,DT,'vehicle');
  assert.ok(glide.distance<0&&glide.speed<-2.6);
  assert.ok(sampleBatFrame('tuck',.55,'vehicle').deltaHeight>sampleBatFrame('rise',.55,'vehicle').deltaHeight+ .8);
});
test('Bat G keeps signed momentum continuously, opens symmetric airbrake and finishes still at upright hover',()=>{
  for(const form of ['vehicle','robot'] as const)for(const speed of [6.2,-2.4,0]){
    const height=BAT_HOVER[form]-.23,entry={...initialBatDrift(),speed,height,phase:1.4,glideMix:.55};
    const raw=sampleBatDrift(entry,form,-1,.28,false),start=sampleBatBrake(0,form,-1,false,entry,.28);
    assert.deepEqual(start.articulation,raw.articulation);
    assert.equal(start.height,height);assert.equal(start.speed,speed);assert.equal(start.fwd,0);
    assert.equal(start.roll,raw.roll);
    const samples=Array.from({length:101},(_,i)=>sampleBatBrake(i/100,form,-1,false,entry,.28));
    for(let i=1;i<samples.length;i++){
      const prev=samples[i-1],next=samples[i];
      assert.ok(Math.abs(next.speed)<=Math.abs(prev.speed)+1e-12);
      assert.ok(Math.sign(speed)*(next.fwd-prev.fwd)>=-1e-12);
      assert.ok(next.fwd===0||Math.sign(next.fwd)===Math.sign(speed));
    }
    const wide=samples[43],end=samples[100];
    assert.ok(Math.abs(wide.articulation.foldL-wide.articulation.foldR)<1e-12);
    assert.ok(wide.articulation.foldL<(speed===0?-.20:-.37));
    assert.equal(end.speed,0);assert.equal(end.pitch,0);assert.equal(end.roll,0);
    assert.ok(Math.abs(end.height-BAT_HOVER[form])<1e-12);
    assert.ok(Math.abs(end.fwd-.646*speed)<1e-12);
  }
});
test('Bat B cannot snap at press or release and never injects speed',()=>{
  let s={...initialBatDrift(),speed:4.6,height:BAT_HOVER.vehicle,phase:1.4,released:.15};
  const before=sampleBatDrift(s,'vehicle',-1,.12,false);
  s=holdBatGlide(s,true,0);
  assert.deepEqual(sampleBatDrift(s,'vehicle',-1,.12,false),before);
  let previous=before;
  for(let j=0;j<102;j++){
    const old=s;s=stepBatDrift(s,true,0,DT,'vehicle');
    const now=sampleBatDrift(s,'vehicle',-1,.12,false);
    assert.ok(Math.abs(now.articulation.foldL-previous.articulation.foldL)<.055);
    assert.ok(Math.abs(now.articulation.feet-previous.articulation.feet)<.045);
    assert.ok(s.speed<=old.speed);
    if(old.glideMix===1&&s.glideMix===1)assert.equal(old.phase,s.phase);
    previous=now;
  }
  assert.equal(s.glideMix,0);assert.equal(previous.pitch,0);
});
test('Bat physical beats latch once at low FPS, even for misses; local sides are frame-dependent',()=>{
  for(const [move,contact] of [['hook',.65],['membrane',.61],['earFold',.56],['rapier',.62],['orb',.65],['cocoon',.68]] as const){
    let clock=0,once=false;const shots=[];
    for(let i=0;i<20&&clock<BAT_DURATION[move];i++){
      const t=advanceBatMove(clock,.41,move,once);clock=t.clock;once||=t.contact;
      if(t.contact)shots.push(t.u);
    }
    assert.deepEqual(shots,[contact]);
  }
  const p=batWorldTravel(Math.PI/2,1.2,.5);assert.ok(Math.abs(p.x-.5)<1e-9&&Math.abs(p.z+1.2)<1e-9);
  assert.equal(batHeading(.4,.7,0),.4);assert.equal(batHeading(.4,.7,.61),1.1);
  assert.ok(sampleBatFrame('slip',.58,'vehicle',1).sideways>.9);
});
test('Bat locks only a real surviving chosen model contact and independent attacks do not manufacture a target',()=>{
  const a=createCombatArenaState();resetCombatArena(a,0,0,true);
  const d=a.drones[0],t=a.drones[1],p:BatPoint=[d.x,d.y,d.z],miss:BatPoint[]=[[40,40,40],[40,41,40],[40,42,40]];
  const path:BatPoint[][]=[[[d.x-.28,d.y,d.z],p,[d.x+.28,d.y,d.z]]];
  assert.equal(resolveBatContact(a,[miss],'membrane',1),null);
  assert.equal(resolveBatContact(a,path,'orb',1,t.id),null);
  const hp=d.hp,alt=d.baseHeightY;d.parts.crest_visor.degradation01=.97;
  const meter=a.overdrive01,armor=d.parts.crest_visor.integrity;
  for(const shield of [1,25,0,65]){
    d.shield=shield;
    const hits=a.recentEvents.length;
    assert.equal(resolveBatContact(a,path,'orb',1,d.id),d.id);
    assert.equal(d.shield,Math.max(0,shield-49));assert.equal(d.hp,hp);
    assert.equal(d.parts.crest_visor.integrity,armor);assert.equal(a.overdrive01,meter);
    assert.equal(a.recentEvents.length,hits+(shield>0?1:0));
  }
  d.shield=0;
  assert.equal(resolveBatContact(a,path,'hook',-1,d.id),d.id);assert.ok(d.baseHeightY<alt-.59);
  assert.equal(d.hp,hp);
  assert.equal(resolveBatContact(a,path,'membrane',1,d.id),d.id);assert.equal(d.hp,hp-88);
});
test('Bat ears read a real approaching flight path, not a scan debuff or remembered enemy',()=>{
  const a=createCombatArenaState();resetCombatArena(a,0,0,true);
  a.bolts=[{id:7,x:-.68,y:3,z:4,vx:0,vy:0,vz:-16,lifeSec:.2,maxLifeSec:2.2,active:true,damage:10},
    {id:8,x:0,y:3,z:-2,vx:0,vy:0,vz:-16,lifeSec:.2,maxLifeSec:2.2,active:true,damage:10}];
  const eyes:BatPoint[]=[[-.7,3,0],[.7,3,0]],target=a.lockedTargetId;
  assert.equal(sampleBatEarApproach(a,eyes)?.bolt,7);assert.equal(sampleBatEarApproach(a,eyes)?.side,'left');
  assert.equal(a.lockedTargetId,target);assert.ok(a.bolts.every(b=>b.active&&b.damage===10 && b.vz===-16));
  a.bolts[0].active=false;assert.equal(sampleBatEarApproach(a,eyes),null);
});
test('Bat modeled curtains only stop a currently telegraphing line crossing them; live bolted damage not changed',()=>{
  const a=createCombatArenaState();resetCombatArena(a,0,0,true);
  const [d,e,f]=a.drones;d.x=0;d.y=5;d.z=5.5;d.telegraph01=.4;d.fireCooldownSec=.3;
  e.x=4;e.y=5;e.z=4.7;e.telegraph01=.5;e.fireCooldownSec=.2;
  f.x=0;f.y=5;f.z=5.5;f.telegraph01=0;f.fireCooldownSec=2;
  const a1:BatPoint[]=[[-.2,3.08,1.05],[0,3.18,1.12],[.1,3.33,1.22]];
  const a2:BatPoint[]=[[.2,3.15,1.1],[.37,3.16,1.2],[.4,3.20,1.3]];
  a.bolts=[{id:4,x:0,y:3.3,z:1.1,vx:0,vy:0,vz:-15,lifeSec:.1,maxLifeSec:2.2,active:true,damage:10}];
  assert.deepEqual(blockBatWindup(a,[a1,a2],[0,2.83,0]),[d.id]);assert.equal(d.fireCooldownSec,1.38);
  assert.equal(e.fireCooldownSec,.2);assert.equal(f.fireCooldownSec,2);
  assert.ok(a.bolts[0].active&&a.bolts[0].damage===10);
});
test('Bat active scene shows separate talons, membrane, wrist and bounds while both forms stay aloft',()=>{
  for(const form of ['vehicle','robot'] as const){
    const q=rigFixture(form);q.warm();
    for(const move of Object.keys(BAT_NAME_FIXTURE) as BatMove[]){
      if(gateBatMove(move,form,false))continue;
      for(let i=0;i<=20;i++){
        const phase=i/20,s=sampleBatFrame(move,phase,form),t=q.tick(s.articulation,s.sideways,BAT_HOVER[form]+s.deltaHeight,
          s.fwd,0,s.pitch,s.roll,i*DT);
        assert.ok(t.floor>=.58-1e-9);
        if(move==='hook'||move==='membrane'||move==='rapier'||move==='orb'){
          assert.ok(batPaths(t.anchors,move,-1).every(p=>p.length>=3&&p.flat().every(Number.isFinite)));
        }
      }
    }
    q.rig.dispose();
  }
});
const BAT_NAME_FIXTURE={rise:1,hang:1,slip:1,hook:1,membrane:1,rapier:1,orb:1,earFold:1,tuck:1,cocoon:1};

function stockBat(move:BatContact|'earFold'|'cocoon'|'tuck',form:BatForm,pre:number,side:-1|1,lock?:number,yaw0=0,act=true){
  const r=rigFixture(form);r.warm();
  const state=createCombatArenaState();resetCombatArena(state,0,0,true);
  const base=BAT_HOVER[form];let sec=0;
  for(;sec<pre;sec+=DT)stepCombatArena(state,DT,sec,0,base,0,false,true,yaw0,0);
  if(move==='cocoon'){state.overdrive01=100;assert.equal(spendBatCurtain(state),true);}
  const plan=planBatCast({x:0,z:0,yaw:yaw0,form},state.drones,move,side,lock);
  let clock=0,seen=false,hit:number|null=null,read:ReturnType<typeof sampleBatEarApproach>=null,blocked:number[]=[];
  for(let i=0;i<130;i++){
    const step=advanceBatMove(clock,DT,move,seen);clock=step.clock;seen||=step.contact;
    const f=sampleBatFrame(move,act?step.u:0,form,side),d=batWorldTravel(yaw0+plan.travelTrack,f.sideways,f.fwd);
    const yaw=batHeading(yaw0,plan.track,step.u),model=r.tick(f.articulation,d.x,base+f.deltaHeight,d.z,yaw,f.pitch,f.roll,sec);
    if(step.contact){
      if(move==='cocoon')blocked=blockBatWindup(state,batPaths(model.anchors,move,side),[d.x,model.y+2.3,d.z]);
      else if(move==='earFold')read=sampleBatEarApproach(state,batPaths(model.anchors,move,side)[0]??[]);
      else if(move!=='tuck')hit=resolveBatContact(state,batPaths(model.anchors,move,side),move,side,lock);
      break;
    }
    stepCombatArena(state,DT,sec,d.x,model.y,d.z,false,true,yaw,d.z);
    if(step.done&&move!=='tuck')break;
    sec+=DT;
  }
  r.rig.dispose();return {state,hit,read,blocked};
}
test('Bat role-specific live sky moves reach actual unchanged ordinary drones and projectiles',()=>{
  const hook=stockBat('hook','vehicle',1.25,-1);
  assert.equal(hook.hit,3);
  const hooked=hook.state.drones.find(d=>d.id===3);
  assert.equal(hooked?.hp,115);assert.equal(hooked?.parts.left_wing.integrity,28);assert.ok(Math.abs((hooked?.baseHeightY??0)-2.3)<1e-10);
  const t=stockBat('membrane','vehicle',.83,-1);
  assert.equal(t.hit,3);assert.equal(t.state.drones.find(d=>d.id===3)?.hp,27);
  const sword=stockBat('rapier','robot',.42,-1);
  assert.equal(sword.hit,3);assert.equal(sword.state.drones.find(d=>d.id===3)?.parts.hull_core.integrity,36);
  for(const lock of [2,undefined]){
    const f=stockBat('orb','robot',0,-1,lock);
    assert.equal(f.hit,2);assert.equal(f.state.drones.find(d=>d.id===2)?.shield,16);
    assert.equal(f.state.drones.find(d=>d.id===2)?.hp,145);
  }
  const scan=stockBat('earFold','vehicle',1.8,-1);
  assert.equal(scan.read?.bolt,4);assert.equal(scan.read?.side,'left');
  const mantle=stockBat('cocoon','robot',1,-1);
  assert.deepEqual(mantle.blocked,[1]);
  assert.ok((mantle.state.drones.find(d=>d.id===1)?.fireCooldownSec??0)>1.3);
});
test('Bat T real wing and known hit remain in the 9:16 portrait with reduced/manual recovery',()=>{
  const r=rigFixture('vehicle');r.warm();
  for(const phase of [0,.21,.32,.61,.76,.88,1]){
    const yaw=-.22,f=sampleBatFrame('membrane',phase,'vehicle',-1);
    const snap=r.tick(f.articulation,f.sideways,BAT_HOVER.vehicle+f.deltaHeight,f.fwd,yaw,f.pitch,f.roll,phase*2);
    const model=r.rig,t=model.getLiveTelemetry(),bounds=snap.anchors.map(x=>x.point);
    for(const x of [t.bboxMin.x-.39,t.bboxMax.x+.39])for(const y of [t.bboxMin.y-.33,t.bboxMax.y+.33])
      for(const z of [t.bboxMin.z-.38,t.bboxMax.z+.38])bounds.push(model.root.localToWorld(new Vector3(x,y,z)).toArray());
    const args={yaw,aspect:9/16,phase,side:-1 as const},impact:BatPoint=[-2.2,4.18,6.11];
    const spec={...args,bounds,center:model.root.localToWorld(new Vector3(t.comX,t.comY,t.comZ)).toArray(),
      support:model.getBatSupportPoints(batMembraneSupport(args)),impact};
    const shot=sampleBatMembraneCamera(spec)!;
    const camera=new PerspectiveCamera(shot.fov,args.aspect,.025,180);
    camera.position.fromArray(shot.position);camera.lookAt(new Vector3(...shot.target));camera.updateMatrixWorld(true);
    const m=new Matrix4(),v=new Vector3();model.root.updateMatrixWorld(true);
    model.root.traverse(n=>{
      if(!(n instanceof InstancedMesh))return;
      const a=n.geometry.getAttribute('position');
      for(let j=0;j<n.count;j++){
        n.getMatrixAt(j,m);
        for(let i=0;i<a.count;i+=5){
          v.fromBufferAttribute(a,i).applyMatrix4(m).applyMatrix4(n.matrixWorld).project(camera);
          assert.ok(Math.abs(v.x)<.99&&Math.abs(v.y)<.99,`portrait clip with phase ${phase}: ${v.toArray()}`);
        }
      }
    });
    if(shot.weight>.10){v.fromArray(impact).project(camera);assert.ok(Math.abs(v.x)<.99&&Math.abs(v.y)<.99);}
    assert.equal(sampleBatMembraneCamera({...spec,manual:true}),null);
    assert.equal(sampleBatMembraneCamera({...spec,reduced:true})?.weight,0);
    const idle=sampleBatMembraneCamera({...spec,phase:undefined,support:[]});
    const rightReduced=sampleBatMembraneCamera({...spec,side:1,reduced:true,support:[]});
    assert.deepEqual(rightReduced,idle);
  }
  r.rig.dispose();
});

test('Bat U can change ordinary sky outcome purely by body height, not parry, invulnerability or live-bolt removal',()=>{
  const standing=stockBat('tuck','vehicle',2.50,-1,undefined,0,false).state;
  const folded=stockBat('tuck','vehicle',2.50,-1,undefined,0,true).state;
  assert.ok(folded.playerShield>standing.playerShield);
  assert.equal(standing.parryCount,0);assert.equal(folded.parryCount,0);
  assert.equal(standing.perfectDodges,0);assert.equal(folded.perfectDodges,0);
});
