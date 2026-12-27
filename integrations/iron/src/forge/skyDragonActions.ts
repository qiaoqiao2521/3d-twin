import type {FullForgePartBlueprint} from './forgeAssembly514';
import {SKY_SOVEREIGN_PIVOTS,skyDragonPartRole} from './skyDragonBody';

export type SkyForm='beast'|'robot';
export type SkySide=-1|1;
export type SkyPoint=[number,number,number];
export type SkyMove='survey'|'return'|'breath'|'lash'|'fold'|'slip'|'raise'|'lower'|'settle'|'converge';
export const SKY_MOVES:Record<SkyMove,{name:string;duration:number;beats:readonly number[]}> = {
 survey:{name:'展脊读云',duration:1.35,beats:[.53]},
 return:{name:'逐节回鳞',duration:1.73,beats:[.40,.58,.74]},
 breath:{name:'肩口短息',duration:1.06,beats:[.54]},
 lash:{name:'绕侧挑流',duration:1.22,beats:[.56]},
 fold:{name:'缩形收脊',duration:1.26,beats:[]},
 slip:{name:'错身退云',duration:1.18,beats:[]},
 raise:{name:'抬颅起势',duration:1.22,beats:[]},
 lower:{name:'沉尾回稳',duration:1.20,beats:[]},
 settle:{name:'错肩合势',duration:1.12,beats:[]},
 converge:{name:'合脊回潮',duration:1.99,beats:[.46,.65]},
};
export const SKY_MOVE_KEYS:Record<string,SkyMove>={
 KeyR:'survey',KeyT:'return',KeyF:'breath',KeyX:'lash',KeyU:'fold',KeyB:'slip',KeyV:'slip',KeyJ:'raise',KeyG:'lower',
};
const clamp=(x:number,min:number,max:number)=>Math.min(max,Math.max(x,min));
const smooth=(u:number)=>{const t=clamp(u,0,1);return t*t*(3-2*t);};
const rise=(u:number,a:number,b:number)=>smooth((u-a)/(b-a));
const envelope=(u:number,a:number,b:number,c:number,d:number)=>rise(u,a,b)*(1-rise(u,c,d));
export interface SkyDragonPose {
 kit:'skydragon';form:SkyForm;side:SkySide;sample?:boolean;collectHull?:boolean;
 phase:number; bend:number; swell:number; tail:number; tailRun:number; neck:number; yaw:number; jaw:number; aimPitch:number;
 shoulder:number; wristL:number; wristR:number; polePitch:number; feather:number; close:number;
}
const rest=(form:SkyForm,side:SkySide):SkyDragonPose=>({kit:'skydragon',form,side,phase:0,bend:0,swell:0,tail:0,tailRun:0,neck:0,yaw:0,jaw:0,aimPitch:0,shoulder:0,wristL:0,wristR:0,polePitch:0,feather:0,close:0});
export function sampleSkyIdle(form:SkyForm,side:SkySide,now:number,flight:boolean,reduced=false){
 const p=rest(form,side);p.phase=(now%60)*1.55;
 p.feather=flight?(reduced?.022:.077):.016;p.swell=p.feather*.33;
 return p;
}
export function sampleSkyAction(move:SkyMove,form:SkyForm,side:SkySide,u:number,reduced=false,aim=0,pitch=0) {
 const p=rest(form,side),a=envelope(u,.07,.35,.71,.97),b=envelope(u,.29,.53,.64,.92), c=reduced?.73:1; p.phase=u*Math.PI*2;
 let shift=0,retreat=0,approach=0;
 switch(move){
 case 'survey': p.bend=.51*a;p.swell=.11*a;p.neck=.29*a;p.tail=.38*b;p.shoulder=.25*a;p.wristL=.60*a;p.wristR=-.48*a;if(form==='robot'){
   p.polePitch=.72*a;
   // First carry the actual marked hooks into the turning lane; a little
   // return travel lets the player commit independently to the second beat.
   approach=1.78*rise(u,.22,.53)-1.28*rise(u,.57,.99);
  }break;
 case 'return': {
  const s0=envelope(u,.14,.40,.50,.65),s1=envelope(u,.32,.58,.66,.78),s2=envelope(u,.50,.74,.82,.99);
  p.bend=.27*s0+.58*s1+.77*s2;p.swell=.12*(s0-s2);p.neck=.48*s0;p.tail=.78*s2;p.yaw=.28*s0;
  p.shoulder=.26*s1;p.wristL=.81*s0+.28*s2;p.wristR=-.89*s1-.32*s2;
  if(form==='beast')p.tailRun=1.05*s2;
  else{
   approach=3.63*rise(u,.29,.40)+.20*rise(u,.41,.60)-2.73*rise(u,.54,.86);
   p.polePitch=1.22*s0-.83*s2;
  }
  break;}
 case 'breath':p.bend=.17*a;p.neck=.24*b;p.yaw=(.06+side*clamp(aim,-.43,.43))*b;p.aimPitch=clamp(pitch,-.38,.38)*b;p.jaw=.42*b;p.shoulder=.13*a;break;
 case 'lash':
  p.bend=.48*b;p.neck=-.22*a;p.tail=1.05*b;p.yaw=.20*b;p.wristL=.73*b;p.wristR=-.45*b;
  if(form==='beast')p.tailRun=.91*b;
  else{
   p.polePitch=(side<0?1.03:-1.03)*b;
   approach=3.0*rise(u,.41,.56)-2.14*rise(u,.60,.92);
  }
  break;
 case 'fold':p.bend=.39*a;p.close=.48*a;p.swell=-.12*a;p.neck=-.15*a;p.wristL=.63*a;p.wristR=-.63*a;break;
 case 'slip':p.bend=.21*a;p.tail=-.34*a;p.close=.27*a;shift=side*.91*rise(u,.11,.79);retreat=-.49*rise(u,.10,.81);break;
 case 'raise':p.bend=.20*a;p.neck=.45*a;p.swell=.09*a;p.wristR=-.28*a;break;
 case 'lower':p.bend=.26*a;p.tail=-.47*a;p.swell=-.16*a;p.wristL=.31*a;break;
 case 'settle':p.yaw=.32*a;p.bend=.27*a;p.shoulder=.20*a;p.wristL=.37*a;p.wristR=-.31*a;break;
 case 'converge': {
  const opening=envelope(u,.19,.46,.49,.63),opposite=envelope(u,.41,.65,.69,.91);
  p.bend=.78*a;p.close=.33*b;p.tail=.94*b;p.swell=.14*a;p.wristL=.96*a;p.wristR=-.99*b;p.shoulder=.42*b;
  if(form==='beast')p.tailRun=1.07*opposite;
  else{
   p.polePitch=1.12*opening-.79*opposite;
   approach=3.45*rise(u,.33,.46)+.15*rise(u,.47,.63)-2.40*rise(u,.56,.94);
  }
  break;
 }

 }
 p.swell*=c;p.feather=.028*a*c;
 return {pose:p,sideShift:shift,retreat,approach};
}
export function advanceSkyAction(move:SkyMove,clock:number,dt:number,beat:number){
 const spec=SKY_MOVES[move],next=Math.min(spec.duration,clock+Math.max(0,dt)),phase=spec.beats[beat];
 if(phase!==undefined&&next>=phase*spec.duration-1e-8)return {t:phase*spec.duration,u:phase,beat:true,done:false};
 return {t:next,u:next/spec.duration,beat:false,done:next>=spec.duration};
}
export interface SkyPilot {x:number;z:number;yaw:number;speed:number;}
/** Absolute arena-space travel; the road texture cannot substitute for player motion. */
export function stepSkyPilot(p:SkyPilot,forward:number,turn:number,dt:number,form:SkyForm,flight:boolean):SkyPilot {
 const h=clamp(dt,0,.12),yaw=p.yaw-clamp(turn,-1,1)*(form==='beast'?1.43:1.26)*h;
 const max=flight?(form==='beast'?4.5:3.25):(form==='beast'?1.65:2.15);
 const speed=p.speed+(clamp(forward,-1,1)*max-p.speed)*(1-Math.exp(-h*7.5));
 return {x:clamp(p.x+Math.sin(yaw)*speed*h,-6.6,6.6),z:clamp(p.z+Math.cos(yaw)*speed*h,-13,18),yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),speed};
}
export const skyCombatMove=(s:SkyMove)=>s==='survey'||s==='return'||s==='breath'||s==='lash'||s==='converge';
export const skyMoveGate=(m:SkyMove,form:SkyForm,transition:boolean,combat:boolean,flight:boolean,alt:number,hasTrace:boolean,meter:number)=>{
 if(transition)return '先完成盘身变形';
 if(skyCombatMove(m)&&!combat)return '先进入演练；C 可在外看机构';
 if(form==='beast'&&(m==='survey'||m==='return'||m==='converge')&&(!flight||alt<2.55))return '打开龙形飞行并升至 2.55 m';
 if((m==='return'||m==='converge')&&!hasTrace)return '先用 R 记录当前脊线';
 if(m==='converge'&&meter<100)return '先把蓄能积满';
 return null;
};
type Out={x:number;y:number;z:number;rx:number;ry:number;rz:number};
const reorient=(o:Out,a:SkyPoint,pitch:number,yaw:number,roll=0)=>{
 let y=o.y-a[1],z=o.z-a[2],x=o.x-a[0],c=Math.cos(pitch),s=Math.sin(pitch);
 let ny=y*c-z*s,nz=y*s+z*c;
 c=Math.cos(yaw);s=Math.sin(yaw);let nx=x*c+nz*s;nz=nz*c-x*s;
 c=Math.cos(roll);s=Math.sin(roll);x=nx*c-ny*s;y=nx*s+ny*c;
 o.x=x+a[0];o.y=y+a[1];o.z=nz+a[2];o.rx+=pitch;o.ry+=yaw;o.rz+=roll;
};
export function setSkyPart(p:SkyDragonPose,s:FullForgePartBlueprint,o:Out){
 const n=s.name;if(!/^Dragon/.test(n))return false;
 const isHead=/^Dragon(?:Shoulder|RightThunderHalberdCore|LeftThunderHalberdCore|ThunderHalberd|Whisker|WarGodCrownHelm|WarGodHelmDome|ThunderPearl)/.test(n);
 const span=n.startsWith('DragonLivingCoilSeg_')?s.beastAnim?.segU:(n.startsWith('DragonTailFan')||n.startsWith('DragonTailBlade')?1:undefined);
 if(typeof span==='number'){
  const u=span,side=p.side,w=.14*u+.86*u*u;
  const gain=p.form==='beast'?1:.56,phase=p.phase-2.55*u;
  const dx=gain*(side*p.bend*w*Math.sin(u*Math.PI*.82)+side*p.tail*.24*w**2+p.feather*w*Math.sin(phase));
  const dy=gain*(p.swell*Math.sin(u*Math.PI)+p.feather*.31*w*Math.cos(phase));
  const baseU=clamp(u-.006,0,1),dxx=gain*(side*p.bend*(.14*baseU+.86*baseU**2)*Math.sin(baseU*Math.PI*.82)+side*p.tail*.24*(.14*baseU+.86*baseU**2)**2+p.feather*(.14*baseU+.86*baseU**2)*Math.sin(p.phase-2.55*baseU));
  // In robot sovereign mode, keep waist root (u=0) locked onto pelvis while letting the suspended serpentine coil flow freely.
  const neckShift=p.form==='beast'?p.neck*.095*(1-u):0;
  o.x+=dx;o.y+=dy;o.z+=gain*(p.close*.25*w+neckShift)-p.tailRun*clamp((u-.58)/.42,0,1)**1.55;o.ry-=Math.atan((dx-dxx)/.035);o.rz+=.13*side*p.bend*w;
  return true;
 }
 if(p.form==='beast'){
  if(/^DragonShoulderHeadJaw_/.test(n)&&s.beastAnim?.role==='jaw')reorient(o,[0,2.48,2.06],p.jaw,0);
  if(isHead)reorient(o,[0,2.52,1.87],-.27*p.neck+p.aimPitch,p.yaw*p.side,p.bend*.052*p.side);
  if(/^Dragon(?:ClawGoldenArmor_|CelestialFloatGreave_)/.test(n)){
   const side=s.truckPos[0]>=0?1:-1,zz=s.truckPos[2]>.1;
   reorient(o,[side*.30,2.11,zz?1.18:-1.15],p.close*.31+p.swell*.6,p.bend*.24*p.side,side*p.close*.35);
  }
 }else{
  // 03 Sovereign Mode: centered chest pearl cannon muzzle (NO right-shoulder dragon head!)
  const role=skyDragonPartRole(n);
  if(role==='pearl'){
   reorient(o,SKY_SOVEREIGN_PIVOTS.chestPearl,-.25*p.neck+p.aimPitch,p.yaw*p.side,0);
  }else if(role==='helm'||role==='whiskers'){
   reorient(o,SKY_SOVEREIGN_PIVOTS.neckPivot,-.18*p.neck,p.yaw*p.side*.72,p.bend*.04*p.side);
  }else if(role==='wings'){
   // 6 dorsal antique-bronze dragon-rib wing blades: regal breathing flare around SKY_SOVEREIGN_PIVOTS.wingHubL/R
   const wSide=s.mechaPos[0]>=0?1:-1;
   const hub=wSide<0?SKY_SOVEREIGN_PIVOTS.wingHubL:SKY_SOVEREIGN_PIVOTS.wingHubR;
   const flare=p.shoulder*.38+p.swell*.65+p.feather*1.4;
   if(Math.abs(flare)>1e-5)reorient(o,hub,flare*.12,-wSide*flare*.28,wSide*flare*.24);
  }
  const bind=s.limbBinding;
  if(bind==='forearm_l'||bind==='forearm_r'){
   const right=bind==='forearm_r',side=right?1:-1,amount=right?p.wristR:p.wristL;
   const wrist=right?SKY_SOVEREIGN_PIVOTS.wristR:SKY_SOVEREIGN_PIVOTS.wristL;
   // Outward-angled twin curved scimitar grip centered on SKY_SOVEREIGN_PIVOTS.wristL/R
   reorient(o,wrist,.28*amount,p.side*.64*amount,side*.46*amount);
   const windHook=role==='blades';
   // Present the real rigid carried curved blade along the strike line about the wrist.
   if(windHook){
     const pitch=right?Math.max(0,-p.polePitch):Math.max(0,p.polePitch);
     if(pitch>0)reorient(o,wrist,pitch,-.23*side*pitch);
   }
  }
 }
 return true;
}
/** T follows lead/belt/tail. X follows the chosen physical end. O uses opposite endpoints. */
export function skyBodyBeatBand(move:SkyMove,form:SkyForm,side:SkySide,beat:number){
 const bands=form==='beast'?(['lead','belt','tail'] as const):(['hookL','belt','hookR'] as const);
 const index=move==='lash'?(form==='robot'&&side<0?0:2):move==='converge'?(beat===0?0:2):beat;
 return {name:bands[index],index};
}
/** Only exact authored names produce combat probe vertices. */
export type SkyProbe='mouth'|'lead'|'belt'|'tail'|'hookL'|'hookR';
export function skyProbePart(name:string,form:SkyForm):SkyProbe|null {
 if(name==='DragonShoulderBreathMuzzleCore')return 'mouth';
 if(form==='beast'){
  const m=/^DragonLivingCoilSeg_(\d+)_(\d+)$/.exec(name);
  if(!m)return null;
  const u=+m[1];
  if(u===11||u===16||u===22)return 'lead';
  if(u===43||u===48||u===56)return 'belt';
  if(u===78||u===87||u===96)return 'tail';
 }else{
  const hook=/^DragonThunderHalberdCrescent_(37[0-5]|38[6-9]|40[4-9])$/.exec(name);
  if(hook)return Number(hook[1])%2===0?'hookL':'hookR';
  if(name==='DragonRightThunderHalberdCore')return 'hookR';
  if(name==='DragonLeftThunderHalberdCore')return 'hookL';
  const shaft=/^DragonThunderHalberd(?:Shaft|Crescent)_(45[0-9]|46[0-9]|47[0-6]|29[0-9]|30[0-7])$/.exec(name);
  if(shaft)return Number(shaft[1])%2===0?'hookL':'hookR';
  if(/^DragonLivingCoilSeg_(4[358]|52)_/.test(name))return 'belt';
 }
 return null;
}
export type SkyHull={min:SkyPoint;max:SkyPoint;};
export interface SkyProbeGeometry { mouth:{origin:SkyPoint;axis:SkyPoint}|null; path:Record<Exclude<SkyProbe,'mouth'>,SkyPoint[]>; hull:SkyHull[]; }
export const SKY_HULL_LANES=133;
export const createSkyProbeGeometry=():SkyProbeGeometry=>({mouth:null,path:{lead:[],belt:[],tail:[],hookL:[],hookR:[]},
 hull:Array.from({length:SKY_HULL_LANES},()=>({min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]}))});
/** Use small boxes of actual rigid mesh zones; the space inside the coil is not a giant sphere. */
export function skyHullLane(name:string,form:SkyForm){
 if(name.startsWith('DragonLivingCoilSeg_')){
  const start='DragonLivingCoilSeg_'.length,end=name.indexOf('_',start);const s=Number(name.slice(start,end));
  return Number.isFinite(s)&&s>=0&&s<100?Math.floor(s/4)+4:-1;
 }
 if(name.startsWith('DragonShoulderCranium_')||name.startsWith('DragonShoulderHeadJaw_')){
  // The muzzle and brow are adjacent but separate to keep the jaw opening real.
  return name.startsWith('DragonShoulderHeadJaw_')?1:form==='robot'?3:0;
 }
 if(name==='DragonWarGodHelmDome'||name.startsWith('DragonWarGodCrownHelm_')&&form==='robot')return 2;
 const i=Number(name.slice(name.lastIndexOf('_')+1));
 if(name.startsWith('DragonClawGoldenArmor_')||name.startsWith('DragonCelestialFloatGreave_')){
  // Individual row pairs, not whole side AABBs that obstruct the empty belly.
  const index=Math.floor(i/2),s=i%2;
  if(form==='robot'&&index<84)return 0;
  return Math.min(SKY_HULL_LANES-1,29+Math.floor(index/6)*2+s);
 }
 return -1;
}


/** A guide is a spatial commitment, not a damage volume. Only real current vertices near
 * the same recorded body band remain eligible for that beat. */
export function restrictSkyContact(points:readonly SkyPoint[],pin:SkyPoint|null,limit=2.65){
 if(!pin)return [];
 return points.filter(p=>Math.abs(p[1]-pin[1])<=1.55&&Math.hypot(p[0]-pin[0],p[2]-pin[2])<=limit);
}
