import type {FullForgePartBlueprint} from './forgeAssembly514';
export type AnkyloForm='beast'|'robot';
export type AnkyloSide=-1|1;
export type AnkyloPoint=[number,number,number];
export type AnkyloMove='plant'|'ram'|'brace'|'chisel'|'cover'|'sidle'|'withdraw'|'raise'|'lower'|'double';
export const ANKYLO_MOVES:Record<AnkyloMove,{title:string;duration:number;beats:readonly number[]}> = {
 plant:{title:'跺脚蓄压',duration:.97,beats:[.72]},ram:{title:'回摆骨槌／承架重锤',duration:1.48,beats:[.68]},
 brace:{title:'短吻顶抵／楔盾推',duration:1.02,beats:[.56]},chisel:{title:'斜肩导压',duration:1.24,beats:[.61]},
 cover:{title:'贴甲护棱',duration:.86,beats:[]},sidle:{title:'侧步改承面',duration:1.08,beats:[]},withdraw:{title:'短距稳退',duration:.99,beats:[]},
 raise:{title:'举梁脱重',duration:.75,beats:[]},lower:{title:'落梁压足',duration:.82,beats:[]},double:{title:'连架双落',duration:1.96,beats:[.43,.76]},
};
export const ANKYLO_KEYS:Readonly<Record<string,AnkyloMove>>={KeyR:'plant',KeyT:'ram',KeyF:'brace',KeyX:'chisel',KeyU:'cover',KeyV:'sidle',KeyB:'withdraw',
 KeyJ:'raise',KeyG:'lower',KeyO:'double'};
export const isAnkyloKey=(engine:string,id:string,c:string)=>engine==='cybertron_forge_514'&&id==='j_ankylosaurus'&&Object.hasOwn(ANKYLO_KEYS,c);
const clip=(x:number,a:number,b:number)=>Math.max(a,Math.min(x,b));
const ease=(x:number)=>{const s=clip(x,0,1);return s*s*(3-2*s);};
const rise=(x:number,a:number,b:number)=>ease((x-a)/(b-a));
const env=(u:number,a:number,b:number,c:number,d:number)=>rise(u,a,b)*(1-rise(u,c,d));
export interface AnkyloDrive{x:number;z:number;yaw:number;speed:number;distance:number;}
export const restAnkylo=():AnkyloDrive=>({x:0,z:0,yaw:0,speed:0,distance:0});
export function driveAnkylo(s:AnkyloDrive,f:AnkyloForm,throttle:number,turn:number,dt:number){
 const h=clip(dt,0,.1),input=clip(throttle,-1,1),cap=f==='beast'?3.02:2.52;
 const speed=s.speed+(cap*input-s.speed)*-Math.expm1(-h*(input?4.9:7));
 const a=s.yaw-clip(turn,-1,1)*h*(f==='beast'?1.31:1.52)*(1-.42*Math.abs(speed)/cap);
 const yaw=Math.atan2(Math.sin(a),Math.cos(a));
 return {x:clip(s.x+Math.sin(yaw)*speed*h,-6.6,6.6),z:clip(s.z+Math.cos(yaw)*speed*h,-13,18),
  yaw,speed,distance:s.distance+speed*h};
}
export interface AnkyloPressure {value:number;cycle:number;}
export const emptyAnkyloPressure=():AnkyloPressure=>({value:0,cycle:0});
/** No point/target/sector is cached. The mechanical preload merely bleeds with real motion. */
export function bleedAnkylo(p:AnkyloPressure,dt:number,worldSpeed:number,torsion:number){
 return {value:Math.max(0,p.value-Math.max(0,dt)*(.034+.235*Math.abs(worldSpeed)+.088*Math.abs(torsion))),cycle:p.cycle};
}
export function gateAnkylo(m:AnkyloMove,transform:boolean,active:boolean,v:number,p:AnkyloPressure,meter:number){
 if(transform)return '形态与支承还在切换';
 if(!active&&['ram','brace','chisel','double'].includes(m))return '进入地面演练后再试实体交锋';
 if(m==='plant'&&Math.abs(v)>1.18)return '先卸掉地面来速再蓄压';
 if((m==='ram'||m==='double')&&Math.abs(v)>.97)return '先减速，把承压轴稳住';
 if((m==='ram'||m==='double')&&p.value<.54)return '先 R 落梁蓄压；走太快会泄压';
 if(m==='double'&&meter<100)return '连架双落需要满格';
 return null;
}
export interface AnkyloPose {kit:'j_ankylosaurus';form:AnkyloForm;side:AnkyloSide;low:boolean;pulse:number;
 sample:boolean;guard:boolean;load:number;brace:number;arm:number;armPitch:number;club:number;clubPitch:number;tuck:number;lean:number;head:number;
 feetX:[number,number,number,number];feetY:[number,number,number,number];feetZ:[number,number,number,number];}
function applyStride(q:AnkyloPose,u:number,size:number,dx:number,dz:number,amp:number){
 for(let k=0;k<4;k++){
  if(q.form==='robot'&&k<2)continue;
  // Diagonal pairs alternate in Beast; left/right alternate only on the robot's boot pair.
  const phase=(k===0||k===3)?0:.5,f=((u+phase)%1+1)%1;
  const h=f<.65?.325-f:-.325+.65*ease((f-.65)/.35),offset=(h-(.325-phase))*size*amp;
  q.feetZ[k]=offset*dz;q.feetX[k]=offset*dx;
  if(f>.65)q.feetY[k]=Math.sin((f-.65)*Math.PI/.35)**2*.178*amp;
 }
}
export function idleAnkylo(form:AnkyloForm,side:AnkyloSide,low:boolean,d:AnkyloDrive,pressure=0):AnkyloPose{
 const amp=clip(Math.abs(d.speed)/1.28,0,1),stride=form==='beast'?.81:.70,u=d.distance/stride;
 const a:AnkyloPose={kit:'j_ankylosaurus',form,side,low,pulse:u,sample:false,guard:false,
  load:pressure,brace:0,arm:0,armPitch:0,club:.13*amp*Math.sin(u*Math.PI*2),clubPitch:0,
  tuck:low?.07:-.06,lean:.072*amp*Math.cos(u*Math.PI*2),head:0,feetX:[0,0,0,0],feetY:[0,0,0,0],feetZ:[0,0,0,0]};
 if(amp>0)applyStride(a,u,stride,0,1,amp);
 return a;
}
function path(m:AnkyloMove,b:boolean,s:AnkyloSide,t:number){
 switch(m){
  case 'ram':return [s*.61*rise(t,.21,.68),(b?4.12:3.11)*rise(t,.21,.68)] as const;
  case 'brace':return [s*.08*rise(t,.17,.56),(b?3.54:3.11)*rise(t,.12,.56)] as const;
  case 'chisel':return [s*.94*rise(t,.17,.61),(b?3.76:3.54)*rise(t,.13,.61)] as const;
  case 'sidle':return [s*1.17*rise(t,.12,.81),.22*rise(t,.12,.81)] as const;
  case 'withdraw':return [s*.41*rise(t,.15,.85),-1.25*rise(t,.14,.85)] as const;
  case 'double':return [s*(.38*rise(t,.09,.43)-.77*rise(t,.52,.76)),(b?4.08:3.12)*rise(t,.12,.43)+.54*rise(t,.52,.76)] as const;
  default:return [0,0] as const;
 }
}
export function poseAnkylo(m:AnkyloMove,f:AnkyloForm,s:AnkyloSide,low:boolean,u:number,charge:number,reduced=false){
 const a=idleAnkylo(f,s,low,restAnkylo(),charge),b=f==='beast',p=env(u,.02,.28,.68,1),k=env(u,.31,.66,.72,.98),z=env(u,.23,.53,.64,.93),l=reduced?.78:1;
 const [x,zz]=path(m,b,s,u);
 switch(m){
  case 'plant':
   a.tuck+=p*.17;a.lean=.051*s*p;a.load=Math.max(a.load,p*.78);a.head=.16*p;break;
  case 'ram':
   a.tuck+=.07*p;a.lean=-.16*s*k;a.head=.12*p;a.brace=.11*k;
   a.club=s*(b?(low?-2.74:-2.43):(low?.68:.57))*k;
   a.clubPitch=(b?-.26:low?.12:-.29)*k;
   a.arm=(low?.45:.65)*k;a.armPitch=-.27*k;break;
  case 'brace':
   a.head=-.36*z;a.brace=(b?.62:.94)*z;a.tuck+=.07*p;a.lean=.037*s*p;
   a.armPitch=-.41*z;a.arm=.72*z;a.club=-s*.18*p;break;
  case 'chisel':
   a.brace=(b?1.08:1.36)*z;a.arm=1.13*z;a.armPitch=-.49*z;a.tuck+=.07*p;a.lean=-.12*s*z;a.club=s*.39*z;break;
  case 'cover':
   a.tuck+=.24*p*l;a.lean=.10*s*p;a.brace=.28*p;a.head=.325*p*l;a.guard=u>.24&&u<.80;break;
  case 'sidle':
   a.tuck+=.10*p*l;a.lean=-.17*s*p;a.brace=.09*p;a.club=s*.48*p;break;
  case 'withdraw':a.tuck+=.12*p*l;a.lean=.10*s*p;a.club=s*.51*p;break;
  case 'raise':a.tuck-=.22*p*l;a.brace=.13*p;a.head=-.27*p;break;
  case 'lower':a.tuck+=.30*p*l;a.head=.32*p;break;
  case 'double':{
   const c1=env(u,.17,.43,.46,.54),c2=env(u,.55,.75,.80,.98);
   if(u>.53)a.side=(s===1?-1:1);
   a.tuck+=.08*p;a.brace=.38*c1+.26*c2;a.lean=.16*s*(c2-c1);
   a.club=s*((b?-2.75:.68)*c1-(b?-2.60:.58)*c2);a.clubPitch=(b?-.26:low?.12:-.21)*(c1+c2);
   a.arm=.43*c1+.53*c2;a.armPitch=-.29*(c1+c2);break;
  }
 }
 const p0=m==='double'&&u>=.52?.52:0,p1=m==='double'&&u<.52?.43:1;
 const from=path(m,b,s,p0),to=path(m,b,s,p1);
 const dx=x-from[0],dz=zz-from[1],d=Math.hypot(dx,dz),len=Math.hypot(to[0]-from[0],to[1]-from[1]);
 if(d>1e-8&&len>1e-5){
  const stride=len/Math.max(1,Math.round(len/(b?.78:.68)));
  applyStride(a,Math.min(d,len)/stride,stride,dx/d,dz/d,1);
 }
 return {pose:a,x,z:zz};
}
export function tickAnkylo(m:AnkyloMove,t:number,dt:number,k:number){
 const c=ANKYLO_MOVES[m],a=Math.min(c.duration,t+Math.max(0,dt)),b=c.beats[k];
 return b!==undefined&&a>=b*c.duration-1e-8?{t:b*c.duration,u:b,beat:true,done:false}:{t:a,u:a/c.duration,beat:false,done:a>=c.duration};
}
const num=(n:string)=>+n.slice(n.lastIndexOf('_')+1);
const maxilla=(n:string)=>n.startsWith('AnkyloArmoredSnoutCollar_');
const club=(n:string)=>n.startsWith('AnkyloMeteorMace_')||n.startsWith('AnkyloFlexChain_');
const aft=(n:string)=>/^AnkyloSquatPillar_|ShinGreaveGuard_Ankylo_/.test(n);
const front=(n:string)=>n.startsWith('AnkyloDwarvenArm_');
const shell=(n:string)=>n.startsWith('AnkyloXuanwuShell_');
export function ankyloFoot(n:string,form:AnkyloForm){
 if(aft(n)&&num(n)>=560)return 2+num(n)%2;
 if(form==='beast'&&front(n)&&num(n)>=460)return num(n)%2;
 return -1;
}
export function ankyloHull(n:string){
 return club(n)?0:maxilla(n)||n.includes('Helm')||n.includes('Optic')?1:shell(n)?(num(n)%2?3:2):
  front(n)?(num(n)%2?5:4):aft(n)?(num(n)%2?7:6):8;
}
export function ankyloTouch(n:string,form:AnkyloForm){
 if(n.startsWith('AnkyloMeteorMace_'))return 'knob';
 if(form==='beast'&&maxilla(n)&&num(n)>312)return 'nose';
 if(form==='robot'&&(front(n)&&num(n)>430&&num(n)%2===0||shell(n)&&num(n)%2===0&&Math.floor(num(n)/2)%14>=10))return 'nose';
 if(shell(n)&&Math.floor(num(n)/2)%14>=8)return num(n)%2?'shoulderR':'shoulderL';
 return null;
}
export function ankyloProtects(n:string,f:AnkyloForm){
 return shell(n)&&(f==='beast'||num(n)%2===0)&&Math.floor(num(n)/2)%14%2===0;
}
export interface AnkyloGeometry{floor:number;pads:number[];shell:{min:AnkyloPoint;max:AnkyloPoint}[];
 knob:AnkyloPoint[];nose:AnkyloPoint[];shoulderL:AnkyloPoint[];shoulderR:AnkyloPoint[];plate:AnkyloPoint[];}
export const makeAnkyloProbe=():AnkyloGeometry=>({floor:Infinity,pads:[Infinity,Infinity,Infinity,Infinity],
 shell:Array.from({length:9},()=>({min:[Infinity,Infinity,Infinity],max:[-Infinity,-Infinity,-Infinity]})),
 knob:[],nose:[],shoulderL:[],shoulderR:[],plate:[]});
type T={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export function articulateAnkylo(a:AnkyloPose,p:FullForgePartBlueprint,x:number,y:number,z:number,o:T){
 const n=p.name,i=num(n),right=i%2===1,b=a.form==='beast',s=right?1:-1;
 let xx=x,yy=y,zz=z,rx=0,ry=0,rz=0;
 const yaw=(o:number,v:number,a:number)=>{
  const dx=xx-o,dz=zz-v,c=Math.cos(a),sn=Math.sin(a);xx=o+c*dx+sn*dz;zz=v-sn*dx+c*dz;ry+=a;
 };
 const pitch=(v:number,w:number,a:number)=>{
  const dy=yy-v,dz=zz-w,c=Math.cos(a),sn=Math.sin(a);yy=v+dy*c-dz*sn;zz=w+dy*sn+dz*c;rx+=a;
 };
 if(aft(n)||b&&front(n)){
  const fore=front(n),f=(fore?0:2)+i%2,k=fore?clip((i-235)/180,0,1):clip((i-34)/473,0,1);
  xx+=a.feetX[f]*k;zz+=a.feetZ[f]*k;yy+=a.feetY[f]*k-a.tuck*(1-k);
  rz+=a.feetX[f]*.14*(1-k);
 }else{
  yy-=a.tuck;xx+=a.lean*clip((y-(b?1.06:1.53))*.87,0,.72);rz+=a.lean;
 }
 if(n.startsWith('AnkyloBlastChestSlab_')&&i%16===0){
  // The drawn spine pistons lift through the same torso in both forms.
  yy-=a.load*.074;zz+=(b?.028:.062)*a.load;
 }
 if(maxilla(n)||n.startsWith('AnkyloBlastBarrelHelm_')||n.startsWith('AnkyloBarrelSlitOptic_')){
  if(b)pitch(1.31-a.tuck,1.17,a.head);
  if(b&&maxilla(n))zz+=a.brace*.49*rise(z,.88,1.88);
 }
 if(club(n)){
  if(b){
   // One distal shaft yaw; only the real proximal docking couplers accumulate flex.
   const k=n.startsWith('AnkyloMeteorMace_')?1:rise(i/219,0,.38);
   yaw(0,-1.00,a.club*k);pitch(1.21-a.tuck,-1.0,a.clubPitch*k);
  }else{
   yaw(.70,.60,a.club);pitch(2.17-a.tuck,.68,a.clubPitch);
   zz+=a.arm*.62;yy+=a.arm*.08;
  }
 }
 if(!b&&front(n)){
  const k=rise(i/2,142,231);
  if(right){yaw(.70,.60,a.club*k);pitch(2.17-a.tuck,.68,a.clubPitch*k);zz+=a.arm*.62*k;yy+=a.arm*.08*k;}
  else{zz+=a.brace*k*1.08;yy+=a.armPitch*k*.22;rx+=a.armPitch*.45*k;}
 }
 if(shell(n)){
  const k=Math.floor(i/2)%14/13;
  if(b){
   yy-=a.brace*.078*k;
   zz+=a.brace*.96*k*rise(z,-.42,1.23);
   xx+=a.brace*.18*a.side*k*rise(z,-.63,1.20);
   rz+=s*.18*a.brace*k;
  }else if(!right){
   yy+=a.armPitch*.19*k;zz+=a.brace*1.13*k;rx+=a.armPitch*.45*k;
  }
 }
 o.x=xx;o.y=yy;o.z=zz;o.rx=rx;o.ry=ry;o.rz=rz;return true;
}
