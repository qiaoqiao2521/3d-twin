import type {FullForgePartBlueprint} from './forgeAssembly514';
export type ParaPoint=[number,number,number];
export type ParaForm='beast'|'robot';
export type ParaRegister='open'|'focus';
export type ParaMove='listen'|'call'|'nudge'|'ruffle'|'muffle'|'crossover'|'backbeat'|'open'|'focus'|'counterpoint';
export const PARA_MOVES:Record<ParaMove,{label:string;duration:number;beats:readonly number[]}>={
 listen:{label:'听管对拍',duration:.91,beats:[.61]},call:{label:'首波应答',duration:1.18,beats:[.57]},
 nudge:{label:'宽喙／握架推',duration:.95,beats:[.53]},ruffle:{label:'双肢切拍',duration:1.22,beats:[.60]},
 muffle:{label:'合瓣消音',duration:.81,beats:[]},crossover:{label:'错步过门',duration:1.03,beats:[]},
 backbeat:{label:'逆拍退架',duration:.98,beats:[]},open:{label:'开瓣短应',duration:.71,beats:[]},
 focus:{label:'束瓣长应',duration:.76,beats:[]},counterpoint:{label:'换管对位',duration:1.88,beats:[.33,.74]},
};
export const PARA_KEYS:Readonly<Record<string,ParaMove>>={KeyR:'listen',KeyT:'call',KeyF:'nudge',KeyX:'ruffle',KeyU:'muffle',
 KeyV:'crossover',KeyB:'backbeat',KeyJ:'open',KeyG:'focus',KeyO:'counterpoint'};
export const isParaKey=(engine:string,id:string,c:string)=>engine==='cybertron_forge_514'&&id==='j_parasaurolophus'&&Object.hasOwn(PARA_KEYS,c);
const clip=(d:number,l:number,h:number)=>Math.max(l,Math.min(h,d)),ease=(d:number)=>{const u=clip(d,0,1);return u*u*(3-2*u);};
const rise=(u:number,a:number,b:number)=>ease((u-a)/(b-a)),pulse=(u:number,a:number,b:number,c:number,d:number)=>rise(u,a,b)*(1-rise(u,c,d));
export const alternatePara=(s:ParaRegister):ParaRegister=>s==='open'?'focus':'open';
export interface ParaDrive{x:number;z:number;yaw:number;speed:number;walk:number;}
export const restPara=():ParaDrive=>({x:0,z:0,yaw:0,speed:0,walk:0});
export function drivePara(old:ParaDrive,f:ParaForm,fwd:number,turn:number,dt:number){
 const h=clip(dt,0,.10),k=clip(fwd,-1,1),lim=f==='beast'?3.62:3.07;
 const speed=old.speed+(lim*k-old.speed)*-Math.expm1(-h*(k?5.8:8.1));
 const yaw=old.yaw-clip(turn,-1,1)*h*(f==='beast'?1.52:1.39)*(1-.40*Math.abs(speed)/lim);
 return {x:clip(old.x+Math.sin(yaw)*speed*h,-6.6,6.6),z:clip(old.z+Math.cos(yaw)*speed*h,-13,18),
  yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),speed,walk:old.walk+speed*h};
}
export type ParaTune={register:ParaRegister;openAt:number;closeAt:number;};
export const paraTune=(register:ParaRegister,clock:number):ParaTune=>register==='open'?{register,openAt:clock+.27,closeAt:clock+3.18}:
 {register,openAt:clock+.84,closeAt:clock+4.40};
export function gatePara(m:ParaMove,transform:boolean,active:boolean,register:ParaRegister,tune:ParaTune|null,clock:number,speed:number,meter:number){
 if(transform)return '冠管接口还在换形';
 if(!active&&['call','nudge','ruffle','counterpoint'].includes(m))return '进入演练再试实体声路';
 if(m==='listen'&&Math.abs(speed)>1.85)return '先稍减速，听清当前管瓣';
 if(m==='call'||m==='counterpoint'){
  if(!tune||register!==tune.register||clock>tune.closeAt)return 'R 听管后在亮起的应答窗口出声';
  if(clock<tune.openAt)return '管瓣仍在起振，等应答灯';
  if(m==='counterpoint'&&meter<100)return '换管对位需满战斗能量';
 }
 return null;
}
export type ParaPose={kit:'j_parasaurolophus';form:ParaForm;register:ParaRegister;side:number;pulse:number;
 sample:boolean;damp:boolean;mouth:number;port:number;neck:number;arm:number;lean:number;fin:number;
 feetX:ParaPoint4;feetY:ParaPoint4;feetZ:ParaPoint4;};
type ParaPoint4=[number,number,number,number];
function stride(a:ParaPose,u:number,size:number,x:number,z:number,w:number){
 for(let i=0;i<4;i++){
  if(a.form==='robot'&&i<2)continue;
  const delay=i===0||i===3?0:.5,t=((u+delay)%1+1)%1;
  const travel=(t<.64?.32-t:-.32+.64*ease((t-.64)/.36))-(.32-delay);
  a.feetX[i]=x*travel*size*w;a.feetZ[i]=z*travel*size*w;
  if(t>.64)a.feetY[i]=Math.sin((t-.64)*Math.PI/.36)**2*w*.17;
 }
}
export function idlePara(form:ParaForm,register:ParaRegister,side:number,d:ParaDrive):ParaPose{
 const s=form==='beast'?.86:.74,u=d.walk/s,a=clip(Math.abs(d.speed)/1.57,0,1);
 const q:ParaPose={kit:'j_parasaurolophus',form,register,side,pulse:u,sample:false,damp:false,mouth:0,
  port:register==='open'?1:0,neck:0,arm:0,lean:.031*a*Math.cos(u*2*Math.PI),fin:.052*a*Math.sin(u*2*Math.PI),
  feetX:[0,0,0,0],feetY:[0,0,0,0],feetZ:[0,0,0,0]};
 if(a>0)stride(q,u,s,0,1,a);
 return q;
}
function path(m:ParaMove,f:ParaForm,s:number,u:number){
 const b=f==='beast';
 if(m==='nudge')return [s*.12*rise(u,.15,.53),(b?2.96:3.32)*rise(u,.11,.53)] as const;
 if(m==='ruffle')return [s*.66*rise(u,.17,.65),3.56*rise(u,.14,.65)] as const;
 if(m==='crossover')return [s*1.25*rise(u,.12,.83),.60*rise(u,.12,.83)] as const;
 if(m==='backbeat')return [s*.19*rise(u,.13,.84),-1.37*rise(u,.17,.88)] as const;
 if(m==='counterpoint')return [s*.42*rise(u,.44,.71),.54*rise(u,.45,.73)] as const;
 return [0,0] as const;
}
export function posePara(m:ParaMove,f:ParaForm,s:number,reg:ParaRegister,u:number,reduced=false){
 const a=idlePara(f,reg,s,restPara()),p=pulse(u,.03,.29,.66,1),b=pulse(u,.22,.52,.62,.92);
 const [x,z]=path(m,f,s,u);
 switch(m){
  case 'listen':a.mouth=.08*p;a.neck=.11*p;a.fin=.21*b;break;
  case 'call':a.mouth=.54*b;a.neck=-.07*b;a.port=(reg==='open'?1:0)+.27*b;a.fin=-.21*b;break;
  case 'nudge':a.mouth=.21*b;a.neck=.30*b;a.arm=.52*b;a.lean=-.09*s*b;break;
  case 'ruffle':a.mouth=.13*b;a.arm=1.09*b;a.lean=s*.20*b;a.fin=-.24*b;break;
  case 'muffle':a.mouth=-.20*p;a.port=-.63*p;a.neck=.16*p;a.arm=.24*p;a.fin=.22*p;a.damp=u>.23&&u<.79;break;
  case 'crossover':a.neck=.10*p;a.fin=.14*s*p;a.lean=-s*.11*p;break;
  case 'backbeat':a.neck=-.12*p;a.arm=.29*p;a.lean=s*.11*p;break;
  case 'open':a.port=reg==='open'?1:rise(u,.08,.83);a.fin=-.21*b;break;
  case 'focus':a.port=reg==='focus'?0:1-rise(u,.10,.79);a.fin=.17*b;break;
  case 'counterpoint':{
   const first=pulse(u,.13,.32,.36,.48),second=pulse(u,.56,.73,.80,.98);
   if(u>=.52){a.register=alternatePara(reg);a.port=a.register==='open'?1:0;}
   a.mouth=.52*first+.57*second;a.port+=.22*(first+second);a.arm=.29*second;a.fin=.19*(first-second);break;
  }
 }
 const end=path(m,f,s,1),len=Math.hypot(...end),run=Math.hypot(x,z);
 if(run>1e-6&&len>0){
  const period=len/Math.max(1,Math.round(len/(f==='beast'?.81:.72)));
  stride(a,run/period,period,x/run,z/run,reduced?.86:1);
 }
 return {pose:a,x,z};
}
export function tickPara(m:ParaMove,t:number,dt:number,beat:number){
 const a=PARA_MOVES[m],s=Math.min(a.duration,t+Math.max(0,dt)),b=a.beats[beat];
 return b!==undefined&&s>=b*a.duration-1e-8?{t:b*a.duration,u:b,beat:true,done:false}:{t:s,u:s/a.duration,beat:false,done:s>=a.duration};
}
const idx=(n:string)=>+n.slice(n.lastIndexOf('_')+1);
const resonator=(n:string)=>n.startsWith('ParasaurSonicHorn_')||/^ParasaurWoofer_\d/.test(n);
const ring=(n:string)=>n.startsWith('ParasaurSonicRing_');
const arm=(n:string)=>n.startsWith('ParasaurSplitterArm_');
const leg=(n:string)=>/^ParasaurDamperThigh_|^ShinGreaveGuard_Parasaur_/.test(n);
const fin=(n:string)=>n.startsWith('ParasaurTuningWing_');
const neck=(n:string)=>n.startsWith('ParasaurSonarHelm_');
export function paraFoot(n:string,f:ParaForm){
 const i=idx(n);if(leg(n)&&i>=560)return 2+i%2;
 return f==='beast'&&arm(n)&&i>=462?i%2:-1;
}
export function paraHull(n:string){
 const s=idx(n)%2;return resonator(n)||ring(n)?1:neck(n)?2:arm(n)?3+s:leg(n)?5+s:fin(n)?7:0;
}
export function paraTouch(n:string,f:ParaForm,side:number){
 const i=idx(n);if(arm(n)&&(f==='beast'?i<84:i>407&&i%2===0))return 'nudge';
 if(arm(n)&&i>130&&i%2===(side<0?0:1))return 'sweep';return null;
}
export const paraAperture=(n:string)=>ring(n)&&idx(n)<24? (idx(n)<12?0:1):-1;
export const paraDampSurface=(n:string,f:ParaForm)=>ring(n)&&idx(n)<48||f==='robot'&&arm(n)&&idx(n)%2===0&&idx(n)>421;
export interface ParaGeometry{floor:number;pads:number[];shell:{min:ParaPoint;max:ParaPoint}[];nudge:ParaPoint[];sweep:ParaPoint[];
 front:ParaPoint[];back:ParaPoint[];damper:ParaPoint[];}
export const makeParaProbe=():ParaGeometry=>({floor:Infinity,pads:[Infinity,Infinity,Infinity,Infinity],
 shell:Array.from({length:8},()=>({min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]})),nudge:[],sweep:[],front:[],back:[],damper:[]});
type V={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export function articulatePara(a:ParaPose,p:FullForgePartBlueprint,x:number,y:number,z:number,o:V){
 const n=p.name,i=idx(n),s=i%2?-1:1,b=a.form==='beast';
 let xx=x,yy=y,zz=z,rx=0,ry=0,rz=0;
 const pitch=(v:number,w:number,q:number)=>{
   const dy=yy-v,dz=zz-w,c=Math.cos(q),sn=Math.sin(q);yy=v+dy*c-dz*sn;zz=w+dy*sn+dz*c;rx+=q;};
 if(leg(n)||b&&arm(n)&&i>=84){
   const fore=arm(n),k=(fore?0:2)+i%2,t=fore?clip((i-180)/250,0,1):clip((i-59)/465,0,1);
   xx+=a.feetX[k]*t;yy+=a.feetY[k]*t;zz+=a.feetZ[k]*t;
   if(fore&&a.arm>.64&&i%2===(a.side<0?0:1)){
     // Move the actual wrist, elbow and fore pad around their common shoulder.
     const swing=clip((a.arm-.64)/.45,0,1);
     pitch(1.90,.95,-1.02*swing);
   }
 }else if(resonator(n)||ring(n)){
   const c=b?2.30:2.41,z0=b?1.59:.94;
   pitch(c,z0,a.neck*(b?.32:.25));
   if(ring(n)){
    const t=(i%12)*Math.PI/6,d=.050*a.port+(i<24?.014*a.mouth:0);
    xx+=Math.sin(t)*d;yy+=Math.cos(t)*d;zz+=.028*a.mouth;rx+=Math.cos(t)*a.port*.105;
   }
 }else if(arm(n)){
   if(b){yy-=a.mouth*.075*clip((i-2)/65,0,1);zz+=.19*a.mouth+.12*a.neck;}
   else{
    const k=clip((i-12)/450,0,1),sense=a.side<0?i%2===0:i%2===1;
    xx+=s*k*(sense?.18:.09)*a.arm;zz+=k*((sense?.89:.22)*a.arm+(sense?.73:.05)*Math.max(0,a.arm-.62));yy-=k*.19*a.arm;rx+=a.arm*.22*k;
   }
 }else if(neck(n)){
   if(b)pitch(2.16,1.54,a.neck*.16);
 }else if(fin(n)){
   const k=i/359;
   if(b){xx+=a.fin*k*.44;yy+=a.fin*k*.12;}
   else{xx+=s*a.fin*k*.25;yy-=a.fin*k*.30;}
 }
 if(!leg(n)&&!(b&&arm(n)&&i>=84)){
  xx+=a.lean*Math.max(0,y-1)*.18;rz+=a.lean*.14;
 }
 o.x=xx;o.y=yy;o.z=zz;o.rx=rx;o.ry=ry;o.rz=rz;return true;
}
