import type {FullForgePartBlueprint} from './forgeAssembly514';

export type ScorpionForm='vehicle'|'robot';
export type ScorpionMove='tripod'|'sill'|'ratchet'|'needleLock'|'sidestep'|'probe'|'dropPin'|'ventFan'|'roof'|'rebound';
export type ScorpionPoint=[number,number,number];
type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export type ScorpionPose={
  kit:'b_scorpion';form:ScorpionForm;move:ScorpionMove;side:-1|1;tailDown:number;tailAhead:number;
  tailSweep:number;pincer:number;clawYaw:number;legLift:number;legCycle:number;ribFlare:number;head:number;padBias?:readonly number[];bodyLoad?:number;archBrace?:number;palpBrace?:number;frontBrace?:number;rearBrace?:number;leadArm?:number;stepX?:number;stepZ?:number;stepCarry?:number;
};
export const SCORPION_DURATION:Record<ScorpionMove,number>={
  tripod:1.45,sill:1.56,ratchet:1.37,needleLock:1.9,sidestep:1.59,probe:1.58,dropPin:2.14,ventFan:1.52,roof:1.33,rebound:1.98,
};
export const SCORPION_NAME:Record<ScorpionMove,string>={
  tripod:'斜足接地换步',sill:'低伏架壳',ratchet:'锯螯改道',needleLock:'高架压针',sidestep:'交错横步',
  probe:'弧针触探',dropPin:'倒弧钉落',ventFan:'腹梳测地',roof:'双螯檐护',rebound:'尾架回弹',
};
export const SCORPION_SHOWCASE:ScorpionMove[]=['tripod','sill','sidestep'];
const beats:Partial<Record<ScorpionMove,number>>={ratchet:.54,needleLock:.66,probe:.58,dropPin:.64,ventFan:.55,rebound:.75};
const clamp=(x:number,l=0,h=1)=>Math.max(l,Math.min(h,x));
const smooth=(n:number)=>{const x=clamp(n);return x*x*(3-2*x);};
const rise=(u:number,a:number,b:number)=>smooth((u-a)/(b-a));
const hold=(u:number,a:number,b:number,c:number,d:number)=>rise(u,a,b)*(1-rise(u,c,d));
export const scorpionBeat=(move:ScorpionMove)=>beats[move]??null;
export function advanceScorpionMove(old:number,dt:number,move:ScorpionMove,contactShown:boolean){
  const d=SCORPION_DURATION[move],next=old+Math.max(0,dt),beat=scorpionBeat(move);
  if(beat!==null&&!contactShown&&next>=d*beat)
    return {clock:d*beat,u:beat,hit:true,done:false};
  return {clock:next,u:clamp(next/d),hit:false,done:next>=d};
}
export function gateScorpionMove(move:ScorpionMove,form:ScorpionForm,transforming:boolean){
  if(transforming)return '等蝎型变形完成';
  if(move==='ventFan'&&form!=='vehicle')return '切回蝎形才能展腹梳';
  if(move==='rebound'&&form!=='robot')return '尾架回弹需要打开机甲尾架';
  if(move==='needleLock'&&form!=='robot')return '高架压针需要机甲形态';
  if((move==='probe'||move==='dropPin')&&form!=='vehicle')return '切回八足蝎形再触探/钉落';
  return null;
}
/** The tail moves down its own sagittal curve; no area shock, detached needle or horizontal whip. */
export function sampleScorpionFrame(move:ScorpionMove,phase:number,form:ScorpionForm,side:-1|1=1,reduced=false){
  const u=clamp(phase),gain=reduced?.66:1;
  const pose:ScorpionPose={kit:'b_scorpion',form,move,side,tailDown:0,tailAhead:0,tailSweep:0,pincer:0,clawYaw:0,
    legLift:0,legCycle:0,ribFlare:0,head:0};
  let lateral=0,forward=0,pitch=0,roll=0,bob=0;
  switch(move){
    case 'tripod':{
      const place=rise(u,.10,.79),weight=hold(u,.02,.22,.68,.97);
      pose.legLift=.24*weight;pose.legCycle=4.0*Math.PI*place;
      pose.stepX=side*.33;pose.stepZ=.26;pose.stepCarry=weight;
      lateral=side*.66*place;forward=.52*place;pose.tailDown=.38*weight;roll=side*.025*weight*gain;pose.leadArm=.27*hold(u,.08,.29,.57,.84);
      break;}
    case 'sill':{
      const low=hold(u,.10,.49,.73,.98);pose.pincer=.14*low;pose.clawYaw=.42*low;
      pose.tailAhead=-.25*low;pose.tailDown=.30*low;pose.ribFlare=.34*low;
      pose.rearBrace=.51*hold(u,.05,.26,.76,.99);
      pose.frontBrace=.47*hold(u,.27,.51,.68,.96);
      pitch=.022*low*gain;pose.bodyLoad=.144*low;bob=0;break;}
    case 'sidestep':{
      const w=hold(u,.03,.24,.74,.99),place=rise(u,.08,.89);
      pose.legLift=.32*w;pose.legCycle=6*Math.PI*place;pose.stepX=side*1.24/3;pose.stepZ=-.23/3;pose.stepCarry=w;pose.tailSweep=-.31*w;
      lateral=side*1.24*place;forward=-.23*place;roll=side*.04*w*gain;break;}
    case 'probe':{
      const reach=hold(u,.18,.57,.64,.98),load=hold(u,0,.22,.32,.54);
      pose.tailDown=1.26*reach-.25*load;pose.tailAhead=3.1*reach;
      pose.pincer=.08*reach;pose.clawYaw=-.18*reach;pose.head=.14*load;
      const stride=rise(u,.14,.56),walk=hold(u,.15,.24,.48,.57);
      pose.legLift=.17*walk;pose.legCycle=6*Math.PI*stride;pose.stepZ=2.35/3;pose.stepCarry=walk;
      forward=2.35*stride;break;}
    case 'dropPin':{
      const reach=hold(u,.33,.64,.70,.95),load=hold(u,.03,.27,.41,.64);
      pose.tailDown=1.69*reach-.87*load;pose.tailAhead=3.18*reach-.60*load;
      pose.tailSweep=.11*load;pose.clawYaw=.38*hold(u,.18,.49,.75,.98);pose.ribFlare=.48*load;
      pitch=-.022*load*gain;
      const stride=rise(u,.33,.62),walk=hold(u,.26,.37,.50,.60);
      pose.legLift=.19*walk;pose.legCycle=8*Math.PI*stride;pose.stepZ=3.06/4;pose.stepCarry=walk;
      forward=3.06*stride;break;}
    case 'ratchet':{
      const open=hold(u,.10,.28,.39,.64),rake=hold(u,.22,.54,.63,.95);
      pose.pincer=.98*rake;pose.clawYaw=.59*open-.47*rake;
      pose.tailSweep=.34*rake;pose.tailAhead=-.27*rake;lateral=side*.34*rise(u,.21,.64);
      forward=.48*rise(u,.18,.57);break;}
    case 'needleLock':{
      const reach=hold(u,.19,.66,.73,.97);pose.tailAhead=2.85*reach;pose.tailDown=3.6*reach;
      pose.clawYaw=.2*reach;pose.head=.12*reach;pose.ribFlare=.40*reach;
      const stride=rise(u,.25,.65),walk=hold(u,.24,.36,.49,.62);
      pose.legLift=.15*walk;pose.legCycle=6*Math.PI*stride;pose.stepZ=2.15/3;pose.stepCarry=walk;
      forward=2.15*stride;break;}
    case 'ventFan':{
      const w=hold(u,.08,.49,.72,.96);pose.ribFlare=.68*w;pose.tailAhead=-.91*w;pose.tailDown=-.29*w;
      pose.head=-.18*w;break;}
    case 'roof':{
      const w=hold(u,.04,.32,.70,.95);pose.pincer=.13*w;pose.clawYaw=-.21*w;
      pose.ribFlare=.22*w;pose.head=-.21*w;pose.tailDown=.20*w;break;}
    case 'rebound':{
      const load=hold(u,.02,.36,.46,.72),drive=hold(u,.43,.75,.81,.98);
      pose.tailDown=(form==='robot'?2.65:.94)*load+(form==='robot'?1.36:.14)*drive;
      pose.tailAhead=-.68*load+2.03*drive;pose.tailSweep=.72*drive;
      pose.ribFlare=.52*drive;pose.legLift=.17*load;pose.legCycle=8*u;
      forward=2.40*rise(u,.45,.75);lateral=side*.54*rise(u,.46,.75);break;}
  }
  return {articulation:pose,lateral,forward,pitch,roll,bob};
}
const gaitPhase=(radians:number)=>((radians/(2*Math.PI))%1+1)%1;
const footPath=(p:number)=>p<.5?-.25+.5*smooth(2*p):.75-p;
const ordinal=(n:string)=>Number(n.slice(n.lastIndexOf('_')+1));
export function applyScorpionForgePart(q:ScorpionPose,p:FullForgePartBlueprint,px:number,py:number,pz:number,o:Delta){
  const n=p.name,a=p.beastAnim;
  if(n.startsWith('ScorpTailSeg_')||n.startsWith('ScorpPlasmaStinger_')){
    const s=a?.segU??0,w=s*s*s,idx=ordinal(n);
    if(q.form==='robot'&&n.startsWith('ScorpPlasmaStinger_')){
      // Proximal seam correction for the loaded fold; distal physical contact nodes stay exact.
      const seat=(1-rise(idx,343,396))*clamp(q.tailDown/3.6);
      o.y+=.34*seat;o.z+=.29*seat;
    }
    const arch=q.archBrace??0;
    if(arch>0&&s<.86){const t=Math.min(1,s/.86);o.y+=arch*Math.sin(Math.PI*t)**2;o.z-=arch*.43*Math.sin(Math.PI*t)**2;}
    o.x+=q.side*q.tailSweep*w;
    o.y-=q.tailDown*w;
    o.z+=q.tailAhead*w;
    o.rx+=q.tailDown*.21*s*s;o.ry+=q.side*q.tailSweep*.4*s*s;
    return true;
  }
  if(n.startsWith('ScorpRibSpikeLeg_')&&a){
    const s=a.segU;
    if(q.form==='robot'){
      o.x+=a.side*q.ribFlare*.36*s*s;o.rz-=a.side*q.ribFlare*.29*s;
    }else{
      const alternate=((a.limbIndex+(a.side===1?1:0))%2)===0?1:-1;
      const cycle=q.legCycle+alternate*Math.PI*.5;
      const w=s*s;
      o.y+=(q.padBias?.[2*a.limbIndex+(a.side>0?1:0)]??0)*rise(s,.40,1);
      if(q.legLift>0){
        const phase=gaitPhase(cycle),offset=footPath(phase)*(q.stepCarry??1);
        o.y+=q.legLift*Math.max(0,Math.sin(cycle))*w;
        o.x+=(q.stepX??0)*offset*w;
        o.z+=(q.stepZ??0)*offset*w;
      }
      const stance=a.limbIndex<2?(q.frontBrace??0):(q.rearBrace??0), inFront=a.limbIndex<2?1:-1;
      o.x+=a.side*(q.ribFlare*.21+stance*.41)*w;o.z+=inFront*stance*.42*w;
      o.rz-=a.side*(q.ribFlare*.10+stance*.17)*s;
    }
    return true;
  }
  if(n.startsWith('ScorpHeavyStanceLeg_')&&q.form==='vehicle'&&q.move==='ventFan'){
    const i=ordinal(n);
    if(i<64){const w=q.ribFlare*rise(i,10,56);
      o.x+=(i%2===0?-1:1)*.37*w;o.y-=.10*w;o.z+=.59*w;o.rz+=(i%2===0?-1:1)*.38*w;}
    return true;
  }
  if(n.startsWith('ScorpHeavyStanceLeg_')&&q.form==='robot'){
    const i=ordinal(n),s=clamp((Math.floor(i/2)-30)/100),side=i%2===0?-1:1;
    o.y+=(q.padBias?.[i%2]??0)*rise(i,300,514);
    if(q.legLift>0){
      const phase=q.legCycle+side*Math.PI*.5,offset=footPath(gaitPhase(phase))*(q.stepCarry??1);
      o.y+=q.legLift*Math.max(0,Math.sin(phase))*s*s;
      o.x+=(q.stepX??0)*offset*s*s;o.z+=(q.stepZ??0)*offset*s*s;
    }
    return true;
  }
  if((n.startsWith('ScorpPincerArm_')||n.startsWith('ScorpRotatingCrusherJaw_'))&&a){
    const core=q.move==='ratchet'&&a.side!==q.side?.23:1;
    const s=a.segU, w=s*s;
    if(q.move==='roof'){
      const rotation=(q.form==='robot'?.59:-.63)*clamp(q.pincer/.13);
      const [y,z]=q.form==='robot'?[4.18,.04]:[a.pivot?.[1]??.84,a.pivot?.[2]??.86];
      const dy=py-y,dz=pz-z,c=Math.cos(rotation),sn=Math.sin(rotation);
      o.y=y+c*dy-sn*dz;o.z=z+sn*dy+c*dz;o.rx+=rotation;
    }else if(q.leadArm&&a.side===q.side){
      const rot=-q.leadArm,[y,z]=q.form==='robot'?[4.18,.04]:[a.pivot[1],a.pivot[2]];
      const dy=py-y,dz=pz-z,c=Math.cos(rot),sn=Math.sin(rot);
      o.y=y+c*dy-sn*dz;o.z=z+sn*dy+c*dz;o.rx+=rot;
    }else if(q.palpBrace){
      const rot=a.side*q.palpBrace;
      const [x,z]=q.form==='robot'?[a.side*1.18,.04]:[a.pivot[0],a.pivot[2]];
      const dx=px-x,dz=pz-z,c=Math.cos(rot),sn=Math.sin(rot);
      o.x=x+c*dx+sn*dz;o.z=z-sn*dx+c*dz;o.ry+=rot;
    }
    o.x+=a.side*q.clawYaw*w*.67*core;
    o.z+=q.pincer*w*.37*core;
    o.y+=(q.move==='roof'?.72:q.move==='ratchet'?(q.form==='robot'?-.13:.58):.08)*q.pincer*w*core;
    if(q.move==='roof')o.y-=q.clawYaw*w*.78;
    o.ry+=a.side*q.clawYaw*s*.35*core;
    o.rx-=q.pincer*s*.22*core;
    if(q.move==='ratchet'&&a.side===q.side&&n.startsWith('ScorpRotatingCrusherJaw_')){
      const inner=Math.floor(ordinal(n)/2)%2===0;
      o.rz+=(inner?-1:1)*a.side*q.pincer*.28*w;
    }
    return true;
  }
  if(n.startsWith('ScorpBallisticCarapace_')){o.y-=q.bodyLoad??0;return true;}
  if(n.startsWith('ScorpCompoundEyeHelm_')||n.startsWith('ScorpHelmMandible_')){
    o.rx+=q.head;return true;
  }
  return false;
}

export type ScorpionGait={speed:number;phase:number;fold:number;offset:number;distance:number};
export const initialScorpionGait=():ScorpionGait=>({speed:0,phase:0,fold:0,offset:0,distance:0});
export function swapScorpionDiagonal(gait:ScorpionGait,enabled:boolean){
  return enabled&&Math.abs(gait.speed)>.45&&gait.fold<=0?{...gait,fold:.46}:gait;
}
export function stepScorpionGait(g:ScorpionGait,enabled:boolean,input:number,dt:number){
  const h=clamp(dt,0,.42),fold=Math.max(0,g.fold-h),goal=enabled?clamp(input,-1,1)*3.8:0;
  const speed=goal+(g.speed-goal)*Math.exp(-h*6),distance=(g.speed+speed)*.5*h;
  return {speed,phase:g.phase+Math.abs(distance)*8.2,fold,offset:g.offset+Math.PI*(g.fold-fold)/.46,distance};
}
export function sampleScorpionGait(g:ScorpionGait,form:ScorpionForm,side:-1|1){
  const pose=sampleScorpionFrame('tripod',0,form,side).articulation;
  pose.legCycle=g.phase+g.offset;pose.legLift=.22*clamp(Math.abs(g.speed)/3.8);
  // J uses a diagonal travel base; ordinary L/B uses a true longitudinal treadmill only.
  pose.stepX=0;pose.stepZ=Math.sign(g.speed)*2*Math.PI/8.2;pose.stepCarry=smooth(Math.abs(g.speed)/.70);
  if(g.fold>0){const cross=Math.sin(Math.PI*g.fold/.46);pose.legLift*=1-.52*cross;pose.ribFlare=.52*cross;pose.tailAhead=-.45*cross;}
  return pose;
}
export function scorpionGroundSupport(form:ScorpionForm,pads:readonly number[],floor:number){
  if(!Number.isFinite(floor))return null;
  const needed=form==='robot'?2:8;
  if(pads.length<needed||!pads.slice(0,needed).every(Number.isFinite))return null;
  const dy=.016-floor,contacts=pads.slice(0,needed).filter(y=>y+dy>=0&&y+dy<.095).length;
  return {dy,contacts,ready:contacts>=(form==='robot'?2:4)};
}

/** Closed-loop distal offsets keep intended planted groups close to the measured ground, not to bone proxy origins. */
export function refineScorpionPads(pose:ScorpionPose,pads:readonly number[],dy:number,previous:readonly number[]){
  const robot=pose.form==='robot';
  return Array.from({length:robot?2:8},(_,i)=>{
    const side=i%2===1?1:-1,alternate=((Math.floor(i/2)+(side===1?1:0))%2)===0?1:-1;
    const swing=pose.legLift*Math.max(0,Math.sin(pose.legCycle+(robot?side:alternate)*Math.PI*.5));
    const current=pads[i]+dy;
    return Number.isFinite(current)?clamp((previous[i]??0)+(.022+swing-current)*.68,-.30,.21):0;
  });
}

export type ScorpionTarget={id:number;x:number;y:number;z:number;alive:boolean};
export function planScorpionCast(actor:{x:number;z:number;yaw:number;form:ScorpionForm},
    enemies:readonly ScorpionTarget[],move:ScorpionMove,side:-1|1,locked?:number|null,manualYaw=0){
  const candidates=enemies.filter(d=>d.alive&&Math.hypot(d.x-actor.x,d.z-actor.z)<8.7);
  const desiredY=move==='rebound'?(actor.form==='robot'?4.35:2.8):move==='ratchet'?(actor.form==='robot'?2.8:1.58):1.72;
  const score=(d:ScorpionTarget)=>Math.hypot(d.x-actor.x,d.z-actor.z)+Math.abs(d.y-desiredY)*1.3;
  const wanted=locked!==undefined?candidates.find(d=>d.id===locked):move==='probe'||move==='dropPin'||move==='ratchet'||move==='rebound'
    ? candidates.sort((a,b)=>score(a)-score(b)||a.id-b.id)[0]:undefined;
  const wrap=(v:number)=>Math.atan2(Math.sin(v),Math.cos(v));
  const hand=move==='ratchet'?side*(actor.form==='robot'?.51:.26):move==='rebound'?side*.21:0;
  return {track:wanted?clamp(wrap(Math.atan2(wanted.x-actor.x,wanted.z-actor.z)-actor.yaw-hand),-1.12,1.12)
    :move==='needleLock'?clamp(manualYaw,-.72,.72):0,wanted:wanted?.id};
}
export function scorpionWorldTravel(yaw:number,x:number,z:number){
  return {x:Math.cos(yaw)*x+Math.sin(yaw)*z,z:-Math.sin(yaw)*x+Math.cos(yaw)*z};
}
export function scorpionActionHeading(yaw:number,track:number,phase:number){
  return yaw+track*rise(phase,0,.32);
}
