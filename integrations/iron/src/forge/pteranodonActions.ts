import type {FullForgePartBlueprint} from './forgeAssembly514';
import {PTERA_NOCK,PTERA_GUIDE,PT_BOW_PIVOT,PT_HEAD_DOCK,ptWingRoot} from './pteranodonBody';
export type PteraForm='beast'|'robot';
export type PteraSide=-1|1;
export type PteraPoint=[number,number,number];
export type PteraFlight='ground'|'launch'|'glide'|'land';
export interface PteraDrive{
 x:number;z:number;yaw:number;speed:number;advance:number;stepWeight:number;alt:number;pitch:number;bank:number;vy:number;travel:number;
 mode:PteraFlight;time:number;wide:boolean;span:number;trim:number;
}
const range=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(u:number)=>range(u)**2*(3-2*range(u));
const window=(u:number,a:number,b:number)=>smooth((u-a)/(b-a));
const shape=(u:number,a:number,b:number,d:number,e:number)=>window(u,a,b)*(1-window(u,d,e));
export const restPtera=():PteraDrive=>({x:0,z:0,yaw:0,speed:0,advance:0,stepWeight:0,alt:0,vy:0,pitch:0,bank:0,travel:0,
 mode:'ground',time:0,wide:true,span:1,trim:0});
export function setPteraFlight(s:PteraDrive,enabled:boolean):PteraDrive{
 if(enabled&&s.mode==='ground')return {...s,mode:'launch',time:0};
 if(!enabled&&(s.mode==='launch'||s.mode==='glide'))return {...s,mode:'land',time:0};
 return s;
}
export function stepPtera(s:PteraDrive,form:PteraForm,fore:number,steer:number,dt:number,act?:{m:PteraMove;u:number;side:PteraSide}):PteraDrive{
 const h=range(dt,0,.10),ground=s.mode==='ground',launch=s.mode==='launch',land=s.mode==='land';
 const t=s.time+h,right=range(steer,-1,1),long=range(fore,-1,1),g=form==='beast'?5.9:6.5;
 let v=s.speed,alt=s.alt,dy=0,goalPitch=ground?0:land?-.15:launch?-.10:.36*long+s.trim;
 let side=right,sink=0;
 if(act){
  const q=shape(act.u,.04,.32,.69,.99);
  if(act.m==='pass')goalPitch+=.15*q;
  if(act.m==='flare'||act.m==='cover')goalPitch-=.20*q;
  if(act.m==='slip')side+=act.side*.70*q;
  if(act.m==='finale')goalPitch+=.23*q;
 }
 goalPitch=range(goalPitch,-.34,.61);
 const pitch=s.pitch+(goalPitch-s.pitch)*-Math.expm1(-h*(land?4.8:6.8));
 const span=s.span+((s.wide?1:.55)-s.span)*-Math.expm1(-h*6.2);
 const bank=s.bank+(range(side,-1,1)*(ground?.09:land?.22:.66)-s.bank)*-Math.expm1(-h*5.1);
 let mode=s.mode,nextTime=t;
 if(ground)v+=(long*(form==='beast'?2.64:2.4)-v)*-Math.expm1(-h*(long?5.2:8.4));
 else if(launch){
  v=Math.max(0,v)+(g-v)*-Math.expm1(-h*4.7);
  dy=2.26*window(t,.13,.54)*(1-.30*window(t,.77,1.24));
  alt+=dy*h;
  if(t>=1.03){mode='glide';nextTime=0;}
 }else{
  const drag=.24+(1-span)*.29+(land?1.13:0)+(act?.m==='flare'?.9:0)+Math.abs(bank)*.21;
  v=range(v+h*(6.0*Math.sin(pitch)-drag),.75,10.6);
  sink=.24+(1-span)*.39+Math.abs(bank)*.25+Math.max(0,3.7-v)*.43;
  dy=-v*Math.sin(pitch)-sink;
  if(land)dy=Math.min(-.82,dy-.57);
  alt=range(alt+dy*h,0,5.5);
  if(alt<=.000001&&dy<0){mode='ground';nextTime=0;dy=0;}
  else if(s.mode==='glide'&&alt<.29&&dy<-.30){mode='land';nextTime=0;}
 }
 const yaw=s.yaw-(ground?right*1.34:bank*(launch?1.17:.92))*h;
 const lateral=act?.m==='slip'&&!ground?act.side*shape(act.u,.08,.38,.65,.96)*1.18:0;
 const xx=range(s.x+(Math.sin(yaw)*v+Math.cos(yaw)*lateral)*h,-6.6,6.6),
  zz=range(s.z+(Math.cos(yaw)*v-Math.sin(yaw)*lateral)*h,-13,18);
 const advance=h>0?((xx-s.x)*Math.sin(yaw)+(zz-s.z)*Math.cos(yaw))/h:s.advance;
 const stepWeight=s.stepWeight+(range(Math.abs(advance)/1.2)-s.stepWeight)*-Math.expm1(-h*6.8);
 return {...s,x:xx,z:zz,yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),
  alt,pitch,bank,span,speed:v,advance,stepWeight,vy:dy,mode,time:nextTime,travel:s.travel+advance*h};
}

export type PteraMove='pass'|'peck'|'edge'|'cover'|'slip'|'flare'|'raise'|'lower'|'finale';
export const PTERA_MOVES:Record<PteraMove,{label:string;duration:number;beats:readonly number[]}>={
 pass:{label:'斜降穿锋／弓上流矢',duration:.74,beats:[.48]},
 peck:{label:'短喙／近身导弦',duration:.65,beats:[.45]},
 edge:{label:'带翼贴过',duration:.76,beats:[.53]},
 cover:{label:'卸弦开膜',duration:.71,beats:[]},
 slip:{label:'侧滑改风',duration:.72,beats:[]},
 flare:{label:'展翼拉飘',duration:.80,beats:[]},
 raise:{label:'短抬升降面',duration:.51,beats:[]},
 lower:{label:'压低升降面',duration:.51,beats:[]},
 finale:{label:'双段落差',duration:1.32,beats:[.33,.68]},
};
export const PTERA_KEYS:Readonly<Record<string,PteraMove|undefined>>={KeyT:'pass',KeyF:'peck',KeyX:'edge',KeyU:'cover',KeyV:'slip',KeyB:'flare',KeyJ:'raise',KeyG:'lower',KeyO:'finale'};
export const isPteraKey=(engine:string,kit:string,key:string)=>engine==='cybertron_forge_514'&&kit==='j_pteranodon'&&/^Key[LRTFXUVBJGOQC]$/.test(key);
export const canPteraGlide=(s:PteraDrive)=>s.mode==='glide'&&s.alt>=.23&&s.speed>=4.35&&s.advance>=4.12&&s.pitch>=-.20;
export function gatePtera(m:PteraMove,s:PteraDrive,battle:boolean,meter:number,trans:boolean){
 if(trans)return '先完成形态切换';
 if((m==='slip'||m==='flare')&&s.mode==='ground')return '先从跑道起滑，再做侧滑或拉飘';
 if(m==='pass'&&!canPteraGlide(s))return 'T 要在滑翔中，有足够前速和离地余量';
 if(m==='finale'&&(meter<100-1e-7||s.mode!=='glide'||s.alt<.37||s.advance<1.5))return '双段落差要满战斗能量并留出真实行程、高度';
 if(!battle&&['pass','peck','edge','finale'].includes(m))return '请进入演练再验证实际接触';
 return null;
}
interface PtFeet{x:[number,number];y:[number,number];z:[number,number];}
export interface PteraPose{
 kit:'j_pteranodon';form:PteraForm;side:PteraSide;alt:number;aim:number;roll:number;
 wing:number;fold:number;bank:number;draw:number;reach:number;brace:number;feet:PtFeet;
 sample:boolean;guard:boolean;band:'beak'|'edge'|'bow'|'none';
}
const moveFeet=(p:PteraPose,s:PteraDrive)=>{
 const w=s.stepWeight,duty=.55,span=p.form==='beast'?.72:.81;
 const hold=1-window(s.alt,.025,.29);
 for(let i=0;i<2;i++){
  const ph=i*.5,t=((s.travel/span+ph)%1+1)%1,a=range((t-duty)/(1-duty)),r=.15,coef=1/(1-r);
  const wheel=a<r?coef*a*a/(2*r):a>1-r?1-coef*(1-a)*(1-a)/(2*r):coef*(a-r*.50);
  p.feet.z[i]=(ph-t+wheel)*span*w*hold;p.feet.y[i]=Math.sin(Math.PI*a)**2*w*hold*.18;
 }
};
export function posePtera(f:PteraForm,d:PteraDrive,side:PteraSide,m?:PteraMove,u=0,reduced=false){
 const rise=d.mode==='ground'?0:window(d.alt,0,.68),eff=reduced?.85:1;
 const q:PteraPose={kit:'j_pteranodon',form:f,side,alt:d.alt,aim:d.pitch+(.02-d.trim*.05),roll:d.bank*eff,
  wing:(d.span-.55)/.45,fold:1-rise,bank:d.bank,draw:0,reach:0,brace:0,feet:{x:[0,0],y:[0,0],z:[0,0]},
  sample:false,guard:false,band:'none'};
 const a=shape(u,.09,.35,.63,.99);
 switch(m){
  case 'pass':q.draw=.82*a;q.reach=.70*a;q.aim+=(f==='robot'?.07:.27)*a;q.band=f==='robot'?'bow':'beak';break;
  case 'peck':q.draw=.49*a;q.reach=.81*a;q.band=f==='robot'?'bow':'beak';break;
  case 'edge':q.roll+=side*.22*a;q.bank+=side*.21*a;q.wing-=.15*a;q.reach=.76*a;q.band='edge';break;
  case 'cover':q.guard=u>.23&&u<.78;q.wing+=.37*a;q.brace=.55*a;q.draw=-.24*a;break;
  case 'slip':q.bank+=side*.40*a;q.aim+=.06*a;break;
  case 'flare':q.wing+=.48*a;q.brace=.65*a;q.aim-=.17*a;break;
  case 'raise':q.aim-=.24*a;q.wing+=.15*a;break;
  case 'lower':q.aim+=.25*a;q.wing-=.11*a;break;
  case 'finale':{
   const b=shape(u,.06,.29,.38,.60),r=shape(u,.45,.65,.76,.99);
   q.side=u<.52?side:side===1?-1:1;q.draw=.71*b+.88*r;q.reach=.63*b+.67*r;q.bank=side*(.12*b-.24*r);
   q.aim+=.11*b+.14*r;q.band=f==='robot'?'bow':'beak';break;
  }
 }
 moveFeet(q,d);
 return q;
}
export function tickPtera(m:PteraMove,time:number,dt:number,beat:number){
 const p=PTERA_MOVES[m],n=Math.min(p.duration,time+Math.max(dt,0)),h=p.beats[beat];
 return h!==undefined&&n>=h*p.duration-1e-8?{time:h*p.duration,u:h,beat:true,done:false}:{time:n,u:n/p.duration,beat:false,done:n>=p.duration};
}
const id=(n:string)=>+n.slice(n.lastIndexOf('_')+1),wing=(n:string)=>/^PteraHunterCloak_|^PteraFloatingQuiver_|^PteraArcherArm_/.test(n),
 arm=(n:string)=>n.startsWith('PteraArcherArm_'),leg=(n:string)=>/^PteraHoverThigh_|^ShinGreaveGuard_Ptera_/.test(n),
 bow=(n:string)=>/^PteraBowString_|^PteraPlasmaArrow_|^PteraLaserBow_/.test(n),
 head=(n:string)=>/^PteraSkyArcherHelm_|^PteraStreamlineCrest_/.test(n);
export const ptFoot=(n:string)=>leg(n)&&id(n)>=560?id(n)%2:-1;
export const ptHull=(n:string)=>head(n)?1:bow(n)?2:wing(n)?3+id(n)%2:leg(n)?5+id(n)%2:0;
export const ptAperture=(n:string)=>n===PTERA_NOCK?0:n===PTERA_GUIDE?1:-1;
export function ptContact(n:string,q:PteraPose){
 const i=id(n),s=i%2?1:-1;
 if(q.band==='beak')return n.startsWith('PteraPlasmaArrow_')&&i>=140?'touch':null;
 if(q.band==='edge'&&s===q.side){
  if(q.form==='beast')return n.startsWith('PteraFloatingQuiver_')&&i>=210?'touch':null;
  return n.startsWith('PteraLaserBow_')&&i>=263?'touch':null;
 }
 return null;
}
export function ptCover(n:string,q:PteraPose){
 const i=id(n);return q.form==='beast'?n.startsWith('PteraHunterCloak_')&&i<80:n.startsWith('PteraLaserBow_')&&i>=217;
}
export interface PteraGeometry{
 floor:number;pads:number[];shell:{min:PteraPoint;max:PteraPoint}[];
 touch:PteraPoint[];cover:PteraPoint[];aperture:[PteraPoint|null,PteraPoint|null];
}
export function makePteraProbe():PteraGeometry{return {floor:Infinity,pads:[Infinity,Infinity],
 shell:Array.from({length:7},()=>({min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]})),touch:[],cover:[],aperture:[null,null]};}
export function articulatePtera(q:PteraPose,p:FullForgePartBlueprint,x:number,y:number,z:number,o:{x:number;y:number;z:number;rx:number;ry:number;rz:number}){
 const n=p.name,i=id(n),s=i%2?1:-1;
 let X=x,Y=y,Z=z,rx=0,ry=0,rz=0;
 const pitch=(b:number,c:number,a:number)=>{
  const d=Y-b,e=Z-c,m=Math.cos(a),l=Math.sin(a);Y=b+d*m-e*l;Z=c+d*l+e*m;rx+=a;
 };
 const yaw=(b:number,c:number,a:number)=>{
  const d=X-b,e=Z-c,m=Math.cos(a),l=Math.sin(a);X=b+d*m+e*l;Z=c-d*l+e*m;ry+=a;
 };
 const roll=(b:number,c:number,a:number)=>{
  const d=X-b,e=Y-c,m=Math.cos(a),l=Math.sin(a);X=b+d*m-e*l;Y=c+d*l+e*m;rz+=a;
 };
 if(leg(n)){
  const f=i%2,k=range((i-31)/499);X+=q.feet.x[f]*k;Y+=q.feet.y[f]*k;Z+=q.feet.z[f]*k;
  if(q.alt>0) pitch(q.form==='beast'?1.69:1.82,q.form==='beast'?-.46:.20,window(q.alt,0,.75)*(q.form==='beast'?1.06:.35)*k);
 }
 if(q.form==='beast'){
  if(wing(n)){
   const [a,b,c]=ptWingRoot(s),del=range((Math.abs(x)-.28)/1.4);
   yaw(a,c,s*(.13*(1-q.wing)+q.fold*.11-(q.band==='edge'&&s===q.side?q.reach*.81:0))*del);
   roll(a,b,s*(.12*(q.wing-.56)-.23*q.fold+.15*q.brace)*del + q.bank*.08*del);
   pitch(b,c,-.13*q.wing*del);
   X+=s*.42*(q.wing-1)*del*del;
  }else if(head(n)||bow(n)){
   const [,,c]=PT_HEAD_DOCK;
   pitch(2.02,c,q.aim*.31);
   const m=range((z-c)/1.8);Z+=q.reach*.51*m;Y+=q.reach*.06*m;
  }
 }else if(bow(n)||arm(n)){
  const [a,b,c]=PT_BOW_PIVOT,depth=arm(n)?range((i-330)/111):1,weight=arm(n)&&s>0?.65:1;
  pitch(b,c,q.aim*.90*depth*weight);
  yaw(a,c,q.bank*.20*depth*weight+(q.band==='edge'?q.side*.20*q.reach*depth:0));
  roll(a,b,-q.draw*.11*depth*weight);
  Z+=(.30*q.draw+(q.band==='edge'?.91*q.reach:0))*depth*weight;
  if(n.startsWith('PteraBowString_'))Z-=.16*q.draw*(1-range((i/2)/42))**2;
 }else if(wing(n)){
  const w=range((Math.abs(x)-.22)/.96);
  yaw(s*.24,.15,-s*.29*(1-q.wing)*w);
  roll(s*.24,2.74,s*.28*(q.wing-1)*w);
 }
 if(q.alt>.002){
  const m=range(q.alt/.47);
  pitch(q.form==='beast'?1.81:2.10,.02,q.aim*.59*m);
  roll(0,q.form==='beast'?1.81:2.10,q.roll*.93*m);
 }
 o.x=X;o.y=Y;o.z=Z;o.rx=rx;o.ry=ry;o.rz=rz;return true;
}
