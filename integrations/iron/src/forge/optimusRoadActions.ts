import {Euler,Quaternion,Vector3} from 'three';
import type {FullForgePartBlueprint} from './forgeAssembly514';

export type OpForm='vehicle'|'robot';
export type OpMove='enter'|'settle'|'peel'|'shunt'|'screen'|'shelter'|'backhand'|'packet'|'clearance'|'relay'|'carry';
export type OpPoint=[number,number,number];
type Side=-1|1;
type Body={x:number;z:number;yaw:number};
type Probe='cover'|'blade'|'emitter';
export type OpPose={
  kit:'optimus';move:OpMove|'idle';form:OpForm;side:Side;
  left:OpPoint;right:OpPoint;deck:number;front:number;lean:number;head:number;foreLead:number;
  feet:number[];depth:number[];height:number[];bias:number[];
  waistYaw:number;torsoPitch:number;rootLift:number;stance:number;
  elbows:[number,number];wrists:[number,number];grip:number;
  chestOpen:number;matrixCharge:number;bladeCharge:number;cannonCharge:number;cannonDeploy:number;recoil:number;impact:number;
  handL?:OpPoint;handR?:OpPoint;bladeAim?:OpPoint;
  handRotationL?:OpPoint;handRotationR?:OpPoint;
  probe?:Probe;targets?:{point:OpPoint;radius:number}[];shots?:[OpPoint,OpPoint][];
};
export const OP_LABEL:Record<OpMove,string>={
  enter:'重装跃起',settle:'重装震地',peel:'装甲侧闪',shunt:'战术后撤',screen:'破甲横扫',
  shelter:'装甲防御',backhand:'能量剑三连',packet:'离子炮击',clearance:'矩阵终结',relay:'矩阵终结',carry:'重装冲撞',
};
export const OP_TIME:Record<OpMove,number>={
  enter:1.25,settle:1.65,peel:.78,shunt:.90,screen:1.65,shelter:1.10,backhand:2.10,packet:1.45,clearance:3.60,relay:3.60,carry:.85,
};
/** Shared action beats, used by animation, gameplay and VFX. O is only a legacy alias of T. */
export const OP_BEATS:Partial<Record<OpMove,readonly number[]>>={
  backhand:[.25,.52,.79],packet:[.45],screen:[.34,.66],clearance:[.66],relay:[.66],settle:[.61],carry:[.46],
};
export const OP_KEYS:ReadonlySet<string>=new Set(['KeyJ','KeyG','KeyX','KeyF','KeyV','KeyR','KeyT','KeyQ','KeyU','KeyO','KeyL','KeyB','KeyC']);
export const suppressOpRepeat=(character:string,code:string,repeat:boolean)=>character==='optimus'&&repeat&&OP_KEYS.has(code);
export const OP_DEMO:readonly OpMove[]=['backhand','packet','screen','clearance'];
const sat=(n:number)=>Math.max(0,Math.min(n,1));
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const smooth=(n:number)=>{const u=sat(n);return u*u*(3-2*u);};
const ramp=(u:number,a:number,b:number)=>smooth((u-a)/(b-a));
const peak=(u:number,a:number,b:number,c:number,d:number)=>ramp(u,a,b)*(1-ramp(u,c,d));
const safe=(v:number)=>Number.isFinite(v)?v:0;
const bounded=(n:number,r:number)=>Math.max(-r,Math.min(r,n));
const vector=(a:OpPoint,b:OpPoint,w:number):OpPoint=>[mix(a[0],b[0],w),mix(a[1],b[1],w),mix(a[2],b[2],w)];
type Key=[number,number,number,number];
function track(u:number,keys:readonly Key[]):OpPoint{
  if(u<=keys[0][0])return keys[0].slice(1) as OpPoint;
  for(let i=1;i<keys.length;i++)if(u<=keys[i][0]){
    const a=keys[i-1],b=keys[i],w=smooth((u-a[0])/(b[0]-a[0]));
    return [mix(a[1],b[1],w),mix(a[2],b[2],w),mix(a[3],b[3],w)];
  }
  return keys[keys.length-1].slice(1) as OpPoint;
}
const RIGHT_HOME:OpPoint=[1.48,3.44,.44],LEFT_HOME:OpPoint=[-.78,3.48,.56];
const SWORD_HOME=new Vector3(0,1,0).applyEuler(new Euler(Math.PI*.73,-.06,-.28,'XYZ')).normalize();
const SWORD_HOME_POINT=SWORD_HOME.toArray() as OpPoint;
export function opGate(_move:OpMove,_form:OpForm,road:boolean,transforming:boolean,_battle:boolean,_entry:number){
  if(transforming)return '变形完成后立即接招';
  if(!road)return '返回地面战场后使用剑炮';
  // The input router owns the vehicle-to-robot transition before the T timeline begins.
  return null;
}
export function opCanBranch(prior:OpMove,u:number,next:OpMove,form:OpForm){
  if(next==='peel'||next==='shelter')return u>=.72&&prior!=='clearance'&&prior!=='relay';
  return prior==='screen'&&u>=.70&&u<=.92&&(next==='backhand'||next==='packet'||next==='clearance'&&form==='robot');
}
export function opCoverWindow(move:OpMove,u:number){return move==='shelter'&&u>=.12&&u<=.76;}
/** Compatibility only. The former two-projectile O ability has become the T choreography. */
export function opRelayRight(_move:OpMove,_u:number){return false;}
export function advanceOp(clock:number,dt:number,move:OpMove,index:number){
  const duration=OP_TIME[move],next=clock+Math.max(0,safe(dt)),contact=OP_BEATS[move]?.[index];
  if(contact!==undefined&&next>=contact*duration)return{sec:contact*duration,u:contact,hit:true,done:false};
  return{sec:Math.min(duration,next),u:sat(next/duration),hit:false,done:next>=duration};
}
export function opPacketTrim(deg:number,heading:number){
  return{pitch:Math.max(-.58,Math.min(.50,(-12-deg)*Math.PI/180)),yaw:bounded(heading*Math.PI/180,.65)};
}
export function opTransformPath(yaw:number,x:number,z:number){
  return{x:x*Math.cos(yaw)+z*Math.sin(yaw),z:z*Math.cos(yaw)-x*Math.sin(yaw)};
}
export function opRoadArc(length:number,angle:number,t:number){
  if(Math.abs(angle)<1e-6)return{x:0,z:length*t,yaw:0};
  const h=angle*t,r=length/angle;
  return{x:r*(1-Math.cos(h)),z:r*Math.sin(h),yaw:h};
}
export function newOpDrive(){return{speed:0,phase:0,travel:0,steer:0};}
export function stepOpDrive(d:ReturnType<typeof newOpDrive>,dt:number,enabled:boolean,forward:number,turn:number,form:OpForm){
  const t=Math.max(0,Math.min(.20,safe(dt))),target=enabled?bounded(safe(forward),1)*(form==='vehicle'?10.2:4.2):0;
  const rate=Math.abs(target)>Math.abs(d.speed)?(form==='vehicle'?7.2:9):10;
  const speed=d.speed+bounded(target-d.speed,rate*t);
  const steer=enabled?d.steer+(bounded(turn,1)-d.steer)*Math.min(1,t*9):d.steer*(1-Math.min(1,t*9));
  const travel=(speed+d.speed)*.5*t;
  return{speed,steer,travel,phase:d.phase+Math.abs(travel)*(form==='vehicle'?1:2.3)};
}
export function opDriveTurn(form:OpForm,speed:number,steer:number,dt:number){
  return (form==='vehicle'?bounded(speed/3.7,1)*.65:1.55)*safe(steer)*safe(dt);
}
function base(form:OpForm,side:Side,move:OpPose['move']):OpPose{
  return{kit:'optimus',move,form,side,left:[0,0,0],right:[0,0,0],deck:0,front:0,lean:0,head:0,foreLead:0,
    feet:[0,0],depth:[0,0],height:[0,0],bias:[0,0],waistYaw:0,torsoPitch:0,rootLift:0,stance:0,
    elbows:[0,0],wrists:[0,0],grip:0,chestOpen:0,matrixCharge:0,bladeCharge:0,cannonCharge:0,cannonDeploy:0,recoil:0,impact:0};
}
function step(u:number,a:number,b:number,len:number){
  if(u<a||u>=b)return 0;
  return Math.sin(Math.PI*sat((u-a)/(b-a)))**2*len;
}
function hitPulse(u:number,at:number){return peak(u,at-.025,at,at+.025,at+.10);}
const hitEnvelope=(u:number,beats:readonly number[])=>Math.max(...beats.map(at=>hitPulse(u,at)),0);

/** Authored body motion is identical with reduced motion; that preference only changes the camera/VFX. */
export function sampleOptimusRoad(move:OpMove,u:number,form:OpForm,side:Side,entry:number,_reduced=false,_cover=false){
  u=sat(safe(u));entry=safe(entry);
  const p=base(form,side,move),r=form==='robot',active=peak(u,0,.12,.84,1);
  let x=0,z=0,yaw=0;
  const stride=(a:number,b:number,c:number,d:number,h=.24)=>{
    const k=side<0?0:1;p.height[k]=step(u,a,b,h);p.height[1-k]=step(u,c,d,h*.9);
  };
  p.impact=hitEnvelope(u,OP_BEATS[move]??[]);
  if(!r){
    // The truck fights with a visible ramming chassis, suspension and mounted cannon.
    const drive=ramp(u,.10,.68),load=peak(u,.02,.17,.66,.94);
    if(move==='packet'){
      p.cannonCharge=peak(u,.04,.34,.45,.62);p.recoil=hitPulse(u,.45);
      p.cannonDeploy=peak(u,.01,.25,.68,1);
      p.deck=-.10*load+.09*p.recoil;p.torsoPitch=-.08*p.recoil;
    }else if(move==='backhand'||move==='screen'||move==='carry'){
      const length=move==='screen'?5.1:move==='carry'?6.0:3.4;
      z=length*drive;p.deck=-.14*load;p.torsoPitch=.10*load-.13*p.impact;
      p.front=side*.18*load;p.lean=-side*.05*load;
    }else if(move==='peel'){
      ({x,z,yaw}=opRoadArc(3.9,side*.85,drive));p.front=side*.64*load;p.lean=-side*.12*load;
    }else if(move==='shunt'){
      ({x,z,yaw}=opRoadArc(-2.6,side*.48,drive));p.front=-side*.55*load;
    }else if(move==='enter'){
      z=2.1*drive;p.rootLift=step(u,.12,.77,.65);p.torsoPitch=-.12*load;
    }else if(move==='settle'){
      z=bounded(entry,10.2)*.25*drive;p.deck=-.28*hitPulse(u,.61);p.rootLift=step(u,.12,.61,.44);
    }else if(move==='shelter'){p.deck=-.20*active;p.torsoPitch=.06*active;}
    return{pose:p,x,z,yaw};
  }
  switch(move){
    case 'enter':{
      p.rootLift=step(u,.12,.76,2.05);p.deck=-.24*peak(u,0,.10,.15,.25)-.30*hitPulse(u,.78);
      p.left=[-.75*active,0,-.28*active];p.right=[-.85*active,0,.20*active];
      p.elbows=[-.42*active,-.36*active];p.height=[.28*active,.20*active];p.torsoPitch=-.09*active;
      z=.60*ramp(u,.12,.76);break;
    }
    case 'settle':{
      p.rootLift=step(u,.16,.61,1.25);p.deck=-.36*peak(u,.54,.61,.70,1);
      p.handR=track(u,[[0,...RIGHT_HOME],[.22,.65,5.18,.55],[.43,.55,5.32,.70],[.61,1.20,4.10,1.10],[.72,1.45,3.80,1.05],[1,...RIGHT_HOME]]);
      p.bladeAim=track(u,[[0,...SWORD_HOME_POINT],[.24,.1,.99,.02],[.43,.1,.99,.02],[.61,.1,-.50,.86],[.74,.2,-.5,.84],[1,...SWORD_HOME_POINT]]);
      p.grip=peak(u,.08,.23,.70,.94);p.waistYaw=-.12*active;p.torsoPitch=.24*hitPulse(u,.61);
      p.bladeCharge=.45*active;z=.45*ramp(u,.39,.61);break;
    }
    case 'peel':{
      x=side*2.55*ramp(u,.06,.76);z=-.35*ramp(u,.06,.76);
      p.rootLift=step(u,.10,.70,.45);p.deck=-.24*active;p.lean=-side*.18*active;
      p.left=[-.32*active,side*.35*active,-.28*active];p.right=[-.32*active,side*.35*active,.22*active];
      stride(.04,.45,.20,.73,.31);break;
    }
    case 'shunt':{
      z=-2.15*ramp(u,.06,.77);x=side*.34*ramp(u,.06,.77);p.deck=-.16*active;p.torsoPitch=-.15*active;
      p.left=[-.4*active,.2*active,-.3*active];p.right=[-.3*active,-.2*active,.3*active];
      stride(.03,.38,.32,.74);break;
    }
    case 'carry':{
      z=3.4*ramp(u,.08,.64);p.deck=-.23*active;p.torsoPitch=.17*active;
      p.handL=vector(LEFT_HOME,[-1.15,4.0,1.14],active);p.right=[-.50*active,.14*active,-.12*active];
      stride(.02,.28,.25,.52,.32);break;
    }
    case 'screen':{
      p.handL=track(u,[[0,...LEFT_HOME],[.18,-.85,4.04,.84],[.34,-.85,4.0,1.29],[.52,-.91,4.10,.90],[.80,-1.1,3.87,.83],[1,...LEFT_HOME]]);
      p.handR=track(u,[[0,...RIGHT_HOME],[.23,1.63,4.41,.27],[.40,1.67,4.43,.31],[.66,.68,4.13,1.15],[.81,.80,3.98,1.07],[1,...RIGHT_HOME]]);
      p.bladeAim=track(u,[[0,...SWORD_HOME_POINT],[.23,.7,.56,-.25],[.43,.7,.56,-.25],[.66,-.74,-.05,.67],[.80,-.55,-.25,.80],[1,...SWORD_HOME_POINT]]);
      p.waistYaw=track(u,[[0,0,0,0],[.24,0,-.26,0],[.40,0,-.26,0],[.66,0,.52,0],[.83,0,.35,0],[1,0,0,0]])[1];
      p.deck=-.22*active;p.torsoPitch=.12*hitPulse(u,.34);p.bladeCharge=.52*active;
      z=.78*ramp(u,.13,.34);stride(.04,.28,.74,.94,.23);break;
    }
    case 'shelter':{
      p.handL=vector(LEFT_HOME,[-.61,4.46,1.06],active);p.handR=vector(RIGHT_HOME,[1.49,3.86,.68],active);
      p.deck=-.22*active;p.waistYaw=-.13*active;p.head=.13*active;break;
    }
    case 'packet':{
      p.cannonCharge=peak(u,.03,.32,.45,.58);p.recoil=hitPulse(u,.45);
      p.cannonDeploy=peak(u,0,.26,.67,1);
      p.handL=vector(LEFT_HOME,[-1.03,4.03,1.19],peak(u,0,.26,.67,1));
      p.handL[2]-=.24*p.recoil;p.handL[1]+=.08*p.recoil;
      p.handR=vector(RIGHT_HOME,[1.42,3.83,.70],active);p.deck=-.21*active;
      p.torsoPitch=-.16*p.recoil;p.waistYaw=.10*active;p.head=-.10*active;
      p.stance=.13*active;stride(.01,.18,.12,.28,.10);break;
    }
    case 'backhand':{
      p.handR=track(u,[[0,...RIGHT_HOME],[.12,1.68,4.35,.28],[.25,.65,4.10,1.15],[.36,.52,4.44,.84],[.52,1.71,4.00,.75],[.64,.52,5.16,.65],[.79,1.30,4.05,1.10],[.88,1.43,3.82,.98],[1,...RIGHT_HOME]]);
      p.bladeAim=track(u,[[0,...SWORD_HOME_POINT],[.12,.65,.65,-.25],[.25,-.68,-.05,.73],[.36,-.72,.55,.25],[.52,.76,-.12,.65],[.64,.10,.99,-.03],[.79,.14,-.45,.88],[.88,.22,-.49,.84],[1,...SWORD_HOME_POINT]]);
      p.handL=vector(LEFT_HOME,[-1.0,4.15,.9],active);
      p.waistYaw=track(u,[[0,0,0,0],[.12,0,-.30,0],[.25,0,.48,0],[.36,0,.42,0],[.52,0,-.38,0],[.64,0,-.12,0],[.79,0,.25,0],[1,0,0,0]])[1];
      p.torsoPitch=.13*hitPulse(u,.79);p.deck=-.13*active-.11*hitPulse(u,.79);
      p.grip=.72*peak(u,.56,.64,.83,.95);p.bladeCharge=.32*active;z=.50*ramp(u,.14,.79);
      stride(.02,.17,.55,.70,.17);break;
    }
    case 'clearance':
    case 'relay':{
      p.chestOpen=1.16*peak(u,.02,.23,.76,.96);
      p.matrixCharge=peak(u,.06,.32,.66,.89);p.bladeCharge=peak(u,.20,.48,.69,.91);
      p.grip=peak(u,.23,.42,.66,.82);p.stance=.20*peak(u,.03,.23,.82,1);
      p.handR=track(u,[[0,...RIGHT_HOME],[.19,1.72,4.09,.52],[.40,.30,5.32,.64],[.55,.24,5.40,.66],[.66,.28,4.34,1.01],[.78,.55,4.00,1.01],[1,...RIGHT_HOME]]);
      p.bladeAim=track(u,[[0,...SWORD_HOME_POINT],[.19,.64,.67,.20],[.40,.05,.995,.08],[.55,.05,.995,.08],[.66,.18,-.47,.86],[.78,.28,-.43,.86],[1,...SWORD_HOME_POINT]]);
      p.handL=vector(LEFT_HOME,[-1.28,4.15,.85],active);
      p.waistYaw=track(u,[[0,0,0,0],[.23,0,-.08,0],[.48,0,-.21,0],[.55,0,-.24,0],[.66,0,.40,0],[.78,0,.28,0],[1,0,0,0]])[1];
      p.torsoPitch=-.13*peak(u,.25,.43,.55,.62)+.24*peak(u,.59,.66,.72,.94);
      p.deck=-.16*peak(u,.02,.19,.50,.59)-.35*peak(u,.59,.66,.78,1);
      p.head=-p.waistYaw*.55;z=.42*ramp(u,.56,.66);stride(.015,.16,.12,.26,.13);
      break;
    }
  }
  return{pose:p,x,z,yaw};
}
export function sampleOpDrive(d:ReturnType<typeof newOpDrive>,form:OpForm,side:Side):OpPose{
  const p=base(form,side,'idle');p.front=.49*d.steer;
  if(form==='vehicle'){p.lean=-.065*d.steer*Math.min(1,Math.abs(d.speed)/4);return p;}
  const pace=Math.min(1,Math.abs(d.speed)/1.4),a=(d.phase%Math.PI)/Math.PI,advance=Math.min(.68,Math.abs(d.speed)*.18);
  for(const i of [0,1]){
    const t=(a+i*.50)%1;p.height[i]=step(t,0,.44,.27*pace);
    p.depth[i]=Math.sign(d.speed)*advance*(t<.44?mix(-1,1,smooth(t/.44)):mix(1,-1,(t-.44)/.56));
  }
  const swing=Math.sin(d.phase*2)*pace;
  p.left=[-.18*pace+.28*swing,0,-.08*pace];p.right=[-.18*pace-.24*swing,0,.08*pace];
  p.elbows=[-.16*pace,-.14*pace];p.waistYaw=-.065*swing;p.head=-p.waistYaw;p.deck=-.05*pace;
  return p;
}
export type OpFeet={seats:OpPoint[];swing:boolean[]};
export function plantOp(p:OpPose,state:OpFeet|null,now:Body,future:(i:number)=>Body){
  if(p.form==='vehicle')return{state:null,load:[] as boolean[]};
  const homes=[[-.720-p.stance,.074],[.740+p.stance,-.061]];
  const dest=(s:Body,i:number)=>{const q=opTransformPath(s.yaw,homes[i][0],homes[i][1]);return[s.x+q.x,0,s.z+q.z] as OpPoint;};
  const feet=state??{seats:[dest(now,0),dest(now,1)],swing:[false,false]},load:boolean[]=[];
  for(let i=0;i<2;i++){
    const raised=p.height[i]>.005||p.rootLift>.04;
    if(feet.swing[i]&&!raised)feet.seats[i]=dest(now,i);
    const target=raised?dest(future(i),i):feet.seats[i],q=opTransformPath(-now.yaw,target[0]-now.x,target[2]-now.z);
    const dx=q.x-homes[i][0],dz=q.z-homes[i][1],reach=Math.hypot(dx,dz);
    if(!raised&&reach>.92){feet.seats[i]=dest(now,i);p.feet[i]=bounded(dx,.85)*.33;p.depth[i]=bounded(dz,.85)*.33;p.height[i]=.16;}
    else{p.feet[i]=bounded(dx,.92);p.depth[i]=bounded(dz,.96);}
    load[i]=!raised&&reach<=.92;feet.swing[i]=raised;
  }
  return{state:feet,load};
}
export function opSole(spec:FullForgePartBlueprint,form:OpForm){
  if(form==='vehicle'){
    const m=/^(FrontSteer|MidDrive|RearDrive)_([LR])_OuterTire$/.exec(spec.name);
    return m?(['FrontSteer','MidDrive','RearDrive'].indexOf(m[1])*2+(m[2]==='L'?0:1)):-1;
  }
  return spec.name==='MainFootChassisSole_L'?0:spec.name==='MainFootChassisSole_R'?1:-1;
}
export function solveOpFloor(p:OpPose,m:{floor:number;pads:number[]},loaded:boolean[],bias:number[]){
  if(!Number.isFinite(m.floor))return null;
  const target=.025+p.rootLift;
  if(p.form==='vehicle'){const dy=target-m.floor;return{dy,next:[0,0],count:p.rootLift>.04?0:m.pads.filter(v=>v+dy>=.012&&v+dy<=.090).length};}
  const correction=bounded(target-m.floor,.40),pads=m.pads.map(y=>y+correction);
  const next=pads.map((y,i)=>Number.isFinite(y)?bounded((bias[i]??0)+bounded(target+p.height[i]-y,.12)*.75,.47):0);
  return{dy:correction,next,count:p.rootLift>.04?0:pads.filter((y,i)=>loaded[i]&&y>=.010&&y<=.100).length};
}
type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
type Limb={homeA:Vector3;homeB:Vector3;homeC:Vector3;a:Vector3;b:Vector3;c:Vector3;upper:Quaternion;lower:Quaternion;hand:Quaternion};
const v=(p:OpPoint)=>new Vector3(...p);
function solveLimb(a:Vector3,b:Vector3,c:Vector3,origin:Vector3,target:Vector3,pole?:Vector3):Limb{
  const ab=b.clone().sub(a),bc=c.clone().sub(b),l1=ab.length(),l2=bc.length(),dir=target.clone().sub(origin);
  const distance=Math.max(.05,Math.min(l1+l2-.0001,Math.max(Math.abs(l1-l2)+.0001,dir.length())));
  dir.normalize();const end=origin.clone().addScaledVector(dir,distance);
  const bend=(pole??ab).clone().addScaledVector(dir,-(pole??ab).dot(dir));
  if(bend.lengthSq()<1e-8)bend.set(0,0,1).addScaledVector(dir,-dir.z);
  bend.normalize();
  const along=(l1*l1-l2*l2+distance*distance)/(2*distance),height=Math.sqrt(Math.max(0,l1*l1-along*along));
  const elbow=origin.clone().addScaledVector(dir,along).addScaledVector(bend,height);
  return{homeA:a,homeB:b,homeC:c,a:origin,b:elbow,c:end,
    upper:new Quaternion().setFromUnitVectors(ab.normalize(),elbow.clone().sub(origin).normalize()),
    lower:new Quaternion().setFromUnitVectors(bc.normalize(),end.clone().sub(elbow).normalize()),hand:new Quaternion()};
}
type RigPose={arms:Limb[];legs:Limb[];body:Quaternion};
const rigCache=new WeakMap<OpPose,RigPose>();
function handGoal(p:OpPose,side:-1|1){
  const authored=side<0?p.handL:p.handR;
  if(authored)return v(authored);
  const i=side<0?0:1,a=v([side*1.17,4.70,.062]),b=v([side*1.37,4.10,.05]);
  const q=new Quaternion().setFromEuler(new Euler(...(side<0?p.left:p.right),'YXZ'));
  const elbow=new Quaternion().setFromEuler(new Euler(p.elbows[i],0,0,'YXZ'));
  return v(side<0?LEFT_HOME:RIGHT_HOME).sub(b).applyQuaternion(elbow).add(b).sub(a).applyQuaternion(q).add(a);
}
function rigPose(p:OpPose):RigPose{
  const old=rigCache.get(p);if(old)return old;
  const body=new Quaternion().setFromEuler(new Euler(p.torsoPitch,p.waistYaw,p.lean*.35,'YXZ'));
  const arm=(side:-1|1):Limb=>{
    const i=side<0?0:1,a=v([side*1.17,4.70,.062]),b=v([side*1.37,4.10,.05]),c=v(side<0?LEFT_HOME:RIGHT_HOME);
    const q=new Quaternion().setFromEuler(new Euler(...(side<0?p.left:p.right),'YXZ'));
    const target=handGoal(p,side);
    if(side<0&&p.grip>0&&p.handR){
      const direction=v(p.bladeAim??SWORD_HOME_POINT).normalize();
      target.lerp(v(p.handR).addScaledVector(direction,-.28),p.grip);
    }
    const limb=solveLimb(a,b,c,a.clone(),target,b.clone().sub(a).applyQuaternion(q));
    limb.hand.copy(limb.lower);
    if(side>0&&p.bladeAim)limb.hand.setFromUnitVectors(SWORD_HOME,v(p.bladeAim).normalize());
    else if(side<0&&p.move==='packet')limb.hand.setFromEuler(new Euler(p.left[0],p.left[1],0,'YXZ'));
    else if(side<0&&p.grip>0&&p.bladeAim){
      const grip=new Quaternion().setFromUnitVectors(SWORD_HOME,v(p.bladeAim).normalize());limb.hand.slerp(grip,p.grip);
    }
    if(p.wrists[i])limb.hand.multiply(new Quaternion().setFromAxisAngle(new Vector3(0,1,0),p.wrists[i]));
    const handRotation=side<0?p.handRotationL:p.handRotationR;
    if(handRotation)limb.hand.setFromEuler(new Euler(...handRotation,'YXZ'));
    return limb;
  };
  const legs=([-1,1] as const).map(side=>{
    const i=side<0?0:1,a=v([side*.52,3.15,.02]),b=v([side*.65,2.04,.16]),c=v([side*.73,.22,.08]);
    const origin=a.clone();origin.y+=p.deck;
    const target=c.clone().add(v([p.feet[i]+side*p.stance,p.height[i]+p.bias[i],p.depth[i]]));
    return solveLimb(a,b,c,origin,target,b.clone().sub(a));
  });
  const result={arms:[arm(-1),arm(1)],legs,body};rigCache.set(p,result);return result;
}
/** Blends a legal same-form branch into its next timeline, mutating and returning `to`. */
export function blendOpPose(from:OpPose,to:OpPose,weight:number):OpPose{
  if(from.form!==to.form)return to;
  const w=sat(safe(weight)),a=rigPose(from),b=rigPose(to);
  const hands=([-1,1] as const).map(side=>handGoal(from,side).lerp(handGoal(to,side),w).toArray() as OpPoint);
  const rotations=([0,1] as const).map(i=>{
    const q=a.arms[i].hand.clone().slerp(b.arms[i].hand,w),e=new Euler().setFromQuaternion(q,'YXZ');
    return [e.x,e.y,e.z] as OpPoint;
  });
  const direction=(p:OpPose,r:RigPose)=>p.bladeAim?v(p.bladeAim).normalize():SWORD_HOME.clone().applyQuaternion(r.arms[1].hand);
  const before=direction(from,a),after=direction(to,b);
  const turn=new Quaternion().slerp(new Quaternion().setFromUnitVectors(before,after),w);
  const bladeAim=before.applyQuaternion(turn).normalize().toArray() as OpPoint;
  for(const key of ['left','right','feet','depth','height','bias','elbows','wrists'] as const){
    const x=from[key],y=to[key];
    for(let i=0;i<y.length;i++)y[i]=mix(x[i]??0,y[i],w);
  }
  for(const key of ['deck','front','lean','head','foreLead','waistYaw','torsoPitch','rootLift','stance','grip',
    'chestOpen','matrixCharge','bladeCharge','cannonCharge','cannonDeploy','recoil','impact'] as const)to[key]=mix(from[key],to[key],w);
  to.handL=hands[0];to.handR=hands[1];to.bladeAim=bladeAim;
  to.handRotationL=rotations[0];to.handRotationR=rotations[1];
  rigCache.delete(to);
  return to;
}
const offset=new Vector3(),rotation=new Quaternion(),compose=new Quaternion(),axisRotation=new Euler(0,0,0,'YXZ');
const waist=new Vector3(0,3.15,.02);
function finishRotation(o:Delta,q:Quaternion){axisRotation.setFromQuaternion(q,'YXZ');o.rx=axisRotation.x;o.ry=axisRotation.y;o.rz=axisRotation.z;}
function moveAround(o:Delta,home:Vector3,target:Vector3,q:Quaternion){
  offset.set(o.x,o.y,o.z).sub(home).applyQuaternion(q).add(target);o.x=offset.x;o.y=offset.y;o.z=offset.z;
}
const isHand=(n:string)=>/^(PalmChassis|DorsalHand|Metacarpal|ThumbPhalanx|FingerPhalanx|WristTendon|WristRotary)/.test(n);
const isChestDoor=(n:string)=>/^(WindshieldPane_|ChestFrameUpper_|ChestFrameLower_|SplitChromeEyebrowVisor_|WindshieldWiper)/.test(n);
export function setOpPart(p:OpPose,s:FullForgePartBlueprint,o:Delta){
  const name=s.name,bind=s.limbBinding;
  if(p.form==='vehicle'){
    o.y+=p.rootLift;
    if(/^(FrontSteer|MidDrive|RearDrive)_[LR]_/.test(name)||name.endsWith('SuspensionStrut'))return p.rootLift!==0;
    const cannon=name==='WaistPlasmaEmitterCore';
    if(cannon){
      // This existing ring is seated in the grille in the canonical truck blueprint.
      // The mount rises clear of its guard, advances, then recoils on the shared F beat.
      o.y+=.30*p.cannonDeploy;o.z+=.36*p.cannonDeploy-.25*p.recoil;
    }else if(name==='FrontBumperCenterCore'){
      o.y+=.12*p.cannonDeploy;o.z+=.14*p.cannonDeploy-.08*p.recoil;
    }else if(/^(BumperWingTasset_|ProjectorHeadlight)/.test(name)){
      o.x+=Math.sign(s.truckPos[0])*.16*p.cannonDeploy;o.y+=.07*p.cannonDeploy;
    }
    const rx=p.deck*.24+p.torsoPitch;
    rotation.setFromEuler(axisRotation.set(rx,0,p.lean,'YXZ'));
    offset.set(o.x,o.y-p.rootLift-.64,o.z+.28).applyQuaternion(rotation);
    o.x=offset.x;o.y=.64+offset.y+p.deck+p.rootLift;o.z=offset.z-.28;
    compose.copy(rotation);
    if(cannon)compose.multiply(new Quaternion().setFromEuler(new Euler(p.left[0]-.08*p.cannonDeploy,p.left[1],0,'YXZ')));
    finishRotation(o,compose);return true;
  }
  const rig=rigPose(p),side=bind?.endsWith('_l')?-1:1,i=side<0?0:1;
  if(bind?.startsWith('arm_')||bind?.startsWith('forearm_')){
    const l=rig.arms[i],weapon=s.group==='commander_head_weapons';
    if(bind.startsWith('arm_')){moveAround(o,l.homeA,l.a,l.upper);compose.copy(l.upper);}
    else if(weapon||isHand(name)){moveAround(o,l.homeC,l.c,l.hand);compose.copy(l.hand);}
    else{moveAround(o,l.homeB,l.b,l.lower);compose.copy(l.lower);}
    moveAround(o,waist,waist,rig.body);o.y+=p.deck+p.rootLift;compose.premultiply(rig.body);finishRotation(o,compose);return true;
  }
  if(bind?.startsWith('leg_')||bind?.startsWith('shin_')){
    const l=rig.legs[i],foot=/Sole|FootChassis|Toe|HeelArmor/.test(name);
    if(foot){o.x+=p.feet[i]+side*p.stance;o.y+=p.height[i]+p.bias[i];o.z+=p.depth[i];compose.identity();}
    else if(bind.startsWith('leg_')){moveAround(o,l.homeA,l.a,l.upper);compose.copy(l.upper);}
    else{moveAround(o,l.homeB,l.b,l.lower);compose.copy(l.lower);}
    o.y+=p.rootLift;finishRotation(o,compose);return true;
  }
  if(bind==='torso'||bind==='head'){
    compose.identity();
    if(bind==='head'){
      rotation.setFromAxisAngle(new Vector3(0,1,0),p.head);
      moveAround(o,new Vector3(0,5.20,.09),new Vector3(0,5.20,.09),rotation);compose.copy(rotation);
    }else if(p.chestOpen>0&&isChestDoor(name)){
      const doorSide=s.mechaPos[0]<0?-1:1;
      rotation.setFromAxisAngle(new Vector3(0,1,0),doorSide*p.chestOpen);
      const hinge=new Vector3(doorSide*.90,4.70,.44);moveAround(o,hinge,hinge,rotation);compose.copy(rotation);
    }
    moveAround(o,waist,waist,rig.body);o.y+=p.deck+p.rootLift;compose.premultiply(rig.body);finishRotation(o,compose);return true;
  }
  o.y+=p.rootLift;return p.rootLift!==0;
}
export function opProbePart(spec:FullForgePartBlueprint,form:OpForm,probe:Probe){
  const n=spec.name;
  if(probe==='emitter')return n==='WaistPlasmaEmitterCore';
  if(probe==='blade')return form==='robot'&&(/^(MoltenEnergonMainBlade|BladeBevelPlasmaEdge_|ExtendedMoltenBladeTier_|GreatswordTwinSerrationFin_)/.test(n));
  if(form==='vehicle')return /^(FrontBumperCenterCore|BumperWingTasset_|ProjectorHeadlight|ChromeGrilleSlat_|GrilleHeavyCrownBezel_|FlameLongNoseHoodPlate_)/.test(n);
  return /^(ForearmFlameArmorPlate_L_|PalmChassisBlock_L$|DorsalHandArmorGuard_L$)/.test(n);
}

