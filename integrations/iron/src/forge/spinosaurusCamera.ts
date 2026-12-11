import {Vector3} from 'three';
import type {SpinoForm,SpinoPoint,SpinoSide} from './spinosaurusActions';
export interface SpinoCue {time:number;at:SpinoPoint;point:SpinoPoint;radius:number;form:SpinoForm;side:SpinoSide;yaw:number;}
const s=(q:number)=>{const t=Math.max(0,Math.min(1,q));return t*t*(3-2*t);};
export function spinoPortrait(c:SpinoCue,body:readonly {min:SpinoPoint;max:SpinoPoint}[],now:number,aspect:number,manual:boolean,reduced:boolean){
 const t=now-c.time;if(manual||reduced||!body.length||aspect<.24||aspect>.82||t<0||t>1.06)return null;
 const pts:Vector3[]=[new Vector3(...c.point)],contact=new Vector3(...c.at);
 for(const b of [...body,{min:c.at.map(q=>q-c.radius) as SpinoPoint,max:c.at.map(q=>q+c.radius) as SpinoPoint}]){
  if(!b.min.every(Number.isFinite)||!b.max.every(Number.isFinite))continue;
  for(let i=0;i<8;i++)pts.push(new Vector3(...b.min.map((x,j)=>i&(1<<j)?b.max[j]:x) as SpinoPoint));
 }
 const mn=new Vector3(Infinity,Infinity,Infinity),mx=new Vector3(-Infinity,-Infinity,-Infinity);
 for(const q of pts){mn.min(q);mx.max(q);}
 const center=mn.add(mx).multiplyScalar(.5).lerp(contact,.073);
 const yaw=c.yaw+c.side*(c.form==='beast'?.63:.88)+c.side*.26*s(t/.76);
 const out=new Vector3(Math.sin(yaw),c.form==='beast'?.39:.28,Math.cos(yaw)).normalize();
 const r=new Vector3(0,1,0).cross(out).normalize(),u=out.clone().cross(r);
 const fov=c.form==='beast'?45:42,vertical=Math.tan(fov*Math.PI/360)*.84,h=vertical*aspect;
 let dist=3.7;
 for(const q of pts){
  const d=q.clone().sub(center),along=d.dot(out);
  dist=Math.max(dist,along+Math.abs(d.dot(r))/h,along+Math.abs(d.dot(u))/vertical);
 }
 return {target:center.toArray(),eye:center.clone().addScaledVector(out,dist).toArray(),dist,fov,
  weight:.965*s(t/.17)*(1-s((t-.49)/.56))};
}
