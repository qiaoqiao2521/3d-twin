import type { FullForgePartBlueprint } from './forgeAssembly514';

export type StegoForgeMove='vault'|'drop'|'glide'|'tachi'|'rail'|'mirror'|'buckler'|'lattice'|'sheathe'|'draw';
export type StegoForgeForm='vehicle'|'robot';
export type StegoForgePose={kit:'j_stegosaurus';move:StegoForgeMove|'sustain'|'ground';form:StegoForgeForm;
  fore:number;hind:number;brace:number;halo:number;balance:number;weapon:number;armYaw:number;control:number;settleFore:number;guardSide:-1|1;feet?:readonly (readonly [number,number])[]};
export const STEGO_FORGE_ACTION_NAME:Record<StegoForgeMove,string>={
  vault:'借势低跃',drop:'交替压踏',glide:'骨板倾转滑翔',tachi:'居合实刃',rail:'骨板轨弹',mirror:'护心镜折返',buckler:'叠甲承击',lattice:'骨板三锁',sheathe:'抱鞘换肩',draw:'换肩双引刃',
};
export const STEGO_FORGE_DURATION:Record<StegoForgeMove,number>={vault:1.38,drop:1.56,glide:2.1,tachi:1.83,rail:1.50,mirror:1.28,buckler:1.06,lattice:2.45,sheathe:1.38,draw:1.73};
export const STEGO_DROP_CONTACT_PHASES=[.52,.73] as const;

const ease=(x:number)=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
const rise=(u:number,a:number,b:number)=>ease((u-a)/(b-a));
const envelope=(u:number,a:number,b:number,c:number,d:number)=>rise(u,a,b)*(1-rise(u,c,d));

export function stegoForgeMoveGate(move:StegoForgeMove, form:StegoForgeForm, flight:boolean,transforming:boolean):string|null{
  if(transforming)return '完成变形后再用剑龙专属动作';
  if(flight)return '先退出持续飞行，再启动剑龙动作';
  if((move==='glide'||move==='tachi'||move==='rail'||move==='mirror'||move==='lattice'||move==='sheathe'||move==='draw')&&form!=='robot')
    return '请先变形为剑豪，再使用人形专属动作';
  return null;
}

/** Own only Stego's V when the redesigned Forge profile is active. */
export const shouldDispatchLegacyGuardV=(engine:string,character:string,combat:boolean) =>
  combat && !(engine==='cybertron_forge_514'&&character==='j_stegosaurus');

export function shouldDispatchStegoGuardKey(engine:string,character:string,combat:boolean,code:string) {
  return combat && engine==='cybertron_forge_514' && character==='j_stegosaurus' && code==='KeyU';
}

export function advanceStegoForgeMove(elapsed:number,dt:number,move:StegoForgeMove,mask:number){
  const duration=STEGO_FORGE_DURATION[move], next=elapsed+Math.max(0,dt);
  if(move==='drop')for(const [index,phase] of STEGO_DROP_CONTACT_PHASES.entries()){
    const bit=1<<index;
    if(!(mask&bit)&&next>=phase*duration)return {elapsed:phase*duration,u:phase,bit,contact:index===0?'fore' as const:'hind' as const};
  }
  const beats=move==='tachi'?[.53]:move==='rail'?[.61]:move==='draw'?[.50,.73]:[];
  for(const [index,phase] of beats.entries()){
    const bit=1<<index;
    if(!(mask&bit)&&next>=phase*duration)return {elapsed:phase*duration,u:phase,bit,
      contact:move==='rail'?'launch' as const:move==='draw'?(index===0?'draw-oblique' as const:'draw-axial' as const):'blade' as const};
  }
  return {elapsed:next,u:next/duration,bit:0,contact:null};
}

type FootOffset=readonly [lift:number,z:number];
export type StegoGroundStride={distance:number;mix:number;direction:number};
export const initialStegoGround=():StegoGroundStride=>({distance:0,mix:0,direction:0});
export function stegoGroundStride(prev:StegoGroundStride,speed:number,dt:number){
  const h=Math.max(0,Math.min(.12,dt)),target=Math.min(1,Math.abs(speed)/.83),f=1-Math.exp(-7.5*h);
  return {distance:prev.distance+Math.abs(speed)*h,
    mix:prev.mix+(target-prev.mix)*f,direction:prev.direction+(Math.sign(speed)-prev.direction)*f};
}
export function sampleStegoGround(g:StegoGroundStride,form:StegoForgeForm):StegoForgePose{
  const gap=form==='robot'?.77:.65;
  const foot=(shift:number):FootOffset=>{
    const raw=g.distance/gap+shift,u=raw-Math.floor(raw),t=u<.65?0:(u-.65)/.35;
    const lift=(u<.65?0:.26*Math.sin(Math.PI*t)**2)*g.mix;
    const z=(u<.65?gap*(.325-u):gap*(-.325+.65*ease(t)))*g.mix*g.direction;
    return [lift,z];
  };
  return {kit:'j_stegosaurus',move:'ground',form,fore:0,hind:0,brace:0,halo:0,balance:0,weapon:0,armYaw:0,
    control:1,settleFore:0,guardSide:-1,feet:[foot(0),foot(.5),foot(.5),foot(0)]};
}
// An anchored launch and step recovery: each world sole is moved only during
// its own lifted window rather than sliding the inherited planted geometry.
function stegoDrawFeet(u:number,travel:number,lead:-1|1):readonly FootOffset[]{
  const first=1.29*rise(u,.165,.47)+.40*rise(u,.745,.925);
  const second=1.69*rise(u,.51,.70);
  const swing=(t0:number,t1:number,h:number)=>{
    const t=Math.max(0,Math.min(1,(u-t0)/(t1-t0)));
    return h*Math.sin(Math.PI*t)**2;
  };
  const front=[swing(.165,.47,.18)+swing(.745,.925,.12),first-travel] as const;
  const rear=[swing(.51,.70,.21),second-travel] as const;
  return [[0,0],[0,0],lead<0?front:rear,lead>0?front:rear];
}
export function sampleStegoForgeMove(move:StegoForgeMove,u:number,form:StegoForgeForm,reduced=false,guardSide:-1|1=-1){
  const lean=reduced?.5:1;
  const pose:StegoForgePose={kit:'j_stegosaurus',move,form,fore:0,hind:0,brace:0,halo:0,balance:0,weapon:0,armYaw:0,control:envelope(u,.025,.18,.84,.99),settleFore:0,guardSide};
  if(move==='sheathe'||move==='draw'){
    const isDraw=move==='draw';
    // The lower hand and two feet move the scabbard as a unit; release from a
    // flat, already seated pose, never start T from a neutral/free sword.
    pose.weapon=isDraw?1-rise(u,.78,1):envelope(u,0,.28,.80,1);
    pose.halo=isDraw?(1-rise(u,.79,1))*.36:pose.weapon*.36;
    pose.armYaw=isDraw?(rise(u,.08,.49)*(2.12+guardSide*.25)+rise(u,.53,.73)*(.42-guardSide*.12))*(1-rise(u,.78,1)):0;
    pose.balance=isDraw?rise(u,.36,.62)*(1-rise(u,.82,1)):.0;
    pose.brace=.42*pose.weapon;
    pose.control=1;
    const travel=isDraw?1.27*rise(u,.16,.56)+.42*rise(u,.56,.73):0;
    if(isDraw)pose.feet=stegoDrawFeet(u,travel,guardSide);
    return {articulation:pose,lift:0,travel,rootPitch:0};
  }
  if(move==='vault'){
    pose.brace=envelope(u,.04,.18,.22,.38)*.52+envelope(u,.73,.86,.91,.99)*.64;
    pose.fore=(form==='robot'?.72:.35)*envelope(u,.19,.37,.56,.72);
    pose.hind=(form==='robot'?.54:.30)*envelope(u,.29,.50,.68,.84);
    pose.balance=lean*.72*envelope(u,.12,.43,.69,.98);
    pose.armYaw=form==='robot'?-.53*envelope(u,.22,.39,.64,.85):0;
    return {articulation:pose,lift:.97*envelope(u,.20,.49,.52,.80),travel:2.55*rise(u,.18,.83),
      rootPitch:lean*(.13*envelope(u,.14,.30,.37,.57)-.13*envelope(u,.48,.59,.72,.84))};
  }
  if(move==='drop'){
    pose.brace=envelope(u,.10,.21,.35,.55)*.44+envelope(u,.50,.59,.76,.96)*.95;
    pose.fore=.64*envelope(u,.10,.33,.41,.52);
    pose.hind=.25*envelope(u,.50,.61,.63,.73);
    pose.settleFore=.15*envelope(u,.43,.515,.54,.62);
    pose.balance=lean*.86*envelope(u,.13,.36,.54,.79);
    pose.armYaw=form==='robot'?.82*envelope(u,.10,.36,.62,.89):0;
    return {articulation:pose,lift:form==='robot'?.36*envelope(u,.20,.35,.41,.52):0,travel:0,
      rootPitch:lean*(-.18*envelope(u,.08,.31,.37,.52)+.12*envelope(u,.53,.62,.65,.73))};
  }
  if(move==='tachi'){
    pose.brace=envelope(u,.08,.25,.78,.96)*.64;
    pose.weapon=envelope(u,.10,.27,.78,.98);
    pose.armYaw=1.65*envelope(u,.24,.49,.59,.72)+.31*envelope(u,.59,.66,.76,.97);
    return {articulation:pose,lift:0,travel:0,rootPitch:0};
  }
  if(move==='rail'){
    pose.brace=.62*envelope(u,.08,.30,.70,.93);
    pose.halo=envelope(u,.08,.44,.67,.91);
    pose.weapon=envelope(u,.10,.42,.65,.91);
    pose.armYaw=-.30*envelope(u,.08,.36,.71,.93);
    return {articulation:pose,lift:0,travel:0,rootPitch:0};
  }
  if(move==='mirror'){
    pose.brace=.35*envelope(u,.10,.27,.71,.91);
    pose.weapon=envelope(u,.13,.32,.63,.85);
    pose.armYaw=.72*envelope(u,.12,.30,.65,.87);
    return {articulation:pose,lift:0,travel:0,rootPitch:0};
  }
  if(move==='buckler'){
    pose.brace=.75*envelope(u,.07,.25,.62,.93);
    pose.weapon=envelope(u,.09,.27,.63,.89);
    pose.fore=.85*envelope(u,.05,.15,.19,.30);
    pose.armYaw=-.81*envelope(u,.10,.28,.62,.91);
    pose.balance=.52*envelope(u,.10,.24,.60,.92);
    return {articulation:pose,lift:0,travel:0,rootPitch:form==='vehicle'?.10*pose.brace:0};
  }
  if(move==='lattice'){
    // The lattice plants its weight and opens a low diagonal from both shoulder bearings.
    // Q leaves the legs upright and opens the chest; U closes the arms instead.
    pose.brace=.62*envelope(u,.08,.28,.73,.96);
    pose.halo=envelope(u,.10,.31,.73,.92);
    pose.weapon=envelope(u,.09,.30,.72,.96);
    return {articulation:pose,lift:0,travel:0,rootPitch:0};
  }
  pose.brace=.58*envelope(u,.03,.15,.22,.29)+.78*envelope(u,.74,.86,.93,1);
  pose.fore=.53*envelope(u,.21,.40,.67,.82);
  pose.hind=.45*envelope(u,.23,.45,.69,.83);
  pose.halo=envelope(u,.10,.30,.68,.91);
  pose.balance=.28*lean*envelope(u,.16,.41,.62,.89);
  return {articulation:pose,lift:1.52*envelope(u,.20,.42,.58,.84),travel:4.45*rise(u,.16,.88),
    rootPitch:lean*(.19*envelope(u,.19,.32,.44,.56)-.12*envelope(u,.58,.69,.75,.85))};
}

export type StegoFlightState={lift:number;speed:number;boost:number;boostMix:number;deployment:number};
export const initialStegoFlight=():StegoFlightState=>({lift:0,speed:0,boost:0,boostMix:0,deployment:0});
export function boostStegoFlight(previous:StegoFlightState,enabled:boolean):StegoFlightState{
  return enabled&&previous.lift>.44&&previous.boost<=0?{...previous,boost:.83}:previous;
}
export function stepStegoFlight(previous:StegoFlightState,active:boolean,throttle:number,dt:number){
  const t=Math.max(0,Math.min(.12,dt));
  const damp=(a:number,b:number,rate:number)=>a+(b-a)*(1-Math.exp(-rate*t));
  const boost=active?Math.max(0,previous.boost-t):0;
  const boostMix=damp(previous.boostMix,boost>0?1:0,7);
  const deployment=damp(previous.deployment,active?1:0,4.4);
  const wantSpeed=active?2.75+Math.max(-1,Math.min(1,throttle))*4.45+boostMix*4.60:0;
  const lift=damp(previous.lift,active?1.15+.48*boostMix:0,active?3.5:4.2);
  const speed=damp(previous.speed,wantSpeed,4.8);
  return {lift,speed,boost,boostMix,deployment,travel:speed*t};
}

export function sampleStegoSustainFlight(state:StegoFlightState,turn:number,reduced=false){
  const scale=reduced?.5:1;
  const articulation:StegoForgePose={kit:'j_stegosaurus',move:'sustain',form:'robot',
    fore:.15*state.deployment,hind:.27*state.deployment,brace:0,halo:state.deployment,
    balance:state.boostMix*.22,weapon:state.boostMix,armYaw:state.deployment*.48,
    control:state.deployment,settleFore:0,guardSide:-1};
  const bank=-turn*state.deployment*.22*scale;
  return {articulation,lift:state.lift,rootPitch:-(.09+.18*state.boostMix)*state.deployment*scale,bank};
}

type Point=readonly [number,number,number];
export const STEGO_SEAT_WINDOW=[.31,.79] as const;
export function stegoGripSupported(feet:readonly Point[],grip:readonly Point[]){
  if(feet.length!==2||grip.length!==3||![...feet,...grip].every(v=>v.every(Number.isFinite)))return false;
  const [h,...hands]=grip;
  return feet.every(v=>v[1]>=-.055&&v[1]<=.14)&&hands.every(v=>Math.hypot(v[0]-h[0],v[1]-h[1],v[2]-h[2])<=.52);
}
type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export function applyStegoForgeMovePart(cmd:StegoForgePose,spec:FullForgePartBlueprint,px:number,py:number,pz:number,out:Delta){
  const anim=spec.beastAnim;
  if(anim?.gait!=='sauropod_quad')return false;
  if(cmd.feet&&(anim.role==='hindleg'||anim.role==='foreleg'&&cmd.form==='vehicle')){
    const i=(anim.role==='hindleg'?2:0)+(anim.side>0?1:0),[lift,z]=cmd.feet[i]??[0,0];
    const w=rise(anim.segU,.08,.86);
    out.y+=w*lift;out.z+=w*z;
    out.rx+=Math.sin(Math.PI*anim.segU)*(-z*.26+lift*.65);
    return true;
  }
  if(cmd.form==='robot'&&(cmd.move==='sheathe'||cmd.move==='draw')&&
    (spec.name.startsWith('StegoGreatTachi_')||spec.name.startsWith('StegoSamuraiSodeArm_'))){
    const sword=spec.name.startsWith('StegoGreatTachi_');
    const idx=Number(spec.name.split('_').at(-1));
    const care=sword?1:rise(idx,224,471);
    const hx=-.86,hy=2.64,hz=.48;
    const a=cmd.armYaw,c=Math.cos(a),s=Math.sin(a),x=px-hx,z=pz-hz;
    const handX=cmd.guardSide*.13*cmd.weapon,handY=-.12*cmd.weapon-.33*cmd.balance,handZ=.36*cmd.weapon+.50*cmd.balance;
    const bb=-.38*cmd.balance;
    const preZ=-x*s+z*c,cy=Math.cos(bb),sy=Math.sin(bb);
    out.x+=care*(x*c+z*s-x+handX);
    out.y+=care*((py-hy)*cy-preZ*sy-(py-hy)+handY);
    out.z+=care*(preZ*cy+(py-hy)*sy-z+handZ);
    out.ry+=a*care;out.rx+=bb*care;
    return true;
  }
  if(spec.name.startsWith('StegoHaloBlade_')&&cmd.form==='robot'&&(cmd.move==='glide'||cmd.move==='rail'||cmd.move==='sustain')){
    // Existing halo blades flare around their own mounted radial roots;
    // the collar ring and model's original component count remain unchanged.
    const theta=Math.atan2(py-4.18,px);
    const ax=Math.cos(theta),ay=Math.sin(theta),rootX=ax*1.22,rootY=4.18+ay*1.22;
    const rx=px-rootX, ry=py-rootY;
    const roll=(ax<0?1:-1)*(cmd.move==='rail'?-.82:cmd.move==='sustain'
      ?(.26+.17*Math.abs(ay))*(1-.60*cmd.weapon):(.52+.24*Math.abs(ay)))*cmd.halo;
    const c=Math.cos(roll),s=Math.sin(roll);
    out.x=rootX+rx*c-ry*s;out.y=rootY+rx*s+ry*c;
    out.z=pz+(cmd.move==='rail'?1.36:cmd.move==='sustain'?-.32-1.04*cmd.weapon:-.64)*cmd.halo*Math.hypot(rx,ry);
    out.rx=.34*cmd.halo;
    out.rz=roll;
    return true;
  }
  if(spec.name.startsWith('StegoHaloBlade_')&&cmd.move==='buckler'&&cmd.form==='vehicle'){
    const [plate,sub]=spec.name.split('_').slice(1).map(Number);
    const forward=Math.max(0,1-plate/5);
    const stem=Math.floor(sub/3)/9, amount=forward*stem*cmd.weapon;
    out.z+=.24*amount;out.y+=.43*amount;
    out.x+=cmd.guardSide*1.02*amount-anim.side*.12*amount;
    out.rz-=cmd.guardSide*.45*amount;out.rx+=.32*amount;
    return true;
  }
  if(spec.name.startsWith('StegoHaloBlade_')&&cmd.move==='lattice'&&cmd.form==='robot'){
    const [plate,sub]=spec.name.split('_').slice(1).map(Number);
    const target=plate===2?1:plate===6?-1:plate===11?.48:0;
    if(target===0)return false;
    const distal=Math.floor(sub/3)/9, amount=cmd.halo*distal;
    out.x+=target*.65*amount;
    out.z+=((plate===11)?1.19:-.42)*amount;
    out.y-=.29*amount;
    out.rx+=((plate===11)?-.65:.68)*amount;
    out.rz+=target*.30*amount;
    return true;
  }
  if(anim.role==='tail'&&cmd.form==='robot'&&cmd.move==='tachi'){
    // All original Great-Tachi instances rotate around one authored hilt together.
    const hx=-.86,hz=.48,x=px-hx,z=pz-hz,c=Math.cos(cmd.armYaw),s=Math.sin(cmd.armYaw);
    out.x=hx+x*c+z*s; out.z=hz-x*s+z*c+.86*cmd.weapon;
    out.y=py-.64*cmd.weapon;
    out.ry=cmd.armYaw;
    return true;
  }
  if(spec.name.startsWith('StegoSamuraiChestMirror_')&&cmd.form==='robot'&&cmd.move==='mirror'){
    out.z+=cmd.weapon*.58;out.y-=Math.min(.61,Math.max(0,py-2.93))*cmd.weapon;out.ry+=anim.side*.24*cmd.weapon;out.rz-=anim.side*.18*cmd.weapon;
    return true;
  }
  if(anim.role==='tail'){
    out.y+=cmd.balance*anim.segU*.53;
    out.rx-=cmd.balance*anim.segU*.37;
    return true;
  }
  if(anim.role==='hindleg'||(anim.role==='foreleg'&&cmd.form==='vehicle')){
    const s=ease(anim.segU), knee=Math.sin(Math.PI*anim.segU);
    const swing=cmd.form==='robot'&&cmd.move==='drop'?(anim.side<0?cmd.fore:cmd.hind)
      : anim.role==='foreleg'?cmd.fore:cmd.hind;
    const leadFoot=cmd.form==='robot'?anim.side<0:anim.role==='foreleg';
    out.y+=s*swing-.24*knee*cmd.brace-(leadFoot?s*s*cmd.settleFore:0);
    out.z+=(anim.role==='foreleg'?1:-1)*s*(.18*swing)+(.22*knee*cmd.brace);
    out.rx-=.42*s*swing;
    return true;
  }
  if(anim.role==='foreleg'&&cmd.form==='robot'){
    const id=Number(spec.name.slice(spec.name.lastIndexOf('_')+1)),distal=Math.max(0,Math.min(1,(id/2-52)/187));
    const joint=ease(distal);
    out.y-=.13*cmd.brace;
    if(cmd.move==='tachi'){
      out.z+=joint*.86*cmd.weapon;out.y-=joint*.62*cmd.weapon;
      out.x+=Math.sin(Math.PI*distal)*.26*Math.sin(cmd.armYaw);
      out.ry+=joint*.40*cmd.armYaw;
    }else if(cmd.move==='buckler'){
      const block=cmd.weapon*(.65+.35*joint);
      out.x+=anim.side*(.86*joint*cmd.fore-.46*block);
      out.y-=.62*block;
      out.z+=.88*block;
      out.ry-=anim.side*.48*block;
      out.rz+=anim.side*.60*block;
    }else if(cmd.move==='lattice'){
      // Rotate the entire shoulder chain together from its authored ball-servos.
      // This keeps the packed forearms coherent, opens a low two-arm diagonal,
      // and does not fake reach with independent distal translations.
      const angle=(anim.side<0?-.91:1.28)*cmd.weapon;
      const c=Math.cos(angle),s=Math.sin(angle), hx=anim.side*.93, hy=3.96;
      const x=px-hx,y=py-hy;
      out.x+=x*(c-1)-y*s; out.y+=x*s+y*(c-1)-.22*cmd.brace;
      out.rz+=angle;
    }else if(cmd.move==='mirror'){
      out.x+=anim.side*joint*.95*cmd.weapon;
      out.y+=joint*.39*cmd.weapon;
      out.z+=joint*.32*cmd.weapon;
      out.rz+=anim.side*joint*.68*cmd.weapon;
    }else{
      out.x+=anim.side*joint*.55*cmd.armYaw;
      out.z+=joint*(cmd.move==='drop'?-.42:.52)*cmd.armYaw;
      out.y+=joint*.48*cmd.armYaw;
      out.rz+=anim.side*joint*.43*cmd.armYaw;
    }
    out.rx+=.48*cmd.fore;
    return true;
  }
  if(anim.role==='body'||anim.role==='head'){
    out.y-=cmd.brace*(cmd.form==='robot'?.35:.20);
    out.rx+=.08*cmd.balance;
    return true;
  }
  return false;
}

/** Move the pose to its lowest real support; never count an airborne beat as a hit. */
export function stegoGroundingCorrection(feet: readonly (readonly [number,number,number])[]):number {
  if(feet.length<2)return 0;
  const floor=Math.min(...feet.map(v=>v[1]));
  return Number.isFinite(floor)?Math.max(-.35,Math.min(.28,.035-floor)):0;
}
