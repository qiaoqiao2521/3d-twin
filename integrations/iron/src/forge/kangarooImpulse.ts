import {rooClamp as cl,rooEase as ease,rooFeet,rooHands,rooPartKey,rooTail,type RooForm,type RooSide,type RooV} from './kangarooRoleBody';

export type RooMove='lift'|'gather'|'sidestep'|'compress'|'release'|'push'|'catch'|'guard'|'tandem'|'brake';
export const ROO_BINDINGS:Readonly<Record<string,RooMove>>={KeyJ:'lift',KeyG:'gather',KeyV:'sidestep',KeyR:'compress',KeyT:'release',KeyF:'push',KeyX:'catch',KeyU:'guard',KeyO:'tandem',KeyB:'brake'};
export const ROO_TEXT:Record<RooMove,string>={lift:'提跟越步',gather:'尾架收步',sidestep:'换轴侧跳',compress:'双簧触底',release:'回弹验击',push:'低位掌触',catch:'挡线压掌',guard:'尾轴收架',tandem:'双向簧序',brake:'双足落定'};
export const ROO_TIMES:Record<RooMove,number>={lift:.89,gather:.91,sidestep:.96,compress:.94,release:1.28,push:.94,catch:1.01,guard:.91,tandem:1.78,brake:.71};
export const ROO_BEATS:Partial<Record<RooMove,number[]>>={compress:[.67],release:[.53],push:[.56],catch:[.56],tandem:[.37,.72]};
export type RooMode='feet'|'hands';
const zero=():RooV=>[0,0,0];
export type RooPose={kit:'b_kangaroo';form:RooForm;side:RooSide;move:RooMove|'walk';limbs:RooV[];lift:number[];rootLift:number;bias:number[];stage:number;tail:number;crouch:number;tilt:number;probe?:RooMode;probeSide?:RooSide|0;fold?:number};
export function rooNeutral(form:RooForm,side:RooSide):RooPose{return {kit:'b_kangaroo',form,side,move:'walk',limbs:Array.from({length:4},zero),lift:[0,0,0,0],rootLift:0,bias:[0,0,0,0,0],stage:0,tail:0,crouch:0,tilt:0};}
export function rooSpace(yaw:number,x:number,z:number){return {x:Math.cos(yaw)*x+Math.sin(yaw)*z,z:Math.cos(yaw)*z-Math.sin(yaw)*x};}
const cp=(u:number,a:number,b:number)=>ease((u-a)/(b-a));
const bell=(u:number,a:number,b:number,c:number,d:number)=>cp(u,a,b)*(1-cp(u,c,d));
export function rooPod(f:RooForm,i:number):RooV{
 if(i===4)return rooTail(f,1);
 return (i<2?rooFeet(f,i%2===0?-1:1):rooHands(f,i%2===0?-1:1))[3];
}
export type RooDrive={v:number;net:number;d:number;phase:number;profile:'penta'|'hop'|'step';feet:RooV[];yaw?:number};
export const newRooDrive=(f:RooForm):RooDrive=>({v:0,net:0,d:0,phase:0,profile:f==='robot'?'step':'penta',feet:Array.from({length:5},zero)});
export function stepRooDrive(s:RooDrive,axis:number,dt:number,form:RooForm,yaw:number,at?:{x:number;z:number}){
 const u=cl(axis,-1,1),ds=Math.min(.045,Math.max(0,dt)),goal=u*(u>=0?(form==='robot'?1.91:2.82):1.03);
 const v=goal+(s.v-goal)*Math.exp(-ds*(u===0?5.4:3.45));
 const d=(s.v+v)*ds*.5;
 const w=rooSpace(yaw,0,d),accepted=at?rooSpace(-yaw,cl(at.x+w.x,-5.2,5.2)-at.x,cl(at.z+w.z,-9,14)-at.z):{x:0,z:d};
 const da=Math.atan2(Math.sin((s.yaw??yaw)-yaw),Math.cos((s.yaw??yaw)-yaw));
 const dist=Math.hypot(accepted.x,accepted.z),net=Math.abs(d)>1e-9?v*cl(accepted.z/d):0;
 const total=s.phase+dist*(s.profile==='hop'?.72:1.08)+Math.abs(da)*.92;
 const profile=form==='robot'?'step':(total>=1||Math.abs(net)<.20||s.phase<1e-6)?net>1.58?'hop':'penta':s.profile;
 const phase=total%1,amp=cl(Math.max(Math.abs(net)/1.15,Math.abs(da)/Math.max(.001,ds)*1.42));
 const flight=bell(phase,.24,.40,.59,.74)*amp;
 const heights=form==='robot'?
  [Math.sin(Math.PI*cl((phase-.05)/.43))**2*.223,Math.sin(Math.PI*cl(((phase+.5)%1-.05)/.43))**2*.223,0,0,0]:
  profile==='hop'?[.17*flight,.17*flight,0,0,0]:
  [.205*bell(phase,.32,.43,.53,.63),.205*bell(phase,.32,.43,.53,.63),.18*(1-bell(phase,.022,.15,.865,.985)),.18*(1-bell(phase,.022,.15,.865,.985)),.18*(1-bell(phase,.18,.32,.80,.96))];
 const feet=s.feet.map((p,i)=>{
   const anchor=rooPod(form,i),rot=rooSpace(da,anchor[0]+p[0],anchor[2]+p[2]);
   const x=rot.x-anchor[0]-accepted.x,z=rot.z-anchor[2]-accepted.z;
   const k=1-Math.exp(-ds*20),y=p[1]+k*((heights[i]??0)*amp-p[1]);
   const released=form==='robot'?i>1||Math.min(y,p[1])>.075:
      profile==='hop'?i>1||Math.min(y,p[1])>.075:i<2?Math.min(y,p[1])>.068:i===4?phase<.23||phase>.86:phase<.11||phase>.89;
   const ref=(v<0?-1:1)*(.27+.09*Math.min(1,Math.abs(v)));
   const dmp=released?1-Math.exp(-ds*12):0;
   const rx=x*(1-dmp),rz=z+(ref-z)*dmp;
   return [cl(rx,-.85,.85),y,cl(rz,-1.05,1.05)] as RooV;
 });
 return {v,net,d,phase,profile,feet,yaw};
}
export function rooDrivePose(s:RooDrive,f:RooForm,side:RooSide){
 const p=rooNeutral(f,side),a=cl(Math.abs(s.net)),active=bell(s.phase,.02,.15,.865,.985)*a;
 p.limbs=s.feet.slice(0,4).map(x=>[x[0],0,x[2]]);
 p.lift=s.feet.slice(0,4).map(x=>x[1]);
 if(f==='vehicle'&&s.profile==='penta'){
   p.tail=bell(s.phase,.18,.32,.80,.96)*a;
   p.crouch=.29*active;p.tilt=.52*active;
   const stamp=.12*bell(s.phase,.57,.72,.875,.98)*a;
   for(let i=0;i<2;i++)p.limbs[i][1]-=stamp;
   for(let i=2;i<4;i++){p.limbs[i][1]-=active*1.86;p.limbs[i][2]+=.28*active;}
   p.limbs.push([s.feet[4][0],0,s.feet[4][2]]);
 }else if(f==='vehicle')p.rootLift=.51*bell(s.phase,.24,.41,.58,.74)*a;
 return p;
}
export type RooSeat={form:RooForm;side:RooSide;ready:number;expires:number;x:number;z:number;yaw:number};
export function rooReady(q:RooSeat|undefined,f:RooForm,s:RooSide,t:number,x:number,z:number,yaw:number){
 return !!q&&q.form===f&&q.side===s&&t>=q.ready&&t<=q.expires&&Math.hypot(x-q.x,z-q.z)<.54&&Math.abs(Math.atan2(Math.sin(yaw-q.yaw),Math.cos(yaw-q.yaw)))<=.46;
}
// R is player-confirmed: first press loads the real chassis. Only a second
// deliberate input while the same live support is valid releases the finisher.
export const rooRMove=(arena:boolean,ready:boolean):RooMove=>arena&&ready?'release':'compress';
export function rooGate(m:RooMove,ground:boolean,morph:boolean,arena:boolean,ready:boolean,v:number,meter:number){
 if(!ground||morph)return '先等当前形态与落地结束';
 if(m==='release'&&(!arena||!ready))return '按 R 实足压底，落稳再按 R 释放（也可按 T）';
 if(m==='tandem'&&(!arena||meter<100))return '双向簧序需要满额';
 if(m==='brake'&&Math.abs(v)<.14)return '没有实际来速可制动';
 if((m==='compress'||m==='guard')&&Math.abs(v)>1.21)return '先收步，才能加载落脚';
 return null;
}
export function tickRoo(clock:number,dt:number,m:RooMove,i:number){
 const dur=ROO_TIMES[m],n=clock+Math.max(0,dt),u=ROO_BEATS[m]?.[i];
 return u!==undefined&&n>=u*dur?{clock:dur*u,u,beat:true,done:false}:{clock:n,u:cl(n/dur),beat:false,done:n>=dur};
}
export function rooAdvanceFrame(clock:number,dt:number,move:RooMove,index:number,arena:boolean){
 const k=tickRoo(clock,dt,move,index);
 return {...k,index:index+Number(k.beat),contact:k.beat&&arena?index:-1};
}
export function sampleRoo(move:RooMove,u:number,form:RooForm,side:RooSide,entry=0,from?:RooPose){
 const b=form==='vehicle',p=rooNeutral(form,side),chosen=side<0?0:1,opp=1-chosen;
 const E=(a:number,b:number)=>cp(u,a,b),H=(a:number,b:number,c:number,d:number)=>bell(u,a,b,c,d);
 let x=0,z=0,yaw=0,pitch=0,roll=0;
 p.move=move;
 const hold=(i:number,open:number,close:number)=>{
   const old=from?.form===form?from.limbs[i]:undefined,anchor=rooPod(form,i);
   const w=1-E(open,close),offset=rooSpace(-yaw,anchor[0]+(old?.[0]??0)-x,anchor[2]+(old?.[2]??0)-z);
   p.limbs[i][0]+=(offset.x-anchor[0])*w;
   p.limbs[i][2]+=(offset.z-anchor[2])*w;
   p.stage|=1<<i;
 };
 if(move==='compress'){
   const load=H(.07,.49,.78,.99);
   p.crouch=.47*load;p.tilt=.07*load;p.tail=b?load:0; pitch=.05*load;
   hold(0,.86,1);hold(1,.86,1);
 }else if(move==='release'||move==='tandem'){
   const t0=move==='release'?H(.14,.50,.59,.79):H(.15,.35,.43,.55);
   const t1=move==='tandem'?H(.50,.68,.75,.91):0;
   const run=move==='release'?(b?2.15:1.39):(b?2.15:1.35);
   z=move==='tandem'?run*(.88*E(.104,.39)+.12*E(.52,.76)):run*E(.12,.56);x=side*(b?.092:.18)*E(.18,.58);
   if(move==='tandem')yaw=side*.16*E(.53,.82);
   if(b){
     const hop=move==='release'?H(.075,.43,.61,.88):H(.11,.34,.45,.56)+H(.54,.70,.77,.94);
     p.rootLift=.92*hop;p.tail=-.31*hop;p.tilt=.29*hop;
     for(let i=0;i<2;i++){p.limbs[i][2]+=(t0+t1)*(move==='release'?2.14:2.22);p.lift[i]+=(t0+t1)*.73;}
     // Ground stance precedes actual paired release instead of toe drift.
     hold(0,.075,.20);hold(1,.075,.20);
     pitch=-.10*hop;
   }else{
     p.limbs[chosen]=[side*.11*t0,0,(move==='release'?2.47:2.43)*t0];p.lift[chosen]=1.29*t0;
     p.limbs[opp]=[-side*.11*t1,0,2.23*t1];p.lift[opp]=1.27*t1;
     p.crouch=.19*(t0+t1);roll=-side*.038*(t0-t1);
     if(move==='release')hold(opp,.82,.98);
   }
 }else if(move==='push'||move==='catch'){
   const v=H(.14,.52,.63,.88);
   z=(move==='push'?.84:.63)*E(.11,.53);x=side*(move==='catch'?.28:.07)*E(.12,.52);
   const i=chosen+2;
   p.limbs[i]=[side*(move==='catch'?.35:.065)*v,b?-.46*v:-1.45*v,(b?1.98:1.91)*v];
   p.crouch=.12*v;p.tail=b?.18*v:0;p.tilt=b?.22*v:0;
   hold(0,.72,.93);hold(1,.83,.985);
 }else if(move==='lift'||move==='sidestep'){
   const a=H(.09,.33,.58,.90);p.rootLift=b?(move==='lift'?.62:.37)*a:0;p.tail=-.18*a;
   x=move==='sidestep'?-side*.74*E(.10,.92):0;z=(move==='lift'?.71:-.21)*E(.09,.92);
   p.lift[chosen]=(b?.40:.31)*a;p.lift[opp]=(b?.40:.16)*a;
   hold(0,.18,.68);hold(1,b?.18:.30,b?.68:.82);p.tilt=.18*a;
 }else{
   const a=H(.07,.32,.69,.96),s=move==='brake'?cl(entry,-2.8,2.8):move==='gather'?cl(entry,-2.4,2.4)*.67:0;
   z=s*.35*E(.06,.61);p.crouch=.29*a;p.tail=b?a:0;p.tilt=.13*a;pitch=.055*a;
   if(move==='guard'){for(let i=2;i<4;i++){p.limbs[i][0]=(i===2?.10:-.10)*a;p.limbs[i][2]=-.22*a;}}
   hold(0,.72,.94);hold(1,.75,.98);
 }
 if(from?.form===form){
   const w=1-E(0,.19);
   for(let i=0;i<4;i++){
    for(let j=0;j<3;j++)if(j===1||!(p.stage&(1<<i)))p.limbs[i][j]+=(from.limbs[i][j]-p.limbs[i][j])*w;
    p.lift[i]+=(from.lift[i]-p.lift[i])*w;
   }
   p.rootLift+=(from.rootLift-p.rootLift)*w;p.tail+=(from.tail-p.tail)*w;p.crouch+=(from.crouch-p.crouch)*w;
 }
 return {p,x,z,yaw,pitch,roll};
}
export function rooGround(low:number,pads:readonly number[],p:RooPose,dt:number){
 if(!Number.isFinite(low))return {dy:0,bias:p.bias,loaded:[false,false,false,false,false]};
 const basis=.025+p.rootLift,dy=Math.max(-5.40*dt,basis-low);
 const loaded=pads.map((h,i)=>Number.isFinite(h)&&h+dy<.086&&(i>=4||p.lift[i]<.076));
 const bias=p.bias.map((v,i)=>{
   const want=i<2&&p.lift[i]<.073&&p.rootLift<.07
       ||i>=2&&i<4&&p.form==='vehicle'&&p.move==='walk'&&p.tilt>.19&&p.rootLift<.05
       ||i===4&&p.form==='vehicle'&&p.tail>.83&&p.rootLift<.05;
   return !want||!Number.isFinite(pads[i])?v*(1-ease(dt*15)):
      cl(v+cl(.025-pads[i]-dy,-.11,.08)*cl(dt*13),i>=2?-.43:-.38,.19);
 });
 return {dy,bias,loaded};
}
export const rooSeatSupported=(form:RooForm,loaded:readonly boolean[])=>!!loaded[0]&&!!loaded[1]&&(form==='robot'||!!loaded[4]);
export function rooCarry(p:number,last:RooPose|undefined){
 if(!last)return undefined;
 const blend=last.form==='vehicle'?1-cp(p,.01,.24):cp(p,.78,1);
 return blend>1e-5?{...last,fold:blend,probe:undefined,probeSide:undefined}:undefined;
}
export function articulateRoo(n:string,p:RooPose,v:RooV,r:RooV){
 const a=rooPartKey(n),w=p.fold??1;
 const bow=p.form==='vehicle'&&p.move==='walk'?p.tilt:0;
 const hinge=(weight:number)=>{
   const x=v[1]-1.65,z=v[2]+.18,c=Math.cos(bow),s=Math.sin(bow);
   v[1]+=weight*w*(x*c-z*s-x);v[2]+=weight*w*(x*s+z*c-z);r[0]+=weight*w*bow;
 };
 if(a.arm||a.leg){
   const i=(a.leg?0:2)+(a.side<0?0:1),t=ease(a.k/(a.leg?239:184)),d=p.limbs[i];
   if(a.arm&&bow)hinge(1-t);
   v[0]+=w*d[0]*t;
   v[1]+=w*((d[1]+p.lift[i]+p.bias[i])*t-(1-t)*p.crouch*.58);
   v[2]+=w*(d[2]*t+(1-t)*p.tilt*.71);
   if(a.leg&&a.k<239){
     const flex=Math.sin(Math.PI*t);
     v[2]-=w*(d[2]+p.lift[i])*.09*flex;
     v[0]+=w*a.side*.12*p.lift[i]*flex;
     r[0]+=w*flex*(p.lift[i]*.24-p.crouch*.25);
   }
 }else if(a.tail){
   const u=a.k/359,link=p.limbs[4]??[0,0,0];
   v[1]+=w*(-.766*p.tail*u**1.37+p.bias[4]*u*u-p.crouch*.39*(1-u));
   v[0]+=w*(link[0]??0)*u**2;v[2]+=w*(link[2]??0)*u**2;
   r[0]+=w*p.tail*.22*u;
 }else{
   const head=n.startsWith('RooStriker')||n.startsWith('RooEar');
   if(bow)hinge(head||n.startsWith('RooKinetic')?1:ease((a.k/209-.27)/.73)*.65);
   v[1]-=w*p.crouch*(head?.41:.47);
   v[2]+=w*p.tilt*(head?1.27:.70);
   r[0]+=w*p.tilt*(head?.11:.19);
 }
}
