import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {sampleElephantFrame,sampleElephantMarch,initialElephantMarch,stepElephantMarch,shiftElephantMarch,
  ELEPHANT_BEAT,ELEPHANT_DURATION,ELEPHANT_SHOWCASE,gateElephantMove,advanceElephantMove,solveElephantSupport,elephantWorldTravel,
  plantElephantPillars,elephantAnchorPaths,type ElephantPoint,type ElephantPlantState,type ElephantMove,type ElephantForm} from './elephantForgeActions';
import {createCombatArenaState,resetCombatArena,stepCombatArena,resolveElephantContact,resolveElephantPanels,
  spendElephantDoors,resolveSignatureCombat,elephantGateHullDistance} from '../engine/cybertronCombatEngine';
import {elephantGateDirections,sampleElephantGateCamera} from '../engine/elephantGateCamera';
const dt=1/60;
const zoo=()=>{const a=createCombatArenaState();resetCombatArena(a,0,0,false);return a;};
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
test('Mammoth R/T are independent mounted geometry; bad form never substitutes a weapon, no old resolver',()=>{
  assert.deepEqual(ELEPHANT_SHOWCASE,['lever','sidestep','settle']);
  const actor={x:0,y:1.65,z:0,yaw:0,speed:0,form:'vehicle' as const};
  assert.equal(resolveSignatureCombat(zoo(),'b_elephant','R',actor).accepted,false);
  assert.equal(resolveSignatureCombat(zoo(),'b_elephant','T',{...actor,form:'robot'}).accepted,false);
  for(const move of Object.keys(ELEPHANT_DURATION) as ElephantMove[]){
    assert.ok(gateElephantMove(move,'vehicle',true));assert.ok(gateElephantMove(move,'robot',true));
    if(move==='trunk'||move==='withdraw'){
      assert.equal(gateElephantMove(move,'vehicle',false),null);assert.ok(gateElephantMove(move,'robot',false));
    }else if(!ELEPHANT_SHOWCASE.includes(move)){
      assert.equal(gateElephantMove(move,'robot',false),null);assert.ok(gateElephantMove(move,'vehicle',false));
    }
  }
});
test('Mammoth G signed brake, B lower march without turbo, J keeps trailing columns',()=>{
  const backward=sampleElephantFrame('settle',1,'vehicle',-1,false,-2.25),forward=sampleElephantFrame('settle',1,'vehicle',-1,false,4.6);
  assert.ok(backward.forward<-1.1&&forward.forward>2.4);
  assert.equal(sampleElephantFrame('settle',1,'robot',-1,false,0).forward,0);
  for(let i=0;i<=100;i++)assert.ok(sampleElephantFrame('lever',i/100,'vehicle').articulation.lifts.slice(2).every(v=>v===0));
  let m=initialElephantMarch();assert.equal(shiftElephantMarch(m,true),m);
  for(let i=0;i<120;i++)m=stepElephantMarch(m,true,1,dt);
  m.phase=1.9;assert.ok(m.speed>4.4);assert.equal(shiftElephantMarch(m,false),m);
  const b=shiftElephantMarch(m,true),q=sampleElephantMarch(m,'vehicle',-1),qb=sampleElephantMarch(b,'vehicle',-1);
  assert.equal(b.speed,m.speed);assert.equal(b.distance,m.distance);assert.ok(qb.lifts.some((v,i)=>v<q.lifts[i]));
  assert.equal(stepElephantMarch(b,true,1,dt).speed,stepElephantMarch(m,true,1,dt).speed);
});
test('Mammoth physical beats latch briefly once at a coarse frame, even when the arena misses',()=>{
  for(const [move,beat] of Object.entries(ELEPHANT_BEAT) as [ElephantMove,number][]){
    let clock=0,shown=false;const found=[];
    for(let i=0;i<22&&clock<ELEPHANT_DURATION[move];i++){
      const s=advanceElephantMove(clock,.41,move,shown);clock=s.clock;shown||=s.hit;if(s.hit)found.push(s.u);
    }
    assert.deepEqual(found,[beat]);
  }
  const a=zoo();
  assert.equal(resolveElephantContact(a,[[40,1,0],[40,1,1],[40,1,2]],'gate',-1,0,2),null);
  assert.equal(resolveElephantContact(a,[[NaN,1,0],[0,1,1],[0,1,2]],'gate',-1,0,2),null);
});
const strip=(x:number,y:number,z:number):ElephantPoint[]=>[[x-.40,y,z],[x,y,z],[x+.40,y,z]];
const panel=(x:number,y:number,z:number):ElephantPoint[]=>[[x-.45,y+.45,z],[x+.45,y+.45,z],[x+.45,y-.45,z],[x-.45,y-.45,z]];
test('Mammoth R/X/F/T really affect different arena variables, with support and target identity gates',()=>{
  for(const move of ['trunk','gate','hook','catch'] as const){
    const a=zoo(),d=a.drones[0],hp=d.hp,shield=d.shield,angle=d.orbitAngle,height=d.baseHeightY,gap=d.orbitRadius;
    const p=move==='catch'?panel(d.x,d.y,d.z):strip(d.x,d.y,d.z);
    assert.equal(resolveElephantContact(a,p,move,-1,0,1),null);
    assert.equal(resolveElephantContact(a,p,move,-1,0,2,999),null);
    if(move==='gate'){
      assert.equal(resolveElephantContact(a,p,move,-1,0,2,d.id),null);
      assert.equal(resolveElephantContact(a,p,move,-1,0,2,d.id,{vertices:[[d.x,d.y+.71,d.z]],elapsedSec:0}),null);
    }
    assert.equal(resolveElephantContact(a,p,move,-1,0,2,d.id,
      move==='gate'?{vertices:[[d.x,d.y,d.z]],elapsedSec:0}:undefined),d.id);
    if(move==='trunk'){assert.equal(d.orbitAngle,angle-1.02);assert.equal(d.orbitRadius,gap);}
    if(move==='hook')assert.equal(d.orbitRadius,gap+1.27);
    if(move==='catch')assert.equal(d.baseHeightY,height+.70);
    if(move==='gate')assert.ok(d.hp+d.shield<hp+shield);
    else assert.deepEqual([d.hp,d.shield],[hp,shield]);
  }
});
test('Mammoth armor intersects two finite panels with no invisible center; U attenuates one, O stops one per panel',()=>{
  const a=zoo();
  const bolt=(id:number,x:number)=>({id,x,y:2,z:2.51,vx:0,vy:0,vz:-10,lifeSec:.1,maxLifeSec:2,damage:10,active:true});
  const l=panel(-1.2,2,2),r=panel(1.2,2,2),middle=bolt(121,0),left=bolt(41,-1.2),over=bolt(42,-1.2),right=bolt(78,1.2);
  a.bolts=[middle,left,over,right];
  const used=new Set<number>(),received=new Set<number>();
  assert.deepEqual(resolveElephantPanels(a,[l],.1,false,used,received,1),[]);
  assert.deepEqual(resolveElephantPanels(a,[l],.1,false,used,received,2),[41]);
  assert.ok(left.active&&left.damage===4.5&&over.damage===10);
  assert.deepEqual(resolveElephantPanels(a,[l],.1,false,used,received,2),[]);
  a.overdrive01=99;assert.equal(spendElephantDoors(a),false);
  a.overdrive01=100;assert.equal(spendElephantDoors(a),true);
  assert.deepEqual(resolveElephantPanels(a,[l,r],.1,true,new Set(),received,2),[42,78]);
  assert.ok(middle.active&&middle.damage===10&&!over.active&&!right.active);
});
test('Mammoth V foot-world marks hold continuously on contact through an oblique side-step',()=>{
  for(const form of ['vehicle','robot'] as const){
    let old:ElephantPlantState|null=null;const first=form==='robot'?2:0;
    const previous:number[][]=[];let count=0,delta=0;
    const yaw=.32,side=-1,pose=(u:number)=>sampleElephantFrame('sidestep',u,form,side);
    const locate=(u:number)=>{const f=pose(u);return elephantWorldTravel(yaw,f.lateral,f.forward);};
    for(let i=0;i<=100;i++){
      const f=pose(i/100),root=locate(i/100);
      const q=plantElephantPillars(f.articulation,old,{...root,dt,yaw,dx:root.x-(old?.x??root.x),dz:root.z-(old?.z??root.z),landing:locate});
      for(let j=first;j<4;j++){
        const m=q.state.marks[j];
        if(q.anchored[j]&&previous[j]?.[2]===1){count++;delta=Math.max(delta,Math.hypot(m.x-previous[j][0],m.z-previous[j][1]));}
        previous[j]=[m.x,m.z,q.anchored[j]?1:0];
      }
      old=q.state;
    }
    assert.ok(count>30);assert.ok(delta<1e-12);
  }
});
function exactRig(form:ElephantForm,yaw=0){
  const parent=new Group(),pivot=new Group(),p=form==='robot'?1:0,rig=createCybertronForge514Rig(true,p,'b_elephant');
  parent.add(pivot);pivot.add(rig.root);
  let floor=0,pads:number[]=[],plant:ElephantPlantState|null=null;
  const sample=(move:ElephantMove,u:number,worldSec:number,blade=false)=>{
    const f=sampleElephantFrame(move,u,form,-1);
    const path=elephantWorldTravel(yaw,f.lateral,f.forward);
    const state=plantElephantPillars(f.articulation,plant,{...path,yaw,dx:path.x-(plant?.x??0),dz:path.z-(plant?.z??0),dt,
      landing:u=>{const q=sampleElephantFrame(move,u,form,-1);return elephantWorldTravel(yaw,q.lateral,q.forward);}});
    plant=state.state;f.articulation.bias=pads;f.articulation.probeBlade=blade;
    parent.position.set(path.x,0,path.z);parent.rotation.y=yaw;pivot.position.y=floor;pivot.rotation.set(f.pitch,0,f.roll);
    rig.update(p,{...dyn,elapsedSec:worldSec,signatureArticulation:f.articulation});
    const next=solveElephantSupport(f.articulation,rig.getElephantPads(),pads,state.anchored,floor);
    if(next){floor+=next.dy;pads=next.pads;pivot.position.y=floor;}
    return {anchors:rig.getElephantForgeAnchors(),support:next?.contacts??0,...path,floor};
  };
  const warm=()=>{for(let i=0;i<27;i++)sample('settle',0,i*dt);};
  return {sample,rig,warm};
}
test('Mammoth R real named rig and ordinary unmodified stock target' ,()=>{
  const f=exactRig('vehicle');f.warm();const a=zoo();
  let clock=0,latched=false,hit:number|null=null;const before=a.drones.map(d=>[d.orbitAngle,d.hp,d.shield]);
  for(let i=1;i<=123;i++){
    const t=advanceElephantMove(clock,dt,'trunk',latched);clock=t.clock;latched||=t.hit;
    const q=f.sample('trunk',t.u,(i-1)*dt);
    if(t.hit)hit=resolveElephantContact(a,elephantAnchorPaths(q.anchors,'trunk',-1)[0],'trunk',-1,0,q.support);
    stepCombatArena(a,dt,(i-1)*dt,q.x,q.floor,q.z,false,false,0,q.z,false);
  }
  assert.equal(hit,a.drones[2].id);
  assert.deepEqual([a.drones[2].hp,a.drones[2].shield],before[2].slice(1));
  assert.ok(a.drones[2].orbitAngle<before[2][0]-.85);
  f.rig.dispose();
});
test('Mammoth T stock grounded facing is a real blade-to-hull contact; wrong heading and rushing do not qualify',()=>{
  for(const yaw of [-.35,0]){
    const f=exactRig('robot',yaw);f.warm();const a=zoo();
    let clock=0,shown=false,hit:number|null=null,distance=Infinity;
    for(let i=0;i<116;i++){
      const t=advanceElephantMove(clock,dt,'gate',shown);clock=t.clock;shown||=t.hit;
      const sec=i*dt,q=f.sample('gate',t.u,sec,t.hit);
      if(t.hit){
        const vertices=f.rig.getElephantBladeContact();assert.ok(vertices.length>100);
        const blades={vertices,elapsedSec:sec},path=elephantAnchorPaths(q.anchors,'gate',-1)[0];
        distance=elephantGateHullDistance(a.drones[2],vertices,sec);
        assert.equal(resolveElephantContact(a,path,'gate',-1,yaw,1,undefined,blades),null);
        hit=resolveElephantContact(a,path,'gate',-1,yaw,q.support,undefined,blades);
      }
      stepCombatArena(a,dt,sec,q.x,q.floor,q.z,false,false,yaw,q.z,false);
    }
    if(yaw===0){assert.equal(hit,null);assert.ok(distance>.05);}
    else {assert.equal(hit,a.drones[2].id);assert.ok(distance<.05);assert.ok(a.drones[2].hp<115);}
    f.rig.dispose();
  }
});
test('Mammoth T camera composes actual robot hardware 9:16 and returns to common neutral under both sides and reduced mode',()=>{
  const f=exactRig('robot');f.warm();const idle=f.sample('settle',0,0);
  const args={yaw:0,aspect:9/16},wide=f.rig.getElephantSupportPoints(elephantGateDirections(args));
  const neutral=sampleElephantGateCamera({...args,points:wide})!;
  for(const side of [-1,1] as const){
    assert.deepEqual(sampleElephantGateCamera({...args,points:wide,phase:0,side}),neutral);
    assert.deepEqual(sampleElephantGateCamera({...args,points:wide,phase:1,side}),neutral);
    assert.deepEqual(sampleElephantGateCamera({...args,points:wide,phase:.65,side,reduced:true}),neutral);
  }
  assert.equal(sampleElephantGateCamera({...args,points:wide,manual:true}),null);
  let paused=idle;for(let i=0;i<=48;i++)paused=f.sample('gate',i*.65/48,i*dt);
  assert.ok(elephantAnchorPaths(paused.anchors,'gate',-1)[0][2][2]>elephantAnchorPaths(idle.anchors,'gate',-1)[0][2][2]+.8);
  for(const side of [-1,1] as const){
    const opts={...args,side,phase:.65},points=f.rig.getElephantSupportPoints(elephantGateDirections(opts));
    const shot=sampleElephantGateCamera({...opts,points})!,view=new PerspectiveCamera(shot.fov,args.aspect,.1,99);
    view.position.fromArray(shot.position);view.lookAt(...shot.target);view.updateMatrixWorld();assert.ok(shot.weight>.95);
    for(const p of points){const v=new Vector3(...p).project(view);assert.ok(Math.abs(v.x)<.856&&Math.abs(v.y)<.825);}
  }
  f.rig.dispose();
});
