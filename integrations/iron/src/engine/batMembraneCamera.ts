import type {FinisherCameraShot} from './nonHumanoidFinisherCamera';
import type {BatPoint as P} from '../forge/batForgeActions';
type Args={yaw:number;aspect:number;phase?:number;side?:-1|1;manual?:boolean;reduced?:boolean};
const ease=(n:number)=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n);};
const dot=(a:P,b:P)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
function lens(v:Args){
  const w=v.reduced||v.phase===undefined?0:ease(v.phase/.31)*(1-ease((v.phase-.75)/.25));
  const sign=v.side??-1,az=v.yaw-.36+w*(sign*.97+.36),pitch=.28+.14*w,fov=45-5.5*w;
  const base=Math.sqrt(1-pitch*pitch),f:P=[Math.sin(az)*base,pitch,Math.cos(az)*base],
    u:P=[-Math.sin(az)*pitch,base,-Math.cos(az)*pitch],r:P=[Math.cos(az),0,-Math.sin(az)];
  const tan=Math.tan(fov*Math.PI/360);
  return {w,fov,f,u,r,mx:tan*v.aspect*.81,my:tan*.69};
}
export function batMembraneSupport(v:Args):P[]{
  if(v.manual||v.aspect<=0||![v.yaw,v.aspect,v.phase??0].every(Number.isFinite))return [];
  const b=lens(v);if(b.w<=.014)return [];
  const neg=(a:P)=>a.map(x=>-x) as P,edge=(a:P,k:number)=>b.f.map((x,i)=>x+a[i]*k) as P;
  return [b.f,neg(b.f),b.u,neg(b.u),b.r,neg(b.r),edge(b.r,1/b.mx),edge(b.r,-1/b.mx),edge(b.u,1/b.my),edge(b.u,-1/b.my)];
}
export function sampleBatMembraneCamera(v:Args&{center:P;bounds:readonly P[];support?:readonly P[];impact?:P}):FinisherCameraShot|null{
  if(v.manual||v.aspect<=0||v.bounds.length<6||![v.yaw,v.aspect,v.phase??0,...v.center,...v.bounds.flat()].every(Number.isFinite))return null;
  const {w,fov,f,u,r,mx,my}=lens(v),hits:P[]=[];
  if(w>.06&&v.impact?.every(Number.isFinite)){
    const [x,y,z]=v.impact;hits.push([x,y-.53,z],[x,y+.53,z]);
  }
  const wide=[...v.bounds,v.center,...hits],tight=v.support?.length===10&&v.support.flat().every(Number.isFinite)?[...v.support,v.center,...hits]:wide;
  const mid=(axis:P,pts:readonly P[])=>{const a=pts.map(p=>dot(p,axis));return .5*(Math.min(...a)+Math.max(...a));};
  const interp=(axis:P)=>mid(axis,wide)*(1-w)+mid(axis,tight)*w;
  const x=interp(r),y=interp(u),z=interp(f);
  const target=r.map((k,i)=>k*x+u[i]*y+f[i]*z) as P;
  const fit=(pts:readonly P[])=>Math.max(6.5,...pts.map(p=>dot(f,p)-z+Math.max(
    Math.abs(dot(r,p)-x)/mx,Math.abs(dot(u,p)-y)/my)));
  const near=fit(tight),far=fit(wide),d=Math.max(near,near*w+far*(1-w));
  return {target,position:target.map((q,i)=>q+f[i]*d) as P,fov,weight:w};
}
