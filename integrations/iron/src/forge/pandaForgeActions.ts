import type { PandaSide, PandaMove } from './pandaRules';
export { type PandaSide,type PandaMove,pandaSupports } from './pandaRules';
import type { FullForgePartBlueprint as Part } from './forgeAssembly514';
import { pandaArmMount, pandaBambooAngles,pandaBambooRest, pandaEase,pandaStaffIndex,type PandaForm,type PandaPoint } from './pandaRoleBody';
import {Euler,Quaternion,Vector3} from 'three';
export const PANDA_NAMES:Record<PandaMove,string>={curl:'团身换足',release:'伏腹卸势',yield:'揽杆错步',seat:'借势接竹',return:'翻竹回拨',touch:'竹梢贴点',guide:'架竹分道',tuck:'扣杆低抱',exchange:'两梢轮换',brake:'逆步停势'};
export const PANDA_KEYS:Readonly<Record<string,PandaMove>>={KeyJ:'curl',KeyG:'release',KeyV:'yield',KeyR:'seat',KeyT:'return',KeyF:'touch',KeyX:'guide',KeyU:'tuck',KeyO:'exchange',KeyB:'brake'};
export const PANDA_DEMO:PandaMove[]=['curl','seat','tuck'];
export const PANDA_LENGTH:Record<PandaMove,number>={curl:.96,release:.72,yield:.92,seat:1.08,return:1.46,touch:1.00,guide:1.14,tuck:.68,exchange:2.06,brake:.77};
export const PANDA_BEATS:Partial<Record<PandaMove,readonly number[]>>={seat:[.69],return:[.60],touch:[.54],guide:[.51],exchange:[.39,.70]};
const cl=(u:number,lo=0,hi=1)=>Math.min(hi,Math.max(lo,u));
const ease=(t:number,a:number,b:number)=>pandaEase((t-a)/(b-a));
const pulse=(t:number,a:number,b:number,c:number,d:number)=>ease(t,a,b)*(1-ease(t,c,d));
const axes=new Quaternion(), euler=new Euler(), vec=new Vector3();
const ground=.024;
export const PANDA_GROUND=ground;
export type PandaPose={kit:'b_panda';form:PandaForm;side:PandaSide;move:PandaMove|'walk';rod:PandaPoint;angles:PandaPoint;
  paws:PandaPoint[];lift:number[];bias:number[];torso:number;nod:number;wrist:number[];foldMix?:number;probe?:'seat'|'strike';tip?:PandaSide};
export type PandaGrip={form:PandaForm;side:PandaSide;until:number;supportX:number;supportZ:number;supportYaw:number};
export function pandaLoadedSeat(grip:PandaGrip|undefined,form:PandaForm,side:PandaSide,now:number,x:number,z:number,yaw:number){
  return !!grip&&grip.form===form&&grip.side===side&&now<=grip.until&&Math.hypot(x-grip.supportX,z-grip.supportZ)<.35
    &&Math.abs(Math.atan2(Math.sin(yaw-grip.supportYaw),Math.cos(yaw-grip.supportYaw)))<.19;
}
export function pandaBlock(move:PandaMove,grounded:boolean,transforming:boolean,combat:boolean,ready:boolean,speed:number,energy:number){
  if(!grounded||transforming)return '合好关节，双足或腹下承点先落地';
  if(move==='return'&&(!combat||!ready))return '先按 R 实际接杆；杆仍在手上再换手';
  if(move==='exchange'&&(!combat||energy<100))return '须满额才可双梢轮换';
  if(move==='brake'&&Math.abs(speed)<.16)return '无来速，不凭空滑步';
  if(Math.abs(speed)>.94&&move!=='brake'&&move!=='release'&&move!=='yield')return '先收住步势再换竹杆';
  return null;
}
export function advancePanda(clock:number,dt:number,move:PandaMove,beat:number){
  const t=PANDA_LENGTH[move],mark=PANDA_BEATS[move]?.[beat],next=clock+Math.max(0,dt);
  return mark!==undefined&&next>=t*mark?{clock:t*mark,u:mark,beat:true,done:false}:{clock:next,u:cl(next/t),beat:false,done:next>=t};
}
const blank=()=>[0,0,0,0];
export function pandaRest(form:PandaForm,side:PandaSide):PandaPose{
  const [rx,rz]=pandaBambooAngles(form);
  return {kit:'b_panda',form,side,move:'walk',rod:[...pandaBambooRest(form)],angles:[rx,0,rz],
    paws:[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],lift:blank(),bias:blank(),wrist:blank(),torso:0,nod:0};
}
export function pandaFoldPose(progress:number,side:PandaSide,last?:PandaPose){
  const form=progress<.5?'vehicle':'robot',w=form==='vehicle'?1-ease(progress,.005,.22):ease(progress,.84,.999);
  return w>0?{...(last?.form===form?last:pandaRest(form,side)),foldMix:w,probe:undefined,tip:undefined}:undefined;
}
export const pandaTurn=(yaw:number,input:number,dt:number,form:PandaForm)=>yaw-cl(input,-1,1)*dt*(form==='vehicle'?.95:.86);
export function pandaTravel(yaw:number,x:number,z:number){
  return {x:Math.cos(yaw)*x+Math.sin(yaw)*z,z:Math.cos(yaw)*z-Math.sin(yaw)*x};
}
function rodLocal(p:PandaPose,y:number,x=0,z=0){
  axes.setFromEuler(euler.set(...p.angles));vec.set(x,y,z).applyQuaternion(axes);
  return [p.rod[0]+vec.x,p.rod[1]+vec.y,p.rod[2]+vec.z] as PandaPoint;
}
function grip(p:PandaPose,hand:number,dist:number,w:number){
  if(w<=0)return;
  const a=pandaArmMount(p.form,hand),to=rodLocal(p,dist);
  // Grip collides with a real asymmetrical false-thumb pad rather than a named target.
  p.paws[hand]=[(to[0]-a[0]-(hand%2?-.12:.12))*w,(to[1]-a[1]) *w,(to[2]-a[2]-.12)*w];
  p.lift[hand]=w*.04;p.wrist[hand]=w;
}
export function samplePanda(move:PandaMove,t:number,form:PandaForm,side:PandaSide,entry=0,grasp=0,high=false){
  const p=pandaRest(form,side),beast=form==='vehicle',first=side<0?0:1,other=1-first;
  p.move=move;
  let x=0,z=0,yaw=0,roll=0,pitch=0,activeGrip=0;
  const E=(a:number,b:number)=>ease(t,a,b),H=(a:number,b:number,c:number,d:number)=>pulse(t,a,b,c,d);
  const base=pandaBambooRest(form);
  const steer=(mass:number,ladder:number,phase:number,lead:number,axisSign=phase)=>{
    const angle=-lead,axisZ=beast?1.01:1.24;
    const point:[number,number,number]=[lead*(beast?.36:.30)*phase,(beast?.10:.30)*mass+(high?.23:0)*phase,(beast?.19:.54)*mass+axisZ*phase];
    for(let k=0;k<3;k++)p.rod[k]=base[k]+point[k];
    if(beast){
      p.angles[0]=-.08+(1.55+.12*ladder)*axisSign;
      p.angles[1]=angle*.39*phase;
      p.angles[2]=1.38*(1-phase)-angle*.15*phase;
    }else{
      p.angles[0]=.60+((axisSign<0?2.13:1.41)+.16*ladder)*axisSign;
      p.angles[1]=-angle*.30*phase;
      p.angles[2]=-1.04*(1-phase)-angle*.21*phase;
    }
  };
  if(move==='seat'){
    // Beast bears on its other forepaw and rear pair; mecha actively shares between both palms.
    activeGrip=E(.04,.50);
    steer(activeGrip,0,0,side);
    p.torso=-.19*activeGrip;p.nod=.27*activeGrip;
    p.rod[0]+=side*.15*activeGrip;
    grip(p,first,(beast?1:-1)*side*-.45,activeGrip);
    if(!beast)grip(p,other,side*.37,activeGrip);
  }else if(move==='return'||move==='touch'||move==='guide'||move==='exchange'){
    const one=move==='exchange'?H(.07,.37,.43,.61):H(.03,move==='return'?.55:.50,.65,.96);
    const two=move==='exchange'?H(.46,.69,.75,.995):0;
    const mix=Math.max(one,two),bank=move==='exchange'?side*(one-two)/Math.max(mix,1e-9):side;
    const coupling=move==='return'?(1-E(.68,.97))*grasp:0;
    const carry=cl(mix*.91+coupling);
    const power=move==='touch'?.84:move==='guide'?.76:1;
    steer(carry,move==='guide'?-1:0,mix*power,bank,move==='exchange'?one-two:mix*power);
    p.rod[1]+=move==='touch'?-.10*mix:move==='guide'?-.23*mix:0;
    p.nod=.12*mix;p.torso=-.13*mix;
    // Rotate the selected physical shaft end around the lead palm; in robot form the secondary palm releases.
    if(move==='exchange'){
      grip(p,first,-.82,one);
      grip(p,other,+.82,two);
    }else{
      grip(p,first,-.82,carry);
      if(!beast)grip(p,other,.25,carry*(1-.68*mix));
    }
    z=(beast?.62:.54)*E(.16,.51);x=side*(move==='guide'?.52:beast?.08:.16)*E(.12,.51);
    if(move==='exchange')yaw=side*.34*E(.54,.74);
    roll=side*(one-two)*.036;pitch=.035*mix;
    const keep=(i:number,aa:number,bb:number,h:number)=>{
      if(p.wrist[i]>.06)return;
      const a=pandaArmMount(form,i),off=pandaTravel(-yaw,a[0]-x,a[2]-z),w=1-E(aa,bb);
      p.paws[i]=[(off.x-a[0])*w,p.paws[i][1],(off.z-a[2])*w];
      p.lift[i]=Math.sin(Math.PI*cl((t-aa)/(bb-aa)))**2*h;
    };
    keep(2,.72,.82,.125);keep(3,.85,.95,.15);
    if(beast&&move!=='exchange')keep(other,.81,.98,.1);
  }else if(move==='curl'||move==='yield'){
    const a=H(.06,.25,.75,.99);
    if(move==='curl'){z=(beast?.67:.55)*E(.12,.89);roll=side*.055*a;p.nod=.30*a;}
    else{x=-side*(beast?.71:.61)*E(.11,.90);z=-.23*E(.12,.90);roll=-side*.06*a;}
    for(let j=beast?0:2;j<4;j++){
      const f=(j===first||j===2+other)?.12:.39,w=cl((t-f)/.46);
      p.lift[j]=Math.sin(w*Math.PI)**2*(beast?.13:.16);
      p.paws[j][2]=a*(j%2?.083:-.086);
    }
    p.torso=-.39*a;
  }else{
    const a=H(.01,.25,.62,.99);p.torso=-.42*a;p.nod=.14*a;
    if(move==='tuck'){
      const rx=p.angles[0];p.angles[0]=rx+.42*a;p.angles[2]*=1-.39*a;
      p.rod[2]-=.16*a;p.rod[1]-=.19*a;
      grip(p,first,-.39*side,a); if(!beast)grip(p,other,.25*side,a);
    }else{
      const lim=move==='brake'?.49:.73,k=cl(t/lim);
      z=entry*lim*PANDA_LENGTH[move]*(k-.5*k*k);pitch=.10*a*Math.sign(entry||1);
    }
  }
  // Every command may receive a retained real grip (including C's R → U cut).
  if(grasp>0){
    const previous=pandaHoldPose(form,side,grasp,high),w=1-E(.01,.25);
    for(let k=0;k<3;k++){p.rod[k]+=(previous.rod[k]-p.rod[k])*w;p.angles[k]+=(previous.angles[k]-p.angles[k])*w;}
    p.torso+=(previous.torso-p.torso)*w;p.nod+=(previous.nod-p.nod)*w;
    for(let j=0;j<2;j++){for(let k=0;k<3;k++)p.paws[j][k]+=(previous.paws[j][k]-p.paws[j][k])*w;p.lift[j]+=(previous.lift[j]-p.lift[j])*w;p.wrist[j]+=(previous.wrist[j]-p.wrist[j])*w;}
  }
  // The 'seat' endpoint intentionally persists until the user leaves it or hands off.
  return {pose:p,x,z,yaw,pitch,roll};
}
export function pandaHoldPose(form:PandaForm,side:PandaSide,amount:number,high=false){
  return samplePanda('seat',.04+.46*cl(amount),form,side,0,0,high).pose;
}
export type PandaStride={speed:number;delta:number;phase:number};
export const pandaNewStride=():PandaStride=>({speed:0,delta:0,phase:0});
export function stepPandaStride(s:PandaStride,action:number,dt:number,form:PandaForm):PandaStride{
  const step=cl(dt,0,.065),a=cl(action,-1,1),goal=a*(a<0?.94:form==='vehicle'?1.34:1.59);
  const speed=goal+(s.speed-goal)*Math.exp(-(a===0?5.4:3.2)*step),delta=.5*(s.speed+speed)*step;
  return {speed,delta,phase:(s.phase+Math.abs(delta)*(form==='vehicle'?1.61:1.29))%1};
}
export function pandaWalk(s:PandaStride,form:PandaForm,side:PandaSide){
  const p=pandaRest(form,side),m=cl(Math.abs(s.speed)/1.3),beast=form==='vehicle';
  for(let j=beast?0:2;j<4;j++){
    const n=(s.phase+(beast?[.03,.49,.73,.21][j]:j*.5))%1,w=cl((n-.06)/.47);
    p.paws[j][2]=(pandaEase(w)*.28-cl((n-.53)/.47)*.28-.04)*Math.sign(s.speed)*m;
    p.lift[j]=Math.sin(Math.PI*w)**2*m*(beast?.146:.20);
  }
  return p;
}
export function pandaPad(p:Part,f:PandaForm,only=false){
  const n=p.name,i=Number(n.slice(n.lastIndexOf('_')+1));
  if(n.startsWith('PandaMonkStanceLeg_'))return !only||i>=532?2+i%2:-1;
  if(f==='vehicle'&&n.startsWith('PandaTaiChiPalmArm_'))return !only||i>=432?i%2:-1;
  return -1;
}
export function pandaPawHardware(p:Part){
  const i=Number(p.name.slice(p.name.lastIndexOf('_')+1));
  return p.name.startsWith('PandaTaiChiPalmArm_')&&i>=446?i%2:-1;
}
export function pandaGroundFix(floor:number,pads:readonly number[],p:PandaPose,dt:number){
  if(!Number.isFinite(floor))return {dy:0,next:p.bias,loaded:[false,false,false,false]};
  const dy=Math.max(-1.95*dt,ground-floor);
  const next=p.bias.map((x,j)=>!Number.isFinite(pads[j])||p.lift[j]>.03||p.wrist[j]>.08?x*(1-pandaEase(dt*27)):
    cl(x+cl(ground-pads[j]-dy,-.09,.11)*cl(dt*14),j<2?-.32:-.38,.26));
  const loaded=pads.map((y,j)=>Number.isFinite(y)&&p.lift[j]<.039&&p.wrist[j]<.08&&y+dy<.077);
  return {dy,next,loaded};
}
export function animatePandaPart(p:Part,pose:PandaPose,progress:number,position:PandaPoint,rotation:PandaPoint){
  const n=p.name,i=Number(n.slice(n.lastIndexOf('_')+1)),w=pose.foldMix??1,id=pandaStaffIndex(p),base=pandaBambooRest(pose.form);
  if(id>=0){
    const [pr,pz]=pandaBambooAngles(pose.form);
    const phi=(id%20)/20*Math.PI*2,r=id%20>15?.115:id%20>7?.086:.034,u=(Math.floor(id/20)-6)/6*1.45;
    let posBase:PandaPoint;
    axes.setFromEuler(euler.set(pr,0,pz));vec.set(Math.cos(phi)*r,u,Math.sin(phi)*r).applyQuaternion(axes);
    posBase=[base[0]+vec.x,base[1]+vec.y,base[2]+vec.z];
    const target=rodLocal(pose,u,Math.cos(phi)*r,Math.sin(phi)*r);
    for(let a=0;a<3;a++){position[a]+=(target[a]-posBase[a])*w;rotation[a]+=(pose.angles[a]-(a===0?pr:a===2?pz:0))*w;}
  }else if(n.startsWith('PandaTaiChiPalmArm_')||n.startsWith('PandaMonkStanceLeg_')){
    const front=n.startsWith('PandaTaiChiPalmArm_'),j=(front?0:2)+i%2,t=pandaEase((i/2)/(front?216:266));
    position[0]+=w*pose.paws[j][0]*t;position[1]+=w*(pose.paws[j][1]+pose.lift[j]+pose.bias[j])*t;
    position[2]+=w*pose.paws[j][2]*t;
    rotation[2]+=w*pose.wrist[j]*(j%2?-.22:.22)*t;
  }else if(n.startsWith('PandaYinYangOrb_')){
    const j=pose.form==='vehicle'?0:1;
    position[0]+=w*pose.paws[j][0];position[1]+=w*(pose.paws[j][1]+pose.lift[j]+pose.bias[j]);position[2]+=w*pose.paws[j][2];
    rotation[2]+=w*pose.wrist[j]*.22;
  }else{
    const head=n.startsWith('PandaMasterHelm_')||n.startsWith('PandaConicalDouliHat_')&&progress>.6;
    position[1]+=w*pose.torso*(head?.27:.24);
    if(head)rotation[0]+=w*pose.nod*.25;
  }
}
