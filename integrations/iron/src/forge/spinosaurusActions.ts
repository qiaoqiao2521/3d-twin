import type {FullForgePartBlueprint} from './forgeAssembly514';
export type SpinoForm='beast'|'robot';
export type SpinoSide=-1|1;
export type SpinoPoint=[number,number,number];
export type SpinoMove='moor'|'ebb'|'snap'|'shear'|'fold'|'ferry'|'recede'|'shoal'|'deep'|'flood';
export const SPINO_MOVES:Record<SpinoMove,{name:string;duration:number;beats:readonly number[]}> = {
 moor:{name:'张帆定铰',duration:.90,beats:[.70]},
 ebb:{name:'弯尾回潮／折柄回压',duration:1.38,beats:[.64]},
 snap:{name:'吻端扣合／短柄点压',duration:.99,beats:[.52]},
 shear:{name:'借岸斜掠',duration:1.18,beats:[.61]},
 fold:{name:'收帆让流',duration:.78,beats:[]},
 ferry:{name:'横舟换渡',duration:.95,beats:[]},
 recede:{name:'后汊让位',duration:.92,beats:[]},
 shoal:{name:'浅滩抬轴',duration:.74,beats:[]},
 deep:{name:'深槽压轴',duration:.82,beats:[]},
 flood:{name:'双闸翻潮',duration:1.90,beats:[.43,.72]},
};
export const SPINO_KEYS:Readonly<Record<string,SpinoMove>>={KeyR:'moor',KeyT:'ebb',KeyF:'snap',KeyX:'shear',KeyU:'fold',KeyV:'ferry',
 KeyB:'recede',KeyJ:'shoal',KeyG:'deep',KeyO:'flood'};
export const isSpinoKey=(eng:string,id:string,code:string)=>eng==='cybertron_forge_514'&&id==='j_spinosaurus'&&Object.hasOwn(SPINO_KEYS,code);
const lim=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
const sc=(x:number)=>{const t=lim(x,0,1);return t*t*(3-2*t);};
const up=(x:number,a:number,b:number)=>sc((x-a)/(b-a));
const bump=(x:number,a:number,b:number,c:number,d:number)=>up(x,a,b)*(1-up(x,c,d));
export interface SpinoDrive{x:number;z:number;yaw:number;v:number;arc:number;}
export const restSpino=():SpinoDrive=>({x:0,z:0,yaw:0,v:0,arc:0});
export function driveSpino(s:SpinoDrive,form:SpinoForm,throttle:number,turn:number,dt:number){
 const h=lim(dt,0,.10),speed=form==='beast'?3.43:2.68,a=lim(throttle,-1,1);
 const n=s.v+(speed*a-s.v)*-Math.expm1(-h*(a?5.6:7.2));
 const tmp=s.yaw-lim(turn,-1,1)*(form==='beast'?1.43:1.68)*h*(1-.38*Math.abs(n)/speed);
 const yaw=Math.atan2(Math.sin(tmp),Math.cos(tmp));
 return {x:lim(s.x+n*Math.sin(yaw)*h,-6.6,6.6),z:lim(s.z+n*Math.cos(yaw)*h,-13,18),yaw,v:n,arc:s.arc+n*h};
}
export interface SpinoPose {kit:'j_spinosaurus';form:SpinoForm;side:SpinoSide;shallow:boolean;phase:number;sample:boolean;
 jaw:number;neck:number;tail:number;fin:number;roll:number;lever:number;reach:number;depth:number;clawReach:number;
 feetX:[number,number];feetY:[number,number];feetZ:[number,number];}
export function idleSpino(form:SpinoForm,side:SpinoSide,shallow:boolean,d:SpinoDrive):SpinoPose{
 const stride=form==='beast'?.93:.79,phase=d.arc/stride,speed=lim(Math.abs(d.v)/1.49,0,1);
 const fz:[number,number]=[0,0],fy:[number,number]=[0,0];
 for(const i of [0,1] as const){
  const q=((phase+i*.5)%1+1)%1;
  const z=q<.63?.315-q:-.315+.63*sc((q-.63)/.37);
  fz[i]=(z-(.315-i*.5))*stride*speed;
  if(q>.63)fy[i]=Math.sin((q-.63)*Math.PI/.37)**2*.185*speed;
 }
 return {kit:'j_spinosaurus',form,side,shallow,phase,sample:false,jaw:0,neck:0,tail:.21*speed*Math.sin(phase*Math.PI*2),
  fin:.052*speed,roll:.05*speed*Math.sin(phase*2*Math.PI),lever:0,reach:0,clawReach:0,depth:shallow?-.018:.16,
  feetX:[0,0],feetY:fy,feetZ:fz};
}
function shifts(m:SpinoMove,b:boolean,side:SpinoSide,u:number){
 switch(m){
  case 'moor':return [side*.19*up(u,.16,.7),-.18*up(u,.15,.7)] as const;
  case 'ebb':return [side*(b?.34:.31)*up(u,.20,.64),(b?3.14:2.68)*up(u,.18,.64)] as const;
  case 'snap':return [side*.045*up(u,.17,.52),(b?2.58:2.43)*up(u,.12,.52)] as const;
  case 'shear':return [side*(b?.61:.72)*up(u,.14,.61),(b?2.95:2.65)*up(u,.13,.61)] as const;
  case 'ferry':return [side*1.41*up(u,.12,.77),.29*up(u,.12,.77)] as const;
  case 'recede':return [side*.23*up(u,.10,.81),-1.31*up(u,.10,.81)] as const;
  case 'flood':return [side*(.29*up(u,.12,.43)-.64*up(u,.50,.72)),(b?3.22:2.76)*up(u,.12,.43)+.70*up(u,.50,.72)] as const;
  default:return [0,0] as const;
 }
}
export function poseSpino(m:SpinoMove,form:SpinoForm,side:SpinoSide,shallow:boolean,u:number,reduced=false){
 const b=form==='beast',q=idleSpino(form,side,shallow,restSpino()),[x,z]=shifts(m,b,side,u);
 const prep=bump(u,.04,.23,.68,.98),hit=bump(u,.34,.63,.69,.94),near=bump(u,.26,.51,.56,.91),s=reduced?.83:1;
 switch(m){
  case 'moor':q.depth+=.14*prep;q.fin=-.2*prep;q.roll=.085*side*prep;q.jaw=.058*prep;break;
  case 'ebb':
   q.roll=-.10*side*prep;q.depth+=.095*prep;q.fin=.21*side*prep;
   q.tail=-side*(shallow?2.76:2.53)*hit;q.neck=.152*hit;
   q.lever=side*(shallow?.55:.48)*hit;q.reach=(shallow?.57:.42)*hit;break;
  case 'snap':
   q.depth+=.065*prep;q.jaw=.40*bump(u,.12,.31,.45,.54);q.neck=-.12*near;
   q.lever=side*.25*near;q.reach=.83*near;q.fin=.05*near;break;
  case 'shear':
   q.roll=side*.12*prep;q.tail=-side*1.31*hit;q.fin=-side*.20*hit;
   q.lever=side*.83*hit;q.reach=.32*hit;q.neck=.18*hit;q.jaw=.08*prep;
   q.clawReach=1.58*bump(u,.27,.60,.68,.98);break;
  case 'fold':q.fin=-.58*s*prep;q.depth+=.27*s*prep;q.neck=.21*s*prep;q.tail=side*.37*prep;break;
  case 'ferry':q.fin=-.31*s*prep;q.roll=-side*.15*prep;q.tail=side*.58*prep;q.lever=-side*.21*prep;break;
  case 'recede':q.fin=.23*s*prep;q.roll=side*.09*prep;q.tail=-side*.46*prep;q.lever=side*.22*prep;break;
  case 'shoal':q.fin=.34*s*prep;q.neck=-.23*prep;q.depth-=.13*prep;break;
  case 'deep':q.depth+=.36*prep;q.fin=-.21*prep;q.neck=.20*prep;break;
  case 'flood':{
   const a=bump(u,.17,.43,.46,.56),d=bump(u,.54,.72,.75,.96);
   if(u>=.56)q.side=(side===1?-1:1);
   q.fin=.26*side*(a-d);q.roll=.085*side*(d-a);
   q.tail=-side*(2.73*a-2.51*d);q.lever=side*(.53*a-.52*d);
   q.reach=.50*a+.55*d;q.depth+=.1*prep;break;
  }
 }
 // Finite pre-planned steps: feet counter root arc, settle at the contact frame.
 const first=m==='flood'&&u>=.50?.50:0,last=m==='flood'&&u<.50?.43:1;
 const p=shifts(m,b,side,first),e=shifts(m,b,side,last);
 const dx=x-p[0],dz=z-p[1],n=Math.hypot(dx,dz),length=Math.hypot(e[0]-p[0],e[1]-p[1]);
 if(n>1e-7&&length>1e-5){
  const stride=length/Math.max(1,Math.round(length/(b?.85:.76))),t=Math.min(n,length)/stride;
  for(const i of [0,1] as const){
   const q0=(t+i*.5)%1,f=q0<.63?.315-q0:-.315+.63*sc((q0-.63)/.37),u0=(f-(.315-i*.5))*stride;
   q.feetX[i]=u0*dx/n;q.feetZ[i]=u0*dz/n;q.feetY[i]=q0>.63?Math.sin((q0-.63)*Math.PI/.37)**2*.19:0;
  }
 }
 return {pose:q,x,z};
}
export interface SpinoMoor {form:SpinoForm;side:SpinoSide;shallow:boolean;limit:number;x:number;z:number;yaw:number;}
export function validSpino(m:SpinoMoor|null,f:SpinoForm,s:SpinoSide,shallow:boolean,d:SpinoDrive,t:number){
 return !!m&&m.form===f&&m.side===s&&m.shallow===shallow&&m.limit>t&&Math.hypot(d.x-m.x,d.z-m.z)<.74&&
   Math.abs(Math.atan2(Math.sin(d.yaw-m.yaw),Math.cos(d.yaw-m.yaw)))<.19;
}
export function gateSpino(m:SpinoMove,transition:boolean,active:boolean,v:number,mark:boolean,charge:number){
 if(transition)return '落定形态后再张帆';
 if(!active&&['ebb','snap','shear','flood'].includes(m))return '先进入地面演练';
 if((m==='ebb'||m==='flood')&&!mark)return '先 R 定铰；更换侧、姿态或走离就要重定';
 if(m==='flood'&&charge<100)return '双闸需要满枚蓄能';
 if(m==='moor'&&Math.abs(v)>1.95)return '先降速，再压住两侧承力靴';
 return null;
}
export function tickSpino(m:SpinoMove,t:number,dt:number,k:number){
 const c=SPINO_MOVES[m],a=Math.min(c.duration,t+Math.max(0,dt)),s=c.beats[k];
 return s!==undefined&&a>=s*c.duration-1e-8?{t:s*c.duration,u:s,beat:true,last:false}:{t:a,u:a/c.duration,beat:false,last:a>=c.duration};
}
const idx=(n:string)=>+n.slice(n.lastIndexOf('_')+1);
const jaw=(n:string)=>/^Spino(?:JawVanguard|LowerJaw)_/.test(n);
const legs=(n:string)=>/^SpinoTyrantThigh_|^ShinGreaveGuard_Spino_/.test(n);
const tail=(n:string)=>n.startsWith('SpinoPaddleShaft_');
export const spinoFoot=(n:string)=>n.startsWith('ShinGreaveGuard_Spino_')&&idx(n)>=548?(idx(n)%2): -1;
export function spinoShell(n:string){
 return jaw(n)?0:tail(n)?1:n.startsWith('SpinoReaperFireWing_')?2:legs(n)?(idx(n)%2?4:3):n.startsWith('SpinoBarbedArm_')?(idx(n)%2?6:5):7;
}
export function spinoContact(n:string){
 if(jaw(n)&&idx(n)>324)return 'mouth';
 if(tail(n)&&idx(n)>=196)return 'fluke';
 if(n.startsWith('SpinoBarbedArm_')&&idx(n)>=424)return idx(n)%2?'clawR':'clawL';
 return null;
}
export interface SpinoGeometry {floor:number;pads:number[];shell:{min:SpinoPoint;max:SpinoPoint}[];
 mouth:SpinoPoint[];fluke:SpinoPoint[];clawL:SpinoPoint[];clawR:SpinoPoint[];}
export const makeSpinoProbe=():SpinoGeometry=>({floor:Infinity,pads:[Infinity,Infinity],
 shell:Array.from({length:8},()=>({min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]})),
 mouth:[],fluke:[],clawL:[],clawR:[]});
type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export function articulateSpino(a:SpinoPose,p:FullForgePartBlueprint,x:number,y:number,z:number,o:Delta){
 const n=p.name,i=idx(n),s=i%2?1:0,b=a.form==='beast';
 let dx=x,dy=y,dz=z,rx=0,ry=0,rz=0;
 const rotateY=(x0:number,z0:number,theta:number)=>{
  const cs=Math.cos(theta),sn=Math.sin(theta),ex=dx-x0,ez=dz-z0;
  dx=x0+ex*cs+ez*sn;dz=z0-ex*sn+ez*cs;ry+=theta;
 };
 const rotateX=(y0:number,z0:number,theta:number)=>{
  const cs=Math.cos(theta),sn=Math.sin(theta),ey=dy-y0,ez=dz-z0;
  dy=y0+ey*cs-ez*sn;dz=z0+ey*sn+ez*cs;rx+=theta;
 };
 if(legs(n)){
  const k=lim((i-223)/335,0,1);
  dx+=a.feetX[s]*k;dy+=a.feetY[s]*k;dz+=a.feetZ[s]*k;dy-=a.depth*(1-k);rx=-a.feetZ[s]*.16*(1-k);
 }else{
  dy-=a.depth;const rot=a.roll*(1-.4*Number(b));dx+=rot*(y-(b?2.12:2.15));rz+=rot;
  if(n.startsWith('SpinoReaperFireWing_')){
   // Rib planes are physically fused at the keel; motion grows with height outward.
   const size=b?lim((y-2.55)*.36,0,1):lim((Math.abs(x)-.4)*.57,0,1);
   dx+=a.fin*size*size*(b?.58:.31);rz+=a.fin*size*.65;
  }
  if(jaw(n)){
   if(b){
    rotateX(2.62-a.depth,.94,a.neck);
    if(n.startsWith('SpinoLowerJaw_')&&i!==354)rotateX(2.88-a.depth,1.62,a.jaw);
   } else{
    rotateY(.11,.34,a.lever);
    dz+=a.reach;dy+=a.reach*.065;
   }
  }
  if(tail(n)){
   if(b){
    const u=lim((i/12)/29,0,1),q=up(u,0,.38),twist=a.tail*q;
    rotateY(.015,-.76,twist);
    dy+=.17*Math.sin(Math.PI*u)*Math.abs(a.tail);
   }else{
    rotateY(.11,.34,a.lever);
    dz+=a.reach;dy+=a.reach*.065;
   }
  }
  if(n.startsWith('SpinoBarbedArm_')){
   const k=lim((i/2-145)/75,0,1);
   if(!b){rotateY(.11,.34,a.lever*k);dz+=a.reach*k;dy+=a.reach*.065*k;}
   else {
    if(a.jaw>0||Math.abs(a.tail)>.4){dx+=(s?1:-1)*.07*k*Math.abs(a.tail);dy-=.08*k;}
    if(a.clawReach>.001&&a.side===(s?1:-1)){
     const reach=up(i/2,6,230)*a.clawReach;
     dz+=reach;dy+=reach*.17;dx+=a.side*reach*.24;ry+=a.side*.14*reach;
    }
   }
  }
 }
 o.x=dx;o.y=dy;o.z=dz;o.rx=rx;o.ry=ry;o.rz=rz;return true;
}
