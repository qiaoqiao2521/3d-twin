import type {FullForgePartBlueprint} from './forgeAssembly514';

export type FalconForm='vehicle'|'robot';
export type FalconForgeMove='launch'|'recover'|'bank'|'rake'|'shear'|'feather'|'survey'|'thermal'|'brake'|'wake';
export type FalconForgePose={kit:'cyber_falcon';move:FalconForgeMove|'cruise'|'deck';form:FalconForm;
  flap:number;fold:number;wrist?:number;optic?:number;tail:number;talon:number;bank:number;u:number;side:-1|1;deck?:number;probeGround?:boolean;toeBias?:readonly[number,number]};
export const FALCON_MOVE_TIME:Record<FalconForgeMove,number>={launch:1.91,recover:2.08,bank:1.78,rake:1.52,shear:2.22,feather:1.37,survey:1.40,thermal:1.80,brake:1.17,wake:2.12};
export const FALCON_MOVE_NAME:Record<FalconForgeMove,string>={launch:'双扑离台',recover:'收翼落台',bank:'异翼折返',rake:'垂爪掠取',shear:'双翼分流切',feather:'单腕截弹',survey:'双目测绘',thermal:'盘翼借升',brake:'抱翼卸速',wake:'测绘尾流'};
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(x:number)=>{const t=clamp(x);return t*t*(3-2*t);};
const rise=(u:number,a:number,b:number)=>smooth((u-a)/(b-a));
const band=(u:number,a:number,b:number,c:number,d:number)=>rise(u,a,b)*(1-rise(u,c,d));
const damp=(x:number,y:number,k:number,dt:number)=>y+(x-y)*Math.exp(-k*dt);

export function falconMoveGate(move:FalconForgeMove,flight:boolean,transforming:boolean,form?:FalconForm){
  if(transforming)return '先完成猎鹰形态转换';
  if(move==='launch')return flight?'猎鹰已离台':null;
  if(!flight)return '先按 J 或 L 离台';
  if(move==='feather'&&form==='vehicle')return '腕刃仅在猎鹰人形开放';
  return null;
}
export function advanceFalconMove(clock:number,dt:number,move:FalconForgeMove,mask:number){
  const duration=FALCON_MOVE_TIME[move], next=clock+clamp(dt,0,.12);
  const beats=move==='rake'?[.61]:move==='shear'?[.43,.70]:move==='feather'?[.45]:move==='survey'?[.58]:move==='wake'?[.66]:[];
  for(let i=0;i<beats.length;i++){
    const bit=1<<i,phase=beats[i];
    if(!(mask&bit)&&next>=phase*duration)return {clock:phase*duration,u:phase,beat:i,bit};
  }
  return {clock:next,u:next/duration,beat:null,bit:0};
}
export function sampleFalconForgeMove(move:FalconForgeMove,u:number,form:FalconForm,reduced=false,side:-1|1=1){
  const t=clamp(u),trim=reduced?.52:1;
  const m:FalconForgePose={kit:'cyber_falcon',move,form,flap:0,fold:0,tail:0,talon:0,bank:0,u:t,side};
  let height=0,travel=0,strafe=0,pitch=0,yaw=0,deck=0;
  if(move==='launch'){
    m.flap=-.92*band(t,.06,.14,.17,.25)+.92*band(t,.19,.32,.38,.49)
      -.42*band(t,.41,.49,.52,.59)+.72*band(t,.54,.65,.70,.84);
    m.fold=.23*band(t,.25,.40,.43,.52);m.tail=.54*band(t,.10,.25,.87,.99);
    m.talon=1-rise(t,.16,.44);deck=1-rise(t,.14,.32);
    height=1.58*rise(t,.15,.82);travel=2.05*rise(t,.24,.84);
    pitch=trim*-.14*band(t,.19,.38,.48,.85);
  }else if(move==='recover'){
    m.flap=-.30*band(t,.29,.54,.75,.97);
    m.fold=.69*band(t,.18,.50,.84,.98);m.tail=band(t,.09,.32,.83,.98);
    m.talon=rise(t,.42,.83);deck=rise(t,.48,.93);
    height=-.62*rise(t,.12,.67);travel=.82*rise(t,.06,.58);
    pitch=trim*.16*band(t,.12,.31,.53,.81);
  }else if(move==='bank'){
    const tilt=band(t,.06,.28,.63,.96);
    m.fold=.33*tilt;m.bank=side*.82*tilt;m.flap=.15*band(t,.46,.64,.76,.97);m.tail=.43*tilt;
    yaw=side*.30*band(t,.12,.33,.65,.98);strafe=side*2.40*rise(t,.22,.80);
    travel=3.0*rise(t,.18,.79);height=.46*band(t,.25,.49,.66,.94);
  }else if(move==='rake'){
    const grip=band(t,.26,.55,.70,.93);
    m.fold=.51*band(t,.08,.29,.83,.99);m.talon=grip;m.tail=.71*grip;
    m.flap=-.30*band(t,.32,.53,.68,.90);
    height=(form==='vehicle'?.77:.16)*band(t,.21,.48,.70,.94);travel=(form==='vehicle'?4.45:2.72)*rise(t,.44,.61);
    pitch=trim*.07*band(t,.22,.43,.65,.86);
  }else if(move==='shear'){
    const a=band(t,.10,.37,.49,.59),b=band(t,.49,.65,.76,.91);
    m.bank=side*(.57*a-.60*b);m.fold=.12*a+.14*b;m.flap=.22*a-.14*b;m.tail=.71*Math.max(a,b);
    height=.20*a-.48*b;strafe=side*(form==='robot'?1.52*rise(t,.34,.43)-2.20*rise(t,.56,.72):.74*rise(t,.18,.43)-1.45*rise(t,.49,.72));
    travel=form==='robot'?3.64*rise(t,.28,.43)+1.47*rise(t,.57,.70):5.0*rise(t,.13,.72);pitch=trim*.10*(b-a);
  }else if(move==='feather'){
    const prep=band(t,.04,.24,.31,.45),slice=band(t,.28,.44,.47,.69);
    m.wrist=-.32*prep+slice;m.fold=.54*band(t,.03,.25,.55,.88);
    m.tail=.19*slice;m.flap=-.30*prep;m.bank=-.31*slice;
    travel=.36*rise(t,.24,.50);pitch=-.08*prep;
  }else if(move==='survey'){
    const scan=band(t,.06,.29,.70,.92);
    m.optic=scan;m.flap=-(form==='robot'?.56:.30)*scan;m.fold=.02;m.tail=.88*scan;
    m.bank=.06*scan;height=.29*scan;pitch=trim*.18*scan;
  }else if(move==='thermal'){
    const up=band(t,.06,.29,.47,.78),back=band(t,.29,.58,.82,.99);
    m.flap=-(.61*up+.38*back);m.tail=.35*up;m.fold=.31*back;
    m.bank=side*(.75*up-.24*back);yaw=side*.37*up;
    strafe=side*.64*rise(t,.18,.82);height=1.56*band(t,.15,.55,.64,.99);
  }else if(move==='brake'){
    const squeeze=band(t,.01,.16,.44,.79),flare=band(t,.45,.70,.80,.98);
    m.fold=1.06*squeeze;m.talon=.24*flare;m.tail=.93*flare;m.flap=-.54*flare+.37*squeeze;
    height=-.94*band(t,.05,.36,.55,.99);
    travel=-.68*rise(t,.11,.54);pitch=trim*(-.24*squeeze+.20*flare);
  }else if(move==='wake'){
    const raise=band(t,.05,.28,.42,.65),wash=band(t,.46,.61,.69,.94);
    m.flap=-.86*raise+1.06*wash;m.fold=.34*raise;m.tail=.95*wash;m.talon=.55*wash;
    height=1.55*band(t,.31,.56,.68,.95);
    m.optic=.37*raise;pitch=trim*(-.12*raise+.31*wash);travel=4.68*rise(t,.54,.66);
  }
  m.deck=deck;
  return {articulation:m,height,travel,strafe,pitch,yaw,deck,bank:m.bank*trim*.38};
}
export function falconWorldTravel(yaw:number,right:number,forward:number){
  return {x:Math.cos(yaw)*right+Math.sin(yaw)*forward,z:Math.cos(yaw)*forward-Math.sin(yaw)*right};
}
export type FalconDemoStep=0|1|2|3;
export function advanceFalconDemo(stage:FalconDemoStep,completed?:FalconForgeMove):{stage:FalconDemoStep;move?:FalconForgeMove}{
  if(stage===0)return completed?{stage:0}:{stage:1,move:'launch'};
  if(stage===1&&completed==='launch')return {stage:2,move:'bank'};
  if(stage===2&&completed==='bank')return {stage:3,move:'recover'};
  return {stage:0};
}
export const stepFalconHeading=(yaw:number,turn:number,dt:number)=>{
  const next=yaw+clamp(turn,-1,1)*1.04*clamp(dt,0,.12);
  return Math.atan2(Math.sin(next),Math.cos(next));
};
export type FalconDirection='forward'|'back'|'left'|'right';
export type FalconDirections=Partial<Record<FalconDirection,boolean>>;
export function readFalconAxes(keys:ReadonlySet<string>,touch:FalconDirections,useTouch:boolean){
  const pressed=(d:FalconDirection,a:string,b:string)=>keys.has(a)||keys.has(b)||(useTouch&&touch[d]===true);
  return {forward:Number(pressed('forward','KeyW','ArrowUp'))-Number(pressed('back','KeyS','ArrowDown')),
    turn:Number(pressed('left','KeyA','ArrowLeft'))-Number(pressed('right','KeyD','ArrowRight'))};
}
export type FalconCruise={height:number;speed:number;phase:number;boost:number;throttle:number};
export const initialFalconCruise=(height=0):FalconCruise=>({height,speed:0,phase:0,boost:0,throttle:0});
export const boostFalconCruise=(state:FalconCruise,active:boolean,forward:number)=>
  active&&forward>.15&&state.boost<=0?{...state,boost:.88}:state;
export function stepFalconCruise(s:FalconCruise,flight:boolean,forward:number,dt:number){
  dt=clamp(dt,0,.12);
  const boost=flight?Math.max(0,s.boost-dt):0,throttle=flight?clamp(forward,-1,1):0;
  const speed=damp(s.speed,throttle*5.3+(boost>0?3.7:0),4.8,dt);
  const height=damp(s.height,flight?1.58+throttle*.42+(boost>0?.45:0):0,3.9,dt);
  return {height,speed,phase:(s.phase+dt*(2.3+Math.abs(speed)*.52))%(Math.PI*2),boost,throttle,travel:flight?speed*dt:0};
}
export function sampleFalconCruise(s:FalconCruise,form:FalconForm,turn:number,ground:boolean,reduced=false){
  const trim=reduced?.52:1;
  const m:FalconForgePose={kit:'cyber_falcon',move:ground?'deck':'cruise',form,
    flap:ground?0:Math.sin(s.phase)*.23*trim,fold:ground?.36:s.boost>0?.63:.18,
    tail:ground?.21:s.boost>0?.70:.28,talon:ground?1:0,bank:turn*.66*trim,u:0,side:1,deck:ground?1:0};
  return {articulation:m,pitch:s.throttle*-.09*trim,bank:-turn*.27*trim};
}

type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export function applyFalconForgePart(c:FalconForgePose,spec:FullForgePartBlueprint,x:number,y:number,z:number,out:Delta){
  const a=spec.beastAnim;
  if(a?.gait!=='avian_flap')return false;
  const sign=a.side,robot=c.form==='robot',name=spec.name;
  if(name.startsWith('FalconXWingBlade_')&&!name.includes('_Hub_')){
    const wing=Number(name.split('_')[1]),upper=wing<2;
    const ang=upper?.56:-.34, hx=sign*(robot?.38+Math.cos(ang)*.42:upper?.58:.48),
      hy=robot?4.48+Math.sin(ang)*.42:upper?2.76:2.66,hz=robot?-.56:upper?.65:.15;
    let roll=sign*(-.74*c.flap+.52*c.fold+(upper?.37:.27)*c.bank*sign);
    let yaw=sign*(.53*c.fold-.24*c.bank*sign);
    if(c.move==='shear'){
      const hit=sign===c.side?band(c.u,.11,.40,.49,.58):band(c.u,.47,.67,.76,.93);
      yaw-=sign*(upper?(robot?1.03:.72):.45)*hit;roll-=sign*(robot?.62:.37)*hit;
    }
    const xx=x-hx,yy=y-hy,zz=z-hz,cr=Math.cos(roll),sr=Math.sin(roll),cy=Math.cos(yaw),sy=Math.sin(yaw);
    const x1=xx*cr-yy*sr;
    out.x=hx+x1*cy+zz*sy;out.y=hy+xx*sr+yy*cr;out.z=hz-x1*sy+zz*cy;
    out.rz+=roll;out.ry+=yaw;return true;
  }
  if(name.startsWith('FalconAirborneLeg_')){
    const hx=sign*(robot?.66:.34),hy=robot?3.42:2.38,hz=robot?-.06:-.45;
    const grab=c.move==='rake'?c.talon:0,angle=(robot?-.92:-1.16)*grab+(robot?.14:-.53)*(c.talon-grab);
    const dx=x-hx,dy=y-hy,dz=z-hz,co=Math.cos(angle),si=Math.sin(angle);
    out.x=hx+dx+sign*.21*a.segU*grab;
    const distal=smooth((a.segU-.74)/.26);
    out.y=hy+dy*co-dz*si-(robot?.10:.27)*a.segU*(c.talon-grab)
      -(robot?.045:.24)*distal*(c.talon-grab)+(c.toeBias?.[sign<0?0:1]??0)*distal*(c.deck??0);
    out.z=hz+dy*si+dz*co+(robot?1.07:1.57)*a.segU*grab;
    out.rx+=angle;return true;
  }
  if(name.startsWith('FalconTailWaistCore_')){
    const f=a.segU;out.x+=sign*.56*f*c.tail;out.y-=.21*f*c.tail;out.ry+=sign*.38*f*c.tail;
    return true;
  }
  if(name.startsWith('FalconVectorArm_')||name.startsWith('FalconWristPlasmaBlade_')){
    if(robot){
      if(c.move==='feather'&&sign>0){
        const idx=Number(name.slice(name.lastIndexOf('_')+1)),h=spec.name.startsWith('FalconVectorArm_')?smooth(idx/65):1;
        const pitch=1.09*(c.wrist??0)*h,yaw=-1.04*(c.wrist??0)*h;
        const dx=x-1.2,dy=y-4.76,dz=z-.08,co=Math.cos(pitch),si=Math.sin(pitch),cy=Math.cos(yaw),sy=Math.sin(yaw);
        const z1=dy*si+dz*co;
        out.x=1.2+dx*cy+z1*sy;out.y=4.76+dy*co-dz*si;out.z=.08-dx*sy+z1*cy;out.rx+=pitch;out.ry+=yaw;
      }else{out.y+=.19*a.segU*c.fold;out.z-=.41*a.segU*c.fold;out.rx-=.22*c.fold;}
    }else if(name.startsWith('FalconWristPlasmaBlade_')){
      // The bird-form folded wrist shell is a mounted canard, not a free plate.
      // Re-use the compressed inner housing chain (not the independently moving outer blade).
      const idx=Number(name.slice(name.lastIndexOf('_')+1));
      const rootWeight=1-smooth(idx/56);
      out.x-=sign*.55*rootWeight;out.y-=.10*rootWeight;out.z+=.11*rootWeight;
    }
    return true;
  }
  if(name.startsWith('FalconPeregrineHelm_')&&(c.optic??0)>0){
    const py=robot?5.57:2.72,pz=robot?.10:2.02,angle=-.35*(c.optic??0),s=Math.sin(angle),co=Math.cos(angle);
    out.y=py+(y-py)*co-(z-pz)*s;out.z=pz+(y-py)*s+(z-pz)*co;out.rx+=angle;return true;
  }
  return false;
}

export function solveFalconDock(heights:readonly[number,number,number],weight:number,bias:readonly[number,number]){
  if(weight<=.27||!heights.every(Number.isFinite))return null;
  const [left,right,body]=heights,min=Math.min(left,right,body),d=.015-min;
  const dy=d>0?d:d*rise(weight,.60,.96);
  const n=clamp((left-right)*.65,-.12,.12);
  const toeBias:[number,number]=[clamp(bias[0]-n*.65,-.22,.22),clamp(bias[1]+n*.65,-.22,.22)];
  const contact=weight>.95&&Math.max(left+dy,right+dy)<.049&&Math.min(left+dy,right+dy)>.005&&body+dy>.065;
  return {dy,toeBias,contact};
}
