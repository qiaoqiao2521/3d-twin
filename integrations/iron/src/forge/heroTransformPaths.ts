import {Euler,Quaternion,Vector3} from 'three';
import type {PartKinematicsSpec} from './forgeKinematics';

type V=[number,number,number];
type Route={key:string;window:[number,number];from:V;to:V;clear:V;turn:V;clearWindow?:[number,number,number,number]};
const position=new Vector3(),q0=new Quaternion(),q1=new Quaternion(),turn=new Quaternion(),euler=new Euler();
const opRoutes=new WeakMap<PartKinematicsSpec,Route>();
const silkRoutes=new WeakMap<PartKinematicsSpec,Route>();
const ease=(a:number,b:number,p:number)=>{const t=Math.min(1,Math.max(0,(p-a)/(b-a)));return t*t*t*(t*(t*6-15)+10);};
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const sideOf=(spec:PartKinematicsSpec)=>spec.limbBinding?.endsWith('_l')?-1:
  spec.limbBinding?.endsWith('_r')?1:spec.mechaPos[0]<-.12?-1:spec.mechaPos[0]>.12?1:0;

function route(key:string,window:[number,number],from:V,to:V,clear:V,turn:V=[0,0,0],clearWindow?:[number,number,number,number]):Route{
  return {key,window,from,to,clear,turn,clearWindow};
}
function endpoints(spec:PartKinematicsSpec,p:number,out:V,rot:V){
  if(p>0&&p<1)return false;
  const a=p<=0?spec.truckPos:spec.mechaPos,b=p<=0?spec.truckRot:spec.mechaRot;
  for(let i=0;i<3;i++){out[i]=a[i];rot[i]=b[i];}return true;
}
/** One authored carrier supplies translation, local shape and orientation together.
 * Parts on a carrier have the same phase/hinge; no ID noise, second FK or physics lag.
 * Endpoint geometry may reconfigure within the carrier, but mesh scale never changes.
 */
function sampleRoute(spec:PartKinematicsSpec,p:number,r:Route,out:V,rot:V){
  if(endpoints(spec,p,out,rot))return p<=0?0:1;
  const t=ease(r.window[0],r.window[1],p),w=r.clearWindow;
  const clear=w?ease(w[0],w[1],p)*(1-ease(w[2],w[3],p)):Math.sin(Math.PI*t)**2;
  position.set(mix(spec.truckPos[0]-r.from[0],spec.mechaPos[0]-r.to[0],t),
    mix(spec.truckPos[1]-r.from[1],spec.mechaPos[1]-r.to[1],t),
    mix(spec.truckPos[2]-r.from[2],spec.mechaPos[2]-r.to[2],t));
  turn.setFromEuler(euler.set(r.turn[0]*clear,r.turn[1]*clear,r.turn[2]*clear,'XYZ'));
  position.applyQuaternion(turn);
  for(let i=0;i<3;i++)out[i]=mix(r.from[i],r.to[i],t)+position.getComponent(i)+r.clear[i]*clear;
  q0.setFromEuler(euler.set(...spec.truckRot,'XYZ'));
  q1.setFromEuler(euler.set(...spec.mechaRot,'XYZ'));
  q0.slerp(q1,t).premultiply(turn);euler.setFromQuaternion(q0,'XYZ');
  rot[0]=euler.x;rot[1]=euler.y;rot[2]=euler.z;return t;
}

export const OPTIMUS_SWORD_HILT:V=[1.48,3.44,.44];
export const OPTIMUS_STOWED_HILT:V=[0,.32,-2.18];
const swordRestQ=new Quaternion().setFromEuler(new Euler(Math.PI*.73,-.06,-.28,'XYZ'));
const swordRestInverse=swordRestQ.clone().invert();
const swordStowQ=new Quaternion().setFromEuler(new Euler(Math.PI*.5,0,0,'XYZ'));
const swordRebindQ=swordStowQ.clone().multiply(swordRestInverse);
const swordHilt=new Vector3(...OPTIMUS_SWORD_HILT);
export const isOptimusSword=(spec:PartKinematicsSpec)=>spec.group==='commander_head_weapons'&&spec.limbBinding==='forearm_r';

/** Stow the complete existing sword below the chassis as one rigid object.
 * The previous truck blueprint scattered its fittings and assembly scaled Y to 24%.
 * Keep every ID/mesh/scale and the robot endpoint, and explicitly rebind the truck endpoint.
 */
export function bindOptimusSwordStow(spec:PartKinematicsSpec){
  if(!isOptimusSword(spec))return;
  position.set(...spec.mechaPos).sub(swordHilt).applyQuaternion(swordRebindQ);
  for(let i=0;i<3;i++)spec.truckPos[i]=position.getComponent(i)+OPTIMUS_STOWED_HILT[i];
  q0.setFromEuler(euler.set(...spec.mechaRot,'XYZ')).premultiply(swordRebindQ);
  euler.setFromQuaternion(q0,'XYZ');spec.truckRot=[euler.x,euler.y,euler.z];
}

function optimusRoute(spec:PartKinematicsSpec):Route{
  const cached=opRoutes.get(spec);if(cached)return cached;
  const s=sideOf(spec),n=spec.name;let r:Route;
  if(spec.limbBinding==='head')r=route('head',[.46,.91],[0,1.4,-.1],[0,5.7,.05],[0,.26,-.65],[-.18,0,0],[.46,.63,.87,.98]);
  else if(n==='WaistPlasmaEmitterCore')r=route('grille-emitter',[.20,.88],[0,.84,2.86],[-.82,3.48,.62],[-.85,.16,.45],[0,-.35,-.12]);
  else if(/FlameCabDoor|Mirror|FuelTank|CabSideStep/.test(n))r=route(`door-${s}`,[.02,.76],[s*.95,1.3,.2],[s*.9,4.7,-.65],[s*.74,.12,-.3],[0,s*.44,s*-.18]);
  else if(/FrontSteer/.test(n))r=route(`front-wheel-${s}`,[.06,.67],[s, .5,1.92],[s*.64,3.18,-.18],[s*.95,.08,.22],[0,s*.24,0],[.03,.20,.86,.985]);
  else if(spec.group==='smokestack_shoulders'||spec.limbBinding==='arm_l'||spec.limbBinding==='arm_r'||spec.limbBinding==='forearm_l'||spec.limbBinding==='forearm_r'){
    const fore=spec.limbBinding?.startsWith('forearm');
    r=route(`${fore?'forearm':'shoulder'}-${s}`,fore?[.10,.88]:[.04,.81],
      [s*.84,fore?.6:1.3,fore?-.25:.5],[s*1.2,fore?3.8:4.8,.12],
      [s*(fore?.88:.82),.12,fore?.18:-.30],[0,s*.18,s*(fore?-.12:.12)],fore?[.10,.30,.73,.95]:[.04,.24,.70,.94]);
  }else if(spec.limbBinding==='leg_l'||spec.limbBinding==='leg_r'||spec.limbBinding==='shin_l'||spec.limbBinding==='shin_r'){
    r=route(`chassis-leg-${s}`,[.06,.70],[s*.65,.56,-1.6],[s*.65,1.65,.04],[s*.14,.50,-.48],[-.22,0,0],[.06,.25,.50,.72]);
  }else if(spec.group==='windshield_matrix')r=route(`cab-${s}`,[.12,.78],[s*.46,1.65,.3],[s*.46,4.67,.08],[s*.32,.14,-.36],[.12,0,s*-.08]);
  else if(spec.group==='grille_abdomen')r=route('hood-pelvis',[.18,.72],[0,.94,1.9],[0,3.69,.2],[0,-.72,.82],[.3,0,0],[.15,.35,.70,.90]);
  else r=route(`back-frame-${s}`,[.09,.75],[s*.5,.78,-1],[s*.5,3.2,-.2],[s*.2,.1,-.36],[-.14,0,0]);
  opRoutes.set(spec,r);return r;
}

function swordPose(spec:PartKinematicsSpec,p:number,out:V,rot:V){
  if(endpoints(spec,p,out,rot))return p<=0?0:1;
  // Slide out sideways while flat, lift clear of the wheels, then dock to the wrist.
  // The 199 pieces use a single rigid transform: no independent extension or scaling.
  const slide=ease(.34,.64,p),lift=ease(.58,.84,p),dock=ease(.83,.985,p),rotate=ease(.64,.90,p);
  const hx=mix(mix(OPTIMUS_STOWED_HILT[0],2.72,slide),OPTIMUS_SWORD_HILT[0],dock);
  const hy=mix(mix(OPTIMUS_STOWED_HILT[1],3.65,lift),OPTIMUS_SWORD_HILT[1],dock);
  const hz=mix(mix(OPTIMUS_STOWED_HILT[2],.2,slide),OPTIMUS_SWORD_HILT[2],dock);
  q0.copy(swordStowQ).slerp(swordRestQ,rotate);turn.copy(q0).multiply(swordRestInverse);
  position.set(...spec.mechaPos).sub(swordHilt).applyQuaternion(turn);
  out[0]=position.x+hx;out[1]=position.y+hy;out[2]=position.z+hz;
  q1.setFromEuler(euler.set(...spec.mechaRot,'XYZ')).premultiply(turn);euler.setFromQuaternion(q1,'XYZ');
  rot[0]=euler.x;rot[1]=euler.y;rot[2]=euler.z;return rotate;
}

export function sampleOptimusTransform(spec:PartKinematicsSpec,p:number,out:V,rot:V){
  return isOptimusSword(spec)?swordPose(spec,p,out,rot):sampleRoute(spec,p,optimusRoute(spec),out,rot);
}
export function optimusTransformCarrier(spec:PartKinematicsSpec){return isOptimusSword(spec)?'sword':optimusRoute(spec).key;}

function spiderRoute(spec:PartKinematicsSpec):Route{
  const cached=silkRoutes.get(spec);if(cached)return cached;
  const s=sideOf(spec),n=spec.name;let r:Route;
  const leg=/^SpiderDorsalSpear_([LR])_(\d)_/.exec(n);
  if(leg){
    const side=leg[1]==='L'?-1:1,index=Number(leg[2]),order=[0,2,1,3][index];
    const z=[1.62,.56,-.58,-1.67][index],y=[5.3,4.75,4.08,3.4][index];
    r=route(`leg-${leg[1]}-${index}`,[.035+order*.075,.64+order*.075],
      [side*1.55,1.36,z],[side*1.30,y,-.55],[side*.36,.44,-.4],[-.22,side*.22,side*.16]);
  }else if(n.startsWith('SpiderAbdomen'))r=route('abdomen-chest',[.17,.78],[0,1.08,-1.2],[0,3.8,.02],[0,.24,-.42],[.32,0,0]);
  else if(n.startsWith('SpiderReverseJoint')||n.startsWith('SpiderVenomStiletto'))r=route(`standing-leg-${s}`,[.015,.60],[s*.42,1.25,-.08],[s*.42,1.75,.02],[s*.25,.20,.20],[-.15,0,s*.08]);
  else if(n.startsWith('SpiderQueenSlenderArm')||n.startsWith('SpiderChelicera'))r=route(`fang-arm-${s}`,[.24,.86],[s*.44,.71,1.65],[s*.62,4.25,.30],[s*.55,.18,.46],[.12,0,s*.18]);
  else if(n.startsWith('SpiderSpinneret')||n.startsWith('SpiderGrappleHook'))r=route('spinneret-wrist',[.36,.96],[0,1.04,-2.31],[1.18,3.88,.99],[1.5,.25,-.24],[0,-.26,-.18]);
  else r=route('prosoma-crown',[.43,.93],[0,1.13,.84],[0,5.26,.10],[0,.22,-.12],[-.20,0,0]);
  silkRoutes.set(spec,r);return r;
}
export function sampleSpiderTransform(spec:PartKinematicsSpec,p:number,out:V,rot:V){return sampleRoute(spec,p,spiderRoute(spec),out,rot);}
export function spiderTransformCarrier(spec:PartKinematicsSpec){return spiderRoute(spec).key;}

