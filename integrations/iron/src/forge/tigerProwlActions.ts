import type {TigerMove} from './tigerGroundRules';
export {type TigerMove,tigerSupported} from './tigerGroundRules';
import type {FullForgePartBlueprint as Part} from './forgeAssembly514';
import {tigerClamp as cl,tigerEase as smooth,tigerLimbAnchors,tigerClawRange,type TigerForm,type TigerPoint,type TigerSide} from './tigerRoleBody';
export const TIGER_ACTION:Record<TigerMove,string>={rise:'提肩探掌',lower:'伏脊收步',weave:'绕肩换线',compress:'走步移重',pounce:'虎爪借步',tap:'近掌刮甲',slash:'偏锋拨线',cover:'收爪伏护',cross:'双肩回爪',brake:'落足逆止'};
export const TIGER_KEYS:Readonly<Record<string,TigerMove>>={KeyJ:'rise',KeyG:'lower',KeyV:'weave',KeyR:'compress',KeyT:'pounce',KeyF:'tap',KeyX:'slash',KeyU:'cover',KeyO:'cross',KeyB:'brake'};
export const TIGER_DEMO:TigerMove[]=['rise','lower','weave'];
export const TIGER_DUR:Record<TigerMove,number>={rise:.88,lower:.79,weave:.91,compress:.88,pounce:1.25,tap:.97,slash:1.04,cover:.79,cross:1.89,brake:.74};
export const TIGER_BEATS:Partial<Record<TigerMove,readonly number[]>>={compress:[.71],pounce:[.60],tap:[.55],slash:[.57],cross:[.39,.71]};
export const TIGER_FLOOR=.025;
const ease=(u:number,a:number,b:number)=>smooth((u-a)/(b-a));
const pulse=(u:number,a:number,b:number,c:number,d:number)=>ease(u,a,b)*(1-ease(u,c,d));
const z=()=>[0,0,0,0];
export type TigerPose={kit:'b_tiger';form:TigerForm;side:TigerSide;move:TigerMove|'walk';shift:TigerPoint[];footLift:number[];bias:number[];talon:number[];
  rib:number;head:number;tail:number;brow:number;fold?:number;checking?:TigerSide;probe?:'plant'|'tip'};
export const tigerRest=(form:TigerForm,side:TigerSide):TigerPose=>({kit:'b_tiger',form,side,move:'walk',shift:[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],
  footLift:z(),bias:z(),talon:z(),rib:0,head:0,tail:0,brow:0});
export type TigerImpulse={form:TigerForm;side:TigerSide;readyAt:number;until:number;fromX:number;fromZ:number;yaw:number;entry:number};
export function tigerWindow(v:TigerImpulse|undefined,f:TigerForm,side:TigerSide,t:number,x:number,z0:number,yaw:number){
  if(!v||v.form!==f||v.side!==side||t<v.readyAt||t>v.until||Math.hypot(x-v.fromX,z0-v.fromZ)>.66)return false;
  return Math.abs(Math.atan2(Math.sin(yaw-v.yaw),Math.cos(yaw-v.yaw)))<=.40;
}
export function tigerGroundGate(m:TigerMove,ground:boolean,morph:boolean,combat:boolean,ready:boolean,v:number,meter:number){
 if(!ground||morph)return '关节未落稳，等变形完成';
 if(m==='compress'&&v<.26)return '开 L，用 W 取得前向来速，再按 R 移重';
 if(m==='pounce'&&(!combat||!ready))return '先用 R 从实际前步移重，落稳后在短窗口接 T';
 if(m==='cross'&&(!combat||meter<100))return '满能量才可双肩回爪';
 if(m==='brake'&&Math.abs(v)<.16)return '没有实际来速，不生成制动位移';
 if(m!=='compress'&&m!=='lower'&&m!=='weave'&&m!=='brake'&&Math.abs(v)>1.51)return '先收步再变换爪线';
 return null;
}
export function tigerTick(clock:number,dt:number,move:TigerMove,i:number){
 const length=TIGER_DUR[move],b=TIGER_BEATS[move]?.[i],n=clock+Math.max(0,dt);
 return b!==undefined&&n>=b*length?{clock:b*length,u:b,beat:true,done:false}:{clock:n,u:cl(n/length),beat:false,done:n>=length};
}
export function tigerFoldCarry(progress:number,side:TigerSide,old?:TigerPose){
 const f=progress<.52?'vehicle':'robot',fold=f==='vehicle'?1-ease(progress,.005,.23):ease(progress,.83,1);
 return fold>0?{...(old?.form===f?old:tigerRest(f,side)),fold,checking:undefined,probe:undefined}:undefined;
}
export function tigerSpace(yaw:number,x:number,z0:number){return {x:Math.cos(yaw)*x+Math.sin(yaw)*z0,z:Math.cos(yaw)*z0-Math.sin(yaw)*x};}
export function tigerTurn(yaw:number,axis:number,dt:number,f:TigerForm){return yaw-cl(axis,-1,1)*dt*(f==='vehicle'?1.06:.85);}
type TigerGaitFoot={x:number;z:number;lift:number};
export type TigerDrive={v:number;net:number;ds:number;phase:number;yaw?:number;feet:TigerGaitFoot[]};
export const tigerNewDrive=():TigerDrive=>({v:0,net:0,ds:0,phase:0,feet:Array.from({length:4},()=>({x:0,z:0,lift:0}))});
export function stepTigerDrive(s:TigerDrive,axis:number,dt:number,f:TigerForm,yaw=0,at?:{x:number;z:number}){
 const a=cl(axis,-1,1),step=cl(dt,0,.0625),ref=a*(a<0?1.26:f==='vehicle'?2.32:1.82);
 const v=ref+(s.v-ref)*Math.exp(-(a===0?4.8:3.6)*step),ds=(s.v+v)*step*.5;
 const delta=Math.atan2(Math.sin((s.yaw??yaw)-yaw),Math.cos((s.yaw??yaw)-yaw)),turn=Math.abs(delta);
 const expected=tigerSpace(yaw,0,ds);
 const world=!at?expected:{x:cl(at.x+expected.x,-5.2,5.2)-at.x,z:cl(at.z+expected.z,-9,14)-at.z};
 const actual=at?tigerSpace(-yaw,world.x,world.z):{x:0,z:ds};
 const net=Math.abs(ds)>1e-12?v*cl(actual.z/ds,0,1):0;
 const phase=(s.phase+Math.hypot(actual.x,actual.z)*(f==='vehicle'?1.03:1.19)+turn*1.07)%1;
 const feet=s.feet.map((old,i)=>{
   if(f==='robot'&&i<2)return old;
   const ph=(phase+(f==='vehicle'?[.10,.56,.69,.14][i]:(i-2)*.5))%1;
   // A loaded local pad is the previous real pad, transformed into the new
   // local basis. Do not move it with root travel or with the next gait phase.
   const anchor=tigerLimbAnchors(f,i)[3];
   const held=tigerSpace(delta,anchor[0]+old.x,anchor[2]+old.z);
   let x=held.x-anchor[0]-actual.x,z0=held.z-anchor[2]-actual.z;
   const activity=cl(Math.max(Math.abs(net)/.79,turn/Math.max(.0001,step)*1.94));
   const swing=cl((ph-.08)/.43),air=Math.sin(Math.PI*swing)**2;
   const target=air*activity*(f==='vehicle'?.247:.229);
   const lift=old.lift+(target-old.lift)*(1-Math.exp(-step*23));
   // Retiming XZ only in unmistakable swing avoids skating in the low heel/toe
   // transitions; when the player releases, any airborne paw touches down smoothly.
   const gate=smooth((Math.min(lift,old.lift)-.047)/.099);
   if(gate>0){
     const w=1-Math.exp(-step*(13+18*gate)*gate);
     const zTarget=Math.sign(v)*(.30+.038*Math.min(Math.abs(v),1.5));
     x*=1-w;z0+=(zTarget-z0)*w;
   }
   return {x,z:z0,lift};
 });
 return {v,net,ds,phase,yaw,feet};
}
export function tigerWalking(s:TigerDrive,form:TigerForm,side:TigerSide):TigerPose{
 const p=tigerRest(form,side),b=form==='vehicle',speed=cl(Math.abs(s.v)/1.70);
 for(let i=b?0:2;i<4;i++){
   const v=s.feet[i];p.footLift[i]=v.lift;p.shift[i]=[v.x,0,v.z];
 }
 p.rib=speed*.12*Math.cos(s.phase*Math.PI*4);p.head=speed*.14*Math.cos(s.phase*Math.PI*4-.9);
 p.tail=speed*.23*Math.sin(s.phase*Math.PI*2);
 return p;
}
export function sampleTiger(move:TigerMove,u:number,form:TigerForm,side:TigerSide,entry=0,high=false,from?:TigerPose){
 const a=tigerRest(form,side),b=form==='vehicle',lead=side<0?0:1,opp=1-lead;
 const E=(x:number,y:number)=>ease(u,x,y),H=(x:number,y:number,z:number,w:number)=>pulse(u,x,y,z,w);
 let x=0,z0=0,yaw=0,pitch=0,roll=0;
 const holds=new Set<number>();
 a.move=move;
 const swing=(i:number,sa:number,sb:number,h:number)=>{const q=cl((u-sa)/(sb-sa));a.footLift[i]=Math.sin(Math.PI*q)**2*h;};
 const stepPlant=(i:number,ra:number,rb:number,lift:number)=>{
   const pin=tigerLimbAnchors(form,i)[3],held=from?.form===form?from.shift[i]:[0,0,0];
   const f=tigerSpace(-yaw,pin[0]+held[0]-x,pin[2]+held[2]-z0),span=rb-ra;
   // Carry the real world paw forward from the immediately preceding rendered
   // stance. Only release/replant the pad in the high portion of its swing.
   const v=1-E(ra+span*.22,rb-span*.18);
   a.shift[i][0]+=(f.x-pin[0])*v;a.shift[i][2]+=(f.z-pin[2])*v;
   swing(i,ra,rb,lift);holds.add(i);
 };
 if(move==='compress'){
   const d=H(.05,.44,.75,.99);
   const speed=cl(entry,.26,2.20);
   z0=speed*.29*E(.07,.74)+(b?.076:.106)*E(.12,.76);
   x=side*(b?.10:.24)*E(.13,.74);
   a.rib=-d*(b?.32:.45);a.head=d*.19;a.tail=-side*d*.28;
   pitch=-.036*d;roll=side*(b?.027:.009)*d;
   a.shift[lead]=[-side*.12*d,b?.52*d:.29*d,-.33*d];
   a.talon[lead]=.20*d;
   if(b)stepPlant(opp,.79,.99,.14);
   stepPlant(2,.76,.88,.16);stepPlant(3,.88,.999,.20);
 }else if(move==='pounce'||move==='tap'||move==='slash'||move==='cross'){
    const one=move==='cross'?H(.04,.37,.46,.61):H(.04,move==='pounce'?.55:.51,.65,.945);
    const two=move==='cross'?H(.49,.69,.75,.98):0,active=Math.max(one,two);
    const arm=(i:number,bank:TigerSide,v:number)=>{
      const reach=move==='tap'?1.52:move==='slash'?1.58:move==='pounce'?(b?1.84:1.86):b?1.69:1.61;
      const y=b?(move==='pounce'?1.31:move==='cross'?1.27:1.46)+(high?.24:0):
        (move==='pounce'?-1.16:move==='cross'?-1.08:move==='tap'?-1.02:-.86)+(high?.30:0);
      const dx=bank*(move==='slash'?.36:move==='cross'?.19:.10);
      a.shift[i]=[dx*v,y*v,reach*v];a.talon[i]=v;
    };
    arm(lead,side,one);arm(opp,-side as TigerSide,two);
    const run=move==='pounce'?.45+.20*cl(entry/1.4):move==='tap'?.59:move==='slash'?.45:.48;
    z0=run*E(.09,.53);
    x=side*(move==='slash'?.51:move==='pounce'?(b?-.08:.095):.14)*E(.12,.52);
    if(move==='cross')yaw=side*(b?.27:.32)*E(.53,.73);
    a.rib=(b?-.12:-.22)*active;a.head=.24*active;a.brow=.1*active;a.tail=-side*(one-two)*.37;
    pitch=.044*active;roll=side*(one-two)*(b?(move==='cross'?.030:.054):.009);
    stepPlant(2,.69,.81,.17);stepPlant(3,.84,.96,.17);
    if(b&&move!=='cross')stepPlant(opp,.81,.997,.12);
 }else if(move==='rise'||move==='weave'){
   const d=H(.02,.23,.73,.99);
   if(move==='rise'){z0=(b?.53:.39)*E(.06,.88);a.head=-.32*d;a.rib=.17*d;a.talon[lead]=.12*d;}
   else{x=-side*(b?.75:.65)*E(.09,.90);z0=-.22*E(.14,.90);a.rib=-.24*d;a.tail=side*.31*d;}
   for(let i=b?0:2;i<4;i++){
     const delta=i%2===lead?0:.23;
     swing(i,.05+delta,.64+delta,b?.164:.205);
     const release=E(.06+delta,.68+delta);
     const mount=tigerLimbAnchors(form,i)[3],v=tigerSpace(0,mount[0]-x,mount[2]-z0);
     a.shift[i]=[(v.x-mount[0])*(1-release),0,(v.z-mount[2])*(1-release)];
   }
 }else{
   const d=H(.02,.24,.60,.99);
   a.rib=-d*(move==='cover'?.40:.27);a.head=.2*d;a.brow=.14*d;
   if(move==='cover'){a.shift[lead]=[-side*.21*d,b?.024*d:.33*d,-.20*d];a.tail=side*.15*d;}
   else{
     const lim=move==='brake'?.46:.67,t=cl(u/lim);
     z0=cl(entry,-2.5,2.5)*TIGER_DUR[move]*lim*(t-.5*t*t);
     pitch=.045*d*Math.sign(entry);
     for(let i=b?0:2;i<4;i++)stepPlant(i,.05+(i%2)*.24,.60+(i%2)*.24,.14);
   }
 }
 // Only read actual previous transforms; no forced pose reset between moving R and T.
 if(from?.form===form){
   const w=1-E(0,.22);
   for(let i=0;i<4;i++){
     for(let j=0;j<3;j++)if(j===1||!holds.has(i))a.shift[i][j]+=(from.shift[i][j]-a.shift[i][j])*w;
     a.footLift[i]+=(from.footLift[i]-a.footLift[i])*w;
     a.talon[i]+=(from.talon[i]-a.talon[i])*w;
   }
   a.rib+=(from.rib-a.rib)*w;a.head+=(from.head-a.head)*w;a.tail+=(from.tail-a.tail)*w;a.brow+=(from.brow-a.brow)*w;
 }
 return {pose:a,x,z:z0,yaw,pitch,roll};
}
export function tigerPad(part:Part,form:TigerForm){
 const name=part.name,i=Number(name.slice(name.lastIndexOf('_')+1)),j=i>>1;
 if(name.startsWith('TigerHorseStanceLeg_')&&j>=265)return 2+i%2;
 if(form==='vehicle'&&name.startsWith('TigerClawGauntlet_')&&j>=174&&j<184)return i%2;
 return -1;
}
export function solveTigerFloor(low:number,pads:readonly number[],p:TigerPose,dt:number){
 if(!Number.isFinite(low))return {dy:0,bias:p.bias,loaded:[false,false,false,false]};
 const dy=Math.max(-2.45*dt,TIGER_FLOOR-low);
 const bias=p.bias.map((previous,j)=>!Number.isFinite(pads[j])||p.footLift[j]>.055||Math.abs(p.shift[j][1])>.09?
   previous*(1-smooth(dt*21)):cl(previous+cl(TIGER_FLOOR-pads[j]-dy,-.12,.13)*cl(dt*16),-.42,.24));
 const loaded=pads.map((y,j)=>Number.isFinite(y)&&y+dy<.080&&Math.abs(p.shift[j][1])<.095&&p.footLift[j]<.07);
 return {dy,bias,loaded};
}
export function animateTigerPart(part:Part,p:TigerPose,v:TigerPoint,r:TigerPoint){
 const n=part.name,i=Number(n.slice(n.lastIndexOf('_')+1)),k=i>>1,sign=i%2?1:-1,w=p.fold??1;
 if(n.startsWith('TigerClawGauntlet_')||n.startsWith('TigerHorseStanceLeg_')){
   const fore=n.startsWith('TigerClawGauntlet_'),j=(fore?0:2)+i%2,t=smooth(k/(fore?174:265));
   v[0]+=w*p.shift[j][0]*t;v[1]+=w*(p.shift[j][1]+p.footLift[j]+p.bias[j])*t;v[2]+=w*p.shift[j][2]*t;
   if(fore){
     v[1]+=w*p.rib*.29*(1-t);v[2]+=w*p.rib*.15*(1-t);
     // A short shoulder carriage feeds two exposed structural guide bands. Between
     // them the elbow bows out; the wrist keeps the exact distal contact path.
     const ext=p.talon[j],h=cl(k/174),bend=Math.sin(Math.PI*h);
     if(k<174){
       const beast=p.form==='vehicle';
       v[0]+=w*ext*sign*bend*(beast?.205:.285);
       v[1]-=w*ext*bend*(beast?.298:.258);
       v[2]+=w*ext*.127*(1-h)**2;
       r[0]+=w*ext*(.22*Math.cos(Math.PI*h)-.22);
       r[2]+=w*ext*-sign*.34*bend;
     }
     if(tigerClawRange(i)){
       const rel=(k-184)%12-8;
       v[2]-=w*(1-ext)*rel*(p.form==='robot'?.044:.050);
       v[1]+=w*(1-ext)*rel*.008;r[0]+=w*(1-ext)*rel*.24;
     }
   }
 }else if(n.startsWith('TigerTailWhip_')){
   const t=k/179;v[0]+=w*t*t*p.tail;r[1]+=w*t*p.tail*.35;
 }else{
   const top=n.startsWith('TigerHeadFurnace_')||n.startsWith('TigerMartialGodHelm_'),beast=p.form==='vehicle';
   v[1]+=p.rib*w*(top?.29:.24);
   if(top){v[2]+=p.rib*w*.14;r[0]+=p.head*w*.14;}
   if(beast&&n.startsWith('TigerHeadFurnace_')&&[4,12,13,17,18,22].includes(k)){v[1]-=w*p.brow*.11;r[0]+=w*p.brow*.12;}
 }
}
