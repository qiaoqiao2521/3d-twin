import type{SilkPoint as P,SilkSide,SilkForm} from '../forge/spiderSilkStance';
import type{FinisherCameraShot} from './nonHumanoidFinisherCamera';
type Input={yaw:number;aspect:number;form:SilkForm;phase?:number;side?:SilkSide;manual?:boolean;reduced?:boolean};
const ease=(x:number)=>{const t=Math.max(0,Math.min(1,x));return t*t*(3-2*t);};
const dot=(a:P,b:P)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function layout(a:Input){
 if(a.manual||!Number.isFinite(a.aspect+a.yaw+(a.phase??0))||a.aspect<.15)return null;
 const p=a.phase??0,w=a.reduced?0:ease((p-.025)/.15)*(1-ease((p-.84)/.16));
 // Establish the eight limbs at a low three-quarter, rise just enough to read
 // the woven enclosure, then follow the two interleaved thrusts and release.
 // Framing is solved from the actual posed extrema for every phase and aspect.
 const open=ease((p-.03)/.23)*(1-ease((p-.33)/.18));
 const cage=ease((p-.25)/.16)*(1-ease((p-.63)/.18));
 const cut=ease((p-.63)/.12)*(1-ease((p-.82)/.18));
 const idle=a.form==='robot'?.46:.39,side=a.side??-1;
 const az=a.yaw+idle+w*(side*(.18*open+.34*cage+.24*cut));
 const el=(a.form==='robot'?.20:.30)+w*(-.065*open+.17*cage+.05*cut);
 const hs=Math.cos(el),vy=Math.sin(el),s=Math.sin(az),c=Math.cos(az);
 const f:P=[hs*s,vy,hs*c],r:P=[c,0,-s],u:P=[-vy*s,hs,-vy*c],fov=45+w*(3*open-4*cage+2*cut);
 const tan=Math.tan(fov*Math.PI/360);
 return{f,r,u,fov,w,mx:tan*a.aspect*.84,my:tan*.79};
}
export function spiderSilkCameraDirections(a:Input):P[]{
 const o=layout(a);if(!o)return[];
 const{f,r,u,mx,my}=o,neg=(p:P)=>p.map(x=>-x) as P,edge=(p:P,n:number)=>f.map((x,i)=>x+p[i]*n) as P;
 return[f,neg(f),r,neg(r),u,neg(u),edge(r,1/mx),edge(r,-1/mx),edge(u,1/my),edge(u,-1/my)];
}
export function sampleSpiderSilkCamera(a:Input&{points:readonly P[];hit?:{center:P;radius:number}}):FinisherCameraShot|null{
 const o=layout(a);if(!o||a.points.length!==10||!a.points.flat().every(Number.isFinite))return null;
 const {f,r,u,mx,my,w,fov}=o,p=[...a.points];
 if(a.hit&&a.hit.center.every(Number.isFinite)&&Number.isFinite(a.hit.radius)){
  const h=1-ease(((a.phase??0)-.84)/.16),k=a.hit.radius*h,c=a.hit.center;
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])p.push([c[0]+x*k*1.06,c[1]+y*k*.64,c[2]+z*k]);
 }
 const mid=(n:P)=>{const v=p.map(q=>dot(q,n));return .5*(Math.max(...v)+Math.min(...v));};
 const x=mid(r),y=mid(u),z=mid(f),target=r.map((a,i)=>a*x+u[i]*y+f[i]*z) as P;
 const d=Math.max(5.2,...p.map(q=>dot(q,f)-z+Math.max(Math.abs(dot(q,r)-x)/mx,Math.abs(dot(q,u)-y)/my)));
 return{target,position:target.map((q,i)=>q+f[i]*d) as P,weight:w,fov};
}

