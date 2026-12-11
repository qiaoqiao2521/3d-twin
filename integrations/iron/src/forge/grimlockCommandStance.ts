export type GrimForm='beast'|'robot';
export type GrimSide=-1|1;
export type GrimPoint=[number,number,number];
export type GrimMove='rear'|'settle'|'counterweight'|'breath'|'withdraw'|'challenge'|'crush'|'lead'|'tuck'|'pincer'|'backoff';
export const GRIM_ACTIONS:Record<GrimMove,{duration:number;beat?:number;label:string}>={
 rear:{duration:1.13,label:'抬颅换重'},settle:{duration:1.27,label:'落髋沉足'},counterweight:{duration:1.38,beat:.62,label:'借尾转身'},
 breath:{duration:1.48,beat:.51,label:'咽口短喷'},withdraw:{duration:1.14,label:'横撤留口'},challenge:{duration:1.65,beat:.37,label:'昂颅邀火'},
 crush:{duration:1.87,beat:.64,label:'实颚／尾钳重击'},lead:{duration:1.12,label:'交换领足'},tuck:{duration:1.21,label:'缩颈藏身'},
 pincer:{duration:2.23,beat:.68,label:'双臂合压'},backoff:{duration:1.43,label:'两步离口'}
};
export const GRIM_GUIDE='钢锁在地面用真脚和真颚。R 向一个已经在蓄射的敌机叫阵，使它提前开火；可用 V 横撤，但没有免伤。T 不需要 R，按正实际部件，近了才够得到。L 地面重踏。';
const keySet=new Set('JGXFVRTQUOLBCK'.split('').map(k=>'Key'+k));
export const suppressGrimRepeat=(id:string,key:string,repeat:boolean)=>id==='grimlock'&&repeat&&keySet.has(key);
const clamp=(v:number,a:number,b:number)=>Math.max(a,Math.min(b,v));
const ramp=(a:number,b:number,x:number)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const arch=(t:number,a:number,b:number,c:number,d:number)=>ramp(a,b,t)*(1-ramp(c,d,t));
export function grimGate(m:GrimMove,f:GrimForm,stable:boolean,combat:boolean,energy:number,speed:number){
 if(!stable)return '等钢锁两足落定、变形完全到位';
 if(['counterweight','breath','crush','challenge','pincer'].includes(m)&&!combat)return '实体对抗在地面演练里使用';
 if(m==='pincer'&&(f!=='robot'||energy<100))return '双臂合压仅人形满蓄能可用';
 if(Math.abs(speed)>2.0&&['pincer','challenge','crush','breath'].includes(m))return '重踏还在前冲，先按 B 后撤或松开前进';
 return null;
}
export const canGrimWithdraw=(move:GrimMove,u:number,cue:boolean)=>move==='challenge'&&cue&&u>=.37&&u<.78;
export function advanceGrim(m:GrimMove,t:number,dt:number,fired:boolean){
 const a=GRIM_ACTIONS[m],n=Math.min(a.duration,t+clamp(dt,0,100));const beat=a.beat;
 if(!fired&&beat!==undefined&&n>=beat*a.duration-1e-7)return {t:beat*a.duration,u:beat,beat:true,done:false};
 return {t:n,u:n/a.duration,beat:false,done:n>=a.duration};
}
export const grimWorld=(r:number,x:number,z:number)=>({x:Math.cos(r)*x+Math.sin(r)*z,z:Math.cos(r)*z-Math.sin(r)*x});
export type GrimDrive={v:number;r:number;phase:number;z:number;yaw:number};
export const newGrimDrive=():GrimDrive=>({v:0,r:0,phase:0,z:0,yaw:0});
export function stepGrimDrive(q:GrimDrive,dt:number,f:GrimForm,on:boolean,w:number,turn:number){
 const target=on?w*(w>=0?(f==='beast'?4.45:3.4):1.84):0;
 const v=q.v+(target-q.v)*(1-Math.exp(-dt*(w?2.8:5.6))),r=q.r+((on?.78:.47)*turn-q.r)*(1-Math.exp(-dt*7.4));
 const z=dt*(v+q.v)*.5,yaw=dt*(r+q.r)*.5;
 return {v,r,z,yaw,phase:q.phase+Math.hypot(z,yaw*1.02)*5.25};
}
export type GrimPose={kit:'grimlock';form:GrimForm;drop:number;sway:number;lean:number;head:number;yawHead:number;jaw:number;neck:number;headY:number;headX:number;
 tail:number;tailX:number;left:number;leftYaw:number;leftReach:number;leftY:number;leftX:number;fork:number;
 lift:[number,number];offset:[GrimPoint,GrimPoint];bias:[number,number];probe?:GrimMove;side:GrimSide};
export const newGrimPose=(form:GrimForm,side:GrimSide):GrimPose=>({kit:'grimlock',form,side,drop:0,sway:0,lean:0,head:0,yawHead:0,jaw:0,neck:0,headY:0,headX:0,
 tail:0,tailX:0,left:0,leftYaw:0,leftReach:0,leftY:0,leftX:0,fork:0,lift:[0,0],offset:[[0,0,0],[0,0,0]],bias:[0,0]});
export type GrimFrame={x:number;z:number;yaw:number;pose:GrimPose};
const lift=(p:GrimPose,i:0|1,u:number,a:number,b:number,h:number)=>{if(u>=a&&u<=b)p.lift[i]=h*Math.sin(Math.PI*(u-a)/(b-a))**2;};
export function sampleGrimDrive(q:GrimDrive,f:GrimForm,s:GrimSide){
 const p=newGrimPose(f,s),v=clamp((Math.abs(q.v)+Math.abs(q.r)*1.18)/2.6,0,1),cycle=q.phase/(2*Math.PI);
 const ph=cycle-Math.floor(cycle),op=(ph+.5)%1;
 if(v>.02){
  lift(p,0,ph,.09,.45,.20*v);lift(p,1,op,.09,.45,.20*v);
  p.tail=.21*v*Math.sin(q.phase);p.sway=.075*v*Math.cos(q.phase);p.head=.055*v*Math.sin(q.phase*2);
 }
 return p;
}
export function sampleGrimlockCommand(m:GrimMove,u:number,form:GrimForm,s:GrimSide,reduced=false,aim=0,pitch=0):GrimFrame{
 u=clamp(u,0,1);const p=newGrimPose(form,s),f:GrimFrame={x:0,z:0,yaw:0,pose:p};
 const w=arch(u,.04,.35,.68,.98),k=arch(u,.22,.53,.72,.98),near=s<0?0:1,far=near===0?1:0,beast=form==='beast';
 switch(m){
 case 'rear':
  p.drop=-.11*w;p.sway=s*.12*w;p.head=-.45*w;p.headY=.18*w;p.tail=-.30*w;p.tailX=-.13*w;
  p.left=-.30*w;p.jaw=.11*w;lift(p,near,u,.10,.39,.20);
  break;
 case 'settle':
  p.drop=.32*w;p.head=.29*w;p.tail=.15*w;p.tailX=.21*w;p.left=.32*w;p.headY=-.15*w;
  lift(p,far,u,.08,.28,.15);lift(p,near,u,.28,.50,.13);
  break;
 case 'counterweight':
  p.sway=-s*.13*w;p.tail=s*.78*k;p.tailX=.13*k-.10*(w-k);p.left=.17*k;p.leftYaw=s*.59*k;p.leftReach=(beast?.88:2.02)*k;p.leftY=-.43*k;
  f.yaw=s*.33*ramp(.11,.63,u);f.z=(beast?.47:1.41)*ramp(.23,.62,u);
  lift(p,near,u,.08,.32,.13);lift(p,far,u,.28,.53,.14);break;
 case 'breath':
  p.drop=.12*w;p.jaw=.42*k;p.head=(beast?.14:.27)*w+pitch*k;p.yawHead=aim*k;
  p.neck=.36*k-.24*arch(u,.525,.66,.73,.90);p.left=.20*w;p.tail=-.12*w;
  break;
 case 'withdraw':{
  const d=ramp(.007,.31,u);
  f.x=s*2.22*d;f.z=-.09*d;f.yaw=s*.25*ramp(.26,.83,u);
  const evadeLoad=arch(u,.02,.14,.42,.83);
  p.sway=s*.38*evadeLoad;p.drop=.31*evadeLoad;p.tail=-s*.32*w;p.left= -.35*w;p.head=-.09*w;
  lift(p,near,u,.014,.174,.21);lift(p,far,u,.177,.362,.23);
  break;
 }
 case 'challenge':{
  const display=arch(u,.065,.34,.55,.95);
  p.head=-(beast?.26:.39)*display;p.headY=.16*display;p.neck=.24*display;
  p.jaw=.51*display;p.tail=-s*.28*display;p.tailX=-.15*w;p.left=.28*w;
  p.sway=s*.12*w;f.z=.42*ramp(.01,.26,u);
  lift(p,near,u,.05,.24,.12);break;
 }
 case 'crush':{
  const loads=arch(u,.085,.32,.43,.61),strikes=arch(u,.32,.61,.71,.95);
  p.drop=.22*loads+.19*strikes;p.tail=-s*.43*loads+s*.27*strikes;p.tailX=-.26*loads+.21*strikes;
  p.head=-.36*loads+(beast?.34:.21)*strikes;p.headY=.07*loads+(beast?.15:-.28)*strikes;
  p.jaw=.52*loads+.035*strikes;p.neck=(beast?.88:.39)*strikes;p.lean=(beast?.14:.028)*strikes;
  p.left=-.60*loads+(beast?.25:.52)*strikes;p.leftYaw=s*.48*loads-(beast?.14:.88)*strikes;
  p.leftReach=(beast?0:1.76)*strikes;p.leftY=(beast?0:-.43)*strikes;
  f.z=(beast?1.38:1.83)*ramp(.16,.57,u)+(beast?.71:0)*ramp(.44,.61,u);f.yaw=s*.095*ramp(.15,.56,u);
  lift(p,near,u,.10,.36,.17);lift(p,far,u,.31,.56,.16);if(beast)lift(p,near,u,.505,.595,.10);break;
 }
 case 'lead':
  p.sway=s*.18*w;p.tail=-s*.45*w;p.head=.12*w;p.yawHead=-s*.22*w;p.leftYaw=s*.26*w;
  f.yaw=s*.29*ramp(.13,.79,u);lift(p,far,u,.08,.36,.16);lift(p,near,u,.44,.74,.12);break;
 case 'tuck':
  p.drop=.42*arch(u,.02,.24,.63,.96);p.head=.25*w;p.headY=-.27*w;p.neck=-.23*w;p.tailX=.32*w;
  p.left=-.34*w;p.leftYaw=-.27*w;p.leftReach=-.22*w;break;
 case 'pincer':{
  const squeeze=arch(u,.31,.65,.73,.96),spread=arch(u,.08,.29,.47,.64);
  p.jaw=.38*spread+.015*squeeze;p.drop=.25*w;p.head=.58*squeeze;p.yawHead=-1.03*squeeze+.32*spread;
  p.headY=-.18*squeeze;p.headX=-1.09*squeeze;p.neck=2.86*squeeze;p.leftYaw=-.46*spread+.78*squeeze;p.left=.60*squeeze;
  p.leftReach=2.79*squeeze;p.leftY=-.29*squeeze;p.leftX=.45*squeeze;p.fork=.31*spread-.16*squeeze;
  f.z=2.0*ramp(.16,.60,u);f.yaw=s*.13*ramp(.25,.61,u);
  lift(p,far,u,.10,.33,.15);lift(p,near,u,.28,.52,.16);break;
 }
 case 'backoff':
  p.head=-.16*w;p.left=-.20*w;p.tail=s*.21*w;p.tailX=.26*w;p.drop=.14*w;
  f.z=-1.75*ramp(.07,.89,u);f.yaw=s*.14*ramp(.16,.85,u);
  lift(p,near,u,.08,.38,.21);lift(p,far,u,.34,.67,.20);lift(p,near,u,.63,.88,.16);break;
 }
 if(reduced){p.sway*=.45;if(m!=='counterweight')p.tailX*=.65;}
 return f;
}
type Shape={name:string;truckPos:readonly number[];mechaPos:readonly number[];limbBinding?:string;beastAnim?:{segU:number}};
type Part={x:number;y:number;z:number;rx:number;ry:number;rz:number};
const index=(s:string)=>Number(s.slice(s.lastIndexOf('_')+1));
export const grimPad=(s:Shape)=>s.name.startsWith('RexDigitigradeTalon_')?(index(s.name)%2===0?0:1):-1;
const skull=(n:string)=>/^Rex(?:UpperSkullCannon|LowerJawCannon|SkullThroatPlasmaMuzzle)/.test(n);
const tail=(n:string)=>/^Rex(?:TailPincerBlade|LeftShieldSpiral)/.test(n);
export const grimGroup=(s:Shape,m:GrimMove,f:GrimForm)=>{
 const n=s.name,i=index(n);
 if(m==='challenge'&&n==='RexSkullThroatPlasmaMuzzle')return 3;
 if(m==='breath'&&n==='RexSkullThroatPlasmaMuzzle')return 3;
 if(m==='crush'&&f==='beast'||m==='pincer'){
  if(n.startsWith('RexLowerJawCannon_Fang'))return 0;
  if(n.startsWith('RexUpperSkullCannon_Fang'))return 1;
 }
 if(m==='counterweight'||(m==='crush'&&f==='robot')||m==='pincer')
  if(n.startsWith('RexTailPincerBlade')&&(i>=383||!Number.isFinite(i)))return 2;
 return -1;
};
const rotX=(o:Part,c:GrimPoint,a:number)=>{const y=o.y-c[1],z=o.z-c[2],t=Math.cos(a),s=Math.sin(a);o.y=c[1]+y*t-z*s;o.z=c[2]+y*s+z*t;o.rx+=a;};
const rotY=(o:Part,c:GrimPoint,a:number)=>{const x=o.x-c[0],z=o.z-c[2],t=Math.cos(a),s=Math.sin(a);o.x=c[0]+x*t+z*s;o.z=c[2]+z*t-x*s;o.ry+=a;};
export function setGrimPart(p:GrimPose,s:Shape,o:Part){
 const n=s.name,i=index(n),beast=p.form==='beast';
 if(n.startsWith('RexReverseJointLeg')||n.startsWith('RexDigitigradeTalon')){
  const pad=grimPad(s),side=pad===0||pad===1?pad:i%2===0?0:1,y=beast?s.truckPos[1]:s.mechaPos[1];
  const u=pad>=0?1:1-ramp(.24,beast?2.09:2.95,y),a=p.offset[side];
  o.x+=a[0]*u+(1-u)*p.sway*.48;o.z+=a[2]*u;o.y+=(p.lift[side]+p.bias[side])*u-p.drop*(1-u);
  return true;
 }
 const pitchUpper=()=>rotX(o,[0,beast?1.92:2.86,-.18],p.lean);
 if(beast&&n.startsWith('RexTinyForeclaw_')){
  // Fold elbow and wrist locally while the true hind feet take weight. These
  // foreclaws are visual limbs, never support pads or weapon hit sources.
  const part=Math.floor(i/2),h=i%2===0?0:1,side=h===0?-1:1;
  const shoulder:GrimPoint=[side*.57,1.751,1.155],elbow:GrimPoint=[side*.61,1.591,1.253],wrist:GrimPoint=[side*.633,1.466,1.372];
  const motion=clamp(p.neck*.32+p.drop*.18-p.head*.14+p.lift[1-h]*.5,-.10,.19);
  if(part>=18){
   // Two fingers have separate pivots and never share a hidden common claw.
   const digit=part<27?-1:1;
   rotX(o,[wrist[0]+digit*.069,wrist[1],wrist[2]],motion*(digit<0?.51:.70));
   rotX(o,wrist,motion*.46);
  }
  if(part>8)rotX(o,elbow,motion*.94);
  rotX(o,shoulder,-motion*.65);
  o.y-=p.drop;o.x+=p.sway;pitchUpper();return true;
 }
 if(skull(n)){
  const pivot:GrimPoint=beast?[0,2.51,1.18]:[1.44,4.39,.12];
  const j:GrimPoint=beast?[0,2.44,1.43]:[1.66,3.86,.65];
  if(n.startsWith('RexLowerJawCannon'))rotX(o,j,p.jaw);
  // The rear cranium stays seated on the neck; the press is distributed along the entire skull.
  const z=beast?s.truckPos[2]:s.mechaPos[2],t=beast?ramp(1.04,2.32,z):ramp(.12,1.55,z);
  rotX(o,pivot,p.head*(beast?.65+.35*t:1));rotY(o,pivot,p.yawHead);
  o.z+=p.neck*t;o.y+=p.headY*t-p.drop;o.x+=p.sway+p.headX*t;pitchUpper();return true;
 }
 if(tail(n)){
  if(beast){
   const a=s.beastAnim?.segU??.97,c:GrimPoint=[0,1.88,-.72];
   rotY(o,c,p.tail*ramp(0,.9,a));rotX(o,c,p.tailX*ramp(0,.92,a));o.y-=p.drop;o.x+=p.sway;pitchUpper();return true;
  }
  const c:GrimPoint=[-1.19,4.5,-.01],t=ramp(.08,1.53,s.mechaPos[2]);
  if(n.startsWith('RexTailPincerBlade')&&Number.isFinite(i))rotY(o,[-1.54,3.74,.84],p.fork*(i%2===0?1:-1)*t);
  rotX(o,c,p.left);rotY(o,c,p.leftYaw);o.z+=p.leftReach*t;o.y+=p.leftY*t-p.drop;o.x+=p.sway+p.leftX*t;pitchUpper();return true;
 }
 if(/^Rex|^Grimlock/.test(n)){
  o.y-=p.drop;o.x+=p.sway;pitchUpper();return true;
 }
 return false;
}
export type GrimHull={min:GrimPoint;max:GrimPoint};
/** Separated named armored cells. Never grant a blanket immunity or make tail
 * and jaws an invisible wall. Body aim uses the main cell, not the tool tip. */
export function grimHullZone(s:Shape,form:GrimForm){
 const n=s.name,i=index(n);
 if(n.startsWith('RexTyrantGildedTorso_')){
  const z=(form==='beast'?s.truckPos:s.mechaPos)[2];
  return z>0?0:1;
 }
 if(form==='robot'&&n==='GrimlockTyrantHelmDome')return 2;
 if(form==='beast'&&n.startsWith('RexUpperSkullCannon_')&&i>=161)return 2;
 if(n.startsWith('RexReverseJointLeg_')&&i<215)return i%2===0?3:4;
 return -1;
}
export type GrimGeometry={body:GrimHull[];floor:number;pads:[number,number];groups:[GrimPoint[],GrimPoint[],GrimPoint[]];muzzle:{origin:GrimPoint;axis:GrimPoint}|null};
export type GrimRoot={x:number;z:number;yaw:number};
export type GrimPlant={anchors:[{x:number;z:number}|null,{x:number;z:number}|null]};
export function plantGrim(p:GrimPose,prev:GrimPlant|null,r:GrimRoot,land=()=>r){
 const st:GrimPlant=prev??{anchors:[null,null]},loaded:[boolean,boolean]=[false,false];
 for(const i of [0,1] as const){
  const homeX=(p.form==='beast'?.926:.869)*(i===0?-1:1),homeZ=p.form==='beast'?.402:.377+(i===0?-.08:.08);
  const h=grimWorld(r.yaw,homeX,homeZ),a={x:r.x+h.x,z:r.z+h.z};
  if(p.lift[i]>.003){st.anchors[i]=null;const f=land(),k=grimWorld(f.yaw,homeX,homeZ),v=grimWorld(-r.yaw,f.x+k.x-a.x,f.z+k.z-a.z);
   p.offset[i]=[clamp(v.x,-.59,.59),0,clamp(v.z,-.93,.93)];continue;}
  const q=st.anchors[i]??a;st.anchors[i]=q;
  const v=grimWorld(-r.yaw,q.x-a.x,q.z-a.z);
  if(Math.hypot(v.x,v.z)>1.12){st.anchors[i]=null;continue;}
  p.offset[i]=[clamp(v.x,-.73,.73),0,clamp(v.z,-1.05,1.05)];loaded[i]=true;
 }
 return {state:st,loaded};
}
export function grimGround(p:GrimPose,g:GrimGeometry,loaded:readonly boolean[]){
 if(!Number.isFinite(g.floor)||g.pads.some(x=>!Number.isFinite(x)))return null;
 const dy=.022-Math.min(g.floor,...g.pads.map((v,i)=>v-p.lift[i]));
 const bias=g.pads.map((v,i)=>clamp(p.bias[i]-.71*(v+dy-.022-p.lift[i]),-.42,.42)) as [number,number];
 const count=g.pads.filter((v,i)=>loaded[i]&&v+dy>=.01&&v+dy<=.082).length;
 return {dy,bias,count};
}

/** Keep the last displayed neck/tail posture at a deliberate retreat handoff. */
export function carryGrimPosture(current:GrimPose,from:GrimPose,u:number){
 const a=1-ramp(0,.15,u);
 for(const k of ['drop','sway','lean','head','yawHead','jaw','neck','headY','headX','tail','tailX','left','leftYaw','leftReach','leftY','leftX','fork'] as const)
  current[k]+=(from[k]-current[k])*a;
}
