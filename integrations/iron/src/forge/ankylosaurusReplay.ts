/** Isolated 60Hz arena replay; production primitives, ordinary input and unaltered wave. */
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {driveAnkylo,gateAnkylo,restAnkylo,idleAnkylo,poseAnkylo,tickAnkylo,emptyAnkyloPressure,bleedAnkylo,type AnkyloForm,type AnkyloMove,type AnkyloSide} from './ankylosaurusActions';
import {absorbAnkyloBolt,ankyloBand,finishAnkyloBeat,placeAnkylo,type AnkyloCast} from '../engine/ankylosaurusMatch';
import {createCombatArenaState,resetCombatArena,stepCombatArena} from '../engine/cybertronCombatEngine';
import {ankyloPortrait} from './ankylosaurusCamera';
export interface AnkyloInput{at:number;key?:AnkyloMove;forward?:number;turn?:number;swapSide?:boolean;}
const dt=1/60,dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
const lim=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
export function replayAnkylo(form:AnkyloForm,input:readonly AnkyloInput[],until:number,opt:{debug?:boolean;seed?:number;reduced?:boolean}={}){
 const arena=createCombatArenaState();resetCombatArena(arena,0,0,false);
 if(opt.seed!==undefined)arena.overdrive01=opt.seed;
 const root=new Group(),rig=createCybertronForge514Rig(true,Number(form==='robot'),'j_ankylosaurus');root.add(rig.root);
 let d=restAnkylo(),pressure=emptyAnkyloPressure(),forward=0,turn=0,side:AnkyloSide=-1,low=true,c:AnkyloCast|null=null,i=0,y=0,prev='';
 const check:{last:ReturnType<typeof placeAnkylo>}={last:null};
 const accepts=[],rejects=[],beats=[],hits=[],shots=[],guards=[];
 try{
  for(let k=0;k<Math.ceil(until*60);k++){
   const sec=k*dt;
   while(i<input.length&&input[i].at<=sec+1e-9){
    const a=input[i++];
    if(a.forward!==undefined)forward=a.forward;
    if(a.turn!==undefined){turn=a.turn;if(turn)side=turn>0?-1:1;}
    if(a.swapSide&&!c)side=side===1?-1:1;
    if(!a.key)continue;
    const failed=gateAnkylo(a.key,false,true,d.speed,pressure,arena.overdrive01);
    if(failed||c){rejects.push({key:a.key,sec,reason:failed??'busy'});continue;}
    const charge=pressure.value;
    if(a.key==='ram'||a.key==='double')pressure={...pressure,value:0};
    if(a.key==='double')arena.overdrive01=0;
    c={move:a.key,form,side,low,origin:{...d},charge,t:0,beat:0,combat:true,hit:new Set()};
    accepts.push({key:a.key,sec,charge});
   }
   const t=c&&tickAnkylo(c.move,c.t,dt,c.beat),a=c&&t&&poseAnkylo(c.move,form,c.side,c.low,t.u,c.charge,opt.reduced);
   if(c&&a&&t){
    c.t=t.t;const x=a.x,z=a.z,h=c.origin.yaw;
    const previous=d;
    d={...c.origin,x:lim(c.origin.x+Math.cos(h)*x+Math.sin(h)*z,-6.6,6.6),z:lim(c.origin.z+Math.cos(h)*z-Math.sin(h)*x,-13,18),
     speed:0,distance:c.origin.distance+Math.hypot(x,z)*Math.sign(z)};
    pressure=bleedAnkylo(pressure,dt,Math.hypot(d.x-previous.x,d.z-previous.z)/dt,0);
   }else {d=driveAnkylo(d,form,forward,turn,dt);pressure=bleedAnkylo(pressure,dt,d.speed,turn);}
   const pose=a?.pose??idleAnkylo(form,side,low,d,pressure.value);pose.sample=t?.beat??false;
   root.position.set(d.x,y,d.z);root.rotation.y=d.yaw;root.updateMatrixWorld(true);
   const key=!c&&d.speed===0?`${d.x}/${d.z}/${d.yaw}/${side}/${low}/${Math.round(pressure.value*50)}`:'';
   if(!key||key!==prev||!check.last){
    rig.update(Number(form==='robot'),{...dyn,elapsedSec:sec,signatureArticulation:pose});
    check.last=placeAnkylo(rig.getAnkylosaurusGeometry());if(check.last)y+=check.last.y;
    prev=key;
   }
   const g=rig.getAnkylosaurusGeometry(),ground=check.last!;
   if(c&&t?.beat){
    const r=finishAnkyloBeat({cast:c,pose,geometry:g,ground,t:sec,arena,pressure});
    pressure=r.pressure;
    const v=opt.debug?ankyloBand(c,pose,g).map(ground.shift):[];
    beats.push({key:c.move,u:t.u,sec,pads:ground.pads.map(a=>Number.isFinite(a)?a:null),status:r.note,pressure:pressure.value,
     ...(opt.debug?{actor:[d.x,d.z,d.yaw],bounds:[0,1,2].map(k=>[Math.min(...v.map(x=>x[k])),Math.max(...v.map(x=>x[k]))]),
     near:arena.drones.map(o=>[o.id,o.x,o.y,o.z,v.reduce((b,p)=>Math.min(b,Math.hypot(p[0]-o.x,p[1]-o.y,p[2]-o.z)),Infinity)])}:{})});
    if(r.hit){
     hits.push({key:c.move,u:t.u,sec,id:r.hit.id,meter:arena.overdrive01});
     if(c.move==='ram'){
      const cue={...r.hit,time:sec,form,side:c.side,yaw:d.yaw};
      const f=ankyloPortrait(cue,ground.shell,sec+.22,9/16,false,false)!;
      const cam=new PerspectiveCamera(f.fov,9/16,.05,100);
      cam.position.fromArray(f.eye);cam.lookAt(new Vector3(...f.target));cam.updateMatrixWorld(true);
      const box=ground.shell.flatMap(b=>Array.from({length:8},(_,i)=>new Vector3(...b.min.map((v,k)=>i&(1<<k)?b.max[k]:v) as [number,number,number])));
      const maxNdc=Math.max(...[...box,new Vector3(...cue.at),new Vector3(...cue.point)].map(v=>{const n=v.project(cam);return Math.max(Math.abs(n.x),Math.abs(n.y));}));
      shots.push({maxNdc,weight:f.weight,manual:ankyloPortrait(cue,ground.shell,sec+.22,9/16,true,false),
       reduced:ankyloPortrait(cue,ground.shell,sec+.22,9/16,false,true),expired:ankyloPortrait(cue,ground.shell,sec+1.13,9/16,false,false)});
     }
    }
   }
   if(pose.guard&&g.plate.length){
    const r=absorbAnkyloBolt(arena,g.plate.map(ground.shift),dt,pressure);
    pressure=r.pressure;if(r.id!==null)guards.push({id:r.id,sec});
   }
   if(c&&t?.done){if(c.move==='lower'||c.move==='raise')low=c.move==='lower';c=null;}
   stepCombatArena(arena,dt,sec,d.x,y,d.z,false,false,d.yaw,d.z,false,undefined,false,undefined,undefined,undefined,undefined,undefined,ground.shell);
  }
  return {accepts,rejects,hits,beats,shots,guards,pressure,d,meter:arena.overdrive01,shield:arena.playerShield};
 }finally{rig.dispose();}
}
