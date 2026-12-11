/** Superion: one joined airframe, two real sweep hinges and two vector stacks.
 * All distances/speeds are in the fictional arena's world units. */
export type SuperionForm='vehicle'|'robot';
export type SuperionSide=-1|1;
export type SuperionPoint=[number,number,number];
export type SuperionMove='rise'|'brake'|'skid'|'pulse'|'peel'|'lead'|'pass'|'trim'|'reserve'|'pincer'|'surge';
export const SUPERION_LABEL:Record<SuperionMove,string>={
  rise:'并机抬升',brake:'反推收航',skid:'单翼压线',pulse:'机腹定线脉冲',peel:'侧升脱线',lead:'并机锁航迹',pass:'压高交会',
  trim:'对襟配平',reserve:'开翼卸速',pincer:'交汇让层',surge:'双喷补速',
};
export const SUPERION_GUIDE='L 开巡航 · 按住前进/W 建立实速。R 并机稳线，亮起取舍后 T 下降过线或 V 侧升离开。T 单按也需实速与余高；转错会落空。';
export const SUPERION_TIMES:Record<SuperionMove,{duration:number;beats:number[]}> = {
 rise:{duration:1.12,beats:[]}, brake:{duration:1.45,beats:[]}, skid:{duration:1.21,beats:[.56]},
 pulse:{duration:1.36,beats:[.43]}, peel:{duration:1.54,beats:[]},lead:{duration:1.85,beats:[.33]},pass:{duration:2.12,beats:[.62]},
 trim:{duration:.91,beats:[]},reserve:{duration:1.10,beats:[]},pincer:{duration:2.44,beats:[.67]},surge:{duration:1.26,beats:[]},
};
const KEYS=new Set('JGX F VRTQUOLBCK'.replaceAll(' ','').split('').map(k=>'Key'+k));
export const suppressSuperionRepeat=(id:string,k:string,repeat:boolean)=>id==='superion'&&repeat&&KEYS.has(k);
export const clampSuperion=(a:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,a));
const clamp=clampSuperion;
const ease=(a:number,b:number,u:number)=>{const v=clamp((u-a)/(b-a),0,1);return v*v*(3-2*v);};
const bell=(u:number,a:number,b:number,c:number,d:number)=>ease(a,b,u)*(1-ease(c,d,u));
export const superionWorld=(yaw:number,x:number,z:number)=>({x:x*Math.cos(yaw)+z*Math.sin(yaw),z:z*Math.cos(yaw)-x*Math.sin(yaw)});
export const superionBranch=(current:SuperionMove,u:number,next:SuperionMove)=>current==='lead'&&u>=.33&&u<=.86&&(next==='pass'||next==='peel');
export function advanceSuperion(move:SuperionMove,t:number,dt:number,i:number){
 const s=SUPERION_TIMES[move],next=Math.min(s.duration,t+Math.max(0,dt)),hit=s.beats[i];
 if(hit!==undefined&&next>=hit*s.duration-1e-8)return {t:hit*s.duration,u:hit,beat:true,done:false};
 return {t:next,u:next/s.duration,beat:false,done:next>=s.duration};
}
export function superionGate(move:SuperionMove,form:SuperionForm,sky:boolean,stable:boolean,cruise:boolean,combat:boolean,speed:number,height:number,energy:number,axis:number){
 if(!sky||!stable)return '留在高空场，等并机机构完全到位';
 if(['lead','pass','peel','surge','pincer'].includes(move)&&!cruise)return '先打开巡航（L），保持尾喷实速';
 if(move==='lead'&&(!combat||speed<3.6))return '演练中按住前进，至少 3.6 米/秒再稳线';
 if(move==='pass'&&(!combat||speed<4.8||height<3.1))return '需要演练、4.8 米/秒前向实速和 3.1 米余高';
 if(move==='pincer'&&(!combat||energy<100||height<3.35))return '满格且保持 3.35 米余高，再投进交会';
 if(move==='surge'&&(axis<=0||speed<1.8))return '按住前进/W 再点加力';
 if(move==='skid'&&(!combat||form!=='vehicle'))return '只在战机形态演练中用前缘压线';
 if(move==='pulse'&&!combat)return '脉冲只在演练中进入交会线路';
 return null;
}
/** Fore/aft velocity of the owned lead spline. Does not award speed from animation or sideways pose. */
export const superionLeadSpeed=(entry:number,p:number)=>Math.max(0,entry)*(.36+.90*clamp(p,0,1)-.51*clamp(p,0,1)**2);
export type SuperionDrive={v:number;y:number;u:number;across:number;forward:number;rotate:number};
export const newSuperionDrive=(y=0):SuperionDrive=>({v:0,y,u:0,across:0,forward:0,rotate:0});
export function stepSuperionDrive(d:SuperionDrive,dt:number,cruise:boolean,axis:number,turn:number,trim:number){
 const speed=cruise?(axis>0?Math.max(0,axis)*(trim?8.2:11.6):Math.min(0,axis)*3.0):0;
 const n=d.v+(speed-d.v)*(1-Math.exp(-dt*(cruise?(axis?.98:1.36):2.4)));
 const target=cruise?(trim?4.35:3.9)+Math.max(0,n)*.043:0;
 const vy=clamp((target-d.y)*1.95,-1.8,2.5);
 return {v:n,y:Math.max(0,d.y+vy*dt),u:vy,across:0,forward:.5*(n+d.v)*dt,
  rotate:(cruise?turn*clamp(.88-Math.max(0,n)*.055,.24,.88):turn*.40)*dt};
}
export type SuperionPose={kit:'superion';form:SuperionForm;sweepL:number;sweepR:number;cantL:number;cantR:number;vector:number;
 nozzle:number;canard:number;canardSide?:SuperionSide;arm:number;armYaw:number;brace:number;pods:number;probe?:SuperionProbe;probeSide?:SuperionSide;reach:number;reachSide:SuperionSide};
export type SuperionFrame={x:number;y:number;z:number;pitch:number;roll:number;yaw:number;pose:SuperionPose};
const base=(form:SuperionForm,trim:number):SuperionPose=>({kit:'superion' as const,form,sweepL:trim?-.11:.11,sweepR:trim?-.11:.11,
 cantL:0,cantR:0,vector:0,nozzle:1,canard:0,arm:0,armYaw:0,brace:0,pods:0,reach:0,reachSide:-1 as SuperionSide});
export function sampleSuperionCruise(form:SuperionForm,trim:number,v:number,climb:number,turn:number,reduced=false):SuperionFrame{
 const pose=base(form,trim),q=clamp(Math.max(0,v)/12,0,1);
 pose.sweepL+=.22*q;pose.sweepR+=.22*q;pose.nozzle=1-.10*q;pose.vector=clamp(climb*.10,-.22,.32);pose.canard=climb*.06;
 pose.cantL=turn*.07;pose.cantR=-turn*.07;
 return {x:0,y:0,z:0,yaw:0,pitch:-climb*.043,roll:turn*(reduced?.04:.155)*q,pose};
}
export function sampleSuperionVector(move:SuperionMove,u:number,form:SuperionForm,side:SuperionSide,entry:number,trim:number,reduced=false,aim=0,aimPitch=0):SuperionFrame{
 u=clamp(u,0,1);const pose=base(form,trim),w=bell(u,.05,.36,.70,.99),r:SuperionFrame={x:0,y:0,z:0,pitch:0,roll:0,yaw:0,pose};
 const speed=clamp(entry,0,12),swing=bell(u,.12,.39,.67,.94);
 switch(move){
  case 'rise':pose.sweepL-=.24*w;pose.sweepR-=.24*w;pose.vector=-.57*w;pose.nozzle=1-.16*w;pose.brace=.16*w;
   r.y=1.24*ease(.17,.89,u);r.z=.08*ease(.19,.92,u);r.pitch=-.22*w;break;
  case 'brake':pose.sweepL-=.39*w;pose.sweepR-=.39*w;pose.vector=.72*w;pose.nozzle=1+.14*w;pose.brace=.38*w;
   r.z=Math.min(3.4,.44*speed)*(1-(1-u)**3);r.y=-1.50*ease(.16,.93,u);r.pitch=-.19*swing;break;
  case 'skid':{
   const a=bell(u,.19,.49,.64,.92);pose.canard=.88*a;pose.canardSide=side;pose.sweepL+=side*.33*a;pose.sweepR-=side*.33*a;
   r.x=side*1.07*ease(.28,.76,u);r.y=-.38*ease(.23,.58,u)+.29*ease(.67,.95,u);
   r.z=.78*ease(.18,.86,u);r.roll=side*.18*a;r.pitch=.12*a;break;}
  case 'pulse':{const b=bell(u,.06,.31,.43,.80);pose.pods=.33*b;pose.arm=aimPitch*b;pose.armYaw=aim*b;
   pose.sweepL+=.28*b;pose.sweepR+=.28*b;pose.vector=.25*b;r.pitch=.09*b-.15*bell(u,.46,.53,.63,.89);break;}
  case 'peel':pose.sweepL+=.21*w+side*.16*w;pose.sweepR+=.21*w-side*.16*w;pose.vector=-.56*w;pose.nozzle=1-.14*w;
   r.x=side*1.87*ease(.08,.74,u);r.y=1.36*ease(.06,.70,u);r.z=Math.min(2.14,speed*.28)*ease(.0,.85,u);
   r.roll=side*.39*swing;r.pitch=-.37*w;r.yaw=side*.19*ease(.13,.83,u);break;
  case 'lead':pose.sweepL+=.43*w;pose.sweepR+=.43*w;pose.nozzle=1-.13*w;pose.vector=-.13*w;pose.brace=.18*w;
   r.z=1.85*speed*(.36*u+.45*u*u-.17*u*u*u);r.y=.28*ease(.09,.62,u);r.pitch=-.05*w;break;
  case 'pass':{
   const a=bell(u,.18,.49,.68,.98);
   pose.sweepL+=.53*w+side*.11*a;pose.sweepR+=.53*w-side*.11*a;
   pose.cantL=.10*w;pose.cantR=.10*w;pose.vector=.38*a;pose.nozzle=1-.18*a;pose.canard=-.23*a;pose.brace=.32*a;
   r.z=((form==='vehicle'?2.22:3.04)+.27*speed)*ease(.15,.70,u);r.x=side*.31*ease(.25,.75,u);r.y=(form==='vehicle'?-.67:-1.89)*ease(.12,.68,u)+.38*ease(.72,.95,u);
   r.pitch=(form==='vehicle'?.095:.30)*a;r.roll=-side*.10*a;pose.reach=1.1*a;pose.reachSide=side;break;}
  case 'trim':{const b=ease(.11,.83,u);pose.sweepL+=trim?.22*b:-.22*b;pose.sweepR+=trim?.22*b:-.22*b;
   pose.canard=(trim?-.22:.22)*w;pose.vector=(trim?.26:-.26)*w;r.z=Math.min(.9,speed*.12)*ease(0,.93,u);break;}
  case 'reserve':pose.sweepL-=.50*w;pose.sweepR-=.50*w;pose.cantL=.19*w;pose.cantR=.19*w;pose.vector=.57*w;pose.brace=.35*w;
   r.z=Math.min(1.55,speed*.20)*ease(0,.6,u);r.y=.36*ease(.08,.70,u);r.pitch=-.31*w;break;
  case 'pincer':{
   const d=bell(u,.32,.58,.73,.99);
   pose.sweepL-=.28*w+.88*d;pose.sweepR-=.28*w+.88*d;pose.cantL=.05*d;pose.cantR=.05*d;pose.pods=.17*d;pose.arm=.38*d;
   pose.vector=.43*d;pose.brace=.25*d;
   // Keep a far side clear during load, then hinge the leading sections
   // forward as the actual body moves into that occupied layer.
   r.z=(1.65+.12*speed)*ease(.11,.51,u)+3.55*ease(.45,.68,u)+1.08*ease(.56,.67,u);
   r.y=(form==='vehicle'?-.66:-1.88)*ease(.30,.73,u)+.31*ease(.77,.98,u);
   r.pitch=.13*d;r.roll=side*.08*d;break;}
  case 'surge':pose.sweepL+=.60*w;pose.sweepR+=.60*w;pose.vector=-.18*w;pose.nozzle=1-.24*w;pose.brace=.38*w;
   r.z=1.26*(speed*u+4.2*(u*u*u-.5*u*u*u*u));r.y=.62*ease(.18,.93,u);r.pitch=-.06*w;break;
 }
 if(reduced&&!['pass','skid','pincer','pulse'].includes(move)){r.roll*=.30;r.yaw*=.72;} // contact center/pitch/height deliberately preserved.
 return r;
}
type PSpec={name?:string;truckPos:readonly number[];mechaPos:readonly number[]};
type POut={pos:[number,number,number];rot:[number,number,number]};
export function setSuperionPart(q:SuperionPose,s:PSpec,o:POut){
 const n=s.name??'',vehicle=q.form==='vehicle',side=s.truckPos[0]<0?-1:1;
 const rotate=(x:number,y:number,z:number,a:number,b:number)=>{
  const dx=o.pos[0]-x,dz=o.pos[2]-z,c=Math.cos(a),sn=Math.sin(a),ax=c*dx+sn*dz,az=-sn*dx+c*dz;
  const dy=o.pos[1]-y,cb=Math.cos(b),sb=Math.sin(b);
  o.pos[0]=x+ax*cb-dy*sb;o.pos[1]=y+ax*sb+dy*cb;o.pos[2]=z+az;o.rot[1]+=a;o.rot[2]+=b;
 };
 if(n.startsWith('SuperionSweepWing_')||vehicle&&n.startsWith('SuperionDorsalSubWing_')){
  const a=(side<0?q.sweepL:q.sweepR)*side,b=(side<0?q.cantL:q.cantR)*side;
  rotate(side*(vehicle?.68:.58),vehicle?1.72:4.72,vehicle?.45:-.46,a,b);return true;
 }
 if(n.startsWith('SuperionVectorNozzle_')){
  const ix=Number(n.slice(n.lastIndexOf('_')+1)),tier=Math.floor((Math.floor(ix/2)-210)/16);
  const x=side<0?-.48:.56, y=side<0?2.04:1.56,z=side<0?.16:-.06;
  const lever=Math.max(0,tier)/4;
  if(vehicle){
   const cy=1.68,cz=-2.02;const dy=(o.pos[1]-cy)*q.nozzle,dz=o.pos[2]-cz;
   o.pos[0]=side*.48+(o.pos[0]-side*.48)*q.nozzle;
   o.pos[1]=cy+dy*Math.cos(q.vector)-dz*Math.sin(q.vector);
   o.pos[2]=cz+dy*Math.sin(q.vector)+dz*Math.cos(q.vector);
   o.rot[0]+=q.vector;
  }else{
   // First ring remains seated to the shin; downstream ring centers and normals vector from its true axis.
   const a=q.vector*lever;const dy=o.pos[1]-y,dz=o.pos[2]-z;
   o.pos[0]=x+(o.pos[0]-x)*(1+(q.nozzle-1)*lever);
   o.pos[1]=y+dy*Math.cos(a)-dz*Math.sin(a);o.pos[2]=z+dy*Math.sin(a)+dz*Math.cos(a);
   o.rot[0]+=a;
  }
  return true;
 }
 if(n.startsWith('SuperionForwardCanard_')){
  const dx=o.pos[0]-side*(vehicle?.36:.42),a=q.canard*side*(q.canardSide&&q.canardSide!==side?-.30:1);
  o.pos[0]=side*(vehicle?.36:.42)+dx*Math.cos(a);o.pos[1]+=dx*Math.sin(a);o.rot[2]+=a;return true;
 }
 if(n.startsWith('SuperionRotaryGatlingPod_')){
  // Smooth rhumb of the real arm-mounted tube, not a camera or world-origin emitter.
  rotate(vehicle?0:.91,vehicle?1.22:3.92,vehicle?.55:.48,q.armYaw,0);
  const y=vehicle?1.22:3.92,z=vehicle?.55:.48,dy=o.pos[1]-y,dz=o.pos[2]-z,a=q.arm;
  o.pos[1]=y+dy*Math.cos(a)-dz*Math.sin(a);o.pos[2]=z+dy*Math.sin(a)+dz*Math.cos(a);o.rot[0]+=a;return true;
 }
 if(!vehicle&&(n.startsWith('SuperionCrossedForearm_')||n.startsWith('SuperionEscortJetUpperArm_'))){
  const arm=(Math.floor(Number(n.slice(n.lastIndexOf('_')+1))/2)-140);
  if(q.reach>0&&side===q.reachSide){
   const lever=ease(2,98,arm)*q.reach;
   o.pos[2]+=.96*lever;o.pos[0]+=side*.41*lever;o.pos[1]-=.36*lever;
   o.rot[1]+=side*.27*lever;o.rot[0]+=.18*lever;
  }
  const i=(Math.floor(Number(n.slice(n.lastIndexOf('_')+1))/2)-188)/51,k=clamp(i,0,1);
  o.pos[2]+=q.brace*.19*k;o.pos[1]-=q.brace*.21*k;o.rot[0]+=q.brace*.31*k;return true;
 }
 if(n.startsWith('SuperionShoulderIntakePod_')||n.startsWith('SuperionShoulderMissileWarhead_')){
  o.pos[2]-=.10*q.pods;o.rot[0]+=.15*q.pods;return true;
 }
 return false;
}
export type SuperionProbe='pass'|'pincer'|'skid'|'pulse';
export type SuperionHull={min:SuperionPoint;max:SuperionPoint};
export type SuperionFlightGeometry={floor:number;ceiling:number;body:SuperionHull[];vertices:SuperionPoint[];muzzle:{origin:SuperionPoint;axis:SuperionPoint}|null};
export function superionGeometryPart(n:string,form:SuperionForm,probe:SuperionProbe|undefined,side:SuperionSide){
 if(!probe||!n.startsWith('Superion'))return false;
 const ix=Number(n.slice(n.lastIndexOf('_')+1));
 if(!Number.isFinite(ix))return false;
 if(probe==='pulse')return n==='SuperionRotaryGatlingPod_279';
 if(probe==='skid')return n.startsWith(side<0?'SuperionForwardCanard_L_':'SuperionForwardCanard_R_')&&ix>=5;
 if(probe==='pass')return form==='vehicle'?n.startsWith('SuperionSupersonicRadome_')&&ix>=282:
   n.startsWith('SuperionCrossedForearm_')&&ix>=401&&ix%2===(side<0?0:1);
 return n.startsWith('SuperionSweepWing_')&&(Math.floor(ix/2)%28)>=7&&(Math.floor(ix/2)/28)<2.01;
}

export function superionHullSection(n:string,x:number,form:SuperionForm){
 if(/^Superion(?:SupersonicRadome|FighterCanopy|AbdomenSpine_|MatrixCore)/.test(n))return 0;
 if(/^Superion(?:ShoulderIntakePod|ShoulderBallSocket|EscortJetUpperArm|CrossedForearm)/.test(n))
   return x<0?1:2;
 if(/^Superion(?:VectorNozzle|HoverShin|HoverThigh)/.test(n))return form==='vehicle'?0:x<0?3:4;
 return -1;
}
