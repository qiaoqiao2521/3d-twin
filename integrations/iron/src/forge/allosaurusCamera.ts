import type {AlloForm,AlloPoint,AlloSide} from './allosaurusActions';
export interface AlloCue{time:number;at:AlloPoint;point:AlloPoint;form:AlloForm;yaw:number;side:AlloSide;radius:number;}
const c=(x:number)=>Math.max(0,Math.min(1,x));
const d=(a:AlloPoint,b:AlloPoint)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const n=(a:AlloPoint):AlloPoint=>{const h=Math.hypot(...a)||1;return a.map(v=>v/h) as AlloPoint;};
const cross=(a:AlloPoint,b:AlloPoint):AlloPoint=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function alloPortrait(cue:AlloCue,body:readonly {min:AlloPoint;max:AlloPoint}[],now:number,aspect:number,manual:boolean,reduced:boolean){
 const age=now-cue.time;
 if(age<0||age>=.94||manual||reduced||aspect<.49||aspect>.72||body.length===0)return null;
 const v:AlloPoint[]=[cue.at,cue.point],push=(a:AlloPoint,b:AlloPoint)=>{
  for(let i=0;i<8;i++)v.push(a.map((e,j)=>i&(1<<j)?b[j]:e) as AlloPoint);
 };
 for(const e of body)push(e.min,e.max);
 push(cue.at.map(p=>p-cue.radius) as AlloPoint,cue.at.map(p=>p+cue.radius) as AlloPoint);
 if(v.some(t=>!t.every(Number.isFinite)))return null;
 // Near the opposing hinge so a contact is seen between the actual profiles, never overhead X lines.
 const s=cue.yaw-cue.side*(cue.form==='beast'?.69:.87),back=n([Math.sin(s),cue.form==='beast'?.49:.33,Math.cos(s)]);
 const right=n(cross([0,1,0],back)),up=cross(back,right),p=v.map(a=>[d(a,right),d(a,up),d(a,back)]);
 const center=[0,1,2].map(k=>.5*(Math.min(...p.map(a=>a[k]))+Math.max(...p.map(a=>a[k]))));
 const target=center.map((_,j)=>center[0]*right[j]+center[1]*up[j]+center[2]*back[j]) as AlloPoint;
 const fov=cue.form==='beast'?40:43,a=Math.tan(fov*Math.PI/360),dist=Math.max(4.0,...p.map(q=>q[2]-center[2]+Math.max(Math.abs(q[0]-center[0])/(a*aspect),Math.abs(q[1]-center[1])/a)/.84));
 const eye=target.map((q,k)=>q+back[k]*dist) as AlloPoint;
 return {target,eye,dist,fov,weight:.957*c(age/.18)*c((.94-age)/.24)};
}
