import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {advanceBee,beeAim,beeBodyZone,beeGate,beeGround,beePad,beeProbe,beeWorld,BEE_BEATS,BEE_DEMO,BEE_KEYS,BEE_TIMES,
  newBeeDrive,plantBee,sampleBeeDrive,sampleBumblebee,stepBeeDrive,suppressBeeRepeat,type BeeForm,type BeeMove,type BeePlant,type BeeHull,type BeePoint,type BeeSide} from './bumblebeeScoutActions';
import {beeMitts,beeShotIntersectsHull,createCombatArenaState,emitBeeNeedle,resetCombatArena,spendBeeRise,stepCombatArena,updateBeeNeedle} from '../engine/cybertronCombatEngine';
import {beeScoutCameraDirections,sampleBeeScoutCamera} from '../engine/bumblebeeScoutCamera';
import {readFalconAxes} from './falconForgeActions';
import {readRhinoPointers,setRhinoPointerHold,type RhinoPointerHolds} from './rhinoForgeActions';
const dt=1/60;
const trial=()=>{const a=createCombatArenaState();resetCombatArena(a,0,0,false);return a;};
const model=getCharacterBlueprints('bumblebee');
test('Bumblebee dispatches 13 discrete inputs but not repeats, key-held steering, or an unrelated role',()=>{
  assert.equal(BEE_KEYS.size,13);
  for(const k of BEE_KEYS){assert.ok(suppressBeeRepeat('bumblebee',k,true));
    assert.equal(suppressBeeRepeat('bumblebee',k,false),false);assert.equal(suppressBeeRepeat('optimus',k,true),false);}
  assert.equal(suppressBeeRepeat('bumblebee','KeyA',true),false);
  const two:RhinoPointerHolds={};setRhinoPointerHold(two,'right',8,true);setRhinoPointerHold(two,'right',9,true);
  setRhinoPointerHold(two,'right',9,false);assert.equal(readFalconAxes(new Set(),readRhinoPointers(two),true).turn,-1);
  setRhinoPointerHold(two,'right',8,false);assert.equal(readFalconAxes(new Set(),readRhinoPointers(two),true).turn,0);
});
test('Bumblebee has real role gates, noncombat forms, and exact single authored beat even under a coarse frame',()=>{
  assert.deepEqual(BEE_DEMO.robot,['probe','switch','exit']);
  assert.deepEqual(BEE_DEMO.vehicle,['probe','heel','exit']);
  for(const m of Object.keys(BEE_TIMES) as BeeMove[]){
    assert.ok(beeGate(m,'robot',false,false,true,0));assert.ok(beeGate(m,'vehicle',true,true,true,9));
  }
  for(const m of ['duck','shot','jab','cross','rise'] as const)assert.ok(beeGate(m,'vehicle',true,false,true,9));
  assert.ok(beeGate('nitro','vehicle',true,false,true,-5));
  assert.ok(beeGate('switch','vehicle',true,false,true,1.64));
  assert.equal(beeGate('switch','vehicle',true,false,true,-2.6),null);
  assert.ok(beeGate('spoiler','robot',true,false,true,9));
  assert.equal(beeGate('cross','robot',true,false,true,0),null);
  for(const [m,expected] of Object.entries(BEE_BEATS) as [BeeMove,number[]][]){
    let at=0;const got=[];
    for(let n=0;n<10&&at<BEE_TIMES[m];n++){const q=advanceBee(at,.74,m,got.length);at=q.t;if(q.beat)got.push(q.u);}
    assert.deepEqual(got,expected);
  }
});
test('Bumblebee high spoiler actually trades signed stopping distance, lateral wash, and net speed',()=>{
  const run=(grip:number)=>{let d=newBeeDrive(),t=0,x=0;
    for(let n=0;n<180;n++){d=stepBeeDrive(d,dt,'vehicle',true,1,.68,grip);x+=d.across;t+=d.rotate;}
    return{d,t,x};
  };
  const low=run(0),high=run(1);
  assert.ok(low.d.speed-high.d.speed>3);
  assert.ok(Math.abs(high.x)<Math.abs(low.x)*.50);
  const a=sampleBumblebee('heel',1,'vehicle',-1,-1,7,0),b=sampleBumblebee('heel',1,'vehicle',-1,-1,7,1);
  assert.ok(a.z-b.z>.50);
  assert.ok(sampleBumblebee('heel',1,'vehicle',-1,-1,-7,1).z<0);
  assert.ok(sampleBumblebee('nitro',.90,'vehicle',1,1,6,0).z>sampleBumblebee('nitro',.90,'vehicle',1,1,6,1).z);
});
test('Bumblebee lead choice switches literal hand, settled foot order and right/left preview without a target mark',()=>{
  assert.equal(sampleBumblebee('jab',.58,'robot',-1,-1,0,0).pose.glove,-1);
  assert.equal(sampleBumblebee('cross',.64,'robot',-1,-1,0,0).pose.glove,1);
  assert.equal(sampleBumblebee('cross',.64,'robot',1,1,0,0).pose.glove,-1);
  const n=sampleBeeDrive(newBeeDrive(),'robot',1,0);
  plantBee(n,null,{x:0,z:0,yaw:0},()=>({x:0,z:0,yaw:0}));
  assert.ok(n.dz[1]>.45&&n.dz[0]<-.45);
  const tap=sampleBumblebee('jab',.91,'robot',-1,-1,0,0,false,undefined,true),miss=sampleBumblebee('jab',.91,'robot',-1,-1,0,0);
  assert.ok(miss.z-tap.z>.70);assert.notDeepEqual(tap.pose.dy,miss.pose.dy);
});
test('Bumblebee uses only actual glove, boot and barrel in robot and four tires in the stowed car',()=>{
  assert.equal(model.length,2480);
  assert.deepEqual(new Set(model.filter(p=>beePad(p,'vehicle')>=0).map(p=>beePad(p,'vehicle'))),new Set([0,1,2,3]));
  assert.equal(model.filter(p=>beePad(p,'robot')===0).length,42);
  assert.equal(model.filter(p=>beePad(p,'robot')===1).length,42);
  const p=sampleBumblebee('cross',.64,'robot',-1,-1,0,0).pose;p.probe='glove';
  assert.ok(model.filter(s=>beeProbe(s,p)).every(s=>s.name.startsWith('BeeBoxerGuardGlove_R_')));
  assert.equal(model.filter(s=>beeProbe(s,p)).length,54);
  p.probe='muzzle';assert.deepEqual(model.filter(s=>beeProbe(s,p)).map(s=>s.name),['BeeWristStingerHandCannon']);
  assert.ok(model.filter(p=>/^Bee(PlasmaStingerBlade_R_Core|WristStingerBlade_)/.test(p.name)).every(p=>p.truckPos[1]>.65));
});
test('Bumblebee vulnerable zones use actual signed space without directional immunity and do not catch gaps',()=>{
  const h:BeeHull[]=[{min:[-1,.5,0],max:[1,1.5,.8]},{min:[-.30,2.5,.25],max:[.30,2.9,.68]}];
  assert.equal(beeShotIntersectsHull([.1,2,2],[.1,2,-1],h),false);
  assert.equal(beeShotIntersectsHull([.1,2.7,2],[.1,2.7,-1],h),true);
  assert.equal(beeShotIntersectsHull([.45,2.7,2],[.45,2.7,-1],h),false);
  assert.equal(beeShotIntersectsHull([.1,1,2],[.1,1,-1],h),true);
});
test('Bumblebee X only changes own recovery after measured glove contact; no enemy or projectile mutation',()=>{
  const a=trial(),d=a.drones[2],actor={x:0,z:0,yaw:0};
  d.x=-.5;d.y=1.7;d.z=2.4;
  const p:BeePoint=[d.x,d.y,d.z];
  assert.equal(beeMitts(a,'jab',[[4,5,6]],2,3,actor,-1),null);
  const snapshot=structuredClone(d);
  assert.equal(beeMitts(a,'jab',[p],1,3,actor,-1),null);
  assert.equal(beeMitts(a,'jab',[p],2,3,actor,-1),d.id);
  assert.deepEqual(d,snapshot);assert.equal(a.overdrive01,37);
  assert.equal(a.signatureTactics.impulses.has(d.id),false);
});
test('Bumblebee F is a finite fixed-axis projectile, chips only live shield, and does not earn on unshielded repeat',()=>{
  const a=trial(),target=a.drones[0];
  target.x=0;target.y=1.9;target.z=.88;target.shield=2;
  for(const d of a.drones.slice(1))d.x+=8;
  const m={origin:[0,1.9,0] as BeePoint,axis:[0,0,1] as BeePoint};
  const wrong=emitBeeNeedle({...m,axis:[1,0,0]})!;
  assert.equal(updateBeeNeedle(a,wrong,.11,0),null);
  const hit=emitBeeNeedle(m)!;
  assert.equal(updateBeeNeedle(a,hit,.11,0),target.id);
  assert.equal(target.hp,target.maxHp);assert.equal(target.shield,0);assert.equal(a.overdrive01,42);
  assert.equal(updateBeeNeedle(a,emitBeeNeedle(m)!,.11,0),null);assert.equal(a.overdrive01,42);
});
test('Bumblebee both-side 9:16 camera returns to one neutral and never seizes manual or reduced perspective',()=>{
  const shots=(side:BeeSide,phase?:number,manual=false,reduced=false)=>{
    const args={yaw:.18,aspect:9/16,phase,side,manual,reduced};
    const dirs=beeScoutCameraDirections(args),corners:BeePoint[]=[];
    for(const x of [-1.7,1.6])for(const y of [0,5])for(const z of [-1,2.4])corners.push([x,y,z]);
    const points=dirs.map(d=>[...corners].sort((a,b)=>d.reduce((p,v,i)=>p+v*(b[i]-a[i]),0))[0]);
    return sampleBeeScoutCamera({...args,points,impact:[0,1.4,4.0]});
  };
  assert.deepEqual(shots(-1,0),shots(1,1));
  assert.deepEqual(shots(-1,.5,false,true),shots(1,0));
  assert.equal(shots(-1,.42,true),null);
  assert.ok(shots(-1,.64)!.weight>.95);
});
type Input={t:number;move:BeeMove;side?:BeeSide;aim?:[number,number]};
const lim=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
function liveBee(initialYaw:number,inputs:Input[],end:number,charge?:number,form:BeeForm='robot'){
  const a=trial(),rig=createCybertronForge514Rig(true,form==='robot'?1:0,'bumblebee'),parent=new Group(),pivot=new Group();
  parent.add(pivot);pivot.add(rig.root);
  const p=form==='robot'?1:0;
  const boxes:(number|null)[]=[];let leaf:BeePlant|null=null,bias=[0,0],lead:BeeSide=-1;
  let x=0,y=0,z=0,yaw=initialYaw,wheel=0;
  type Cast={move:BeeMove;x:number;z:number;yaw:number;clock:number;beat:number;side:BeeSide;aim?:{pitch:number;yaw:number};rebound?:boolean};
  let c:Cast|null=null,pulse:ReturnType<typeof emitBeeNeedle>=null,index=0;
  const created=new Map<number,number[]>(),damage:number[]=[],contacts:{move:BeeMove;id:number;feet:number}[]=[];
  if(charge!==undefined)a.overdrive01=charge;
  for(let n=-24;n<Math.round(end/dt);n++){
    const t=Math.max(0,n*dt),request=inputs[index];
    if(n>=0&&request&&n===Math.round(request.t/dt)){
      assert.equal(c,null);assert.equal(beeGate(request.move,form,true,false,true,0),null);
      if(request.move==='rise')assert.equal(spendBeeRise(a),true);
      c={move:request.move,x,z,yaw,clock:0,beat:0,side:request.side??-1,aim:request.aim?beeAim(...request.aim):undefined};index++;
    }
    const sample=(v:Cast,u:number)=>{
      const b=sampleBumblebee(v.move,u,form,v.side,lead,0,0,false,v.aim,v.rebound),w=beeWorld(v.yaw,b.x,b.z);
      return {...b,x:lim(v.x+w.x,-5.2,5.2),z:lim(v.z+w.z,-9,14),yaw:v.yaw+b.yaw};
    };
    const q=c?advanceBee(c.clock,dt,c.move,c.beat):null;
    const w=c&&q?sample(c,q.u):{x,z,yaw,pose:sampleBeeDrive(newBeeDrive(),form,lead,0)};
    const vx=(w.x-x)/dt,vz=(w.z-z)/dt;
    x=w.x;z=w.z;yaw=w.yaw;
    const pose=w.pose;
    if(c&&q){
      c.clock=q.t;
      if(q.beat){
        c.beat++;
        pose.probe=c.move==='shot'?'muzzle':'glove';
        if(pose.probe==='glove')pose.target=a.drones.filter(d=>d.alive).map(v=>({point:[v.x,v.y,v.z],radius:v.radius+.41}));
      }
    }
    const switched=plantBee(pose,leaf,w,k=>c&&q?sample(c,Math.min(1,q.u+.13+(k===1?.01:.02))):w);
    leaf=switched.state;pose.bias=bias;
    parent.position.set(x,0,z);parent.rotation.y=yaw;pivot.position.y=y;parent.updateMatrixWorld(true);
    wheel+=(vx*Math.sin(yaw)+vz*Math.cos(yaw))*dt/.42;
    rig.update(p,{wheelSpinRad:wheel,steerAngleRad:pose.front,elapsedSec:t,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt,signatureArticulation:pose});
    const s=beeGround(pose,rig.getBeeGeometry(),switched.load,bias)!;
    y+=s.dy;bias=s.next;pivot.position.y=y;parent.updateMatrixWorld(true);
    if(n<0)continue;
    const g=rig.getBeeGeometry();
    if(c&&q?.beat){
      if(c.move==='shot'&&g.muzzle&&s.count>=2)pulse=emitBeeNeedle(g.muzzle);
      if((c.move==='jab'||c.move==='cross'||c.move==='rise')&&pose.glove){
        const id=beeMitts(a,c.move,g.vertices,s.count,t,{x,z,yaw},pose.glove);
        if(id!==null){if(c.move==='jab')c.rebound=true;contacts.push({move:c.move,id,feet:s.count});}
      }
    }
    if(c&&q?.done){if(c.move==='switch'&&form==='robot')lead=c.side;c=null;}
    if(pulse){
      const id=updateBeeNeedle(a,pulse,dt,t);if(id!==null)contacts.push({move:'shot',id,feet:s.count});
      if(pulse.remaining<=0)pulse=null;
    }
    const old=a.playerShield,prev=a.bolts.filter(b=>b.active).map(b=>b.id);
    stepCombatArena(a,dt,t,x,y,z,false,false,yaw,z,false,undefined,false,g.body);
    for(const b of a.bolts)if(!created.has(b.id))created.set(b.id,[b.vx,b.vy,b.vz]);
    if(a.playerShield<old)damage.push(...prev.filter(i=>!a.bolts.some(b=>b.id===i&&b.active)));
  }
  const args={yaw,aspect:9/16,phase:.64,side:1 as const};
  const fit=sampleBeeScoutCamera({...args,points:rig.getBeeProjection(beeScoutCameraDirections(args))});
  rig.dispose();
  return {contacts,energy:a.overdrive01,damage,created,fit,z,yaw,x,alive:a.drones.filter(d=>d.alive).map(d=>[d.id,d.hp,d.shield])};
}
test('Bumblebee actual grounded rear glove touches stock #3 at the chosen heading but not at the wrong heading',()=>{
  const at:Input[]=[{t:0,move:'cross'}];
  const a=liveBee(-1.04,at,1.66),bad=liveBee(-1.32,at,1.66);
  assert.deepEqual(a.contacts,[{move:'cross',id:3,feet:2}]);
  assert.deepEqual(bad.contacts,[]);
  assert.ok(a.fit&&a.fit.position.every(Number.isFinite));
});
test('Bumblebee real left emitter can earn energy in ordinary arena; repeat stops earning at zero shield',()=>{
  const inputs=[0,1.4,2.8,4.2].map((t):Input=>({t,move:'shot',aim:[-7,-22]}));
  const a=liveBee(-.5,inputs,5.52);
  assert.deepEqual(a.contacts.map(b=>b.id),[2,2,2]);
  assert.deepEqual(a.alive.find(b=>b[0]===2),[2,145,0]);
  assert.equal(a.energy,76);
});
test('Bumblebee U ducks under the same already-launched stock #4 without immunity or altered projectile vector',()=>{
  const stay=liveBee(0,[],3.08),switchAt=2.65;
  const duck=liveBee(0,[{t:switchAt,move:'duck',side:-1}],3.08);
  assert.ok(stay.damage.includes(4));assert.equal(duck.damage.includes(4),false);
  assert.ok(duck.created.has(4));assert.deepEqual(duck.created.get(4),stay.created.get(4));
});
test('Bumblebee paid uppercut changes only an actually touched surviving stock drone, wrong heading misses',()=>{
  const input:Input[]=[{t:0,move:'rise',side:-1}];
  const a=liveBee(-.20,input,1.66,100),bad=liveBee(0,input,1.66,100);
  assert.deepEqual(a.contacts,[{move:'rise',id:3,feet:2}]);
  assert.deepEqual(bad.contacts,[]);assert.equal(bad.energy,0);
  assert.ok(a.alive.some(([id,hp])=>id===3&&hp>0&&hp<115));
});

test('Bumblebee measured front-glove X recoils only after actual stock contact; wrong angle stands in forward lane',()=>{
  const input:Input[]=[{t:.65,move:'jab'}];
  const a=liveBee(-.25,input,2.1),bad=liveBee(.10,input,2.1);
  assert.deepEqual(a.contacts,[{move:'jab',id:3,feet:2}]);
  assert.deepEqual(bad.contacts,[]);
  assert.equal(a.energy,37);assert.equal(bad.energy,25);
  assert.ok(a.z<bad.z-.48);
  assert.deepEqual(a.alive.map(d=>d.slice(1)),bad.alive.map(d=>d.slice(1)));
});
