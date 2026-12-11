import type {FullForgePartBlueprint} from './forgeAssembly514';
import {diloFanPivot} from './dilophosaurusBody';
export type DiloForm='beast'|'robot';
export type DiloPoint=[number,number,number];
export type DiloSide=-1|1;
export type DiloMove='veil'|'snap'|'cross'|'jab'|'slash'|'screen'|'sidestep'|'backstep'|'lift'|'drop'|'finale';
export const DILO_MOVES:Record<DiloMove,{label:string;duration:number;beats:readonly number[]}>={
 veil:{label:'亮扇引拍',duration:1.48,beats:[]},snap:{label:'先拍同侧夹扇',duration:.89,beats:[.55]},
 cross:{label:'后拍反侧翻扇',duration:1.26,beats:[.66]},jab:{label:'短颚／扇骨点刺',duration:.89,beats:[.50]},
 slash:{label:'侧肢斜走扫扇',duration:1.10,beats:[.61]},screen:{label:'贴身收扇屏护',duration:.83,beats:[]},
 sidestep:{label:'交脚错阶',duration:.99,beats:[]},backstep:{label:'折足回撤',duration:.93,beats:[]},
 lift:{label:'举扇高位',duration:.71,beats:[]},drop:{label:'落扇低位',duration:.76,beats:[]},
 finale:{label:'双门换手',duration:1.93,beats:[.36,.74]},
};
export const DILO_KEYS:Readonly<Record<string,DiloMove|'answer'>>={KeyR:'veil',KeyT:'answer',KeyF:'jab',KeyX:'slash',KeyU:'screen',KeyV:'sidestep',KeyB:'backstep',KeyJ:'lift',KeyG:'drop',KeyO:'finale'};
export const isDiloKey=(engine:string,id:string,c:string)=>engine==='cybertron_forge_514'&&id==='j_dilophosaurus'&&Object.hasOwn(DILO_KEYS,c);
const lim=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
const ease=(u:number)=>{const v=lim(u,0,1);return v*v*(3-2*v);};
const rise=(t:number,a:number,b:number)=>ease((t-a)/(b-a)),bump=(t:number,a:number,b:number,c:number,d:number)=>rise(t,a,b)*(1-rise(t,c,d));
export const DILO_FAST:[number,number]=[.23,.43],DILO_CROSS:[number,number]=[.53,.83];
export function diloBranch(veilClock:number):'snap'|'cross'|null{
 const u=veilClock/DILO_MOVES.veil.duration;
 return u>=DILO_FAST[0]&&u<=DILO_FAST[1]?'snap':u>=DILO_CROSS[0]&&u<=DILO_CROSS[1]?'cross':null;
}
export function gateDilo(m:DiloMove,transform:boolean,battle:boolean,speed:number,meter:number){
 if(transform)return '折架未落稳';
 if(!battle&&['snap','cross','jab','slash','finale'].includes(m))return '进入演练再试实体扇缘';
 if(m==='veil'&&Math.abs(speed)>2.05)return '先降步速，给亮扇留支点';
 if(m==='finale'&&meter<100)return '双门换手需要满战斗能量';
 return null;
}
export interface DiloDrive{x:number;z:number;yaw:number;speed:number;travel:number;}
export const restDilo=():DiloDrive=>({x:0,z:0,yaw:0,speed:0,travel:0});
export function driveDilo(d:DiloDrive,f:DiloForm,fwd:number,turn:number,dt:number){
 const h=lim(dt,0,.10),a=lim(fwd,-1,1),cap=f==='beast'?4.43:3.42;
 const speed=d.speed+(cap*a-d.speed)*-Math.expm1(-h*(a?5.8:7.2)),yaw=d.yaw-lim(turn,-1,1)*h*(f==='beast'?1.63:1.47)*(1-.39*Math.abs(speed)/cap);
 return {x:lim(d.x+Math.sin(yaw)*speed*h,-6.6,6.6),z:lim(d.z+Math.cos(yaw)*speed*h,-13,18),
  yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),speed,travel:d.travel+speed*h};
}
type Feet=[number,number];
export type DiloCarry=Pick<DiloPose,'side'|'spread'|'sweep'|'roll'|'neck'>;
export interface DiloPose{kit:'j_dilophosaurus';form:DiloForm;side:DiloSide;high:boolean;roll:number;neck:number;head:number;
 blend:number;spread:number;sweep:number;reach:number;carry?:{from:DiloCarry;weight:number};guard:boolean;sample:boolean;jaw:number;tail:number;feetX:Feet;feetY:Feet;feetZ:Feet;}
function step(q:DiloPose,x:number,z:number,dist:number,unit:number,amp:number){
 for(let i=0;i<2;i++){
  const phase=i===0?0:.5,t=((dist/unit+phase)%1+1)%1;
  const d=(t<.66?.33-t:-.33+.66*ease((t-.66)/.34))-(.33-phase);
  q.feetX[i]=x*d*unit*amp;q.feetZ[i]=z*d*unit*amp;
  if(t>.66)q.feetY[i]=Math.sin((t-.66)*Math.PI/.34)**2*amp*.16;
 }
}
// Robot's fast clamp uses a wider transfer window with smooth world-space velocity at liftoff and return.
function snapStep(q:DiloPose,x:number,z:number,dist:number,unit:number,amp:number){
 const duty=.52,ramp=.13,wing=1-duty,normalizer=1/(1-ramp);
 for(let i=0;i<2;i++){
  const phase=i*.5,t=((dist/unit+phase)%1+1)%1,w=lim((t-duty)/wing,0,1);
  const transfer=w<ramp?normalizer*w*w/(2*ramp):w>1-ramp?1-normalizer*(1-w)**2/(2*ramp):normalizer*(w-ramp*.5);
  const d=(phase-t+transfer)*unit*amp;
  q.feetX[i]=x*d;q.feetZ[i]=z*d;q.feetY[i]=Math.sin(Math.PI*w)**2*.20*amp;
 }
}
export function idleDilo(f:DiloForm,s:DiloSide,high:boolean,d:DiloDrive):DiloPose{
 const w=lim(Math.abs(d.speed)/1.8,0,1);
 const q:DiloPose={kit:'j_dilophosaurus',form:f,side:s,high,roll:0,neck:0,head:0,blend:0,spread:0,sweep:0,reach:0,
   guard:false,sample:false,jaw:0,tail:w*.075*Math.sin(d.travel*7),feetX:[0,0],feetY:[0,0],feetZ:[0,0]};
 if(w)step(q,0,1,d.travel,f==='beast'?.92:.78,w);
 return q;
}
function action(m:DiloMove,f:DiloForm,s:DiloSide,u:number){
 const b=f==='beast';
 switch(m){
 case 'snap':return [s*.19*rise(u,.12,.55),(b?3.92:3.42)*rise(u,.12,.55)] as const;
 case 'cross':return [s*.92*rise(u,.14,.66),(b?4.43:3.74)*rise(u,.17,.66)] as const;
 case 'jab':return [s*.13*rise(u,.10,.50),(b?2.96:3.36)*rise(u,.14,.50)] as const;
 case 'slash':return [s*.66*rise(u,.16,.61),(b?3.93:3.58)*rise(u,.12,.61)] as const;
 case 'sidestep':return [s*1.22*rise(u,.15,.81),.50*rise(u,.15,.81)] as const;
 case 'backstep':return [s*.28*rise(u,.13,.81),-1.41*rise(u,.12,.83)] as const;
 case 'finale':return [s*(.29*rise(u,.13,.36)-.75*rise(u,.49,.74)),(b?3.98:3.38)*rise(u,.13,.36)+.74*rise(u,.53,.74)] as const;
 default:return [0,0] as const;
 }
}
export function poseDilo(m:DiloMove,f:DiloForm,s:DiloSide,high:boolean,u:number,carry:DiloCarry|null=null,reduced=false){
 const q=idleDilo(f,s,high,restDilo()),b=bump(u,.16,.47,.69,.99),intro=bump(u,.03,.30,.73,1);
 const [x,z]=action(m,f,s,u);

 switch(m){
  case 'veil':q.blend=bump(u,.05,.31,.71,.995);q.spread=q.blend*(high?.96:.78);q.sweep=q.blend*.47;
      q.roll=.15*s*q.blend;q.neck=-.10*q.blend;break;
  case 'snap':q.spread+=.43*b;q.sweep=-.96*b;q.reach=.93*b;q.roll=-.17*s*b;q.head=.11*b;break;
  case 'cross':q.spread+=1.01*b;q.sweep=-1.48*b;q.reach=1.40*b;q.roll=.17*s*b;q.tail=-.23*s*b;q.neck=.14*b;break;
  case 'jab':q.jaw=.53*b;q.reach=.81*b;q.neck=.29*b;q.tail=-.12*s*b;break;
  case 'slash':q.spread=.67*b;q.sweep=-.84*b;q.reach=1.15*b;q.roll=.21*s*b;q.tail=-.21*s*b;break;
  case 'screen':q.guard=u>.25&&u<.77;q.spread=.58*intro;q.sweep=.88*intro;q.neck=-.18*intro;q.roll=.12*s*intro;break;
  case 'sidestep':q.spread=.24*intro;q.roll=-s*.24*intro;q.tail=.25*s*intro;break;
  case 'backstep':q.jaw=-.15*intro;q.tail=.16*s*intro;q.neck=-.29*intro;break;
  case 'lift':q.high=high||u>.58;q.spread=.66*intro;q.roll=.14*s*intro;break;
  case 'drop':q.high=high&&u<.58;q.spread=.34*intro;q.roll=-.15*s*intro;break;
  case 'finale':{
    const a=bump(u,.12,.34,.39,.49),c=bump(u,.53,.71,.79,.99);
    if(u>.51)q.side=s===1?-1:1;
    q.spread=.61*a+1.07*c;q.sweep=-1.26*a-1.17*c;q.reach=1.05*a+1.21*c;q.tail=s*(-.18*a+.21*c);q.roll=s*(-.18*a+.15*c);
    break;
  }
 }
 if(carry){
  const weight=1-rise(u,0,.26);q.carry={from:carry,weight};
  q.roll=q.roll*(1-weight)+carry.roll*weight;q.neck=q.neck*(1-weight)+carry.neck*weight;
 }
 const sec=m==='finale'&&u>.48?.48:0,until=m==='finale'&&u<=.48?.48:1;
 const a=action(m,f,s,sec),p=action(m,f,s,until),dx=x-a[0],dz=z-a[1],n=Math.hypot(dx,dz),d=Math.hypot(p[0]-a[0],p[1]-a[1]);
 if(n>1e-8&&d>.0005){
  // The quick robot clamp uses three broad transfers, not five aliased tiny gait cycles.
  const nominal=m==='snap'&&f==='robot'?1.14:f==='beast'?.88:.76;
  const stride=d/Math.max(1,Math.round(d/nominal));
  const gait=m==='snap'&&f==='robot'?snapStep:step;
  gait(q,dx/n,dz/n,Math.min(n,d),stride,reduced?.84:1);
 }
 return {pose:q,x,z};
}
export function tickDilo(m:DiloMove,t:number,dt:number,k:number){
 const a=DILO_MOVES[m],n=Math.min(a.duration,t+Math.max(dt,0)),b=a.beats[k];
 return b!==undefined&&n>=b*a.duration-1e-8?{t:b*a.duration,u:b,beat:true,done:false}:{t:n,u:n/a.duration,beat:false,done:n>=a.duration};
}
const id=(n:string)=>+n.slice(n.lastIndexOf('_')+1);
const fan=(s:string)=>s.startsWith('DilophoIronFan_');
const hand=(s:string)=>s.startsWith('DilophoSleeveDartArm_');
const tail=(s:string)=>s.startsWith('DilophoVenomMistPipe_');
const mask=(s:string)=>s.startsWith('DilophoOniTricksterMask_');
const crown=(s:string)=>s.startsWith('DilophoTwinMoonCrest_');
const leg=(s:string)=>/^DilophoPhantomThigh_|^ShinGreaveGuard_Dilopho_/.test(s);
const fanSide=(n:string):DiloSide=>n.startsWith('DilophoIronFan_L_')?-1:1;
export function diloFoot(n:string){return leg(n)&&id(n)>=560?id(n)%2:-1;}
export function diloHull(n:string){
 return fan(n)?fanSide(n)<0?1:2:mask(n)||crown(n)?3:hand(n)?4+id(n)%2:leg(n)?6+id(n)%2:tail(n)?8:0;
}
export function diloTouch(n:string,q:DiloPose){
 if(fan(n)&&fanSide(n)===q.side&&id(n)>=84)return 'edge';
 if(q.form==='beast'&&mask(n)&&id(n)>244||q.form==='robot'&&hand(n)&&id(n)>=438&&id(n)%2===(q.side<0?0:1))return 'jab';
 return null;
}
export const diloScreen=(n:string,q:DiloPose)=>fan(n)&&id(n)>35&&fanSide(n)===q.side;
export interface DiloGeometry{floor:number;pads:number[];shell:{min:DiloPoint;max:DiloPoint}[];edge:DiloPoint[];jab:DiloPoint[];screen:DiloPoint[];}
export const makeDiloProbe=():DiloGeometry=>({floor:Infinity,pads:[Infinity,Infinity],
 shell:Array.from({length:9},()=>({min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]})),edge:[],jab:[],screen:[]});
type Out={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export function articulateDilo(q:DiloPose,p:FullForgePartBlueprint,x:number,y:number,z:number,o:Out){
 const n=p.name,i=id(n),b=q.form==='beast',s=(fan(n)?fanSide(n):i%2?1:-1) as DiloSide,active=s===q.side;
 let xx=x,yy=y,zz=z,rx=0,ry=0,rz=0;
 const yaw=(a:number,c:number,t:number)=>{
  const dx=xx-a,dz=zz-c,d=Math.cos(t),sn=Math.sin(t);xx=a+dx*d+dz*sn;zz=c-dx*sn+dz*d;ry+=t;
 };
 const roll=(a:number,c:number,t:number)=>{
  const dx=xx-a,dy=yy-c,d=Math.cos(t),sn=Math.sin(t);xx=a+dx*d-dy*sn;yy=c+dx*sn+dy*d;rz+=t;
 };
 const pitch=(a:number,c:number,t:number)=>{
  const dy=yy-a,dz=zz-c,d=Math.cos(t),sn=Math.sin(t);yy=a+dy*d-dz*sn;zz=c+dy*sn+dz*d;rx+=t;
 };
 if(leg(n)){
  const f=i%2,k=lim((i-58)/474,0,1);xx+=q.feetX[f]*k;yy+=q.feetY[f]*k;zz+=q.feetZ[f]*k;
 }else if(fan(n)){
  const [cx,cy,cz]=diloFanPivot(q.form,s);
  const a=active?1:.24,amount=q.carry?.weight??0,was=q.carry?(q.carry.from.side===s?1:.24):0;
  const open=q.spread*a*(1-amount)+(q.carry?.from.spread??0)*was*amount;
  const swing=q.sweep*a*(1-amount)+(q.carry?.from.sweep??0)*was*amount;
  if(b){roll(cx,cy,-s*(.78*open+(q.high?.10:0)));yaw(cx,cz,s*(.37*open+1.67*swing));
   pitch(cy,cz,(q.high?-.26:.24)*open+.18*Math.max(0,-swing));
   zz+=q.reach*(active?.18:.04);yy-=q.reach*(active?.108:.02);
  }else{
   roll(cx,cy,s*(.32*open+.30*swing));yaw(cx,cz,s*(.23*open+.72*swing));
   pitch(cy,cz,(q.high?-.34:.18)*open);
   zz+=q.reach*(active?.98:.13);yy-=q.reach*(active?(q.high?.23:.52):.03);xx+=s*q.reach*(active?.13:.05);
  }
 }else if(hand(n)){
  const k=lim((i-42)/402,0,1);
  if(b){pitch(1.91,1.0,-.28*q.reach*k);zz+=k*q.reach*(active?.19:.06);yy+=.17*k*q.reach;}
  else{
   zz+=k*q.reach*(active?.98:.13);yy-=k*q.reach*(active?(q.high?.23:.52):.03);xx+=s*k*q.reach*(active?.13:.05);
   rx-=k*q.reach*.21;
  }
 }else if(mask(n)||crown(n)){
  if(b){
   pitch(2.11,1.46,q.neck*.55+q.head*.24);
   if(mask(n)&&i>251&&i%2===1){yy-=q.jaw*.22;rx+=q.jaw*.20;}
  }else{
   yaw(0,.2,q.roll*.47);roll(0,3.21,q.roll*.21);
  }
 }else if(tail(n)){
  const t=i/359;
  if(b){xx+=q.tail*t*t;yy+=Math.abs(q.tail)*t*.11;}else yaw(s*.32,-.18,q.tail*.23);
 }
 if(!leg(n)){xx+=q.roll*(Math.max(0,y-1.08))*.09;rz+=q.roll*.10;}
 o.x=xx;o.y=yy;o.z=zz;o.rx=rx;o.ry=ry;o.rz=rz;return true;
}
