// The stable b_chimp ID now describes a fictional silverback gorilla machine.
import type { FullForgePartBlueprint as Part } from './forgeAssembly514';
export type ChimpForm='vehicle'|'robot';
export type ChimpPoint=[number,number,number];
export type ChimpMove='gather'|'settle'|'slip'|'frame'|'return'|'pivot'|'slide'|'pulse'|'tuck'|'double'|'brake';
export const CHIMP_LABEL:Record<ChimpMove,string>={gather:'指节并步',settle:'降肩收势',slip:'松承侧撤',frame:'扣环交承',return:'对撑回拳',pivot:'换肩转桩',slide:'侧臂拨位',pulse:'短腕点压',tuck:'收肘低护',double:'两肩换承',brake:'交足制步'};
export const CHIMP_DEMO:ChimpMove[]=['gather','frame','slip'];
export const CHIMP_TIME:Record<ChimpMove,number>={gather:1.04,settle:.70,slip:.94,frame:1.44,return:1.62,pivot:.94,slide:1.19,pulse:1.11,tuck:.74,double:2.34,brake:.72};
export const CHIMP_BEATS:Partial<Record<ChimpMove,readonly number[]>>={frame:[.55],return:[.62],slide:[.58],pulse:[.59],double:[.42,.69]};
export const CHIMP_GROUND=.024;
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
export const chimpEase=(x:number)=>{const y=clamp(x);return y*y*(3-2*y);};
const u=(x:number,a:number,b:number)=>chimpEase((x-a)/(b-a));
const hump=(x:number,a:number,b:number,c:number,d:number)=>u(x,a,b)*(1-u(x,c,d));
export type ChimpPose={kit:'b_chimp';form:ChimpForm;move:ChimpMove|'walk';side:-1|1;
  dx:number[];dy:number[];dz:number[];lift:number[];turn:number[];bias:number[];
  foldMix?:number;probe?:'loop'|'strike';checking?:-1|1;torso:number;nod:number;wrist:number;stance:number[]};
const zeros=()=>[0,0,0,0];
export const chimpRest=(form:ChimpForm,side:-1|1):ChimpPose=>({kit:'b_chimp',form,move:'walk',side,dx:zeros(),dy:zeros(),dz:zeros(),
  lift:zeros(),turn:zeros(),bias:zeros(),stance:zeros(),torso:0,nod:0,wrist:0});
export function chimpFoldStance(t:number,side:-1|1,last?:ChimpPose):ChimpPose|undefined{
  const f=t<.5?'vehicle':'robot',w=f==='vehicle'?1-u(t,.01,.235):u(t,.886,.997);
  if(w<=0)return;
  return {...(last?.form===f?last:chimpRest(f,side)),foldMix:w,probe:undefined,checking:undefined};
}
export type ChimpLoad={form:ChimpForm,side:-1|1,expires:number,x:number,z:number,yaw:number};
export function chimpCanReturn(load:ChimpLoad|undefined,form:ChimpForm,side:-1|1,t:number,x:number,z:number,yaw:number){
  if(!load||load.form!==form||load.side!==side||t>load.expires||Math.hypot(x-load.x,z-load.z)>.22)return false;
  return Math.abs(Math.atan2(Math.sin(yaw-load.yaw),Math.cos(yaw-load.yaw)))<=.15;
}
export function chimpGate(move:ChimpMove,ground:boolean,morph:boolean,combat:boolean,load:boolean,speed:number){
  if(!ground||morph)return '在地面停稳，等关节合拢';
  if(move==='return'&&(!combat||!load))return '先用 R 以同侧收臂，保持承点与朝向';
  if(move==='double'&&!combat)return '双肩换承只在地面演练中结算';
  if(Math.abs(speed)>.95&&move!=='brake'&&move!=='settle'&&move!=='slip')return '先降速，脚步停稳再换承';
  if(move==='brake'&&Math.abs(speed)<.16)return '当前无来速，不做无源滑步';
  return null;
}
export function advanceChimp(clock:number,dt:number,move:ChimpMove,beat:number){
  const total=CHIMP_TIME[move],mark=CHIMP_BEATS[move]?.[beat],next=clock+Math.max(0,dt);
  return mark!==undefined&&next>=total*mark?{clock:total*mark,u:mark,beat:true,done:false}:{clock:next,u:clamp(next/total),beat:false,done:next>=total};
}
export function chimpTravel(yaw:number,side:number,forward:number){
  return {x:Math.cos(yaw)*side+Math.sin(yaw)*forward,z:Math.cos(yaw)*forward-Math.sin(yaw)*side};
}
export function sampleChimp(move:ChimpMove,t:number,form:ChimpForm,side:-1|1,entry=0,reduced=false){
  const p=chimpRest(form,side),beast=form==='vehicle',lead=side<0?0:1,other=1-lead;
  p.move=move;
  let x=0,z=0,yaw=0,pitch=0,roll=0;
  const ease=(a:number,b:number)=>u(t,a,b),h=(a:number,b:number,c:number,d:number)=>hump(t,a,b,c,d);
  const oppose=(l:number)=>{p.dx[other]=-side*.14*l;p.dy[other]=0;p.dz[other]=-.11*l;};
  const hands=(i:number,xx:number,yy:number,zz:number,y:number)=>{p.dx[i]=xx;p.dy[i]=yy;p.dz[i]=zz;p.turn[i]=y;};
  const step=(i:number,a:number,b:number,j:number)=>{
    const v=clamp((t-a)/(b-a));p.stance[i]=Math.sin(Math.PI*v)**2;p.lift[i]=p.stance[i]*j;
  };
  const decay=(limit:number)=>{const a=clamp(t/limit);return entry*CHIMP_TIME[move]*limit*(a-.5*a*a);};
  const cue=reduced?.70:1;
  if(move==='frame'){
    // The hand travels across the articulated column to a real opposite target on the body.
    const a=h(.08,.46,.72,.99),s=.044*cue;
    p.torso=.20*a;p.nod=.15*a;p.wrist=a;
    if(beast){hands(lead,-side*(.37+.09*cue)*a,.94*a,-.47*a,side*.27*a);oppose(a);pitch=-s*a;}
    else{
      hands(lead,-side*1.346*a,2.60*a,.47*a,side*.38*a);
      hands(other,side*1.357*a,2.55*a,.48*a,-side*.43*a);
      p.torso=.14*a;roll=side*s*a;
    }
  }else if(move==='return'||move==='pulse'||move==='slide'||move==='double'){
    const primary=move==='double'?h(.16,.42,.48,.62):h(.06,move==='return'?.60:move==='pulse'?.56:.54,.68,.99);
    const secondary=move==='double'?h(.49,.69,.74,.98):0;
    const kick=(i:number,bank:-1|1,a:number)=>{
      if(!a)return;
      if(beast){
        const high=move==='pulse'?1.40:move==='slide'?1.42:move==='double'&&i===other?2.09:1.51;
        hands(i,bank*(move==='slide'?.27:.124)*a,high*a,(move==='pulse'?2.13:move==='slide'?1.61:move==='double'?2.65:2.47)*a,bank*.20*a); 
      }else{
        const high=move==='pulse'?2.50:move==='slide'?2.51:move==='double'&&i===other?1.90:2.58;
        hands(i,-bank*(move==='slide'?-.19:.22)*a,high*a,(move==='pulse'?2.98:move==='slide'?2.73:move==='double'&&i===other?3.18:2.94)*a,bank*.20*a);
      }
    };
    kick(lead,side,primary);kick(other,side<0?1:-1,secondary);
    if(beast&&move!=='double')oppose(primary);
    const a=Math.max(primary,secondary);p.torso=.21*a;p.nod=.19*a;p.wrist=.21*a;
    roll=(primary-secondary)*side*(beast?.033:.023)*cue;pitch=.039*a*cue;
    x=side*(move==='slide'?.45:move==='return'?-.15:0)*ease(.10,.52);
    z=move==='slide'?.76*ease(.12,.49):move==='pulse'?.65*ease(.12,.52):move==='return'?.62*ease(.08,.57):.63*ease(.11,.68);
    if(move==='double')yaw=side*(beast?.63:.50)*ease(.475,.69);
    if(move==='slide'){step(beast?lead:lead+2,.06,.54,.17);}
    // Share load on the mounted support pads instead of dragging both soles with
    // the shoulder drive. Each support retakes its own position later in recovery.
    const anchor=(i:number,a:number,b:number,j:number)=>{
      const carried=1-ease(a,b);
      const sx=i%2?1:-1,standX=sx*(i<2?.75:beast?.60:.93),standZ=i<2?1.43:beast?-.60:.24;
      const aX=standX-x,aZ=standZ-z,co=Math.cos(yaw),sn=Math.sin(yaw);
      p.dx[i]+=(co*aX-sn*aZ-standX)*carried;
      p.dz[i]+=(sn*aX+co*aZ-standZ)*carried;
      step(i,a,b,j);
    };
    // Never schedule all supports in swing during a grounded recovery.
    anchor(2,.719,.822,.085);anchor(3,.832,.939,.091);
    if(beast&&move!=='double')anchor(other,.872,.997,.087);

  }else if(move==='tuck'){
    const a=h(0,.16,.62,1);p.nod=-.36*a;p.torso=-.31*a;
    hands(lead,-side*.15*a,.21*a,0,-side*.24*a);
    if(beast)oppose(a);
  }else if(move==='gather'||move==='pivot'||move==='slip'){
    const a=h(.05,.32,.70,.99);
    p.torso=(move==='gather'?.24:-.14)*a;
    p.nod=.15*a;
    if(move==='gather'){z=(beast?.86:.69)*ease(.08,.89);roll=side*.055*a*cue;}
    else if(move==='pivot'){yaw=side*(beast?.53:.43)*ease(.13,.88);x=side*.16*ease(.12,.89);z=-.15*ease(.14,.88);}
    else{x=-side*(beast?.63:.73)*ease(.08,.89);z=-.44*ease(.06,.94);roll=-side*.12*a*cue;}
    for(let i=beast?0:2;i<4;i++){
      step(i,i%2?.32:.05,i%2?.91:.64,beast?.13:.20);
      p.dz[i]=(i%2?.125:-.106)*a;
    }
  }else{
    const a=h(0,.26,.56,.97),b=move==='brake';
    p.torso=-.26*a;p.nod=.16*a;
    z=decay(b?.38:.72);pitch=.07*a*(entry<0?-1:1)*cue;
    if(beast){p.dz[0]=p.dz[1]=-.09*a;}
  }
  return {pose:p,x,z,yaw,pitch,roll};
}
export type ChimpStride={v:number,ds:number,phase:number};
export const newChimpStride=():ChimpStride=>({v:0,ds:0,phase:0});
export function stepChimpStride(s:ChimpStride,axis:number,dt:number,form:ChimpForm):ChimpStride{
  const h=clamp(dt,0,.08),a=clamp(axis,-1,1),want=a*(a<0?1.12:form==='vehicle'?1.62:1.73);
  const v=want+(s.v-want)*Math.exp(-(a===0?4.6:3.9)*h),ds=(s.v+v)*h*.5;
  return {v,ds,phase:(s.phase+Math.abs(ds)*(form==='vehicle'?1.14:.91))%1};
}
export function chimpWalk(s:ChimpStride,form:ChimpForm,side:-1|1){
  const p=chimpRest(form,side),a=Math.min(1,Math.abs(s.v)/1.3),beast=form==='vehicle';
  const order=[0,.50,.68,.18];
  for(let j=beast?0:2;j<4;j++){
    const q=(s.phase+(beast?order[j]:.5*(j-2)))%1,v=clamp((q-.04)/.44);
    p.stance[j]=Math.sin(Math.PI*v)**2;p.lift[j]=p.stance[j]*a*(beast?.146:.185);
    p.dz[j]=(.25*(2*chimpEase(v)-1)-.25*clamp((q-.48)/.52)*2)*Math.sign(s.v)*a;
  }
  return p;
}
export function chimpSupportPart(p:Part,form:ChimpForm,measure=false){
  const n=p.name,id=Number(n.slice(n.lastIndexOf('_')+1));
  if(n.startsWith('ChimpJackFootLeg_'))return !measure||id>=568?2+(id%2):-1;
  if(form==='robot')return -1;
  if(n.startsWith('ChimpKnuckleHammer_')){
    const digit=Math.floor((Math.floor(id/2)-75)/10),seg=(Math.floor(id/2)-75)%10;
    return !measure||(digit===1||digit===2)&&seg>=7?id%2:-1;
  }
  return !measure&&(n.startsWith('ChimpMegaArm_')||n.startsWith('ChimpKnucklePiston_'))?id%2:-1;
}
type Out={x:number,y:number,z:number,rx:number,ry:number,rz:number};
export function applyChimpPart(p:ChimpPose,b:Part,o:Out){
  const n=b.name,a=b.beastAnim,beast=p.form==='vehicle',side=a?.side??(o.x<0?-1:1);
  const arm=n.startsWith('ChimpMegaArm_')||n.startsWith('ChimpKnucklePiston_')||n.startsWith('ChimpKnuckleHammer_');
  if(arm){
    const i=side<0?0:1,t=n.startsWith('ChimpKnuckleHammer_')?1:n.startsWith('ChimpKnucklePiston_')?.49+.51*u(a?.segU??1,.4,.95):u(a?.segU??1,.01,.99);
    const bend=t*(1-t),xx=p.dx[i],yy=p.dy[i]+(beast?p.lift[i]+p.bias[i]:0),zz=p.dz[i];
    o.x+=xx*t+side*.14*bend*yy;o.y+=yy*t+p.torso*.12*(1-t);o.z+=zz*t+.28*yy*bend;
    o.rx+=-.32*zz*bend+p.wrist*.13*t;o.ry+=p.turn[i]*t;o.rz+=side*.11*yy*bend;
    return true;
  }
  if(n.startsWith('ChimpJackFootLeg_')){
    const j=side<0?2:3,v=u(a?.segU??0,.18,.93);
    o.y+=(p.lift[j]+p.bias[j])*v+p.torso*.14*(1-v);o.z+=p.dz[j]*v;o.x+=p.dx[j]*v;
    return true;
  }
  if(n.startsWith('ChimpRoaringFangHelm_')){
    o.y+=.30*p.torso;o.z+=.18*p.torso;o.rx+=p.nod*.32;
    return true;
  }
  if(n.startsWith('ChimpThunderChestDrum')||n.startsWith('ChimpSilverbackHump')||n.startsWith('ChimpPelvic')){
    o.y+=p.torso*(n.startsWith('ChimpPelvic')?.11:.22);
    o.z+=p.torso*.20;o.rx-=p.torso*.11;
    return true;
  }
  return false;
}
export function chimpCorrection(floor:number,pads:readonly number[],p:ChimpPose,dt:number){
  if(!Number.isFinite(floor))return {dy:0,next:p.bias,loaded:[false,false,false,false]};
  const dtc=clamp(dt,0,.048),dy=Math.max(-2.1*dtc,CHIMP_GROUND-floor);
  const next=p.bias.map((b,j)=>{
    const pad=pads[j];
    if(!Number.isFinite(pad)||p.stance[j]>.09||p.dy[j]>.10)return b*(1-chimpEase(dtc*22));
    return clamp(b+clamp(CHIMP_GROUND-(pad+dy),-.14,.13)*clamp(dtc*13,0,1),j<2?-.71:-.46,.27);
  });
  const loaded=pads.map((y,j)=>Number.isFinite(y)&&p.stance[j]<.075&&p.dy[j]<.10&&y+dy<=.079);
  return {dy,next,loaded};
}
export function chimpSupported(form:ChimpForm,side:-1|1,loaded:readonly boolean[]){
  return !!loaded[2]&&!!loaded[3]&&(form==='robot'||!!loaded[side<0?1:0]);
}
