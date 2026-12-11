import type {FullForgePartBlueprint} from './forgeAssembly514';
export type BatForm='vehicle'|'robot';
export type BatPoint=[number,number,number];
export type BatMove='rise'|'hang'|'rapier'|'orb'|'slip'|'hook'|'membrane'|'earFold'|'tuck'|'cocoon';
export type BatPose={kit:'b_bat';form:BatForm;move:BatMove;side:-1|1;foldL:number;foldR:number;
  flapL:number;flapR:number;digit:number;feet:number;toe:number;toeAim:number;rapier:number;orb:number;orbPitch?:number;ears:number;collar:number};
type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export const BAT_NAME:Record<BatMove,string>={rise:'展膜掀升',hang:'展膜减速悬停',rapier:'实剑定距',orb:'声核贴盾',
  slip:'错膜斜穿',hook:'掠过倒钩',membrane:'膜腕反推',earFold:'双耳辨向',tuck:'收足上潜',cocoon:'合幕断续'};
export const BAT_DURATION:Record<BatMove,number>={rise:1.49,hang:1.70,rapier:1.50,orb:1.77,slip:1.62,
  hook:1.75,membrane:2.04,earFold:1.52,tuck:1.44,cocoon:1.92};
export const BAT_SHOWCASE:BatMove[]=['rise','slip','hang'];
const beat:Partial<Record<BatMove,number>>={rapier:.62,orb:.65,hook:.65,membrane:.61,earFold:.56,cocoon:.68};
const clamp=(x:number,l=0,h=1)=>Math.max(l,Math.min(h,x));
const ease=(x:number)=>{const v=clamp(x);return v*v*(3-2*v);};
const rise=(u:number,a:number,b:number)=>ease((u-a)/(b-a));
const seq=(u:number,a:number,b:number,c:number,d:number)=>rise(u,a,b)*(1-rise(u,c,d));
export function gateBatMove(move:BatMove,form:BatForm,transforming:boolean){
  if(transforming)return '等待暗夜巨蝠结束变形';
  if(move==='earFold'&&form!=='vehicle')return '切回张开的兽形耳片再辨向';
  if((move==='rapier'||move==='orb'||move==='cocoon')&&form!=='robot')return '此机构仅在人形显现';
  if((move==='hook'||move==='membrane')&&form!=='vehicle')return '切回整片翼的巨蝠形态';
  return null;
}
export function advanceBatMove(old:number,dt:number,move:BatMove,hasShown:boolean){
  const d=BAT_DURATION[move],next=old+Math.max(0,dt),c=beat[move];
  if(c!==undefined&&!hasShown&&next>=c*d)return {clock:c*d,u:c,contact:true,done:false};
  return {clock:next,u:clamp(next/d),contact:false,done:next>=d};
}
const create=(move:BatMove,form:BatForm,side:-1|1):BatPose=>({kit:'b_bat',form,move,side,foldL:0,foldR:0,
  flapL:0,flapR:0,digit:0,feet:0,toe:0,toeAim:0,rapier:0,orb:0,ears:0,collar:0});
/** Native soft-body silhouettes before VFX: five wing digit ribs, inverted talon joints, cloak and mounted accessories. */
export function sampleBatFrame(move:BatMove,phase:number,form:BatForm,side:-1|1=-1,reduced=false){
  const u=clamp(phase),support=reduced?.64:1,pose=create(move,form,side);
  let fwd=0,sideways=0,deltaHeight=0,pitch=0,roll=0;
  const both=(fold:number,flap:number)=>{pose.foldL=pose.foldR=fold;pose.flapL=pose.flapR=flap;};
  const asymmetric=(active:number,passive:number,flap:number)=>{
    if(side<0){pose.foldL=active;pose.foldR=passive;pose.flapL=flap;}
    else{pose.foldR=active;pose.foldL=passive;pose.flapR=flap;}
  };
  switch(move){
    case 'rise':{
      const scoop=seq(u,.02,.20,.26,.55),recover=seq(u,.47,.71,.77,1),lift=seq(u,.15,.49,.63,1);
      both(-.20*scoop+.18*recover,.43*scoop-.35*recover);pose.digit=.38*scoop;
      pose.feet=-.30*lift;pose.collar=.67*scoop;deltaHeight=.79*lift;pitch=-.13*lift*support;break;
    }
    case 'hang':
      return sampleBatBrake(u,form,side,reduced,{...initialBatDrift(),height:BAT_HOVER[form]});
    case 'slip':{
      const w=seq(u,.04,.29,.68,.98),travel=rise(u,.11,.86);
      asymmetric(.73*w,-.34*w,.52*w);pose.digit=-.52*w;pose.collar=.40*w;
      sideways=side*1.82*travel;fwd=.60*travel;roll=side*.24*w*support;deltaHeight=.15*w;break;
    }
    case 'hook':{
      const arm=seq(u,.18,.53,.68,.95),skate=.07*rise(u,.11,.38)+.93*rise(u,.41,.65),wing=seq(u,.07,.29,.62,.94);
      both(-.27*wing,-.23*wing);pose.feet=-.61*wing;pose.toe=1.04*arm;pose.toeAim=.80*arm;
      deltaHeight=1.54*arm;fwd=5.36*skate;pitch=-.13*arm*support;break;
    }
    case 'membrane':{
      const arm=seq(u,.02,.28,.36,.61),snap=seq(u,.33,.61,.67,.94);
      asymmetric(-.64*arm+.97*snap,-.51*arm+.39*snap,-.47*arm+.32*snap);
      pose.digit=.71*arm-.75*snap;pose.collar=.18*snap;
      deltaHeight=.47*arm+.42*snap;fwd=3.03*rise(u,.23,.61);
      sideways=side*.22*rise(u,.22,.62);roll=-side*.19*snap*support;break;
    }
    case 'rapier':{
      const arm=seq(u,.09,.35,.43,.61),reach=seq(u,.38,.62,.71,.97);
      pose.rapier=.95*reach-.44*arm;pose.collar=.19*arm;pose.feet=-.29*reach;
      both(.29*reach,.08*reach);sideways=-.37*rise(u,.24,.64);fwd=2.07*rise(u,.27,.63);break;
    }
    case 'orb':{
      const pre=seq(u,.07,.33,.41,.60),press=seq(u,.39,.65,.79,.98);
      pose.orb=.88*press-.36*pre;pose.collar=.36*pre;pose.feet=.21*press;
      both(.37*pre,-.07*press);fwd=4.54*(.14*rise(u,.22,.39)+.86*rise(u,.42,.65));deltaHeight=-.12*press;break;
    }
    case 'earFold':{
      const w=seq(u,.10,.44,.72,.99);pose.ears=.94*w;pose.collar=.37*w;
      both(-.16*w,.05*w);pose.digit=.25*w;break;
    }
    case 'tuck':{
      const p=seq(u,.06,.31,.67,1);both(.94*p,.41*p);pose.feet=.95*p;
      pose.collar=.6*p;deltaHeight=1.78*p;pitch=-.07*p*support;break;
    }
    case 'cocoon':{
      const weft=seq(u,.03,.33,.49,.68),curtain=seq(u,.44,.68,.78,.98);
      both(.79*weft-.51*curtain,.43*weft-.33*curtain);pose.collar=1.08*curtain;
      pose.ears=-.42*weft;pose.feet=.40*weft;fwd=1.27*rise(u,.37,.71);deltaHeight=-.29*curtain;break;
    }
  }
  return {articulation:pose,fwd,sideways,deltaHeight,pitch,roll};
}
const rank=(s:string)=>Number(s.slice(s.lastIndexOf('_')+1));
function hinge(o:Delta,p:BatPoint,rx:number,ry:number,rz:number){
  let x=o.x-p[0],y=o.y-p[1],z=o.z-p[2];
  let c=Math.cos(rx),s=Math.sin(rx);[y,z]=[c*y-s*z,s*y+c*z];
  c=Math.cos(ry);s=Math.sin(ry);[x,z]=[c*x+s*z,-s*x+c*z];
  c=Math.cos(rz);s=Math.sin(rz);[x,y]=[c*x-s*y,s*x+c*y];
  o.x=x+p[0];o.y=y+p[1];o.z=z+p[2];o.rx+=rx;o.ry+=ry;o.rz+=rz;
}
export function applyBatForgePart(q:BatPose,b:FullForgePartBlueprint,_x:number,_y:number,_z:number,o:Delta){
  const n=b.name,a=b.beastAnim,robot=q.form==='robot';
  if((n.startsWith('BatGothicCloak_')||!robot&&n.startsWith('BatCountGauntlet_'))&&a){
    const left=a.side<0,side=a.side,fold=left?q.foldL:q.foldR,flap=left?q.flapL:q.flapR;
    if(robot){
      const w=.28+.72*a.segU,p:BatPoint=[side*.48,4.95,-.44];
      hinge(o,p,-.12*q.collar*w,side*(.54*q.collar+.43*fold)*w,side*(.30*flap-.36*fold)*w);
      if(q.move==='cocoon'){
        const middle=Math.sin(Math.PI*a.segU)**2;
        o.z+=q.collar*(1.28*a.segU*a.segU+1.21*middle);
        o.x+=side*q.collar*(.34*a.segU-.48*middle);
      }
    }else{
      const digit=Number(n.match(/_D(\d)_/)?.[1]??0),curve=a.segU*a.segU;
      hinge(o,[side*.54,2.38,.42],flap*.10,side*(-.80*fold+q.digit*.14*digit/4*curve),side*(flap+.15*q.digit*curve));
    }
    return true;
  }
  if(n.startsWith('BatHoverTalonLeg_')&&a){
    if(robot)hinge(o,[a.side*.66,3.06,-.08],-.68*q.feet,.08*a.side*q.feet,.15*a.side*q.feet);
    else{
      const w=a.segU;
      hinge(o,[a.side*.36,2.02,-.94],.69*q.feet-1.34*q.toe,0,a.side*.20*q.toe);
      o.z+=q.toeAim*w*w*1.52;o.y-=q.toeAim*w*.24;
    }
    return true;
  }
  if(robot&&(n.startsWith('BatCountGauntlet_')||n.startsWith('BatCrimsonRapier_')||n.startsWith('BatUltrasonicOrb_'))){
    const left=n.startsWith('BatCrimsonRapier_')||n.startsWith('BatCountGauntlet_L_');
    const effort=left?q.rapier:q.orb;
    // Articulate the modeled arm and its accessory in the same shoulder frame.
    if(left)hinge(o,[-1.16,4.60,.08],-.63*effort,.39*effort,-.32*effort);
    else hinge(o,[1.14,4.64,.12],(-.38+(q.orbPitch??0))*effort,-.68*effort,.23*effort);
    if(!left&&n.startsWith('BatUltrasonicOrb_')&&effort>0)o.ry+=effort*1.11;
    return true;
  }
  if(n.startsWith('BatRadarEarCrown_')&&a?.role==='ear'){
    const i=rank(n),s=i%2===0?-1:1,amount=q.ears*a.segU*a.segU;
    o.x+=s*amount*.21;o.z+=s*amount*.35;o.ry+=s*amount*.84;o.rz-=s*amount*.44;
    return true;
  }
  return false;
}

export type BatDrift={speed:number;height:number;phase:number;glide:number;distance:number;released:number;glideMix:number};
export const BAT_HOVER={vehicle:1.34,robot:.82} satisfies Record<BatForm,number>;
export const initialBatDrift=():BatDrift=>({speed:0,height:.82,phase:0,glide:0,distance:0,released:1,glideMix:0});
export function holdBatGlide(s:BatDrift,steering:boolean,throttle:number){
  return steering&&Math.abs(throttle)<.18&&s.speed>2&&s.glide<=0?{...s,glide:1.35}:s;
}
export function stepBatDrift(s:BatDrift,enabled:boolean,forward:number,dt:number,form:BatForm){
  const d=clamp(dt,0,.42),useGlide=enabled&&Math.abs(forward)<.18&&s.glide>0,glide=useGlide?Math.max(0,s.glide-d):0;
  const glideMix=clamp(s.glideMix+(glide>0?d/.23:-d/.29)),blend=ease(glideMix);
  const approach=enabled?clamp(forward,-1,1)*(forward>=0?6.4:2.7):0;
  const goalHeight=BAT_HOVER[form]+(enabled?Math.max(0,forward)*.31:0)-.45*blend;
  const released=enabled&&forward>.28?0:Math.min(1,s.released+d);
  const ordinary=enabled&&Math.abs(forward)<.18&&s.speed>0&&released<.39?2.7:6.1;
  const drag=ordinary+(.48-ordinary)*blend;
  const speed=approach+(s.speed-approach)*Math.exp(-d*drag),height=goalHeight+(s.height-goalHeight)*Math.exp(-d*4.2);
  // A held wing stops the old beat at its current phase, not underneath the open shape.
  const phase=(s.phase+d*(.92+Math.abs(speed)*.24)*(1-blend))%(2*Math.PI);
  return {speed,height,phase,glide,distance:(s.speed+speed)*.5*d,released,glideMix};
}
export function sampleBatDrift(s:BatDrift,form:BatForm,dir:-1|1,turn:number,reduced:boolean){
  const pose=create('hang',form,dir),scale=reduced?.59:1,g=ease(s.glideMix);
  const beat=Math.sin(s.phase)*(form==='robot'?.10:.18)*scale*(1-g);
  pose.flapL=beat-turn*.16*scale*(1-g*.75);pose.flapR=beat+turn*.16*scale*(1-g*.75);
  pose.foldL=.06-.39*g-turn*.11*(1-g*.75);pose.foldR=.06-.39*g+turn*.11*(1-g*.75);
  pose.feet=.15+.37*g;pose.collar=.38*g;pose.digit=.22*g;
  return {articulation:pose,pitch:.19*g*scale,roll:-turn*.13*scale};
}

/** Turn the existing two open membranes (cape for the hovering duelist) against current signed drift.
 * Distance is the analytic integral of the decreasing velocity, so neither forced pose nor FPS creates a jump.
 */
export function sampleBatBrake(u:number,form:BatForm,side:-1|1,reduced:boolean,entry:BatDrift,turn=0){
  const phase=clamp(u),until=.76,span=BAT_DURATION.hang*until,t=clamp(phase/until);
  const initial=clamp(entry.speed,-2.7,6.4),speed=phase>=until?0:initial*(1-ease(t)),distance=phase===0?0:initial*span*(t-t*t*t+.5*t*t*t*t);
  const pose=create('hang',form,side),from=sampleBatDrift(entry,form,side,turn,reduced),
    idle=sampleBatDrift({...entry,speed:0,glideMix:0},form,side,0,reduced);
  const w=seq(phase,.02,.30,.57,.91),to=rise(phase,.64,1);
  const effort=clamp(Math.abs(initial)/5.9), deployed=.24+.40*effort;
  const transition=(x:number,y:number)=>x+(y-x)*to;
  pose.foldL=transition(from.articulation.foldL,idle.articulation.foldL)*(1-w)-deployed*w;
  pose.foldR=transition(from.articulation.foldR,idle.articulation.foldR)*(1-w)-deployed*w;
  pose.flapL=transition(from.articulation.flapL,idle.articulation.flapL)*(1-w)-.26*w;
  pose.flapR=transition(from.articulation.flapR,idle.articulation.flapR)*(1-w)-.26*w;
  pose.feet=transition(from.articulation.feet,.15)*(1-w)+(.32+.20*effort)*w;
  pose.collar=transition(from.articulation.collar,0)*(1-w)+(.31+.21*effort)*w;
  pose.digit=transition(from.articulation.digit,0)*(1-w)+(.21+.30*effort)*w;
  const pitch=from.pitch*(1-rise(phase,.01,.30))-.17*Math.sign(initial)*effort*w*(reduced?.64:1);
  const height=entry.height+(BAT_HOVER[form]-entry.height)*rise(phase,.21,1)+.12*effort*w;
  return {articulation:pose,fwd:distance,sideways:0,deltaHeight:height-entry.height,pitch:phase>=1?0:pitch,
    roll:phase>=1?0:from.roll*(1-rise(phase,.01,.30)),speed,height};
}
export type BatTarget={id:number;x:number;y:number;z:number;alive:boolean;shield?:number};
export function planBatCast(actor:{x:number;z:number;yaw:number;form:BatForm},all:readonly BatTarget[],move:BatMove,side:-1|1,locked?:number|null,manualYaw=0){
  const air=move==='hook'||move==='membrane'||move==='rapier'||move==='orb';
  const hand=move==='membrane'?side*.36:move==='rapier'?-.32:move==='orb'?.50:0;
  const valid=all.filter(d=>d.alive&&Math.hypot(d.x-actor.x,d.z-actor.z)<10.8);
  const ref=actor.form==='robot'?4.6:4.1,rank=(q:BatTarget)=>Math.hypot(q.x-actor.x,q.z-actor.z)+Math.abs(q.y-ref)*1.2;
  const q=locked!==undefined?valid.find(d=>d.id===locked):move==='orb'&&Math.abs(manualYaw)<.04
    ? valid.filter(d=>(d.shield??0)>0).sort((a,b)=>rank(a)-rank(b)||a.id-b.id)[0]
    : air&&move!=='orb'?valid.sort((a,b)=>rank(a)-rank(b)||a.id-b.id)[0]:undefined;
  const theta=q?Math.atan2(q.x-actor.x,q.z-actor.z)-actor.yaw-hand:manualYaw;
  const track=air?clamp(Math.atan2(Math.sin(theta),Math.cos(theta)),-1.1,1.1):0;
  const bearing=q&&move==='orb'?clamp(Math.atan2(Math.sin(theta+hand),Math.cos(theta+hand)),-1.12,1.12):track;
  const travelTrack=move==='orb'?track*.44+bearing*.56:track;
  return {track,travelTrack,lock:locked!==undefined?q?.id:undefined};
}
export function batHeading(yaw:number,track:number,u:number){return yaw+track*rise(u,0,.31);}
export function batWorldTravel(yaw:number,side:number,forward:number){
  return {x:Math.cos(yaw)*side+Math.sin(yaw)*forward,z:-Math.sin(yaw)*side+Math.cos(yaw)*forward};
}

type BatNamedAnchor={key:string;point:BatPoint};
export function batPaths(anchors:readonly BatNamedAnchor[],move:'hook'|'membrane'|'rapier'|'orb'|'earFold'|'cocoon',side:-1|1){
  const seek=(prefix:string,ids:readonly number[])=>ids.flatMap(i=>{
    const value=anchors.find(a=>a.key.startsWith(prefix)&&a.key.endsWith('_'+i));return value?[value.point]:[];
  });
  const t=side<0?'L':'R';
  if(move==='hook')return (['L','R'] as const).map(k=>seek('BatHoverTalonLeg_'+k+'_',[264,275,286,289]));
  if(move==='membrane')return [
    seek('BatGothicCloak_'+t+'_D1_',[76,126,176,206]),
    seek('BatGothicCloak_'+t+'_D2_',[77,127,177,207]),
    seek('BatCountGauntlet_'+t+'_',[165,205,233,239]),
  ];
  if(move==='rapier')return [seek('BatCrimsonRapier_',[170,232,301,349,359])];
  if(move==='orb')return [seek('BatUltrasonicOrb_',[18,26,38,46,58])];
  if(move==='earFold')return [seek('BatRadarEarCrown_',[118,119])];
  return (['L','R'] as const).map(k=>seek('BatGothicCloak_'+k+'_D1_',[101,146,176,206]));
}
