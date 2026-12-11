import {Euler,Quaternion,Vector3} from 'three';
import type {FullForgePartBlueprint} from './forgeAssembly514';
export type BeeForm='vehicle'|'robot';
export type BeePoint=[number,number,number];
export type BeeSide=-1|1;
export type BeeMove='probe'|'heel'|'exit'|'spoiler'|'switch'|'jab'|'shot'|'duck'|'cross'|'rise'|'nitro';
type Body={x:number;z:number;yaw:number};
export type BeePose={
  kit:'bumblebee';move:BeeMove|'idle';form:BeeForm;lead:BeeSide;glove?:BeeSide;probe?:'glove'|'muzzle';
  target?:{point:BeePoint;radius:number}[]; arms:[BeePoint,BeePoint]; reach:[BeePoint,BeePoint];
  crouch:number;twist:number;slip:number;front:number;spoiler:number;pitch:number;roll:number;stance:number;
  dy:number[];dx:number[];dz:number[];bias:number[];
};
export const BEE_LABEL:Record<BeeMove,string>={
  probe:'试步逼近',heel:'前压收速',exit:'退步出角',spoiler:'调翼取路',switch:'试探换首',jab:'探拳弹出',
  shot:'短针蚀盾',duck:'沉肩让高',cross:'后手交叉拳',rise:'起身上勾',nitro:'借速氮推',
};
export const BEE_TIMES:Record<BeeMove,number>={
  probe:1.00,heel:.94,exit:1.08,spoiler:.62,switch:1.10,jab:1.16,shot:1.29,duck:.91,cross:1.86,rise:2.10,nitro:1.03,
};
export const BEE_BEATS:Partial<Record<BeeMove,readonly number[]>>={jab:[.58],shot:[.48],cross:[.64],rise:[.67]};
export const BEE_DEMO:Record<BeeForm,readonly BeeMove[]>={robot:['probe','switch','exit'],vehicle:['probe','heel','exit']};
export const BEE_KEYS:ReadonlySet<string>=new Set(['KeyJ','KeyG','KeyX','KeyF','KeyV','KeyR','KeyT','KeyQ','KeyU','KeyO','KeyL','KeyB','KeyC']);
export const suppressBeeRepeat=(id:string,key:string,repeat:boolean)=>id==='bumblebee'&&repeat&&BEE_KEYS.has(key);
const unit=(x:number)=>Math.max(0,Math.min(1,x));
const cap=(x:number,max:number)=>Math.max(-max,Math.min(max,x));
const smooth=(x:number)=>{const v=unit(x);return v*v*(3-2*v);};
const ramp=(u:number,a:number,b:number)=>smooth((u-a)/(b-a));
const crest=(u:number,a:number,b:number,c:number,d:number)=>ramp(u,a,b)*(1-ramp(u,c,d));
const mix=(a:number,b:number,v:number)=>a+(b-a)*v;
const step=(u:number,a:number,b:number,h:number)=>u>=a&&u<b?Math.sin(Math.PI*(u-a)/(b-a))**2*h:0;
export function beeGate(m:BeeMove,form:BeeForm,ground:boolean,morph:boolean,battle:boolean,speed:number){
  if(!ground||morph)return '先回地面并完成变形';
  if(['jab','shot','duck','cross','rise'].includes(m)&&!battle)return '先开启地面演练';
  if(form==='vehicle'&&['jab','shot','duck','cross','rise'].includes(m))return '此操作要用人形戴着的拳套或左腕';
  if(form==='robot'&&['spoiler','nitro'].includes(m))return '此操作需要车态实翼与四轮';
  if(m==='switch'&&form==='vehicle'&&Math.abs(speed)<1.65)return '用 W/S 先建立至少 1.65 m/s 来速再带刹入弯';
  if(m==='nitro'&&speed<2.6)return '先用 W 建立至少 2.6 m/s 前向来速';
  return null;
}
export function advanceBee(sec:number,dt:number,move:BeeMove,index:number){
  const duration=BEE_TIMES[move],t=sec+Math.max(0,Number.isFinite(dt)?dt:0),at=BEE_BEATS[move]?.[index];
  if(at!==undefined&&t>=at*duration)return{t:at*duration,u:at,beat:true,done:false};
  return{t:Math.min(t,duration),u:unit(t/duration),beat:false,done:t>duration};
}
export function beeAim(p:number,y:number){return{pitch:Math.max(-.64,Math.min(.38,(-12-p)*Math.PI/180*1.22)),yaw:cap(y*Math.PI/180,.66)};}
export function beeWorld(yaw:number,x:number,z:number){return{x:x*Math.cos(yaw)+z*Math.sin(yaw),z:z*Math.cos(yaw)-x*Math.sin(yaw)};}
export function newBeeDrive(){return{speed:0,lateral:0,steer:0,forward:0,across:0,rotate:0,phase:0};}
/** Local slip is derived from steering under load; aero trim raises damping but caps road speed. */
export function stepBeeDrive(m:ReturnType<typeof newBeeDrive>,dt:number,form:BeeForm,enabled:boolean,forward:number,side:number,grip:number){
  const d=Math.max(0,Math.min(.16,dt)),car=form==='vehicle',target=enabled?cap(forward,1)*(car?mix(12.4,9.2,grip):3.7):0;
  const accel=Math.abs(target)>Math.abs(m.speed)?(car?mix(7.0,5.6,grip):4.5):(car?mix(5.30,9.05,grip):6.8);
  const speed=m.speed+cap(target-m.speed,d*accel);
  const steer=m.steer+(cap(enabled?side:0,1)-m.steer)*(1-Math.exp(-d*10));
  const slipTarget=car?-steer*Math.min(2.8,Math.abs(speed)**2*.033)*(1-.75*grip):0;
  const lateral=m.lateral+(slipTarget-m.lateral)*(1-Math.exp(-d*mix(3.1,7.4,grip)));
  const rotate=steer*d*(car?cap(speed/3.3,1)*mix(.54,.76,grip):.87);
  const path=(speed+m.speed)*.5*d;
  return{speed,steer,lateral,forward:path,across:(lateral+m.lateral)*.5*d,rotate,phase:m.phase+Math.abs(path)*2.8};
}
const pose=(form:BeeForm,lead:BeeSide,move:BeePose['move']='idle'):BeePose=>({kit:'bumblebee',move,form,lead,arms:[[0,0,0],[0,0,0]],
  reach:[[0,0,0],[0,0,0]],crouch:0,twist:0,slip:0,front:0,spoiler:0,pitch:0,roll:0,stance:lead>0?1:0,dy:[0,0],dx:[0,0],dz:[0,0],bias:[0,0]});
export function sampleBumblebee(move:BeeMove,u:number,form:BeeForm,side:BeeSide,lead:BeeSide,entry:number,grip:number,reduced=false,aim?:{pitch:number;yaw:number},rebound=false){
  const p=pose(form,lead,move),car=form==='vehicle',s=side<0?0:1,l=lead<0?0:1,b=1-l;
  const w=reduced?.70:1;
  let x=0,z=0,yaw=0;
  p.spoiler=grip;
  const stepPair=(k:number,a:number,c:number,d:number,e:number,h=.17)=>{
    p.dy[k]=step(u,a,c,h);p.dy[1-k]=step(u,d,e,h*.78);
  };
  switch(move){
    case 'probe': {
      const b=crest(u,.015,.21,.55,.92),d=ramp(u,.06,.58);z=(car?1.21:1.36)*d;x=side*(car?.065:.18)*d;yaw=side*.13*d;
      p.pitch=.054*b;p.front=side*.19*b;p.crouch=.16*b;p.twist=side*.12*b;
      p.arms[l]=[.31*b,side*.29*b,side*.22*b];p.reach[l]=[0,0,.35*b];stepPair(l,.015,.24,.30,.48);
      break;
    }
    case 'heel': {
      const b=crest(u,.017,.26,.63,.97);
      const mm=car?mix(.53,.31,grip):.38,t=unit(u/mm);
      z=entry*BEE_TIMES.heel*mm*.5*(1-(1-t)**2);
      p.pitch=.13*b;p.spoiler=Math.max(grip,.92*b);p.crouch=.39*b;p.arms[0]=[.31*b,-.15*b,.26*b];p.arms[1]=[.20*b,.19*b,-.23*b];
      if(Math.abs(entry)>.35)stepPair(l,.025,.20,.23,.44,.15);
      break;
    }
    case 'exit':{
      const m=ramp(u,.06,.79),a=crest(u,.02,.26,.67,.98);
      if(car){z=1.49*m;x=side*.68*m*m;yaw=side*.61*m;p.front=side*.52*a;p.roll=-w*side*.062*a;}
      else{z=-1.08*m;x=side*1.06*m;yaw=side*.23*m;p.crouch=.31*a;p.slip=side*.25*a;p.twist=-side*.31*a;
        p.arms[0]=[.32*a,.21*a,.10*a];p.arms[1]=[.26*a,-.31*a,-.12*a];stepPair(s,.055,.33,.38,.70);}
      break;
    }
    case 'spoiler':{
      p.spoiler=grip;p.pitch=.026*crest(u,.09,.35,.58,.94);z=cap(entry,10)*BEE_TIMES.spoiler*u;break;
    }
    case 'switch':{
      if(car){
        const a=crest(u,.02,.22,.62,.96),t=ramp(u,.02,.88),v=cap(entry,8);
        z=v*.52*(1-(1-u)**2);x=side*Math.abs(v)*mix(.29,.095,grip)*t; yaw=side*mix(.68,.84,grip)*Math.sign(v)*t;
        p.front=side*mix(.48,.61,grip)*a;p.pitch=.085*a;p.spoiler=Math.max(grip,.80*a);p.roll=-side*.088*a;
      }else{
        const a=crest(u,.04,.27,.52,.90),d=ramp(u,.08,.70);
        x=side*.48*d;z=.19*d;yaw=side*.16*d;p.slip=side*.22*a;p.twist=side*.29*a;p.crouch=.29*a;
        p.stance=mix(lead>0?1:0,side>0?1:0,ramp(u,.07,.26));
        p.arms[s]=[-.34*a,side*.24*a,-side*.26*a];p.arms[1-s]=[.4*a,-side*.33*a,side*.18*a];
        p.reach[s]=[0,-.16*a,.36*a];stepPair(s,.03,.30,.40,.67,.19);
      }
      break;
    }
    case 'jab':{
      const a=crest(u,.22,.57,.63,.92);
      z=1.22*ramp(u,.17,.52) +1.04*ramp(u,.435,.607);x=lead*.25*ramp(u,.11,.53);yaw=lead*.11*ramp(u,.11,.57);
      p.crouch=.83*a;p.twist=-lead*.22*a;p.slip=.13*lead*a;p.glove=lead;
      p.arms[l]=[.48*a,-lead*.41*a,lead*.37*a];p.reach[l]=[-lead*.24*a,-.88*a,1.70*a];
      p.arms[b]=[-.34*a,lead*.28*a,-lead*.21*a];stepPair(l,.045,.26,.36,.557);
      if(rebound){
        const recoil=crest(u,.58,.69,.81,.97),leave=ramp(u,.58,.85);
        z-=.74*leave;
        p.arms[l][0]-=.48*recoil;p.reach[l][2]-=.56*recoil;
        p.dy[l]+=step(u,.60,.78,.14);p.dy[b]+=step(u,.74,.94,.10);
      }
      break;
    }
    case 'shot':{
      const a=crest(u,.04,.36,.53,.82),kick=crest(u,.48,.57,.65,.87);p.crouch=.25*a;p.twist=.25*a;
      p.arms[0]=[.14*a+.11*kick+(aim?.pitch??0)*a,(aim?.yaw??0)*a+.13*a,-.25*a];
      p.reach[0]=[.15*a,-.11*a,.43*a-.15*kick];
      p.arms[1]=[.26*a,-.32*a,.12*a];break;
    }
    case 'duck':{
      const a=crest(u,.015,.17,.56,.94);p.crouch=1.36*a;p.slip=side*.43*a;p.twist=side*.34*a;
      p.arms[0]=[.55*a,-.12*a,.39*a];p.arms[1]=[.49*a,.11*a,-.32*a];
      p.reach[0]=[.07*a,-.08*a,-.22*a];p.reach[1]=[-.07*a,-.10*a,-.21*a];
      break;
    }
    case 'cross':{
      const prep=crest(u,.10,.31,.43,.57),hit=crest(u,.36,.63,.67,.84),back=crest(u,.70,.86,.91,.98);
      const h=ramp(u,.30,.61);
      z=2.55*h-.53*ramp(u,.73,.97);x=-lead*.38*h;yaw=lead*.23*prep-lead*.25*h;
      p.crouch=.28*prep+1.04*hit+.13*back;p.twist=lead*.40*prep-lead*.58*hit;p.slip=-lead*.22*hit;
      p.glove=b===0?-1:1;
      p.arms[b]=[-.36*prep+.92*hit-.24*back,lead*.48*prep-lead*.36*hit,-lead*.58*prep+lead*.52*hit];
      p.reach[b]=[lead*.20*hit,-.74*hit,2.15*hit];p.arms[l]=[.39*prep+.64*hit,-lead*.27*hit,lead*.43*hit];
      p.reach[l]=[0,0,-.38*hit];stepPair(b,.075,.30,.34,.58,.21);
      break;
    }
    case 'rise':{
      const drop=crest(u,.07,.31,.47,.66),fold=crest(u,.30,.51,.58,.77),up=crest(u,.51,.67,.72,.95);
      z=2.55*ramp(u,.33,.64)+.31*ramp(u,.51,.64);x=side*.42*ramp(u,.20,.62);yaw=-side*.36*fold+side*.31*up;
      p.crouch=.91*drop+.90*up;p.twist=side*.39*fold-side*.49*up;p.slip=-side*.17*up;p.glove=side;
      p.arms[s]=[.70*fold+.42*up,-side*.27*up,side*.51*fold];p.reach[s]=[side*.11*up,-.71*up,2.29*up];
      p.arms[1-s]=[-.25*up,side*.51*up,-side*.25*up];stepPair(s,.055,.25,.29,.53,.13);
      break;
    }
    case 'nitro':{
      const a=crest(u,.01,.43,.68,.99),v=cap(entry,9),m=mix(.70,.47,grip);
      const t=unit(u/.92);z=v*BEE_TIMES.nitro*.92*(t-.4*t*t)+m*Math.sin(Math.PI*t/2)**2;
      p.pitch=-.080*a;p.spoiler=Math.max(grip,.48*a);p.front=0;
      break;
    }
  }
  return {x,z,yaw,pose:p};
}
export function sampleBeeDrive(d:ReturnType<typeof newBeeDrive>,form:BeeForm,lead:BeeSide,grip:number):BeePose{
  const p=pose(form,lead);
  p.spoiler=grip;p.front=.48*d.steer;p.roll=-.11*d.steer*Math.min(1,Math.abs(d.speed)/5);
  if(form==='robot'){
    const speed=Math.min(1,Math.abs(d.speed)/1.2),phase=(d.phase%Math.PI)/Math.PI;
    for(let k=0;k<2;k++)p.dy[k]=step((phase+k*.50)%1,0,.40,.17*speed);
    p.crouch=.13*speed;p.twist=d.steer*.11;p.arms[0][0]=.12*speed;p.arms[1][0]=.17*speed;
  }
  return p;
}
export type BeePlant={homes:BeePoint[];seats:BeePoint[];swing:boolean[]};
export function plantBee(p:BeePose,last:BeePlant|null,body:Body,future:(k:number)=>Body){
  if(p.form==='vehicle')return{state:null,load:[] as boolean[]};
  const homes:BeePoint[]=[[-.56,0,.33],[.56,0,-.15]];
  const target=(b:Body,k:number)=>{
    const h=homes[k],q=beeWorld(b.yaw,h[0],h[2]+(k===0?-.47:.47)*p.stance);return[b.x+q.x,0,b.z+q.z] as BeePoint;
  };
  const s=last??{homes,seats:[target(body,0),target(body,1)],swing:[false,false]},load:boolean[]=[];
  for(let k=0;k<2;k++){
    const raised=p.dy[k]>.006;if(s.swing[k]&&!raised)s.seats[k]=target(body,k);
    const q=raised?target(future(k),k):s.seats[k],w=beeWorld(-body.yaw,q[0]-body.x,q[2]-body.z);
    const dx=w.x-homes[k][0],dz=w.z-homes[k][2];
    const overflow=Math.hypot(dx,dz)>.75;
    if(!raised&&overflow){s.seats[k]=target(body,k);p.dy[k]=.13;}
    p.dx[k]=cap(dx,.76)*(overflow&&!raised?.39:1);
    p.dz[k]=cap(dz,.78)*(overflow&&!raised?.39:1);
    s.swing[k]=raised||overflow;load[k]=!raised&&!overflow;
  }
  return{state:s,load};
}
export function beePad(s:FullForgePartBlueprint,form:BeeForm){
  const n=s.name;
  if(form==='vehicle'){
    const v=/^Bee(FrontShoulderWheel|RearAnkleRollerWheel)_([LR])_[0-9]$/.exec(n);
    return !v?-1:(v[1]==='RearAnkleRollerWheel'?2:0)+(v[2]==='L'?0:1);
  }
  return n.startsWith('BeeBoxerFootworkBoot_')?s.limbBinding==='shin_l'?0:1:-1;
}
export function beeGround(p:BeePose,g:{floor:number;pads:number[]},load:boolean[],bias:number[]){
  if(!Number.isFinite(g.floor))return null;
  const dy=cap(.022-g.floor,.52),height=g.pads.map(y=>y+dy);
  if(p.form==='vehicle')return{dy,next:[0,0],count:height.filter(v=>v>=.011&&v<.085).length};
  const next=height.slice(0,2).map((y,i)=>Number.isFinite(y)?cap((bias[i]??0)+cap(.022+p.dy[i]-y,.14)*.80,.52):0);
  return{dy,next,count:height.slice(0,2).filter((y,i)=>load[i]&&y>=.009&&y<=.094).length};
}
const offset=new Vector3(),rotation=new Quaternion(),axis=new Euler(0,0,0,'YXZ');
type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export function setBeePart(p:BeePose,s:FullForgePartBlueprint,o:Delta){
  const n=s.name,b=s.limbBinding;
  if(p.form==='vehicle'){
    if(n.startsWith('BeeFrontShoulderWheel_')||n.startsWith('BeeRearAnkleRollerWheel_'))return false;
    const tilting=n.startsWith('BeeActiveSpoiler_'),pitch=cap(p.pitch,.044),wing=tilting?-.42*p.spoiler:0;
    if(tilting){
      offset.set(o.x,o.y-.95,o.z+2.31).applyQuaternion(rotation.setFromEuler(axis.set(wing,0,0)));
      o.y=.95+offset.y+.047*p.spoiler;o.z=offset.z-2.31;
    }
    if(pitch||p.roll){
      rotation.setFromEuler(axis.set(pitch,0,p.roll));offset.set(o.x,o.y-.38,o.z+.06).applyQuaternion(rotation);
      o.x=offset.x;o.y=.38+offset.y;o.z=offset.z-.06;
      if(n.startsWith('BeeAeroFrontSplitter_'))o.y+=Math.max(0,pitch)*.32;
    }
    o.rx=wing+pitch;o.rz=p.roll;
    return tilting||!!pitch||!!p.roll;
  }
  const left=b?.endsWith('_l'),side=left?-1:1,i=left?0:1;
  if(b?.startsWith('shin_')||b?.startsWith('leg_')){
    const t=b.startsWith('shin')?.33+.67*ramp(1.40-o.y,0,.99):.33*ramp(2.56-o.y,0,1.12);
    const shoe=n.startsWith('BeeBoxerFootworkBoot_'),roller=n.startsWith('BeeRearAnkleRollerWheel_'),foot=shoe?1:t;
    const nest=!shoe&&b.startsWith('shin')?.23*unit(p.crouch)*ramp(1.17-o.y,0,.62):0;
    o.y+=foot*(p.dy[i]+p.bias[i])-(1-foot)*p.crouch*.67+(roller?.19+.255*unit(p.crouch):0)+nest;
    o.x+=foot*p.dx[i]+(1-foot)*p.slip*.61;o.z+=foot*p.dz[i];
    return true;
  }
  if(b?.startsWith('arm_')||b?.startsWith('forearm_')){
    // A boxer carries the native stinger retracted against the right gauntlet; the fist, not a distant blade, hits.
    if(/^Bee(PlasmaStingerBlade_R_Core|WristStingerBlade_)/.test(n)){o.z=.63+(o.z-.82)*.12;o.y-=.035;}
    const ax=p.arms[i],ext=p.reach[i],tip=n.startsWith('BeeBoxerGuardGlove_')||n.includes('Stinger');
    // The distal bicep/elbow rows carry some extension into the first exposed forearm rings.
    // Glove and emitter anchors stay unchanged; only the actual elbow carriers bridge the joint.
    const elbow=n.startsWith('BeeBoxerArmGuard_')?Math.floor(Number(n.slice(n.lastIndexOf('_')+1))/2)-64:-1;
    const dorsalBridge=b.startsWith('arm_')&&ext[2]>.45?.17*ramp(elbow,50,75):0;
    const proximal=b.startsWith('forearm')?tip?1:.62+.38*ramp(o.z,.28,.70):ramp(o.z,.09,.47)*.48+dorsalBridge;
    const shx=side*.88,shy=4.06,shz=.025;
    const swap=(p.move==='idle'||p.move==='switch')?p.stance:0;
    const ax0=ax[0]+(left?.21:-.20)*swap;
    rotation.setFromEuler(axis.set(ax0,ax[1],ax[2]));
    offset.set(o.x-shx,o.y-shy,o.z-shz).applyQuaternion(rotation);
    o.x=shx+offset.x+ext[0]*proximal;
    o.y=shy+offset.y-p.crouch+ext[1]*proximal;
    o.z=shz+offset.z+(ext[2]+(left?-.26:.24)*swap)*proximal;
    o.rx=ax0;o.ry=ax[1];o.rz=ax[2];
  }
  if(b==='torso'||b==='head'||b?.includes('arm_')){
    const factor=b==='head'?.4:1,rx=-.075*p.crouch,ry=p.twist*factor;
    rotation.setFromEuler(axis.set(rx,ry,.028*p.slip));offset.set(o.x,o.y-2.82,o.z).applyQuaternion(rotation);
    o.x=offset.x+p.slip;o.z=offset.z;o.y=2.82+offset.y-(b?.includes('arm_')?0:p.crouch);
    o.rx+=rx;o.ry+=ry;o.rz+=.028*p.slip;return true;
  }
  return b?.startsWith('forearm_')??false;
}
export function beeProbe(s:FullForgePartBlueprint,p:BeePose){
  if(p.form==='vehicle')return false;
  if(p.probe==='muzzle')return s.name==='BeeWristStingerHandCannon';
  if(p.probe==='glove')return s.name.startsWith(p.glove===1?'BeeBoxerGuardGlove_R_':'BeeBoxerGuardGlove_L_');
  return false;
}

export type BeeHull={min:BeePoint;max:BeePoint};
export function beeBodyZone(s:FullForgePartBlueprint,form:BeeForm){
  const n=s.name;
  if(form==='vehicle')return /^(WindshieldPane_|BeeCamaroHoodChest_|BeeFastbackSpineCore_|BeeDoorWing_)/.test(n)?0:-1;
  if(n==='BeeRoundHelmetDome'||n.startsWith('BeeHoneycombVisor_'))return 1;
  if(/^(BeeCamaroHoodChest_|BeeFastbackSpineCore_|BeeSealedWaspWaist_)/.test(n))return 0;
  if(/^(BeeSculptedThigh_|BeeSpringShinFrame_|BeeBoxerFootworkBoot_)/.test(n))return s.limbBinding?.endsWith('_l')?2:3;
  return -1;
}
