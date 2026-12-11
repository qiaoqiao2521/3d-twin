import type {FullForgePartBlueprint} from './forgeAssembly514';
export type DragonForm='vehicle'|'robot';
export type DragonPoint=[number,number,number];
export type DragonMove='lift'|'brake'|'arrest'|'shift'|'read'|'basket'|'hinge'|'vane'|'lance'|'guard'|'lock';
export const DRAGON_LABEL:Record<DragonMove,string>={lift:'前后翼递升',brake:'顺势悬停',arrest:'对角咬速',shift:'抢线横换',read:'复眼量交点',basket:'六足迎截',hinge:'尾针稳首',vane:'偏镜放线',lance:'收翼点针',guard:'左镜咬角',lock:'渐深卡针'};
export const DRAGON_DURATION:Record<DragonMove,number>={lift:1.62,brake:1.02,arrest:.74,shift:.89,read:1.34,basket:1.88,hinge:1.41,vane:1.38,lance:1.69,guard:1.52,lock:2.7};
export const DRAGON_BEATS:Partial<Record<DragonMove,readonly number[]>>={read:[.24,.51],basket:[.58],lance:[.63],lock:[.49,.72]};
export const DRAGON_DEMO:DragonMove[]=['lift','shift','brake'];
export const clamp=(u:number,a=0,b=1)=>Math.max(a,Math.min(b,u));
const s=(u:number)=>{u=clamp(u);return u*u*(3-2*u);};
const r=(u:number,a:number,b:number)=>s((u-a)/(b-a));
const e=(u:number,a:number,b:number,c:number,d:number)=>r(u,a,b)*(1-r(u,c,d));
export const DRAGON_NEUTRAL_HEIGHT=1.58;
export const dragonWindow=(m:DragonMove,u:number)=>m==='vane'&&u>=.29&&u<=.61||m==='guard'&&u>=.32&&u<=.82;
export const dragonBranch=(prior:DragonMove,read:number,move:DragonMove)=>prior==='read'&&read>0&&(move==='shift'||move==='basket');
export function dragonGate(move:DragonMove,form:DragonForm,sky:boolean,transform:boolean,combat:boolean,entry:number){
  if(transform||!sky)return '先进入允许飞行的天空场景，并等待形态合锁';
  if((move==='basket'||move==='read'||move==='hinge')&&form!=='vehicle')return '切换四翼兽形，使用复眼、腹篮和尾针';
  if((move==='vane'||move==='lance'||move==='guard'||move==='lock')&&form!=='robot')return '切换 X 阵女武神，使用实际左镜与右针';
  if((move==='lock'||move==='guard')&&!combat)return '来弹与蓄能只在空中演练出现';
  if(move==='basket'&&Math.abs(entry)>3.4)return '高速会越过交点：先用 G / B 刹到可截速度';
  return null;
}
export function advanceDragon(clock:number,dt:number,move:DragonMove,i:number){
  const duration=DRAGON_DURATION[move],beat=DRAGON_BEATS[move]?.[i],n=clock+Math.max(0,dt);
  if(beat!==undefined&&n>=beat*duration)return {clock:beat*duration,u:beat,beat:true,done:false};
  return {clock:n,u:clamp(n/duration),beat:false,done:n>=duration};
}
export type DragonPose={kit:'i_dragonfly';form:DragonForm;move:DragonMove|'drift';
  lift:number[];sweep:number[];tail:number;head:number;leg:number;reach:number;close:number;lance:number;vane:number;vaneYaw:number;side:-1|1;targetPitch:number;targetYaw:number;probe?:'basket'|'lance'|'vane';targets?:readonly {point:DragonPoint;radius:number}[];shots?:readonly (readonly [DragonPoint,DragonPoint])[]};
export type DragonFrame={pose:DragonPose;dx:number;dz:number;dy:number;yaw:number;pitch:number;roll:number};
export function dragonRest(form:DragonForm,side:-1|1):DragonPose{
  return {kit:'i_dragonfly',form,move:'drift',lift:[0,0,0,0],sweep:[0,0,0,0],tail:0,head:0,leg:0,reach:0,close:0,lance:0,vane:0,vaneYaw:0,side,targetPitch:0,targetYaw:0};
}
export type DragonDrift={v:number;side:number;height:number;dy:number;dx:number;dz:number;fold:number;bank:number;buoy:number};
export const newDragonDrift=():DragonDrift=>({v:0,side:0,height:DRAGON_NEUTRAL_HEIGHT,dy:0,dx:0,dz:0,fold:0,bank:0,buoy:0});
const damp=(a:number,b:number,k:number,dt:number)=>b+(a-b)*Math.exp(-k*dt);
export function stepDragonDrift(q:DragonDrift,active:boolean,forward:number,turn:number,dt:number,form:DragonForm){
  const h=clamp(dt,0,.16), f=active?clamp(forward,-1,1):0,t=active?clamp(turn,-1,1):0;
  const goal=f>=0?f*(form==='vehicle'?8.4:7.1):f*4.5;
  const v=damp(q.v,goal,f===0?2.2:2.52,h),side=damp(q.side,t*(form==='vehicle'?3.2:2.62),t===0?3:4,h);
  const height=clamp(q.height,.8,3.2);
  return {v,side,height,dy:0,dz:(q.v+v)*.5*h,dx:(q.side+side)*.5*h,
    fold:damp(q.fold,clamp(Math.abs(v)/8.4),5,h),bank:damp(q.bank,t,7,h),buoy:damp(q.buoy,f,7,h)};
}
export function dragonVaneRebound(actor:[number,number],bolt:{x:number;z:number;vx:number;vz:number}){
  const mag=Math.hypot(bolt.vx,bolt.vz);
  if(mag<.05||![...actor,bolt.x,bolt.z,mag].every(Number.isFinite))return null;
  let dx=-bolt.vz/mag,dz=bolt.vx/mag;
  if(dx*(actor[0]-bolt.x)+dz*(actor[1]-bolt.z)<0){dx=-dx;dz=-dz;}
  return {dx:1.78*dx,dz:1.78*dz};
}
export const DRAGON_REBOUND_PHASE=.064;
export const dragonPath=(yaw:number,x:number,z:number)=>({x:Math.cos(yaw)*x+Math.sin(yaw)*z,z:Math.cos(yaw)*z-Math.sin(yaw)*x});
export function sampleDragonDrift(d:DragonDrift,form:DragonForm,side:-1|1,reduced=false,t=0):DragonFrame{
  const p=dragonRest(form,side),a=form==='vehicle'?.105:.048;
  const phase=t*16,lo=Math.sin(phase)*a*(reduced?.55:1),hi=Math.sin(phase+Math.PI+.28)*a*(reduced?.55:1);
  p.lift=[lo-.10*d.bank,hi-.24*d.bank,lo+.10*d.bank,hi+.24*d.bank];
  p.sweep=[-.21*d.fold,.14*d.fold,-.21*d.fold,.14*d.fold];
  p.tail=-.21*d.bank;p.leg=-.15*d.fold;
  return {pose:p,dx:d.dx,dz:d.dz,dy:0,yaw:0,pitch:.16*d.buoy,roll:-.20*d.bank};
}
export function sampleDragon(move:DragonMove,u:number,form:DragonForm,side:-1|1,entry=0,lateral=0,reduced=false):DragonFrame{
  const p=dragonRest(form,side);p.move=move;
  let dx=0,dz=0,dy=0,yaw=0,pitch=0,roll=0;
  const w=(a:number,b:number,c:number,d:number)=>e(u,a,b,c,d), g=(a:number,b:number)=>r(u,a,b);
  const body=reduced?.62:1;
  // Signed travel from captured initial speed, monotonic to its authored settled phase.
  const coast=(end:number)=>{const a=clamp(u/end),seconds=DRAGON_DURATION[move]*end;return seconds*(a-.5*a*a);};
  if(move==='lift'){
    const front=w(.03,.25,.34,.57),hind=w(.19,.43,.53,.72);
    p.lift=[-.49*front,.46*hind,-.49*front,.46*hind];p.sweep=[-.12*front,.18*hind,-.12*front,.18*hind];
    p.leg=-.46*front;p.tail=.22*hind;dy=.70*g(.15,.51)*(1-g(.69,1));pitch=-.18*front+.12*hind;
  }else if(move==='brake'){
    const load=w(.00,.28,.49,.94),back=entry<-.10?-1:1;
    p.lift=[.62*load,-.34*load,.62*load,-.34*load];p.sweep=[-.15*load,.18*load,-.15*load,.18*load];
    p.tail=-.43*load*back;p.leg=.18*load;
    // Integral of a continuous linear deceleration to zero, retaining signed momentum.
    const t=Math.min(u,.70)/.70,h=DRAGON_DURATION.brake*.70,z=h*(t-.5*t*t);
    dz=entry*z;dx=lateral*z;pitch=-.36*load*back;roll=-.10*clamp(lateral/3,-1,1)*load;
  }else if(move==='arrest'){
    const load=w(0,.16,.35,.84),op=w(.09,.28,.50,.93),back=entry<-.10?-1:1;
    p.lift=[.70*load,-.40*op,-.16*load,.61*op];p.sweep=[-.24*load,.35*op,-.38*load,.24*op];
    const t=Math.min(u,.50)/.50,h=DRAGON_DURATION.arrest*.50,run=h*(t-t*t+t*t*t/3);
    dz=entry*run;dx=lateral*run;p.tail=.56*side*op;p.leg=-.55*load;
    pitch=-.22*load*back;roll=-.23*side*load+.14*side*op;
  }else if(move==='shift'){
    const load=w(.02,.16,.35,.63),follow=w(.22,.47,.58,.84);
    p.lift=[-.36*side*load,.64*side*follow,.36*side*load,-.64*side*follow];
    const clear=w(0,.085,.58,.84);
    p.sweep=[-.29*clear+.08*side*load,.34*clear-.10*side*follow,-.29*clear-.08*side*load,.34*clear+.10*side*follow];
    p.tail=.67*side*follow;p.leg=-.48*load;
    dx=side*2.18*g(.06,.49)+lateral*coast(.21);dz=.56*g(.10,.55)+entry*coast(.22);dy=.20*load;roll=-side*.43*load+side*.16*follow;
  }else if(move==='read'){
    const load=w(.035,.20,.57,.94);
    p.lift=[.13*load,-.17*load,.13*load,-.17*load];p.tail=.41*side*load;p.head=.65*side*load;
    p.leg=-.49*load;p.sweep=[.17*load,-.14*load,-.12*load,.18*load];
    dz=entry*coast(.24);dx=lateral*coast(.24);pitch=-.053*load;
  }else if(move==='basket'){
    const wind=w(.08,.32,.40,.54),take=w(.35,.57,.65,.88),fold=w(.62,.84,.89,1),open=w(.18,.34,.42,.55);
    p.lift=[.52*wind,-.31*take,.52*wind,-.31*take];
    p.sweep=[-.29*wind,.41*take,-.29*wind,.41*take];p.leg=take*.93+.92*open;p.close=.94*take+.23*w(.63,.71,.76,.86);p.reach=take*1.78+.74*open;
    p.tail=-.36*side*take;p.head=.25*side*wind;
    dx=side*.53*g(.24,.59)+lateral*coast(.15);dz=3.36*g(.27,.59)+entry*coast(.14);dy=.10*wind+.38*take;roll=-side*.21*wind*body;pitch=-.10*take+.17*fold;
  }else if(move==='hinge'){
    const fore=w(.02,.22,.43,.79),aft=w(.20,.44,.61,.93);
    p.lift=[.37*side*fore,.30*aft,-.37*side*fore,.30*aft];p.sweep=[-.30*fore,.31*aft,-.30*fore,.31*aft];
    p.tail=-.82*side*aft;p.head=.25*side*fore;dx=entry*.05*g(0,.42);yaw=.53*side*g(.19,.68);pitch=-.11*fore;
  }else if(move==='vane'||move==='guard'){
    const shield=move==='vane'?w(.07,.30,.47,.78):w(.09,.32,.77,.98);
    p.vane=shield*(move==='vane'?1:.82);p.vaneYaw=shield*(move==='vane'?.43:-.31);
    p.lift=[-.25*shield,.58*shield,.21*shield,-.32*shield];p.sweep=[.37*shield,-.35*shield,.06*shield,.16*shield];
    p.lance=-.36*shield;
    if(move==='vane'){dx=-.37*g(.13,.55);roll=.20*shield;dz=.24*g(.17,.56);}
    else{dz=-.48*g(.33,.66);roll=.14*shield;pitch=-.16*shield;}
  }else{
    const isLock=move==='lock', h=isLock?w(.17,.43,.75,.94):w(.22,.58,.67,.91);
    const first=w(.25,.47,.51,.59),second=w(.54,.68,.76,.93);
    p.lance=isLock?(.49*first+.84*second):h;p.vane=isLock?-.29*h:-.42*h;
    p.lift=isLock?[.64*h,-.16*h,.39*h,-.67*h]:[-.19*h,.36*h,-.08*h,.58*h];
    p.sweep=isLock?[.14*h,-.52*h,.18*h,-.18*h]:[-.30*h,.09*h,-.38*h,.23*h];
    p.targetPitch=.22*h;p.targetYaw=-.17*h;p.leg=-.18*h;
    dz=isLock?1.78*g(.20,.49)+.92*g(.55,.72):1.84*g(.23,.62);
    dy=isLock?.27*h:.19*h;roll=(isLock?-.11:-.18)*h*body;pitch=.09*h;
  }
  return {pose:p,dx,dz,dy,yaw,pitch,roll};
}
type D={x:number;y:number;z:number;rx:number;ry:number;rz:number};
function hinge(o:D,x:number,y:number,z:number,rx:number,ry:number,rz:number){
  const a=o.x-x,b=o.y-y,c=o.z-z;
  const xx=a*Math.cos(rz)-b*Math.sin(rz),by=a*Math.sin(rz)+b*Math.cos(rz);
  const zz=c*Math.cos(rx)+by*Math.sin(rx),ys=by*Math.cos(rx)-c*Math.sin(rx);
  o.x=x+xx*Math.cos(ry)+zz*Math.sin(ry);o.y=y+ys;o.z=z+zz*Math.cos(ry)-xx*Math.sin(ry);
  o.rx=rx;o.ry=ry;o.rz=rz;
}
/** Actual composed parts, no generated ring, trail or generic attack transform. */
export function applyDragonPart(p:DragonPose,spec:FullForgePartBlueprint,o:D){
  const n=spec.name,a=spec.beastAnim,v=p.form==='vehicle';
  if(n.startsWith('DragonflyGossamerWing_')&&a){
    const side=a.side,near=a.limbIndex,i=(side<0?0:2)+near;
    const offset=near?.025:0;
    const bind=v?[side*.28,2.74+offset,near?.32:.92]:[side*.535,4.44+(near?-.092:.13),near?-.50:-.36];
    // Set actual fore/hind neutral banks apart at beam root; legacy overlap should not return under phase reset.
    // Keep the named foils on opposite sides of their measured chord-limit while allowing different lift,
    // extension and sweep. Smooth inputs cannot collapse this clearance during unwind or transition to L.
    const sweep=v?(near?Math.max(.29,p.sweep[i]+.29):Math.min(-.245,p.sweep[i]-.245)):p.sweep[i];
    hinge(o,bind[0],bind[1],bind[2],0,side*sweep,side*p.lift[i]);return true;
  }
  const i=Number(n.slice(n.lastIndexOf('_')+1));
  if(n.startsWith('DragonflyNeedleTail_')&&a){
    if(v){
      const q=a.segU, b=q*q;
      o.x+=p.tail*b*(.65+q*.44);o.y+=p.leg*.25*b;o.ry=-p.tail*q*.42;return true;
    }
    const side=a.side, right=side>0;
    if(right){ const flex=p.lance;hinge(o,.88,4.54,.04,p.targetPitch+.20*flex,p.targetYaw,-.18*flex); }
    else{hinge(o,-.88,4.52,-.06,-.40*p.vane,p.vaneYaw,.34*p.vane);}
    return true;
  }
  if(v&&n.startsWith('DragonflyHoverWaist_')&&a){
    const u=a.segU*a.segU,j=a.limbIndex;
    o.x+=a.side*u*(.37*p.leg-.49*p.close);o.y+=u*(.17*p.leg+.61*p.close);
    o.z+=u*p.reach*(j===0?1:j===1?.88:.72);o.rx=.37*u*p.close;o.rz=-a.side*.31*p.close*u;return true;
  }
  if(n.startsWith('MachDragonflyHelm_')&&v){hinge(o,0,2.63,1.30,0,-.26*p.head,0);return true;}
  if(!v&&n.startsWith('DragonflyAeroLeg_')&&a){o.z+=.24*p.leg*a.segU;o.rx=.15*p.leg*a.segU;return true;}
  return false;
}
export function dragonAnchor(n:string){
  if(n.startsWith('DragonflyHoverWaist_'))return [336,337,338,339,348,349,350,351,352,353,354,355,356,357,358,359].includes(+n.slice(n.lastIndexOf('_')+1));
  if(n.startsWith('DragonflyNeedleTail_'))return /^DragonflyNeedleTail_[LR]_(105|112|119|126|133|147|154|168|182|190|196|202|208|209)$/.test(n);
  return false;
}
export function dragonSpans(anchors:readonly {key:string;point:DragonPoint}[],move:DragonMove,side:-1|1):DragonPoint[][]{
  const map=new Map(anchors.map(a=>[a.key,a.point]));
  const row=(pre:string,ids:number[])=>ids.flatMap(i=>{const p=map.get(pre+i);return p?[p]:[];});
  if(move==='basket'){
    const front=side<0?[348,354,356]:[349,355,357],other=side<0?[349,355,357]:[348,354,356];
    return [row('DragonflyHoverWaist_',front),row('DragonflyHoverWaist_',other)];
  }
  if(move==='lance'||move==='lock')return [row('DragonflyNeedleTail_R_',[168,182,190,196,202,208,209])];
  // Rows stay on the left hardware; no invisible line to the lance or opposite side.
  return [[105,112,119,126],[133,147,154,168,182]].map(ids=>row('DragonflyNeedleTail_L_',ids));
}
