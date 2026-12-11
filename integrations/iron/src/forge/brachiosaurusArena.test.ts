import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {advanceBrachioMove,brachioMoveGate,isBrachioViewportKey,newBrachioDrive,sampleBrachioIdle,sampleBrachioMove,stepBrachioDrive,validBrachioLock,
  type BrachioForm,type BrachioMove} from './brachiosaurusActions';
import {resolveBrachioBeat,settleBrachioGeometry,type BrachioAction,type BrachioSight} from '../engine/brachiosaurusMatch';
import {createCombatArenaState,resetCombatArena,stepCombatArena} from '../engine/cybertronCombatEngine';
import {sampleBrachioPortrait} from './brachiosaurusCamera';

type Cmd={at:number;move?:BrachioMove;turn?:number;forward?:number;aim?:number;pitch?:number;high?:boolean};
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const rad=(a:number)=>a*Math.PI/180;
const base={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};
export function replayBrachio(form:BrachioForm,entries:Cmd[],until:number, debug=false, seedEnergy?:number){
 const scene=new Group(),rig=createCybertronForge514Rig(true,Number(form==='robot'),'j_brachiosaurus');
 const state=createCombatArenaState();resetCombatArena(state,0,0,false);
 if(seedEnergy!==undefined)state.overdrive01=seedEnergy; // isolated proof of reachable robot branch, not an earned-meter claim
 scene.add(rig.root);
 let drive=newBrachioDrive(),lock:BrachioSight|null=null,a:BrachioAction|null=null,forward=0,turn=0,side:-1|1=1,high=true,entry=0,y=0;
 const news=[],accepts=[],rejects=[],hits=[],camera=[];
 const memo:{current:{key:string;ground:NonNullable<ReturnType<typeof settleBrachioGeometry>>}|null}={current:null};
 try{
  for(let i=0;i<Math.ceil(until*60);i++){
    const now=i*base.dt;
    while(entry<entries.length&&entries[entry].at<=now+1e-8){
     const e=entries[entry++];
     if(e.turn!==undefined){turn=e.turn;if(turn!==0)side=turn<0?1:-1;}
     if(e.forward!==undefined)forward=e.forward;
     if(!e.move)continue;
     const gate=brachioMoveGate(e.move,false,true,drive.speed,validBrachioLock(lock,form,high,drive,now),state.overdrive01);
     if(gate||a){rejects.push({m:e.move,at:now,reason:gate??'busy'});continue;}
     const stored=e.move==='press'||e.move==='indexed'?lock:null;
     if(e.move==='indexed')state.overdrive01=0;
     a={move:e.move,form,high,side,t:0,i:0,combat:true,x:drive.x,z:drive.z,yaw:drive.yaw,
      aim:stored?.aim??rad(e.aim??0),pitch:stored?.pitch??rad(-(e.pitch??-12)),hit:new Set()};
     accepts.push({move:e.move,sec:now});
    }
    if(lock&&!validBrachioLock(lock,form,high,drive,now))lock=null;
    const tick=a&&advanceBrachioMove(a.move,a.t,base.dt,a.i);
    const sm=a&&tick&&sampleBrachioMove(a.move,form,a.side,a.high,tick.u,a.aim,a.pitch);
    if(a&&sm&&tick){
     a.t=tick.t;
     drive={...drive,speed:0,x:clamp(a.x+Math.sin(a.yaw)*sm.travel,-6.6,6.6),z:clamp(a.z+Math.cos(a.yaw)*sm.travel,-13,18)};
    }else drive=stepBrachioDrive(drive,form,forward,turn,base.dt);
    scene.position.set(drive.x,y,drive.z);scene.rotation.y=drive.yaw;scene.updateMatrixWorld(true);
    const pose=sm?.pose??sampleBrachioIdle(form,high,side,drive);pose.sample=tick?.beat??false;
    // Identical stationary rig bytes are reused; arena drones and bolts still tick at every 60-Hz frame.
    const rest=!a&&drive.speed===0?`${drive.x}/${drive.z}/${drive.yaw}/${high}/${side}`:null;
    let ground:NonNullable<ReturnType<typeof settleBrachioGeometry>>;
    if(rest!==null&&memo.current?.key===rest)ground=memo.current.ground;
    else{
     rig.update(Number(form==='robot'),{...base,elapsedSec:now,signatureArticulation:pose});
     ground=settleBrachioGeometry(rig.getBrachioGeometry())!;y+=ground.dy;
     memo.current=rest===null?null:{key:rest,ground};
    }
    const g=rig.getBrachioGeometry();
    if(a&&tick?.beat){
     const beat=resolveBrachioBeat({a,g,geometry:ground,time:now,state,drive,lock});
     lock=beat.lock;
     news.push({move:a.move,at:now,root:[drive.x,y,drive.z],heading:drive.yaw,
      pads:g.pads.map(p=>p+ground.dy),line:beat.line,hit:beat.hit?.id,status:beat.status,
      ...(debug?{targets:state.drones.map(d=>[d.id,d.x,d.y,d.z]),probes:g.head.slice(0,1).map(ground.shift),mouth:ground.mouth,foot:state.drones.map(d=>{const sample=(side<0?g.left:g.right).map(ground.shift);return [d.id,...(sample.reduce((a,x)=>Math.hypot(d.x-x[0],d.y-x[1],d.z-x[2])<Math.hypot(d.x-a[0],d.y-a[1],d.z-a[2])?x:a,[1e6,1e6,1e6]))]})}:{})});
     if(beat.hit){
      hits.push({move:a.move,id:beat.hit.id,at:now,phase:tick.u,meter:state.overdrive01});
      if(a.move==='press'){
       const cue={...beat.hit,time:now,form,heading:drive.yaw},view=sampleBrachioPortrait(cue,{...g,hull:ground.hull},now+.22,9/16,false,false)!;
       const cam=new PerspectiveCamera(view.fov,9/16,.05,100);
       cam.position.fromArray(view.position);cam.lookAt(new Vector3(...view.target));cam.updateMatrixWorld(true);
       const points=[...ground.hull.flatMap(b=>{
        const x=[];for(let i=0;i<8;i++)x.push(new Vector3(...b.min.map((v,k)=>i&(1<<k)?b.max[k]:v) as [number,number,number]));return x;
       }),new Vector3(...cue.at),new Vector3(...cue.point)];
       const ndc=Math.max(...points.map(p=>{const q=p.project(cam);return Math.max(Math.abs(q.x),Math.abs(q.y));}));
       camera.push({ndc,weight:view.weight,manual:sampleBrachioPortrait(cue,g,now+.22,9/16,true,false),
        reduced:sampleBrachioPortrait(cue,g,now+.22,9/16,false,true),late:sampleBrachioPortrait(cue,g,now+1.24,9/16,false,false)});
      }
     }
    }
    if(a&&tick?.done){if(a.move==='low'||a.move==='high'){high=a.move==='high';lock=null;}a=null;}
    stepCombatArena(state,base.dt,now,drive.x,y,drive.z,false,false,drive.yaw,drive.z,false,undefined,
     false,undefined,undefined,undefined,undefined,undefined,ground.hull);
  }
  return {news,accepts,rejects,hits,camera,meter:state.overdrive01,playerShield:state.playerShield};
 }finally{rig.dispose();}
}
if(process.env.BRACHIO_DEBUG==='1'){
 const cmds=JSON.parse(process.env.BRACHIO_CMDS??'[]') as Cmd[];
 console.log(JSON.stringify(replayBrachio((process.env.BRACHIO_FORM??'beast') as BrachioForm,cmds,Number(process.env.BRACHIO_DUR??4),true,process.env.BRACHIO_SEED?+process.env.BRACHIO_SEED:undefined)));
}

test('Brachiosaurus grounds against real world vertices; wrong stance or no R never activates T',()=>{
 assert.ok(brachioMoveGate('press',false,true,0,false,100));
 assert.ok(brachioMoveGate('survey',false,true,.36,false,100));
 assert.ok(brachioMoveGate('indexed',false,true,0,true,99.9));
 assert.equal(brachioMoveGate('indexed',false,true,0,true,100),null);
 const invalid=replayBrachio('robot',[{at:.1,move:'press'}],.2);
 assert.equal(invalid.rejects[0]?.m,'press');
 assert.deepEqual(invalid.hits,[]);
});

const beastT:Cmd[]=[{at:0,turn:1},{at:.82,turn:0},{at:.90,move:'survey'},{at:1.93,move:'press'}];
const robotT:Cmd[]=[{at:0,turn:1},{at:.83,turn:0},{at:.92,move:'survey',aim:-12,pitch:-13},{at:1.95,move:'press'}];
test('ordinary ground R/T has a true hit and a true miss in each form, under the same shared resolver and fixed pose',()=>{
 const beast=replayBrachio('beast',beastT,3.47),robot=replayBrachio('robot',robotT,3.5);
 assert.deepEqual(beast.hits.map(h=>[h.move,h.id,h.phase]),[['press',1,.63]]);
 assert.deepEqual(robot.hits.map(h=>[h.move,h.id,h.phase]),[['press',2,.63]]);
 assert.ok(beast.news[1].pads.slice(0,4).every(v=>Math.abs(v-.022)<1e-7));
 assert.ok(robot.news[1].pads.slice(2,5).every(v=>v>=.0219&&v<.060));
 const wrongBeast=[...beastT.slice(2)],wrongRobot=robotT.map(p=>p.move==='survey'?{...p,aim:+12}:p);
 for(const [form,negative] of [['beast',wrongBeast],['robot',wrongRobot]] as const){
  const sample=replayBrachio(form,negative,3.42);
  assert.equal(sample.news.length,2);assert.deepEqual(sample.hits,[]);
  assert.deepEqual(sample.camera,[]);assert.equal(sample.meter,25);
 }
 for(const a of [beast,robot]){
  const s=a.camera[0];assert.ok(s.ndc<.78);assert.ok(s.weight>.95);
  assert.equal(s.manual,null);assert.equal(s.reduced,null);assert.equal(s.late,null);
 }
});

test('ordinary F and grounded X use different physical witnesses; Beast earns O without a seeded meter',()=>{
 const beastX:Cmd[]=[{at:0,turn:1},{at:.32,turn:0},{at:1.42,move:'step'}];
 const robotX:Cmd[]=[{at:0,turn:1},{at:.54,turn:0},{at:.62,move:'step'}];
 const robotF:Cmd[]=[{at:0,turn:1},{at:.83,turn:0},{at:2.40,move:'bump',aim:-12,pitch:-13}];
 const hits=(form:BrachioForm,args:Cmd[],until:number)=>replayBrachio(form,args,until).hits.map(h=>h.id);
 assert.deepEqual(hits('beast',beastX,2.35),[3]);
 assert.deepEqual(hits('robot',robotX,1.9),[2]);
 assert.deepEqual(hits('robot',robotF,3.15),[2]);
 assert.deepEqual(hits('beast',beastX.slice(2),2.35),[]);
 assert.deepEqual(hits('robot',robotX.slice(2),1.9),[]);
 assert.deepEqual(hits('robot',robotF.map(p=>p.move?{...p,aim:12}:p),3.15),[]);
 const route:Cmd[]=[
  ...beastT.slice(0,2),...([.90,1.87,2.85,3.83].map(at=>({at,move:'bump'} as const))),
  {at:4.85,move:'survey'},{at:5.85,move:'indexed'},
 ];
 const shot=replayBrachio('beast',route,7.31);
 assert.deepEqual(shot.hits.map(({move,id,meter})=>[move,id,meter]),
  [['bump',1,54],['bump',1,68],['bump',1,96],['bump',1,100],['indexed',1,32]]);
 assert.equal(shot.news.filter(n=>n.move==='indexed').length,2);
 assert.ok(shot.news[6].status);
 const noR=replayBrachio('beast',route.filter(r=>r.move!=='survey'),6);
 assert.equal(noR.meter,100);assert.equal(noR.rejects.at(-1)?.m,'indexed');
});

test('mode change, ordinary body turn and back steps cannot keep older marks or confer generic guard',()=>{
 for(const form of ['beast','robot'] as const){
  const cast=replayBrachio(form,[{at:0,move:'survey'},{at:1,move:'low'},{at:2,move:'press'},{at:2.1,move:'brace'},{at:3.2,move:'back'}],4.45);
  assert.deepEqual(cast.accepts.map(a=>a.move),['survey','low','brace','back']);
  assert.deepEqual(cast.hits,[]);
  assert.ok(cast.playerShield<100,'incoming ordinary damage still applies, including while braced');
  const invalidated=replayBrachio(form,[{at:0,move:'survey'},{at:1,turn:-1},{at:1.35,turn:0},{at:1.5,move:'press'}],1.6);
  assert.equal(invalidated.rejects[0]?.m,'press');
 }
});

test('native Brachio keys are not re-dispatched by the root; Robot O is reachable in a seeded stock scene',()=>{
 for(const c of ['KeyR','KeyT','KeyF','KeyX','KeyU','KeyV','KeyB','KeyJ','KeyG','KeyO']){
  assert.ok(isBrachioViewportKey('cybertron_forge_514','j_brachiosaurus',c));
  assert.equal(isBrachioViewportKey('transformium_glb','j_brachiosaurus',c),false);
  assert.equal(isBrachioViewportKey('cybertron_forge_514','skydragon',c),false);
 }
 assert.equal(isBrachioViewportKey('cybertron_forge_514','j_brachiosaurus','Space'),false);
 const route:Cmd[]=[...robotT.slice(0,3),{at:1.97,move:'indexed'}];
 const live=replayBrachio('robot',route,3.40,false,100);
 assert.deepEqual(live.hits.map(({move,id,phase,meter})=>[move,id,phase,meter]),[['indexed',2,.48,14]]);
 assert.equal(live.news.filter(n=>n.move==='indexed').length,2);
 const noR=replayBrachio('robot',route.filter(r=>r.move!=='survey'),2.1,false,100);
 assert.equal(noR.hits.length,0);assert.equal(noR.meter,100);
});
