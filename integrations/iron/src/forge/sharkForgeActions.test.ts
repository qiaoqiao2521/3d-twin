import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,InstancedMesh,Matrix4,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {advanceSharkMove,gateSharkMove,initialSharkSwim,markSharkTrim,pumpSharkTail,sampleSharkMove,sampleSharkSwim,
  SHARK_DURATION,SHARK_NEUTRAL_DEPTH,SHARK_SHOWCASE,sharkActionHeading,sharkHeading,sharkWorldTravel,selectSharkTrack,sharkCastTrack,limitSharkDiveHeight,
  stepSharkSwim,type SharkForm,type SharkPose,type SharkMove} from './sharkForgeActions';
import {sampleSharkWaterCamera,sharkWaterSupportDirections} from '../engine/sharkWaterCamera';
import {createCombatArenaState,resetCombatArena,stepCombatArena,resolveSharkAperture,resolveSharkSawTwist,spendSharkWeirCharge,
  slowSharkWeirBolts,type SharkPoint} from '../engine/cybertronCombatEngine';

const DT=1/60;
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:DT};
function runModel(form:SharkForm){
  const p=form==='robot'?1:0,parent=new Group(),pivot=new Group(),rig=createCybertronForge514Rig(true,p,'b_shark');
  parent.add(pivot);pivot.add(rig.root);
  const tick=(pose:SharkPose,x:number,y:number,z:number,yaw:number,pitch:number,roll:number,sec:number)=>{
    parent.position.set(x,0,z);parent.rotation.y=yaw;pivot.position.y=y;pivot.rotation.set(pitch,0,roll);
    rig.update(p,{...dyn,elapsedSec:sec,signatureArticulation:pose});
    const raw=rig.getSharkFloorY(),raise=Math.max(0,.065-raw);
    pivot.position.y+=raise;
    const named=new Map(rig.getSharkForgeAnchors().map(a=>[a.key,a.point]));
    return {raw,y:pivot.position.y,anchors:named,raise};
  };
  const warm=()=>{
    const idle=sampleSharkSwim(initialSharkSwim(),form);
    for(let i=0;i<28;i++)tick(idle.articulation,0,idle.height,0,0,0,0,i*DT);
  };
  return {rig,tick,warm};
}
const named=(anchors:Map<string,SharkPoint>,p:string,ids:readonly number[])=>ids.map(i=>anchors.get(p+i)!);
function aperture(a:Map<string,SharkPoint>){
  return {lower:named(a,'SharkBiteJaw_',[34,69,104]),upper:named(a,'SharkUpperMaxilla_',[174,209,244])};
}

test('Shark native gates, signed tail travel, powered second stroke, lowered gill trim and real recovery',()=>{
  let s=initialSharkSwim();
  assert.equal(gateSharkMove('stoop','vehicle',false,false,false),'巨鲨需在原深海水域');
  assert.equal(gateSharkMove('scissor','vehicle',true,false,false),'先用 R 实际咬中留下追痕');
  assert.equal(gateSharkMove('gauntlet','vehicle',true,false,true),'此机构只在人形展开');
  assert.equal(gateSharkMove('bite','robot',true,false,true),'先主动切回完整鲨颚');
  assert.equal(gateSharkMove('scissor','vehicle',true,false,true),null);
  assert.deepEqual(SHARK_SHOWCASE,['stoop','crossfin','crescent']);
  assert.equal(pumpSharkTail(s,true,1),s);
  for(let i=0;i<27;i++)s=stepSharkSwim(s,true,1,0,DT,'vehicle');
  assert.ok(s.speed>4&&s.depth>1.1);
  assert.equal(pumpSharkTail(s,false,1),s);
  assert.equal(pumpSharkTail(s,true,-1),s);
  let a=pumpSharkTail(s,true,1),b=s;assert.ok(a.thrust>0);
  for(let i=0;i<21;i++){a=stepSharkSwim(a,true,1,0,DT,'vehicle');b=stepSharkSwim(b,true,1,0,DT,'vehicle');}
  assert.ok(a.speed>b.speed+2.1);
  s=markSharkTrim(a);
  for(let i=0;i<63;i++)s=stepSharkSwim(s,true,-1,0,DT,'robot');
  assert.ok(s.speed< -1.7&&s.depth<.76);
  for(let i=0;i<390;i++)s=stepSharkSwim(s,false,0,0,DT,'robot');
  assert.ok(Math.abs(s.speed)<.001&&Math.abs(s.depth-SHARK_NEUTRAL_DEPTH)<.001);
  assert.ok(sharkHeading(0,1,.12)>.12);
  const d=sharkWorldTravel(Math.PI/2,2,3);assert.ok(Math.abs(d.x-3)<1e-8&&Math.abs(d.z+2)<1e-8);
});

test('Shark true jaws, trim and left saw each keep their one physical beat through slow render frames',()=>{
  for(const [move,beat] of [['bite',.61],['scissor',.70],['saw',.56],['gauntlet',.63],['trim',.58]] as const){
    let clock=0,mask=0;const result=[];
    while(clock<SHARK_DURATION[move]){
      const r=advanceSharkMove(clock,.39,move,mask);clock=r.clock;mask|=r.bit;
      if(r.beat!==null)result.push(r.u);
    }
    assert.deepEqual(result,[beat]);
  }
});

test('Shark U is a real downward keel move without seabed clearance inversion in either form',()=>{
  for(const form of ['vehicle','robot'] as const){
    const {rig,tick,warm}=runModel(form);warm();
    for(const reduced of [false,true])for(const depth of [.67,SHARK_NEUTRAL_DEPTH]){
      let rawMin=Infinity,fall=0,raise=0;
      for(let i=0;i<=72;i++){
        const f=sampleSharkMove('keel',i/72,form,-1,reduced);
        const r=tick(f.articulation,0,depth+limitSharkDiveHeight('keel',f.height,depth),f.travel,f.yaw,f.pitch,f.roll,i*DT);
        raise=Math.max(raise,r.raise);rawMin=Math.min(rawMin,r.raw);fall=Math.min(fall,r.y-depth);
      }
      assert.ok(rawMin>-.16&&raise<.20,form+' not a forced rise '+rawMin);
      assert.ok(fall<-(depth<.8?.085:.20),form+' enough actual dive after floor fit');
    }
    rig.dispose();
  }
});

test('Shark true closed-beat aperture rejects wide/no rows, retains only the tagged live target and consumes it on real T',()=>{
  const arena=createCombatArenaState();resetCombatArena(arena,0,0,false);
  const {rig,tick,warm}=runModel('vehicle');warm();
  const r0=sampleSharkMove('bite',.61,'vehicle',-1),r1=tick(r0.articulation,0,1.06,1.1,0,r0.pitch,r0.roll,1);
  const shape=aperture(r1.anchors),p=shape.lower[1],q=shape.upper[1];
  const target=arena.drones[2],outside=arena.drones[1];
  Object.assign(target,{x:(p[0]+q[0])/2,y:(p[1]+q[1])/2,z:(p[2]+q[2])/2});
  Object.assign(outside,{x:target.x+12,y:target.y,z:target.z});
  assert.equal(resolveSharkAperture(arena,shape,'scissor'),null);
  assert.equal(resolveSharkAperture(arena,{...shape,upper:shape.upper.map(p=>[p[0],p[1]+4,p[2]])},'bite'),null);
  assert.equal(resolveSharkAperture(arena,shape,'bite'),target.id);
  assert.equal(arena.signatureTactics.sharkTrace?.id,target.id);
  outside.x=target.x;
  target.x+=14;
  assert.equal(resolveSharkAperture(arena,shape,'scissor'),null);
  target.x=outside.x;
  assert.equal(resolveSharkAperture(arena,shape,'scissor'),target.id);
  assert.equal(arena.signatureTactics.sharkTrace,null);
  rig.dispose();
});

test('Shark clipped gill patches slow each passing bolt once without reflecting or reducing damage',()=>{
  const a=createCombatArenaState();resetCombatArena(a,0,0,false);
  assert.equal(spendSharkWeirCharge(a),false);
  a.overdrive01=99;assert.equal(spendSharkWeirCharge(a),false);
  a.overdrive01=100;assert.equal(spendSharkWeirCharge(a),true);assert.equal(a.overdrive01,0);
  const {rig,tick,warm}=runModel('vehicle');warm();
  const f=sampleSharkMove('weir',.55,'vehicle',-1),r=tick(f.articulation,0,SHARK_NEUTRAL_DEPTH+f.height,0,0,f.pitch,f.roll,1);
  const ports=[named(r.anchors,'SharkAbyssalGillHull_',[58,82,106,130]),named(r.anchors,'SharkAbyssalGillHull_',[59,83,107,131])];
  const p=ports[0][1];
  const crossing={id:900,x:p[0],y:p[1],z:p[2],vx:3,vy:-2,vz:-12,active:true,damage:10,lifeSec:.1,maxLifeSec:2.2};
  const distant={...crossing,id:901,x:p[0]+11};
  a.bolts.push(crossing,distant);const seen=new Set<number>();
  assert.deepEqual(slowSharkWeirBolts(a,ports,seen,DT),[900]);
  assert.deepEqual(slowSharkWeirBolts(a,ports,seen,DT),[]);
  assert.equal(crossing.vz,-12*.47);assert.equal(crossing.vx,3*.47);assert.equal(crossing.damage,10);assert.ok(crossing.active);
  assert.equal(distant.vz,-12);
  rig.dispose();
});

test('Shark portrait scene keeps actual pose bounds and gives the same reduced/neutral handback',()=>{
  const {rig,tick,warm}=runModel('vehicle');warm();const aspect=9/16;
  for(const t of [.10,.28,.43,.58,.70,.84,1]){
    const f=sampleSharkMove('scissor',t,'vehicle',-1),r=tick(f.articulation,f.lateral,SHARK_NEUTRAL_DEPTH+f.height,f.travel,-.53+f.yaw,f.pitch,f.roll,t);
    const a=rig.getLiveTelemetry(),bound=[...r.anchors.values()];
    for(const x of [a.bboxMin.x-.37,a.bboxMax.x+.37])for(const y of [a.bboxMin.y-.26,a.bboxMax.y+.26])
      for(const z of [a.bboxMin.z-.47,a.bboxMax.z+.47])bound.push(rig.root.localToWorld(new Vector3(x,y,z)).toArray());
    const input={center:rig.root.localToWorld(new Vector3(a.comX,a.comY,a.comZ)).toArray(),anchors:bound,heading:-.53+f.yaw,aspect,phase:t,side:-1 as const};
    assert.equal(sampleSharkWaterCamera({...input,manual:true}),null);
    assert.deepEqual(sampleSharkWaterCamera({...input,reduced:true,side:1}),sampleSharkWaterCamera({...input,reduced:true,side:-1}));
    const rough=sampleSharkWaterCamera(input)!;
    const precise=rig.getSharkSupportPoints(sharkWaterSupportDirections(input));
    const shot=sampleSharkWaterCamera({...input,precise})!;
    assert.ok(new Vector3(...shot.position).distanceTo(new Vector3(...shot.target))<=
      new Vector3(...rough.position).distanceTo(new Vector3(...rough.target))+.25);
    const c=new PerspectiveCamera(shot.fov,aspect,.05,130);c.position.fromArray(shot.position);c.lookAt(new Vector3(...shot.target));c.updateMatrixWorld();
    if(precise.length){
      let numberOfParts=0;const local=new Matrix4(),point=new Vector3();
      rig.root.updateWorldMatrix(true,true);
      rig.root.traverse(o=>{
        if(!(o instanceof InstancedMesh)||!o.visible)return;
        const geo=o.geometry;if(!geo.boundingBox)geo.computeBoundingBox();const bb=geo.boundingBox!;
        for(let i=0;i<o.count;i++){
          o.getMatrixAt(i,local);numberOfParts++;
          for(const x of [bb.min.x,bb.max.x])for(const y of [bb.min.y,bb.max.y])for(const z of [bb.min.z,bb.max.z]){
            point.set(x,y,z).applyMatrix4(local).applyMatrix4(o.matrixWorld).project(c);
            assert.ok(Math.abs(point.x)<=.791&&Math.abs(point.y)<=.711,'real geometry clipping at u='+t);
          }
        }
      });
      assert.ok(numberOfParts>=2480);
    }else assert.ok(bound.every(p=>{const q=new Vector3(...p).project(c);return Math.abs(q.x)<.79&&Math.abs(q.y)<.71;}));
  }
  rig.dispose();
});

function ordinaryMovement(form:SharkForm,moves:readonly SharkMove[],start=0){
  const {rig,tick,warm}=runModel(form);warm();
  const s=createCombatArenaState();resetCombatArena(s,0,0,false);
  let x=0,z=0,yaw=0,t=0;const effects:number[]=[];
  for(;t<start;t+=DT)stepCombatArena(s,DT,t,x,SHARK_NEUTRAL_DEPTH,z,false,false,yaw,z);
  const clamp=(v:number,a:number,b:number)=>Math.min(b,Math.max(a,v));
  for(const move of moves){
    const x0=x,z0=z,yaw0=yaw,actor={x,z,yaw};
    let clock=0,mask=0;
    const targets=s.drones.filter(d=>d.alive&&Math.hypot(d.x-x,d.z-z)<9);
    const ref=form==='robot'?4.45:2.72;
    const score=(d:typeof targets[number])=>Math.hypot(d.x-x,d.z-z)+Math.abs(d.y-ref)*1.46;
    const aimed=move==='scissor'?targets.find(d=>d.id===s.signatureTactics.sharkTrace?.id):
      move==='gauntlet'?targets.find(d=>d.id===s.lockedTargetId):targets.sort((a,b)=>score(a)-score(b))[0];
    const turn=sharkCastTrack(actor,aimed??null,move),seen=new Set<number>();
    while(clock<SHARK_DURATION[move]){
      const r=advanceSharkMove(clock,DT,move,mask);clock=r.clock;mask|=r.bit;
      const f=sampleSharkMove(move,r.u,form,-1),path=sharkWorldTravel(yaw0+turn,f.lateral,f.travel);
      x=clamp(x0+path.x,-5.2,5.2);z=clamp(z0+path.z,-9,14);
      yaw=sharkActionHeading(yaw0,turn,move,r.u)+f.yaw;
      if(move==='gauntlet'&&aimed){
        f.articulation.aimYaw=clamp(selectSharkTrack({x,z,yaw},aimed,.75)*.58,-.57,.57);
        f.articulation.aimPitch=clamp((4.25-aimed.y)*.24,-.40,.35);
      }
      const pose=tick(f.articulation,x,SHARK_NEUTRAL_DEPTH+f.height,z,yaw,f.pitch,f.roll,t);
      let id:number|null=null;
      if(r.beat!==null){
        if(move==='bite'||move==='scissor'||move==='gauntlet')id=resolveSharkAperture(s,aperture(pose.anchors),move);
        else if(move==='saw')id=resolveSharkSawTwist(s,named(pose.anchors,'SharkSawCleaver_',[152,232,304,356]),-1);
      }
      if(move==='weir'&&r.u>=.35&&r.u<=.76){
        const ports=[named(pose.anchors,'SharkAbyssalGillHull_',[58,82,106,130]),named(pose.anchors,'SharkAbyssalGillHull_',[59,83,107,131])];
        const old=new Map(s.bolts.map(b=>[b.id,{p:[b.vx,b.vy,b.vz],d:b.damage}]));
        const ids=slowSharkWeirBolts(s,ports,seen,DT);
        for(const i of ids){
          const b=s.bolts.find(v=>v.id===i)!;
          const previous=old.get(i)!;
          assert.deepEqual([b.vx,b.vy,b.vz],previous.p.map(v=>v*.47));
          assert.equal(b.damage,previous.d);assert.ok(b.active);effects.push(i);
        }
      }
      if(id!==null)effects.push(id);
      stepCombatArena(s,DT,t,x,pose.y,z,false,false,yaw,z);t+=DT;
    }
  }
  rig.dispose();return {s,effects,actor:{x,z,yaw,t}};
}

test('Shark native R and T reach the same ordinary stock drone in a coupled real-rig run',()=>{
  const {s,effects}=ordinaryMovement('vehicle',['bite','scissor']);
  assert.deepEqual(effects,[2,2]);
  assert.equal(s.drones.find(d=>d.id===2)?.hp,63);
  assert.equal(s.drones.find(d=>d.id===2)?.shield,0);
  assert.equal(s.signatureTactics.sharkTrace,null);
});

test('Shark saw reaches stock and applies one-shot yaw debt without HP; gauntlet instead preserves shore depth and wears real visor',()=>{
  const saw=ordinaryMovement('robot',['saw']),grip=ordinaryMovement('robot',['gauntlet']);
  assert.deepEqual(saw.effects,[1]);assert.deepEqual(grip.effects,[1]);
  const a=saw.s.drones.find(d=>d.id===1)!,b=grip.s.drones.find(d=>d.id===1)!;
  assert.equal(a.hp,135);assert.equal(a.shield,25);
  assert.equal(b.hp,135);assert.equal(b.shield,25);
  assert.equal(b.lastHitPartId,'crest_visor');
  assert.equal(b.parts.crest_visor.integrity,b.parts.crest_visor.maxIntegrity-26);
  const clamp=grip.s.signatureTactics.sharkClampedDepth.get(b.id)!;
  assert.ok(clamp.sec>0);
  assert.equal(b.y,clamp.height);
  assert.equal(saw.s.signatureTactics.sharkTwist.get(a.id)?.angle,-.47);
  const plain=structuredClone(saw.s);plain.signatureTactics.sharkTwist.clear();
  const before=saw.s.nextEntityId;let delta=0;
  for(let i=0;i<120&&saw.s.signatureTactics.sharkTwist.has(a.id);i++){
    const {x,z,yaw,t}=saw.actor;
    for(const s of [saw.s,plain])stepCombatArena(s,DT,t+i*DT,x,SHARK_NEUTRAL_DEPTH,z,false,false,yaw,z);
    for(const bolt of saw.s.bolts.filter(b=>b.id>=before)){
      const neutral=plain.bolts.find(x=>x.id===bolt.id);
      if(!neutral)continue;
      const angle=Math.atan2(bolt.vx,bolt.vz)-Math.atan2(neutral.vx,neutral.vz);
      delta=Math.max(delta,Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle))));
    }
  }
  assert.ok(!saw.s.signatureTactics.sharkTwist.has(a.id)&&Math.abs(delta-.47)<.001,'ordinary next shot skews once, not merely timer expired');
});

test('Shark full-size working gill openings catch ordinary real bolts in both forms',()=>{
  assert.ok(ordinaryMovement('vehicle',['weir'],2.15).effects.includes(5));
  assert.ok(ordinaryMovement('robot',['weir'],1.9).effects.includes(4));
});
