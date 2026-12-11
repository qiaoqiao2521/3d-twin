/** Headless replay of ordinary keys through the exact same draw/contact primitives. */
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {driveSpino,gateSpino,restSpino,idleSpino,poseSpino,tickSpino,validSpino,type SpinoForm,type SpinoMoor,type SpinoMove,type SpinoSide} from './spinosaurusActions';
import {finishSpinoBeat,placeSpino,type SpinoCast} from '../engine/spinosaurusMatch';
import {createCombatArenaState,resetCombatArena,stepCombatArena} from '../engine/cybertronCombatEngine';
import {spinoPortrait} from './spinosaurusCamera';
export interface SpinoInput{at:number;key?:SpinoMove;forward?:number;turn?:number;switchBank?:boolean;}
const dt=1/60,dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
const lim=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
export function replaySpino(form:SpinoForm,inputs:readonly SpinoInput[],until:number,options:{debug?:boolean;seed?:number;reduced?:boolean}={}){
 const arena=createCombatArenaState();resetCombatArena(arena,0,0,false);
 if(options.seed!==undefined)arena.overdrive01=options.seed;
 const root=new Group(),rig=createCybertronForge514Rig(true,Number(form==='robot'),'j_spinosaurus');root.add(rig.root);
 let d=restSpino(),fwd=0,yaw=0,side:SpinoSide=-1,shoal=true,c:SpinoCast|null=null,m:SpinoMoor|null=null,i=0,y=0;
 let prev='';const memo:{last:ReturnType<typeof placeSpino>}={last:null};
 const accepts=[],rejects=[],beats=[],hits=[],shots=[];
 try{
  for(let k=0;k<Math.ceil(until*60);k++){
   const sec=k*dt;
   while(i<inputs.length&&inputs[i].at<=sec+1e-9){
    const e=inputs[i++];
    if(e.forward!==undefined)fwd=e.forward;
    if(e.turn!==undefined){yaw=e.turn;if(yaw)side=yaw>0?-1:1;}
    if(e.switchBank&&!c){side=side===1?-1:1;m=null;}
    if(!e.key)continue;
    const moored=validSpino(m,form,side,shoal,d,sec),err=gateSpino(e.key,false,true,d.v,moored,arena.overdrive01);
    if(err||c){rejects.push({key:e.key,sec,reason:err??'busy'});continue;}
    if(e.key==='flood')arena.overdrive01=0;
    c={move:e.key,form,side,shoal,origin:{...d},t:0,beat:0,combat:true,moored,hit:new Set()};
    if(e.key==='ebb'||e.key==='flood')m=null;
    accepts.push({key:e.key,sec});
   }
   if(m&&!validSpino(m,form,side,shoal,d,sec))m=null;
   const t=c&&tickSpino(c.move,c.t,dt,c.beat),a=c&&t&&poseSpino(c.move,form,c.side,c.shoal,t.u,options.reduced);
   if(c&&t&&a){
    c.t=t.t;const x=a.x,z=a.z,h=c.origin.yaw;
    d={...c.origin,x:lim(c.origin.x+Math.cos(h)*x+Math.sin(h)*z,-6.6,6.6),z:lim(c.origin.z+Math.cos(h)*z-Math.sin(h)*x,-13,18),
     v:0,arc:c.origin.arc+Math.hypot(x,z)*Math.sign(z)};
   }else d=driveSpino(d,form,fwd,yaw,dt);
   const pose=a?.pose??idleSpino(form,side,shoal,d);pose.sample=t?.beat??false;
   root.position.set(d.x,y,d.z);root.rotation.y=d.yaw;root.updateMatrixWorld(true);
   const key=!c&&d.v===0?`${d.x}/${d.z}/${d.yaw}/${side}/${shoal}`:'';
   if(!key||key!==prev||!memo.last){
    rig.update(Number(form==='robot'),{...dyn,elapsedSec:sec,signatureArticulation:pose});
    memo.last=placeSpino(rig.getSpinosaurusGeometry());if(memo.last)y+=memo.last.y;
    prev=key;
   }
   const g=rig.getSpinosaurusGeometry(),ground=memo.last!;
   if(c&&t?.beat){
    const r=finishSpinoBeat({cast:c,world:d,pose,geometry:g,ground,clock:sec,arena,mark:m});
    m=r.mark;
    const shape=c.move==='snap'?g.mouth:c.move==='shear'&&form==='beast'?(pose.side<0?g.clawL:g.clawR):form==='beast'?g.fluke:c.move==='flood'&&c.beat===2?g.fluke:g.mouth;
    const verts=options.debug?shape.map(ground.shift):[];
    beats.push({key:c.move,u:t.u,sec,pads:ground.pads,status:r.note,
     ...(options.debug?{actor:[d.x,d.z,d.yaw],bounds:[0,1,2].map(k=>[Math.min(...verts.map(p=>p[k])),Math.max(...verts.map(p=>p[k]))]),
     near:arena.drones.map(o=>[o.id,o.x,o.y,o.z,verts.reduce((b,p)=>Math.min(b,Math.hypot(p[0]-o.x,p[1]-o.y,p[2]-o.z)),Infinity)])}:{})});
    if(r.hit){
     hits.push({key:c.move,u:t.u,sec,id:r.hit.id,meter:arena.overdrive01});
     if(c.move==='ebb'){
      const cue={...r.hit,time:sec,form,side:c.side,yaw:d.yaw};
      const cut=spinoPortrait(cue,ground.shell,sec+.19,9/16,false,false)!;
      const cam=new PerspectiveCamera(cut.fov,9/16,.05,100);
      cam.position.fromArray(cut.eye);cam.lookAt(new Vector3(...cut.target));cam.updateMatrixWorld(true);
      const b=ground.shell.flatMap(h=>Array.from({length:8},(_,i)=>new Vector3(...h.min.map((v,k)=>i&(1<<k)?h.max[k]:v) as [number,number,number])));
      const maxNdc=Math.max(...[...b,new Vector3(...cue.at),new Vector3(...cue.point)].map(v=>{const n=v.project(cam);return Math.max(Math.abs(n.x),Math.abs(n.y));}));
      shots.push({maxNdc,weight:cut.weight,manual:spinoPortrait(cue,ground.shell,sec+.19,9/16,true,false),
       reduced:spinoPortrait(cue,ground.shell,sec+.19,9/16,false,true),expired:spinoPortrait(cue,ground.shell,sec+1.15,9/16,false,false)});
     }
    }
   }
   if(c&&t?.last){if(c.move==='shoal'||c.move==='deep'){shoal=c.move==='shoal';m=null;}c=null;}
   stepCombatArena(arena,dt,sec,d.x,y,d.z,false,false,d.yaw,d.z,false,undefined,false,undefined,undefined,undefined,undefined,undefined,ground.shell);
  }
  return {accepts,rejects,beats,hits,shots,d,meter:arena.overdrive01,shield:arena.playerShield};
 }finally{rig.dispose();}
}
