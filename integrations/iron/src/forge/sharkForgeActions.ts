import type {FullForgePartBlueprint} from './forgeAssembly514';

export type SharkForm='vehicle'|'robot';
export type SharkMove='stoop'|'crossfin'|'saw'|'gauntlet'|'crescent'|'bite'|'scissor'|'trim'|'keel'|'weir';
export type SharkPose={kit:'b_shark';move:SharkMove|'swim'|'idle';form:SharkForm; u:number;side:-1|1;
  jaw:number;guard:number;cleave:number;fin:number;sweep:number;gills:number;tail:number;greave:number;head:number;
  aimYaw?:number;aimPitch?:number};
export const SHARK_DURATION:Record<SharkMove,number>={stoop:1.62,crossfin:1.62,saw:1.43,gauntlet:1.54,crescent:1.98,
  bite:1.50,scissor:2.25,trim:1.39,keel:1.17,weir:2.18};
export const SHARK_LABEL:Record<SharkMove,string>={stoop:'探深俯切',crossfin:'双胸鳍刹回',saw:'背锯偏航',
  gauntlet:'颚臂量压',crescent:'尾桨侧航',bite:'鲨齿留痕',scissor:'潜回剪颚',trim:'鳃窗下潜调平',keel:'翻鳍压舷',weir:'双鳃逆流闸'};
export const SHARK_SHOWCASE:readonly SharkMove[]=['stoop','crossfin','crescent'];
const clamp=(x:number,min=0,max=1)=>Math.max(min,Math.min(max,x));
const smooth=(x:number)=>{const t=clamp(x);return t*t*(3-2*t);};
const rise=(u:number,a:number,b:number)=>smooth((u-a)/(b-a));
const band=(u:number,a:number,b:number,c:number,d:number)=>rise(u,a,b)*(1-rise(u,c,d));
const damp=(x:number,y:number,k:number,dt:number)=>y+(x-y)*Math.exp(-k*dt);
const BEATS:Partial<Record<SharkMove,readonly number[]>>={bite:[.61],scissor:[.70],saw:[.56],gauntlet:[.63],trim:[.58]};

export function gateSharkMove(move:SharkMove,form:SharkForm,underwater:boolean,transform:boolean,liveMark:boolean){
  if(!underwater)return '巨鲨需在原深海水域';
  if(transform)return '等巨鲨形态转换完成';
  if((move==='saw'||move==='gauntlet')&&form!=='robot')return '此机构只在人形展开';
  if((move==='bite'||move==='scissor')&&form!=='vehicle')return '先主动切回完整鲨颚';
  if(move==='scissor'&&!liveMark)return '先用 R 实际咬中留下追痕';
  return null;
}
export function advanceSharkMove(clock:number,dt:number,move:SharkMove,mask:number){
  const time=SHARK_DURATION[move],next=clock+clamp(dt,0,.12),beats=BEATS[move]??[];
  for(let i=0;i<beats.length;i++)if(!(mask&(1<<i))&&next>=beats[i]*time)
    return {clock:beats[i]*time,u:beats[i],beat:i,bit:1<<i};
  return {clock:next,u:next/time,beat:null,bit:0};
}
export const SHARK_NEUTRAL_DEPTH=1.06;
export function sampleSharkMove(move:SharkMove,u:number,form:SharkForm,side:-1|1=-1,reduced=false){
  const t=clamp(u),robot=form==='robot',trim=reduced?.64:1;
  const c:SharkPose={kit:'b_shark',move,form,u:t,side,jaw:.05,guard:0,cleave:0,fin:0,sweep:0,gills:0,tail:0,greave:0,head:0};
  let height=0,travel=0,lateral=0,pitch=0,roll=0,yaw=0;
  if(move==='stoop'){
    const dip=band(t,.08,.39,.52,.88),recover=band(t,.48,.67,.78,.98);
    c.fin=-.56*dip+.48*recover;c.head=.31*dip;c.tail=side*(.61*dip-.46*recover);
    c.greave=.75*dip;c.guard=-.25*dip;
    height=-.75*dip;travel=3.6*rise(t,.14,.72);
    pitch=(.29*dip-.18*recover)*trim;
  }else if(move==='crossfin'){
    const open=band(t,.04,.26,.57,.96);
    c.fin=1.06*open;c.sweep=-.79*open;c.tail=side*.15*open;c.greave=-.62*open;
    c.guard=-.35*open;c.cleave=-.48*open;c.gills=.20*open;c.head=-.23*open;
    pitch=-.17*open*trim;roll=side*.08*open*trim;height=.21*open;travel=.42*rise(t,.04,.28);
  }else if(move==='saw'){
    const teeth=band(t,.22,.45,.59,.87),prep=band(t,.03,.18,.30,.42);
    c.cleave=-.33*prep+teeth;c.guard=-.44*teeth;c.tail=.19*prep;
    c.fin=.37*teeth;c.sweep=side*.44*teeth;c.greave=.22*teeth;
    roll=-.14*teeth*trim;travel=2.50*rise(t,.33,.56);
    lateral=-.75*rise(t,.31,.52);
  }else if(move==='gauntlet'){
    const extend=band(t,.08,.39,.74,.98),snap=band(t,.12,.28,.43,.62);
    c.guard=extend;c.jaw=.52*snap+.012;c.cleave=-.12*extend;
    c.fin=-.26*extend;c.tail=side*.22*extend;c.greave=-.34*extend;
    roll=-.09*extend*trim;travel=2.88*rise(t,.39,.63);lateral=-.59*rise(t,.37,.61);height=-.14*extend;
  }else if(move==='crescent'){
    const bend=band(t,.12,.34,.48,.70),push=band(t,.37,.57,.79,.98);
    c.tail=side*(1.10*bend-.76*push);c.sweep=side*(.44*bend-.38*push);c.fin=-.34*bend;
    c.greave=(robot?.66:.27)*push;c.head=side*.35*bend;
    roll=-side*.28*bend*trim;yaw=side*.62*rise(t,.22,.77);
    travel=3.0*rise(t,.16,.81);lateral=side*2.73*rise(t,.23,.76);
  }else if(move==='bite'){
    const flinch=band(t,.09,.33,.51,.62),snap=band(t,.39,.59,.65,.94);
    c.jaw=.42*flinch+.015;c.head=-.27*snap;c.fin=-.46*flinch;c.sweep=-.31*snap;
    c.tail=.48*(flinch-.72*snap);c.greave=.21*snap;
    travel=3.32*rise(t,.40,.61);lateral=side*.48*rise(t,.37,.62);height=.18*snap;
    pitch=-.09*snap*trim;
  }else if(move==='scissor'){
    const coil=band(t,.04,.25,.40,.56),shear=band(t,.42,.64,.74,.93);
    c.jaw=.08+.35*band(t,.39,.53,.58,.695);c.tail=side*(1.20*coil-.93*shear);
    c.fin=.81*coil-.53*shear;c.sweep=side*(.61*coil-.52*shear);c.head=.31*coil-.26*shear;
    c.gills=.48*coil;c.greave=.34*coil;
    height=-.62*coil+.12*shear;travel=-.46*rise(t,.07,.32)+4.72*rise(t,.45,.70);
    lateral=side*(1.45*rise(t,.15,.46)-.77*rise(t,.51,.70));yaw=side*.31*band(t,.06,.33,.49,.68);
    pitch=(.18*coil-.07*shear)*trim;roll=side*.21*coil*trim;
  }else if(move==='trim'){
    const flow=band(t,.05,.31,.67,.96);
    c.gills=.96*flow;c.fin=-.43*flow;c.head=.20*flow;c.tail=side*.32*flow;
    c.greave=.28*flow;c.cleave=-.15*flow;c.guard=-.22*flow;
    pitch=.16*flow*trim;height=-.41*flow;travel=.49*rise(t,.10,.51);
  }else if(move==='keel'){
    const tuck=band(t,.03,.22,.43,.84),release=band(t,.39,.60,.79,.98);
    c.fin=.66*tuck;c.sweep=-side*.61*tuck;c.tail=side*.68*release;c.greave=.62*tuck;
    c.guard=-.36*tuck;c.cleave=-.35*tuck;c.head=.17*tuck;
    height=-.38*tuck;roll=side*.36*tuck*trim;pitch=.13*tuck*trim;
    travel=.51*rise(t,.14,.47);
  }else if(move==='weir'){
    const spread=band(t,.06,.32,.76,.96),settle=band(t,.43,.62,.82,.99);
    c.gills=1.20*spread;c.fin=.88*spread;c.sweep=-side*.62*spread;c.tail=side*(.37*spread-.53*settle);
    c.jaw=.20*spread+.05;c.guard=-.37*spread;c.cleave=-.55*spread;c.greave=-.30*spread;
    roll=-side*.24*spread*trim;height=.34*spread;pitch=-.05*spread*trim;
  }
  return {articulation:c,height,travel,lateral,pitch,roll,yaw};
}

export type SharkSwim={speed:number;depth:number;phase:number;thrust:number;trim:number;steer:number};
export const initialSharkSwim=():SharkSwim=>({speed:0,depth:SHARK_NEUTRAL_DEPTH,phase:0,thrust:0,trim:0,steer:0});
export const markSharkTrim=(s:SharkSwim)=>({...s,trim:4.25});
export const pumpSharkTail=(s:SharkSwim,live:boolean,forward:number)=>
  live&&s.speed>=2.1&&forward>0&&s.thrust<=.001?{...s,thrust:.88}:s;
export function stepSharkSwim(s:SharkSwim,live:boolean,forward:number,turn:number,dt:number,form:SharkForm){
  dt=clamp(dt,0,.12);
  const thrust=live?Math.max(0,s.thrust-dt):0,trim=Math.max(0,s.trim-dt);
  const input=live?clamp(forward,-1,1):0;
  const target=input*(input<0?2.45:form==='robot'?5.15:6.6)+(thrust>0&&input>.0?3.55:0);
  const speed=damp(s.speed,target,input===0?2.1:4.6,dt);
  const depth=damp(s.depth,(trim>0?.67:SHARK_NEUTRAL_DEPTH)+(input>0? .10*input:0),3.25,dt);
  const phase=(s.phase+dt*(live?1.9+Math.abs(speed)*.55:1.2))%(2*Math.PI);
  return {speed,depth,phase,thrust,trim,steer:damp(s.steer,live?turn:0,6.7,dt),travel:speed*dt};
}
export function sampleSharkSwim(s:SharkSwim,form:SharkForm,reduced=false){
  const m=Math.min(1,Math.abs(s.speed)/5.3),surge=s.thrust>0?Math.sin(clamp(s.thrust/.88)*Math.PI):0;
  const c:SharkPose={kit:'b_shark',move:m>.025?'swim':'idle',form,u:0,side:s.steer<0?-1:1,jaw:.055,
    guard:0,cleave:0,fin:.10-.37*surge,gills:.16+(s.trim>0?.33:0),
    sweep:s.steer*.56,tail:Math.sin(s.phase)*(m*.54+.15+surge*.56),greave:.41*m+surge*.28,head:-.08*m};
  return {articulation:c,height:s.depth,pitch:.09*m*(s.trim>0?1:-.7),roll:-s.steer*m*(reduced?.09:.18)};
}
export function sharkHeading(yaw:number,steer:number,dt:number){
  const v=yaw+steer*1.01*clamp(dt,0,.12);return Math.atan2(Math.sin(v),Math.cos(v));
}
export function sharkWorldTravel(yaw:number,right:number,forward:number){
  return {x:Math.cos(yaw)*right+Math.sin(yaw)*forward,z:Math.cos(yaw)*forward-Math.sin(yaw)*right};
}
export function selectSharkTrack(actor:{x:number;z:number;yaw:number},target:{x:number;z:number}|null,span=1.45){
  if(!target)return 0;
  const raw=Math.atan2(target.x-actor.x,target.z-actor.z)-actor.yaw;
  return clamp(Math.atan2(Math.sin(raw),Math.cos(raw)),-span,span);
}
export function sharkActionHeading(yaw:number,track:number,move:SharkMove,u:number){
  return yaw+track*(move==='scissor'?rise(u,.13,.60):rise(u,.06,.38));
}

type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export function applySharkForgePart(c:SharkPose,spec:FullForgePartBlueprint,x:number,y:number,z:number,out:Delta){
  if(spec.beastAnim?.gait!=='cetacean_swim')return false;
  const n=spec.name,specAnim=spec.beastAnim,robot=c.form==='robot',seg=specAnim.segU;
  const rigid=(px:number,py:number,pz:number,rp:number,ry:number,rz:number)=>{
    const co=Math.cos(rp),si=Math.sin(rp),cy=Math.cos(ry),sy=Math.sin(ry),cr=Math.cos(rz),sr=Math.sin(rz);
    const dy=y-py,dz=z-pz,xx=x-px;
    const y1=dy*co-dz*si,z1=dy*si+dz*co,x2=xx*cy+z1*sy;
    out.x=px+x2*cr-y1*sr;out.y=py+x2*sr+y1*cr;out.z=pz-xx*sy+z1*cy;
    out.rx+=rp;out.ry+=ry;out.rz+=rz;
  };
  if(n.startsWith('SharkBiteJaw_')||n.startsWith('SharkUpperMaxilla_')){
    const lower=n.startsWith('SharkBiteJaw_');
    if(!robot){
      const hinge=2.18+Math.cos(Math.PI*.46)*.92;
      rigid(0,1.56,hinge,c.head*.38+(lower?c.jaw:0),0,0);
    }else{
      rigid(1.34,lower?2.90:3.29,.72,(lower?c.jaw:0)-.60*c.guard+(c.aimPitch??0)*c.guard,
        -.12*c.guard+(c.aimYaw??0)*c.guard,-.14*c.guard);
      out.z+=.60*c.guard;out.x-=.32*c.guard;out.y+=.27*c.guard;
    }
    return true;
  }
  if(n.startsWith('SharkAbyssalHelm_')){
    if(!robot)rigid(0,1.56,2.18+Math.cos(Math.PI*.46)*.92,c.head*.38,0,0);
    return true;
  }
  if(n.startsWith('SharkPectoralHydroWing_')){
    const s=specAnim.side<0?-1:1;
    rigid(s*(robot?.46:.72),robot?4.24:1.24,robot?-.46:.85,
      -.30*c.fin,s*.56*c.fin+.30*c.sweep,s*(robot?.73:.52)*c.fin+.36*c.sweep);
    return true;
  }
  if(n.startsWith('SharkCaudalFin_')){
    if(!robot){rigid(0,1.54,-2.25,.12*c.fin,.58*c.tail,0);out.x+=.46*c.tail;}
    else{
      const s=Number(n.slice('SharkCaudalFin_'.length))%2===0?-1:1;
      rigid(s*.37,3.28,-.56,.24*c.greave,.09*c.tail,s*.31*c.greave);
    }
    return true;
  }
  if(n.startsWith('SharkAbyssalGreave_')){
    const s=n.startsWith('SharkAbyssalGreave_L')?-1:1;
    if(!robot){
      const w=smooth((seg-.20)/.40);
      out.x+=.48*c.tail*w;out.ry+=.52*c.tail*w;
    }
    else rigid(s*.74,2.63,0,.32*c.greave,.08*c.sweep,s*.09*c.greave);
    return true;
  }
  if(n.startsWith('SharkSawCleaver_')){
    if(robot){
      rigid(-1.29,3.07,.40,-.48*c.cleave,.83*c.cleave, -.49*c.cleave);
      const idx=Number(n.slice('SharkSawCleaver_'.length));
      out.z+=.94*c.cleave;out.y-=.14*c.cleave;out.x-=.15*c.cleave;
      out.y+=.17*(1-smooth(idx/67));
      const mount=1-smooth(idx/56);
      if(c.move==='saw'){
        // Correct the physical saw hilt at the remeasured left-forearm socket. Distal contact edges stay unchanged.
        const grip=mount*Math.max(0,c.cleave);
        out.x-=.047*grip;out.y-=.012*grip;out.z-=.070*grip;
      }
      if(c.move==='gauntlet'){
        const folded=smooth(idx/115)*c.guard;
        out.z-=.33*folded;out.y-=.20*folded;
        out.x-=.003*mount*c.guard;out.y+=.066*mount*c.guard;out.z-=.174*mount*c.guard;
      }
    }else{out.ry+=c.tail*.14;out.rx+=.10*c.fin;}
    return true;
  }
  if(n.startsWith('SharkBerserkerArm_')){
    if(robot){
      const isRight=Number(n.slice('SharkBerserkerArm_'.length))>=130;
      const f=isRight?c.guard:c.cleave;
      const k=smooth(seg);
      if(isRight){
        // The original lower arm reaches the physical crusher hinge. Keep the upper socket at rest.
        out.y-=.48*k;out.z+=.51*k;
      }
      out.x+=(isRight?-.31:-.18)*f*k;out.y+=(isRight?.27:-.19)*f*k;out.z+=(isRight?.66:.97)*f*k;
      if(!isRight&&c.move==='gauntlet'){out.z-=.35*c.guard*k;out.y-=.19*c.guard*k;}
      out.rx-=.35*f*k;out.ry+=(isRight?-.13:.46)*f*k;
    }
    return true;
  }
  if(n.startsWith('SharkAbyssalGillHull_')){
    const idx=Math.floor(Number(n.slice('SharkAbyssalGillHull_'.length))/2),row=Math.floor(idx/12),col=idx%12;
    const gill=row>=2&&row<=5&&col>=4&&col<=7;
    if(gill){
      const s=specAnim.side<0?-1:1,active=c.move==='weir'?1:c.gills;
      const delay=(row-2)*.052+(s===c.side?0:.15);
      const opening=c.move==='trim'?c.gills*1.16*band(c.u,.12+delay,.31+delay,.53+delay,.70+delay):c.gills;
      out.x+=s*(robot?.19:.24)*opening;out.y+=.045*opening*(col-5);
      out.z+=(robot?.28:-.15)*opening*(.68+.32*active);out.ry+=s*(c.move==='trim'?.69:.45)*opening;
      if(robot&&c.move==='weir'){
        const shutter=smooth((row-2)/3)*c.gills;
        // The existing rows unfold edge-first: their top rail remains mounted, lower louvers form the near-water outlet.
        out.y-=1.26*shutter;out.z+=1.10*shutter;
        out.rx+=.35*shutter;
      }
    }
    return true;
  }
  return false;
}

export function sharkCastTrack(actor:{x:number;z:number;yaw:number},target:{x:number;z:number}|null,move:SharkMove){
  if(move==='gauntlet'&&target){
    const arm=sharkWorldTravel(actor.yaw,1.28,.34);
    return selectSharkTrack(actor,{x:target.x-arm.x,z:target.z-arm.z},1.10);
  }
  return selectSharkTrack(actor,target,move==='scissor'?1.55:move==='saw'?.53:.66);
}

export function limitSharkDiveHeight(move:SharkMove,height:number,depth:number){
  // In trim already near the seabed, use the shorter downstroke; do not invert it into an ascent.
  const budget=move==='keel'?Math.max(0,depth-.55):move==='stoop'?Math.max(0,depth-.29):Infinity;
  return Math.max(height,-budget);
}
