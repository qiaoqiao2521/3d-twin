import type {FinisherCameraShot} from './nonHumanoidFinisherCamera';
type P=[number,number,number];
type Inputs={yaw:number;aspect:number;phase?:number;hitPhase?:number;side?:-1|1;reduced?:boolean;manual?:boolean};
const dot=(a:P,b:P)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const smooth=(x:number)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const valid=(v:Inputs)=>!v.manual&&v.aspect>0&&[v.yaw,v.aspect,v.phase??0,v.hitPhase??0].every(Number.isFinite);
function pose(v:Inputs){
  const p=v.phase??0,contact=v.hitPhase;
  // Only a confirmed narrow-frame hit starts the cinematic, with a continuous entry and exit.
  const weight=v.reduced||v.aspect>.8||contact===undefined?0:
    smooth((p-contact)/Math.max(.04,Math.min(.115,(1-contact)*.46)))*(1-smooth((p-.80)/.20));
  // See down the threatened doorway; look slightly down to show both planted feet and the actual selected brow.
  const yaw=v.yaw+.57+weight*((v.side??1)*.75-.57),dy=.27+.19*weight,h=Math.sqrt(1-dy*dy);
  const f:P=[Math.sin(yaw)*h,dy,Math.cos(yaw)*h],r:P=[Math.cos(yaw),0,-Math.sin(yaw)];
  const u:P=[-Math.sin(yaw)*dy,h,-Math.cos(yaw)*dy];
  const fov=43-4*weight,tan=Math.tan(fov*Math.PI/360);
  return {f,r,u,weight,fov,mx:tan*v.aspect*.82,my:tan*.77};
}
/** Use true mesh extrema, not a bounding box projected at an arbitrary orientation. */
export function triGateDirections(v:Inputs):P[]{
  if(!valid(v))return [];
  const {f,r,u,mx,my}=pose(v);
  const neg=(p:P)=>p.map(x=>-x) as P,edge=(p:P,x:number)=>f.map((v,i)=>v+p[i]*x) as P;
  return [f,neg(f),r,neg(r),u,neg(u),edge(r,1/mx),edge(r,-1/mx),edge(u,1/my),edge(u,-1/my)];
}
export function sampleTriGateCamera(v:Inputs&{points:readonly P[];impact?:P;impactRadius?:number}):FinisherCameraShot|null{
  if(!valid(v)||v.points.length!==10||!v.points.flat().every(Number.isFinite))return null;
  const {f,r,u,weight,fov,mx,my}=pose(v);
  // Protect the whole struck drone rather than a pin-point marker. Misses never acquire this viewport target.
  const hit:P[]=[];
  if(weight>.05&&v.impact?.every(Number.isFinite)){
    const radius=Number.isFinite(v.impactRadius)?Math.max(.9,Math.min(1.25,v.impactRadius!)):1.0;
    const end=smooth(((v.phase??0)-.89)/.11);
    const extent=1-end;
    const [ix,iy,iz]=v.impact;
    const center: P=[ix,iy,iz];
    const shotCenter:P=center.map((q,i)=>q*extent+(v.points[0][i]+v.points[1][i])*.5*end) as P;
    for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
      hit.push([shotCenter[0]+x*radius*1.1*extent,shotCenter[1]+y*radius*.58*extent,shotCenter[2]+z*radius*.83*extent]);
    }
  }
  const p=[...v.points,...hit],mid=(a:P)=>{const samples=p.map(q=>dot(q,a));return (Math.max(...samples)+Math.min(...samples))*.5;};
  const x=mid(r),y=mid(u),z=mid(f),target=r.map((v,i)=>v*x+u[i]*y+f[i]*z) as P;
  const d=Math.max(6.5,...p.map(q=>dot(q,f)-z+Math.max(Math.abs(dot(q,r)-x)/mx,Math.abs(dot(q,u)-y)/my)));
  return {target,position:target.map((x,i)=>x+f[i]*d) as P,weight,fov};
}
