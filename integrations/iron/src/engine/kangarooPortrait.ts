import type {FinisherCameraShot} from './nonHumanoidFinisherCamera';
import {rooEase as ease,type RooForm,type RooSide,type RooV} from '../forge/kangarooRoleBody';
type A={form:RooForm;side:RooSide;yaw:number;aspect:number;phase?:number;confirmed?:number;load?:number;recover?:number;manual?:boolean;reduced?:boolean};
const dot=(a:RooV,b:RooV)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const add=(a:RooV,b:RooV,t:number):RooV=>[a[0]+b[0]*t,a[1]+b[1]*t,a[2]+b[2]*t];
const scale=(a:RooV,t:number):RooV=>[a[0]*t,a[1]*t,a[2]*t];
const allow=(a:A)=>!a.manual&&a.aspect>0&&[a.yaw,a.aspect,a.phase??0,a.confirmed??0,a.load??0,a.recover??0].every(Number.isFinite);
function frame(a:A){
 const t=a.phase??0,stage=!a.reduced&&a.aspect<=.79;
 const pre=stage&&a.load!==undefined?ease((a.load-.055)/.35)*(1-ease((a.load-.68)/.30)):0;
 const landed=stage?(a.recover!==undefined?1-ease(a.recover):
   a.confirmed!==undefined?ease((t-.76)/.21):0):0;
 const weight=stage&&a.confirmed!==undefined?
   ease((t-a.confirmed)/.29)**1.40*(1-ease((t-.86)/.14)):0;
 // Only the planted loading pose gets an actor-only low reframe. A larger,
 // counter-angle dolly requires a confirmed contact. Land opens back to both feet.
 const loadSide=a.form==='vehicle'?-.36:.235; // place the Beast tail on its visible side at compression
 const yaw=a.yaw+.48+a.side*(loadSide*pre+.47*weight-.11*landed);
 const y=.16-.11*pre+(a.form==='vehicle'?.22:.17)*weight-.035*landed;
 const m=Math.sqrt(1-y*y),s=Math.sin(yaw),c=Math.cos(yaw);
 const F:RooV=[m*s,y,m*c],R:RooV=[c,0,-s],U:RooV=[-y*s,m,-y*c];
 const fov=44-2*pre-5*weight+3.4*landed,cone=Math.tan(fov*Math.PI/360);
 return {F,R,U,weight,fov,h:cone*a.aspect*.87,v:cone*.78};
}
export function rooPortraitAxes(a:A):RooV[]{
 if(!allow(a))return [];
 const {F,R,U,h,v}=frame(a);
 return [F,scale(F,-1),R,scale(R,-1),U,scale(U,-1),add(F,R,1/h),add(F,R,-1/h),add(F,U,1/v),add(F,U,-1/v)];
}
export function rooPortrait(a:A&{points:readonly RooV[];impact?:RooV;radius?:number}):FinisherCameraShot|null{
 if(!allow(a)||a.points.length!==10||!a.points.flat().every(Number.isFinite))return null;
 const {F,R,U,fov,h,v,weight}=frame(a),p=[...a.points];
 if(a.aspect<.79){
   const near=p[a.side<0?3:2];p.push(add(near,R,a.side*1.47)); // neutral lead-side space, no enemy lookup at weight 0
 }
 if(weight&&a.impact){
   const origin=scale(add(a.points[0],a.points[1],1),.5);
   // The orbit grows more slowly than the target fit: prevent a late clipping
   // during the chosen counter-angle without a camera snap on the confirm frame.
   const t=a.phase??0;
   const framing=ease((t-(a.confirmed??t))/.118)*(1-ease((t-.855)/.14));
   const focus=add(origin,add(a.impact,origin,-1),framing);
   const margin=Math.min(1.44,(a.radius??.74)*1.32)*framing;
   for(const s0 of [-1,1])for(const s1 of [-1,1])for(const s2 of [-1,1])p.push([focus[0]+s0*margin,focus[1]+s1*margin*.65,focus[2]+s2*margin]);
 }
 const mid=(d:RooV)=>{const meter=p.map(x=>dot(x,d));return (Math.min(...meter)+Math.max(...meter))*.5;};
 const x=mid(R),y=mid(U),z=mid(F),target=add(add(scale(R,x),U,y),F,z);
 const dist=Math.max(5.8,...p.map(q=>dot(q,F)-z+Math.max(Math.abs(dot(q,R)-x)/h,Math.abs(dot(q,U)-y)/v)));
 return {target,position:add(target,F,dist),weight,fov};
}
