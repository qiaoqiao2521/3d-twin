import {Vector3} from 'three';
import type {SkyForm,SkyHull,SkyPoint} from './skyDragonActions';

export interface SkyConfirmedContact {
 readonly time:number;
 readonly form:SkyForm;
 readonly center:SkyPoint;
 readonly closest:SkyPoint;
 readonly radius:number;
}
type Input={
 now:number;aspect:number;manual:boolean;reduced:boolean;enabled:boolean;
 eye:SkyPoint;baseline:SkyPoint;body:readonly SkyHull[];hit:SkyConfirmedContact|null;
};
const finite=(p:readonly number[])=>p.every(Number.isFinite);
const unit=(u:number)=>Math.max(0,Math.min(1,u));
const smooth=(u:number)=>{const p=unit(u);return p*p*(3-2*p);};

/**
 * A post-contact portrait frame. The narrow dragon shot leans along its
 * measured contact axis instead of shrinking a long sideways silhouette.
 * The camera fits the actual rig bounds, the witnessed tip and the real enemy
 * shell; no target selection, cinematic time scale, or combat effect.
 */
export function sampleSkyContactCamera(a:Input){
 if(!a.enabled||a.manual||a.reduced||!a.hit||!Number.isFinite(a.now+a.aspect)||
    a.aspect<.35||a.aspect>1.05||!finite(a.hit.center)||!finite(a.hit.closest)||
    !Number.isFinite(a.hit.radius)||a.hit.radius<=0)return null;
 const age=a.now-a.hit.time;
 if(!Number.isFinite(age)||age<0||age>=.94||!finite(a.eye)||!finite(a.baseline))return null;
 const back=new Vector3(...a.eye).sub(new Vector3(...a.baseline));
 if(back.lengthSq()<1e-5)return null;
 back.normalize();
 if(a.aspect<.74&&a.hit.form==='beast'){
  const head=a.body[0];
  if(head&&finite(head.min)&&finite(head.max)){
   const direction=new Vector3(a.hit.closest[0]-(head.min[0]+head.max[0])*.5,0,
     a.hit.closest[2]-(head.min[2]+head.max[2])*.5);
   if(direction.lengthSq()>.30){
    direction.normalize();
    if(direction.dot(back)<0)direction.negate();
    // Lift and gently turn along the real neck-to-contact axis. Manual and
    // reduced-motion returned above, before any camera motion is possible.
    direction.y=.57;direction.normalize();
    back.lerp(direction,.61).normalize();
   }
  }
 }
 const right=new Vector3(0,1,0).cross(back);
 if(right.lengthSq()<.002)return null;
 right.normalize();
 const up=back.clone().cross(right).normalize(),basis=[right,up,back], points:Vector3[]=[];
 const corner=(lo:readonly number[],hi:readonly number[])=>{
  for(const x of [lo[0],hi[0]])for(const y of [lo[1],hi[1]])for(const z of [lo[2],hi[2]])points.push(new Vector3(x,y,z));
 };
 for(const box of a.body)if(finite(box.min)&&finite(box.max)&&box.min.every((v,k)=>v<=box.max[k]))corner(box.min,box.max);
 if(!points.length)return null;
 // Patrol-wing flares extend outside the combat sphere. Keep additional
 // portrait margin for the actual visible target shell.
 const d=Math.min(2.25,Math.max(.27,a.hit.radius*1.48+.10));
 corner(a.hit.center.map(x=>x-d),a.hit.center.map(x=>x+d));
 points.push(new Vector3(...a.hit.closest));
 const size=basis.map(b=>{
  let lo=Infinity,hi=-Infinity;
  for(const p of points){const x=p.dot(b);lo=Math.min(x,lo);hi=Math.max(x,hi);}
  return (lo+hi)*.5;
 });
 const target=new Vector3();
 basis.forEach((v,i)=>target.addScaledVector(v,size[i]));
 const fov=45,vertical=Math.tan((fov*Math.PI/180)*.5)*.83,horizontal=vertical*a.aspect;
 let distance=2.75;
 for(const p of points){
  const q=p.clone().sub(target);
  distance=Math.max(distance,q.dot(back)+Math.abs(q.dot(right))/horizontal,q.dot(back)+Math.abs(q.dot(up))/vertical);
 }
 distance+=.24;
 if(!Number.isFinite(distance)||distance>34)return null;
 const camera=target.clone().addScaledVector(back,distance);
 // A quick settle toward the frame followed by a soft, non-locking return.
 const weight=(.34+.64*smooth(age/.14))*(1-smooth((age-.47)/.47));
 return {position:camera.toArray(),target:target.toArray(),fov,weight,distance};
}
