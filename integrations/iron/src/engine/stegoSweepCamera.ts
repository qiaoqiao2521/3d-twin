import { blendOctopusCameraPose } from './octopusContactCamera';
import type { FinisherCameraShot } from './nonHumanoidFinisherCamera';
import { canStegoBattleArticulate,type SignatureActor,type StegoTailSpan } from './signatureTargeting';

type Vec3=[number,number,number];
const dot=(a:Vec3,b:Vec3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const smooth=(x:number)=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
interface StegoCameraInput {
  actor: SignatureActor; spans:readonly StegoTailSpan[]; aspect:number; phase?:number;
  hits?:readonly Vec3[]; reducedMotion?:boolean; manual?:boolean;
  hitOnly?:boolean;hitPhase?:number; body?:readonly Vec3[];
}
export function sampleStegoSweepCamera(input:StegoCameraInput):FinisherCameraShot|null {
  const {actor,spans,aspect}=input;
  const robot=actor.form==='robot';
  if(input.manual||(!robot&&!canStegoBattleArticulate(actor))||robot&&(actor.flight||actor.swim||actor.transforming||!input.body?.length)||
    !robot&&spans.length!==4||aspect<=0||
    ![actor.x,actor.y,actor.z,actor.yaw,aspect,input.phase??0,...spans.flatMap(({a,b})=>[...a,...b])].every(Number.isFinite))return null;
  const sy=Math.sin(actor.yaw),cy=Math.cos(actor.yaw);
  const w=(x:number,y:number,z:number):Vec3=>[actor.x+x*cy+z*sy,y,actor.z-x*sy+z*cy];
  const frame:Vec3[]=input.body?.length?[...input.body]:[
    w(0,1.5,2.85),w(-1.35,0,1.55),w(1.35,0,1.55),w(-1.35,0,-1.55),w(1.35,0,-1.55),
    w(-1.7,2.5,-.6),w(1.7,2.5,-.6),w(0,4.15,-.25),w(0,1.65,-1.25),
  ];
  for(const {a,b} of spans)for(const v of [a,b])frame.push([v[0]-.32,v[1]-.32,v[2]],[v[0]+.32,v[1]+.32,v[2]]);
  const shot=(points:readonly Vec3[],heading:number,elevation:number,fov:number,weight:number):FinisherCameraShot=>{
    const h=Math.sqrt(1-elevation*elevation),theta=actor.yaw+heading;
    const back:Vec3=[Math.sin(theta)*h,elevation,Math.cos(theta)*h];
    const right:Vec3=[Math.cos(theta),0,-Math.sin(theta)];
    const up:Vec3=[-Math.sin(theta)*elevation,h,-Math.cos(theta)*elevation];
    const center=(axis:Vec3)=>{const x=points.map(p=>dot(p,axis));return (Math.max(...x)+Math.min(...x))*.5;};
    const a=center(right),b=center(up),c=center(back),tan=Math.tan(fov*Math.PI/360);
    const target=right.map((v,i)=>v*a+up[i]*b+back[i]*c) as Vec3;
    const d=Math.max(6.2,...points.map(p=>dot(p,back)-c+
      Math.max(Math.abs(dot(p,right)-a)/(tan*aspect*.71),Math.abs(dot(p,up)-b)/(tan*.70))));
    return {target,position:target.map((v,i)=>v+d*back[i]) as Vec3,fov,weight};
  };
  // Back three-quarter, but still far enough off-center that the spine and tail don't align.
  const base=shot(frame,robot?.72:-1.88,.35,46,0);
  if(input.phase===undefined||input.reducedMotion||input.hitOnly&&(input.hitPhase===undefined||aspect>.78))return base;
  const u=input.phase,weight=smooth((u-(input.hitPhase??0))/(input.hitOnly?.15:.22))*(1-smooth((u-.81)/.19));
  if(weight===0)return base;
  const contact=[...frame];
  for(const p of input.hits??[])if(p.every(Number.isFinite))contact.push(p,[p[0],p[1]-.45,p[2]]);
  const fit=shot(contact,robot?.64-.76*weight:-2.08-.20*smooth((u-.26)/.43),robot?.29+.11*weight:.45+.12*smooth((u-.29)/.44),44,weight);
  return {...blendOctopusCameraPose(base.position,base.target,base.fov,fit),weight};
}
