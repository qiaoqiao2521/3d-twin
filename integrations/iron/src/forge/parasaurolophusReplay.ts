/** Ordinary key events using the same native matrices, arena state and travelling front as the game. */
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {drivePara,gatePara,idlePara,posePara,restPara,tickPara,type ParaForm,type ParaMove,type ParaRegister,type ParaTune} from './parasaurolophusActions';
import {finishParaBeat,marchParaWave,measureParaEmitter,placePara,type ParaCast,type ParaWave} from '../engine/parasaurolophusMatch';
import {createCombatArenaState,resetCombatArena,stepCombatArena} from '../engine/cybertronCombatEngine';
import {paraPortrait,type ParaCue} from './parasaurolophusCamera';
export interface ParaInput{at:number;key?:ParaMove;forward?:number;turn?:number;swapSide?:boolean;}
const dt=1/60,dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
export function replayPara(form:ParaForm,inputs:readonly ParaInput[],until:number,options:{debug?:boolean;seed?:number;reduced?:boolean}={}){
 const arena=createCombatArenaState();resetCombatArena(arena,0,0,false);
 if(options.seed!==undefined)arena.overdrive01=options.seed;
 const root=new Group(),rig=createCybertronForge514Rig(true,Number(form==='robot'),'j_parasaurolophus');root.add(rig.root);
 let s=restPara(),reg:ParaRegister='open',side=-1,fwd=0,turn=0,i=0,c:ParaCast|null=null,tune:ParaTune|null=null,y=0,prev='';
 const check:{last:ReturnType<typeof placePara>}={last:null};
 let waves:ParaWave[]=[];
 const accepts=[],rejects=[],beats=[],launches=[],damped=[];
 const hits:{key:ParaMove;sec:number;u:number;id:number;meter:number;flight?:number;range?:number;band?:ParaRegister}[]=[];
 const shots:{maxNdc:number;weight:number;manual:ReturnType<typeof paraPortrait>;reduced:ReturnType<typeof paraPortrait>;expired:ReturnType<typeof paraPortrait>}[]=[];
 try{
  for(let k=0;k<Math.ceil(until*60);k++){
   const sec=k*dt;
   if(tune&&sec>tune.closeAt)tune=null;
   while(i<inputs.length&&inputs[i].at<=sec+1e-9){
    const n=inputs[i++];
    if(n.forward!==undefined)fwd=n.forward;
    if(n.turn!==undefined){turn=n.turn;if(turn)side=turn>0?-1:1;}
    if(n.swapSide&&!c)side=-side;
    if(!n.key)continue;
    if(n.key==='muffle'){c=null;damped.push({sec,waves:waves.length,hadTune:!!tune});waves=[];tune=null;}
    const fail=gatePara(n.key,false,true,reg,tune,sec,s.speed,arena.overdrive01);
    if(c||fail){rejects.push({key:n.key,sec,reason:fail??'busy'});continue;}
    if(n.key==='open'||n.key==='focus'||n.key==='call'||n.key==='counterpoint'||n.key==='listen')tune=null;
    if(n.key==='counterpoint')arena.overdrive01=0;
    c={move:n.key,form,register:reg,side,origin:{...s},time:0,beat:0,combat:true,hit:new Set()};
    accepts.push({key:n.key,sec});
   }
   const time=c&&tickPara(c.move,c.time,dt,c.beat),a=c&&time&&posePara(c.move,form,c.side,c.register,time.u,options.reduced);
   if(c&&a&&time){
    c.time=time.t;
    const x=a.x,z=a.z,h=c.origin.yaw;
    s={...c.origin,x:clamp(c.origin.x+Math.cos(h)*x+Math.sin(h)*z,-6.6,6.6),
     z:clamp(c.origin.z+Math.cos(h)*z-Math.sin(h)*x,-13,18),speed:0,walk:c.origin.walk+Math.hypot(x,z)*Math.sign(z)};
   }else s=drivePara(s,form,fwd,turn,dt);
   const pose=a?.pose??idlePara(form,reg,side,s);pose.sample=time?.beat??false;
   root.position.set(s.x,y,s.z);root.rotation.y=s.yaw;root.updateMatrixWorld(true);
   const key=!c&&s.speed===0?`${s.x}/${s.z}/${s.yaw}/${side}/${reg}`:'';
   if(!key||key!==prev||!check.last){
    rig.update(Number(form==='robot'),{...dyn,elapsedSec:sec,signatureArticulation:pose});
    check.last=placePara(rig.getParasaurolophusGeometry());if(check.last)y+=check.last.y;
    prev=key;
   }
   const g=rig.getParasaurolophusGeometry(),ground=check.last!;
   if(c&&time?.beat){
    const out=finishParaBeat({cast:c,pose,geometry:g,ground,clock:sec,arena});
    if(out.tune)tune=out.tune;
    if(out.wave){waves.push(out.wave);const {origin,axis,radius,band,distance,stage}=out.wave;launches.push({sec,origin,axis,radius,band,distance,stage});}
    const pts=options.debug?(c.move==='nudge'?g.nudge:c.move==='ruffle'?g.sweep:[]).map(ground.shift):[];
    beats.push({key:c.move,sec,u:time.u,note:out.note,pads:ground.pads.map(n=>Number.isFinite(n)?n:null),
     ...(options.debug?{emitter:measureParaEmitter(g.front.map(ground.shift),g.back.map(ground.shift)),bystanders:arena.drones.filter(q=>q.alive).map(q=>[q.id,q.x,q.y,q.z]),
      closest:pts.length?arena.drones.filter(d=>d.alive).map(d=>[d.id,pts.reduce((a,p)=>Math.min(a,Math.hypot(p[0]-d.x,p[1]-d.y,p[2]-d.z)),Infinity)]):[],
      bounds:pts.length?[0,1,2].map(k=>[Math.min(...pts.map(p=>p[k])),Math.max(...pts.map(p=>p[k]))]):null}:{})});
    if(out.touch)hits.push({key:c.move,sec,u:time.u,id:out.touch.id,meter:arena.overdrive01});
   }
   if(c&&time?.done){if(c.move==='open'||c.move==='focus')reg=c.move;c=null;}
   waves=waves.filter(w=>{
    const r=marchParaWave(arena,w,sec,dt);
    if(r.hit){
     hits.push({key:w.stage===0?'call':'counterpoint',sec,u:w.stage,id:r.hit.id,meter:arena.overdrive01,
      flight:sec-w.at,range:w.distance,band:w.band});
     if(w.stage===0){
      const cue:ParaCue={...r.hit,time:sec,axis:w.axis,origin:w.origin,form};
      const sample=paraPortrait(cue,ground.shell,sec+.22,9/16,false,false)!;
      const cam=new PerspectiveCamera(sample.fov,9/16,.05,100);cam.position.fromArray(sample.eye);cam.lookAt(new Vector3(...sample.target));cam.updateMatrixWorld(true);
      const box=ground.shell.flatMap(b=>Array.from({length:8},(_,i)=>new Vector3(...b.min.map((v,k)=>i&(1<<k)?b.max[k]:v) as [number,number,number])));
      const maxNdc=Math.max(...[...box,new Vector3(...cue.at),new Vector3(...cue.point),new Vector3(...cue.origin)].map(v=>{const n=v.project(cam);return Math.max(Math.abs(n.x),Math.abs(n.y));}));
      shots.push({maxNdc,weight:sample.weight,manual:paraPortrait(cue,ground.shell,sec+.22,9/16,true,false),
       reduced:paraPortrait(cue,ground.shell,sec+.22,9/16,false,true),expired:paraPortrait(cue,ground.shell,sec+1.13,9/16,false,false)});
     }
    }
    return !r.done;
   });
   stepCombatArena(arena,dt,sec,s.x,y,s.z,false,false,s.yaw,s.z,false,undefined,false,undefined,undefined,undefined,undefined,ground.shell);
  }
  return {accepts,rejects,beats,launches,hits,shots,damped,tune,reg,meter:arena.overdrive01,shield:arena.playerShield,s};
 }finally{rig.dispose();}
}
