import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {beginZhuStroke,cancelZhuReturn,stampZhuStroke,stepZhu,gateZhu,poseZhu,restZhu,setZhuFlight,tickZhu,type ZhuForm,type ZhuMove,type ZhuSide} from './zhuqueActions';
import {placeZhu,zhuBeat,zhuScreen,type ZhuCast} from '../engine/zhuqueMatch';
import {createCombatArenaState,resetCombatArena,stepCombatArena} from '../engine/cybertronCombatEngine';
import {zhuPortrait} from './zhuqueCamera';
export interface ZhuInput {at:number;key?:ZhuMove|'toggle'|'swap'|'transform';forward?:number;turn?:number;}
const dt=1/60,dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
export function replayZhu(form:ZhuForm,keys:readonly ZhuInput[],until:number,opt:{inspect?:boolean;seed?:number;reduced?:boolean}={}){
 const s=createCombatArenaState();resetCombatArena(s,0,0,false);
 if(opt.seed!==undefined)s.overdrive01=opt.seed;
 const root=new Group(),r=createCybertronForge514Rig(true,Number(form==='robot'),'sh_zhuque');root.add(r.root);
 let d=restZhu(),side:ZhuSide=-1,y=0,fore=0,turn=0,p=0,c:ZhuCast|null=null;
 const accepts=[],rejects=[],hits:{key:ZhuMove;sec:number;id:number;meter:number;at:number[];point:number[]}[]=[],beats=[],flights=[],cuts=[],tracks=[],blocks=[];
 let previous=d.wing;
 try{
  for(let j=0;j<Math.ceil(60*until);j++){
   const sec=j*dt;
   while(p<keys.length&&keys[p].at<=sec+1e-8){
    const a=keys[p++];if(a.forward!==undefined)fore=a.forward;if(a.turn!==undefined){turn=a.turn;if(turn)side=turn>0?-1:1;}
    if(!a.key)continue;
    if(a.key==='toggle'){const next=setZhuFlight(d,d.wing==='ground');if(next.wing==='settle')c=null;d=next;continue;}
    if(a.key==='swap'){if(!c)side=side===1?-1:1;continue;}
    if(a.key==='transform'){
     if(!c&&d.wing!=='settle'){d=cancelZhuReturn(d);form=form==='robot'?'beast':'robot';}
     continue;
    }
    const why=gateZhu(a.key,d,side,!!c,s.overdrive01,true);
    if(why){rejects.push({key:a.key,sec,why});continue;}
    const old={...d};
    if(a.key==='stroke')d=beginZhuStroke(d,side);
    if(['sweep','crown','screen','gather'].includes(a.key))d=cancelZhuReturn(d);
    if(a.key==='crown')s.overdrive01=0;
    c={move:a.key,form,side,battle:true,time:0,beat:0,screenUsed:false,hit:new Set()};
    accepts.push({key:c.move,side,sec,state:old});
   }
   const t=c&&tickZhu(c.move,c.time,dt,c.beat);
   if(c&&t)c.time=t.now;
   d=stepZhu(d,form,fore,turn,dt,c&&t?{m:c.move,u:t.u,side:c.side}:undefined);
   if(d.wing!==previous){flights.push({mode:d.wing,sec,x:d.x,z:d.z,alt:d.height,speed:d.push});previous=d.wing;}
   const pose=poseZhu(form,d,c?.side??side,c?.move,t?.u,opt.reduced);pose.sample=t?.beat??false;
   root.position.set(d.x,y,d.z);root.rotation.y=d.yaw;root.updateMatrixWorld(true);
   r.update(Number(form==='robot'),{...dyn,elapsedSec:sec,signatureArticulation:pose});
   const g=r.getZhuqueGeometry(),ground=placeZhu(g,d.height)!;y+=ground.y;
   if(opt.inspect&&j%3===0)tracks.push({sec,...d,pads:ground.pads,actorY:y,near:s.drones.map(v=>[v.id,v.x,v.y,v.z])});
   if(c&&t?.beat){
    if(c.move==='stroke')d=stampZhuStroke(d);
    const x=zhuBeat(s,c,pose,g,ground,sec,d.yaw),h=x.impact;
    const pts=opt.inspect?g.contact.map(ground.shift):[];
    beats.push({key:c.move,sec,u:t.u,pads:ground.pads,note:x.note,lead:g.lead?ground.shift(g.lead):null,
     ...(opt.inspect?{d:{...d},near:s.drones.filter(k=>k.alive).map(k=>[k.id,k.x,k.y,k.z,pts.reduce((n,a)=>Math.min(n,Math.hypot(a[0]-k.x,a[1]-k.y,a[2]-k.z)),Infinity)])}:{})});
    if(h){
     hits.push({key:h.kind,sec,id:h.hit.id,meter:s.overdrive01,at:h.hit.at,point:h.hit.point});
     if(h.kind==='sweep'){
      const cue={...h.hit,time:sec,yaw:h.yaw,side:h.side,form},v=zhuPortrait(cue,ground.shell,sec+.26,9/16,false,false)!;
      const cam=new PerspectiveCamera(v.fov,9/16,.03,140);cam.position.fromArray(v.eye);cam.lookAt(new Vector3(...v.target));cam.updateMatrixWorld(true);
      const corners=ground.shell.flatMap(b=>Array.from({length:8},(_,i)=>new Vector3(...b.min.map((x,k)=>i&(1<<k)?b.max[k]:x) as [number,number,number])));
      const maxNdc=Math.max(...[...corners,new Vector3(...h.hit.at),new Vector3(...h.hit.point)].map(p=>{const v=p.project(cam);return Math.max(Math.abs(v.x),Math.abs(v.y));}));
      cuts.push({maxNdc,weight:v.weight,manual:zhuPortrait(cue,ground.shell,sec+.26,9/16,true,false),reduced:zhuPortrait(cue,ground.shell,sec+.26,9/16,false,true),
       expired:zhuPortrait(cue,ground.shell,sec+1.25,9/16,false,false),wide:zhuPortrait(cue,ground.shell,sec+.26,16/9,false,false)});
     }
    }
   }
   if(c&&pose.guard){const id=zhuScreen(s,c,pose,g.screen.map(ground.shift),dt);if(id!==null)blocks.push({id,sec});}
   if(c&&t?.done)c=null;
   stepCombatArena(s,dt,sec,d.x,y,d.z,false,false,d.yaw,d.z,false,undefined,false,undefined,undefined,undefined,undefined,ground.shell);
  }
  return {accepts,rejects,hits,beats,flights,cuts,tracks,blocks,d,meter:s.overdrive01,shield:s.playerShield};
 }finally{r.dispose();}
}
