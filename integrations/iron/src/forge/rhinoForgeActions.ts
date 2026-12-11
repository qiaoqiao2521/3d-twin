import type {FullForgePartBlueprint} from './forgeAssembly514';

export type RhinoForm='vehicle'|'robot';
export type RhinoMove='rear'|'rack'|'shunt'|'vulcan'|'shoulder'|'hook'|'drive'|'vent'|'outrigger'|'siege';
export type RhinoPose={kit:'b_rhino';move:RhinoMove|'march'|'idle'|'capture';form:RhinoForm; u:number;side:-1|1;
  nod:number;armor:number;recoil:number;drill:number;gunL:number;gunR:number;stepL:number;stepR:number;
  rear:number;shift:number;hold:number;brakePose?:number;stride?:{distance:number;pitch:number;weight:number};pads?:RhinoPads;aimL?:readonly[number,number];aimR?:readonly[number,number]};
export const RHINO_SHOWCASE:readonly RhinoMove[]=['rear','rack','shoulder'];
export const RHINO_MOVE_DURATION:Record<RhinoMove,number>={
  rear:1.53,rack:1.74,shunt:1.36,vulcan:1.96,shoulder:1.69,hook:1.31,drive:2.01,vent:1.47,outrigger:1.24,siege:2.25,
};
export const RHINO_MOVE_NAME:Record<RhinoMove,string>={
  rear:'抬首倒桩',rack:'压底卸载',shunt:'侧甲咬停',vulcan:'双筒交错',shoulder:'沉肩横迈',
  hook:'犀角挑翼',drive:'压角贯进',vent:'排气脱载',outrigger:'提靴撑驻',siege:'驻靴钻进',
};
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(x:number)=>{const t=clamp(x);return t*t*(3-2*t);};
const rise=(u:number,a:number,b:number)=>smooth((u-a)/(b-a));
const band=(u:number,a:number,b:number,c:number,d:number)=>rise(u,a,b)*(1-rise(u,c,d));
const damp=(x:number,y:number,k:number,dt:number)=>y+(x-y)*Math.exp(-k*dt);
export const RHINO_RUSH_SPEED=6.1;

export function rhinoGate(move:RhinoMove,form:RhinoForm,transforming:boolean,forwardSpeed:number){
  if(transforming)return '等犀牛形态转换完成';
  if((move==='vulcan'||move==='siege')&&form!=='robot')return '此机械组仅在人形展开';
  if((move==='hook'||move==='drive')&&form!=='vehicle')return '切回兽形，才能使用完整犀角';
  if(move==='drive'&&forwardSpeed<RHINO_RUSH_SPEED)return '先按 L 行进，持续前进后再用 T';
  return null;
}
const RHINO_BEATS:Partial<Record<RhinoMove,readonly number[]>>={hook:[.58],drive:[.39,.55,.68],shunt:[.57],vulcan:[.34,.48,.61,.75],vent:[.63],siege:[.68]};
export function advanceRhinoMove(clock:number,dt:number,move:RhinoMove,mask:number){
  const duration=RHINO_MOVE_DURATION[move],next=clock+clamp(dt,0,.12),beats=RHINO_BEATS[move]??[];
  for(let i=0;i<beats.length;i++){
    const bit=1<<i,phase=beats[i];
    if(!(mask&bit)&&next>=phase*duration)return {clock:phase*duration,u:phase,beat:i,bit};
  }
  return {clock:next,u:next/duration,beat:null,bit:0};
}

export function sampleRhinoMove(move:RhinoMove,u:number,form:RhinoForm,side:-1|1=-1,reduced=false){
  const t=clamp(u),trim=reduced?.64:1,robot=form==='robot';
  const c:RhinoPose={kit:'b_rhino',move,form,u:t,side,nod:0,armor:0,recoil:0,drill:0,gunL:0,gunR:0,stepL:0,stepR:0,rear:0,shift:0,hold:0};
  let pitch=0,roll=0,yaw=0,height=0,travel=0,lateral=0;
  if(move==='rear'){
    const up=band(t,.05,.30,.46,.82);
    c.nod=-.51*up;c.rear=up;c.armor=.29*up;c.stepL=.56*up;c.stepR=.56*up;
    if(robot){c.stepL=.93*up;c.stepR=-.32*up;c.gunL=.63*up;c.gunR=-.20*up;}
    pitch=(robot?-.12:-.32)*up*trim;
    travel=-1.17*rise(t,.19,.63);height=(robot?-.07:.14)*up;
  }else if(move==='rack'){
    const load=band(t,.04,.33,.52,.91);
    c.nod=.43*load;c.armor=-.86*load;c.rear=-.67*load;c.hold=.95*load;
    c.gunL=-.25*load;c.gunR=-.25*load;
    pitch=(robot?.07:.055)*load*trim;height=-(robot?.21:.16)*load;
  }else if(move==='shunt'){
    const sweep=band(t,.21,.49,.64,.94);
    c.shift=side*.86*sweep;c.armor=.94*sweep;c.nod=side*.22*sweep;
    const turnStep=band(t,.05,.15,.21,.36);
    c.stepL=side<0?.50*sweep+.31*turnStep:-.24*sweep;
    c.stepR=side>0?.50*sweep+.31*turnStep:-.24*sweep;
    c.gunL=side<0?.53*sweep:0;c.gunR=side>0?.53*sweep:0;
    lateral=side*2.71*rise(t,.33,.57);roll=side*.11*sweep*trim;
  }else if(move==='vulcan'){
    c.gunL=.89*band(t,.05,.22,.59,.93);c.gunR=.89*band(t,.16,.37,.77,.97);
    const kicks=[.34,.48,.61,.75].map(b=>band(t,b-.012,b,b+.025,b+.10));
    c.recoil=.72*(kicks[0]+kicks[2])-.72*(kicks[1]+kicks[3]);
    c.armor=.31*band(t,.10,.25,.80,.96);c.hold=band(t,.04,.25,.84,.99);
    height=-.12*c.hold;pitch=-.044*c.recoil; 
  }else if(move==='shoulder'){
    const lead=band(t,.12,.37,.52,.87),follow=band(t,.38,.64,.79,.98);
    c.shift=side*(.74*lead-.28*follow);c.armor=-.50*lead;
    c.stepL=(side<0?lead:follow)*.73;c.stepR=(side>0?lead:follow)*.73;
    c.nod=-side*.21*lead;roll=side*.20*(lead-.53*follow)*trim;
    lateral=side*2.52*rise(t,.14,.80);
    travel=1.1*rise(t,.18,.77);yaw=side*.21*band(t,.20,.43,.70,.99);
  }else if(move==='hook'){
    const cut=band(t,.32,.50,.63,.90);
    c.nod=.46*band(t,.04,.22,.31,.43)-.86*cut;c.armor=.30*cut;c.rear=.31*cut;
    c.hold=.78*band(t,.10,.34,.72,.98);
    pitch=-.087*cut*trim;travel=3.34*rise(t,.30,.58);
    c.stride={distance:travel,pitch:1.78,weight:band(t,.18,.34,.62,.86)};
  }else if(move==='drive'){
    const tuck=band(t,.05,.29,.72,.95);
    c.nod=-.15*tuck;c.drill=.52*tuck;c.armor=-.82*tuck;c.hold=.21*tuck;
    const beat=t*4.4;
    c.stepL=Math.max(0,Math.sin(beat*Math.PI*2))*tuck*.66;
    c.stepR=Math.max(0,Math.sin((beat+.5)*Math.PI*2))*tuck*.66;
    travel=8.2*rise(t,.26,.74);height=-.16*tuck;pitch=.05*tuck*trim;
    yaw=side*.16*tuck;lateral=side*.78*rise(t,.30,.46);
    c.stride={distance:travel,pitch:2.28,weight:band(t,.18,.30,.74,.95)};
  }else if(move==='vent'){
    const release=band(t,.05,.24,.57,.93);
    c.armor=1.13*release;c.gunL=-.45*release;c.gunR=-.45*release;
    c.nod=-.20*release;c.rear=.23*release;
    pitch=-.06*release*trim;travel=-.95*rise(t,.44,.78);height=.09*release;
  }else if(move==='outrigger'){
    const plant=band(t,.04,.28,.71,.98);
    c.hold=plant;c.shift=side*.38*plant;c.armor=-.41*plant;
    const reach=band(t,.04,.10,.16,.25); c.stepL=side<0?.35*reach:0;c.stepR=side>0?.35*reach:0;
    c.gunL=.34*plant;c.gunR=.34*plant;
    roll=-side*.034*plant*trim;height=-.17*plant;travel=-.36*rise(t,.12,.40);
  }else if(move==='siege'){
    const brace=band(t,.05,.34,.85,.99),drill=band(t,.30,.51,.77,.92);
    c.hold=brace;c.drill=drill;c.nod=.65*drill;c.armor=-.67*brace;
    c.gunL=-.35*brace;c.gunR=-.35*brace;
    pitch=.13*drill*trim;height=-.16*brace;travel=3.95*rise(t,.43,.65);
    c.stepL=.34*band(t,.33,.43,.46,.52);c.stepR=.38*band(t,.46,.54,.57,.64);
  }
  return {articulation:c,pitch,roll,yaw,height,travel,lateral};
}
export type RhinoDrive={speed:number;phase:number;brake:number;turn:number};
export const initialRhinoDrive=():RhinoDrive=>({speed:0,phase:0,brake:0,turn:0});
export function brakeRhinoDrive(s:RhinoDrive){return Math.abs(s.speed)>1.35?{...s,brake:.58}:s;}
export function stepRhinoDrive(s:RhinoDrive,active:boolean,fwd:number,turn:number,dt:number,form:RhinoForm){
  dt=clamp(dt,0,.12);const brake=Math.max(0,s.brake-dt);
  const speed=damp(s.speed,active&&brake<=0?fwd*(fwd<0?3.2:form==='robot'?5.7:8.5):0,brake>0?11:5.8,dt);
  return {speed,phase:(s.phase+dt*(1.6+Math.abs(speed)*.44))%6.2831853,brake,
    turn:damp(s.turn,active?turn:0,7.5,dt),travel:speed*dt};
}
export function rhinoHeading(yaw:number,turn:number,dt:number){
  const next=yaw+turn*clamp(dt,0,.12)*1.24;
  return Math.atan2(Math.sin(next),Math.cos(next));
}
export function rhinoWorldTravel(yaw:number,side:number,forward:number){
  return {x:Math.cos(yaw)*side+Math.sin(yaw)*forward,z:Math.cos(yaw)*forward-Math.sin(yaw)*side};
}
export function sampleRhinoMarch(s:RhinoDrive,form:RhinoForm){
  const a=Math.min(1,Math.abs(s.speed)*.17),side=s.turn>=0?1:-1;
  const brake=clamp(s.brake/.58);
  const u=1-brake,scuff=brake>0?band(u,.02,.13,.31,.96):0;
  const left=brake>0?.30*band(u,.04,.27,.32,.53):a*Math.max(0,Math.sin(s.phase));
  const right=brake>0?.34*band(u,.31,.51,.60,.88):a*Math.max(0,Math.sin(s.phase+Math.PI));
  const c:RhinoPose={kit:'b_rhino',move:a>.05||brake>0?'march':'idle',form,u,side,nod:.45*scuff,
    armor:-.64*scuff,recoil:0,drill:0,gunL:0,gunR:0,
    stepL:left,stepR:right,rear:a*.30,brakePose:scuff,
    shift:s.turn*.36,hold:brake*.85};
  return {articulation:c,pitch:scuff*.19,roll:-s.turn*a*.07+.045*(left-right),height:-.12*scuff};
}

function rhinoStrideFoot(c:RhinoPose,fore:boolean,sign:-1|1){
  if(!c.stride)return null;
  const {pitch,weight,distance}=c.stride;
  const diagonal=(fore?sign<0:sign>0)?0:.5;
  const clock=(distance/pitch+diagonal)%1,half=pitch*.25;
  // On the stance half the foot moves back in rig space at the actual forward distance rate.
  // The lifted diagonal recovers forward; only pre/post roll ease out the exaggerated pose.
  return {z:(clock<.5?half-clock*pitch:-half+2*half*smooth((clock-.5)*2))*weight,
    y:(clock<.5?0:Math.sin((clock-.5)*2*Math.PI)*.27*weight)};
}
type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export function applyRhinoForgePart(c:RhinoPose,spec:FullForgePartBlueprint,x:number,y:number,z:number,out:Delta){
  const a=spec.beastAnim;
  if(a?.gait!=='sauropod_quad')return false;
  const name=spec.name,robot=c.form==='robot',sign=a.side,seg=a.segU;
  const cageDrop=c.move==='rack'?(robot?.36:.25)*c.hold:0;
  if(name.startsWith('RhinoSpiralDrillHorn_')||name.startsWith('RhinoIronBucketHelm_')){
    const horn=name.startsWith('RhinoSpiralDrillHorn_'),idx=Number(name.slice(name.lastIndexOf('_')+1));
    if(robot&&!horn){out.rx+=c.nod*.20;out.ry+=c.shift*.10;out.y-=cageDrop;return true;}
    const py=robot?3.46:1.36,pz=robot?.57:1.36;
    const mount=horn&&robot?smooth((idx-12)/64):1;
    const a1=robot?c.nod*.20*mount:c.nod*.60,b1=robot?0:.26*c.shift;
    const co=Math.cos(a1),si=Math.sin(a1),cy=Math.cos(b1),sy=Math.sin(b1),dy=y-py;
    // Keep the first collars embedded in the real helmet/chest while the outer horn remains articulated.
    const baseCollar=!robot&&horn?(1-smooth(idx/36))*.075:0,dz=z-pz-baseCollar;
    const xx=x*cy+(dy*si+dz*co)*sy;
    const yy=dy*co-dz*si;
    out.x=xx;out.y=py+yy;out.z=pz-x*sy+(dy*si+dz*co)*cy;
    if(horn&&robot&&c.drill>0){
      const spin=c.drill*(c.u*6.7)*mount,ca=Math.cos(spin),sa=Math.sin(spin);
      out.x=xx*ca-yy*sa;out.y=py+xx*sa+yy*ca;out.rz+=spin;
      out.z+=.54*c.drill*smooth((idx-25)/174);
    }
    out.y-=cageDrop;out.rx+=a1;out.ry+=b1;return true;
  }
  if(name.startsWith('RhinoGatlingHousing_')||name.startsWith('RhinoVulcanBarrel_')){
    const lift=sign<0?c.gunL:c.gunR,aim=sign<0?c.aimL:c.aimR;
    const px=sign*(robot?1.38:.70),py=robot?2.82:1.32,pz=robot?.18:-.13;
    const ang=robot?-.65*lift+(aim?.[1]??0)*lift:0,yaw=robot?(aim?.[0]??0)*lift:0;
    const co=Math.cos(ang),si=Math.sin(ang),cy=Math.cos(yaw),sy=Math.sin(yaw);
    let dx=x-px,dy=y-py;
    const dz=z-pz;
    if(robot&&c.move==='vulcan'&&name.startsWith('RhinoVulcanBarrel_')){
      const theta=sign*5.6*c.u*lift,radX=dx-sign*.10,radY=dy+.14;
      dx=sign*.10+radX*Math.cos(theta)-radY*Math.sin(theta);
      dy=-.14+radX*Math.sin(theta)+radY*Math.cos(theta);
      out.rz+=theta;
    }
    const zz=dy*si+dz*co;
    out.x=px+dx*cy+zz*sy;out.y=py+dy*co-dz*si;out.z=pz-dx*sy+zz*cy;
    const kick=robot?Math.max(0,-sign*c.recoil):0;
    out.z-=kick*.25;out.rx+=ang;out.ry+=yaw;
    if(!robot){out.x+=sign*c.armor*.16;out.rz+=sign*c.armor*.13;}
    if(robot&&name.startsWith('RhinoGatlingHousing_')){
      const raw=Number(name.slice(name.lastIndexOf('_')+1)),at=Math.floor(raw/2)-140;
      const proximal=1-smooth(at/22);
      // The role's original bolted inner casing stays nested into the shoulder (not the impact muzzle).
      out.y+=.49*proximal;out.x-=sign*.14*proximal;out.z-=.14*proximal;
    }
    out.y-=cageDrop;
    return true;
  }
  if(name.startsWith('RhinoBlastPauldron_')){
    const hx=sign*(robot?.78:.28),hy=robot?4.04:1.71,hz=robot?.05:.02;
    const rot=-sign*.44*c.armor+.35*c.shift, yaw=-.23*c.shift;
    const co=Math.cos(rot),si=Math.sin(rot),cy=Math.cos(yaw),sy=Math.sin(yaw),dx=x-hx,dy=y-hy,dz=z-hz;
    const xx=dx*co-dy*si;
    out.x=hx+xx*cy+dz*sy;out.y=hy+dx*si+dy*co;out.z=hz-xx*sy+dz*cy;
    if(c.move==='rack'){out.x-=sign*.25*c.hold*smooth(seg);out.z-=.22*c.hold*smooth(seg);}
    if(c.move==='outrigger'&&sign===c.side){
      const plate=c.hold*(1-smooth((seg-.16)/.82));
      out.z+=(robot?1.14:.99)*plate;out.y+=(robot?-.74:.43)*plate;out.rx+=(robot?.24:-.12)*plate;
    }
    if(c.move==='shunt'&&sign===c.side){
      const gate=(1-smooth((seg-.60)/.40))*Math.abs(c.shift);
      out.x+=sign*1.13*gate;out.z+=.37*gate;out.y-=.12*gate;out.rz+=sign*.18*gate;
    }
    out.y-=cageDrop;out.rz+=rot;out.ry+=yaw;return true;
  }
  if(name.startsWith('RhinoSteamExhaustForeleg_')||name.startsWith('RhinoSiegeAnchorLeg_')){
    const fore=name.startsWith('RhinoSteamExhaustForeleg_');
    if(robot&&fore){
      out.rx+=.43*c.armor;out.z+=.19*c.armor*seg;
      if(c.move==='vent'){out.x+=sign*.17*c.armor*smooth(seg);out.y+=.34*c.armor*smooth(seg);out.rx+=.37*c.armor;}
      out.y-=cageDrop;return true;
    }
    const lead=sign<0?c.stepL:c.stepR,phase=fore?lead:(c.move==='march'?(sign<0?c.stepR:c.stepL):lead*.36);
    const foot=smooth(seg),move=phase*foot;
    const stride=rhinoStrideFoot(c,fore,sign<0?-1:1);
    if(stride){out.z+=stride.z*foot;out.y+=stride.y*foot;}
    else{out.z+=(robot?.37:.44)*move;out.y+=Math.max(0,move)*(robot?.24:.27);}
    if(fore&&c.move==='rear'){out.y+=.19*c.rear*foot;out.z-=.22*c.rear*foot;}
    if(c.move==='outrigger'){out.x+=sign*.39*c.hold*foot;out.z-=.21*c.hold*foot;}
    if((c.brakePose??0)>0){
      // Lead hooves press forward before the alternate heel returns; remaining momentum still travels.
      out.z+=(fore||robot?.40:-.24)*(c.brakePose??0)*foot;
      out.rx+=(fore||robot?-.25:.16)*(c.brakePose??0)*foot;
    }
    if(c.move==='rack'){out.z+=.11*c.hold*(fore?1:-1)*foot;out.y-=cageDrop*smooth(1-foot);}
    const lane=(fore?0:2)+(sign>0?1:0);
    out.y+=(c.pads?.[lane]??0)*smooth((seg-.46)/.54);
    out.rx-=.25*move;return true;
  }
  if(name.startsWith('RhinoFortressWaist_')){
    out.y+=.09*c.rear-cageDrop;out.x+=.05*c.shift;out.rz+=.14*c.shift;return true;
  }
  return false;
}

export type RhinoPads=readonly[number,number,number,number];
export const INITIAL_RHINO_PADS:RhinoPads=[0,-.18,0,0];
export function rhinoPadIntent(c:RhinoPose):RhinoPads{
  const lift=(x:number)=>.26*Math.max(0,x);
  if(c.form==='robot')return [0,0,.018+lift(c.stepL)*.56,.018+lift(c.stepR)*.56];
  if(c.stride)return [
    .018+rhinoStrideFoot(c,true,-1)!.y,.018+rhinoStrideFoot(c,true,1)!.y,
    .018+rhinoStrideFoot(c,false,-1)!.y,.018+rhinoStrideFoot(c,false,1)!.y,
  ];
  return [.018+lift(c.stepL)+(c.move==='rear'?.29*c.rear:0),.018+lift(c.stepR)+(c.move==='rear'?.29*c.rear:0),
    .018+lift(c.move==='march'?c.stepR:c.stepL*.36),.018+lift(c.move==='march'?c.stepL:c.stepR*.36)];
}
/** Per-hoof bounded feedback: preserve intended lifting, do not call a floating foot a plant. */
export function solveRhinoGround(c:RhinoPose,heights:RhinoPads,prior:RhinoPads){
  const from=c.form==='robot'?2:0,active=heights.slice(from);
  if(!active.every(Number.isFinite))return null;
  const min=Math.min(...active),dy=Math.max(0,.012-min),target=rhinoPadIntent(c);
  const correction=heights.map((y,i)=>i<from?0:clamp(prior[i]+clamp((target[i]-y-dy)*.50,-.10,.10),-.62,.54)) as unknown as RhinoPads;
  return {dy,pads:correction};
}

export type RhinoDirection='forward'|'back'|'left'|'right';
export type RhinoPointerHolds=Partial<Record<RhinoDirection,Set<number>>>;
export function setRhinoPointerHold(holds:RhinoPointerHolds,dir:RhinoDirection,pointer:number,down:boolean){
  if(!Number.isInteger(pointer))return;
  if(down)(holds[dir]??=new Set()).add(pointer);
  else{
    const ids=holds[dir];ids?.delete(pointer);
    if(ids?.size===0)delete holds[dir];
  }
}
export function readRhinoPointers(h:RhinoPointerHolds){
  return {forward:!!h.forward?.size,back:!!h.back?.size,left:!!h.left?.size,right:!!h.right?.size};
}

export function rhinoBarrelAim(me:{x:number;z:number;yaw:number},side:-1|1,manualYaw:number,manualPitch:number,
  target:{x:number;y:number;z:number}|null):readonly[number,number]{
  let yaw=manualYaw,pitch=manualPitch;
  if(target){
    const pos=rhinoWorldTravel(me.yaw,side*1.48,.30);
    const dx=target.x-(me.x+pos.x),dz=target.z-(me.z+pos.z);
    const relative=Math.atan2(dx,dz)-me.yaw;
    yaw=Math.atan2(Math.sin(relative),Math.cos(relative));pitch=Math.atan2(target.y-2.65,Math.hypot(dx,dz));
  }
  return [clamp(yaw/.89,-.98,.98),.65-clamp(pitch/.89,-.49,.45)];
}
export function rhinoHeatAction(value:number,action:'tick'|'packet'|'vent',dt=0){
  return clamp(value+(action==='tick'?-dt*.05:action==='packet'?.20:-.66));
}
export const rhinoHot=(heat:number)=>heat>.53;

export function rhinoLoadSupport(form:RhinoForm,side:-1|1,y:readonly number[]){
  if(y.length!==4)return false;
  const contact=(v:number)=>Number.isFinite(v)&&v>=.006&&v<=.070;
  if(form==='robot')return contact(y[2])&&contact(y[3]);
  const a=side<0?0:1,b=1-a;
  return contact(y[a])&&contact(y[a+2])&&(contact(y[b])||contact(y[b+2]));
}

export function planRhinoShuntTurn(actor:{x:number;yaw:number;z:number;form:RhinoForm},
  side:-1|1,enemies:readonly {x:number;y:number;z:number;alive:boolean;id:number}[]){
  const target=enemies.flatMap(d=>{
    if(!d.alive)return [];
    const dx=d.x-actor.x,dz=d.z-actor.z,distance=Math.hypot(dx,dz);
    const vert=Math.abs(d.y-(actor.form==='robot'?4:1.9));
    const t=Math.atan2(dx,dz)-side*Math.PI/2+side*.13-actor.yaw;
    const yaw=Math.atan2(Math.sin(t),Math.cos(t));
    return distance>=1.3&&distance<=7&&vert<1.45&&Math.abs(yaw)<1.55?[{yaw,score:distance+.64*vert+.29*Math.abs(yaw),id:d.id}]:[];
  }).sort((a,b)=>a.score-b.score||a.id-b.id)[0];
  return target?.yaw??0;
}
export function rhinoShuntHeading(yaw:number,steer:number,u:number){return yaw+steer*rise(u,.05,.335);}
