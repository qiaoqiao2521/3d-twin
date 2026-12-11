import { rooEase, type RooV } from '../forge/kangarooRoleBody';

export const ROO_CONTACT_STYLE={inner:.77,outer:1,segments:40,start:.23,sweep:4.43,color:'#ffbd78',opacity:.66,pitch:.38,roll:.20,pointBoost:33,standOff:.11} as const;

export type RooStageMove='compress'|'release'|'recover';
const pct=(u:number,a:number,b:number)=>rooEase((u-a)/(b-a));
const lobe=(u:number,a:number,b:number,c:number,d:number)=>pct(u,a,b)*(1-pct(u,c,d));

/** Local stage cues only. No actor/target pose, hit, or camera state is written here. */
export function rooFinishStage(move:RooStageMove,u:number,confirmed?:number,reduced=false){
 u=Number.isFinite(u)?Math.max(0,Math.min(1,u)):0;
 const adv=rooEase((u+.45)/1.45);
 const load=move==='compress'?lobe(u,.065,.44,.63,.98):0;
 const swing=move==='release'?lobe(u,.10,.41,.59,.84):0;
 const deck=move==='release'?lobe(u,.68,.86,.89,1):move==='recover'?1-pct(u,0,1):0;
 const contact=move==='release'&&confirmed!==undefined&&Number.isFinite(confirmed)&&u>=confirmed?
   lobe(u-confirmed,0,.044,.065,.23):0;
 const calm=reduced?.36:1;
 return {
   amber:calm*(96*load+20*swing+36*deck),
   cyan:calm*(17*load+148*swing+25*deck),
   aim:Math.max(load,swing,deck)*(reduced?.55:.9),
   focusY:1.45-.84*load+.98*swing-.73*deck,
   focusZ:.12+.42*swing+.21*deck,
   contact:reduced?0:contact,
   arc:.10+.29*Number(confirmed!==undefined)*pct(Math.max(0,u-(confirmed??u)),0,.23),
   leadY:adv*.04,
 };
}
export function rooContactWitness(points:readonly RooV[],center:RooV):RooV|undefined{
 let j=-1,score=Infinity;
 for(let i=0;i<points.length;i++){
   const p=points[i],d=(p[0]-center[0])**2+(p[1]-center[1])**2+(p[2]-center[2])**2;
   if(d<score){j=i;score=d;}
 }
 return j<0?undefined:[...points[j]] as RooV;
}
