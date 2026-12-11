import type {FinisherCameraShot} from './nonHumanoidFinisherCamera';
import type {SuperionForm,SuperionPoint as P,SuperionSide} from '../forge/superionVectorFlight';
type Input={yaw:number;aspect:number;form:SuperionForm;phase?:number;side?:SuperionSide;reduced?:boolean;manual?:boolean};
const dot=(a:P,b:P)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const ease=(n:number)=>{const x=Math.max(0,Math.min(1,n));return x*x*(3-2*x);};
function setup(o:Input){
 if(o.manual||o.aspect<=0||![o.aspect,o.yaw,o.phase??0].every(Number.isFinite))return null;
 const t=o.phase??0,weight=o.reduced?0:ease((t-.10)/.30)*(1-ease((t-.72)/.28));
 // Jet span reads best diagonally; mecha approach exposes the unbraced away-side wing.
 const neutral=o.form==='vehicle'?.51:.38,angle=o.yaw+neutral+weight*((o.side??-1)*(o.form==='vehicle'?1.08:.91)-neutral);
 const h=.26+.17*weight,b=Math.sqrt(1-h*h),sy=Math.sin(angle),cy=Math.cos(angle);
 const f:P=[sy*b,h,cy*b],r:P=[cy,0,-sy],u:P=[-sy*h,b,-cy*h];
 const fov=45-weight*6,tan=Math.tan(fov*Math.PI/360);
 return {f,r,u,fov,weight,mx:tan*o.aspect*.82,my:tan*.78};
}
export function superionCameraDirections(o:Input):P[]{
 const b=setup(o);if(!b)return[];
 const {f,r,u,mx,my}=b,neg=(p:P)=>p.map(v=>-v) as P,plane=(d:P,v:number)=>f.map((n,i)=>n+d[i]*v) as P;
 return [f,neg(f),r,neg(r),u,neg(u),plane(r,1/mx),plane(r,-1/mx),plane(u,1/my),plane(u,-1/my)];
}
export function sampleSuperionCamera(o:Input&{points:readonly P[];hit?:{point:P;radius:number}}):FinisherCameraShot|null{
 const b=setup(o);if(!b||o.points.length!==10||!o.points.flat().every(Number.isFinite))return null;
 const {f,r,u,weight,fov,mx,my}=b,p=[...o.points];
 if(o.hit&&weight>.05&&[...o.hit.point,o.hit.radius].every(Number.isFinite)){
  const v=ease(((o.phase??0)-.84)/.16),h=o.hit.radius*(1-v),q=o.hit.point.map((n,i)=>n*(1-v)+v*(o.points[0][i]+o.points[1][i])*.5) as P;
  for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1])p.push([q[0]+x*h*1.06,q[1]+y*h*.66,q[2]+z*h]);
 }
 const mid=(a:P)=>{const x=p.map(q=>dot(a,q));return .5*(Math.max(...x)+Math.min(...x));},x=mid(r),y=mid(u),z=mid(f);
 const target=r.map((v,i)=>v*x+u[i]*y+f[i]*z) as P;
 const dist=Math.max(6.1,...p.map(q=>dot(q,f)-z+Math.max(Math.abs(dot(q,r)-x)/mx,Math.abs(dot(q,u)-y)/my)));
 return {target,position:target.map((v,i)=>v+f[i]*dist) as P,weight,fov};
}
