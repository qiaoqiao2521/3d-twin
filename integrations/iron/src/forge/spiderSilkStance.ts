import {Euler,Quaternion,Vector3} from 'three';

export type SilkForm='beast'|'robot';
export type SilkSide=-1|1;
export type SilkPoint=[number,number,number];
export type SilkMove='feel'|'flatten'|'rake'|'stake'|'change'|'weave'|'nip'|'level'|'nest'|'loop'|'brake';
const silkFinisher={time:3.60,beats:[.48,.66,.77],label:'八矛终结'};
export const SILK_MOVES:Record<SilkMove,{time:number;beats:number[];label:string}>={
 feel:{time:1.02,beats:[.48],label:'前足挑击'},flatten:{time:1.28,beats:[.56],label:'八足震击'},
 rake:{time:1.24,beats:[.30,.62],label:'双刃猎杀'},stake:{time:.94,beats:[.40],label:'穿甲蛛丝'},
 change:{time:.76,beats:[],label:'蛛行侧闪'},weave:{time:1.80,beats:[.36,.62],label:'蛛网束缚'},
 nip:silkFinisher,level:{time:.58,beats:[],label:'切换网型'},nest:{time:.84,beats:[],label:'折足防御'},
 loop:silkFinisher,brake:{time:.56,beats:[],label:'八足制动'}
};
export const SILK_GUIDE='方向键直接蛛行。X 双刃连斩，F 发射穿甲蛛丝；R 在前方布下能减速和束缚的蛛网，T 满能发动八矛终结。V 侧闪，Q 切换宽幅或纵深网型；空场也可完整预览动作。';
const keys=new Set('JGX F VRTQUOLBCK'.replaceAll(' ','').split('').map(k=>'Key'+k));
export const suppressSilkRepeat=(id:string,key:string,repeat:boolean)=>id==='spider'&&repeat&&keys.has(key);
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const ease=(a:number,b:number,v:number)=>{const q=clamp((v-a)/(b-a),0,1);return q*q*(3-2*q);};
const bell=(u:number,a:number,b:number,c:number,d:number)=>ease(a,b,u)*(1-ease(c,d,u));
export const silkWorld=(yaw:number,x:number,z:number)=>({x:Math.cos(yaw)*x+Math.sin(yaw)*z,z:Math.cos(yaw)*z-Math.sin(yaw)*x});
export const silkCount=(form:SilkForm)=>form==='beast'?8:2;
export function silkGate(m:SilkMove,f:SilkForm,stable:boolean,combat:boolean,energy:number,v:number,drive:boolean){
 // Combat resources belong to the one input dispatcher. The same authored
 // motion remains available in an empty showroom, including both T forms.
 if(!stable)return '等当前变形完成再出招';
 return null;
}
export function advanceSilk(m:SilkMove,t:number,dt:number,i:number){
 const d=SILK_MOVES[m],n=Math.min(d.time,t+clamp(dt,0,100)),b=d.beats[i];
 if(b!==undefined&&n>=b*d.time-1e-7)return {t:b*d.time,u:b,beat:true,done:false};
 return {t:n,u:n/d.time,beat:false,done:n===d.time};
}
export type SilkDrive={speed:number;turn:number;phase:number;z:number;yaw:number};
export const newSilkDrive=():SilkDrive=>({speed:0,turn:0,phase:0,z:0,yaw:0});
export function stepSilkDrive(d:SilkDrive,dt:number,f:SilkForm,on:boolean,axis:number,turn:number){
 const h=clamp(Number.isFinite(dt)?dt:0,0,.15),forward=clamp(axis,-1,1),steer=clamp(turn,-1,1);
 const want=on?forward*(forward>=0?(f==='beast'?5.4:3.8):(f==='beast'?3.7:2.8)):0;
 const speed=d.speed+(want-d.speed)*(1-Math.exp(-h*(forward?5.2:8.2)));
 const r=d.turn+((on?steer*1.25:0)-d.turn)*(1-Math.exp(-h*8.5));
 const z=(speed+d.speed)*.5*h,yaw=(r+d.turn)*.5*h;
 return {speed,turn:r,phase:d.phase+Math.hypot(z,yaw*(f==='beast'?1.8:.62))*Math.PI*2/(f==='beast'?2.05:1.8),z,yaw};
}
export type SilkPose={kit:'spider';form:SilkForm;side:SilkSide;level:number;drop:number;tilt:number;roll:number;dorsal:number;head:number;mouth:number;fang:number;fangY:number;
 arm:number;armYaw:number;armZ:number;armY:number;claw:number;spinner:number;spinnerY:number;spinnerYaw:number;gripX:number;growl:number;
 lift:number[];bias:number[];offset:SilkPoint[];reach:SilkPoint[];toeCurl:number[];swing:number[];
 spearFan:number[];spearStab:number[];blade:number[];phase:number;probe?:SilkMove;move?:SilkMove;};
export type SilkFrame={x:number;z:number;yaw:number;pose:SilkPose};
export function newSilkPose(form:SilkForm,side:SilkSide,level:number):SilkPose{
 return {kit:'spider',form,side,level,drop:0,tilt:0,roll:0,dorsal:0,head:0,mouth:0,fang:0,fangY:0,arm:0,armYaw:0,armZ:0,armY:0,claw:0,spinner:0,spinnerY:0,spinnerYaw:0,gripX:0,growl:0,
 lift:Array(silkCount(form)).fill(0),bias:Array(silkCount(form)).fill(0),offset:Array.from({length:silkCount(form)},()=>[0,0,0]),
 reach:Array.from({length:silkCount(form)},()=>[0,0,0]),toeCurl:Array(silkCount(form)).fill(0),swing:Array(silkCount(form)).fill(0),
 spearFan:Array(8).fill(0),spearStab:Array(8).fill(0),blade:[0,0],phase:0};
}
const legGroup=(f:SilkForm,s:SilkSide,g:number)=>{
 const first=s<0?0:1;
 return f==='robot'?[(first+g)%2]:[0,1,2,3,4,5,6,7].filter(i=>((i>>1)+(i%2)+first)%2===g%2);
};
function legs(p:SilkPose,g:number,u:number,a:number,b:number,high:number){
 if(u<=a||u>=b)return;
 for(const i of legGroup(p.form,p.side,g))p.lift[i]=Math.max(p.lift[i],high*Math.sin(Math.PI*(u-a)/(b-a))**2);
}
export function sampleSilkWalk(d:SilkDrive,f:SilkForm,s:SilkSide,level:number){
 const p=newSilkPose(f,s,level),cycles=d.phase/(2*Math.PI),v=clamp((Math.abs(d.speed)+Math.abs(d.turn)*1.7)/3.5,0,1);
 if(v<=.012)return p;
 for(let i=0;i<silkCount(f);i++){
  const pair=i>>1,side=i%2?1:-1,group=f==='beast'?(pair+i%2)%2:i%2;
  const u=((cycles+group*.5+(f==='beast'?pair*.025:0))%1+1)%1,swing=u<.43,q=swing?u/.43:(u-.43)/.57;
  const travel=swing?-1+2*ease(0,1,q):1-2*ease(0,1,q);
  const drive=clamp((d.speed-side*d.turn*(f==='beast'?2.05:.48))/4,-1.5,1.5);
  p.lift[i]=swing?Math.sin(Math.PI*q)**2*(f==='beast'?.55:.34)*v:0;
  p.swing[i]=swing?q:1;
  p.toeCurl[i]=swing?Math.sin(Math.PI*q)*.23*v:0;
  p.reach[i]=[d.turn*(f==='beast'?[.34,.12,-.12,-.34][pair]:.09)*travel,
    0,travel*(f==='beast'?.58:.48)*drive];
  p.offset[i]=[...p.reach[i]];
 }
 p.drop=.075*v*Math.sin(d.phase)**2;p.dorsal=.16*v*Math.sin(d.phase-.3);
 p.roll=.11*v*Math.sin(d.phase);p.tilt=-clamp(d.speed/5.4,-1,1)*.06;
 return p;
}
export function sampleSpiderSilk(m:SilkMove,t:number,f:SilkForm,s:SilkSide,level:number,reduced=false,entry=0,aim=0,pitch=0):SilkFrame{
 t=clamp(t,0,1);
 const move=m==='loop'?'nip':m,p=newSilkPose(f,s,level),r:SilkFrame={x:0,z:0,yaw:0,pose:p},b=f==='beast';
 p.move=move;p.phase=t;
 const w=bell(t,.03,.23,.76,1),lead=s<0?0:1;
 const front=(i:number,lift:number,z:number,x=0)=>{if(b){p.lift[i]=lift;p.reach[i]=[x,0,z];p.toeCurl[i]=lift*.18;}};
 switch(move){
 case 'feel':{
  const load=bell(t,.02,.20,.28,.42),hit=bell(t,.24,.48,.55,.84);
  p.drop=.22*load-.12*hit;p.head=-.20*load+.30*hit;p.mouth=.40*hit;
  p.arm=-.85*hit;p.armYaw=-s*.28*hit;p.armZ=.60*hit;p.fang=.70*hit;
  front(lead,1.12*hit,.85*hit,-s*.22*hit);p.blade[lead]=hit;
  r.z=.52*ease(.20,.48,t);break;
 }
 case 'flatten':{
  const raised=bell(t,.02,.24,.36,.55),impact=bell(t,.47,.56,.65,.98);
  p.drop=-.24*raised+.40*impact;p.tilt=.12*impact;p.dorsal=.42*raised-.30*impact;
  p.arm=-.65*raised+.52*impact;p.armZ=.35*raised;p.armY=-.42*impact;
  front(0,.76*raised,.32*raised);front(1,.76*raised,.32*raised);break;
 }
 case 'rake':{
  const a=bell(t,.07,.30,.34,.51),c=bell(t,.39,.62,.67,.91);
  p.blade[lead]=a;p.blade[1-lead]=c;p.drop=.12*w;p.tilt=.15*(a+c);
  p.roll=s*.23*(a-c);p.mouth=.55*(a+c);p.fang=.90*(a+c);p.fangY=.36*(a+c);
  p.dorsal=s*.32*(a-c);front(lead,.78*a,.94*a,-s*.36*a);front(1-lead,.78*c,.94*c,s*.36*c);
  r.z=.40*ease(.14,.30,t)+.30*ease(.45,.62,t);break;
 }
 case 'stake':{
  const aimPose=bell(t,.03,.26,.50,.91),kick=bell(t,.39,.43,.51,.68);
  p.drop=.12*aimPose;p.mouth=.40*aimPose;p.head=-.13*aimPose;
  p.spinner=(b?2.60:-.18)*aimPose+pitch*aimPose;p.spinnerY=(b?.90:.10)*aimPose;
  p.spinnerYaw=aim*aimPose;p.claw=.72*aimPose;p.armZ=(b?0:.62)*aimPose-.28*kick;
  p.gripX=(b?0:-.15)*aimPose;p.tilt=-.12*kick;p.dorsal=.24*aimPose;break;
 }
 case 'change':{
  const hop=bell(t,.04,.28,.42,.84);
  r.x=s*2.35*ease(.03,.72,t);r.z=-.48*ease(.08,.72,t);
  p.roll=-s*.28*hop;p.drop=-.10*hop;p.dorsal=s*.58*hop;
  legs(p,0,t,.04,.40,.64);legs(p,1,t,.37,.76,.64);
  for(let i=0;i<p.reach.length;i++)p.reach[i]=[s*.40*hop,0,0];break;
 }
 case 'weave':{
  const open=bell(t,.025,.25,.73,.98),castA=bell(t,.22,.36,.42,.54),castB=bell(t,.48,.62,.70,.86);
  p.drop=.16*open;p.spinner=(b?2.13:.16)*open;p.spinnerY=(b?.75:.24)*open;
  p.spinnerYaw=s*.68*(castA-castB)+aim*open;p.claw=.92*open;p.armZ=.74*open;
  p.armY=.28*open;p.armYaw=-s*.42*open;p.head=-.14*open;p.dorsal=.50*open;
  for(let i=0;i<8;i++)p.spearFan[i]=open*(.68+.08*(i>>1));
  front(0,.38*castA,.18*castA,-.20*open);front(1,.38*castB,.18*castB,.20*open);
  r.z=.20*ease(.14,.32,t);break;
 }
 case 'nip':{
  const load=bell(t,.015,.17,.25,.39),close=bell(t,.27,.42,.78,.94),release=bell(t,.69,.77,.83,.99);
  p.drop=.30*load+.19*close+.13*release;p.tilt=-.11*load+.19*release;
  p.head=-.24*load+.16*release;p.mouth=.68*close;p.fang=.72*release;
  p.spinner=(b?1.86:.34)*close;p.spinnerY=(b?.62:.22)*close;p.claw=.86*close;
  p.arm=-.52*load+.70*close;p.armYaw=s*.31*close;p.armZ=.65*close;p.armY=.22*load;
  for(let i=0;i<8;i++){
   const pair=i>>1,group=(pair+i%2)%2;
   const spread=bell(t,.025+pair*.027,.15+pair*.034,.83+pair*.012,1);
   const stab=group===0?bell(t,.395,.48,.53,.615):bell(t,.565,.66,.70,.755);
   const cut=bell(t,.705,.77,.82,.93);
   p.spearFan[i]=spread;p.spearStab[i]=Math.max(stab,cut*.82);
   if(b){
    p.lift[i]=.12*spread+(group===0?.95:1.10)*stab+.58*cut;
    p.reach[i]=[(i%2?1:-1)*(.23*spread-.22*stab),0,(pair<2?1.20:.68)*stab+.45*cut];
    p.toeCurl[i]=.28*spread+.30*stab;
   }
  }
  p.dorsal=.14*close;p.roll=s*.10*(bell(t,.40,.48,.53,.61)-bell(t,.57,.66,.70,.76));
  r.z=.36*ease(.33,.48,t);break;
 }
 case 'level':
  p.level+=(1-2*level)*ease(.10,.87,t);p.spinnerYaw=s*.25*w;p.spinnerY=(level?-.25:.25)*w;p.armY=(level?-.25:.25)*w;
  p.dorsal=.24*w;break;
 case 'nest':
  p.drop=.46*w;p.tilt=.16*w;p.head=.24*w;p.dorsal=-.42*w;p.arm=.62*w;p.armZ=.24*w;p.armYaw=s*.32*w;
  for(let i=0;i<8;i++)p.spearFan[i]=-.24*w;break;
 case 'brake':
  r.z=clamp(entry,-5.4,5.4)*.16*ease(.02,.86,t);p.drop=.28*w;p.tilt=-Math.sign(entry)*.17*w;
  legs(p,0,t,.03,.31,.25);legs(p,1,t,.29,.63,.25);break;
 }
 // Reduced motion affects the camera, never the readable body choreography.
 for(let i=0;i<p.offset.length;i++)p.offset[i]=[...p.reach[i]];
 return r;
}
export type SilkShape={name:string;truckPos:readonly number[];mechaPos:readonly number[];limbBinding?:string;
 beastAnim?:{role:string;side:number;limbIndex:number;segU:number}};
type Part={x:number;y:number;z:number;rx:number;ry:number;rz:number};
const suffix=(s:string)=>Number(s.slice(s.lastIndexOf('_')+1));
const slot=(s:SilkShape)=>2*(s.beastAnim?.limbIndex??0)+(s.beastAnim?.side===-1?0:1);
const isLeg=(n:string)=>/^Spider(?:ReverseJointLeg|VenomStilettoHeel)/.test(n);
export const silkPad=(s:SilkShape,f:SilkForm)=>{
 if(f==='beast')return s.name.startsWith('SpiderDorsalSpear_')&&suffix(s.name)>=49?slot(s):-1;
 return s.name.startsWith('SpiderVenomStilettoHeel_')?suffix(s.name)%2:-1;
};
const isNozzle=(n:string)=>/^Spider(?:GrappleHookClaw|Spinneret)/.test(n);
const isDagger=(n:string)=>n.startsWith('SpiderCheliceraVenomDagger_');
export function silkProbe(s:SilkShape,m:SilkMove,f:SilkForm,side:SilkSide){
 if((m==='weave'||m==='loop')&&s.name==='SpiderSpinneretSilkAnchorCore')return 3;
 if(m==='stake')return isNozzle(s.name)&&(f==='beast'||s.name.startsWith('SpiderGrappleHookClaw'))?2:-1;
 if(m==='loop'&&s.name.startsWith('SpiderGrappleHookClaw_'))return 2;
 if((m==='nip'||m==='rake'||m==='loop')&&isDagger(s.name)){
  const b=s.beastAnim?.side??(suffix(s.name)%2===1?1:-1);
  if(m==='loop'?b!==-1:b!==side)return -1;
  return 0;
 }
 if(m==='rake'&&f==='beast'&&s.name.startsWith('SpiderDorsalSpear_')&&suffix(s.name)>41&&s.beastAnim?.limbIndex===0&&s.beastAnim?.side===side)return 1;
 return -1;
}
const partQuat=new Quaternion(),turnQuat=new Quaternion(),partEuler=new Euler(),turnAxes=[new Vector3(1,0,0),new Vector3(0,1,0),new Vector3(0,0,1)];
function turnPart(o:Part,axis:number,a:number){
 partQuat.setFromEuler(partEuler.set(o.rx,o.ry,o.rz,'YXZ')).premultiply(turnQuat.setFromAxisAngle(turnAxes[axis],a));
 partEuler.setFromQuaternion(partQuat,'YXZ');o.rx=partEuler.x;o.ry=partEuler.y;o.rz=partEuler.z;
}
function rotX(o:Part,c:SilkPoint,a:number){const x=o.y-c[1],z=o.z-c[2],k=Math.cos(a),q=Math.sin(a);
 o.y=c[1]+x*k-z*q;o.z=c[2]+x*q+z*k;turnPart(o,0,a);}
function rotY(o:Part,c:SilkPoint,a:number){const x=o.x-c[0],z=o.z-c[2],k=Math.cos(a),q=Math.sin(a);
 o.x=c[0]+x*k+z*q;o.z=c[2]+z*k-x*q;turnPart(o,1,a);}
function rotZ(o:Part,c:SilkPoint,a:number){const x=o.x-c[0],y=o.y-c[1],k=Math.cos(a),q=Math.sin(a);
 o.x=c[0]+x*k-y*q;o.y=c[1]+x*q+y*k;turnPart(o,2,a);}

type SilkChain={rest:Vector3[];joints:Vector3[];rotation:Quaternion[]};
const restChains=new Map<string,Vector3[]>(),poseChains=new WeakMap<SilkPose,Map<number,SilkChain>>();
function restSilkChain(form:SilkForm,i:number){
 const key=form+i;let chain=restChains.get(key);if(chain)return chain;
 const side=i%2?1:-1,pair=i>>1;
 if(form==='beast'){
  const z=[.98,.34,-.32,-.98][pair],sweep=[.48,.16,-.18,-.52][pair];
  const joint=(r:number,y:number)=>new Vector3(side*r*Math.cos(sweep*.34),y,z+r*Math.sin(sweep));
  chain=[new Vector3(side*.58,.88,z),joint(1.74,1.90),joint(2.26,.94),joint(2.48,.14)];
 }else chain=[new Vector3(side*.36,3.12,0),new Vector3(side*.44,2.18,.20),new Vector3(side*.44,.80,-.24),new Vector3(side*.42,.24,.062)];
 restChains.set(key,chain);return chain;
}
function solveSilkChain(p:SilkPose,i:number):SilkChain{
 let cache=poseChains.get(p);if(!cache){cache=new Map();poseChains.set(p,cache);}
 const old=cache.get(i);if(old)return old;
 const rest=restSilkChain(p.form,i),hip=rest[0].clone(),toe=rest[3].clone(),off=p.offset[i]??[0,0,0];
 const pivotY=p.form==='beast'?.86:3.12,dy=hip.y-pivotY;
 hip.set(hip.x+p.roll*.32,pivotY+dy*Math.cos(p.tilt)-hip.z*Math.sin(p.tilt)-p.drop,
   dy*Math.sin(p.tilt)+hip.z*Math.cos(p.tilt));
 toe.add(new Vector3(off[0],off[1]+p.lift[i]+p.bias[i],off[2]));
 const restHeading=rest[3].clone().sub(rest[0]);restHeading.y=0;restHeading.normalize();
 const heading=toe.clone().sub(hip);heading.y=0;heading.normalize();
 const distal=rest[3].clone().sub(rest[2]).applyQuaternion(new Quaternion().setFromUnitVectors(restHeading,heading));
 const curlAxis=new Vector3(heading.z,0,-heading.x);
 distal.applyAxisAngle(curlAxis,p.toeCurl[i]??0);
 const ankle=toe.clone().sub(distal),axis=ankle.clone().sub(hip),length1=rest[1].distanceTo(rest[0]),length2=rest[2].distanceTo(rest[1]);
 const distance=clamp(axis.length(),Math.abs(length1-length2)+.001,length1+length2-.001);axis.normalize();
 ankle.copy(hip).addScaledVector(axis,distance);toe.copy(ankle).add(distal);
 const restAxis=rest[2].clone().sub(rest[0]).normalize(),bend=rest[1].clone().sub(rest[0]);
 bend.addScaledVector(restAxis,-bend.dot(restAxis)).normalize();
 bend.applyQuaternion(new Quaternion().setFromUnitVectors(restAxis,axis));
 const along=(length1*length1-length2*length2+distance*distance)/(2*distance);
 const knee=hip.clone().addScaledVector(axis,along).addScaledVector(bend,Math.sqrt(Math.max(0,length1*length1-along*along)));
 const joints=[hip,knee,ankle,toe],rotation=[0,1,2].map(j=>new Quaternion().setFromUnitVectors(
  rest[j+1].clone().sub(rest[j]).normalize(),joints[j+1].clone().sub(joints[j]).normalize()));
 const value={rest,joints,rotation};cache.set(i,value);return value;
}
/** Actual articulated joint positions, also used by regression tests and the
 * existing pose inspector. Foot targets drive rotations, never stretch bones. */
export function sampleSilkLegJoints(p:SilkPose,i:number):SilkPoint[]{
 return solveSilkChain(p,i).joints.map(v=>v.toArray());
}
const chainPart=new Vector3(),chainEuler=new Euler();
function applySilkChain(p:SilkPose,s:SilkShape,o:Part,i:number){
 const q=solveSilkChain(p,i),u=s.beastAnim?.segU??0;
 const segment=p.form==='beast'?(u<.46?0:u<.78?1:2):(s.mechaPos[1]>2.18?0:s.mechaPos[1]>.80?1:2);
 chainPart.set(o.x,o.y,o.z).sub(q.rest[segment]).applyQuaternion(q.rotation[segment]).add(q.joints[segment]);
 o.x=chainPart.x;o.y=chainPart.y;o.z=chainPart.z;
 chainEuler.setFromQuaternion(q.rotation[segment],'YXZ');o.rx=chainEuler.x;o.ry=chainEuler.y;o.rz=chainEuler.z;
}
function carrySilkBody(p:SilkPose,o:Part){
 rotX(o,[0,p.form==='beast'?.86:3.12,0],p.tilt);o.y-=p.drop;o.x+=p.roll*.32;
}
export function setSilkPart(p:SilkPose,s:SilkShape,o:Part){
 const n=s.name,suf=suffix(n),b=p.form==='beast',a=s.beastAnim,dir=a?.side??(suf%2?1:-1);
 if(b&&a?.role==='leg'||!b&&isLeg(n)){
  applySilkChain(p,s,o,b?slot(s):suf%2);return true;
 }
 if(n.startsWith('SpiderDorsalSpear_')){
  const i=slot(s),pair=a?.limbIndex??0,u=clamp(((a?.segU??.16)-.16)/.84,0,1);
  const fan=p.spearFan[i]??0,stab=p.spearStab[i]??0,theta=[.94,.38,-.18,-.76][pair];
  const root:SilkPoint=[dir*.20,4.16,-.30-pair*.035],rMid=.14+.52*2.34;
  const elbow:SilkPoint=[dir*(.20+Math.cos(theta)*rMid),4.16+Math.sin(theta)*rMid+.16,-.30-.52*.38-pair*.035];
  // Two real pivots: the distal half folds first, then the mounted hub carries
  // the whole spear forward. Alternating pairs retain their own attack clocks.
  if(u>.52){rotY(o,elbow,-dir*.38*stab);rotZ(o,elbow,dir*.12*fan);}
  rotZ(o,root,dir*[.24,.12,-.08,-.10][pair]*fan);
  rotY(o,root,dir*(.23*fan-1.08*stab)+dir*p.dorsal*.20);
  rotX(o,root,-.10*fan+(pair-1.5)*.08*stab);
  carrySilkBody(p,o);return true;
 }
 if(isNozzle(n)){
  const c:SilkPoint=b?[0,1.12,-1.29]:[.63,4.52,.11];
  rotX(o,c,p.spinner);rotY(o,c,p.spinnerYaw);
  o.y+=p.spinnerY;o.x+=p.gripX;o.z+=!b?p.armZ*.46:0;
  if(n.startsWith('SpiderGrappleHookClaw_')){
   const q=(suf%4)/4*Math.PI*2,t=(suf%24)/23,o2=p.claw*t*.23;
   o.x+=Math.cos(q)*o2;o.y+=Math.sin(q)*o2;
  }carrySilkBody(p,o);return true;
 }
 if(/^Spider(?:QueenSlenderArm|CheliceraVenomDagger)/.test(n)){
  const i=Math.floor(suf/2);
  if(b){
   const t=ease(1.30,1.83,s.truckPos[2]),k=dir===p.side?1:.44;
   rotY(o,[dir*.31,.89,1.22],dir*p.mouth*k);o.y+=p.fangY*t*k;o.z+=p.fang*t*k;
  }else if(dir===1&&['weave','stake','level'].includes(p.move??'')){
   // Same shoulder pivot and carried elbow follow the emitted spool's body.
   const k=ease(14,190,i),pivot:SilkPoint=[.63,4.52,.11];
   rotX(o,pivot,p.spinner*k);rotY(o,pivot,p.spinnerYaw*k);o.y+=p.spinnerY*k;o.x+=p.gripX*k;o.z+=p.armZ*.46*k;
  }else if(dir===p.side||p.move==='nip'||p.move==='rake'){
   const k=ease(20,175,i),pivot:SilkPoint=[dir*.54,4.52,.04],blade=p.blade[dir<0?0:1]??0;
   rotX(o,pivot,(p.arm-.95*blade)*k);rotY(o,pivot,(p.armYaw-dir*.90*blade)*k);
   rotZ(o,pivot,-dir*.40*blade*k);o.z+=(p.armZ+.78*blade)*k;o.y+=(p.armY+.16*blade)*k;
  }
  carrySilkBody(p,o);
  return true;
 }
 if(/^Spider/.test(n)){
  if(n.startsWith('SpiderAbdomenShell_')&&b){
   const t=ease(.75,2.18,-s.truckPos[2]);
   // Translate after the carried rotation, just like the mounted spinneret.
   // Doing this in the reverse order separates the nozzle from its abdomen.
   rotX(o,[0,1.12,-1.29],p.spinner*t);o.y+=p.spinnerY*t;
  }
  if(/Spider(?:QueenProsoma|QueenCrown|Prosoma|EightEye)/.test(n))rotX(o,[0,b?.94:4.62,b?1.16:.01],p.head*.50);
  carrySilkBody(p,o);
  return true;
 }
 return false;
}
export type SilkHull={min:SilkPoint;max:SilkPoint};
export type SilkGeometry={floor:number;pads:number[];groups:[SilkPoint[],SilkPoint[],SilkPoint[]];muzzle:{origin:SilkPoint;axis:SilkPoint}|null;body:SilkHull[]};
export type SilkRoot={x:number;z:number;yaw:number};
export type SilkPlants={points:({x:number;z:number}|null)[]};
export function plantSilk(p:SilkPose,prior:SilkPlants|null,r:SilkRoot,land=()=>r){
 const n=silkCount(p.form),q=prior?.points.length===n?prior:{points:Array(n).fill(null)},loaded=Array(n).fill(false) as boolean[];
 poseChains.delete(p);
 for(let i=0;i<n;i++){
  const f=p.form==='beast',rest=restSilkChain(p.form,i)[3],reach=p.reach[i]??[0,0,0];
  const hx=rest.x,hz=rest.z;
  const v=silkWorld(r.yaw,hx,hz),x=r.x+v.x,z=r.z+v.z;
  if(p.lift[i]>.003){
   q.points[i]=null;const planned=land(),lead=1-ease(.45,1,p.swing[i]),end={x:r.x+(planned.x-r.x)*lead,z:r.z+(planned.z-r.z)*lead,yaw:r.yaw+(planned.yaw-r.yaw)*lead};
   const a=silkWorld(end.yaw,hx+reach[0],hz+reach[2]),w=silkWorld(-r.yaw,end.x+a.x-x,end.z+a.z-z);
   p.offset[i]=[clamp(w.x,-1.4,1.4),reach[1],clamp(w.z,-1.8,1.8)];continue;
  }
  const placed=silkWorld(r.yaw,reach[0],reach[2]),a=q.points[i]??{x:x+placed.x,z:z+placed.z};q.points[i]=a;
  const d=silkWorld(-r.yaw,a.x-x,a.z-z),limit=f?1.65:1.05;
  if(Math.hypot(d.x,d.z)>limit){q.points[i]=null;p.offset[i]=[...reach];continue;}
  p.offset[i]=[d.x,0,d.z];loaded[i]=true;
 }return {state:q,loaded};
}
export function settleSilk(p:SilkPose,g:SilkGeometry,loaded:readonly boolean[]){
 if(!Number.isFinite(g.floor)||g.pads.some(v=>!Number.isFinite(v)))return null;
 const floor=.022,dy=floor-Math.min(g.floor,...g.pads.map((y,i)=>y-p.lift[i]));
 const bias=g.pads.map((y,i)=>clamp(p.bias[i]-.68*(y+dy-floor-p.lift[i]),-.56,.56));
 const count=g.pads.filter((y,i)=>loaded[i]&&y+dy>=.005&&y+dy<=.085).length;
 return {dy,bias,count};
}
export const silkLoaded=(f:SilkForm,n:number)=>n>=(f==='robot'?2:4);
export function silkBodyZone(s:SilkShape,f:SilkForm){
 if(s.name.startsWith('SpiderAbdomenShell_'))return s.truckPos[2]<-1.46&&f==='beast'?1:0;
 if(/^Spider(?:QueenProsomaHelm_|Prosoma)/.test(s.name))return 2;
 if(f==='robot'&&isLeg(s.name))return suffix(s.name)%2===0?3:4;
 return -1;
}

/** A short visible emitted stake from a real mounted lip and unit exit axis.
 * The post is never conjured under a reticle or on an enemy. */
export function silkEmittedStake(origin:SilkPoint,axis:SilkPoint,form:SilkForm){
 if(!origin.every(Number.isFinite)||!axis.every(Number.isFinite)||Math.abs(Math.hypot(...axis)-1)>.013)return null;
 const distance=form==='beast'?1.28:.84;
 const p=origin.map((v,i)=>v+axis[i]*distance) as SilkPoint;
 return p[1]>.22&&p[1]<4.95&&Math.abs(p[0])<7.15&&p[2]>-14&&p[2]<20?p:null;
}

