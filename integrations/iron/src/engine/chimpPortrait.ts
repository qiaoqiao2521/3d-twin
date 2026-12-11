import type {FinisherCameraShot} from './nonHumanoidFinisherCamera';
import {chimpEase,type ChimpForm,type ChimpPoint as Vec} from '../forge/chimpForgeActions';
type Args={form:ChimpForm;yaw:number;aspect:number;side:-1|1;phase?:number;confirmed?:number;manual?:boolean;reduced?:boolean};
const proj=(a:Vec,b:Vec)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function orientation(a:Args){
  const p=a.phase??0,m=a.confirmed;
  const w=m===undefined||a.aspect>.80||a.reduced?0:chimpEase((p-m)/.18)*(1-chimpEase((p-.83)/.166));
  const yaw=a.yaw+.61+w*(a.side*.31-.10);
  const h=.23+w*(a.form==='vehicle'?.32:.10),flat=Math.sqrt(1-h*h);
  const f:Vec=[Math.sin(yaw)*flat,h,Math.cos(yaw)*flat],r:Vec=[Math.cos(yaw),0,-Math.sin(yaw)];
  const u:Vec=[-Math.sin(yaw)*h,flat,-Math.cos(yaw)*h],fov=44-3*w,tan=Math.tan(fov*Math.PI/360);
  return {f,r,u,w,fov,x:tan*a.aspect*.83,y:tan*.77};
}
const eligible=(a:Args)=>!a.manual&&a.aspect>0&&[a.aspect,a.yaw,a.phase??0,a.confirmed??0].every(Number.isFinite);
const add=(a:Vec,b:Vec,k:number)=>a.map((v,j)=>v+k*b[j]) as Vec;
export function chimpPortraitAxes(a:Args):Vec[]{
  if(!eligible(a))return [];
  const {f,r,u,x,y}=orientation(a),neg=(a:Vec)=>a.map(x=>-x) as Vec;
  return [f,neg(f),r,neg(r),u,neg(u),add(f,r,1/x),add(f,r,-1/x),add(f,u,1/y),add(f,u,-1/y)];
}
export function chimpPortrait(a:Args&{points:readonly Vec[];impact?:Vec;radius?:number}):FinisherCameraShot|null{
  if(!eligible(a)||a.points.length!==10||!a.points.flat().every(Number.isFinite))return null;
  const {f,r,u,w,fov,x,y}=orientation(a);
  const points=[...a.points];
  if(w>0&&a.impact?.every(Number.isFinite)){
    const rad=Number.isFinite(a.radius)?Math.max(.8,Math.min(1.32,a.radius!)):.95;
    const c=a.impact.map((v,j)=>w*v+(1-w)*(.5*(a.points[0][j]+a.points[1][j]))) as Vec;
    for(const i of [-1,1])for(const j of [-1,1])for(const k of [-1,1])points.push([c[0]+i*rad*w*1.14,c[1]+j*rad*w*.60,c[2]+k*rad*w*.86]);
  }
  const middle=(d:Vec)=>{const a=points.map(v=>proj(v,d));return .5*(Math.min(...a)+Math.max(...a));};
  const sx=middle(r),sy=middle(u),sz=middle(f),target=f.map((v,j)=>v*sz+r[j]*sx+u[j]*sy) as Vec;
  const dist=Math.max(5.8,...points.map(p=>proj(p,f)-sz+Math.max(Math.abs(proj(p,r)-sx)/x,Math.abs(proj(p,u)-sy)/y)));
  return {target,position:add(target,f,dist),fov,weight:w};
}
