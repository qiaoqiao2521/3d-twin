import type {FinisherCameraShot} from './nonHumanoidFinisherCamera';
import type {OpMove} from '../forge/optimusRoadActions';
type P=[number,number,number];
type Inputs={yaw:number;aspect:number;phase?:number;move?:OpMove|'idle';finisher?:boolean;side?:-1|1;reduced?:boolean;manual?:boolean};
const dot=(a:P,b:P)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const smooth=(x:number)=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
const valid=(v:Inputs)=>!v.manual&&v.aspect>0&&[v.yaw,v.aspect,v.phase??0].every(Number.isFinite);
function pose(v:Inputs){
  const p=v.phase??0;
  const weight=v.reduced||v.phase===undefined?0:smooth(p/.10)*(1-smooth((p-.86)/.14));
  const ultimate=v.finisher??(v.move===undefined||v.move==='clearance'||v.move==='relay');
  const lift=smooth((p-.23)/.22),strike=smooth((p-.55)/.12);
  // Three readable beats: chest reveal, low-angle two-handed blade, then a wide strike.
  // Remain on the same side of the action axis and return continuously to the idle camera.
  const shift=ultimate?.30-.20*lift+.46*strike:v.move==='packet'?.12:.19*Math.sin(Math.PI*p);
  const yaw=v.yaw+.55+weight*shift;
  const dy=.17+weight*(ultimate?-.085+.10*strike:.025),h=Math.sqrt(1-dy*dy);
  const f:P=[Math.sin(yaw)*h,dy,Math.cos(yaw)*h],r:P=[Math.cos(yaw),0,-Math.sin(yaw)];
  const u:P=[-Math.sin(yaw)*dy,h,-Math.cos(yaw)*dy];
  const fov=45+weight*(ultimate?-6+12*strike:-2),tan=Math.tan(fov*Math.PI/360);
  return {f,r,u,weight,fov,mx:tan*v.aspect*.82,my:tan*.76};
}
/** The same camera basis samples mesh extrema and frames the final image, including the raised sword. */
export function optimusRoadCameraDirections(v:Inputs):P[]{
  if(!valid(v))return [];
  const {f,r,u,mx,my}=pose(v);
  const neg=(p:P)=>p.map(x=>-x) as P,edge=(p:P,x:number)=>f.map((v,i)=>v+p[i]*x) as P;
  return [f,neg(f),r,neg(r),u,neg(u),edge(r,1/mx),edge(r,-1/mx),edge(u,1/my),edge(u,-1/my)];
}
export function sampleOptimusRoadCamera(v:Inputs&{points:readonly P[];impact?:P;impactRadius?:number}):FinisherCameraShot|null{
  if(!valid(v)||v.points.length!==10||!v.points.flat().every(Number.isFinite))return null;
  const {f,r,u,weight,fov,mx,my}=pose(v),hit:P[]=[];
  if(weight>.05&&v.impact?.every(Number.isFinite)){
    const radius=Number.isFinite(v.impactRadius)?Math.max(.9,Math.min(1.65,v.impactRadius!)):1;
    const end=smooth(((v.phase??0)-.86)/.14),extent=1-end;
    const center:P=v.impact.map((q,i)=>q*extent+(v.points[0][i]+v.points[1][i])*.5*end) as P;
    for(const x of [-1,1])for(const y of [-1,1])for(const z of [-1,1]){
      hit.push([center[0]+x*radius*1.1*extent,center[1]+y*radius*.8*extent,center[2]+z*radius*.9*extent]);
    }
  }
  const points=[...v.points,...hit],mid=(a:P)=>{const samples=points.map(q=>dot(q,a));return (Math.max(...samples)+Math.min(...samples))*.5;};
  const x=mid(r),y=mid(u),z=mid(f),target=r.map((v,i)=>v*x+u[i]*y+f[i]*z) as P;
  const d=Math.max(6.1,...points.map(q=>dot(q,f)-z+Math.max(Math.abs(dot(q,r)-x)/mx,Math.abs(dot(q,u)-y)/my)));
  return {target,position:target.map((x,i)=>x+f[i]*d) as P,weight,fov};
}

