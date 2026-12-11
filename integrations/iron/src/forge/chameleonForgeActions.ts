import type {FullForgePartBlueprint} from './forgeAssembly514';
export type ChameleonForm='vehicle'|'robot';
export type ChameleonPoint=[number,number,number];
export type ChameleonMove='place'|'lower'|'snub'|'pin'|'slip'|'watch'|'tongue'|'pivot'|'prism'|'split';
export const CHAMELEON_LABEL:Record<ChameleonMove,string>={place:'对指落扣',lower:'伏枝压身',snub:'杆侧拨拍',pin:'窄口针弹',slip:'贴地侧让',
  watch:'双目窥势',tongue:'弹舌截瞬',pivot:'卷尾换角',prism:'斜镜借线',split:'双镜折角'};
export const CHAMELEON_DURATION:Record<ChameleonMove,number>={place:1.36,lower:1.24,snub:1.56,pin:1.40,slip:1.13,watch:.83,
  tongue:1.74,pivot:1.56,prism:1.50,split:2.18};
export const CHAMELEON_BEAT:Partial<Record<ChameleonMove,number>>={watch:.31,tongue:.48,snub:.64,pin:.53};
export const CHAMELEON_DEMO:ChameleonMove[]=['place','lower','slip'];
export type ChameleonPose={kit:'b_chameleon';form:ChameleonForm;move:ChameleonMove;side:-1|1;
  eyeL:number;eyeR:number;reach:number;wind:number;twist:number;prism:number;tail:number;hush:number;
  lifts:number[];swing:number[];swingEnd:number[];dx:number[];dz:number[];bias:number[];sample?:boolean;pitchAim?:number;yawAim?:number};
type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
const clamp=(x:number,l=0,h=1)=>Math.max(l,Math.min(h,x));
const sm=(v:number)=>{const x=clamp(v);return x*x*(3-2*x);};
const rise=(u:number,a:number,b:number)=>sm((u-a)/(b-a));
const env=(u:number,a:number,b:number,c:number,d:number)=>rise(u,a,b)*(1-rise(u,c,d));
export function gateChameleon(move:ChameleonMove,form:ChameleonForm,transforming:boolean){
  if(transforming)return '先合拢变色龙的双态机构';
  if((move==='watch'||move==='tongue'||move==='pivot')&&form!=='vehicle')return '切回变色龙态才有独立双眼和颌舌';
  if((move==='snub'||move==='pin'||move==='prism'||move==='split')&&form!=='robot')return '右臂杆和左臂螺旋镜只在人形打开';
  return null;
}
/** After the real detection beat, accepted Tactical/retreat commands replace the still-visible scouting stance. */
export function canBranchChameleon(old:ChameleonMove,shown:boolean,move:ChameleonMove){
  return old==='watch'&&shown&&(move==='tongue'||move==='slip');
}
export function advanceChameleon(old:number,dt:number,move:ChameleonMove,shown:boolean){
  const duration=CHAMELEON_DURATION[move],beat=CHAMELEON_BEAT[move],next=old+Math.max(0,dt);
  if(beat!==undefined&&!shown&&next>=beat*duration)return {clock:beat*duration,u:beat,beat:true,done:false};
  return {clock:next,u:clamp(next/duration),beat:false,done:next>=duration};
}
const blank=(move:ChameleonMove,form:ChameleonForm,side:-1|1):ChameleonPose=>({kit:'b_chameleon',move,form,side,
  eyeL:0,eyeR:0,reach:0,wind:0,twist:0,prism:0,tail:0,hush:0,lifts:[0,0,0,0],swing:[0,0,0,0],swingEnd:[0,0,0,0],dx:[0,0,0,0],dz:[0,0,0,0],bias:[]});
export function sampleChameleon(move:ChameleonMove,phase:number,form:ChameleonForm,side:-1|1=-1,reduced=false){
  const u=clamp(phase),p=blank(move,form,side),r=form==='robot',motion=reduced?.61:1;
  let forward=0,lateral=0,yaw=0,pitch=0,roll=0;
  const step=(i:number,a:number,b:number,h:number)=>{
    const f=clamp((u-a)/(b-a));
    if(f>0&&f<1){p.lifts[i]=Math.sin(Math.PI*f)**2*h;p.swing[i]=f;p.swingEnd[i]=b;}
  };
  const near=side<0?2:3,far=5-near;
  switch(move){
    case 'place':{
      const body=env(u,.02,.29,.55,1);p.hush=-.31*body;p.tail=.47*body;p.twist=-.23*body;
      if(!r){step(near-2,.12,.41,.24);step(far-2,.31,.64,.19);}
      step(near,.53,.83,.16);forward=.31*rise(u,.20,.71);
      pitch=-.073*body*motion;break;
    }
    case 'lower':{
      const crouch=env(u,.05,.34,.72,.98);p.hush=.87*crouch;p.tail=-.55*crouch;
      p.prism=-.19*crouch;p.twist=.22*crouch;pitch=.062*crouch*motion;break;
    }
    case 'slip':{
      const evade=env(u,.09,.30,.68,.98);
      p.hush=.81*evade;p.tail=.87*evade;p.prism=-.75*evade;p.eyeL=.19*evade;p.eyeR=-.21*evade;
      if(!r){
        step(near-2,.013,.14,.23);step(far,.017,.15,.21);
        step(far-2,.155,.285,.18);step(near,.15,.29,.20);
        step(near-2,.295,.50,.13);step(far,.30,.53,.12);
      }else{
        step(near,.035,.18,.21);step(far,.19,.37,.20);step(near,.38,.60,.13);
      }
      lateral=side*(r?1.8:2.34)*rise(u,.026,r?.42:.33);forward=(r?-.36:.39)*rise(u,.11,.51);
      roll=-side*.078*evade*motion;break;
    }
    case 'watch':{
      // The eyes sweep in opposite directions, while the firing mount is still visibly retracted.
      const p1=env(u,0,.22,.59,1),p2=env(u,0,.31,.61,1);
      p.eyeL=-.92*p1;p.eyeR=.89*p2;p.hush=.17*p2;p.tail=-.13*p2;
      break;
    }
    case 'tongue':{
      const load=env(u,.04,.24,.40,.49),snap=env(u,.42,.48,.51,.88),retrieve=env(u,.60,.76,.85,.98);
      p.wind=.38*load-.46*retrieve;p.reach=snap;p.hush=.39*load+.21*retrieve;
      p.eyeL=.34*(load+snap);p.eyeR=-.34*(load+snap);p.tail=.27*load+.45*retrieve;
      pitch=-.035*load*motion+.060*snap*motion;break;
    }
    case 'snub':{
      const bracket=env(u,.11,.38,.51,.68),stamp=env(u,.52,.64,.73,.97);
      p.twist=1.09*stamp-.39*bracket;p.wind=.53*stamp;p.prism=-.66*bracket;p.hush=.32*stamp;
      step(far,.11,.39,.18);step(near,.41,.59,.20);step(far,.69,.96,.15);
      lateral=side*.55*rise(u,.13,.58);forward=.78*rise(u,.11,.58);roll=-side*.044*stamp*motion;break;
    }
    case 'pin':{
      const set=env(u,.03,.36,.54,.93),fire=env(u,.54,.66,.70,.91);
      p.reach=.48*set;p.wind=-.51*fire;p.twist=-.17*set;p.prism=.22*set;p.hush=.45*set;
      p.eyeL=.20*set;p.eyeR=-.17*set;pitch=-.086*fire*motion;break;
    }
    case 'pivot':{
      const turn=env(u,.10,.30,.64,.98);p.tail=-1.21*turn;p.eyeL=-.56*turn;p.eyeR=.12*turn;
      step(near-2,.14,.43,.15);step(far-2,.36,.66,.16);step(near,.65,.93,.11);
      yaw=side*.73*rise(u,.13,.78);forward=-.27*rise(u,.33,.74);p.hush=.31*turn;break;
    }
    case 'prism':{
      const p1=env(u,.09,.39,.65,.97);p.prism=1.06*p1;p.twist=-.55*p1;p.hush=.30*p1;
      roll=-.045*side*p1*motion;break;
    }
    case 'split':{
      const inW=env(u,.05,.32,.46,.69),outW=env(u,.46,.67,.81,.99);
      p.prism=-.51*inW+1.34*outW;p.twist=.43*inW-.69*outW;p.hush=.45*outW;
      step(far,.07,.21,.16);step(far,.405,.553,.13);step(near,.83,.985,.17);yaw=side*.28*rise(u,.22,.60);
      lateral=side*.62*rise(u,.30,.65);forward=.27*rise(u,.22,.65);roll=side*.04*outW*motion;break;
    }
  }
  return {articulation:p,forward,lateral,yaw,pitch,roll};
}
const num=(s:string)=>Number(s.slice(s.lastIndexOf('_')+1));
function hinge(o:Delta,p:ChameleonPoint,rx:number,ry:number,rz:number){
  let x=o.x-p[0],y=o.y-p[1],z=o.z-p[2],c=Math.cos(rx),s=Math.sin(rx);
  [y,z]=[c*y-s*z,s*y+c*z];c=Math.cos(ry);s=Math.sin(ry);
  [x,z]=[c*x+s*z,-s*x+c*z];c=Math.cos(rz);s=Math.sin(rz);[x,y]=[c*x-s*y,s*x+c*y];
  o.x=x+p[0];o.y=y+p[1];o.z=z+p[2];o.rx+=rx;o.ry+=ry;o.rz+=rz;
}
export function applyChameleonPart(q:ChameleonPose,b:FullForgePartBlueprint,_x:number,_y:number,_z:number,o:Delta){
  const n=b.name,r=q.form==='robot',i=num(n);
  if(n.startsWith('ChameleonTurretEye_')){
    const side=i%2===0?-1:1,angle=side<0?q.eyeL:q.eyeR;
    hinge(o,r?[side*.24,5.44,.30]:[side*.34,1.66,1.56],r?.12*q.hush:.081*q.hush,angle,0);return true;
  }
  if(n.startsWith('ChameleonClampLeg_')){
    const leg=Number(n.split('_')[1]),slot=r?2+leg%2:leg,u=clamp((b.beastAnim?.segU??0)/.85),w=u*u;
    o.x+=w*q.dx[slot];o.z+=w*q.dz[slot];o.y+=w*(q.lifts[slot]+(q.bias[slot]??0));
    // During a slow body crouch load the knee without lifting the final clamp.
    o.z+=.21*q.hush*Math.sin(u*Math.PI)*(r?.60:1);
    o.y-=q.hush*.14*Math.sin(u*Math.PI);
    return true;
  }
  if(!r&&n.startsWith('ChameleonTongueWhip_')){
    const u=i/199;
    // At rest compress the terminal inside the existing mouth socket. Re-extend along one visible connected axis.
    const base=1.825,stored=.045-.08*q.wind,deploy=clamp(q.reach);
    o.z=base-clamp(q.hush,-1,1)*.055+u*(stored+deploy*2.67);
    o.y=1.51-.145*q.hush+Math.sin(u*Math.PI*2)*(.025+.018*deploy)+.10*u*deploy;
    o.rx+=.08*q.wind+.06*deploy;
    // Lower rings can stay coherent around the elastic centerline while the aiming body remains planted.
    o.x+=q.side*.028*deploy*u*u;
    return true;
  }
  if(n.startsWith('ChameleonSpiralTail_')){
    if(r){
      hinge(o,[-1.22,3.65,.39],-.27*q.prism,-.92*q.prism,.22*q.side*q.prism);
      const extension=q.move==='prism'?Math.max(0,q.prism):0;
      o.z+=Math.max(0,q.prism)*.49+.68*extension;o.x+=q.side*(.36*extension-.21*q.prism);
    }else{
      const u=i/359,w=sm(Math.abs(u-123/359)/.43)*.86;
      hinge(o,[0,1.16,-1.29],q.tail*.43*w,q.side*q.tail*.51*w,.04*q.tail*w);
      o.y-=.14*q.hush; o.z-=.17*q.tail*w;
    }
    return true;
  }
  if(r&&(n.startsWith('ChameleonStealthArm_')||n.startsWith('ChameleonTongueWhip_'))){
    const whip=n.startsWith('ChameleonTongueWhip_'),side=i%2===0?-1:1,right=whip||side>0;
    if(right){
      const w=whip?1:rise(i,224,391),sideward=q.twist;
      hinge(o,[.96,4.46,.11],(-.46*q.reach+.39*q.wind-(q.pitchAim??0))*w,(-.74*sideward+(q.yawAim??0))*w,-.29*sideward*w);
      const shoulder=q.move==='snub'?Math.max(0,sideward):0;
      o.z+=(.62*q.reach+.62*Math.max(0,sideward)+1.105*shoulder)*w;
      o.x-=(.36*sideward+.60*shoulder)*w;o.y+=.65*shoulder*w;
    }else{
      const w=rise(i,232,391);
      hinge(o,[-1.22,3.65,.39],-.27*q.prism*w,-.92*q.prism*w,.22*q.side*q.prism*w);
      const extension=q.move==='prism'?Math.max(0,q.prism):0;
      o.z+=(Math.max(0,q.prism)*.49+.68*extension)*w;
      o.x+=q.side*(.36*extension-.21*q.prism)*w;
    }
    return true;
  }
  if(!r&&(n.startsWith('ChameleonArchTorso_')||n.startsWith('ChameleonCamoWaist_')||
      n.startsWith('ChameleonTurretHelm_')||n.startsWith('ChameleonCasqueCrown_'))){
    o.y-=q.hush*.14;return true;
  }
  if(r&&(n.startsWith('ChameleonArchTorso_')||n.startsWith('ChameleonCamoWaist_')))o.y-=q.hush*.15;
  return false;
}

export function chameleonLocal(yaw:number,x:number,z:number){
  return {x:Math.cos(yaw)*x+Math.sin(yaw)*z,z:-Math.sin(yaw)*x+Math.cos(yaw)*z};
}
export type ChameleonWalk={forward:number;side:number;phase:number;dX:number;dZ:number;sidle:number};
export const restChameleon=():ChameleonWalk=>({forward:0,side:0,phase:0,dX:0,dZ:0,sidle:0});
export function sidleChameleon(w:ChameleonWalk,on:boolean,side:-1|1){
  return on&&Math.abs(w.forward)>.55&&w.sidle===0?{...w,sidle:side*1.08}:w;
}
export function stepChameleonWalk(old:ChameleonWalk,on:boolean,input:number,dt:number){
  const h=clamp(dt,0,.42),balance=sm(Math.abs(old.sidle)/.25),v=on?input:0,
    desiredZ=v*(input>=0?3.05:1.95)*(1-balance),desiredX=Math.sign(old.sidle)*Math.abs(v)*1.87*balance,
    decay=Math.exp(-h*5);
  const forward=desiredZ+(old.forward-desiredZ)*decay,side=desiredX+(old.side-desiredX)*decay;
  const dX=.5*(side+old.side)*h,dZ=.5*(forward+old.forward)*h;
  return {forward,side,dX,dZ,phase:(old.phase+Math.hypot(dX,dZ)*5.4)%(2*Math.PI),
    sidle:on?Math.sign(old.sidle)*Math.max(0,Math.abs(old.sidle)-h):0};
}
export function sampleChameleonWalk(w:ChameleonWalk,form:ChameleonForm,side:-1|1){
  const p=blank('lower',form,side),m=clamp(Math.hypot(w.forward,w.side)/2.8),h=sm(Math.abs(w.sidle)/.25);
  p.tail=.63*h;p.hush=.43*h;p.prism=-.53*h;p.eyeL=-.41*h;p.eyeR=.43*h;
  for(let i=0;i<4;i++){
    const t=((w.phase+Math.PI*(i===1||i===2?1:0)+(i>=2?.22:0))%(Math.PI*2))/(Math.PI*2);
    if(t>.14&&t<.57&&m>.029){const u=(t-.14)/.43;p.swing[i]=u;p.lifts[i]=(.24-.08*h)*m*Math.sin(u*Math.PI)**2;}
  }
  return p;
}
type Toe={x:number;z:number;sx:number;sz:number;tx:number;tz:number;air:boolean};
export type ChameleonFeet={form:ChameleonForm;x:number;z:number;yaw:number;slots:Toe[]};
export function chameleonFeet(p:ChameleonPose,old:ChameleonFeet|null,x:number,z:number,yaw:number,dt:number,
  land?:(phase:number)=>{x:number;z:number;yaw:number}){
  const slots=old?.form===p.form?old.slots.map(t=>({...t})):[],robot=p.form==='robot',anchored:boolean[]=[];
  for(let i=robot?2:0;i<4;i++){
    // Authored clamp centers measured from neutral transformed terminal rings 126..144.
    const homeX=robot?(i%2===0?-.5358:.55054):(i%2===0?-.60507:.61243),
      homeZ=robot?(i%2===0?.13837:.25837):i<2?1.09396:-.79068;
    const base=chameleonLocal(yaw,homeX,homeZ),wx=x+base.x,wz=z+base.z;
    const t=slots[i]??{x:wx,z:wz,sx:wx,sz:wz,tx:wx,tz:wz,air:false},phase=p.swing[i],active=phase>0&&phase<1;
    if(active){
      if(!t.air){
        const here=p.swingEnd[i]>0?land?.(p.swingEnd[i]):undefined,
          toe=here?chameleonLocal(here.yaw,homeX,homeZ):null,
          lead=.15/Math.max(.008,dt);
        t.sx=t.x;t.sz=t.z;t.tx=here&&toe?here.x+toe.x:wx+clamp((x-(old?.x??x))*lead,-.37,.37);
        t.tz=here&&toe?here.z+toe.z:wz+clamp((z-(old?.z??z))*lead,-.43,.43);
      }
      const s=sm(phase);t.x=t.sx+(t.tx-t.sx)*s;t.z=t.sz+(t.tz-t.sz)*s;
    }else if(t.air){t.x=t.tx;t.z=t.tz;}
    t.air=active;
    const ax=t.x-wx,az=t.z-wz,dist=Math.hypot(ax,az),max=robot?.69:.74;
    const factor=dist>max?max/dist:1;
    const local=chameleonLocal(-yaw,ax*factor,az*factor);
    p.dx[i]=local.x;p.dz[i]=local.z;anchored[i]=!active&&factor===1;
    if(!anchored[i]&&!active)p.lifts[i]=Math.max(.08,p.lifts[i]); // an overextended support never grants gameplay
    slots[i]=t;
  }
  return {state:{form:p.form,x,z,yaw,slots} satisfies ChameleonFeet,anchored};
}
export function solveChameleonFeet(q:ChameleonPose,raw:{floor:number;feet:number[]},bias:number[],height:number,anchored:boolean[]){
  const first=q.form==='robot'?2:0,feet=raw.feet.slice(first);
  if(feet.some(y=>!Number.isFinite(y))||!Number.isFinite(raw.floor))return null;
  // Bound slow positive feedback between the sole trim and the shared hip plane. In the
  // Beast the measured chassis range is small: do not lift the whole narrow body simply
  // because a preloaded foot is still catching up. Actual contact gate remains untouched.
  const maxHip=q.form==='vehicle'?.285:.29;
  const dy=Math.min(clamp(.021-raw.floor,-Math.min(.055,Math.max(0,height)),.18), maxHip-height),next=bias.slice();
  for(let i=first;i<4;i++)next[i]=clamp((bias[i]??0)+clamp((.021+q.lifts[i]-dy-raw.feet[i])*.62,-.063,.063),-.51,.51);
  return {dy,bias:next,contacts:feet.filter((f,i)=>f+dy>=.001&&f+dy<=.079&&anchored[first+i]).length};
}

export const CHAMELEON_SIGHT_FROM:ChameleonPoint=[0,0,.12],CHAMELEON_SIGHT_TO:ChameleonPoint=[0,0,.61];
export function chameleonAnchors(anchors:readonly {name:string;point:ChameleonPoint}[]){
  const byName=new Map(anchors.map(a=>[a.name,a.point]));
  const get=(names:string[])=>{const rows=names.map(k=>byName.get(k));return rows.every(Boolean)?rows as ChameleonPoint[]:[];};
  const eye=(i:number)=>get(['eye'+i+'-near','eye'+i+'-axis']);
  const row=(idx:number[])=>get(idx.map(i=>'ChameleonTongueWhip_'+i));
  const rings=[168,180,192].map(start=>row(Array.from({length:6},(_,i)=>start+i)));
  const muzzle=rings.every(v=>v.length===6)?rings.map(r=>r[0].map((_,i)=>r.reduce((n,v)=>n+v[i],0)/r.length) as ChameleonPoint):[];
  return {eyes:[eye(152),eye(153)],tip:row([181,191,199]),barrel:row([134,151,168]),muzzle,
    // Independent mounted spokes supporting constrained real routing, not a filled invisible disk.
    mirror:[get([0,21,42,63,84].map(i=>'ChameleonSpiralTail_'+i)),
      get([100,120,140,160,180].map(i=>'ChameleonSpiralTail_'+i))]};
}

export type ChameleonNeedle={origin:ChameleonPoint;direction:ChameleonPoint;dist:number;only?:number};
export function launchChameleonNeedle(p:readonly ChameleonPoint[],target?:ChameleonPoint,id?:number){
  if(p.length!==3||!p.flat().every(Number.isFinite))return null;
  const tip=p[2],base=p[0],near=tip.map((q,i)=>q-base[i]),norm=Math.hypot(...near);
  if(norm<.12)return null;
  const direction=near.map(x=>x/norm) as ChameleonPoint;
  const origin=tip.map((q,i)=>q+.12*direction[i]) as ChameleonPoint;
  if(target){
    const v=target.map((q,i)=>q-origin[i]),d=Math.hypot(...v),cos=direction.reduce((u,q,i)=>u+q*v[i],0)/d;
    if(!Number.isFinite(cos)||cos<.961||d<.20)return null;
  }
  return {origin,direction,dist:0,only:id};
}
export function advanceChameleonNeedle(n:ChameleonNeedle,dt:number){
  const end=Math.min(7.4,n.dist+23.4*clamp(dt,0,.42));
  const at=(t:number)=>n.origin.map((x,i)=>x+n.direction[i]*t) as ChameleonPoint;
  return {from:at(n.dist),to:at(end),instance:{...n,dist:end},done:end>=7.4};
}

/** Preserve the visible scouting pose across the branch, then converge into the player's chosen action. */
export function branchChameleonPose(p:ChameleonPose,held:ChameleonPose|undefined,u:number){
  if(!held)return p;const v=sm(u/.25);
  return {...p,eyeL:held.eyeL+(p.eyeL-held.eyeL)*v,eyeR:held.eyeR+(p.eyeR-held.eyeR)*v,
    hush:held.hush+(p.hush-held.hush)*v,tail:held.tail+(p.tail-held.tail)*v};
}

export function chameleonPinAim(actor:{x:number;y:number;z:number;yaw:number},target?:ChameleonPoint,az=0,pitch=0){
  if(target){
    const offset=chameleonLocal(-actor.yaw,target[0]-actor.x,target[2]-actor.z);
    az=Math.atan2(offset.x-1.24,offset.z-.6);pitch=Math.atan2(target[1]-actor.y-3.42,Math.hypot(offset.x-1.24,offset.z-.6));
  }
  return {az:clamp(az,-1.04,1.04),pitch:clamp(pitch,-.38,.48)};
}
export function shapeChameleonPin(p:ChameleonPose,u:number,aim:{az:number;pitch:number}){
  const t=sm(u/.31),release=clamp((.88-u)/.28);
  p.yawAim=aim.az*t*release;p.pitchAim=aim.pitch*t*release;return p;
}

/** Aim adjustment belongs to the real shoulder before launch, never to the shot in flight. */
export function steerChameleonNeedleAim(aim:{az:number;pitch:number},muzzle:readonly ChameleonPoint[],target:ChameleonPoint,dt:number){
  if(muzzle.length!==3||!muzzle.flat().every(Number.isFinite))return aim;
  const tip=muzzle[2],base=muzzle[0],a=tip.map((v,i)=>v-base[i]),b=target.map((v,i)=>v-tip[i]);
  const theta=Math.atan2(b[0],b[2])-Math.atan2(a[0],a[2]),turn=Math.atan2(Math.sin(theta),Math.cos(theta));
  const d=Math.atan2(b[1],Math.hypot(b[0],b[2]))-Math.atan2(a[1],Math.hypot(a[0],a[2]));
  const v=Math.min(.095,dt*4.9);
  return {az:clamp(aim.az+clamp(turn*.58,-v,v),-1.29,1.29),pitch:clamp(aim.pitch+clamp(d*.52,-v,v),-.57,.63)};
}

export function chameleonMirrorStage(move:ChameleonMove,phase:number){
  if(move==='prism')return phase>=.31&&phase<=.68?0:-1;
  if(move!=='split')return -1;
  return phase>=.27&&phase<=.39?0:phase>=.60&&phase<=.81?1:-1;
}
