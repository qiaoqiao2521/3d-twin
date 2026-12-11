import type {FullForgePartBlueprint} from './forgeAssembly514';
import {ALLO_HEAD_DOCK,alloToolDock} from './allosaurusBody';
export type AlloSide=-1|1;
export type AlloForm='beast'|'robot';
export type AlloMove='catch'|'counter'|'jab'|'cross'|'cover'|'turnout'|'retract'|'raise'|'lower'|'finish';
export type AlloPoint=[number,number,number];

export const ALLO_MOVES:Record<AlloMove,{label:string;duration:number;beats:readonly number[]}>={
 catch:{label:'上颚／扣件合口',duration:1.12,beats:[]},
 counter:{label:'贴壳反剪',duration:.76,beats:[.51]},
 jab:{label:'短颚／短握碰击',duration:1.06,beats:[.53]},
 cross:{label:'挪肩缘切',duration:1.09,beats:[.64]},
 cover:{label:'开口脱载',duration:.65,beats:[]},
 turnout:{label:'侧旋换翼',duration:.72,beats:[]},
 retract:{label:'反步退颚',duration:.70,beats:[]},
 raise:{label:'抬撑',duration:.61,beats:[]},
 lower:{label:'低扣',duration:.61,beats:[]},
 finish:{label:'收口再反切',duration:1.64,beats:[.39,.73]},
};
const c=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const z=(x:number)=>c(x)**2*(3-2*c(x));
const rise=(u:number,a:number,b:number)=>z((u-a)/(b-a));
const band=(u:number,a:number,b:number,d:number,e:number)=>rise(u,a,b)*(1-rise(u,d,e));
export const isAlloKey=(engine:string,id:string,key:string)=>engine==='cybertron_forge_514'&&id==='j_allosaurus'&&/^Key[RTFXUVBJGOQLC]$/.test(key);
export const insideAlloClosure=(time:number)=>time>=ALLO_MOVES.catch.duration*.545&&time<ALLO_MOVES.catch.duration*.936;
export function gateAllo(m:AlloMove,airborne:boolean,battle:boolean,speed:number,meter:number){
 if(airborne)return '两形只在地面行猎';
 if(!battle&&['counter','jab','cross','finish'].includes(m))return '进入演练再试刀面接触';
 if(m==='catch'&&Math.abs(speed)>2.0)return '先收住来速才能合口';
 if(m==='finish'&&meter<100-1e-7)return '收口再反切需要满战斗能量';
 return null;
}
export interface AlloDrive{x:number;z:number;yaw:number;speed:number;travel:number;}
export const restAllo=():AlloDrive=>({x:0,z:0,yaw:0,speed:0,travel:0});
export function driveAllo(d:AlloDrive,f:AlloForm,dir:number,turn:number,dt:number){
 const h=c(dt,0,.12),want=c(dir,-1,1),max=f==='beast'?4.84:3.47;
 const speed=d.speed+(want*max-d.speed)*-Math.expm1(-h*(want===0?8.0:5.6));
 const yaw=d.yaw-c(turn,-1,1)*h*(f==='beast'?1.52:1.41)*(1-.41*Math.min(1,Math.abs(speed)/max));
 return {x:c(d.x+Math.sin(yaw)*speed*h,-6.6,6.6),z:c(d.z+Math.cos(yaw)*speed*h,-13,18),
  yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),speed,travel:d.travel+speed*h};
}
type Pads=[number,number];
export interface AlloShape {close:number;reach:number;twist:number;lean:number;tail:number;up:number;cinch:number;}
export interface AlloPose extends AlloShape{
 previousSide?:AlloSide; handoff?:number;
 kit:'j_allosaurus';form:AlloForm;side:AlloSide;high:boolean;
 sample:boolean;latch:boolean;guard:boolean;fore:'jaw'|'edge'|'none';
 feetX:Pads;feetY:Pads;feetZ:Pads;
}
export type AlloCarry=AlloShape&Pick<AlloPose,'side'|'feetX'|'feetY'|'feetZ'>;
function gait(q:AlloPose,x:number,w:number,dist:number,step:number,rate:number){
 const duty=.54,ramp=.15,gain=1/(1-ramp);
 if(!Number.isFinite(dist)||!Number.isFinite(step)||step<1e-6)return;
 for(let k=0;k<2;k++){
  const ph=k*.5,t=((dist/step+ph)%1+1)%1,a=c((t-duty)/(1-duty));
  const s=a<ramp?gain*a*a/(2*ramp):a>1-ramp?1-gain*(1-a)**2/(2*ramp):gain*(a-ramp*.5);
  const len=(ph-t+s)*step*rate;
  q.feetX[k]=x*len;q.feetZ[k]=w*len;q.feetY[k]=Math.sin(Math.PI*a)**2*rate*(q.form==='beast'?.215:.205);
 }
}
export function idleAllo(f:AlloForm,s:AlloSide,hi:boolean,d:AlloDrive):AlloPose{
 const q:AlloPose={kit:'j_allosaurus',form:f,side:s,high:hi,close:0,reach:0,twist:0,lean:0,tail:0,up:hi?.12:0,cinch:0,
  sample:false,latch:false,guard:false,fore:'none',feetX:[0,0],feetY:[0,0],feetZ:[0,0]};
 const w=c(Math.abs(d.speed)/1.6);
 if(w>.00001){
  gait(q,0,1,d.travel,f==='beast'?.97:.84,w);q.tail=.12*w*Math.sin(d.travel*4.9);
  q.lean=.06*w*Math.sign(d.speed);
 }
 return q;
}
function path(m:AlloMove,f:AlloForm,s:AlloSide,u:number):[number,number]{
 const beast=f==='beast';
 switch(m){
 case 'catch':{const t=rise(u,.09,.62);return [s*.21*t,(beast?2.58:3.10)*t];}
 case 'counter':{const t=rise(u,.02,.51);return [s*.18*t,(beast?.93:1.09)*t];}
 case 'jab':{const t=rise(u,.11,.53);return [s*.09*t,(beast?3.12:3.72)*t];}
 case 'cross':return [s*1.00*rise(u,.14,.65),(beast?3.53:3.65)*rise(u,.14,.64)];
 case 'turnout':{const t=rise(u,.07,.93);return [s*1.35*t,.24*t];}
 case 'retract':{const t=rise(u,.12,.85);return [s*.31*t,-1.24*t];}
 case 'finish':return [s*(.26*rise(u,.10,.39)-.43*rise(u,.47,.73)),(beast?3.44:3.59)*rise(u,.11,.39)+.56*rise(u,.48,.73)];
 default:return [0,0];
 }
}
export function poseAllo(m:AlloMove,f:AlloForm,s:AlloSide,hi:boolean,u:number,carry:AlloCarry|null=null,reduced=false){
 const q=idleAllo(f,s,hi,restAllo()),p=path(m,f,s,u),imp=band(u,.10,.47,.67,.99);
 switch(m){
  case 'catch':{
   const grip=band(u,.16,.62,.905,.998),riseHead=hi?.11:-.11;
   q.close=.91*grip;q.reach=.38*grip;q.twist=.20*s*grip;q.lean=.20*grip;q.tail=-.18*s*grip;
   q.up+=riseHead*grip;q.latch=insideAlloClosure(u*ALLO_MOVES.catch.duration);q.fore='edge';break;
  }
  case 'counter':
   q.close=.65*imp;q.reach=(f==='beast'?.61:1.02)*imp;q.twist=s*(f==='beast'?-.58:.82)*imp;
   q.lean=(f==='beast'?.27:.47)*imp;q.up+=(hi?.23:f==='beast'?-.20:-.35)*imp;
   q.tail=s*.29*imp;q.fore='edge';
   if(f==='robot'){q.side=s===1?-1:1;q.cinch=.66*imp;}
   break;
  case 'jab':
   q.close=.68*imp;q.reach=.58*imp;q.twist=s*.09*imp;q.lean=.19*imp;q.up+=(hi?.24:-.11)*imp;q.fore='jaw';break;
  case 'cross':
   q.close=.30*imp;q.reach=.70*imp;q.lean=.12*imp;q.twist=-s*.57*imp;q.tail=s*.27*imp;q.fore='edge';break;
  case 'cover':{
   const u2=band(u,.06,.31,.68,.99);q.close=-.82*u2;q.twist=s*.42*u2;q.lean=-.13*u2;
   q.guard=u>=.27&&u<=.76;break;
  }
  case 'turnout':q.close=-.26*imp;q.twist=s*.63*imp;q.tail=-s*.31*imp;q.lean=-.11*imp;break;
  case 'retract':q.close=-.46*imp;q.twist=-s*.15*imp;q.tail=s*.24*imp;q.lean=-.27*imp;break;
  case 'raise':q.up+=.27*rise(u,.08,.93);break;
  case 'lower':q.up-=.23*rise(u,.08,.89);break;
  case 'finish':{
   const a=band(u,.10,.37,.43,.50),b=band(u,.48,.70,.78,.99);
   q.side=u<.49?s:s===1?-1:1;q.close=.93*a+.65*b;q.reach=.44*a+.80*b;
   q.lean=.16*a+.28*b;q.twist=s*(.23*a+.55*b);q.up+=hi?.30*b:-.14*a;q.tail=s*(-.21*a+.36*b);q.fore='edge';break;
  }
 }
 if(carry){
  const mix=1-rise(u,0,.29);q.previousSide=carry.side;q.handoff=mix;
  for(const n of ['close','reach','twist','lean','tail','up','cinch'] as const)q[n]=q[n]*(1-mix)+carry[n]*mix;
 }
 const start=m==='finish'&&u>.46?.46:0,end=m==='finish'&&u<=.46?.46:1;
 const a=path(m,f,s,start),b=path(m,f,s,end),dx=p[0]-a[0],dz=p[1]-a[1];
 const d=Math.hypot(dx,dz),all=Math.hypot(b[0]-a[0],b[1]-a[1]);
 if(d>1e-7&&all>.001){
  const stride=all/Math.max(1,Math.round(all/(f==='beast'?1.04:.98)));
  gait(q,dx/d,dz/d,Math.min(d,all),stride,reduced?.91:1);
 }
 if(carry&&q.handoff)for(const id of ['feetX','feetY','feetZ'] as const)for(let i=0;i<2;i++)
  q[id][i]=q[id][i]*(1-q.handoff)+carry[id][i]*q.handoff;
 return {pose:q,x:p[0],z:p[1]};
}
export function tickAllo(m:AlloMove,time:number,dt:number,beat:number){
 const p=ALLO_MOVES[m],n=Math.min(p.duration,time+Math.max(0,dt)),h=p.beats[beat];
 return h!==undefined&&n>=h*p.duration-1e-8?{time:h*p.duration,u:h,beat:true,done:false}:{time:n,u:n/p.duration,beat:false,done:n>=p.duration};
}
const id=(s:string)=>+s.slice(s.lastIndexOf('_')+1);
const isJaw=(s:string)=>/^AlloDevourerFurnace_|^AlloBeastChestJaw_/.test(s);
const isHead=(s:string)=>/^AlloCrimsonOniHorn_|^AlloOniBerserkerHelm_/.test(s);
const isArm=(s:string)=>/^AlloBerserkerArm_|^AlloRipClaw_/.test(s);
const isTool=(s:string)=>/^AlloChainsawAxe_|^AlloChainsawTooth_/.test(s);
const isLeg=(s:string)=>/^AlloBerserkerThigh_|^ShinGreaveGuard_Allo_/.test(s);
export const alloFoot=(n:string)=>isLeg(n)&&id(n)>=560?id(n)%2:-1;
export const alloHull=(n:string)=>isJaw(n)||isHead(n)?1:isArm(n)?2+id(n)%2:isTool(n)?4+id(n)%2:isLeg(n)?6+id(n)%2:0;
export function alloContact(n:string,q:AlloPose){
 const k=id(n),side=k%2?1:-1;
 if(q.form==='beast'){
  if(!isJaw(n))return null;
  if(q.fore==='jaw'&&k>=317)return 'sweep';
  if(q.fore==='edge'&&k>=301)return 'sweep';
 }else if(q.fore==='edge'&&isTool(n)&&side===q.side&&k>=218||q.fore==='jaw'&&isArm(n)&&side===q.side&&k>=425)return 'sweep';
 return null;
}
export function alloLatch(n:string,q:AlloPose){
 const k=id(n),s=k%2?1:-1;
 return q.form==='beast'?isJaw(n)&&k>=310:isTool(n)&&s===q.side&&k>=230;
}
export function alloCover(n:string,q:AlloPose){
 const k=id(n),side=k%2?1:-1;
 return side===q.side&&(q.form==='beast'?isJaw(n)&&k<120:isTool(n)&&k>=188);
}
export interface AlloGeometry{
 floor:number;pads:number[];shell:{min:AlloPoint;max:AlloPoint}[];
 sweep:AlloPoint[];closure:AlloPoint[];cover:AlloPoint[];
}
export function makeAlloProbe():AlloGeometry{return {floor:Infinity,pads:[Infinity,Infinity],
 shell:Array.from({length:8},()=>({min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]})),sweep:[],closure:[],cover:[]};}
export function articulateAllo(q:AlloPose,p:FullForgePartBlueprint,x:number,y:number,zz:number,o:{x:number;y:number;z:number;rx:number;ry:number;rz:number}){
 const n=p.name,i=id(n),s=i%2?1:-1,active=s===q.side;
 let x1=x,y1=y,z1=zz,rx=0,ry=0,rz=0;
 const pitch=(cy:number,cz:number,a:number)=>{
  const dy=y1-cy,dz=z1-cz,co=Math.cos(a),si=Math.sin(a);y1=cy+dy*co-dz*si;z1=cz+dy*si+dz*co;rx+=a;
 };
 const yaw=(cx:number,cz:number,a:number)=>{
  const dx=x1-cx,dz=z1-cz,co=Math.cos(a),si=Math.sin(a);x1=cx+dx*co+dz*si;z1=cz-dx*si+dz*co;ry+=a;
 };
 const roll=(cx:number,cy:number,a:number)=>{
  const dx=x1-cx,dy=y1-cy,co=Math.cos(a),si=Math.sin(a);x1=cx+dx*co-dy*si;y1=cy+dx*si+dy*co;rz+=a;
 };
 if(isLeg(n)){
  const k=c((i-30)/489),f=i%2;x1+=q.feetX[f]*k;y1+=q.feetY[f]*k;z1+=q.feetZ[f]*k;
 }else if(q.form==='beast'){
  if(isJaw(n)||isHead(n)){
   const [,,cz]=ALLO_HEAD_DOCK;
   if(isJaw(n)&&i>=278)pitch(2.245,1.62,.14-.24*q.close);
   const reach=c((zz-cz)/.79),t=Math.max(.34,reach);
   pitch(2.34,cz,-q.up*.46+q.lean*.32);yaw(0,cz,q.twist*.47);
   z1+=q.reach*.28*reach;y1+=q.up*.30*t;
  }else if(isTool(n)){
   const f=i/359;yaw(0,-.78,q.tail*f*f);
  }else if(isArm(n)){
   const k=c((i-42)/386);pitch(2.05,.83,-q.lean*.45*k);z1+=q.reach*.28*k;
  }
 }else if(isTool(n)||isArm(n)){
  const [cx,cy,cz]=alloToolDock(q.form,s);
  const f=isTool(n)?c((i+20)/126,.18,1):c((i-28)/255);
  const transition=q.handoff??0,mag=(active?1:.32)*(1-transition)+(q.previousSide===s?1:.32)*transition;
  pitch(cy,cz,mag*f*(q.lean*.63-q.up*.45));
  yaw(cx,cz,mag*f*(q.twist*.67+s*q.close*.15));
  roll(cx,cy,-s*mag*f*q.close*.17);
  x1-=s*f*mag*q.cinch;z1+=f*mag*q.reach*.78;y1+=f*mag*(q.up*.31-q.lean*.45);
 }
 if(!isLeg(n)){
  x1+=q.twist*Math.max(0,y-1.4)*.061;z1+=q.lean*Math.max(0,y-1.4)*.11;
  rz+=q.twist*.09;
 }
 o.x=x1;o.y=y1;o.z=z1;o.rx=rx;o.ry=ry;o.rz=rz;return true;
}
export const ALLO_KEYS:Readonly<Record<string,AlloMove|'answer'|undefined>>={KeyR:'catch',KeyT:'answer',KeyF:'jab',KeyX:'cross',KeyU:'cover',KeyV:'turnout',KeyB:'retract',KeyJ:'raise',KeyG:'lower',KeyO:'finish'};
