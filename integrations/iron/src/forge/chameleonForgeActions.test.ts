import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {sampleChameleon,advanceChameleon,canBranchChameleon,branchChameleonPose,gateChameleon,chameleonLocal,chameleonFeet,
  solveChameleonFeet,chameleonAnchors,restChameleon,stepChameleonWalk,sampleChameleonWalk,sidleChameleon,
  launchChameleonNeedle,advanceChameleonNeedle,chameleonMirrorStage,CHAMELEON_DURATION,CHAMELEON_BEAT,CHAMELEON_DEMO,
  type ChameleonFeet,type ChameleonForm,type ChameleonMove,type ChameleonPose,type ChameleonPoint} from './chameleonForgeActions';
import {createCombatArenaState,resetCombatArena,stepCombatArena,readChameleonTelegraph,resolveChameleonPin,resolveChameleonTongue,
  chameleonVisorPoint,redirectChameleonBolts,spendChameleonSplit,resolveSignatureCombat} from '../engine/cybertronCombatEngine';
import {chameleonShotDirections,sampleChameleonTongueCamera} from '../engine/chameleonTongueCamera';
const dt=1/60,defaultPose={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
const arena=()=>{const a=createCombatArenaState();resetCombatArena(a,0,0,false);return a;};
test('Chameleon all old global actions rejected; pre-read branch only opens after actual phase',()=>{
  const a=arena(),actor={x:0,y:1.65,z:0,yaw:0,speed:0,form:'vehicle' as const};
  assert.ok(Object.keys(CHAMELEON_DURATION).length===10);
  assert.deepEqual(CHAMELEON_DEMO,['place','lower','slip']);
  for(const move of ['watch','tongue','pivot'] as const){
    assert.equal(gateChameleon(move,'vehicle',false),null);assert.ok(gateChameleon(move,'robot',false));
  }
  for(const move of ['snub','pin','prism','split'] as const){
    assert.equal(gateChameleon(move,'robot',false),null);assert.ok(gateChameleon(move,'vehicle',false));
  }
  for(const move of CHAMELEON_DEMO)assert.ok(gateChameleon(move,'vehicle',true));
  assert.equal(resolveSignatureCombat(a,'b_chameleon','R',actor).accepted,false);
  assert.equal(resolveSignatureCombat(a,'b_chameleon','T',actor).accepted,false);
  const r=sampleChameleon('watch',.41,'vehicle').articulation;
  for(const m of ['tongue','slip'] as const){
    assert.equal(canBranchChameleon('watch',false,m),false);
    assert.equal(canBranchChameleon('watch',true,m),true);
    const branch=branchChameleonPose(sampleChameleon(m,0,'vehicle').articulation,r,0);
    assert.equal(branch.eyeL,r.eyeL);assert.equal(branch.eyeR,r.eyeR);assert.equal(branch.hush,r.hush);
  }
  assert.equal(canBranchChameleon('watch',true,'pin'),false);
});
test('Chameleon supports signed foot travel, and B changes axis without changing facing or giving free thrust',()=>{
  let w=restChameleon();assert.equal(sidleChameleon(w,true,1),w);
  for(let i=0;i<75;i++)w=stepChameleonWalk(w,true,1,dt);
  assert.ok(w.forward>3&&w.side===0);
  let sidle=sidleChameleon(w,true,-1);assert.equal(sidle.forward,w.forward);
  let x=0,z=0;
  for(let i=0;i<32;i++){sidle=stepChameleonWalk(sidle,true,1,dt);x+=sidle.dX;z+=sidle.dZ;}
  assert.ok(x<-.55&&z>0&&z<.65);assert.ok(sidle.forward<.27&&sidle.side<-1.65);
  for(let i=0;i<74;i++)sidle=stepChameleonWalk(sidle,false,0,dt);
  assert.ok(Math.abs(sidle.side)<.02);assert.equal(sidle.sidle,0);
  assert.ok(stepChameleonWalk(restChameleon(),true,-1,.15).dZ<0);
  const p=sampleChameleonWalk(sidle,'vehicle',-1);assert.ok(p.lifts.every(x=>x===0));
});
test('Chameleon single owning beat survives software 0.4s frames; loaded extension is fast and retrieval slower',()=>{
  for(const [move,beat] of Object.entries(CHAMELEON_BEAT) as [ChameleonMove,number][]){
    let clock=0,once=false;const hits=[];
    for(let n=0;n<13&&clock<CHAMELEON_DURATION[move];n++){
      const t=advanceChameleon(clock,.41,move,once);clock=t.clock;once||=t.beat;
      if(t.beat)hits.push(t.u);
    }
    assert.deepEqual(hits,[beat]);
  }
  assert.equal(sampleChameleon('tongue',.35,'vehicle').articulation.reach,0);
  assert.ok(sampleChameleon('tongue',.48,'vehicle').articulation.reach>.98);
  assert.ok(sampleChameleon('tongue',.65,'vehicle').articulation.reach>.60);
  assert.equal(sampleChameleon('tongue',.96,'vehicle').articulation.reach,0);
  const z=sampleChameleon('place',.4,'vehicle').articulation.lifts;
  assert.ok(z.some(n=>n>0)&&z.some(n=>n===0));
});
test('Chameleon narrow prism paths cannot invent a central shield or cancel outside bolt life; bent retains full damage',()=>{
  const a=arena(),bolt=(id:number,x:number)=>({id,x,y:2,z:2.49,vx:0,vy:0,vz:-10,lifeSec:.1,maxLifeSec:2,damage:10,active:true});
  a.bolts=[bolt(15,-1),bolt(21,0),bolt(35,1),bolt(45,1)];
  const rail=(x:number):ChameleonPoint[]=>[[x,1.7,2],[x,2,2],[x,2.3,2]],paths=[rail(-1),rail(1)],seen=new Set<number>();
  assert.deepEqual(redirectChameleonBolts(a,paths,.08,1,seen,1,1),[]);
  assert.deepEqual(redirectChameleonBolts(a,paths,.08,1,seen,2,1),[15]);
  assert.deepEqual(redirectChameleonBolts(a,paths,.08,1,seen,2,1),[]);
  assert.deepEqual(redirectChameleonBolts(a,paths,.08,-1,seen,2,2),[35]);
  assert.ok(a.bolts.every(b=>b.active&&b.damage===10));
  assert.equal(a.bolts[1].vx,0);assert.ok(a.bolts[0].vx<0&&a.bolts[2].vx>0);
  assert.ok(Math.abs(Math.hypot(a.bolts[0].vx,a.bolts[0].vz)-10)<1e-9);
  a.overdrive01=99;assert.equal(spendChameleonSplit(a),false);a.overdrive01=100;assert.equal(spendChameleonSplit(a),true);
});
test('Chameleon F is a bounded non-homing visor needle; hull-only or wrong aim misses, armor wear never damages HP',()=>{
  const a=arena(),d=a.drones[0],part=d.parts.crest_visor,current=[d.hp,d.shield,part.integrity],q=chameleonVisorPoint(d,0);
  const low:ChameleonPoint=[q[0],q[1]-.75,q[2]],from:ChameleonPoint=[q[0],q[1],q[2]-1],to:ChameleonPoint=[q[0],q[1],q[2]+1];
  assert.equal(resolveChameleonPin(a,[low[0],low[1],low[2]-1],[low[0],low[1],low[2]+1],d.id,0),null);
  assert.equal(resolveChameleonPin(a,from,to,999,0),null);
  assert.equal(resolveChameleonPin(a,from,to,d.id,0),d.id);
  assert.deepEqual([d.hp,d.shield],[current[0],current[1]]);assert.equal(part.integrity,current[2]-27);
  const actual:ChameleonPoint[]=[[0,0,0],[0,0,.5],[0,0,1]];
  assert.equal(launchChameleonNeedle(actual,[1,0,1]),null);
  const launch=launchChameleonNeedle(actual,[0,0,2],d.id)!;
  assert.ok(launch);const flight=advanceChameleonNeedle(launch,.42);
  assert.equal(flight.done,true);assert.ok(Math.abs(flight.to[2]-8.52)<1e-12);
});
test('Chameleon cross-form meter: staged two true T strikes reach 85, visor wear alone tops up 100; exhausted contact cannot be farmed',()=>{
  const a=arena(),low=a.drones[2],start=a.overdrive01;
  const tip:ChameleonPoint[]=[[low.x-.02,low.y,low.z],[low.x,low.y,low.z],[low.x+.02,low.y,low.z]];
  assert.equal(start,25);
  assert.equal(resolveChameleonTongue(a,tip,0,4),low.id);assert.equal(a.overdrive01,53);
  assert.equal(resolveChameleonTongue(a,tip,1.8,4),low.id);assert.equal(a.overdrive01,85);assert.equal(low.alive,false);
  assert.ok(gateChameleon('split','vehicle',false));assert.equal(gateChameleon('split','robot',false),null);
  assert.equal(spendChameleonSplit(a),false);
  const d=a.drones[0],q=chameleonVisorPoint(d,2),real:ChameleonPoint=[q[0],q[1],q[2]];
  assert.equal(resolveChameleonPin(a,[100,200,30],[100,201,30],d.id,2),null);assert.equal(a.overdrive01,85);
  const hp=d.hp,shield=d.shield;
  assert.equal(resolveChameleonPin(a,real,real,d.id,2),d.id);
  assert.equal(a.overdrive01,100);assert.equal(spendChameleonSplit(a),true);assert.equal(a.overdrive01,0);
  assert.equal(d.hp,hp);assert.equal(d.shield,shield);
  for(let i=0;i<4;i++)resolveChameleonPin(a,real,real,d.id,2);
  assert.equal(d.parts.crest_visor.integrity,0);
  const afterExhaust=a.overdrive01;
  assert.equal(afterExhaust,30);assert.equal(resolveChameleonPin(a,real,real,d.id,2),d.id);
  assert.equal(a.overdrive01,afterExhaust);
});
function fixture(form:ChameleonForm,yaw:number){
  const root=new Group(),pivot=new Group(),p=form==='vehicle'?0:1,rig=createCybertronForge514Rig(true,p,'b_chameleon');
  root.add(pivot);pivot.add(rig.root);root.rotation.y=yaw;
  let feet:ChameleonFeet|null=null,bias:number[]=[],y=0;
  const render=(pose:ChameleonPose,t:number,mx=0,mz=0,pitch=0,roll=0,land?:(u:number)=>{x:number;z:number;yaw:number},posedYaw=yaw)=>{
    const f=chameleonFeet(pose,feet,mx,mz,posedYaw,dt,land);
    feet=f.state;pose.bias=bias;
    root.position.set(mx,0,mz);root.rotation.y=posedYaw;pivot.position.y=y;pivot.rotation.set(pitch,0,roll);
    rig.update(p,{...defaultPose,elapsedSec:t,signatureArticulation:pose});
    const support=solveChameleonFeet(pose,rig.getChameleonFeet(),bias,y,f.anchored);
    if(support){y+=support.dy;pivot.position.y=y;bias=support.bias;}
    return {floor:y,support:support?.contacts??0,anchors:chameleonAnchors(rig.getChameleonAnchors())};
  };
  const warm=()=>{for(let i=0;i<28;i++)render(sampleChameleonWalk(restChameleon(),form,-1),i*dt);};
  return {rig,render,warm};
}
test('Chameleon one real continuous arena: left eye sees #1, voluntary branch still allows live fire, aimed independent T touches low #3',()=>{
  for(const yaw of [-.35,0]){
    const a=arena(),f=fixture('vehicle',yaw);f.warm();
    let move:ChameleonMove|null=null,old:ChameleonPose|undefined,timer=0,seen=false,opened=false,read:number|null=null,
      tongue:number|null=null,firstFired=false;
    const health=a.drones[2].hp;
    for(let i=0;i<246;i++){
      const sec=i*dt;
      if(i===129){move='watch';timer=0;seen=false;}
      if(i===147&&move&&canBranchChameleon(move,seen,'tongue')){
        old=sampleChameleon(move,timer/CHAMELEON_DURATION[move],'vehicle').articulation;
        move='tongue';timer=0;seen=false;opened=true;
      }
      let pose=sampleChameleonWalk(restChameleon(),'vehicle',-1),pitch=0,roll=0,beat=false,label=move;
      if(label){
        const k=advanceChameleon(timer,dt,label,seen);timer=k.clock;seen||=k.beat;beat=k.beat;
        const s=sampleChameleon(label,k.u,'vehicle');pose=branchChameleonPose(s.articulation,old,k.u);
        pitch=s.pitch;roll=s.roll;
        if(k.done)move=null;
      }
      pose.sample=beat&&label==='tongue';
      const frame=f.render(pose,sec,0,0,pitch,roll);
      if(beat&&label==='watch')read=readChameleonTelegraph(a,frame.anchors.eyes)?.id??null;
      if(beat&&label==='tongue')tongue=resolveChameleonTongue(a,f.rig.getChameleonTipVertices(),sec,frame.support);
      firstFired=stepCombatArena(a,dt,sec,0,frame.floor,0,false,false,yaw,0,false).enemyShotFired||firstFired;
    }
    assert.equal(read,a.drones[0].id);assert.equal(opened,true);assert.equal(firstFired,true);
    if(yaw===0){assert.equal(tongue,null);assert.equal(a.drones[2].hp,health);}
    else{assert.equal(tongue,a.drones[2].id);assert.ok(a.drones[2].hp<health);}
    f.rig.dispose();
  }
});
test('Chameleon reacts in a real stock shot window without immunity: right delay survives first shot, wrong side takes damage',()=>{
  for(const side of [1,-1] as const){
    const a=arena(),f=fixture('vehicle',0);f.warm();
    let move:ChameleonMove|null=null,past:ChameleonPose|undefined,timer=0,latched=false,opened=false,read:number|null=null,
      fired=false;
    const land=(u:number)=>{const q=sampleChameleon('slip',u,'vehicle',side);return{x:q.lateral,z:q.forward,yaw:0};};
    for(let i=0;i<190;i++){
      const sec=i*dt;
      if(i===129){move='watch';timer=0;latched=false;}
      if(i===156&&move&&canBranchChameleon(move,latched,'slip')){
        past=sampleChameleon(move,timer/CHAMELEON_DURATION[move],'vehicle').articulation;
        move='slip';timer=0;latched=false;opened=true;
      }
      let pose=sampleChameleonWalk(restChameleon(),'vehicle',-1),x=0,z=0,pitch=0,roll=0,beat=false;
      if(move){
        const k=advanceChameleon(timer,dt,move,latched);timer=k.clock;latched||=k.beat;beat=k.beat;
        const v=sampleChameleon(move,k.u,'vehicle',move==='slip'?side:-1);
        pose=branchChameleonPose(v.articulation,past,k.u);x=v.lateral;z=v.forward;pitch=v.pitch;roll=v.roll;
      }
      const t=f.render(pose,sec,x,z,pitch,roll,move==='slip'?land:undefined);
      if(beat&&move==='watch')read=readChameleonTelegraph(a,t.anchors.eyes)?.id??null;
      fired=stepCombatArena(a,dt,sec,x,t.floor,z,false,false,0,z,false).enemyShotFired||fired;
    }
    assert.equal(read,a.drones[0].id);assert.equal(opened,true);assert.equal(fired,true);
    assert.equal(a.perfectDodges,0);assert.equal(a.playerShield,side>0?100:90);
    f.rig.dispose();
  }
});
test('Chameleon two consecutive ordinary T hits keep at least three real clamps, without reloading arena or rig',()=>{
  const a=arena(),f=fixture('vehicle',-.35);f.warm();
  let running=false,clock=0,shown=false;
  const hits:number[]=[],contacts:number[]=[],meter:number[]=[];
  for(let i=0;i<265;i++){
    const sec=i*dt;
    if(i===50||i===160){assert.equal(running,false);running=true;clock=0;shown=false;}
    if(running){
      const s=advanceChameleon(clock,dt,'tongue',shown);clock=s.clock;shown||=s.beat;running=!s.done;
      const p=sampleChameleon('tongue',s.u,'vehicle');p.articulation.sample=s.beat;
      const r=f.render(p.articulation,sec,0,0,p.pitch,p.roll);
      if(s.beat){
        contacts.push(r.support);
        hits.push(resolveChameleonTongue(a,f.rig.getChameleonTipVertices(),sec,r.support)??-1);
        meter.push(a.overdrive01);
      }
      stepCombatArena(a,dt,sec,0,r.floor,0,false,false,-.35,0,false);
    }else{
      const r=f.render(sampleChameleonWalk(restChameleon(),'vehicle',-1),sec);
      stepCombatArena(a,dt,sec,0,r.floor,0,false,false,-.35,0,false);
    }
  }
  assert.deepEqual(hits,[3,3]);assert.ok(contacts.every(c=>c>=3));assert.deepEqual(meter,[53,85]);
  assert.equal(a.drones[2].alive,false);
  f.rig.dispose();
});
test('Chameleon O both physical angles have a settled pair and can each bend exactly one true rail crossing',()=>{
  const a=arena(),f=fixture('robot',0);f.warm();a.overdrive01=100;assert.equal(spendChameleonSplit(a),true);
  const windows=[.32,.65],seen=new Set<number>(),outcomes:number[]=[];
  for(let n=0;n<2;n++){
    const to=windows[n],from=n===0?0:windows[n-1];
    const land=(u:number)=>{const s=sampleChameleon('split',u,'robot');return{x:s.lateral,z:s.forward,yaw:s.yaw};};
    let frame=f.render(sampleChameleon('split',from,'robot').articulation,from*CHAMELEON_DURATION.split);
    for(let i=1;i<=Math.ceil((to-from)*CHAMELEON_DURATION.split/dt);i++){
      const u=Math.min(to,from+i*dt/CHAMELEON_DURATION.split),s=sampleChameleon('split',u,'robot');
      frame=f.render(s.articulation,u*CHAMELEON_DURATION.split,s.lateral,s.forward,s.pitch,s.roll,land,s.yaw);
    }
    assert.equal(frame.support,2);assert.equal(chameleonMirrorStage('split',to),n);
    const rail=frame.anchors.mirror[0];
    assert.equal(rail.length,5);
    const q=rail[2],bolt=(id:number)=>({id,x:q[0],y:q[1],z:q[2]+.2,vx:0,vy:0,vz:-10,damage:10,active:true,lifeSec:.1,maxLifeSec:2});
    a.bolts=[bolt(91+n*2),bolt(92+n*2)];
    assert.deepEqual(redirectChameleonBolts(a,frame.anchors.mirror,.05,n===0?1:-1,seen,frame.support,n+1),[91+n*2]);
    assert.deepEqual(redirectChameleonBolts(a,frame.anchors.mirror,.05,n===0?1:-1,seen,frame.support,n+1),[]);
    assert.ok(a.bolts.every(b=>b.active&&b.damage===10)&&a.bolts[1].vx===0);
    outcomes.push(a.bolts[0].vx);
  }
  assert.ok(outcomes[0]<0&&outcomes[1]>0);f.rig.dispose();
});
test('Chameleon current tongue fits actual portrait mesh with symmetric reset and untouched manual view',()=>{
  const f=fixture('vehicle',0);f.warm();
  const opts={yaw:0,aspect:9/16},stock=f.rig.getChameleonHullProjection(chameleonShotDirections(opts));
  const idle=sampleChameleonTongueCamera({...opts,points:stock})!;
  for(const side of [-1,1] as const){
    assert.deepEqual(sampleChameleonTongueCamera({...opts,points:stock,phase:0,side}),idle);
    assert.deepEqual(sampleChameleonTongueCamera({...opts,points:stock,phase:1,side}),idle);
    assert.deepEqual(sampleChameleonTongueCamera({...opts,points:stock,phase:.48,side,reduced:true}),idle);
  }
  assert.equal(sampleChameleonTongueCamera({...opts,points:stock,manual:true}),null);
  const f1=sampleChameleon('tongue',.48,'vehicle',-1);
  f.render(f1.articulation,.83,0,0,f1.pitch,f1.roll);
  for(const side of [-1,1] as const){
    const q={...opts,phase:.48,side},points=f.rig.getChameleonHullProjection(chameleonShotDirections(q));
    const seen=sampleChameleonTongueCamera({...q,points})!;
    assert.ok(seen.weight>.95);
    const view=new PerspectiveCamera(seen.fov,opts.aspect,.1,100);view.position.fromArray(seen.position);view.lookAt(...seen.target);view.updateMatrixWorld();
    for(const p of points){const v=new Vector3(...p).project(view);assert.ok(Math.abs(v.x)<.86&&Math.abs(v.y)<.80);}
  }
  f.rig.dispose();
});
