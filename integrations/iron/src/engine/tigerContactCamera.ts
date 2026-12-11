import type { FinisherCameraShot } from './nonHumanoidFinisherCamera';
import { tigerEase,type TigerForm,type TigerPoint as V } from '../forge/tigerRoleBody';
type Args={form:TigerForm;yaw:number;aspect:number;side:-1|1;phase?:number;confirmed?:number;manual?:boolean;reduced?:boolean};
const dot=(a:V,b:V)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const add=(a:V,b:V,s:number)=>a.map((x,i)=>x+b[i]*s) as V;
function valid(a:Args){return !a.manual&&a.aspect>0&&[a.aspect,a.yaw,a.phase??0,a.confirmed??0].every(Number.isFinite);}
function view(a:Args){
  const p=a.phase??0,h=a.confirmed;
  const w=h===undefined||a.aspect>.79||a.reduced?0:tigerEase((p-h)/.291)*(1-tigerEase((p-.912)/.086));
  // A deliberate low inward framing to reveal the working front paw, never a preset on cast/miss.
  const yaw=a.yaw+(a.form==='vehicle'?.57:.51)+w*a.side*(a.form==='vehicle'?.24:.18),e=.18+w*(a.form==='vehicle'?-.03:.16);
  const z=Math.sqrt(1-e*e),x=Math.sin(yaw),s=Math.cos(yaw),F:V=[z*x,e,z*s],R:V=[s,0,-x],U:V=[-e*x,z,-e*s];
  const fov=43-3*w,cone=Math.tan(fov*Math.PI/360);
  return {F,R,U,w,fov,wide:cone*a.aspect*.88,high:cone*.77};
}
export function tigerCameraAxes(a:Args):V[]{
  if(!valid(a))return [];
  const {F,R,U,wide,high}=view(a),neg=(p:V)=>p.map(x=>-x) as V;
  return [F,neg(F),R,neg(R),U,neg(U),add(F,R,1/wide),add(F,R,-1/wide),add(F,U,1/high),add(F,U,-1/high)];
}
export function tigerCamera(a:Args&{points:readonly V[];impact?:V;radius?:number}):FinisherCameraShot|null{
  if(!valid(a)||a.points.length!==10||!a.points.flat().every(Number.isFinite))return null;
  const {F,R,U,w,fov,wide,high}=view(a),points=[...a.points];
  if(a.aspect<=.79){
    // Quiet lead-side space belongs to regular portrait framing, not to a
    // cinematic trigger. Use only drawn actor geometry here, never enemy data.
    const edge=a.points[a.side<0?3:2];
    points.push(add(edge,R,a.side*(.83-.26*w)));
  }
  if(w>0&&a.impact?.every(Number.isFinite)){
    const origin=a.points[0].map((x,k)=>(x+a.points[1][k])/2) as V,rad=Math.min(1.52,Math.max(.57,a.radius??.84))*w;
    const p=add(origin,a.impact.map((x,k)=>x-origin[k]) as V,w);
    for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1])points.push([p[0]+i*rad,p[1]+j*.62*rad,p[2]+k*.91*rad]);
  }
  const median=(axis:V)=>{const p=points.map(x=>dot(x,axis));return (Math.max(...p)+Math.min(...p))*.5;};
  const x=median(R),y=median(U),z=median(F),target=add(add(R.map(a=>a*x) as V,U,y),F,z);
  const d=Math.max(6,...points.map(p=>dot(p,F)-z+Math.max(Math.abs(dot(p,R)-x)/wide,Math.abs(dot(p,U)-y)/high)));
  return {target,position:add(target,F,d),fov,weight:w};
}
