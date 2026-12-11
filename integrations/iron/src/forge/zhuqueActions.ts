import {Euler,Quaternion,Vector3} from 'three';
import {ZHU_BEAK,zhuIndex,zhuSideOf,zhuRobotWing,zhuWingJoint,type ZhuPos} from './zhuqueBody';
import type {FullForgePartBlueprint} from './forgeAssembly514';
export type ZhuSide=-1|1;
export type ZhuForm='beast'|'robot';
export type ZhuMove='stroke'|'sweep'|'peck'|'heel'|'screen'|'wheel'|'gather'|'raise'|'lower'|'crown';
export const ZHU_MOVES:Record<ZhuMove,{label:string;duration:number;beats:readonly number[]}>={
 stroke:{label:'振翎入拍',duration:.60,beats:[.44]},
 sweep:{label:'回翎过界',duration:.87,beats:[.51]},
 peck:{label:'点朱',duration:.75,beats:[.59]},
 heel:{label:'鹊胫掠步',duration:.90,beats:[.65]},
 screen:{label:'折翎偏挡',duration:.76,beats:[]},
 wheel:{label:'绕轴摆尾',duration:.51,beats:[]},
 gather:{label:'抱翼沉身',duration:.56,beats:[]},
 raise:{label:'扬冠',duration:.45,beats:[]},
 lower:{label:'伏冠',duration:.45,beats:[]},
 crown:{label:'南宫双返',duration:1.50,beats:[.29,.67]},
};
export interface ZhuDrive{
 x:number;z:number;yaw:number;height:number;vy:number;push:number;strafe:number;bank:number;lean:number;moment:number;gait:number;distance:number;
 wing:'ground'|'hover'|'settle'; pulse:number; lastSide:ZhuSide|null;lastStroke:number;returnSec:number;altStreak:number;beat:boolean;
}
const clamp=(u:number,l=0,h=1)=>Math.max(l,Math.min(h,u)),tau=Math.PI*2;
const ease=(u:number)=>{const k=clamp(u);return k*k*(3-2*k);};
const damp=(a:number,b:number,n:number,d:number)=>a+(b-a)*(1-Math.exp(-n*d));
export function restZhu():ZhuDrive{return {x:0,z:0,yaw:0,height:0,vy:0,push:0,strafe:0,bank:0,lean:0,moment:0,gait:0,distance:0,
 wing:'ground',pulse:0,lastSide:null,lastStroke:0,returnSec:0,altStreak:0,beat:false};}
export const zhuInBeat=(d:ZhuDrive)=>d.wing==='hover'&&d.pulse>=.17&&d.pulse<=.70;
export const zhuGlow=(pulse:number,hover:boolean,returned:boolean)=>hover?.22+1.06*ease((pulse-.12)/.09)*(1-ease((pulse-.69)/.10))+(returned?.28:0):.10;
export function setZhuFlight(d:ZhuDrive,open:boolean):ZhuDrive{
 if(open&&d.wing==='ground')return {...d,wing:'hover',vy:1.96,pulse:.08,returnSec:0,altStreak:0,lastSide:null,beat:false};
 if(!open&&d.wing==='hover')return {...d,wing:'settle',vy:Math.min(d.vy,-.57),returnSec:0,altStreak:0,beat:false};
 return d;
}
export function beginZhuStroke(d:ZhuDrive,s:ZhuSide):ZhuDrive{
 const chain=d.lastSide!==null&&d.lastSide!==s&&d.lastStroke<1.55;
 return {...d,lastSide:s,lastStroke:0,returnSec:0,altStreak:chain?Math.min(3,d.altStreak+1):1,beat:false};
}
export function stampZhuStroke(d:ZhuDrive){
 return {...d,returnSec:d.wing==='hover'?.84:0,beat:d.wing==='hover'};
}
export const cancelZhuReturn=(d:ZhuDrive):ZhuDrive=>({...d,returnSec:0,beat:false});
export const zhuMatchForm=(morphProgress:number)=>morphProgress<.50?0:1;
export const canZhuSweep=(d:ZhuDrive)=>d.wing==='hover'&&d.height>.19&&d.beat&&d.returnSec>.10;
export function gateZhu(m:ZhuMove,d:ZhuDrive,s:ZhuSide,busy:boolean,meter:number,battle:boolean){
 if(m==='screen')return null;
 if(busy)return '等待当前翎片回位';
 if(m==='stroke'&&(!zhuInBeat(d)||(d.lastSide===s&&d.lastStroke<1.55)))return '等冠轮过亮拍，并换到另一侧翼';
 if(m==='sweep'&&!canZhuSweep(d))return '振翎真正落拍后，在回势消失前按 T';
 if(m==='crown'&&(!battle||meter<100||!canZhuSweep(d)))return '双返需要满能量和刚入拍的真回势';
 if((m==='wheel'||m==='gather')&&d.wing!=='hover')return '先展开空中翼轴';
 return null;
}
export function stepZhu(d:ZhuDrive,f:ZhuForm,fwd:number,turn:number,dt:number,a?:{m:ZhuMove;u:number;side:ZhuSide}):ZhuDrive{
 const t=clamp(dt,0,.040),u=a?.u??0,s=a?.side??1,m=a?.m;
 const pulse=(d.pulse+t*1.05)%1,hover=d.wing==='hover',floor=d.wing==='ground';
 let bank=damp(d.bank,hover?turn*.24+(m==='stroke'?s*.31*Math.sin(Math.PI*u):m==='wheel'?s*.69*Math.sin(Math.PI*u):m==='sweep'?s*.28*Math.sin(Math.PI*u):0):turn*.09,8,t);
 let lean=damp(d.lean,m==='raise'?-.23:m==='lower'?.28:m==='gather'?.43:0,7,t);
 let target=hover?fwd*(f==='beast'?3.1:2.85):floor?fwd*(f==='beast'?2.05:1.88):0;
 if(m==='sweep')target+=4.38*Math.sin(Math.PI*ease(u));
 if(m==='crown')target+=3.49*Math.abs(Math.sin(tau*u));
 if(m==='peck')target+=(f==='beast'?9.42:8.75)*Math.sin(Math.PI*ease(u));
 if(m==='heel')target+=(floor?9.05:f==='beast'?8.69:8.05)*Math.sin(Math.PI*ease(u));
 const push=damp(d.push,target,hover?5.5:7.7,t);
 const strafe=damp(d.strafe,m==='wheel'?s*2.1*Math.sin(Math.PI*u):m==='heel'?s*1.52*Math.sin(Math.PI*u):0,7.6,t);
 const yaw=d.yaw+(-turn*(hover?1.85:1.35)+bank*.22+(m==='wheel'?s*.45*Math.sin(Math.PI*u):0))*t;
 const nx=clamp(d.x+(Math.sin(yaw)*push+Math.cos(yaw)*strafe)*t,-6.60,6.60),nz=clamp(d.z+(Math.cos(yaw)*push-Math.sin(yaw)*strafe)*t,-13,18);
 const advance=Math.hypot(nx-d.x,nz-d.z),gait=d.gait+t*(.45+Math.abs(push)*3.5);
 let wing=d.wing,height=d.height,vy=d.vy;
 if(!floor){
  const initial=d.pulse<.38&&d.lastSide===null&&height<.74;
  const a0=hover&&m==='stroke'?6.9*Math.max(0,Math.sin(Math.PI*clamp((u-.11)/.70)))*(1+.055*d.altStreak):0;
  const a1=hover&&m==='sweep'?1.15*Math.sin(Math.PI*u):hover&&m==='gather'?-3.0*Math.sin(Math.PI*u):0;
  vy=(vy+(a0+a1-(hover?(initial?.58:1.54):2.34))*t)*Math.exp(-(hover?.61:.79)*t);
  height=Math.max(0,height+vy*t);
  if(height>2.83&&vy>0){height=2.83;vy*=Math.exp(-8*t);}
  if(height===0&&vy<0){vy=0;wing='ground';}
 }
 const w=damp(d.moment,wing==='ground'?clamp(Math.abs(push)*.63):0,7.2,t);
 return {x:nx,z:nz,yaw,height,vy,wing,push,strafe,bank,lean,moment:w,gait,distance:d.distance+advance,pulse,
  lastSide:wing==='hover'?d.lastSide:null,lastStroke:d.lastStroke+t,returnSec:wing==='hover'?Math.max(0,d.returnSec-t):0,
  altStreak:wing==='hover'?d.altStreak:0,beat:d.beat&&wing==='hover'&&d.returnSec>t};
}
export const activeZhuMap:Readonly<Record<string,ZhuMove>>=Object.freeze({KeyR:'stroke',KeyT:'sweep',KeyF:'peck',KeyX:'heel',KeyU:'screen',KeyV:'wheel',KeyB:'gather',KeyJ:'raise',KeyG:'lower',KeyO:'crown'});
export function isZhuKey(mode:string,id:string,k:string){
 return mode==='cybertron_forge_514'&&id==='sh_zhuque'&&['KeyL','KeyR','KeyT','KeyF','KeyX','KeyU','KeyV','KeyB','KeyJ','KeyG','KeyO','KeyQ','KeyC'].includes(k);
}
export function tickZhu(m:ZhuMove,time:number,d:number,beat:number){
 const profile=ZHU_MOVES[m],now=Math.min(profile.duration,time+clamp(d,0,.040)),u=clamp(now/profile.duration);
 return {now,u,beat:beat<profile.beats.length&&u+1e-9>=profile.beats[beat],done:now>=profile.duration-1e-9};
}
export interface ZhuPose{
 kit:'sh_zhuque';form:ZhuForm;move:ZhuMove|undefined;u:number;side:ZhuSide;pulse:number;wing:[number,number];legY:[number,number];legZ:[number,number];
 gate:number;plume:number;preen:number;wrist:number;head:number;shell:number;sample:boolean;guard:boolean;season:number;alt:number;glow:number;
}
export function poseZhu(f:ZhuForm,d:ZhuDrive,s:ZhuSide,m?:ZhuMove,u=0,reduce=false):ZhuPose{
 const soft=reduce?.70:1,arc=ease(clamp((u-.04)/.57))*(1-ease((u-.72)/.27)),wave=Math.sin(Math.PI*clamp(u)),a=d.wing!=='ground';
 const folded=d.wing==='ground'?-.23:-.04,beat=a?Math.sin(d.pulse*tau)*.078:0,down=m==='stroke'?wave:0;
 const low=m==='gather'?-.64*arc:0,mid=m==='wheel'?s*.23*wave:0;
 const fore=m==='sweep'?1.28*arc:m==='crown'?.95*Math.abs(Math.sin(tau*u)):m==='peck'?.72*arc:0;
 const wing=(k:ZhuSide)=>folded+beat+k*(d.bank*.73+mid)+(k===s?-.54*down: .23*down)+low;
 const tuck=ease(d.height/.78),v=[Math.sin(d.gait)*d.moment*(1-tuck),Math.sin(d.gait+Math.PI)*d.moment*(1-tuck)];
 const foot=(i:number)=>Math.max(0,v[i])*.143+.38*tuck;
 const side=(i:number)=>i===0?-1:1;
 return {kit:'sh_zhuque',form:f,move:m,u,side:s,pulse:d.pulse,wing:[wing(-1),wing(1)],
  legY:[foot(0)+(m==='heel'&&s===side(0)?(f==='beast'?.70:.39)*arc:0),foot(1)+(m==='heel'&&s===side(1)?(f==='beast'?.70:.39)*arc:0)],
  legZ:[.074*v[0]-.126*tuck+(m==='heel'&&s===-1?(f==='beast'?1.97:1.41)*arc:0),.074*v[1]-.126*tuck+(m==='heel'&&s===1?(f==='beast'?1.97:1.41)*arc:0)],
  gate:fore,plume:(d.bank*.32+(m==='stroke'?-.15*s*wave:0)+(m==='wheel'?.19*s*wave:0))*soft,
  preen:(d.lean+(m==='lower'?.35*arc:m==='raise'?-.22*arc:0))*soft,
  wrist:fore*(m==='peck'?.55:1),head:(m==='peck'?.73*arc:.11*down)+d.lean*.30,
  shell:m==='screen'?1.11*arc:0,sample:false,guard:m==='screen'&&u>.24&&u<.72,
  season:m==='crown'&&u>.48?1:0,alt:d.height,glow:zhuGlow(d.pulse,d.wing==='hover',canZhuSweep(d))};
}
const e=new Euler(),q=new Quaternion(),jq=new Quaternion(),pt=new Vector3(),base=new Vector3();
function rotate(p:ZhuPos,a:ZhuPos,b:ZhuPos,rx:number,ry:number,rz:number,ts?:ZhuPos){
 base.set(...b); jq.setFromEuler(e.set(rx,ry,rz));pt.set(...p).sub(base).applyQuaternion(jq).add(base);
 q.setFromEuler(e.set(...a)).premultiply(jq); e.setFromQuaternion(q);
 p[0]=pt.x+(ts?.[0]??0);p[1]=pt.y+(ts?.[1]??0);p[2]=pt.z+(ts?.[2]??0);a[0]=e.x;a[1]=e.y;a[2]=e.z;
}
export function articulateZhu(n:string,p:ZhuPos,a:ZhuPos,d:ZhuPose){
 const side=zhuSideOf(n),j=side>0?1:0,f=d.form==='beast';
 if(n.includes('_Leg_')){
  const i=Number(n.slice(n.lastIndexOf('_')+1)),u=ease(Math.max(0,(i-18)/260));
  p[1]+=d.legY[j]*u;p[2]+=d.legZ[j]*u; a[0]-=.30*u*d.legY[j];return;
 }
 if(n.startsWith('ZhuquePhoenixWing_')||n.includes('_ArmPauldron_')&&f){
  const v=d.season?side===-d.side:side===d.side,front=v?d.gate:0;
  const w=d.wing[j],g=d.shell*(v?1:.30);
  rotate(p,a,f?zhuWingJoint(side):zhuRobotWing(side),.089*front,-side*(front*.93+g*.55),side*(w-g*.45));
  return;
 }
 if(!f&&(n.includes('_ArmPauldron_L_')||n.includes('_WeaponPart_')||n.endsWith('MythicBladeCore')||n.endsWith('LeftIonEmitter'))){
  rotate(p,a,zhuRobotWing(-1),.24*d.wrist,(d.season?.64:d.side<0?-.53:.56)*d.wrist,.104*d.wrist);
  // Both palm and rib armor share these rotations. The implement never leaves the hand.
  return;
 }
 if(n.includes('_AbdomenPelvis_')||(f&&n.includes('_WeaponPart_'))||(f&&n.endsWith('MythicBladeCore'))||(f&&n.endsWith('LeftIonEmitter'))){
  const petal=n.includes('_AbdomenPelvis_')?Math.floor(Number(n.slice(n.lastIndexOf('_')+1))/84)-2:0;
  const fanned=petal*(.042*Math.sin(Math.PI*d.u)*(d.move==='stroke'||d.move==='sweep'||d.move==='crown'?1:0)+d.plume*.07);
  rotate(p,a,f?[petal*.071,1.85,-.48]:[petal*.071,1.85,-.12],d.preen*.23+d.plume*.035*petal,d.plume+fanned,-d.plume*.32);return;
 }
 const crown=n===ZHU_BEAK||n.includes('_Eye_')||n.includes('_CrownHorn_')||n==='ZhuquePhoenixHelm_0'||n.endsWith('_Crest');
 if(f&&d.move==='peck'&&n.includes('_Sculpt_')){
   const neck=ease(zhuIndex(n)/57);
   rotate(p,a,[0,2.24,.53],d.head*.51*neck,0,0,[d.side*.12*neck*d.head,-.43*neck*d.head,.91*neck*d.head]);return;
 }
 if(crown){
   if(f&&d.move==='peck'){
    rotate(p,a,[0,2.24,.53],d.head*.71,0,0,[d.side*.12*d.head,-.43*d.head,.91*d.head]);return;
   }
   rotate(p,a,f?[0,2.40,.62]:[0,3.12,.31],d.head*.79,0,0);
 }
}
export type ZhuBox={min:ZhuPos;max:ZhuPos};
export interface ZhuGeometry{floor:number;pads:number[];contact:ZhuPos[];screen:ZhuPos[];shell:ZhuBox[]; lead:ZhuPos|null;}
export function makeZhuProbe():ZhuGeometry{
 return {floor:Infinity,pads:[Infinity,Infinity],contact:[],screen:[],lead:null,
 shell:Array.from({length:6},()=>({min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]}))};
}
export function zhContact(p:FullForgePartBlueprint,d:ZhuPose){
 const n=p.name,i=p.id,f=d.form==='beast',v=d.season?-d.side:d.side,side=zhuSideOf(n);
 if(d.move==='peck')return f?n===ZHU_BEAK:i>=2437&&i<=2469;
 if(d.move==='heel')return i>=1620&&i<2200&&side===v&&zhuIndex(n)>=274;
 if(d.move==='sweep'||d.move==='crown'){
  if(!f)return i>=2380&&i<2480;
  if(!n.startsWith('ZhuquePhoenixWing_')||side!==v)return false;
  const q=Number(n.slice(n.lastIndexOf('_')+1))-36;
  return q%12>=4&&Math.floor(q/12)<=9;
 }
 return false;
}
export function zhScreen(p:FullForgePartBlueprint,d:ZhuPose){
 const k=p.id,n=p.name,s=zhuSideOf(n);
 return k>=1332&&k<1620&&s===d.side&&Number(n.slice(n.lastIndexOf('_')+1))%12<9;
}
export const zhuControls={stroke:'振翎入拍',sweep:'回翎过界',flight:'展开悬翼',crown:'南宫双返'} as const;
