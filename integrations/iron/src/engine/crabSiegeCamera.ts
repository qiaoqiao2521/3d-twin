import { blendOctopusCameraPose } from './octopusContactCamera';
import type { FinisherCameraShot } from './nonHumanoidFinisherCamera';
import { canCrabBattleArticulate,type CrabSiegePincer,type SignatureActor } from './signatureTargeting';

type Vec3=[number,number,number];
const dot=(a:Vec3,b:Vec3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const smooth=(x:number)=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
export interface CrabSiegeCameraInput {
  actor: SignatureActor;
  pincers: readonly CrabSiegePincer[];
  bounds?: readonly Vec3[];
  aspect: number;
  phase?: number;
  reducedMotion?: boolean;
  manual?: boolean;
  hits?: readonly Vec3[];
  hitPhase?: number;
}
/** Frontal, elevated enough to separate both jaws and the planted feet. */
export function sampleCrabSiegeCamera(input:CrabSiegeCameraInput):FinisherCameraShot|null {
  const {actor,pincers,aspect}=input;
  if(input.manual||!canCrabBattleArticulate(actor)||pincers.length!==2||
    ![actor.x,actor.y,actor.z,actor.yaw,aspect,input.phase??0].every(Number.isFinite)||aspect<=0)return null;
  const sy=Math.sin(actor.yaw),cy=Math.cos(actor.yaw);
  const world=(x:number,y:number,z:number):Vec3=>[actor.x+x*cy+z*sy,y,actor.z-x*sy+z*cy];
  const bounds:Vec3[]=input.bounds?.length?[...input.bounds]:actor.form==='vehicle'?[world(-3.25,.04,-1.62),world(3.25,.04,-1.62),world(0,1.95,-.43)]:[
    world(-2.55,5.55,-1.2),world(2.55,5.55,-1.2),world(0,6.4,-.9),
    world(-2.4,.02,-1.65),world(2.4,.02,-1.65),world(-2.4,.02,1.65),world(2.4,.02,1.65),
  ];
  for(const p of pincers)for(const tip of [p.lower,p.upper]) {
    bounds.push([tip[0]-.30,tip[1]-.25,tip[2]],[tip[0]+.30,tip[1]+.25,tip[2]]);
  }
  const sample=(points:readonly Vec3[],side:number,elevation:number,fov:number,weight:number):FinisherCameraShot=>{
    const h=Math.sqrt(1-elevation*elevation),hYaw=actor.yaw+side;
    const outward:Vec3=[Math.sin(hYaw)*h,elevation,Math.cos(hYaw)*h];
    const right:Vec3=[Math.cos(hYaw),0,-Math.sin(hYaw)];
    const up:Vec3=[-Math.sin(hYaw)*elevation,h,-Math.cos(hYaw)*elevation];
    const center=(axis:Vec3)=>{const xs=points.map(p=>dot(p,axis));return (Math.max(...xs)+Math.min(...xs))*.5;};
    const a=center(right),b=center(up),c=center(outward),tan=Math.tan(fov*Math.PI/360);
    const target=right.map((v,i)=>a*v+b*up[i]+c*outward[i]) as Vec3;
    const d=Math.max(6,...points.map(p=>dot(p,outward)-c+
      Math.max(Math.abs(dot(p,right)-a)/(tan*aspect*.82),Math.abs(dot(p,up)-b)/(tan*.72))));
    return {target,position:target.map((v,i)=>v+d*outward[i]) as Vec3,fov,weight};
  };
  const neutral=sample(bounds,.39,.36,45,0);
  if(input.phase===undefined||input.reducedMotion||!input.hits?.length||aspect>.78)return neutral;
  const u=input.phase,weight=smooth((u-(input.hitPhase??0))/(input.hitPhase===undefined?.25:.095))*(1-smooth((u-.81)/.19));
  if(weight===0)return neutral;
  const withHits=[...bounds];
  for(const p of input.hits??[]) if(p.every(Number.isFinite)) {
    withHits.push(p,[p[0],p[1]-.54,p[2]+.35]);
  }
  const crab=actor.form==='vehicle';
  const dedicated=sample(withHits,(crab?1.00:-.83)+.22*smooth((u-.57)/.37),(crab?.57:.34)+.14*smooth((u-.55)/.43),43,weight);
  return {...blendOctopusCameraPose(neutral.position,neutral.target,neutral.fov,dedicated),weight};
}
