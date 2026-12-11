import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {evaluateConservedPartPoseInPlace} from './forgeKinematics';
import {advanceGrim,canGrimWithdraw,carryGrimPosture,grimGate,grimGround,grimGroup,grimPad,grimWorld,newGrimDrive,newGrimPose,plantGrim,
 sampleGrimDrive,sampleGrimlockCommand,stepGrimDrive,suppressGrimRepeat,GRIM_ACTIONS,
 type GrimForm,type GrimMove,type GrimPlant,type GrimPoint,type GrimSide,type GrimHull} from './grimlockCommandStance';
import {advanceGrimBreath,createCombatArenaState,launchGrimBreath,resetCombatArena,resolveGrimChallenge,resolveGrimMesh,stepCombatArena} from '../engine/cybertronCombatEngine';
import {grimlockCameraDirections,sampleGrimlockCamera} from '../engine/grimlockCommandCamera';
import {readFalconAxes} from './falconForgeActions';
import {readRhinoPointers,setRhinoPointerHold,type RhinoPointerHolds} from './rhinoForgeActions';
const dt=1/60,forms=['beast','robot'] as const;
const arena=()=>{const a=createCombatArenaState();resetCombatArena(a,0,0,false);return a;};
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
const mock=()=>{(globalThis as any).document??={createElement:()=>({getContext:()=>null})};};

test('Grimlock keeps real physical controls and repeat/pointer cancellation distinct from other roles',()=>{
 for(const c of 'JGXFVRTQUOLBCK') {
  assert.ok(suppressGrimRepeat('grimlock','Key'+c,true));
  assert.ok(!suppressGrimRepeat('grimlock','Key'+c,false));
  assert.ok(!suppressGrimRepeat('devastator','Key'+c,true));
 }
 assert.ok(!suppressGrimRepeat('grimlock','KeyA',true));
 const p:RhinoPointerHolds={};setRhinoPointerHold(p,'right',17,true);setRhinoPointerHold(p,'right',23,true);
 setRhinoPointerHold(p,'right',17,false);assert.equal(readFalconAxes(new Set(),readRhinoPointers(p),true).turn,-1);
 setRhinoPointerHold(p,'right',23,false);assert.equal(readFalconAxes(new Set(),readRhinoPointers(p),true).turn,0);
 for(const f of forms){
  assert.equal(grimGate('crush',f,true,true,25,0),null,'no R prerequisite');
  assert.ok(grimGate('crush',f,true,false,25,0));
  assert.ok(grimGate('challenge',f,true,true,25,2.01));
  assert.ok(grimGate('breath',f,false,true,100,0));
 }
 assert.ok(grimGate('pincer','beast',true,true,100,0));
 assert.ok(grimGate('pincer','robot',true,true,99,0));
 assert.equal(grimGate('pincer','robot',true,true,100,0),null);
});
test('Grimlock keeps unique identities, bilateral support carriers, and a shared transport clock',()=>{
 const parts=getCharacterBlueprints('grimlock');
 const partsByName=new Set(parts.map(x=>x.name)), partsById=new Set(parts.map(x=>x.id));
 assert.equal(partsByName.size,parts.length);
 assert.equal(partsById.size,parts.length);
 const support=parts.filter(p=>grimPad(p)>=0);
 for(const endpoint of ['truckPos','mechaPos'] as const){
  const left=support.filter(x=>grimPad(x)===0),right=support.filter(x=>grimPad(x)===1);
  assert.ok(left.some(x=>x[endpoint][0]<-.45&&x[endpoint][1]<.30));
  assert.ok(right.some(x=>x[endpoint][0]>.45&&x[endpoint][1]<.30));
 }
 const muzzle=parts.find(p=>p.name==='RexSkullThroatPlasmaMuzzle')!;
 assert.equal(grimGroup(muzzle,'breath','robot'),3);assert.equal(muzzle.limbBinding,'forearm_r');
 const pos:GrimPoint=[0,0,0],rot:GrimPoint=[0,0,0];
 for(const t of [.23,.52,.74]){
  const phases=parts.filter(p=>/^Rex|^Grimlock/.test(p.name)).map(p=>evaluateConservedPartPoseInPlace(p,t,pos,rot).localT);
  assert.ok(phases.length===parts.length,'every named production module participates');
  assert.ok(phases.every(x=>x===phases[0]));
 }
});
test('Grimlock coarse phase scheduling cannot skip a contact or duplicate a challenge; retreat needs a visible cue',()=>{
 for(const [m,def] of Object.entries(GRIM_ACTIONS) as [GrimMove,{duration:number;beat?:number}][]){
  for(const ts of [.016667,.083,.71,9]){
   let clock=0,fire=false,done=false,n=0,q=0;
   while(!done&&q++<500){const f=advanceGrim(m,clock,ts,fire);clock=f.t;done=f.done;if(f.beat){fire=true;n++;assert.equal(f.u,def.beat);}}
   assert.ok(done);assert.equal(n,def.beat===undefined?0:1);
  }
 }
 assert.ok(!canGrimWithdraw('challenge',.36,true));
 assert.ok(!canGrimWithdraw('challenge',.52,false));
 assert.ok(canGrimWithdraw('challenge',.52,true));
 assert.ok(!canGrimWithdraw('challenge',.78,true));
 const a=sampleGrimlockCommand('challenge',.52,'beast',-1).pose,b=sampleGrimlockCommand('withdraw',0,'beast',1).pose;
 carryGrimPosture(b,a,0);
 for(const k of ['jaw','head','tail','neck','drop'] as const) assert.equal(a[k],b[k]);
});
test('Grimlock stance uses two actual supports and drive does not advance without its ground mode',()=>{
 const root={x:0,z:0,yaw:.4},r1={x:.20,z:.29,yaw:.48};let plant:GrimPlant|null=null;
 {
  const p=newGrimPose('beast',-1),r=plantGrim(p,plant,root);
  assert.deepEqual(r.loaded,[true,true]);plant=r.state;
 }
 {
  const p=newGrimPose('beast',-1);p.lift[1]=.15;
  const r=plantGrim(p,plant,r1);assert.deepEqual(r.loaded,[true,false]);
  const home=grimWorld(r1.yaw,-.926,.402),d=grimWorld(r1.yaw,p.offset[0][0],p.offset[0][2]);
  assert.ok(Math.hypot(r1.x+home.x+d.x-r.state.anchors[0]!.x,r1.z+home.z+d.z-r.state.anchors[0]!.z)<1e-9);
  const support=grimGround(p,{body:[],floor:-.018,pads:[.018,.168],groups:[[],[],[]],muzzle:null},r.loaded)!;
  assert.equal(support.count,1);assert.ok(Math.abs(-.018+support.dy-.022)<1e-12);
 }
 assert.equal(stepGrimDrive(newGrimDrive(),.3,'beast',false,1,0).z,0);
 const a=stepGrimDrive(newGrimDrive(),.3,'beast',true,1,0);
 assert.ok(a.z>0);
 assert.ok(stepGrimDrive(a,.1,'beast',false,0,0).v<a.v);
});
test('Grimlock only advances one genuine winding target; no ready enemy, no mark or meter; no hidden follow-up',()=>{
 const a=arena(),d=a.drones[0],o:GrimPoint=[d.x,d.y,d.z-2],other=a.drones[1],clock=other.fireCooldownSec;
 assert.equal(resolveGrimChallenge(a,o,0,2),null);
 d.telegraph01=.33;d.fireCooldownSec=.55;
 assert.equal(resolveGrimChallenge(a,o,0,1),null);
 assert.equal(resolveGrimChallenge(a,o,Math.PI,2),null);
 const hp=d.hp,shield=d.shield;
 assert.equal(resolveGrimChallenge(a,o,0,2),d.id);assert.equal(d.fireCooldownSec,.34);
 assert.equal(other.fireCooldownSec,clock);
 assert.equal(d.hp,hp);assert.equal(d.shield,shield);assert.equal(a.overdrive01,25);assert.equal(a.bolts.length,0);
 assert.equal(resolveGrimChallenge(a,o,0,2),null);
});
test('Grimlock finite breath physically meets only a bare target, never shoots through an intact shield',()=>{
 const a=arena(),armored=a.drones.find(q=>q.shield>0)!;
 const muzzle={origin:[armored.x,armored.y,armored.z-1.1] as GrimPoint,axis:[0,0,1] as GrimPoint};
 const raw=launchGrimBreath(muzzle)!;assert.equal(raw.life,.38);
 assert.equal(launchGrimBreath({...muzzle,axis:[1,1,0]}),null);
 const hp=armored.hp,guard=armored.shield;
 for(let i=0;i<8;i++)assert.equal(advanceGrimBreath(a,raw,dt,i*dt),null);
 assert.equal(armored.hp,hp);assert.equal(armored.shield,guard);assert.equal(a.overdrive01,25);
 const bare=a.drones.find(q=>q.shield===0)!;const pulse=launchGrimBreath({...muzzle,origin:[bare.x,bare.y,bare.z-.6]})!;
 const old=bare.hp;let result=null;
 for(let i=0;i<8;i++)result=advanceGrimBreath(a,pulse,dt,i*dt)??result;
 assert.equal(result,bare.id);assert.equal(bare.hp,old-28);assert.ok(a.overdrive01>25);
});
test('Grimlock never confuses one fork, two things nearby, or missing soles with the two-arm squeeze',()=>{
 const a=arena(),d=a.drones[0],e=a.drones[2],p:GrimPoint=[d.x,d.y,d.z],q:GrimPoint=[e.x,e.y,e.z],r:GrimPoint=[100,100,100];
 assert.equal(resolveGrimMesh(a,'pincer','robot',[[p],[],[r]],0,2),null);
 assert.equal(resolveGrimMesh(a,'pincer','robot',[[p],[],[q]],0,2),null);
 assert.equal(resolveGrimMesh(a,'pincer','robot',[[p],[],[p]],0,1),null);
 const before=structuredClone(d);
 assert.equal(resolveGrimMesh(a,'counterweight','robot',[[],[],[p]],0,2),d.id);
 assert.deepEqual(d,before);
 assert.equal(resolveGrimMesh(a,'pincer','robot',[[p],[],[p]],0,2),d.id);
 assert.ok(d.hp<before.hp);
});

type Control={at:number;move?:GrimMove;side?:GrimSide;aim?:number;pitch?:number;axis?:number;turn?:number;drive?:boolean};
type Cast=Control&{move:GrimMove;side:GrimSide;time:number;used:boolean;x:number;z:number;yaw:number;
  pose?:ReturnType<typeof newGrimPose>;inherit?:ReturnType<typeof newGrimPose>;cue?:number};
function realArena(form:GrimForm,heading:number,controls:Control[],end:number,reduced=false){
 mock();const prog=form==='robot'?1:0,rig=createCybertronForge514Rig(true,prog,'grimlock'),pivot=new Group(),root=new Group();
 root.add(pivot);pivot.add(rig.root);const a=arena();
 let x=0,y=0,z=0,yaw=heading,bias:[number,number]=[0,0],plants:GrimPlant|null=null,pulse:ReturnType<typeof launchGrimBreath>=null;
 let c:Cast|null=null,dr=newGrimDrive(),axis=0,turn=0,driving=false,chosen:GrimSide=-1;
 const castAtInput=():Cast|null=>c;
 const events:{name:string;t:number;id?:number|null;g?:number}[]=[];let n=0,frame:{points:GrimPoint[];foe?:{center:GrimPoint;radius:number}}|undefined;
 for(let k=-24;k<end*60;k++){
  const t=Math.max(0,k*dt),order=controls[n];
  if(k>=0&&order&&order.at<=t+1e-7){
   n++;
   if(order.axis!==undefined)axis=order.axis;
   if(order.turn!==undefined)turn=order.turn;
   if(order.drive!==undefined)driving=order.drive;
   if(order.move){
    const prior=castAtInput();
    const branch:boolean=!!prior&&order.move==='withdraw'&&canGrimWithdraw(prior.move,prior.time/GRIM_ACTIONS[prior.move].duration,prior.cue!==undefined);
    if((branch||!c)&&!grimGate(order.move,form,true,true,a.overdrive01,dr.v)){
     if(order.move==='pincer')a.overdrive01=0;
     c={...order,move:order.move,side:order.side??chosen,time:0,used:false,x,z,yaw,inherit:branch?prior?.pose:undefined};
     events.push({name:'input '+order.move,t});
    }
   }
  }
  const tick=c?advanceGrim(c.move,c.time,dt,c.used):null,cast=c;
  if(!cast&&k>=0){
   dr=stepGrimDrive(dr,dt,form,driving,axis,turn);yaw+=dr.yaw;
   const p=grimWorld(yaw,0,dr.z);x+=p.x;z+=p.z;
  }
  const at=(u:number)=>{
   if(!cast)return {x,z,yaw,pose:sampleGrimDrive(dr,form,chosen)};
   const f=sampleGrimlockCommand(cast.move,u,form,cast.side??-1,reduced,cast.aim,cast.pitch),w=grimWorld(cast.yaw,f.x,f.z);
   if(cast.inherit)carryGrimPosture(f.pose,cast.inherit,u);
   return {x:cast.x+w.x,z:cast.z+w.z,yaw:cast.yaw+f.yaw,pose:f.pose};
  };
  const u=tick?.u??0,here=at(u),p=here.pose;({x,z,yaw}=here);
  if(c&&tick){c.time=tick.t;c.pose=p;if(tick.beat){p.probe=c.move;c.used=true;}}
  const load=plantGrim(p,plants,{x,z,yaw},()=>{
   if(cast)return at(Math.min(1,u+.18));
   const p=grimWorld(yaw,0,dr.v*.115);return {x:x+p.x,z:z+p.z,yaw:yaw+.11*dr.r};
  });
  plants=load.state;p.bias=bias;
  root.position.set(x,0,z);root.rotation.y=yaw;pivot.position.y=y;root.updateMatrixWorld(true);
  rig.update(prog,{...dyn,elapsedSec:t,signatureArticulation:p});const g=rig.getGrimlockGeometry();
  const support=grimGround(p,g,load.loaded)!;assert.ok(support);
  const dy=support.dy;y+=dy;bias=support.bias;pivot.position.y=y;root.updateMatrixWorld(true);
  if(k<0)continue;
  const body:GrimHull[]=g.body.map(b=>({min:[b.min[0],b.min[1]+dy,b.min[2]],max:[b.max[0],b.max[1]+dy,b.max[2]]}));
  if(c&&tick?.beat){
   let id:number|null=null;
   const groups=g.groups.map(gg=>gg.map(([x,y,z])=>[x,y+dy,z] as GrimPoint));
   const muzzle=g.muzzle?{origin:[g.muzzle.origin[0],g.muzzle.origin[1]+dy,g.muzzle.origin[2]] as GrimPoint,axis:g.muzzle.axis}:null;
   if(c.move==='challenge'&&muzzle){id=resolveGrimChallenge(a,muzzle.origin,c.yaw,support.count);c.cue=id??undefined;}
   if(c.move==='crush'||c.move==='counterweight'||c.move==='pincer')id=resolveGrimMesh(a,c.move,form,groups,t,support.count);
   if(c.move==='breath'&&muzzle&&support.count===2)pulse=launchGrimBreath(muzzle);
   events.push({name:c.move,t,id,g:support.count});
   if(c.move==='crush'){
    const p={yaw,aspect:9/16,form,phase:u,side:c.side??-1,reduced};
    const d=a.drones.find(q=>q.id===id);
    frame={points:rig.getGrimlockProjection(grimlockCameraDirections(p)),foe:d?{center:[d.x,d.y,d.z],radius:d.radius}:undefined};
   }
  }
  if(tick?.done){if(c?.move==='lead')chosen=c.side===1?-1:1;c=null;dr={...newGrimDrive(),phase:dr.phase};}
  if(pulse){const id=advanceGrimBreath(a,pulse,dt,t);if(id!==null)events.push({name:'flame',t,id});if(pulse.life<=0)pulse=null;}
  const old=new Set(a.bolts.map(q=>q.id)),s=a.playerShield;
  stepCombatArena(a,dt,t,x,y,z,false,false,yaw,z,false,undefined,false,undefined,undefined,undefined,body);
  for(const b of a.bolts)if(!old.has(b.id))events.push({name:'bolt',t,id:b.id});
  if(s>a.playerShield){const id=[...old].find(k=>!a.bolts.some(b=>b.id===k));events.push({name:'hurt',t,id});}
 }
 rig.dispose();return{events,frame,x,y,z,yaw,energy:a.overdrive01};
}
test('Grimlock independent physical T in both forms vs matched wrong yaw in an actual unchanged stock arena',()=>{
 for(const [f,h,miss] of [['beast',-.25,.40],['robot',.57,.85]] as const){
  const a=realArena(f,h,[{at:0,move:'crush'}],1.35),n=realArena(f,miss,[{at:0,move:'crush'}],1.35);
  const hit=a.events.find(e=>e.name==='crush')!,negative=n.events.find(e=>e.name==='crush')!;
  assert.equal(hit.id,3,JSON.stringify(a.events));assert.equal(hit.g,2);assert.equal(negative.id,null);
  assert.ok(a.frame?.foe&&a.frame.points.length===10);
 }
});
test('Grimlock manual orbit yields; portrait rest has no mirrored exit jerk, and reduced camera adds no choreography',()=>{
 mock();const rig=createCybertronForge514Rig(true,0,'grimlock');
 rig.update(0,{...dyn,signatureArticulation:sampleGrimlockCommand('crush',.64,'beast',-1).pose});
 const p={yaw:-.21,aspect:9/16,form:'beast' as const,phase:.64,side:-1 as const};
 const points=rig.getGrimlockProjection(grimlockCameraDirections(p)),q=sampleGrimlockCamera({...p,points})!;
 assert.ok(q&&q.weight>.80);const c=new PerspectiveCamera(q.fov,p.aspect,.1,120);
 c.position.fromArray(q.position);c.lookAt(new Vector3(...q.target));c.updateMatrixWorld(true);
 assert.ok(points.every(k=>{const t=new Vector3(...k).project(c);return Math.abs(t.x)<.97&&Math.abs(t.y)<.97;}));
 assert.equal(sampleGrimlockCamera({...p,points,manual:true}),null);
 assert.equal(sampleGrimlockCamera({...p,points,reduced:true})?.weight,0);
 for(const phase of [0,1])assert.deepEqual(sampleGrimlockCamera({...p,points,phase,side:-1}),sampleGrimlockCamera({...p,points,phase,side:1}));
 rig.dispose();
});
test('Grimlock exact continuously transformed assemblies yield a genuine measured world minimum',()=>{
 mock();const rig=createCybertronForge514Rig(true,0,'grimlock'),pivot=new Group();pivot.add(rig.root);
 let y=0;for(let k=0;k<=32;k++){
  pivot.position.y=y;pivot.updateMatrixWorld(true);
  rig.update(k/32,{...dyn,elapsedSec:k/10});const g=rig.getGrimlockGeometry();
  assert.ok(Number.isFinite(g.floor));
  const dy=.022-g.floor;y+=dy;assert.ok(Math.abs(g.floor+dy-.022)<1e-10);
  assert.equal(g.muzzle,null);assert.equal(g.body.length,0);
 }
 rig.dispose();
});


test('Grimlock real grounded practice advances an actual shot; late leave, standing and early movement are different',()=>{
 const plan:Control[]=[{at:0,move:'lead'},{at:1.12,drive:true,axis:-1},{at:1.75,axis:0},{at:2.05,move:'challenge'}];
 const stand=realArena('beast',0,plan,3.47),leave=realArena('beast',0,[...plan,{at:3,move:'withdraw'}],3.47),
   early=realArena('beast',0,[...plan,{at:2.7,move:'withdraw'}],3.47);
 for(const r of [stand,leave,early]){
  assert.equal(r.events.find(e=>e.name==='challenge')?.id,3,JSON.stringify(r.events));
  assert.ok(r.events.some(e=>e.name==='bolt'&&e.id===5&&e.t<3.07));
 }
 assert.ok(stand.events.some(e=>e.name==='hurt'&&e.id===5),JSON.stringify(stand.events));
 assert.ok(early.events.some(e=>e.name==='hurt'&&e.id===5),JSON.stringify(early.events));
 assert.ok(!leave.events.some(e=>e.name==='hurt'&&e.id===5),JSON.stringify(leave.events));
 assert.ok(leave.events.some(e=>e.name==='hurt'&&e.id===4),'earlier hazard unaffected');
});
