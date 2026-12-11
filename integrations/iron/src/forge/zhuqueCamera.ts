import type {ZhuPos} from './zhuqueBody';
import type {ZhuBox,ZhuForm,ZhuSide} from './zhuqueActions';
export interface ZhuCue{time:number;form:ZhuForm;yaw:number;side:ZhuSide;point:ZhuPos;at:ZhuPos;}
const s=(v:number)=>Math.max(0,Math.min(1,v));
const dot=(a:ZhuPos,b:ZhuPos)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a:ZhuPos,b:ZhuPos):ZhuPos=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=(a:ZhuPos)=>a.map(p=>p/(Math.hypot(...a)||1)) as ZhuPos;
export function zhuPortrait(c:ZhuCue,body:readonly ZhuBox[],now:number,aspect:number,userOrbit:boolean,reduced:boolean){
 const t=now-c.time;if(userOrbit||reduced||aspect>.80||aspect<.42||t<0||t>1.14||!body.length)return null;
 const points=[c.at,c.point];for(const b of body)for(const i of [0,1])for(const j of [0,1])for(const k of [0,1])points.push([(i?b.min:b.max)[0],(j?b.min:b.max)[1],(k?b.min:b.max)[2]]);
 // Front diagonally across the active feather plane as the bird returns toward frame, never tracking an unconfirmed target.
 const angle=c.yaw+Math.PI*(c.form==='beast'?.22:.38)*-c.side;
 const back=norm([Math.sin(angle),c.form==='beast'?.53:.46,Math.cos(angle)]),right=norm(cross([0,1,0],back)),up=cross(back,right);
 const w=points.map(p=>[dot(p,right),dot(p,up),dot(p,back)]),mid=[0,1,2].map(k=>.5*(Math.min(...w.map(p=>p[k]))+Math.max(...w.map(p=>p[k]))));
 const aim=mid.map((_,k)=>mid[0]*right[k]+mid[1]*up[k]+mid[2]*back[k]) as ZhuPos;
 const fov=39,k=Math.tan(Math.PI*fov/360),dist=Math.max(4.1,...w.map(v=>v[2]-mid[2]+Math.max(Math.abs(v[0]-mid[0])/(aspect*k),Math.abs(v[1]-mid[1])/k)/.84));
 const eye=aim.map((v,j)=>v+back[j]*dist) as ZhuPos;
 const enter=s(t/.26),leave=s((1.14-t)/.32),mix=enter*enter*(3-2*enter)*leave*leave*(3-2*leave);
 return {eye,target:aim,fov,dist,weight:.966*mix};
}
