/** Run stock arena, original open-loop player actions and exact live rig geometry at 60 Hz. */
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {diloBranch,driveDilo,gateDilo,idleDilo,poseDilo,restDilo,tickDilo,DILO_MOVES,type DiloForm,type DiloMove,type DiloSide} from './dilophosaurusActions';
import {finishDiloBeat,placeDilo,screenDiloBolt,type DiloCast} from '../engine/dilophosaurusMatch';
import {createCombatArenaState,resetCombatArena,stepCombatArena} from '../engine/cybertronCombatEngine';
import {diloPortrait,type DiloCue} from './dilophosaurusCamera';
export interface DiloInput{at:number;key?:DiloMove|'answer';forward?:number;turn?:number;swapSide?:boolean;}
const clip=(d:number,a:number,b:number)=>Math.max(a,Math.min(b,d)),dt=1/60;
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
export function replayDilo(form:DiloForm,inputs:readonly DiloInput[],until:number,opt:{debug?:boolean;seed?:number;reduced?:boolean}={}){
 const arena=createCombatArenaState();resetCombatArena(arena,0,0,false);
 if(opt.seed!==undefined)arena.overdrive01=opt.seed;
 const root=new Group(),rig=createCybertronForge514Rig(true,Number(form==='robot'),'j_dilophosaurus');root.add(rig.root);
 let d=restDilo(),y=0,side:DiloSide=-1,high=false,fwd=0,turn=0,i=0,c:DiloCast|null=null,prior='';
 const cache:{last:ReturnType<typeof placeDilo>}={last:null};
 const accepts=[],rejects=[],hits=[],beats=[],guard=[],cuts=[];
 try{
  for(let j=0;j<Math.ceil(until*60);j++){
   const sec=j*dt;
   while(i<inputs.length&&inputs[i].at<=sec+1e-8){
    const e=inputs[i++];
    if(e.forward!==undefined)fwd=e.forward;
    if(e.turn!==undefined){turn=e.turn;if(turn)side=turn>0?-1:1;}
    if(e.swapSide&&!c)side=side===1?-1:1;
    if(!e.key)continue;
    let m=e.key,attack=DiloMoveOrNull(m);
    let activeSide=side,carry=null;
    if(m==='answer'){
     if(c?.move!=='veil'||!(attack=diloBranch(c.time))){
      rejects.push({key:m,sec,why:'必须在 R 正在展开时接早拍或后拍'});continue;
     }
     activeSide=attack==='snap'?c.side:c.side===1?-1:1;
     carry=poseDilo('veil',form,c.side,high,c.time/DILO_MOVES.veil.duration).pose;
    }
    if(!attack)continue;
    if(m==='snap'||m==='cross'){rejects.push({key:m,sec,why:'改用 T'});continue;}
    const blocked=gateDilo(attack,false,true,d.speed,arena.overdrive01);
    if(blocked||c&&m!=='answer'&&m!=='screen'){rejects.push({key:m,sec,why:blocked??'busy'});continue;}
    if(attack==='finale')arena.overdrive01=0;
    c={move:attack,form,side:activeSide,high,origin:{...d},time:0,beat:0,combat:true,carry,hit:new Set(),screenUsed:false};
    accepts.push({key:attack,sec,side:activeSide});
   }
   const t=c&&tickDilo(c.move,c.time,dt,c.beat),m=c&&t&&poseDilo(c.move,form,c.side,c.high,t.u,c.carry,opt.reduced);
   if(c&&t&&m){
    c.time=t.t;
    const h=c.origin.yaw;
    d={...c.origin,x:clip(c.origin.x+Math.cos(h)*m.x+Math.sin(h)*m.z,-6.6,6.6),
     z:clip(c.origin.z+Math.cos(h)*m.z-Math.sin(h)*m.x,-13,18),travel:c.origin.travel+Math.hypot(m.x,m.z)*Math.sign(m.z),speed:0};
   }else d=driveDilo(d,form,fwd,turn,dt);
   const pose=m?.pose??idleDilo(form,side,high,d);pose.sample=t?.beat??false;
   root.position.set(d.x,y,d.z);root.rotation.y=d.yaw;root.updateMatrixWorld(true);
   const key=!c&&d.speed===0?`${d.x}/${d.z}/${d.yaw}/${side}/${high}`:'';
   if(!key||key!==prior||!cache.last){
    rig.update(Number(form==='robot'),{...dyn,elapsedSec:sec,signatureArticulation:pose});
    cache.last=placeDilo(rig.getDilophosaurusGeometry());if(cache.last)y+=cache.last.y;
    prior=key;
   }
   const g=rig.getDilophosaurusGeometry(),ground=cache.last!;
   if(c&&t?.beat){
    const q=finishDiloBeat({cast:c,pose,geometry:g,ground,clock:sec,arena});
    const pts=opt.debug?q.points:[];
    beats.push({key:c.move,u:t.u,sec,side:pose.side,pads:ground.pads,why:q.note,
     ...(opt.debug?{body:[d.x,y,d.z,d.yaw],near:arena.drones.filter(o=>o.alive).map(o=>[o.id,o.x,o.y,o.z,pts.reduce((n,v)=>Math.min(n,Math.hypot(v[0]-o.x,v[1]-o.y,v[2]-o.z)),Infinity)]),
       bounds:[0,1,2].map(k=>[Math.min(...pts.map(p=>p[k])),Math.max(...pts.map(p=>p[k]))])}:{})});
    if(q.hit){
     hits.push({key:c.move,sec,u:t.u,id:q.hit.id,meter:arena.overdrive01});
     if(c.move==='snap'||c.move==='cross'){
      const cue:DiloCue={...q.hit,time:sec,form,side:pose.side,yaw:d.yaw,kind:c.move};
      const v=diloPortrait(cue,ground.shell,sec+.23,9/16,false,false)!;
      const cam=new PerspectiveCamera(v.fov,9/16,.05,100);cam.position.fromArray(v.eye);cam.lookAt(new Vector3(...v.target));cam.updateMatrixWorld(true);
      const b=ground.shell.flatMap(k=>Array.from({length:8},(_,i)=>new Vector3(...k.min.map((p,j)=>i&(1<<j)?k.max[j]:p) as [number,number,number])));
      const maxNdc=Math.max(...[...b,new Vector3(...q.hit.at),new Vector3(...q.hit.point)].map(p=>{const x=p.project(cam);return Math.max(Math.abs(x.x),Math.abs(x.y));}));
      cuts.push({maxNdc,weight:v.weight,manual:diloPortrait(cue,ground.shell,sec+.23,9/16,true,false),reduced:diloPortrait(cue,ground.shell,sec+.23,9/16,false,true),expired:diloPortrait(cue,ground.shell,sec+1.15,9/16,false,false)});
     }
    }
   }
   if(c&&pose.guard){const id=screenDiloBolt(arena,c,pose,g.screen.map(ground.shift),dt);if(id!==null)guard.push({id,sec});}
   if(c&&t?.done){if(c.move==='lift'||c.move==='drop')high=c.move==='lift';c=null;}
   stepCombatArena(arena,dt,sec,d.x,y,d.z,false,false,d.yaw,d.z,false,undefined,false,undefined,undefined,undefined,undefined,ground.shell);
  }
  return {accepts,rejects,beats,hits,guard,cuts,high,d,meter:arena.overdrive01,shield:arena.playerShield};
 }finally{rig.dispose();}
}
const DiloMoveOrNull=(m:DiloMove|'answer'):DiloMove|null=>m==='answer'?null:m;
