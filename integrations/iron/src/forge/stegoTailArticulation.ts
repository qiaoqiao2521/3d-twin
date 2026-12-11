import type { FullForgePartBlueprint } from './forgeAssembly514';
import type { SignatureSlot } from '../engine/signatureTargeting';

export type StegoPose={kit:'j_stegosaurus';slot:SignatureSlot;u:number;tailYaw:number;tailLift:number;reach:number;brace:number;counter:number;reduce:number};
export type StegoBeat='whip'|'left'|'right';
export const STEGO_BEATS={whip:.56,left:.49,right:.73} as const;
const smooth=(x:number)=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
const ease=(u:number,a:number,b:number)=>smooth((u-a)/(b-a));
const hold=(u:number,a:number,b:number,c:number,d:number)=>ease(u,a,b)*(1-ease(u,c,d));
const key=(u:number,kv:readonly (readonly [number,number])[])=>{
  for(let i=1;i<kv.length;i++)if(u<=kv[i][0]){
    const [a,x]=kv[i-1],[b,y]=kv[i];
    return x+(y-x)*ease(u,a,b);
  }
  return kv[kv.length-1][1];
};

export function advanceStegoCast(elapsed:number,dt:number,duration:number,slot:SignatureSlot,mask:number){
  const next=elapsed+Math.max(0,dt);
  const queue:readonly StegoBeat[]=slot==='R'?['whip']:['left','right'];
  for(const [i,beat] of queue.entries()){
    const bit=1<<i, phase=STEGO_BEATS[beat];
    if(!(mask&bit)&&next>=phase*duration)return {elapsedSec:phase*duration,phase,bit,beat};
  }
  return {elapsedSec:next,phase:next/duration,bit:0,beat:null};
}

export function sampleStegoArticulation(slot:SignatureSlot,u:number,reduced=false):StegoPose {
  const reduce=reduced?.50:1;
  if(slot==='R')return {kit:'j_stegosaurus',slot,u,tailYaw:key(u,[[0,0],[.22,-.65],[.42,-.22],[.56,.67],[.65,.91],[.91,0],[1,0]]),
    tailLift:.34*hold(u,.10,.32,.62,.84),reach:.28*hold(u,.21,.53,.60,.82),
    brace:hold(u,.05,.21,.68,.93),counter:hold(u,.14,.28,.60,.78)*.30,reduce};
  return {kit:'j_stegosaurus',slot,u,tailYaw:key(u,[[0,0],[.23,-.86],[.31,-.73],[.49,.70],[.57,1.02],[.73,-1.02],[.82,-1.12],[1,0]]),
    tailLift:.54*hold(u,.12,.34,.78,.96),reach:.62*hold(u,.24,.48,.76,.95),
    brace:hold(u,.045,.28,.78,.98),counter:hold(u,.14,.30,.77,.95)*.65,reduce};
}

/** Add axial overlap to existing thin tail segments only during active bending. */
export const stegoTailAxialOverlap=(cmd:StegoPose,t:number):number =>
  1+hold(cmd.u,.045,.22,.90,.99)*t*1.7;

type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export function applyStegoArticulationPart(cmd:StegoPose,spec:FullForgePartBlueprint,px:number,py:number,pz:number,out:Delta):boolean{
  const anim=spec.beastAnim;
  if(anim?.gait!=='sauropod_quad')return false;
  if(anim.role==='tail'&&spec.name.startsWith('StegoGreatTachi_')){
    const t=anim.segU;
    const [hipX,,hipZ]=anim.pivot;
    // Constant-curvature vertebral centerline; frame follows its tangent.
    // The two serrated rows are seated in real metal when the tail curls.
    const length=hipZ-pz+cmd.reach*t*t;
    const curvature=cmd.tailYaw*.62;
    const theta=curvature*length;
    const spineX=Math.abs(curvature)<1e-5?0:(Math.cos(theta)-1)/curvature;
    const spineZ=Math.abs(curvature)<1e-5?-length:-Math.sin(theta)/curvature;
    const joint=hold(cmd.u,.06,.23,.83,.97)*(.55+.45*t);
    const spike=spec.geoKind==='pointedKneeSpire';
    const along=(px-hipX)*(spike?1-.35*joint:1-.25*joint);
    out.x=hipX+spineX+along*Math.cos(theta);
    out.z=hipZ+spineZ-along*Math.sin(theta);
    out.y=py+cmd.tailLift*t-.09*cmd.brace;
    out.ry=theta;
    out.rx=.13*cmd.tailLift*t;
    return true;
  }
  if(spec.name.startsWith('StegoHaloBlade_')){
    const name=spec.name.split('_'),plate=Number(name[1]),uSpine=plate/13;
    const phaseDelay=(1-uSpine)*.12;
    const open=cmd.slot==='T'?hold(cmd.u,.055+phaseDelay,.29+phaseDelay,.73+phaseDelay*.35,.96)*.53
      : hold(cmd.u,.1+phaseDelay,.38+phaseDelay,.59,.88)*.23;
    const plateY=1.86+Math.sin(uSpine*Math.PI)*.82;
    const pivotX=anim.side*.20,rad=anim.side*-open*cmd.reduce;
    const x=px-pivotX,y=py-plateY;
    out.x=pivotX+x*Math.cos(rad)-y*Math.sin(rad);
    out.y=plateY+x*Math.sin(rad)+y*Math.cos(rad)-.10*cmd.brace;
    out.rz=rad;
    return true;
  }
  if(anim.role==='foreleg'||anim.role==='hindleg'){
    // Proximal joints compress; the whole last piece of each foot is pinned in its original print.
    const knee=Math.sin(Math.PI*anim.segU);
    out.y-=.20*knee*cmd.brace;
    out.x+=anim.side*knee*cmd.brace*.13;
    out.z+=(anim.role==='foreleg'?1:-1)*.08*knee*cmd.brace;
    out.rz=anim.side*.10*knee*cmd.brace;
    return true;
  }
  if(anim.role==='body'||anim.role==='head'){
    out.y-=.16*cmd.brace;
    out.x-=cmd.tailYaw*cmd.counter*cmd.reduce*.17;
    return true;
  }
  return false;
}
