import type { FinisherCameraShot } from './nonHumanoidFinisherCamera';
import { canOctopusBattleArticulate, type OctopusContactPath, type SignatureActor } from './signatureTargeting';

type Vec3 = [number, number, number];
export type OctopusCameraSubjects =
  | { status: 'pending'; points: readonly Vec3[] }
  | { status: 'hit'; points: readonly Vec3[] }
  | { status: 'miss'; points: readonly [] };

interface OctopusCameraInput {
  actor: SignatureActor;
  mantle: Vec3;
  paths: readonly OctopusContactPath[];
  subjects: OctopusCameraSubjects;
  aspect: number;
  bounds?:readonly Vec3[];
  manual?: boolean;
  reducedMotion?: boolean;
  interrupted?: boolean;
  framing?: 'neutral' | 'finisher';
}

const dot = (a: Vec3, b: Vec3) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const smooth = (t: number) => { const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u); };

/**
 * Octopus T: a high side-lead looks along the four active arms, not from
 * behind the mantle. Fit current mesh pivots and eligible victims together
 * instead of chasing a frozen, nominal target transform.
 */
export function sampleOctopusContactCamera(u: number, input: OctopusCameraInput): FinisherCameraShot | null {
  const { actor, mantle, paths, subjects }=input;
  const neutral=input.framing==='neutral';
  if (input.manual||(!neutral&&(input.reducedMotion||subjects.status!=='hit'||!subjects.points.length||input.aspect>.78))||input.interrupted||!canOctopusBattleArticulate(actor)||
      paths.length<4||![u,input.aspect,actor.yaw,...mantle].every(Number.isFinite)||input.aspect<=0) return null;
  const sin=Math.sin(actor.yaw),cos=Math.cos(actor.yaw);
  const pointAt=(x:number,y:number,z:number):Vec3=>[mantle[0]+x*cos+z*sin,mantle[1]+y,mantle[2]-x*sin+z*cos];
  const extent:(readonly [number,number,number])[]=[pointAt(-1.7,0,0),pointAt(1.7,0,0),pointAt(0,1.25,-.4),pointAt(0,-.6,-1.2)];
  for(const p of input.bounds??[])if(p.every(Number.isFinite))extent.push(p);
  for(const path of paths) for(const point of path.points) if(point.every(Number.isFinite)) extent.push(point);
  for(const p of subjects.points) {
    if(!p.every(Number.isFinite)) continue;
    extent.push([p[0]-.6,p[1],p[2]],[p[0]+.6,p[1],p[2]],[p[0],p[1]+.55,p[2]]);
  }
  // Keep the full real arm spread in shot. A shallow neutral view is held
  // from R through the return, rather than homing on a synthetic target.
  const flank = neutral ? -.65 : actor.form==='robot' ? (actor.octopusLead??-1)*(1.24-.24*smooth((u-.62)/.20)) : -1.20 + .28*smooth((u-.62)/.24);
  // Direction from camera look-at to camera. Use an elevated, front-oblique
  // shot (yaw-relative), keeping the bed below and the distal curl visible.
  const heading=actor.yaw+flank;
  const lift=neutral ? .59 : .43+.13*smooth((u-.63)/.23), horizontal=Math.sqrt(1-lift*lift);
  const toward:Vec3=[Math.sin(heading)*horizontal,lift,Math.cos(heading)*horizontal];
  const right:Vec3=[Math.cos(heading),0,-Math.sin(heading)];
  const up:Vec3=[-Math.sin(heading)*lift,horizontal,-Math.cos(heading)*lift];
  const rel=extent.map(p=>p.map((v,i)=>v-mantle[i]) as Vec3);
  const range=(axis:Vec3)=>{const coords=rel.map(p=>dot(p,axis));return (Math.min(...coords)+Math.max(...coords))*.5;};
  const cx=range(right),cy=range(up),cz=range(toward);
  const target=mantle.map((v,i)=>v+cx*right[i]+cy*up[i]+cz*toward[i]) as Vec3;
  const fov=neutral ? 45 : 48-4*smooth((u-.26)/.42);
  const tan=Math.tan(fov*Math.PI/360);
  // Pad the projection of each actual pivot for surrounding mesh and HUD.
  const distance=Math.max(6.5,...rel.map(p=>dot(p,toward)-cz+
    Math.max(Math.abs(dot(p,right)-cx)/(tan*input.aspect*.77),Math.abs(dot(p,up)-cy)/(tan*.72))));
  const position=target.map((v,i)=>v+toward[i]*distance) as Vec3;
  return {position,target,fov,weight:neutral?0:smooth(u/.23)*(1-smooth((u-.79)/.21))};
}

/** Blend around the subject; a straight camera-position lerp can travel through the mantle. */
export function blendOctopusCameraPose(
  basePosition:Vec3, baseTarget:Vec3, baseFov:number, shot:FinisherCameraShot,
):Pick<FinisherCameraShot,'position'|'target'|'fov'> {
  const w=shot.weight;
  const target=baseTarget.map((v,i)=>v+(shot.target[i]-v)*w) as Vec3;
  const spherical=(p:Vec3, look:Vec3)=>{
    const d=p.map((v,i)=>v-look[i]) as Vec3;
    return {yaw:Math.atan2(d[0],d[2]),elev:Math.atan2(d[1],Math.hypot(d[0],d[2])),distance:Math.hypot(...d)};
  };
  const a=spherical(basePosition,baseTarget),b=spherical(shot.position,shot.target);
  const dy=b.yaw-a.yaw,yaw=a.yaw+Math.atan2(Math.sin(dy),Math.cos(dy))*w;
  const elev=a.elev+(b.elev-a.elev)*w, distance=a.distance+(b.distance-a.distance)*w;
  const planar=Math.cos(elev)*distance;
  const position:Vec3=[target[0]+Math.sin(yaw)*planar,target[1]+Math.sin(elev)*distance,target[2]+Math.cos(yaw)*planar];
  return {position,target,fov:baseFov+(shot.fov-baseFov)*w};
}
