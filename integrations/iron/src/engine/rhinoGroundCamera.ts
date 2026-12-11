import type {FinisherCameraShot} from './nonHumanoidFinisherCamera';
type Point=[number,number,number];
const ease=(t:number)=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x);};
const dot=(a:Point,b:Point)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
/** Ground-side Dolly. Points come from this instance of the rig, not a projected target lane. */
export function sampleRhinoGroundCamera(input:{center:Point;points:readonly Point[];impacts?:readonly Point[];
  yaw:number;aspect:number;phase?:number;reduced?:boolean;manual?:boolean}):FinisherCameraShot|null{
  const {center,points,yaw,aspect,phase}=input;
  if(input.manual||!Number.isFinite(aspect)||aspect<=0||points.length<5||
    ![...center,yaw,...points.flat(),phase??0].every(Number.isFinite))return null;
  const weight=phase===undefined||input.reduced?0:ease(phase/.26)*(1-ease((phase-.75)/.23));
  const angle=yaw+1.11+.45*weight,lift=.27-.095*weight,h=Math.sqrt(1-lift*lift);
  const radial:Point=[Math.sin(angle)*h,lift,Math.cos(angle)*h];
  const vertical:Point=[-Math.sin(angle)*lift,h,-Math.cos(angle)*lift],right:Point=[Math.cos(angle),0,-Math.sin(angle)];
  const fit:Point[]=[...points,center];
  if(weight>.08)for(const p of input.impacts??[])for(const y of [-.42,.42])fit.push([p[0],p[1]+y,p[2]]);
  const range=(axis:Point)=>{const values=fit.map(p=>dot(p,axis));return [Math.min(...values),Math.max(...values)] as const;};
  const mid=(r:readonly[number,number])=>(r[0]+r[1])*.5;
  const [x,y,z]=[mid(range(right)),mid(range(vertical))+.14,mid(range(radial))];
  const target=right.map((a,i)=>a*x+vertical[i]*y+radial[i]*z) as Point;
  const fov=46-4*weight,tan=Math.tan(fov*Math.PI/360);
  const distance=Math.max(6.9,...fit.map(p=>dot(p,radial)-z+
    Math.max(Math.abs(dot(p,right)-x)/(.80*tan*aspect),Math.abs(dot(p,vertical)-y)/(.68*tan))));
  return {target,position:target.map((v,i)=>v+radial[i]*distance) as Point,fov,weight};
}
