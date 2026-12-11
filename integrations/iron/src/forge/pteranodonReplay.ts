import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {stepPtera,gatePtera,posePtera,restPtera,setPteraFlight,tickPtera,type PteraForm,type PteraMove,type PteraSide} from './pteranodonActions';
import {pteraBeat,pteraCover,placePtera,stepPteraPulse,type PteraCast,type PteraPulse,type PteraImpact} from '../engine/pteranodonMatch';
import {createCombatArenaState,resetCombatArena,stepCombatArena} from '../engine/cybertronCombatEngine';
import {pteraPortrait} from './pteranodonCamera';
export interface PteraInput {at:number; key?:PteraMove|'toggle'|'span'|'swap';forward?:number;turn?:number;}
const dt=1/60,dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
export function replayPtera(form:PteraForm,keys:readonly PteraInput[],until:number,opt:{inspect?:boolean;seed?:number;reduced?:boolean}={}){
 const s=createCombatArenaState();resetCombatArena(s,0,0,false);
 if(opt.seed!==undefined)s.overdrive01=opt.seed;
 const root=new Group(),r=createCybertronForge514Rig(true,Number(form==='robot'),'j_pteranodon');root.add(r.root);
 let d=restPtera(),side:PteraSide=-1,y=0,fore=0,turn=0,p=0,c:PteraCast|null=null,cache='';
 const shots:PteraPulse[]=[],accepts=[],rejects=[],hits:{key:PteraMove;sec:number;id:number;meter:number;at:number[];point:number[]}[]=[],beats=[],flights=[],cuts:{maxNdc:number;weight:number;manual:unknown;reduced:unknown;expired:unknown}[]=[],tracks=[],blocks=[];
 let last:ReturnType<typeof placePtera>=null,previous=d.mode as string;
 try{
  for(let j=0;j<Math.ceil(60*until);j++){
   const sec=j*dt;
   while(p<keys.length&&keys[p].at<=sec+1e-8){
    const a=keys[p++];if(a.forward!==undefined)fore=a.forward;if(a.turn!==undefined){turn=a.turn;if(turn)side=turn>0?-1:1;}
    if(!a.key)continue;
    if(a.key==='toggle'){d=setPteraFlight(d,d.mode==='ground');continue;}
    if(a.key==='span'){d={...d,wide:!d.wide};continue;}
    if(a.key==='swap'){side=side===1?-1:1;continue;}
    const why=gatePtera(a.key,d,true,s.overdrive01,false);
    if(why||c&&a.key!=='cover'){rejects.push({key:a.key,sec,why:why??'busy'});continue;}
    if(a.key==='finale')s.overdrive01=0;
    c={move:a.key,form,side,battle:true,time:0,beat:0,guardUsed:false,hit:new Set()};
    accepts.push({key:c.move,side,sec,state:{...d}});
   }
   const t=c&&tickPtera(c.move,c.time,dt,c.beat);
   if(c&&t)c.time=t.time;
   d=stepPtera(d,form,fore,turn,dt,c&&t?{m:c.move,u:t.u,side:c.side}:undefined);
   if(d.mode!==previous){flights.push({mode:d.mode,sec,x:d.x,z:d.z,alt:d.alt,speed:d.speed});previous=d.mode;}
   const pose=posePtera(form,d,c?.side??side,c?.move,t?.u,opt.reduced);pose.sample=t?.beat??false;
   root.position.set(d.x,y,d.z);root.rotation.y=d.yaw;root.updateMatrixWorld(true);
   const key=d.speed===0&&d.mode==='ground'&&!c?JSON.stringify(d):'';
   if(!key||cache!==key||!last){r.update(Number(form==='robot'),{...dyn,elapsedSec:sec,signatureArticulation:pose});
    last=placePtera(r.getPteranodonGeometry(),d.alt);if(last)y+=last.y;cache=key;}
   const g=r.getPteranodonGeometry(),ground=last!;
   if(opt.inspect&&j%3===0)tracks.push({sec,...d,pads:ground.pads,actorY:y,near:s.drones.map(v=>[v.id,v.x,v.y,v.z])});
   const hit=(h:PteraImpact)=>{
    hits.push({key:h.kind,sec,id:h.hit.id,meter:s.overdrive01,at:h.hit.at,point:h.hit.point});
    if(h.kind==='pass'){
     const cue={...h.hit,time:sec,yaw:h.yaw,side:h.side,form},v=pteraPortrait(cue,ground.shell,sec+.23,9/16,false,false)!;
     const cam=new PerspectiveCamera(v.fov,9/16,.03,140);cam.position.fromArray(v.eye);cam.lookAt(new Vector3(...v.target));cam.updateMatrixWorld(true);
     const corners=ground.shell.flatMap(b=>Array.from({length:8},(_,i)=>new Vector3(...b.min.map((x,k)=>i&(1<<k)?b.max[k]:x) as [number,number,number])));
     const maxNdc=Math.max(...[...corners,new Vector3(...h.hit.at),new Vector3(...h.hit.point)].map(p=>{const v=p.project(cam);return Math.max(Math.abs(v.x),Math.abs(v.y));}));
     cuts.push({maxNdc,weight:v.weight,manual:pteraPortrait(cue,ground.shell,sec+.23,9/16,true,false),reduced:pteraPortrait(cue,ground.shell,sec+.23,9/16,false,true),expired:pteraPortrait(cue,ground.shell,sec+1.15,9/16,false,false)});
    }
   };
   if(c&&t?.beat){
    const e=pteraBeat(s,c,pose,g,ground,sec,d.yaw);
    const pts=opt.inspect?g.touch.map(ground.shift):[];
    beats.push({key:c.move,sec,u:t.u,pads:ground.pads,aperture:e.pulse&&{from:e.pulse.from,axis:e.pulse.axis},note:e.note,
     ...(opt.inspect?{d:{...d},near:s.drones.filter(k=>k.alive).map(k=>[k.id,k.x,k.y,k.z,pts.reduce((n,a)=>Math.min(n,Math.hypot(a[0]-k.x,a[1]-k.y,a[2]-k.z)),Infinity)])}:{})});
    if(e.impact)hit(e.impact);if(e.pulse)shots.push(e.pulse);
   }
   if(c&&pose.guard){const b=pteraCover(s,c,pose,g.cover.map(ground.shift),dt);if(b!==null)blocks.push({id:b,sec});}
   for(let i=shots.length-1;i>=0;i--){
    const q=stepPteraPulse(s,shots[i],dt,sec);
    if(q.impact)hit(q.impact);
    if(q.done)shots.splice(i,1);
   }
   if(c&&t?.done){if(c.move==='raise'||c.move==='lower')d={...d,trim:c.move==='raise'?-.11:.10};c=null;}
   stepCombatArena(s,dt,sec,d.x,y,d.z,false,false,d.yaw,d.z,false,undefined,false,undefined,undefined,undefined,undefined,ground.shell);
  }
  return {accepts,rejects,hits,beats,flights,cuts,tracks,blocks,d,meter:s.overdrive01,shield:s.playerShield};
 }finally{r.dispose();}
}
