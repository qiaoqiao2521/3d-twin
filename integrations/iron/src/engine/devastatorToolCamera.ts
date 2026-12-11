import type{DevPoint as P,DevSide,DevForm} from '../forge/devastatorHydraulics';
import type{FinisherCameraShot} from './nonHumanoidFinisherCamera';
type Input={yaw:number;aspect:number;form:DevForm;link?:number;phase?:number;side?:DevSide;manual?:boolean;reduced?:boolean};
const ease=(x:number)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
const dot=(a:P,b:P)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function layout(a:Input){
 if(a.manual||!Number.isFinite(a.aspect+a.yaw+(a.phase??0))||a.aspect<.15)return null;
 const p=a.phase??0,w=a.reduced?0:ease((p-.13)/.33)*(1-ease((p-.74)/.26));
 const idle=a.form==='robot'?.63:.50,az=a.yaw+idle+w*((a.side??1)*.88-idle),el=.21+w*(a.link?.10:.17);
 const hs=Math.cos(el),vy=Math.sin(el),s=Math.sin(az),c=Math.cos(az);
 const f:P=[hs*s,vy,hs*c],r:P=[c,0,-s],u:P=[-vy*s,hs,-vy*c],fov=44-5*w;
 const tan=Math.tan(fov*Math.PI/360);
 return{f,r,u,fov,w,mx:tan*a.aspect*.83,my:tan*.77};
}
export function devastatorToolDirections(a:Input):P[]{
 const o=layout(a);if(!o)return[];
 const{f,r,u,mx,my}=o,neg=(p:P)=>p.map(x=>-x) as P,edge=(p:P,n:number)=>f.map((x,i)=>x+p[i]*n) as P;
 return[f,neg(f),r,neg(r),u,neg(u),edge(r,1/mx),edge(r,-1/mx),edge(u,1/my),edge(u,-1/my)];
}
export function sampleDevastatorToolCamera(a:Input&{points:readonly P[];hit?:{center:P;radius:number}}):FinisherCameraShot|null{
 const o=layout(a);if(!o||a.points.length!==10||!a.points.flat().every(Number.isFinite))return null;
 const {f,r,u,mx,my,w,fov}=o,p=[...a.points];
 if(w>.05&&a.hit&&a.hit.center.every(Number.isFinite)&&Number.isFinite(a.hit.radius)){
  const h=1-ease(((a.phase??0)-.86)/.14),rad=a.hit.radius*h,c=a.hit.center;
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])p.push([c[0]+x*rad*1.10,c[1]+y*rad*.59,c[2]+z*rad]);
 }
 const mid=(n:P)=>{const v=p.map(q=>dot(q,n));return .5*(Math.max(...v)+Math.min(...v));};
 const x=mid(r),y=mid(u),z=mid(f),target=r.map((a,i)=>a*x+u[i]*y+f[i]*z) as P;
 const distance=Math.max(6.2,...p.map(q=>dot(q,f)-z+Math.max(Math.abs(dot(q,r)-x)/mx,Math.abs(dot(q,u)-y)/my)));
 return{target,position:target.map((q,i)=>q+f[i]*distance) as P,weight:w,fov};
}
