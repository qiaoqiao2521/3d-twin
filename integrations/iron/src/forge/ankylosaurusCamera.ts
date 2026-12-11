import {Vector3} from 'three';
import type {AnkyloForm,AnkyloPoint,AnkyloSide} from './ankylosaurusActions';
export interface AnkyloCue{time:number;at:AnkyloPoint;point:AnkyloPoint;radius:number;form:AnkyloForm;side:AnkyloSide;yaw:number;}
const e=(x:number)=>{const a=Math.max(0,Math.min(1,x));return a*a*(3-2*a);};
export function ankyloPortrait(c:AnkyloCue,body:readonly {min:AnkyloPoint;max:AnkyloPoint}[],now:number,aspect:number,manual:boolean,reduced:boolean){
 const t=now-c.time;if(manual||reduced||!body.length||aspect<.24||aspect>.83||t<0||t>1.12)return null;
 const points=[new Vector3(...c.point)];
 for(const h of [...body,{min:c.at.map(a=>a-c.radius) as AnkyloPoint,max:c.at.map(a=>a+c.radius) as AnkyloPoint}]){
  if(!h.min.every(Number.isFinite)||!h.max.every(Number.isFinite))continue;
  for(let j=0;j<8;j++)points.push(new Vector3(...h.min.map((q,k)=>j&(1<<k)?h.max[k]:q) as AnkyloPoint));
 }
 const ba=new Vector3(Infinity,Infinity,Infinity),be=new Vector3(-Infinity,-Infinity,-Infinity);
 for(const p of points){ba.min(p);be.max(p);}
 const center=ba.add(be).multiplyScalar(.5).lerp(points[0],.065);
 const yaw=c.yaw+c.side*(c.form==='beast'?.94:.64)+c.side*.22*e(t/.64);
 const dir=new Vector3(Math.sin(yaw),c.form==='beast'?.235:.22,Math.cos(yaw)).normalize();
 const right=new Vector3(0,1,0).cross(dir).normalize(),up=dir.clone().cross(right);
 const fov=c.form==='beast'?45:42,v=Math.tan(fov*Math.PI/360)*.82,x=v*aspect;
 let d=3.5;
 for(const p of points){
  const delta=p.clone().sub(center),long=delta.dot(dir);
  d=Math.max(d,long+Math.abs(delta.dot(right))/x,long+Math.abs(delta.dot(up))/v);
 }
 return {target:center.toArray(),eye:center.clone().addScaledVector(dir,d).toArray(),dist:d,fov,weight:.971*e(t/.19)*(1-e((t-.50)/.62))};
}
