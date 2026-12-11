import {octopusArmRoot} from './octopusBody';
import type {FullForgePartBlueprint} from './forgeAssembly514';

export type OctopusForm='vehicle'|'robot';
export type OctopusForgeMove='buoy'|'purge'|'jet'|'scrape'|'pressure'|'slip'|'sonar'|'gyre';
export type OctopusForgePose={kit:'m_octopus';move:OctopusForgeMove|'cruise'|'bed';form:OctopusForm;
  swell:number;siphon:number;front:number;rear:number;sidePulse:number;stroke:number;bed?:[number,number,number];aim?:[number,number]};
export const OCTOPUS_FORGE_TIME:Record<OctopusForgeMove,number>={buoy:1.76,purge:1.39,jet:1.54,scrape:1.65,pressure:1.72,slip:1.10,sonar:1.88,gyre:2.85};
export const OCTOPUS_FORGE_NAME:Record<OctopusForgeMove,string>={buoy:'展腕浮升',purge:'换水急退',jet:'虹吸突进',scrape:'吸盘掀甲',pressure:'定向破盾水锤',slip:'侧喷避流',sonar:'双鳍噤炮声纳',gyre:'双虹吸转流'};
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const ease=(v:number)=>{const x=clamp(v);return x*x*(3-2*x);};
const rise=(u:number,a:number,b:number)=>ease((u-a)/(b-a));
const band=(u:number,a:number,b:number,c:number,d:number)=>rise(u,a,b)*(1-rise(u,c,d));
const smoothCook=(q:number)=>q*q*(2.0-q);
const damp=(p:number,n:number,k:number,dt:number)=>n+(p-n)*Math.exp(-k*dt);
export function octopusMoveGate(water:boolean,transforming:boolean,cruise:boolean,move?:OctopusForgeMove,form?:OctopusForm){
  return !water?'章鱼动作需要深海环境':transforming?'等变形完成':cruise?'先退出章鱼巡游':
    move==='pressure'&&form!=='robot'?'先切换为海皇形态，才可以使用定向导管':null;
}

export function octopusCombatShortcut(engine:string,character:string,combat:boolean,key:string){
  if(engine!=='cybertron_forge_514'||character!=='m_octopus'||!combat)return null;
  return key==='KeyU'?'slip':key==='KeyO'?'gyre':null;
}

export function advanceOctopusForgeMove(clock:number,dt:number,move:OctopusForgeMove,resolved:boolean){
  const duration=OCTOPUS_FORGE_TIME[move], next=clock+clamp(dt,0,.12);
  const beat=move==='scrape'?.56:move==='pressure'?.61:move==='sonar'?.56:null;
  if(!resolved&&beat!==null&&next>=beat*duration){
    return {clock:beat*duration,u:beat,contact:true};
  }
  return {clock:next,u:next/duration,contact:false};
}

export function sampleOctopusForgeMove(move:OctopusForgeMove,u:number,form:OctopusForm,reduced=false,side:-1|1=1){
  const trim=reduced?.52:1;
  const pose:OctopusForgePose={kit:'m_octopus',move,form,swell:0,siphon:0,front:0,rear:0,sidePulse:0,stroke:0};
  if(move==='buoy'){
    // Fill scalar drives mantle volume and the radially open crown of arms.
    const fill=band(u,.04,.37,.64,.98);
    pose.swell=fill;pose.front=.78*fill;pose.rear=.67*fill;pose.stroke=.22*trim*fill;
    return {articulation:pose,lift:(form==='robot'?1.32:1.52)*band(u,.15,.51,.62,.99),travel:0,
      pitch:trim*.07*band(u,.12,.38,.64,.95)};
  }
  if(move==='purge'){
    // Radial intake first, then vent and retreat, with no foot, crater or shock wave.
    const intake=band(u,.02,.25,.34,.54),vent=band(u,.24,.43,.62,.92);
    pose.swell=.66*intake-.64*vent;pose.siphon=-vent;pose.front=1.18*vent;pose.rear=-.74*vent;
    return {articulation:pose,lift:-.35*vent,travel:-2.25*rise(u,.31,.76),pitch:trim*-.18*vent};
  }
  if(move==='scrape'){
    // Two outer cup chains scissor obliquely after offset loading, not a sword.
    const prepare=band(u,.06,.20,.31,.47),rake=band(u,.31,.54,.60,.74);
    pose.front=.46*prepare-.94*rake;
    pose.sidePulse=.34*prepare+.52*band(u,.38,.55,.64,.89);
    pose.rear=.48*band(u,.16,.35,.65,.97);
    pose.stroke=.34*rake;
    return {articulation:pose,lift:0,travel:1.18*rise(u,.29,.52),pitch:-.05*trim*rake};
  }
  if(move==='pressure'){
    // Left basal tube loads while the two other arm rows fan out of the discharge.
    const fill=band(u,.05,.33,.53,.63),hammer=band(u,.48,.59,.66,.80);
    pose.swell=.60*fill-.72*hammer;pose.siphon=hammer;pose.front=.58*fill+.73*hammer;
    pose.sidePulse=-.72*hammer;pose.rear=.22*fill-.64*hammer;pose.stroke=hammer;
    return {articulation:pose,lift:0,travel:0,pitch:-.11*trim*hammer};
  }
  if(move==='slip'){
    // The pressured-side rear arms collapse first, then the body drifts across the water.
    const tuck=band(u,.05,.24,.58,.85),pulse=band(u,.16,.29,.49,.69);
    pose.front=-.43*tuck;pose.rear=-.56*tuck;pose.siphon=.78*pulse;pose.swell=-.30*pulse;
    pose.sidePulse=side*.84*tuck;pose.stroke=.33*pulse;
    return {articulation:pose,lift:.18*tuck,travel:0,pitch:0,
      bank:-side*.25*trim*tuck,lateral:side*2.35*rise(u,.09,.52)};
  }
  if(move==='sonar'){
    // Sweep both broad sonar fins upward; two tentacle rows stay below the source.
    const emit=band(u,.09,.43,.62,.86);
    pose.swell=.38*emit;pose.front=-.32*emit;pose.rear=.35*emit;
    pose.sidePulse=.70*emit;pose.stroke=emit;
    return {articulation:pose,lift:0,travel:0,pitch:-.04*trim*emit};
  }
  if(move==='gyre'){
    const open=band(u,.09,.26,.75,.98);
    pose.swell=.84*open;pose.siphon=.87*open;pose.front=-.62*open;pose.rear=open;
    pose.sidePulse=.44*Math.sin(u*2*Math.PI)*open;pose.stroke=.53*open;
    return {articulation:pose,lift:.18*open,travel:0,pitch:.04*trim*open};
  }
  const tuck=band(u,.06,.31,.65,.96),eject=band(u,.29,.40,.58,.76);
  pose.siphon=eject;pose.swell=-.68*eject;pose.front=-.92*tuck;pose.rear=-1.13*tuck;pose.stroke=eject;
  return {articulation:pose,lift:(form==='robot'?.42:.27)*band(u,.29,.49,.64,.95),
    travel:4.65*rise(u,.30,.77),pitch:trim*.20*tuck};
}

/** Bias away from the first oncoming path; simulation still decides collision, no parry/i-frames. */
export function chooseOctopusSlipSide(actorX:number,actorZ:number,
    bolts:readonly {x:number;z:number;vx:number;vz:number;active:boolean}[]):-1|1{
  let threat:number|undefined,nearest=Infinity;
  for(const b of bolts){
    if(!b.active||b.vz>=-.5||b.z<actorZ)continue;
    const t=(actorZ-b.z)/b.vz;
    if(t>nearest||t>1.2)continue;
    const predicted=b.x+b.vx*t;
    if(Math.abs(predicted-actorX)>1.9)continue;
    nearest=t;threat=predicted;
  }
  const prefer:1|-1=threat===undefined?(actorX<=0?1:-1):(threat>=actorX?-1:1);
  if((prefer===1&&actorX>3.4)||(prefer===-1&&actorX<-3.4))return prefer===1?-1:1;
  return prefer;
}
export function sampleOctopusCinematic(seconds:number,form:OctopusForm,reduced=false){
  // Native mechanics only, silent water montage. No arena or damage routes run.
  const j=OCTOPUS_FORGE_TIME.buoy,v=OCTOPUS_FORGE_TIME.jet,g=OCTOPUS_FORGE_TIME.purge;
  const elapsed=Math.max(0,seconds);
  let move:OctopusForgeMove='buoy',u=elapsed/j,z=0;
  if(elapsed>=j){move='jet';u=(elapsed-j)/v;}
  if(elapsed>=j+v){move='purge';u=(elapsed-j-v)/g;z=4.65;}
  const shot=sampleOctopusForgeMove(move,clamp(u),form,reduced);
  return {...shot,move,travel:z+shot.travel-2.40*rise(elapsed,j+v+g,j+v+g+1),done:elapsed>=j+v+g+1};
}
export type OctopusSwim={lift:number;speed:number;pulse:number;phase:number;deployment:number};
export const initialOctopusSwim=():OctopusSwim=>({lift:0,speed:0,pulse:0,phase:0,deployment:0});
export function pulseOctopusSwim(s:OctopusSwim,live:boolean,throttle:number){
  return !live||Math.abs(throttle)>.05||s.pulse>0?s:{...s,pulse:.72};
}
export function stepOctopusSwim(s:OctopusSwim,enabled:boolean,throttle:number,dt:number){
  const step=clamp(dt,0,.12);
  const pulse=enabled?Math.max(0,s.pulse-step):0;
  const pressure=pulse>0?Math.sin(Math.PI*(1-pulse/.72)):0;
  const deployment=damp(s.deployment,enabled?1:0,4,step);
  const lift=damp(s.lift,enabled?.78+.96*pressure:0,4.5,step);
  const speed=damp(s.speed,enabled&&pulse===0?clamp(throttle,-1,1)*4.8:0,4.4,step);
  return {lift,speed,pulse,phase:(s.phase+step*(2.1+Math.abs(speed)*.72))%(Math.PI*2),deployment,
    travel:enabled&&pulse===0?speed*step:0,pressure};
}
export function sampleOctopusSwim(s: ReturnType<typeof stepOctopusSwim>,form:OctopusForm,turn:number,reduced=false){
  const amp=reduced?.52:1,cycle=Math.sin(s.phase)*s.deployment;
  const articulation:OctopusForgePose={kit:'m_octopus',move:'cruise',form,
    swell:.22*cycle-.70*s.pressure,siphon:Math.sign(s.speed)*Math.min(1,Math.abs(s.speed)/4.8),
    front:(.16*cycle-.66*s.pressure)*amp,rear:(-.42*cycle-.60*s.pressure)*amp,
    sidePulse:.52*turn*s.deployment*amp,stroke:cycle};
  return {articulation,lift:s.lift,pitch:Math.sign(s.speed)*Math.min(1,Math.abs(s.speed)/4.8)*.13*amp,bank:-turn*.19*amp*s.deployment};
}
type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export function applyOctopusForgeMovePart(cmd:OctopusForgePose,spec:FullForgePartBlueprint,x:number,y:number,z:number,out:Delta){
  const a=spec.beastAnim;
  if(a?.gait!=='cephalopod_jet')return false;
  const robot=cmd.form==='robot',rear=spec.name.startsWith('OctopusHoverTentacle_');
  if(a.role==='tail'){
    const w=a.segU*a.segU;
    if(cmd.move==='bed'&&cmd.bed){
      const [strafe,drift,motion]=cmd.bed;
      // No cyclic idle locomotion. The active rear diagonals change as the requested travel changes.
      const diagonal=(a.limbIndex===2?a.side:-a.side);
      const stroke=Math.sin(cmd.stroke+(diagonal>0?0:Math.PI));
      const work=Math.min(1,motion*.58);
      const lift=.19*work*Math.max(0,stroke);
      out.y+=w*(rear?lift:.07*work*stroke);
      out.x-=w*(rear?.081:.116)*strafe*stroke;
      out.z-=w*(rear?.079:.152)*drift*stroke;
      out.rx+=w*.13*work*stroke;
      return true;
    }
    const amplitude=rear?cmd.rear:cmd.front;
    if(rear&&cmd.move==='gyre'){
      // Four sign-separated rear chains trace an outward skirt instead of Q's fin lift.
      // Swivel each stiff mounting section together so there are no detached tips.
      const pair=a.limbIndex-2,side=a.side;
      const [hx,hy,hz]=octopusArmRoot(side,a.limbIndex,robot);
      const rz=robot?side*(pair===0?.67:.47)*amplitude:0;
      const ry=side*(robot?.27:.72)*(pair===0?1:.64)*amplitude+cmd.sidePulse*.26;
      const cx=Math.cos(rz),sx=Math.sin(rz),cy=Math.cos(ry),sy=Math.sin(ry);
      const dx=x-hx,dy=y-hy,dz=z-hz,xx=dx*cx-dy*sx;
      out.x=hx+xx*cy+dz*sy;out.y=hy+dx*sx+dy*cx;out.z=hz-xx*sy+dz*cy;
      out.rz+=rz;out.ry+=ry;return true;
    }
    if(!rear&&cmd.move!=='cruise'){
      // Each front chain swivels continuously about its real proximal anchor;
      // shared rigid movement keeps its sampled neighbor gaps from stretching.
      const side=a.side,pair=a.limbIndex;
      const [hx,hy,hz]=octopusArmRoot(side,pair,robot);
      if(cmd.move==='scrape'&&pair===1){
        const q=a.segU,travel=smoothCook(q)*cmd.stroke;
        out.x-=side*(robot?2.0:2.65)*travel;
        out.y+=(robot?.91:3.28)*travel;
        out.z+=(robot?1.05:.67)*travel;
        out.rx-=.88*travel;out.ry-=side*.70*travel;return true;
      }
      const excursion=cmd.move==='scrape'?(pair===1?amplitude*(side<0?1.7:1.21)+side*cmd.sidePulse*.31:.08*amplitude)
        : cmd.move==='pressure'?(pair===0&&side<0?.12*amplitude:amplitude*(side<0?.82:1.19))
        : cmd.move==='slip'?amplitude*(1+.7*side*cmd.sidePulse)+(pair===0?.14:.31)*side*cmd.sidePulse:amplitude;
      const ry=side*(robot?.30:.33)*excursion;
      const rz=robot?side*(cmd.move==='jet'?.18:cmd.move==='scrape'?.38:.43)*excursion:0;
      const rx=!robot&&cmd.move==='scrape'&&pair===1?.35*excursion:0;
      const dy=y-hy,dx=x-hx,dz=z-hz,cz=Math.cos(rz),sz=Math.sin(rz),cy=Math.cos(ry),sy=Math.sin(ry);
      const spinX=dx*cz-dy*sz, spinY=dx*sz+dy*cz, cx=Math.cos(rx),sx=Math.sin(rx);
      const spinZ=spinY*sx+dz*cx;
      out.x=hx+spinX*cy+spinZ*sy;out.y=hy+spinY*cx-dz*sx;out.z=hz-spinX*sy+spinZ*cy;
      out.rx+=rx;out.ry+=ry;out.rz+=rz;
      return true;
    }
    out.x+=a.side*w*(amplitude*(rear?1.28:1.54)+a.side*cmd.sidePulse*.56);
    out.y+=w*(rear ? (robot?.72:.43)*Math.max(0,-amplitude)+.17*cmd.stroke : -.40*amplitude+.19*cmd.stroke);
    out.z+=w*(rear?(robot?-.48:-.67)*Math.abs(amplitude)+.22*cmd.stroke:-.57*amplitude);
    out.rx+=w*(amplitude*(rear?.67:-.46)+.29*cmd.stroke);
    out.rz+=a.side*w*(.52*amplitude+.24*cmd.sidePulse);
    return true;
  }
  if(spec.name.startsWith('OctopusJetSiphon_')){
    const mouth=.35+.65*a.segU;
    if(cmd.move==='pressure')return false; // Stiff pressure housing; only the mounted bore later rotates.
    out.x+=a.side*.048*mouth*cmd.siphon;out.y+=.07*mouth*cmd.siphon;
    out.z+= (robot?.10:-.10)*mouth*cmd.siphon;out.rx+=.14*cmd.siphon;return true;
  }
  if(cmd.move==='sonar'&&spec.name.startsWith('OctopusMantleShoulderFin_')){
    const hx=a.side*(robot?.19:.21),hy=robot?1.90:1.34;
    const angle=a.side*.36*cmd.stroke,c=Math.cos(angle),s=Math.sin(angle);
    out.x=hx+(x-hx)*c-(y-hy)*s;out.y=hy+(x-hx)*s+(y-hy)*c;
    const serial=Number(spec.name.slice(spec.name.lastIndexOf('_')+1)),edge=(Math.floor(serial*.5)%12)/11;
    out.x+=a.side*edge*(robot?.40:.13)*cmd.stroke;
    out.z+=edge*.13*cmd.stroke;out.rz+=angle;return true;
  }
  if(cmd.move==='gyre'&&spec.name.startsWith('OctopusMantleShoulderFin_'))return false;
  if(spec.name.startsWith('OctopusMantlePlate_')||spec.name.startsWith('OctopusMantleShoulderFin_')){
    const cy=robot?3.9:2.45,cz=robot?0:-1.06;
    out.x+=x*.27*cmd.swell;out.y+=(y-cy)*.19*cmd.swell;out.z+=(z-cz)*.29*cmd.swell;
    if(spec.name.startsWith('OctopusMantleShoulderFin_'))out.rz+=a.side*.25*cmd.swell;
    return true;
  }
  return false;
}

/** Bottom translation is an independent swim/crawl axis, not steering immunity. */
export type OctopusBed={strafe:number;drift:number;stroke:number;side:-1|1};
export const restOctopusBed=():OctopusBed=>({strafe:0,drift:0,stroke:0,side:-1});
export function stepOctopusBed(s:OctopusBed,forward:number,turn:number,active:boolean,form:OctopusForm,dt:number){
  const t=clamp(dt,0,.04),sign=turn>0?-1:turn<0?1:s.side;
  const drift=damp(s.drift,active?forward*(form==='robot'?2.42:2.23):0,7.4,t);
  const strafe=damp(s.strafe,active?-turn*(form==='robot'?2.32:1.82):0,7.9,t);
  const motion=active?Math.hypot(drift,strafe):0;
  return {drift,strafe,stroke:s.stroke+motion*t*4.22,side:sign as -1|1,dx:active?strafe*t:0,dz:active?drift*t:0,motion};
}
export function sampleOctopusBed(constraint:ReturnType<typeof stepOctopusBed>,form:OctopusForm):OctopusForgePose{
  return {kit:'m_octopus',move:'bed',form,swell:0,siphon:0,front:0,rear:0,sidePulse:constraint.side,stroke:constraint.stroke,
    bed:[constraint.strafe,constraint.drift,constraint.motion]};
}
