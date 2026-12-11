import type {FullForgePartBlueprint} from './forgeAssembly514';
import {BRACHIO_TERMINALS} from './brachiosaurusBody';

export type BrachioForm='beast'|'robot';
export type BrachioPoint=[number,number,number];
export type BrachioMove='survey'|'press'|'bump'|'step'|'brace'|'back'|'high'|'low'|'indexed';
export const BRACHIO_MOVES:Record<BrachioMove,{label:string;duration:number;beats:readonly number[]}>={
 survey:{label:'落足定线',duration:.95,beats:[.57]},
 press:{label:'拱颈压线／驻膝定轨',duration:1.51,beats:[.63]},
 bump:{label:'顶颌短推／短轨脉冲',duration:.93,beats:[.54]},
 step:{label:'低柱／低托推进',duration:1.14,beats:[.59]},
 brace:{label:'收腹驻柱',duration:1.06,beats:[]},
 back:{label:'收尾退一步',duration:1.12,beats:[]},
 high:{label:'抬鼻撑座',duration:.86,beats:[]},
 low:{label:'沉颈低架',duration:.86,beats:[]},
 indexed:{label:'双段复测',duration:1.93,beats:[.48,.70]},
};
export const BRACHIO_KEYS:Readonly<Record<string,BrachioMove>>={
 KeyR:'survey',KeyT:'press',KeyF:'bump',KeyX:'step',KeyU:'brace',KeyV:'brace',KeyB:'back',KeyJ:'high',KeyG:'low',KeyO:'indexed',
};
export const isBrachioViewportKey=(engine:string,role:string,code:string)=>engine==='cybertron_forge_514'&&role==='j_brachiosaurus'&&Object.hasOwn(BRACHIO_KEYS,code);
const attack=(m:BrachioMove)=>m==='press'||m==='bump'||m==='step'||m==='indexed';
const clamp=(t:number,a:number,b:number)=>Math.min(b,Math.max(a,t));
const smooth=(u:number)=>{const q=clamp(u,0,1);return q*q*(3-2*q);};
const ups=(u:number,a:number,b:number)=>smooth((u-a)/(b-a));
const env=(u:number,a:number,b:number,c:number,d:number)=>ups(u,a,b)*(1-ups(u,c,d));
export type BrachioPose={kit:'j_brachiosaurus';form:BrachioForm;high:boolean;side:-1|1;sample:boolean;
 mountPitch:number;mountYaw:number;extend:number;flex:number;headJaw:number;phase:number;walk:number;
 spurStow:number;footLocal:readonly [number,number,number,number];footLift:readonly [number,number,number,number];toe:number;};
export type BrachioDrive={x:number;z:number;yaw:number;speed:number;distance:number};
export const newBrachioDrive=():BrachioDrive=>({x:0,z:0,yaw:0,speed:0,distance:0});
export function stepBrachioDrive(d:BrachioDrive,form:BrachioForm,fw:number,turn:number,dt:number){
 const t=clamp(dt,0,.12),k=form==='beast'?2.2:1.26;
 const speed=d.speed+(clamp(fw,-1,1)*k-d.speed)*(1-Math.exp(-t*(fw===0?9:4.8)));
 const yaw=d.yaw-clamp(turn,-1,1)*t*(form==='beast'?.79:.58)*(1-.25*Math.min(1,Math.abs(speed)/k));
 return {x:clamp(d.x+Math.sin(yaw)*speed*t,-6.6,6.6),z:clamp(d.z+Math.cos(yaw)*speed*t,-13,18),
  yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),speed,distance:d.distance+speed*t};
}
export function sampleBrachioIdle(form:BrachioForm,high:boolean,side:-1|1,drive:BrachioDrive){
 const f=form==='beast',cycle=f?.80:.53;
 const amps=clamp(Math.abs(drive.speed)/(f?1.2:.72),0,1);
 const phase=drive.distance/cycle;
 const strides:readonly [number,number,number,number]=f?[.75,.25,0,.50]:[0,0,.1,.60];
 const z:number[]=[],lift:number[]=[];
 for(let i=0;i<4;i++){
  if(!f&&i<2){z.push(0);lift.push(0);continue;}
  const u=((phase+strides[i])%1+1)%1;
  // At medium/high signed speed, the planted foot moves backward in local space
  // at exactly the actor speed; the unloaded foot folds forward on its own beat.
  if(u<.68){z.push((.34-u)*cycle*amps);lift.push(0);}
  else{z.push((-.34+.68*smooth((u-.68)/.32))*cycle*amps);lift.push(Math.sin((u-.68)/.32*Math.PI)**2*.13*amps);}
 }
 return {kit:'j_brachiosaurus',form,high,side,sample:false,mountPitch:f?(high?-.013:.132):(high?-.025:.047),mountYaw:0,extend:0,flex:0,headJaw:0,phase,walk:amps,
  spurStow:f?0:smooth((Math.abs(drive.speed)-.035)/.30),footLocal:z as unknown as BrachioPose['footLocal'],footLift:lift as unknown as BrachioPose['footLift'],toe:0} as BrachioPose;
}
export function sampleBrachioMove(move:BrachioMove,form:BrachioForm,side:-1|1,high:boolean,u:number,yaw=0,pitch=0,reduced=false){
 const f=form==='beast',a=env(u,.04,.36,.72,.99),weak=reduced?.85:1;
 const poised=env(u,.16,.51,.70,.98),impact=env(u,.33,.63,.70,.94);
 const p=sampleBrachioIdle(form,high,side,newBrachioDrive());
 let travel=0;
 switch(move){
  case 'survey':p.mountPitch=f?(high?-.048:.238)*a:clamp(pitch,-.34,.26)*a;p.mountYaw=clamp(yaw,-.32,.32)*a;p.flex=.15*a;break;
  case 'press':p.mountPitch=f?(high?.406:.735)*impact:clamp(pitch,-.34,.26)*a;p.mountYaw=f?.10*side*impact:clamp(yaw,-.32,.32)*a;p.extend=(f?(high?.34:.28):.05)*impact;p.flex=.32*a;p.headJaw=.17*a;break;
  case 'bump':p.mountPitch=f?(high?.37:.70)*poised:clamp(pitch,-.34,.26)*a;p.mountYaw=f?.11*side*poised:clamp(yaw,-.32,.32)*a;p.extend=f?.29*poised:0;p.headJaw=.30*poised;p.flex=.10*a;break;
  case 'step':p.toe=poised;p.flex=.14*a;travel=(f?2.89:2.68)*ups(u,.13,.59);break;
  case 'brace':p.flex=.75*weak*a;p.mountPitch=f?.21*weak*a:0;break;
  case 'back':p.flex=.25*a;travel=-.83*ups(u,.11,.86);break;
  case 'high':p.mountPitch=f?-.19*a:-.15*a;break;
  case 'low':p.mountPitch=f?.25*a:.16*a;p.flex=.20*a;break;
  case 'indexed':{
    const first=env(u,.14,.48,.53,.65),next=env(u,.51,.70,.77,.99);
    p.mountPitch=f?(high?.409:.735)*first+(high?.38:.65)*next:clamp(pitch,-.34,.26)*a+(high?-.043:.043)*next;
    p.mountYaw=f?side*(.10*first-.15*next):clamp(yaw,-.32,.32)*a+(high?.036:-.036)*next;
    p.extend=f?.34*first+.52*next:0;p.flex=.42*a;p.headJaw=.13*next;break;
  }
 }
 if(move==='step'||move==='back'){
  const u0=move==='step'?.13:.11,u1=move==='step'?.59:.86;
  const rhythm=Math.sin(Math.PI*clamp((u-u0)/(u1-u0),0,1));
  const stride=sampleBrachioIdle(form,high,side,{...newBrachioDrive(),speed:rhythm*2.2,distance:travel});
  p.footLocal=stride.footLocal;p.footLift=stride.footLift;
  if(!f)p.spurStow=move==='step'?env(u,.025,.13,.64,.94):env(u,.018,.11,.88,.99);
 }
 if(!f&&move!=='high'&&move!=='low'){
  const base=high?-.025:.047;
  p.mountPitch+=move==='brace'||move==='back'||move==='step'?0:base;
 }
 return {pose:p,travel};
}
export const brachioMoveGate=(m:BrachioMove,transition:boolean,combat:boolean,speed:number,lock:boolean,meter:number)=>{
 if(transition)return '先完成落地变形';
 if(attack(m)&&!combat)return '先进入演练；展示不造成伤害';
 if((m==='survey'||m==='press'||m==='indexed')&&Math.abs(speed)>.32)return '松开方向，四柱／膝驻时才能定线';
 if((m==='press'||m==='indexed')&&!lock)return '先按 R 在当前落足位置定线';
 if(m==='indexed'&&meter<100)return '双段复测需要满蓄能';
 return null;
};
export function advanceBrachioMove(move:BrachioMove,time:number,dt:number,index:number){
 const s=BRACHIO_MOVES[move],t=Math.min(s.duration,time+Math.max(0,dt)),beat=s.beats[index];
 return beat!==undefined&&t>=beat*s.duration-1e-8?{t:beat*s.duration,u:beat,beat:true,done:false}:
  {t,u:t/s.duration,beat:false,done:t>=s.duration};
}
const nOf=(s:string)=>+s.slice(s.lastIndexOf('_')+1);
export function brachioFoot(name:string,form:BrachioForm):number{
 if(name.startsWith('BrachioCradleArm_')&&form==='beast'&&nOf(name)>=456)return nOf(name)%2;
 if(name.startsWith('ShinGreaveGuard_Brachio_')&&(nOf(name)>=552||form==='robot'&&nOf(name)%2===1&&nOf(name)>=399&&nOf(name)<=475))return 2+nOf(name)%2;
 if(form==='robot'&&name.startsWith('BrachioRecoilSpade_')&&nOf(name)>=348)return 4;
 return -1;
}
export const brachioMuzzle=(name:string)=>name===BRACHIO_TERMINALS.muzzle;
export const brachioProbePart=(name:string,form:BrachioForm)=>{
 if(name.startsWith('BrachioNeckRail_')&&[336,337,338,339,340,341].includes(nOf(name)))return 'head';
 if(/^BrachioCradleArm_/.test(name)&&nOf(name)>=456)return nOf(name)%2?'right':'left';
 return null;
};
type PoseIO={x:number;y:number;z:number;rx:number;ry:number;rz:number};
const hinge=(o:PoseIO,c:BrachioPoint,p:number,y:number)=>{
 if(Math.abs(p)+Math.abs(y)<1e-8)return;
 const a=o.y-c[1],b=o.z-c[2],d=o.x-c[0],ca=Math.cos(p),sa=Math.sin(p),cb=Math.cos(y),sb=Math.sin(y),z=a*sa+b*ca;
 o.x=c[0]+d*cb+z*sb;o.y=c[1]+a*ca-b*sa;o.z=c[2]+z*cb-d*sb;o.rx+=p;o.ry+=y;
};
export function setBrachioPart(s:FullForgePartBlueprint,p:BrachioPose,o:PoseIO){
 const n=s.name,i=nOf(n);
 if(n.startsWith('BrachioNeckRail_')){
  if(p.form==='beast'){
   const k=Math.min(1,Math.floor(i/14)/23);
   // Progressive root-to-tip flex; head terminals all share one rigid skull transform.
   hinge(o,[0,2.28,1.13],p.mountPitch*(.26+.74*k),p.mountYaw*(.24+.76*k));
   o.z+=p.extend*k*k;
   if(i===337||i===338)hinge(o,[o.x,o.y-.052,o.z-.19],p.headJaw,0);
  }else hinge(o,[1.24,3.82,.20],p.mountPitch,p.mountYaw);
 }else{
  const front=n.startsWith('BrachioCradleArm_'),back=n.startsWith('ShinGreaveGuard_Brachio_')||n.startsWith('BrachioKneelThigh_');
  if(front||back){
   const isFront=front&&p.form==='beast',id=(i%2)+(isFront?0:2);
   if(front&&!isFront){
    o.y-=p.flex*.092;
    if(p.toe>0&&i%2===(p.side>0?1:0)){
     const f=smooth(Math.floor(Math.floor(i/2)/12)/19);
     o.z+=p.toe*1.37*f*f;o.y-=p.toe*.39*f*f;
    }
    return;
   }
   const s=smooth(Math.floor(Math.floor(i/2)/12)/(isFront?19:23));
   o.z+=p.footLocal[id]*s;
   o.y+=p.footLift[id]*s;
   if(p.footLift[id]===0)o.y-=p.flex*.11*(1-s);
   if(isFront&&p.toe>0&&i%2===(p.side>0?1:0)) {
    o.x-=p.side*p.toe*.32*s*s;
    o.z+=p.toe*1.49*s*s;
    o.y+=p.toe*1.34*s*s;
   }
  }else if(!n.startsWith('BrachioRecoilSpade_'))o.y-=p.flex*.10;
  else{
   o.y-=p.flex*.08*(1-i/360);
   // Real trailing brace rotates up on its existing pelvic pivot during travel.
   // Every tail/spade solid follows the same rigid motion, never deforms/scales away.
   if(p.form==='robot'&&p.spurStow>0)hinge(o,[0,1.4,-.37],p.spurStow*.255,0);
  }
 }
}
export interface BrachioGeometry {
 floor:number;pads:number[];
 head:BrachioPoint[];left:BrachioPoint[];right:BrachioPoint[];
 muzzle:{origin:BrachioPoint;axis:BrachioPoint}|null;
 hull:{min:BrachioPoint;max:BrachioPoint}[];
}
export function newBrachioGeometry():BrachioGeometry{
 return {floor:Infinity,pads:[Infinity,Infinity,Infinity,Infinity,Infinity],head:[],left:[],right:[],muzzle:null,
  hull:Array.from({length:9},()=>({min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]}))};
}
export function brachioHullGroup(name:string):number{
 const i=nOf(name);
 if(name.startsWith('BrachioNeckRail_'))return Math.min(3,Math.floor(i/90));
 if(name.startsWith('BrachioRecoilSpade_'))return 4;
 if(name.startsWith('BrachioFortressTorso_')||name.startsWith('BrachioSniperHelm_'))return 5;
 if(name.startsWith('BrachioCradleArm_'))return 6+i%2;
 if(name.startsWith('ShinGreaveGuard_Brachio_')||name.startsWith('BrachioKneelThigh_'))return 8;
 return 5;
}
export type BrachioLock={form:BrachioForm;high:boolean; x:number;z:number; heading:number;expires:number;line?:{origin:BrachioPoint;axis:BrachioPoint}};
export function validBrachioLock(l:BrachioLock|null,form:BrachioForm,high:boolean,at:BrachioDrive,sec:number){
 return l!==null&&l.form===form&&l.high===high&&sec<l.expires&&Math.hypot(at.x-l.x,at.z-l.z)<.55&&
  Math.abs(Math.atan2(Math.sin(at.yaw-l.heading),Math.cos(at.yaw-l.heading)))<.13;
}
