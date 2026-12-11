import type {FinisherCameraShot} from './nonHumanoidFinisherCamera';
type P=[number,number,number];
type Profile={yaw:number;aspect:number;phase?:number;side?:-1|1;reduced?:boolean;manual?:boolean};
const ease=(x:number)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const dot=(a:P,b:P)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function profile(v:Profile){
  const w=v.reduced||v.phase===undefined?0:ease(v.phase/.32)*(1-ease((v.phase-.74)/.26));
  const unsigned=.80+.55*w, side=v.side??-1, az=v.yaw+unsigned*side;
  const dy=.37-.175*w,h=Math.sqrt(1-dy*dy),fov=46-5*w,tan=Math.tan(fov*Math.PI/360);
  return {w,fov,f:[Math.sin(az)*h,dy,Math.cos(az)*h] as P,
    u:[-Math.sin(az)*dy,h,-Math.cos(az)*dy] as P,r:[Math.cos(az),0,-Math.sin(az)] as P,
    mx:tan*v.aspect*.80,my:tan*.72};
}
/** Side profile of the overhead tail, fit to current physical hull; four exact frustum inequality supports. */
export function scorpionSupportDirections(v:Profile):P[]{
  if(v.manual||v.aspect<=0||![v.yaw,v.aspect,v.phase??0].every(Number.isFinite))return [];
  const {w,f,u,r,mx,my}=profile(v);
  if(w<=.014)return [];
  const neg=(p:P)=>p.map(x=>-x) as P,edge=(p:P,n:number)=>f.map((x,k)=>x+p[k]*n) as P;
  return [f,neg(f),u,neg(u),r,neg(r),edge(r,1/mx),edge(r,-1/mx),edge(u,1/my),edge(u,-1/my)];
}
export function sampleScorpionGroundCamera(v:Profile&{center:P;bounds:readonly P[];support?:readonly P[];impact?:P}):FinisherCameraShot|null{
  if(v.manual||v.aspect<=0||v.bounds.length<6||![v.yaw,v.aspect,v.phase??0,...v.center,...v.bounds.flat()].every(Number.isFinite))return null;
  const {w,fov,f,u,r,mx,my}=profile(v);
  const hit:P[]=v.impact&&w>.05&&v.impact.every(Number.isFinite)
    ? [[v.impact[0],v.impact[1]-.48,v.impact[2]],[v.impact[0],v.impact[1]+.48,v.impact[2]]]:[];
  const wide=[...v.bounds,v.center,...hit];
  const tight=v.support?.length===10&&v.support.flat().every(Number.isFinite)?[...v.support,v.center,...hit]:wide;
  const mid=(dir:P,s:readonly P[])=>{const a=s.map(p=>dot(p,dir));return (Math.min(...a)+Math.max(...a))*.5;};
  const blend=(dir:P)=>mid(dir,wide)*(1-w)+w*mid(dir,tight);
  const x=blend(r),y=blend(u),z=blend(f), target=r.map((a,k)=>a*x+u[k]*y+f[k]*z) as P;
  const fit=(p:readonly P[])=>Math.max(6.4,...p.map(q=>dot(q,f)-z+Math.max(Math.abs(dot(q,r)-x)/mx,Math.abs(dot(q,u)-y)/my)));
  const nearest=fit(tight),distance=Math.max(nearest,fit(wide)*(1-w)+w*nearest);
  return {target,position:target.map((a,k)=>a+f[k]*distance) as P,fov,weight:w};
}
