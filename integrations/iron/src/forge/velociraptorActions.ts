import type {FullForgePartBlueprint} from './forgeAssembly514';

export type RaptorForm='beast'|'robot';
export type RaptorSide=-1|1;
export type RaptorPoint=[number,number,number];
export type RaptorMove='register'|'slice'|'low'|'cross'|'tuck'|'retreat'|'up'|'down'|'exchange';
export const RAPTOR_MOVES:Record<RaptorMove,{name:string;duration:number;beats:readonly number[]}>={
 register:{name:'错足记线',duration:.82,beats:[.72]},
 slice:{name:'负重镰落／反腕回刃',duration:1.21,beats:[.57]},
 low:{name:'低颌点步／短刃挑口',duration:.85,beats:[.54]},
 cross:{name:'并步斜切',duration:1.06,beats:[.56]},
 tuck:{name:'收片掩身',duration:.79,beats:[]},
 retreat:{name:'贴地退闪',duration:.88,beats:[]},
 up:{name:'抬踝预备',duration:.73,beats:[]},
 down:{name:'沉踝压步',duration:.73,beats:[]},
 exchange:{name:'凸刃交换',duration:1.72,beats:[.42,.68]},
};
export const RAPTOR_INPUT:Readonly<Record<string,RaptorMove>>={
 KeyR:'register',KeyT:'slice',KeyF:'low',KeyX:'cross',KeyU:'tuck',KeyV:'tuck',KeyB:'retreat',KeyJ:'up',KeyG:'down',KeyO:'exchange',
};
export const isNativeRaptorKey=(engine:string,id:string,k:string)=>engine==='cybertron_forge_514'&&id==='j_velociraptor'&&Object.hasOwn(RAPTOR_INPUT,k);
const clamp=(t:number,min:number,max:number)=>Math.max(min,Math.min(max,t));
const smooth=(x:number)=>{const u=clamp(x,0,1);return u*u*(3-2*u);};
const open=(u:number,a:number,b:number)=>smooth((u-a)/(b-a));
const env=(u:number,a:number,b:number,c:number,d:number)=>open(u,a,b)*(1-open(u,c,d));
export interface RaptorDrive {x:number;z:number;yaw:number;v:number;distance:number}
export const restRaptor=():RaptorDrive=>({x:0,z:0,yaw:0,v:0,distance:0});
export function driveRaptor(s:RaptorDrive,form:RaptorForm,fw:number,tw:number,dt:number){
 const h=clamp(dt,0,.1),v0=form==='beast'?4.25:3.38,turn=clamp(tw,-1,1);
 const v=s.v+(clamp(fw,-1,1)*v0-s.v)*-Math.expm1(-h*(fw===0?10:7.8));
 const yaw=s.yaw-turn*h*(form==='beast'?1.83:1.58)*(1-.33*clamp(Math.abs(v)/v0,0,1));
 return {x:clamp(s.x+Math.sin(yaw)*v*h,-6.6,6.6),z:clamp(s.z+Math.cos(yaw)*v*h,-13,18),
  yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),v,distance:s.distance+v*h};
}
export interface RaptorPose {kit:'j_velociraptor';form:RaptorForm;side:RaptorSide;front:boolean;
 phase:number;compact:number;tail:number;head:number;jaw:number;blade:number;toe:number;toeForward:number;
 wrist:number;scarf:number; wristOut:number;wristDip:number; footZ:[number,number];footX:[number,number];footY:[number,number];sample:boolean}
export function sampleRaptorIdle(form:RaptorForm,side:RaptorSide,front:boolean,drive:RaptorDrive):RaptorPose{
 const stride=form==='beast'?.86:.72,t=drive.distance/stride,walk=clamp(Math.abs(drive.v)/1.34,0,1);
 const footZ:[number,number]=[0,0],footY:[number,number]=[0,0];
 for(let i=0;i<2;i++){
  const u=((t+i*.50)%1+1)%1;
  if(u<.61)footZ[i]=(.305-u)*stride*walk;
  else{
   footZ[i]=(-.305+.61*smooth((u-.61)/.39))*stride*walk;
   footY[i]=Math.sin((u-.61)/.39*Math.PI)**2*.19*walk;
  }
 }
 return {kit:'j_velociraptor',form,side,front,phase:t,compact:front?0:.20,tail:.16*walk*Math.sin(t*Math.PI*2),head:front?-.018:.096,
  jaw:0,blade:0,toe:0,toeForward:0,wrist:0,scarf:.098*walk,wristOut:0,wristDip:0,footZ,footY,footX:[0,0],sample:false};
}
/** The same path drives the whole rig and the articulation clock; no independent visual glide. */
function raptorShift(move:RaptorMove,b:boolean,side:RaptorSide,u:number){
 switch(move){
  case 'register':return {x:side*.26*open(u,.15,.71),z:0};
  case 'slice':return {z:(b?3.39:2.75)*open(u,.13,.57),x:side*.25*open(u,.21,.57)};
  case 'low':return {z:(b?3.07:2.76)*open(u,.10,.54),x:0};
  case 'cross':return {z:(b?3.56:2.91)*open(u,.11,.56),x:side*.44*open(u,.16,.56)};
  case 'retreat':return {z:-1.12*open(u,.14,.80),x:side*.43*open(u,.16,.80)};
  case 'exchange':return {z:(b?3.45:2.81)*open(u,.11,.42)+.50*open(u,.50,.68),
   x:side*(.19*open(u,.13,.42)-.40*open(u,.49,.68))};
  default:return {x:0,z:0};
 }
}
export function sampleRaptorMove(move:RaptorMove,form:RaptorForm,side:RaptorSide,front:boolean,u:number,reduced=false){
 const b=form==='beast',p=sampleRaptorIdle(form,side,front,restRaptor());
 const prep=env(u,.05,.32,.58,.97),sharp=env(u,.29,.55,.62,.91),s=(reduced?.79:1);
 const {z,x}=raptorShift(move,b,side,u);
 switch(move){
  case 'register':p.compact=.36*prep;p.scarf=.2*prep;p.tail=-.42*prep;break;
  case 'slice':
   p.compact=.32*prep;p.tail=-1.1*sharp;p.head=.11*sharp;p.blade=1.0*sharp;
   p.toe=(front?1.16:.93)*sharp;p.toeForward=(front?1.72:1.81)*sharp;
   p.wrist=1.19*sharp;p.wristOut=1.28*sharp;p.wristDip=(front?.32:.57)*sharp;
   break;
  case 'low':
   p.compact=.22*prep;p.head=(front?.22:.36)*sharp;p.jaw=.40*sharp;
   p.blade=.72*sharp;p.wrist=1.14*sharp;p.wristOut=1.05*sharp;p.wristDip=(front?.35:.52)*sharp;
   break;
  case 'cross':
   p.compact=.16*prep;p.tail=.86*sharp;p.scarf=.4*sharp;p.blade=.94*sharp;
   p.toe=1.02*sharp;p.toeForward=1.75*sharp;p.wrist=.88*sharp;p.wristOut=.91*sharp;p.wristDip=-.17*sharp;
   break;
  case 'tuck':p.compact=.78*s*prep;p.head=.27*s*prep;p.scarf=-.48*prep;break;
  case 'retreat':p.compact=.36*prep;p.tail=.45*prep;break;
  case 'up':p.head=-.183*prep;p.scarf=.32*prep;break;
  case 'down':p.head=.21*prep;p.compact=.60*prep;break;
  case 'exchange':{
   const a=env(u,.18,.42,.46,.55),c=env(u,.48,.68,.73,.94);
   if(u>=.55)p.side=side===1?-1:1;
   p.blade=Math.max(a,c);p.toe=(front?1.09:.94)*a+(front?.85:.72)*c;p.toeForward=1.72*a+1.42*c;
   p.wrist=1.19*a+1.11*c;p.wristOut=1.27*a+1.04*c;p.wristDip=.33*(a+c);p.compact=.34*prep;p.head=.15*(a+c);p.tail=-.84*(a+c);
   break;
  }
 }
 // Full stride cycles on each finite root segment. While a pad is loaded its
 // normalized arc has slope -1 against actor distance, rather than mixing
 // to zero at the derivative cutoff. Both feet physically land at the beat.
 const last=move==='exchange'&&u<.49?.42:1;
 const first=move==='exchange'&&u>=.49?.49:0;
 const a=raptorShift(move,b,side,first),e=raptorShift(move,b,side,last);
 const dx=x-a.x,dz=z-a.z,path=Math.hypot(dx,dz),length=Math.hypot(e.x-a.x,e.z-a.z);
 if(length>1e-5&&path>1e-8){
  const cycle=length/Math.max(1,Math.round(length/(b?.86:.72)));
  const t=Math.min(length,path)/cycle;
  for(const i of [0,1] as const){
   const q=(t+i*.5)%1;
   const raw=q<.61?.305-q:-.305+.61*smooth((q-.61)/.39);
   const offset=(raw-(.305-i*.5))*cycle;
   p.footX[i]=offset*dx/path;p.footZ[i]=offset*dz/path;
   p.footY[i]=(q<.61?0:Math.sin((q-.61)/.39*Math.PI)**2)*.16;
  }
 }
 return {pose:p,z,x};
}
export function tickRaptor(key:RaptorMove,old:number,dt:number,beat:number){
 const d=RAPTOR_MOVES[key],t=Math.min(d.duration,old+Math.max(0,dt)),f=d.beats[beat];
 return f!==undefined&&t>=f*d.duration-1e-8?{t:f*d.duration,u:f,beat:true,done:false}:{t,u:t/d.duration,beat:false,done:t>=d.duration};
}
export interface RaptorMark {form:RaptorForm;side:RaptorSide;front:boolean;expires:number;x:number;z:number;yaw:number;}
export function validRaptorMark(l:RaptorMark|null,form:RaptorForm,side:RaptorSide,front:boolean,d:RaptorDrive,sec:number){
 return !!l&&l.form===form&&l.side===side&&l.front===front&&l.expires>sec&&
  Math.hypot(d.x-l.x,d.z-l.z)<.92&&Math.abs(Math.atan2(Math.sin(d.yaw-l.yaw),Math.cos(d.yaw-l.yaw)))<.23;
}
export function gateRaptor(m:RaptorMove,transform:boolean,active:boolean,v:number,mark:boolean,meter:number){
 if(transform)return '先完成落地变形';
 if((m==='slice'||m==='low'||m==='cross'||m==='exchange')&&!active)return '先进入地面演练';
 if((m==='slice'||m==='exchange')&&!mark)return '先 R 记住当前支点和侧向';
 if(m==='register'&&Math.abs(v)>2.8)return '先卸速，再错足记线';
 if(m==='exchange'&&meter<100)return '满蓄能才允许两次交错回刃';
 return null;
}
const getN=(s:string)=>+s.slice(s.lastIndexOf('_')+1);
export const isRaptorThigh=(n:string)=>/^RaptorSpringThigh_|^ShinGreaveGuard_Raptor_/.test(n);
const isRaptorTail=(n:string)=>n.startsWith('RaptorBackShuriken_');
const isRaptorArm=(n:string)=>/^RaptorNinjaScarf_|^RaptorShinobiArm_/.test(n);
export function raptorPartContact(name:string){
 const i=getN(name);
 if(/^RaptorReverseBlade_/.test(name)&&i>=224)return i%2?'edgeR':'edgeL';
 if(/^RaptorHeadChest_/.test(name)&&[327,328,348,349].includes(i))return 'face';
 if(isRaptorArm(name)&&i>=314)return i%2?'armR':'armL';
 return null;
}
export function raptorLane(n:string){
 const k=getN(n);
 if(n.startsWith('RaptorHeadChest_'))return k>=210?0:1;
 if(isRaptorTail(n))return k<100?2:k<160?3:4;
 if(isRaptorArm(n))return 5+k%2;
 if(isRaptorThigh(n))return 7+k%2;
 if(n.startsWith('RaptorReverseBlade_'))return 9+k%2;
 if(n.startsWith('RaptorShinobiSlitVisor_')||n.startsWith('RaptorShinobiMask_'))return 12;
 return 11;
}
/** Digit II is never counted as the loaded toe; actual outer III and IV soles are measured separately. */
export function raptorSupport(n:string){
 const i=getN(n);return isRaptorThigh(n)&&i>=552?i%2:-1;
}
type PartIO={x:number;y:number;z:number;rx:number;ry:number;rz:number};
function hinge(o:PartIO,at:RaptorPoint,p:number,y:number,r=0){
 if(Math.abs(p)+Math.abs(y)+Math.abs(r)<1e-9)return;
 let dx=o.x-at[0],dy=o.y-at[1],dz=o.z-at[2],c=Math.cos(p),s=Math.sin(p);
 let Y=dy*c-dz*s,Z=dy*s+dz*c;c=Math.cos(y);s=Math.sin(y);
 let X=dx*c+Z*s;Z=Z*c-dx*s;c=Math.cos(r);s=Math.sin(r);
 dx=X*c-Y*s;dy=X*s+Y*c;
 o.x=at[0]+dx;o.y=at[1]+dy;o.z=at[2]+Z;o.rx+=p;o.ry+=y;o.rz+=r;
}
export function deformRaptor(spec:FullForgePartBlueprint,p:RaptorPose,o:PartIO){
 const n=spec.name,i=getN(n),s=i%2?1:-1,b=p.form==='beast',chosen=s===p.side;
 const arm=isRaptorArm(n),claw=n.startsWith('RaptorReverseBlade_'),leg=isRaptorThigh(n);
 if(isRaptorTail(n)){
  const u=i/223;
  hinge(o,b?[0,1.60,-.53]:[0,2.20,-.38],p.compact*.09*u,p.tail*.43*(.20+.80*u),.037*p.tail*u);
 }else if(n.startsWith('RaptorHeadChest_')){
  const u=Math.min(1,i/260);
  if(b){
   hinge(o,[0,2.09,.95],p.head*(.29+.71*u),0);
   if(i===349)hinge(o,[0,2.17,1.794],p.jaw,0);
  }else o.y-=p.compact*.074;
 }
 if(leg||claw&&b){
  const j=leg?Math.floor(i/2):289,u=j/289,k=u*u*(3-2*u),id=i%2;
  o.y+=k*p.footY[id];o.z+=k*p.footZ[id];o.x+=k*p.footX[id];
  o.y-=p.compact*.09*(1-k);
  if(b&&chosen){
   o.y+=k*k*p.toe;
   o.z+=k*k*p.toeForward;
   o.x-=s*k*k*.49*p.blade;
   if(claw)hinge(o,[s*.372,.24+k*k*p.toe,.09+k*k*p.toeForward],-.35*p.blade,0);
  }
 }else if(arm||claw){
  const t=arm?i/479:1;
  o.y-=p.compact*.083;
  if(!b&&chosen){
   const bend=arm?t*t*(3-2*t):1;
   // Rotate wrist and complete reverse edge about the actual hand seat; shoulder stays attached.
   hinge(o,[s*.80,2.46,1.19],p.wrist*.18*bend,s*p.wrist*1.74*bend,s*p.wrist*.28*bend);
   o.z+=p.wristOut*bend;o.x+=s*p.wristOut*.27*bend;o.y-=p.wristDip*bend;
  }
  if(b&&arm)hinge(o,[s*.44,1.86,.67],p.scarf*.24,s*p.scarf*.45);
 }
 if(n.startsWith('RaptorShinobiSlitVisor_')||n.startsWith('RaptorShinobiMask_')||n.startsWith('RaptorLeanWaist_'))o.y-=p.compact*.092;
}
export interface RaptorGeometry {floor:number;pads:number[];sickles:number[];shell:{min:RaptorPoint;max:RaptorPoint}[];
 edgeL:RaptorPoint[];edgeR:RaptorPoint[];face:RaptorPoint[];armL:RaptorPoint[];armR:RaptorPoint[];}
export function raptorGeometry():RaptorGeometry{
 return {floor:Infinity,pads:[Infinity,Infinity],sickles:[Infinity,Infinity],edgeL:[],edgeR:[],face:[],armL:[],armR:[],
  shell:Array.from({length:13},()=>({min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]}))};
}
