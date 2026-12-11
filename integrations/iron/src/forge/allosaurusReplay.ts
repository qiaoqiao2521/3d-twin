/** Run stock arena, original open-loop player actions and exact live rig geometry at 60 Hz. */
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {insideAlloClosure,driveAllo,gateAllo,idleAllo,poseAllo,restAllo,tickAllo,ALLO_MOVES,type AlloForm,type AlloMove,type AlloSide} from './allosaurusActions';
import {finishAlloBeat,placeAllo,coverAlloBolt,liveAlloCatch,type AlloCast} from '../engine/allosaurusMatch';
import {createCombatArenaState,resetCombatArena,stepCombatArena} from '../engine/cybertronCombatEngine';
import {alloPortrait,type AlloCue} from './allosaurusCamera';
export interface AlloInput{at:number;key?:AlloMove|'answer';forward?:number;turn?:number;swapSide?:boolean;}
const clip=(d:number,a:number,b:number)=>Math.max(a,Math.min(b,d)),dt=1/60;
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
const carryAt=(m:AlloCast|null,reduced?:boolean)=>m?poseAllo(m.move,m.form,m.side,m.high,m.time/ALLO_MOVES[m.move].duration,m.carry,reduced).pose:null;
export function replayAllo(form:AlloForm,inputs:readonly AlloInput[],until:number,opt:{debug?:boolean;seed?:number;reduced?:boolean}={}){
 const arena=createCombatArenaState();resetCombatArena(arena,0,0,false);
 if(opt.seed!==undefined)arena.overdrive01=opt.seed;
 const root=new Group(),rig=createCybertronForge514Rig(true,Number(form==='robot'),'j_allosaurus');root.add(rig.root);
 let d=restAllo(),y=0,side:AlloSide=-1,high=false,fwd=0,turn=0,i=0,c:AlloCast|null=null,prior='';
 const cache:{last:ReturnType<typeof placeAllo>}={last:null};
 const accepts=[],rejects=[],hits=[],beats=[],guard=[],cuts=[],closures:number[]=[],tracking:unknown[]=[];
 try{
  for(let j=0;j<Math.ceil(until*60);j++){
   const sec=j*dt;
   while(i<inputs.length&&inputs[i].at<=sec+1e-8){
    const e=inputs[i++];
    if(e.forward!==undefined)fwd=e.forward;
    if(e.turn!==undefined){turn=e.turn;if(turn)side=turn>0?-1:1;}
    if(e.swapSide&&!c)side=side===1?-1:1;
    if(!e.key)continue;
    const m=e.key;let attack=AlloMoveOrNull(m),activeSide=side,carry=null;
    if(m==='answer'){
     if(!c||!liveAlloCatch(c,rig.getAllosaurusGeometry(),cache.last,arena,sec)){
      rejects.push({key:m,sec,why:'没有活的扣口接触'});continue;
     }
     attack='counter';activeSide=c.side;
     carry=poseAllo('catch',form,c.side,c.high,c.time/ALLO_MOVES.catch.duration,c.carry,opt.reduced).pose;
    }
    if(m==='cover')carry=carryAt(c,opt.reduced);
    if(!attack)continue;
    if(m==='counter'){rejects.push({key:m,sec,why:'改用 T'});continue;}
    const blocked=gateAllo(attack,false,true,d.speed,arena.overdrive01);
    if(blocked||c&&m!=='answer'&&m!=='cover'){rejects.push({key:m,sec,why:blocked??'busy'});continue;}
    if(attack==='finish')arena.overdrive01=0;
    c={move:attack,form,side:activeSide,high,origin:{...d},time:0,beat:0,combat:true,carry,hit:new Set(),coverUsed:false};
    accepts.push({key:attack,sec,side:activeSide});
   }
   const t=c&&tickAllo(c.move,c.time,dt,c.beat),m=c&&t&&poseAllo(c.move,form,c.side,c.high,t.u,c.carry,opt.reduced);
   if(c&&t&&m){
    c.time=t.time;
    const h=c.origin.yaw;
    d={...c.origin,x:clip(c.origin.x+Math.cos(h)*m.x+Math.sin(h)*m.z,-6.6,6.6),
     z:clip(c.origin.z+Math.cos(h)*m.z-Math.sin(h)*m.x,-13,18),travel:c.origin.travel+Math.hypot(m.x,m.z)*Math.sign(m.z),speed:0};
   }else d=driveAllo(d,form,fwd,turn,dt);
   const pose=m?.pose??idleAllo(form,side,high,d);pose.sample=t?.beat??false;
   root.position.set(d.x,y,d.z);root.rotation.y=d.yaw;root.updateMatrixWorld(true);
   const key=!c&&d.speed===0?`${d.x}/${d.z}/${d.yaw}/${side}/${high}`:'';
   if(!key||key!==prior||!cache.last){
    rig.update(Number(form==='robot'),{...dyn,elapsedSec:sec,signatureArticulation:pose});
    cache.last=placeAllo(rig.getAllosaurusGeometry());if(cache.last)y+=cache.last.y;
    prior=key;
   }
   const g=rig.getAllosaurusGeometry(),ground=cache.last!;
   if(opt.debug&&c?.move==='catch'&&insideAlloClosure(c.time)){
    if(liveAlloCatch(c,g,ground,arena,sec))closures.push(sec);
    if(j%4===0){
     const p=g.closure.map(ground.shift);
     const closest=arena.drones.map(o=>{
      const near=p.reduce<{dist:number,point: number[]|null}>((best,t)=>{
       const d=Math.hypot(t[0]-o.x,t[1]-o.y,t[2]-o.z);
       return d<best.dist?{dist:d,point:t}:best;},{dist:Infinity,point:null});
      return [o.id,[o.x,o.y,o.z],near.dist,near.point];
     });
     tracking.push({sec,n:p.length,pads:ground.pads,d,closest});
    }
   }
   if(c&&t?.beat){
    const q=finishAlloBeat({cast:c,pose,geometry:g,ground,clock:sec,arena});
    const pts=opt.debug?q.points:[];
    beats.push({key:c.move,u:t.u,sec,side:pose.side,pads:ground.pads,why:q.note,
     ...(opt.debug?{body:[d.x,y,d.z,d.yaw],near:arena.drones.filter(o=>o.alive).map(o=>[o.id,o.x,o.y,o.z,pts.reduce((n,v)=>Math.min(n,Math.hypot(v[0]-o.x,v[1]-o.y,v[2]-o.z)),Infinity)]),
       bounds:[0,1,2].map(k=>[Math.min(...pts.map(p=>p[k])),Math.max(...pts.map(p=>p[k]))])}:{})});
    if(q.hit){
     hits.push({key:c.move,sec,u:t.u,id:q.hit.id,meter:arena.overdrive01});
     if(c.move==='counter'){
      const cue:AlloCue={...q.hit,time:sec,form,side:pose.side,yaw:d.yaw};
      const v=alloPortrait(cue,ground.shell,sec+.23,9/16,false,false)!;
      const cam=new PerspectiveCamera(v.fov,9/16,.05,100);cam.position.fromArray(v.eye);cam.lookAt(new Vector3(...v.target));cam.updateMatrixWorld(true);
      const b=ground.shell.flatMap(k=>Array.from({length:8},(_,i)=>new Vector3(...k.min.map((p,j)=>i&(1<<j)?k.max[j]:p) as [number,number,number])));
      const maxNdc=Math.max(...[...b,new Vector3(...q.hit.at),new Vector3(...q.hit.point)].map(p=>{const x=p.project(cam);return Math.max(Math.abs(x.x),Math.abs(x.y));}));
      cuts.push({maxNdc,weight:v.weight,manual:alloPortrait(cue,ground.shell,sec+.23,9/16,true,false),reduced:alloPortrait(cue,ground.shell,sec+.23,9/16,false,true),expired:alloPortrait(cue,ground.shell,sec+1.15,9/16,false,false)});
     }
    }
   }
   if(c&&pose.guard){const id=coverAlloBolt(arena,c,pose,g.cover.map(ground.shift),dt);if(id!==null)guard.push({id,sec});}
   if(c&&t?.done){if(c.move==='raise'||c.move==='lower')high=c.move==='raise';c=null;}
   stepCombatArena(arena,dt,sec,d.x,y,d.z,false,false,d.yaw,d.z,false,undefined,false,undefined,undefined,undefined,undefined,ground.shell);
  }
  return {accepts,rejects,beats,hits,guard,cuts,closures,tracking,high,d,meter:arena.overdrive01,shield:arena.playerShield};
 }finally{rig.dispose();}
}
const AlloMoveOrNull=(m:AlloMove|'answer'):AlloMove|null=>m==='answer'?null:m;
