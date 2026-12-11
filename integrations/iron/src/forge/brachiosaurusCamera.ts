import {Vector3} from 'three';
import type {BrachioPoint,BrachioGeometry} from './brachiosaurusActions';
export type BrachioPortrait={time:number;point:BrachioPoint;at:BrachioPoint;radius:number;form:'beast'|'robot';heading:number};
/** Portrait-only, low oblique camera that preserves both bearing form and verified strike witness. */
export function sampleBrachioPortrait(c:BrachioPortrait,g:BrachioGeometry,now:number,aspect:number,manual:boolean,reduced:boolean){
 const t=now-c.time;
 if(manual||reduced||t<0||t>=1.22||aspect>.83||aspect<.24)return null;
 const min=new Vector3(Infinity,Infinity,Infinity),max=new Vector3(-Infinity,-Infinity,-Infinity);
 const points:Vector3[]=[];
 for(const zone of g.hull){
  if(!zone.min.every(Number.isFinite)||!zone.max.every(Number.isFinite))continue;
  for(let i=0;i<8;i++)points.push(new Vector3(...zone.min.map((v,k)=>i&(1<<k)?zone.max[k]:v) as BrachioPoint));
 }
 for(const v of [c.point,c.at]){points.push(new Vector3(...v));for(let i=0;i<8;i++)points.push(new Vector3(...v.map((p,k)=>p+(i&(1<<k)?1:-1)*c.radius) as BrachioPoint));}
 for(const p of points){min.min(p);max.max(p);}
 if(!min.toArray().every(Number.isFinite))return null;
 const target=new Vector3().addVectors(min,max).multiplyScalar(.5);
 const heading=c.heading+(c.form==='beast'?.72:-.58);
 const ray=new Vector3(Math.sin(heading),c.form==='beast'?.24:.19,Math.cos(heading)).normalize();
 const right=new Vector3(0,1,0).cross(ray).normalize(),up=ray.clone().cross(right).normalize();
 const fov=c.form==='beast'?48:45,ty=Math.tan(fov*Math.PI/360),tx=ty*aspect;
 let distance=4.8;
 for(const q of points){
  const rel=q.clone().sub(target),depth=rel.dot(ray);
  distance=Math.max(distance,depth+Math.abs(rel.dot(up))/(ty*.78),depth+Math.abs(rel.dot(right))/(tx*.78));
 }
 const s=(t:number)=>{const a=Math.max(0,Math.min(1,t));return a*a*(3-2*a);};
 return {position:target.clone().addScaledVector(ray,distance).toArray(),target:target.toArray(),distance,
  weight:.98*s(t/.19)*(1-s((t-.57)/.62)),fov};
}
