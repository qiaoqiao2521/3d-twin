import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,InstancedMesh,Matrix4,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {sampleScorpionFrame,advanceScorpionMove,gateScorpionMove,SCORPION_DURATION,SCORPION_SHOWCASE,
  initialScorpionGait,stepScorpionGait,sampleScorpionGait,swapScorpionDiagonal,scorpionGroundSupport,refineScorpionPads,
  planScorpionCast,scorpionWorldTravel,scorpionActionHeading,type ScorpionMove,type ScorpionPose,type ScorpionForm,type ScorpionPoint} from './scorpionForgeActions';
import {createCombatArenaState,resetCombatArena,stepCombatArena,resolveScorpionContact,blockScorpionRoof,spendScorpionRebound,
  scanScorpionGround} from '../engine/cybertronCombatEngine';
import {sampleScorpionGroundCamera,scorpionSupportDirections} from '../engine/scorpionGroundCamera';

const DT=1/60;
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:DT};
const unwrap=(points:{key:string;point:ScorpionPoint}[],p:string,ids:readonly number[])=>ids.flatMap(i=>{
  const v=points.find(a=>a.key.startsWith(p)&&a.key.endsWith('_'+i));return v?[v.point]:[];
});
function rigFixture(form:ScorpionForm){
  const p=form==='robot'?1:0,parent=new Group(),pivot=new Group(),rig=createCybertronForge514Rig(true,p,'b_scorpion');
  parent.add(pivot);pivot.add(rig.root);
  let bias:number[]=[],floor=0;
  const tick=(articulation:ScorpionPose,x:number,z:number,yaw:number,pitch:number,roll:number,bob:number,sec:number)=>{
    parent.position.set(x,0,z);parent.rotation.y=yaw;pivot.position.y=floor+bob;pivot.rotation.set(pitch,0,roll);
    rig.update(p,{...dyn,elapsedSec:sec,signatureArticulation:{...articulation,padBias:bias}});
    const raw=rig.getScorpionGroundPads(),s=scorpionGroundSupport(form,raw.pads,raw.floor);
    assert.ok(s&&Number.isFinite(raw.floor));
    floor=pivot.position.y+=s.dy;
    bias=refineScorpionPads(articulation,raw.pads,s.dy,bias);
    return {floor,s,anchors:rig.getScorpionForgeAnchors(),pads:raw.pads.slice(0,form==='robot'?2:8).map(y=>y+s.dy)};
  };
  const warm=()=>{
    for(let i=0;i<30;i++)tick(sampleScorpionGait(initialScorpionGait(),form,1),0,0,0,0,0,0,i*DT);
  };
  return {rig,tick,warm};
}

test('Scorpion authored aliases, mode forms and 100% charge never silently select legacy moves',()=>{
  assert.deepEqual(SCORPION_SHOWCASE,['tripod','sill','sidestep']);
  assert.ok(gateScorpionMove('probe','robot',false));assert.ok(gateScorpionMove('dropPin','robot',false));
  assert.ok(gateScorpionMove('needleLock','vehicle',false));assert.ok(gateScorpionMove('ventFan','robot',false));
  assert.ok(gateScorpionMove('sill','vehicle',true));assert.ok(gateScorpionMove('rebound','vehicle',false));assert.equal(gateScorpionMove('rebound','robot',false),null);
  const state=createCombatArenaState();
  assert.equal(spendScorpionRebound(state),false);resetCombatArena(state,0,0);
  for(const c of [25,99,99.9]){state.overdrive01=c;assert.equal(spendScorpionRebound(state),false);assert.equal(state.overdrive01,c);}
  state.overdrive01=100;assert.equal(spendScorpionRebound(state),true);assert.equal(state.overdrive01,0);
  const empty=planScorpionCast({x:0,z:0,yaw:0,form:'robot'},[],'needleLock',1,37,8);
  assert.equal(empty.wanted,undefined);assert.equal(empty.track,.72);
});

test('Scorpion precise terminal beats survive low FPS once, signed local travel stays form-owned',()=>{
  for(const [move,beat] of [['probe',.58],['dropPin',.64],['ratchet',.54],['needleLock',.66],['ventFan',.55],['rebound',.75]] as const){
    let time=0,shown=false;const events=[];
    for(let i=0;i<20&&time<SCORPION_DURATION[move];i++){
      const step=advanceScorpionMove(time,.41,move,shown);time=step.clock;shown||=step.hit;
      if(step.hit)events.push(step.u);
    }
    assert.deepEqual(events,[beat]);
  }
  const q=scorpionWorldTravel(Math.PI/2,.5,1.4);
  assert.ok(Math.abs(q.x-1.4)<1e-10&&Math.abs(q.z+.5)<1e-10);
  assert.equal(scorpionActionHeading(.2,.4,0),.2);assert.ok(Math.abs(scorpionActionHeading(.2,.4,.4)-.6)<1e-10);
});

test('Scorpion L is signed walking and B exchanges diagonal phase instead of generic boost/brake',()=>{
  let walk=initialScorpionGait();
  assert.equal(swapScorpionDiagonal(walk,true),walk);
  for(let i=0;i<55;i++)walk=stepScorpionGait(walk,true,1,DT);
  assert.ok(walk.speed>3.65);assert.equal(swapScorpionDiagonal(walk,false),walk);
  for(const form of ['vehicle','robot'] as const)for(const side of [-1,1] as const){
    assert.equal(sampleScorpionGait(walk,form,side).stepX,0);
    assert.ok((sampleScorpionGait(walk,form,side).stepZ??0)>.70);
    assert.ok(Math.abs(sampleScorpionFrame('tripod',.58,form,side).lateral)>.3);
    assert.ok(Math.abs(sampleScorpionFrame('sidestep',.65,form,side).lateral)>.8);
  }
  let switched=swapScorpionDiagonal(walk,true);assert.notEqual(switched,walk);
  for(let i=0;i<35;i++){walk=stepScorpionGait(walk,true,1,DT);switched=stepScorpionGait(switched,true,1,DT);}
  assert.ok(Math.abs(walk.speed-switched.speed)<1e-10);
  assert.ok(Math.abs(switched.offset-walk.offset-Math.PI)<1e-9);
  for(let i=0;i<80;i++)switched=stepScorpionGait(switched,true,-1,DT);
  assert.ok(switched.speed<-3.7&&switched.distance<0);
  assert.equal(sampleScorpionGait(switched,'vehicle',1).stepX,0);
  assert.ok((sampleScorpionGait(switched,'vehicle',1).stepZ??0)<-.70);
  for(let i=0;i<120;i++)switched=stepScorpionGait(switched,false,0,DT);
  assert.ok(Math.abs(switched.speed)<.001);
});

test('Scorpion contact is distal-only, stance and native charge never bypass a miss',()=>{
  const state=createCombatArenaState();resetCombatArena(state,0,0);
  const q=state.drones[0];q.shield=25;
  const p:ScorpionPoint=[q.x,q.y,q.z],a:ScorpionPoint=[q.x-.31,q.y,q.z],b:ScorpionPoint=[q.x+.30,q.y,q.z];
  const irrelevant:ScorpionPoint=[q.x,q.y,q.z+15],irrelevant2:ScorpionPoint=[q.x,q.y,q.z+16];
  const old=q.hp;
  assert.equal(resolveScorpionContact(state,[p,irrelevant,irrelevant2,irrelevant2],'dropPin',1),null);
  assert.equal(resolveScorpionContact(state,[a,p,b],'probe',1),q.id);assert.equal(q.shield,0);assert.equal(q.hp,old);
  assert.equal(state.lockedTargetId,q.id);
  assert.equal(resolveScorpionContact(state,[a,p,b],'needleLock',1,490),null);
  assert.equal(resolveScorpionContact(state,[a,p,b],'needleLock',1,q.id),q.id);
  assert.equal(q.hp,old);assert.ok(q.fireCooldownSec>=1.25);
  assert.equal(resolveScorpionContact(state,[a,p,b],'dropPin',1),q.id);
  assert.equal(q.hp,old-84);
  assert.equal(state.signatureTactics.venom.size,0);
});

test('Scorpion U leaves real center gap open and sweeps only live bolts touching true side arches',()=>{
  const state=createCombatArenaState();resetCombatArena(state,0,0);
  const mk=(id:number,x:number)=>({id,x,y:1,z:3,vx:0,vy:0,vz:-18,active:true,lifeSec:.2,maxLifeSec:.5,damage:10});
  state.bolts=[mk(1,0),mk(2,-1.4),mk(3,1.4),mk(4,1.8)];
  const arches:ScorpionPoint[][]=[[-1.4], [1.4]].map(([x])=>[[x,.92,2.54],[x,1.02,2.66],[x,1.07,2.74]]);
  const seen=new Set<number>();
  assert.equal(blockScorpionRoof(state,arches,seen,.04),2);
  assert.deepEqual(state.bolts.map(k=>k.active),[true,false,false,true]);
  assert.equal(blockScorpionRoof(state,arches,seen,.04),0);
  assert.ok(state.bolts.filter(b=>b.active).every(b=>b.damage===10));
});

test('Scorpion Q probes only low nearby ground routes and cannot change target or combat state',()=>{
  const state=createCombatArenaState();resetCombatArena(state,0,0);
  const [d,e,far]=state.drones;far.x=20;d.x=0;d.y=1.53;d.z=1.65;e.x=0;e.y=4.8;e.z=1.65;
  const combs:ScorpionPoint[][]=[[-.4],[.4]].map(([x])=>[[x,.35,.9],[x,.37,1.1],[x,.44,1.4]]);
  const locked=state.lockedTargetId,snapshot=[d.hp,d.shield,d.fireCooldownSec];
  assert.deepEqual(scanScorpionGround(state,combs,0),[d.id]);
  assert.equal(state.lockedTargetId,locked);assert.deepEqual([d.hp,d.shield,d.fireCooldownSec],snapshot);
});

test('Scorpion actual rig uses eight tarsi in beast and two boots in robot, with finite support and forward-facing anatomy',()=>{
  const moves:readonly ScorpionMove[]=['tripod','sill','sidestep','probe','dropPin','needleLock','ventFan','roof','rebound'];
  for(const form of ['vehicle','robot'] as const){
    const env=rigFixture(form);env.warm();
    for(const move of moves){
      if(gateScorpionMove(move,form,false))continue;
      let planted=0;
      for(let i=0;i<=28;i++){
        const u=i/28,f=sampleScorpionFrame(move,u,form);
        const t=env.tick(f.articulation,f.lateral,f.forward,0,f.pitch,f.roll,f.bob,i*DT);
        assert.equal(t.pads.length,form==='robot'?2:8);assert.ok(t.pads.every(v=>v>=.015-1e-9));
        if(u>=.50&&u<=.65)planted=Math.max(planted,t.s.contacts);
        const needle=unwrap(t.anchors,'ScorpPlasmaStinger_',[372,388,402,414,418]);
        assert.equal(needle.length,5);
      }
      if(move==='sill'||move==='dropPin')assert.ok(planted>=(form==='robot'?2:4),`no true supports in ${move} (${form})`);
    }
    env.rig.dispose();
  }
});

function stockCast(move:'probe'|'dropPin'|'ratchet'|'needleLock'|'rebound',form:ScorpionForm,pre:number,side:-1|1,lock?:number,heading=0){
  const env=rigFixture(form);env.warm();
  const state=createCombatArenaState();resetCombatArena(state,0,0);
  for(let i=0;i<Math.round(pre*60);i++)stepCombatArena(state,DT,i*DT,0,0,0,false,false,heading,0);
  const plan=planScorpionCast({x:0,z:0,yaw:heading,form},state.drones,move,side,lock);
  let clock=0,hit:number|null=null,points:ScorpionPoint[]=[],supports=0;
  for(let i=0;i<180;i++){
    const step=advanceScorpionMove(clock,DT,move,false);clock=step.clock;
    const f=sampleScorpionFrame(move,step.u,form,side),d=scorpionWorldTravel(heading+plan.track,f.lateral,f.forward),
      yaw=scorpionActionHeading(heading,plan.track,step.u);
    const t=env.tick(f.articulation,d.x,d.z,yaw,f.pitch,f.roll,f.bob,pre+i*DT);
    if(step.hit){
      const offset=side<0?0:1;
      points=move==='ratchet'?unwrap(t.anchors,'ScorpRotatingCrusherJaw_',[330,380,430,476].map(i=>i+offset)):
        unwrap(t.anchors,'ScorpPlasmaStinger_',[372,388,402,414,418]);
      supports=t.s.contacts;
      if(move!=='dropPin'||t.s.ready)hit=resolveScorpionContact(state,points,move,side,lock);
      break;
    }
    stepCombatArena(state,DT,pre+i*DT,d.x,t.floor,d.z,false,false,yaw,d.z);
    if(step.done)break;
  }
  env.rig.dispose();return {state,hit,points,supports};
}

test('Scorpion genuine model terminal path can contact untouched ordinary practice wave',()=>{
  const r=stockCast('probe','vehicle',1,1);
  assert.equal(r.hit,3);assert.ok(r.supports>=4);assert.equal(r.state.lockedTargetId,3);assert.equal(r.state.drones.find(d=>d.id===3)?.hp,115);
  const f=stockCast('needleLock','robot',0,1,2);
  assert.equal(f.hit,2);assert.equal(f.state.drones.find(d=>d.id===2)?.hp,145);assert.equal(f.state.drones.find(d=>d.id===2)?.shield,65);
  const t=stockCast("dropPin","vehicle",.83,1);
  assert.equal(t.hit,3);assert.ok(t.supports>=4);
  const x=stockCast("ratchet","vehicle",1.33,1);
  assert.equal(x.hit,3);assert.equal(x.state.drones.find(d=>d.id===3)?.hp,115);
  const o=stockCast("rebound","robot",0,-1);
  assert.equal(o.hit,1);assert.equal(o.state.drones.find(d=>d.id===1)?.hp,103);
});

test('Scorpion actual defensive pincer and pectines produce ordinary arena results',()=>{
  for(const [move,form,start,yaw,bolt] of [
    ['roof','vehicle',2.5,0,5],['roof','robot',3.25,.4,6],['ventFan','vehicle',.42,0,0],
  ] as const){
    const env=rigFixture(form);env.warm();
    const arena=createCombatArenaState();resetCombatArena(arena,0,0);
    const seen=new Set<number>();let found:number[]=[];
    for(let i=0;i<240;i++){
      const sec=i*DT,clock=sec-start,phase=Math.max(0,clock/SCORPION_DURATION[move]);
      const f=sampleScorpionFrame(move,phase,form);
      const t=env.tick(f.articulation,0,0,yaw,f.pitch,f.roll,f.bob,sec);
      if(move==='roof'&&clock>=.31&&clock<=.92){
        const claws=[unwrap(t.anchors,'ScorpRotatingCrusherJaw_',[380,430,476]),
          unwrap(t.anchors,'ScorpRotatingCrusherJaw_',[381,431,477])];
        blockScorpionRoof(arena,claws,seen,DT);
      }else if(move==='ventFan'&&phase>=.55){
        found=scanScorpionGround(arena,[unwrap(t.anchors,'ScorpHeavyStanceLeg_',[48,54,58]),
          unwrap(t.anchors,'ScorpHeavyStanceLeg_',[49,55,59])],yaw);
        break;
      }
      stepCombatArena(arena,DT,sec,0,t.floor,0,false,false,yaw,0);
      if(clock>1.0)break;
    }
    if(move==='roof')assert.deepEqual([...seen],[bolt]);
    else assert.ok(found.includes(3),`ordinary low drone not measured: ${found}`);
    env.rig.dispose();
  }
});

test('Scorpion exact 9:16 profile includes complete real mesh and contact; manual/reduced modes stay unforced',()=>{
  const form='vehicle' as const,env=rigFixture(form);env.warm();
  const limit=(nr:number)=>Math.abs(nr)<.99;
  for(const phase of [.0,.24,.43,.64,.78,.88,1]){
    const yaw=-.25,f=sampleScorpionFrame('dropPin',phase,form);
    env.tick(f.articulation,f.lateral,f.forward,yaw,f.pitch,f.roll,f.bob,phase*2);
    const rig=env.rig,box=rig.getLiveTelemetry(),bounds:ScorpionPoint[]=[];
    for(const x of [box.bboxMin.x-.49,box.bboxMax.x+.49])for(const y of [box.bboxMin.y-.27,box.bboxMax.y+.27])
      for(const z of [box.bboxMin.z-.47,box.bboxMax.z+.47])bounds.push(rig.root.localToWorld(new Vector3(x,y,z)).toArray());
    const args={yaw,aspect:9/16,phase,side:-1 as const};
    const support=rig.getScorpionSupportPoints(scorpionSupportDirections(args));
    const impact:[number,number,number]=[-1.8,1.58,5.6];
    const v={...args,bounds,support,center:rig.root.localToWorld(new Vector3(0,1.75,0)).toArray(),impact};
    const shot=sampleScorpionGroundCamera(v)!;
    const camera=new PerspectiveCamera(shot.fov,args.aspect,.025,100);
    camera.position.fromArray(shot.position);camera.lookAt(new Vector3(...shot.target));camera.updateMatrixWorld();
    const m=new Matrix4(),q=new Vector3();rig.root.updateMatrixWorld(true);
    rig.root.traverse(n=>{
      if(!(n instanceof InstancedMesh))return;
      const a=n.geometry.getAttribute('position');
      for(let j=0;j<n.count;j++){
        n.getMatrixAt(j,m);
        for(let k=0;k<a.count;k+=4){
          q.fromBufferAttribute(a,k).applyMatrix4(m).applyMatrix4(n.matrixWorld).project(camera);
          assert.ok(limit(q.x)&&limit(q.y),`clips at ${phase}: [${q.x},${q.y}]`);
        }
      }
    });
    if(shot.weight>.1){q.fromArray(impact).project(camera);assert.ok(limit(q.x)&&limit(q.y));}
    assert.equal(sampleScorpionGroundCamera({...v,manual:true}),null);
    assert.equal(sampleScorpionGroundCamera({...v,reduced:true})?.weight,0);
  }
  env.rig.dispose();
});
