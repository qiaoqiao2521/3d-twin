import {Euler,Quaternion} from 'three';
import type {FullForgePartBlueprint as Part} from './forgeAssembly514';
type V=[number,number,number];
const e=new Euler(),a=new Quaternion(),b=new Quaternion();
const soft=(x:number)=>{const q=Math.max(0,Math.min(1,x));return q*q*(3-2*q);};
export const crocEase=(p:number,lo=0,hi=1)=>soft((p-lo)/(hi-lo));
const band=(p:number,lo:number,peak0:number,peak1:number,hi:number)=>crocEase(p,lo,peak0)*(1-crocEase(p,peak1,hi));
/** The six physical carriers move together. Keep actual contact geometry at the registered endpoints. */
export function foldCroc(p:Part,progress:number,out:V,rotate:V){
  const t=soft(progress);
  for(let k=0;k<3;k++)out[k]=p.truckPos[k]+(p.mechaPos[k]-p.truckPos[k])*t;
  a.setFromEuler(e.set(...p.truckRot)).slerp(b.setFromEuler(e.set(...p.mechaRot)),t);
  e.setFromQuaternion(a);rotate[0]=e.x;rotate[1]=e.y;rotate[2]=e.z;
  const n=p.name,id=Number(n.slice(n.lastIndexOf('_')+1)),mid=band(t,.06,.28,.74,.96);
  if(n.startsWith('CrocUpperJaw_')||n.startsWith('CrocSnapJaw_')){
    const base=1-crocEase(id%140,16,80);
    out[2]-=.22*mid*base;out[1]+=.22*mid*base;
  }else if(n.startsWith('CrocRudderTail_')){
    const overlap=1-crocEase(id,5,80);out[2]+=.24*mid*overlap;out[1]+=.10*mid*overlap;
  }else if(n.startsWith('CrocDreadHelm_')){
    out[1]-=.16*mid;
  }else if(n.startsWith('CrocBellyScale_')){
    if(id<36){
      const hem=1-crocEase(id,10,36);out[0]*=1-.52*mid*hem;out[2]+=.11*mid*hem;
    }
    // Individual narrow belly lamellae telescope under their existing neighboring rails.
    // These corrections follow real adjacent families and do not change their endpoint dims.
    const seat=band(progress,.29,.41,.73,.85);
    if(id===17)out[0]+=.092*seat;
    if(id===25)out[0]+=.038*seat;
    if(id>=360&&id<=414&&(id-360)%18===0){out[0]-=.083*seat;out[2]-=.093*seat;}
    if(id>=369&&id<=405&&(id-369)%18===0){out[0]+=.091*seat;out[2]-=.104*seat;}
    if(id===398||id===406){out[0]+=.091*seat;out[2]-=.047*seat;}
    if(id===391)out[0]+=.079*seat;
  }
  return t;
}

export const CROCODILE_FOLD_FLOOR=.024;
export function crocFoldClearance(floor:number,dt:number){
  return Number.isFinite(floor)?Math.max(-2.8*Math.min(.045,Math.max(0,dt)),CROCODILE_FOLD_FLOOR-floor):0;
}
