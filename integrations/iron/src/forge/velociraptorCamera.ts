import {Vector3} from 'three';
import type {RaptorForm,RaptorPoint,RaptorSide} from './velociraptorActions';
export interface RaptorCue {time:number;at:RaptorPoint;point:RaptorPoint;radius:number;form:RaptorForm;side:RaptorSide;yaw:number;}
/** Portrait cut comes from the confirmed tip and the actual whole long tail, not a generic preset. */
export function sampleRaptorCut(c:RaptorCue,body:readonly {min:RaptorPoint;max:RaptorPoint}[],now:number,aspect:number,manual:boolean,reduced:boolean){
 const t=now-c.time;
 if(manual||reduced||t<0||t>.88||aspect>.82||aspect<.23||!body.length)return null;
 const points:Vector3[]=[];
 for(const b of [...body,{min:c.at.map(a=>a-c.radius) as RaptorPoint,max:c.at.map(a=>a+c.radius) as RaptorPoint}]){
  if(!b.min.every(Number.isFinite)||!b.max.every(Number.isFinite))continue;
  for(let k=0;k<8;k++)points.push(new Vector3(...b.min.map((v,j)=>k&(1<<j)?b.max[j]:v) as RaptorPoint));
 }
 const strike=new Vector3(...c.point);points.push(strike);
 const mn=new Vector3(Infinity,Infinity,Infinity),mx=new Vector3(-Infinity,-Infinity,-Infinity);
 for(const p of points){mn.min(p);mx.max(p);}
 const center=mn.add(mx).multiplyScalar(.5).lerp(strike,.085);
 const heading=c.yaw+c.side*(c.form==='beast'?1.08:.67)+(c.side*.14*Math.min(.55,t));
 const radial=new Vector3(Math.sin(heading),c.form==='beast'?.28:.20,Math.cos(heading)).normalize();
 const x=new Vector3(0,1,0).cross(radial).normalize(),y=radial.clone().cross(x);
 const fov=c.form==='beast'?47:44,dy=Math.tan(fov*Math.PI/360)*.82,dx=dy*aspect;
 let distance=4.0;
 for(const q of points){
  const rel=q.clone().sub(center),d=rel.dot(radial);
  distance=Math.max(distance,d+Math.abs(rel.dot(x))/dx,d+Math.abs(rel.dot(y))/dy);
 }
 const s=(v:number)=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u);};
 return {position:center.clone().addScaledVector(radial,distance).toArray(),target:center.toArray(),distance,fov,
  weight:.97*s(t/.135)*(1-s((t-.47)/.39))};
}
