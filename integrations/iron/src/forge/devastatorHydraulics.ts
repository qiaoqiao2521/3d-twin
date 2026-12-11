export type DevForm='vehicle'|'robot';
export type DevSide=-1|1;
export type DevPoint=[number,number,number];
export type DevMove='hoist'|'bleed'|'chisel'|'lever'|'reposition'|'pump'|'press'|'linkage'|'ballast'|'roller'|'pivot';
export type DevTool='chisel'|'lever'|'press'|'roller';
export const DEV_TUNE:Record<DevMove,{duration:number;beats:number[]}> = {
 hoist:{duration:1.32,beats:[]},bleed:{duration:1.2,beats:[]},chisel:{duration:1.36,beats:[.57]},
 lever:{duration:1.55,beats:[.64]},reposition:{duration:1.5,beats:[]},pump:{duration:1.47,beats:[.36,.55,.74]},
 press:{duration:1.93,beats:[.64]},linkage:{duration:1.04,beats:[]},ballast:{duration:1.14,beats:[]},
 roller:{duration:2.19,beats:[.66]},pivot:{duration:1.46,beats:[]}
};
export const DEV_LABEL:Record<DevMove,string>={
 hoist:'举臂负载',bleed:'卸压回斗',chisel:'斗唇吃劲',lever:'吊臂抵梁',reposition:'泄压挪座',
 pump:'驻载蓄压',press:'实斗压实',linkage:'长短连杆',ballast:'反衡配重',roller:'滚筒压铠',pivot:'差动摆位'
};
export const DEV_GUIDE='L 开地面传动。普通 T 就能压斗；停止进退、R 驻载三次可蓄更大推程。Q 换低位长斗/高位短斗，V 泄压挪座；错误高度和角度会落空。';
const KEYS=new Set('JGX F VRTQUOLBCK'.replaceAll(' ','').split('').map(k=>'Key'+k));
export const suppressDevRepeat=(id:string,key:string,repeat:boolean)=>id==='devastator'&&repeat&&KEYS.has(key);
export const clampDev=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const clamp=clampDev;
const ease=(a:number,b:number,n:number)=>{const t=clamp((n-a)/(b-a),0,1);return t*t*(3-2*t);};
const bell=(t:number,a:number,b:number,c:number,d:number)=>ease(a,b,t)*(1-ease(c,d,t));
export const devWorld=(yaw:number,x:number,z:number)=>({x:Math.cos(yaw)*x+Math.sin(yaw)*z,z:Math.cos(yaw)*z-Math.sin(yaw)*x});
export function advanceDev(move:DevMove,t:number,dt:number,i:number){
 const a=DEV_TUNE[move],n=Math.min(a.duration,t+Math.max(0,dt)),b=a.beats[i];
 if(b!==undefined&&n>=b*a.duration-1e-7)return {t:b*a.duration,u:b,beat:true,done:false};
 return {t:n,u:n/a.duration,beat:false,done:n>=a.duration};
}
export function devGate(move:DevMove,form:DevForm,ground:boolean,stable:boolean,combat:boolean,drive:boolean,speed:number,energy:number){
 if(!ground||!stable)return '机组须在地面、两种形态之一完全到位';
 if((move==='press'||move==='pump'||move==='lever'||move==='roller')&&Math.abs(speed)>.65)return '等履带或两只底座停稳，再把负载交给工作臂';
 if(['press','lever','roller','chisel'].includes(move)&&!combat)return '实际触碰在演练里测量';
 if(move==='roller'&&(form!=='robot'||energy<100))return '仅统领形态充满能量才能让真实滚筒工作';
 if(move==='pivot'&&(!drive||Math.abs(speed)>.80))return '先开地面传动并松开前后，再用差动摆位';
 return null;
}
export function stepDevPressure(v:number,dt:number,speed:number,turn:number){
 return Math.max(0,Math.min(1,v)-Math.max(0,dt)*(.092+.095*Math.abs(speed)+.40*Math.abs(turn)));
}
export const earnDevPressure=(v:number,numberOfRealSupports:number,total=.34)=>numberOfRealSupports<2?v:clamp(v+total,0,1);
export const spendDevPressure=(move:DevMove,value:number)=>move==='press'||move==='bleed'||move==='roller'?0:
 move==='reposition'?Math.max(0,value-.56):move==='pivot'?Math.max(0,value-.38):move==='linkage'?Math.max(0,value-.18):value;
export type DevDrive={speed:number;turnSpeed:number;phase:number;forward:number;turn:number;left:number;right:number};
export const newDevDrive=():DevDrive=>({speed:0,turnSpeed:0,phase:0,forward:0,turn:0,left:0,right:0});
export function stepDevDrive(d:DevDrive,dt:number,form:DevForm,drive:boolean,axis:number,turn:number){
 const top=form==='vehicle'?6.2:3.2,goal=drive?(axis>=0?top:2.2)*axis:0,tgt=drive?turn*(form==='vehicle'?.65:.46):turn*.28;
 const s=d.speed+(goal-d.speed)*(1-Math.exp(-dt*(axis?2.6:4.4))),r=d.turnSpeed+(tgt-d.turnSpeed)*(1-Math.exp(-dt*6.4));
 const dz=(s+d.speed)*.5*dt,angle=(r+d.turnSpeed)*.5*dt;
 return {speed:s,turnSpeed:r,phase:d.phase+Math.hypot(dz,angle*1.2)*5.15,forward:dz,turn:angle,
  left:d.left+dz+1.28*angle,right:d.right+dz-1.28*angle};
}
export type DevPose={kit:'devastator';form:DevForm;reach:number;upper:number;lower:number;bucket:number;blade:number;
 crane:number;craneYaw:number;craneReach:number;toolY:number;drum:number;drumPitch:number;drumReach:number;bodyDrop:number;link:number;track:[number,number];
 lift:[number,number];offset:[DevPoint,DevPoint];bias:[number,number];probe?:DevTool;probeSide?:DevSide};
export type DevFrame={x:number;z:number;yaw:number;pose:DevPose};
export const newDevPose=(form:DevForm,link:number):DevPose=>({kit:'devastator',form,reach:0,upper:0,lower:0,bucket:0,blade:0,crane:0,
 craneYaw:0,craneReach:0,toolY:0,drum:0,drumPitch:0,drumReach:0,bodyDrop:0,link,track:[0,0],lift:[0,0],offset:[[0,0,0],[0,0,0]],bias:[0,0]});
const step=(p:DevPose,i:0|1,t:number,from:number,to:number,high:number)=>{if(t>from&&t<to)
 p.lift[i]=high*Math.sin(Math.PI*(t-from)/(to-from))**2;};
export function sampleDevDrive(d:DevDrive,form:DevForm,link:number){
 const p=newDevPose(form,link),c=Math.min(1,(Math.abs(d.speed)+Math.abs(d.turnSpeed)*1.4)/3);
 p.track=[d.left,d.right];p.upper=Math.sin(d.phase*2)*.044*c;p.drum=d.phase*.28;
 if(form==='robot'&&c>.03){
  const f=d.phase/(2*Math.PI);
  step(p,0,f-Math.floor(f),.11,.53,.08+.18*c);
  const n=f+.5;step(p,1,n-Math.floor(n),.11,.53,.08+.18*c);
 }
 return p;
}
export function sampleDevastatorHydraulics(move:DevMove,t:number,form:DevForm,side:DevSide,pressure:number,link:number,reduced=false,aim=0,pitch=0):DevFrame{
 t=clamp(t,0,1);pressure=clamp(pressure,0,1);
 const p=newDevPose(form,link),r:DevFrame={x:0,z:0,yaw:0,pose:p},w=bell(t,.045,.32,.71,.99),
   working=bell(t,.19,.54,.73,.98),near=side<0?0:1,far=near===0?1:0,vehicle=form==='vehicle';
 switch(move){
 case 'hoist':p.upper=-.57*w;p.lower=.31*w;p.bucket=-.35*w;p.crane=-.19*w;p.drum=.3*w;p.bodyDrop=.11*w;break;
 case 'bleed':p.upper=.17*w;p.lower=-.37*w;p.bucket=.25*w;p.crane=.26*w;p.drum=-.68*w;p.blade=.22*w;break;
 case 'chisel':p.reach=(vehicle?1.02:.63)*working;p.upper=(vehicle?-.02:-.17)*w;p.lower=(vehicle?-.11:-.29)*working;
  p.toolY=(vehicle?-.44:.22)*working;p.bucket=.41*working;r.z=.92*ease(.11,.66,t);
  if(!vehicle){step(p,near,t,.09,.37,.16);step(p,far,t,.24,.48,.13);} break;
 case 'lever':p.crane=(vehicle?.42:.64)*working+pitch*working;p.craneYaw=aim*working;p.craneReach=(vehicle?1.55:1.43)*working;p.drumPitch=-.25*w;
  r.z=.65*ease(.18,.72,t);p.bodyDrop=.04*w;break;
 case 'reposition':
  p.upper=-.23*w;p.lower=.29*w;p.crane=.25*w;p.drumPitch=.15*w;p.bodyDrop=.14*w;
  r.yaw=side*(.38+.21*pressure)*ease(.12,.80,t);r.x=side*.34*ease(.26,.79,t);
  if(!vehicle){step(p,near,t,.13,.43,.20);step(p,far,t,.48,.78,.15);}break;
 case 'pump':{
  const squeeze=(Math.sin(Math.PI*3*ease(.15,.81,t))**2)*w;
  p.upper=-.15*w+.07*squeeze;p.lower=-.31*w-.12*squeeze;p.bucket=.14*w;p.crane=-.12*w;
  p.drum=1.45*ease(.12,.83,t);p.drumPitch=.31*w;p.bodyDrop=(.13+.08*squeeze)*w;p.blade=.15*w;
  break;
 }
 case 'press':{
  const thrust=bell(t,.24,.58,.70,.98);
  p.upper=-(link?.55:vehicle?.07:.48)*thrust;
  p.toolY=(link?.44:vehicle?-.085+.02*pressure:.24)*thrust;
  p.lower=-(link?.41:.66)*thrust;p.bucket=(link?.38:.47)*thrust;
  p.reach=(link?.43:1.16)*thrust*(.92+.24*pressure);
  p.drumPitch=(link?.45:.23)*w;p.drum=-1.30*w;p.crane=.24*w;p.bodyDrop=.14*w;
  r.z=(.82+(link?.12:.79)*pressure)*ease(.13,.61,t);r.yaw=side*.10*ease(.17,.55,t);
  if(!vehicle){step(p,near,t,.16,.40,.13);step(p,far,t,.30,.53,.14);}
  break;
 }
 case 'linkage':{
  const v=1-link;p.link=link+(v-link)*ease(.10,.90,t);
  p.upper=(v-link)*-.12*w;p.lower=(v-link)*.18*w;p.bucket=(v-link)*.37*w;p.crane=-.10*w;
  break;
 }
 case 'ballast':p.crane=-.34*w;p.drumPitch=.71*w;p.drum=.58*w;p.bodyDrop=.22*w;p.upper=-.16*w;p.lower=.28*w;p.blade=.10*w;break;
 case 'roller':
  p.upper=-.34*w;p.lower=.48*w;p.bucket=-.22*w;p.crane=.23*w;p.drumPitch=1.04*working;
  p.drum=9.7*ease(.27,.88,t);p.drumReach=1.53*working;p.bodyDrop=.12*w;
  r.z=1.91*ease(.18,.61,t);r.yaw=side*.10*ease(.13,.53,t);
  step(p,near,t,.11,.33,.12);step(p,far,t,.34,.47,.16);step(p,near,t,.49,.60,.12);break;
 case 'pivot':p.upper=-.26*w;p.lower=.30*w;p.crane=.37*w;p.drumPitch=.28*w;
  r.yaw=side*.66*ease(.10,.92,t);if(!vehicle){step(p,near,t,.14,.43,.15);step(p,far,t,.49,.79,.15);}break;
 }
 // Native bodies remain upright. Reduced motion removes only unused beacon/drum idle motion, not active shape.
 if(reduced&&move!=='pump'&&move!=='roller')p.drum*=.25;
 return r;
}
type Shape={name:string;truckPos:readonly number[];mechaPos:readonly number[]};
type Part={x:number;y:number;z:number;rx:number;ry:number;rz:number};
const suffix=(s:string)=>Number(s.slice(s.lastIndexOf('_')+1));
const isRight=(n:string)=>/^Dev(?:ExcavatorArm_|BucketClaw_|RipperClaw_)/.test(n);
export const isDevPart=(n:string)=>/^Dev(?:astator|BucketClaw|RipperClaw|ExcavatorArm|Crane|AmberBeacon|MixerDrum)/.test(n)||
 n.startsWith('ConstructiconCabGlass_')||n.startsWith('LongHaulPelvisGirdle_');
export function devPad(s:Shape,form:DevForm){
 if(!s.name.startsWith('DevastatorCaterpillarTrackLink_'))return -1;
 const i=suffix(s.name);if(form==='robot'&&(Math.floor(i/2)-80)%65>4)return -1;
 return s.truckPos[0]<0?0:1;
}
export function devToolPart(s:Shape,move:DevTool){
 const n=s.name,i=suffix(n);
 return move==='chisel'||move==='press'?(/^Dev(?:BucketClaw|RipperClaw)_/.test(n)&&i>420):
   move==='lever'?n==='DevCraneSiegeCannonBarrel'||n.startsWith('DevCraneBoom_')&&i>=340:
   n.startsWith('DevMixerDrum_')&&i>=126;
}
const rotateX=(q:DevPoint,k:DevPoint,a:number)=>{const dy=q[1]-k[1],dz=q[2]-k[2],c=Math.cos(a),s=Math.sin(a);
 q[1]=k[1]+dy*c-dz*s;q[2]=k[2]+dy*s+dz*c;};
const rotateY=(q:DevPoint,k:DevPoint,a:number)=>{const dx=q[0]-k[0],dz=q[2]-k[2],c=Math.cos(a),s=Math.sin(a);
 q[0]=k[0]+dx*c+dz*s;q[2]=k[2]-dx*s+dz*c;};
export function setDevPart(p:DevPose,s:Shape,o:Part){
 const n=s.name,i=suffix(n),vehicle=p.form==='vehicle',side=s.truckPos[0]<0?0:1;
 if(!isDevPart(n))return false;
 if(n.startsWith('DevastatorCaterpillarTrackLink_')&&vehicle){
  const id=Math.floor(i/2)-80;
  // A real closed tread run. Lower links move opposite rolling world travel;
  // upper links return along the other side of the same sprockets.
  const zs=-2.17,ze=2.08,cy=.52,r=.34,g=ze-zs,arc=Math.PI*r,C=2*g+2*arc;
  const k=id*C/130;
  const u=((k-p.track[side])%C+C)%C;
  if(u<g){o.y=cy-r;o.z=zs+u;}
  else if(u<g+arc){const a=(u-g)/r;o.y=cy-r*Math.cos(a);o.z=ze+r*Math.sin(a);o.rx-=a;}
  else if(u<2*g+arc){o.y=cy+r;o.z=ze-(u-g-arc);o.rx-=Math.PI;}
  else {const a=(u-2*g-arc)/r;o.y=cy+r*Math.cos(a);o.z=zs-r*Math.sin(a);o.rx-=a+Math.PI;}
  return true;
 }
 if(!vehicle&&(n.startsWith('DevastatorCaterpillarTrackLink_')||n.startsWith('DevastatorPillarKnee_')||n.startsWith('DevastatorDriveSprocket_')||n.startsWith('DevastatorSquatThigh_'))){
  const sideR=s.mechaPos[0]<0?0:1,k=1-ease(.16,2.60,s.mechaPos[1]),of=p.offset[sideR],b=p.bias[sideR];
  o.x+=k*of[0];o.z+=k*of[2];o.y+=k*(p.lift[sideR]+b)-p.bodyDrop*(1-k)*.30;return true;
 }
 if(isRight(n)){
  const q:DevPoint=[o.x,o.y,o.z],
   shoulder:DevPoint=vehicle?[.72,1.45,-.25]:[1.48,4.64,.14],
   elbow:DevPoint=vehicle?[.72,2.85,1.05]:[2.58,2.82,.06],
   wrist:DevPoint=vehicle?[.72,2.58,1.77]:[2.36,1.06,.78];
  const inBucket=i>=384,downstream=i>=248;
  const ua=p.upper-(vehicle?.075:.13)*p.link,la=p.lower;
  const re=clamp((i-245)/138,0,1);
  if(inBucket){
   const ba=p.bucket*(n.startsWith('DevRipperClaw_')?-.42:1);
   rotateX(q,wrist,ba);o.rx+=ba;
  }
  if(downstream){rotateX(q,elbow,la);o.rx+=la;}
  rotateX(q,shoulder,ua);o.rx+=ua;
  q[2]+=p.reach*re;q[0]-=(vehicle?.15:.56)*p.reach*re;
  q[1]+=(vehicle?.015:.17)*re+p.toolY*re;
  o.x=q[0];o.y=q[1]-(vehicle?0:p.bodyDrop*.70);o.z=q[2];return true;
 }
 if(n.startsWith('DevCraneBoom_')||n==='DevCraneSiegeCannonBarrel'){
  const q:DevPoint=[o.x,o.y,o.z],k:DevPoint=vehicle?[-.72,1.52,-.25]:[.96,5.26,-.48];
  const u=n==='DevCraneSiegeCannonBarrel'?1: ease(7,213,i),a=(.53+.47*u)*p.crane,ay=(.50+.50*u)*p.craneYaw;
    q[2]+=p.craneReach*u;
  rotateX(q,k,a);rotateY(q,k,ay);o.x=q[0];o.y=q[1]-(vehicle?0:p.bodyDrop);o.z=q[2];o.rx+=a;o.ry+=ay;return true;
 }
 if(n.startsWith('DevMixerDrum_')||n.startsWith('DevastatorLeftShoulder_')||n.startsWith('DevastatorLeftHammerArm_')){
  const q:DevPoint=[o.x,o.y,o.z],isDrum=n.startsWith('DevMixerDrum_'),scale=isDrum?1:ease(180,290,i);
  if(isDrum){
   const x=vehicle?-.62:-1.92,y=vehicle?1.34:4.58,dx=q[0]-x,dy=q[1]-y,c=Math.cos(p.drum),v=Math.sin(p.drum);
   q[0]=x+dx*c-dy*v;q[1]=y+dx*v+dy*c;o.rz+=p.drum;
  }
  const root:DevPoint=vehicle?[-.62,1.34,-1.4]:[-1.5,4.64,.20],angle=p.drumPitch*scale*(vehicle?.19:1);
  rotateX(q,root,angle);
  q[2]+=p.drumReach*scale;q[0]-=.40*p.drumReach*scale;
  o.x=q[0];o.y=q[1]-(vehicle?0:p.bodyDrop);o.z=q[2];o.rx+=angle;return true;
 }
 if((n.startsWith('DevastatorDozerBlade_')||n.startsWith('DevastatorDozerClevis_'))&&vehicle){
  const q:DevPoint=[o.x,o.y,o.z];rotateX(q,[0,.75,2.18],-p.blade);o.y=q[1];o.z=q[2];o.rx-=p.blade;return true;
 }
 if(!vehicle){o.y-=p.bodyDrop;return true;}
 return false;
}

export type DevRoot={x:number;z:number;yaw:number};
export type DevPlant={anchor:[{x:number;z:number}|null,{x:number;z:number}|null]};
export type DevHull={min:DevPoint;max:DevPoint};
export type DevGeometry={floor:number;pads:[number,number];partPoints:DevPoint[];body:DevHull[]};
export function plantDev(p:DevPose,prior:DevPlant|null,root:DevRoot,landing=(i:0|1)=>root){
 if(p.form==='vehicle')return {state:null,loaded:[true,true] as [boolean,boolean]};
 const q:DevPlant=prior??{anchor:[null,null]},loaded:[boolean,boolean]=[false,false];
 for(const i of [0,1] as const){
  const sx=i===0?-1.24:1.24,home=devWorld(root.yaw,sx,.10),dx=root.x+home.x,dz=root.z+home.z;
  if(p.lift[i]>.005){q.anchor[i]=null;const follow=landing(i),w=devWorld(follow.yaw,sx,.1),target=devWorld(-root.yaw,follow.x+w.x-dx,follow.z+w.z-dz);
   p.offset[i]=[clamp(target.x,-.38,.38),0,clamp(target.z,-.53,.53)];continue;}
  const a=q.anchor[i]??{x:dx,z:dz};q.anchor[i]=a;
  const v=devWorld(-root.yaw,a.x-dx,a.z-dz),err=Math.hypot(v.x,v.z);
  if(err>.88){q.anchor[i]=null;continue;}
  p.offset[i]=[clamp(v.x,-.57,.57),0,clamp(v.z,-.71,.71)];loaded[i]=true;
 }
 return {state:q,loaded};
}
/** Local length corrections avoid correcting buried metal by floating the actor on its bucket. */
/** During the fold, no single authored named pad is valid as a leg or working track.
 * Preserve whole-rig floor clearance only; no grounded resource credit can be earned. */
export const devTransportFloor=(y:number)=>Number.isFinite(y)?.022-y:0;
export function devGround(p:DevPose,g:DevGeometry,load:readonly boolean[],last:[number,number]){
 if(!Number.isFinite(g.floor)||!g.pads.every(Number.isFinite))return null;
 const base=.022,goal=g.pads.map((y,i)=>y-p.lift[i]),floor=Math.min(...goal);
 const lower=base-floor,dy=Math.max(lower,base-g.floor);
 const next:[number,number]=p.form==='vehicle'?[0,0]:[0,1].map(i=>clamp(last[i]-.70*(g.pads[i]+dy-base-p.lift[i]),-.44,.44)) as [number,number];
 const count=g.pads.filter((y,i)=>load[i]&&y+dy>=.004&&y+dy<=.085).length;
 return {dy,next,count};
}
export function devHullZone(s:Shape,form:DevForm){
 const n=s.name;
 if(/^(DevastatorTitanChestHull|DevastatorPurpleChestShield|DevastatorDozerClevis|DevastatorVortexGrinder|ConstructiconCabGlass)/.test(n))return 0;
 if(/^(DevastatorCaterpillarTrackLink|DevastatorPillarKnee|DevastatorDriveSprocket|DevastatorSquatThigh)/.test(n))return s.truckPos[0]<0?1:2;
 if(form==='robot'&&/^(DevastatorHeavyHelm|DevastatorCrimsonVisor)/.test(n))return 3;
 return -1;
}
