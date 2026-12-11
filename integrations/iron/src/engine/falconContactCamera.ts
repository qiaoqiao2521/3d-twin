import type {FinisherCameraShot} from './nonHumanoidFinisherCamera';
type Point=[number,number,number];
const dot=(a:Point,b:Point)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const ease=(x:number)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
interface FalconContactCameraInput{
  point:Point; yaw:number; aspect:number; form:'vehicle'|'robot'; phase?:number;
  anchors:readonly Point[]; hits?:readonly Point[]; reduced?:boolean; manual?:boolean;
}
/** Use the current actual physical outline even on the hand-back. No camera when manually orbiting. */
export function sampleFalconContactCamera(o:FalconContactCameraInput):FinisherCameraShot|null{
  if(o.manual||o.aspect<=0||o.anchors.length<6||
    ![...o.point,o.yaw,o.aspect,...o.anchors.flat(),o.phase??0].every(Number.isFinite))return null;
  const weight=o.phase===undefined||o.reduced?0:ease(o.phase/.19)*(1-ease((o.phase-.78)/.22));
  const h=.91+.035*weight,elev=Math.sqrt(1-h*h),theta=o.yaw+.58+.25*weight;
  const back:Point=[Math.sin(theta)*h,elev,Math.cos(theta)*h];
  const up:Point=[-Math.sin(theta)*elev,h,-Math.cos(theta)*elev],right:Point=[Math.cos(theta),0,-Math.sin(theta)];
  const [x,y,z]=o.point, points:Point[]=[...o.anchors,[x,y+.55,z+(o.form==='vehicle'?2.9:.6)],
    [x,y+(o.form==='robot'?2.0:1.3),z],[x,y-(o.form==='robot'?2.8:1.2),z-2.8]];
  for(const v of o.anchors)points.push([v[0]-.34,v[1]-.32,v[2]],[v[0]+.34,v[1]+.32,v[2]]);
  if(weight>.02)for(const v of o.hits??[])for(const dy of [-.70,.70])points.push([v[0],v[1]+dy,v[2]]);
  const mid=(axis:Point)=>{const ds=points.map(p=>dot(p,axis));return (Math.min(...ds)+Math.max(...ds))*.5;};
  const a=mid(right),b=mid(up),c=mid(back),fov=48-3*weight,tan=Math.tan(fov*Math.PI/360);
  const focus=right.map((v,i)=>v*a+up[i]*b+back[i]*c) as Point;
  const d=Math.max(7.7,...points.map(p=>dot(p,back)-c+Math.max(Math.abs(dot(p,right)-a)/(tan*o.aspect*.75),
    Math.abs(dot(p,up)-b)/(tan*.68))));
  return {target:focus,position:focus.map((v,i)=>v+d*back[i]) as Point,fov,weight};
}
