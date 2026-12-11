import type {FullForgePartBlueprint} from './forgeAssembly514';

export type ElephantForm='vehicle'|'robot';
export type ElephantPoint=[number,number,number];
export type ElephantMove='lever'|'settle'|'hook'|'catch'|'sidestep'|'trunk'|'gate'|'withdraw'|'shield'|'close';
export type ElephantPose={kit:'b_elephant';form:ElephantForm;move:ElephantMove;side:-1|1;
  trunk:number;curve:number;reversal:number;tower:number;spare:number;shaft:number;load:number;
  lifts:number[];strides:number[];sidesteps:number[];swing:number[];swingEnd:number[];bias:number[];probeBlade?:boolean};
type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export const ELEPHANT_NAME:Record<ElephantMove,string>={lever:'换柱架身',settle:'交柱收势',hook:'戟背拨道',
  catch:'盾沿托行',sidestep:'错柱移位',trunk:'低鼻挂送',gate:'塔门截线',withdraw:'卷鼻让道',shield:'偏盾挡线',close:'双盾楔门'};
export const ELEPHANT_DURATION:Record<ElephantMove,number>={lever:1.46,settle:1.58,hook:1.55,catch:1.68,sidestep:1.67,
  trunk:2.05,gate:2.62,withdraw:1.60,shield:1.56,close:2.41};
export const ELEPHANT_SHOWCASE:ElephantMove[]=['lever','sidestep','settle'];
export const ELEPHANT_BEAT:Partial<Record<ElephantMove,number>>={trunk:.57,gate:.65,hook:.66,catch:.61,close:.70};
const clamp=(v:number,a=0,b=1)=>Math.max(a,Math.min(b,v));
const s=(u:number)=>{u=clamp(u);return u*u*(3-2*u);};
const rise=(u:number,a:number,b:number)=>s((u-a)/(b-a));
const env=(u:number,a:number,b:number,c:number,d:number)=>rise(u,a,b)*(1-rise(u,c,d));
export function gateElephantMove(move:ElephantMove,form:ElephantForm,transforming:boolean){
  if(transforming)return '等待冰震巨柱结束变形';
  if((move==='trunk'||move==='withdraw')&&form!=='vehicle')return '切到猛犸态才有下垂长鼻';
  if((move==='gate'||move==='hook'||move==='catch'||move==='shield'||move==='close')&&form!=='robot')return '此机构仅在人形泰坦显现';
  return null;
}
export function advanceElephantMove(old:number,dt:number,move:ElephantMove,shown:boolean){
  const duration=ELEPHANT_DURATION[move],b=ELEPHANT_BEAT[move],next=old+Math.max(0,dt);
  if(b!==undefined&&!shown&&next>=b*duration)return {clock:b*duration,u:b,hit:true,done:false};
  return {clock:next,u:clamp(next/duration),hit:false,done:next>=duration};
}
const clean=(move:ElephantMove,form:ElephantForm,side:-1|1):ElephantPose=>({kit:'b_elephant',move,form,side,
  trunk:0,curve:0,reversal:0,tower:0,spare:0,shaft:0,load:0,lifts:[0,0,0,0],strides:[0,0,0,0],sidesteps:[0,0,0,0],swing:[0,0,0,0],swingEnd:[0,0,0,0],bias:[]});
export function sampleElephantFrame(move:ElephantMove,phase:number,form:ElephantForm,side:-1|1=-1,reduced=false,entry=0){
  const u=clamp(phase),articulation=clean(move,form,side),motion=reduced?.68:1,r=form==='robot',p=articulation;
  let forward=0,lateral=0,pitch=0,roll=0;
  const swing=(i:number,start:number,end:number,height:number,step:number)=>{
    const j=clamp((u-start)/(end-start)),wave=Math.sin(j*Math.PI);
    p.lifts[i]+=height*wave**2;p.strides[i]+=step*Math.sin(j*Math.PI*2)*wave;
    if(j>0&&j<1){p.swing[i]=j;p.swingEnd[i]=end;}
  };
  switch(move){
    case 'lever':{
      const lean=env(u,.01,.21,.49,.94);
      p.load=.34*lean;pitch=-.065*lean*motion;
      if(r){swing(side<0?2:3,.24,.67,.27,.36);p.spare=.78*lean;p.tower=-.35*lean;}
      else{swing(0,.13,.45,.22,.32);swing(1,.34,.70,.22,.32);p.curve=-.38*lean;}
      break;
    }
    case 'settle':{
      const stop=clamp(entry,-2.25,4.6),t=u*ELEPHANT_DURATION.settle;
      forward=stop*(t-t*t/ELEPHANT_DURATION.settle+t*t*t/(3*ELEPHANT_DURATION.settle**2));
      const seat=env(u,.04,.28,.58,1);p.load=.92*seat;pitch=.035*seat*motion;
      if(r){swing(side<0?2:3,.05,.37,.11,.25);swing(side<0?3:2,.32,.63,.09,.19);p.spare=.45*seat;p.tower=.45*seat;}
      else {swing(0,.05,.35,.09,.23);swing(3,.11,.42,.10,.26);swing(1,.30,.62,.09,.21);swing(2,.35,.67,.09,.20);p.curve=.48*seat;}
      break;
    }
    case 'sidestep':{
      const spread=env(u,.13,.36,.63,.98);lateral=side*1.45*rise(u,.22,.83);
      roll=-side*.078*spread*motion;p.load=.32*spread;
      const near=side<0?0:1,far=1-near;
      if(!r){swing(near,.13,.45,.29,.18);swing(far,.44,.80,.19,-.17);p.curve=-.38*spread;}
      swing(near+2,.23,.57,.21,.18);swing(far+2,.54,.92,.16,-.16);
      if(r){p.tower=-.42*spread;p.spare=.28*spread;}
      break;
    }
    case 'trunk':{
      const reach=env(u,.14,.49,.62,.90),crook=env(u,.31,.56,.70,.98),load=env(u,.08,.27,.69,.97);
      p.trunk=reach;p.curve=crook;p.reversal=crook*.56;p.load=load*.43;
      const n=side<0?0:1;swing(n,.16,.48,.17,.36);swing(3-n,.30,.54,.12,.26);swing(1-n,.68,.95,.12,.23);swing(n+2,.75,.98,.10,.22);forward=.77*rise(u,.20,.49);
      pitch=.028*load*motion;roll=-side*.038*crook*motion;break;
    }
    case 'gate':{
      const bank=env(u,.06,.33,.56,.96),sweep=env(u,.41,.65,.73,.962);
      p.tower=-.31*bank+.22*sweep;p.spare=.88*bank;p.shaft=.48*bank+1.02*sweep;p.load=.62*bank;
      p.reversal=.76*sweep;const near=side<0?2:3,far=5-near;
      swing(far,.15,.35,.18,.43);swing(near,.37,.60,.21,.42);
      swing(far,.73,.94,.12,.29);forward=1.14*rise(u,.19,.60);pitch=.055*bank*motion;roll=side*.058*sweep*motion;break;
    }
    case 'hook':{
      const up=env(u,.05,.39,.50,.75),draw=env(u,.43,.66,.79,.98);
      p.tower=-.29*up;p.spare=.21*draw;p.shaft=-.61*up+.92*draw;p.reversal=-.88*draw;
      lateral=side*.57*rise(u,.37,.70);forward=.41*rise(u,.36,.67);
      swing(side<0?2:3,.24,.65,.14,.23);roll=side*.055*draw*motion;break;
    }
    case 'catch':{
      const front=env(u,.10,.43,.66,.99);
      p.tower=1.06*front;p.spare=-.26*front;p.shaft=.22*front;p.load=.59*front;
      const near=side<0?2:3,far=5-near;
      swing(far,.11,.40,.19,.35);swing(near,.42,.57,.21,.37);swing(far,.69,.95,.16,.29);
      forward=1.53*rise(u,.09,.57);pitch=.035*front*motion;break;
    }
    case 'withdraw':{
      const self=env(u,.04,.27,.65,.97);p.curve=-.83*self;p.trunk=-.39*self;p.load=.24*self;
      swing(2,.17,.45,.09,-.36);swing(3,.33,.64,.15,-.33);swing(0,.48,.76,.14,-.29);swing(1,.60,.89,.10,-.18);
      forward=-(1.04+Math.max(0,-entry)*.28)*rise(u,.29,.88);break;
    }
    case 'shield':{
      const plate=env(u,.07,.38,.68,.98);
      p.tower=1.02*plate;p.shaft=-.35*plate;p.spare=-.42*plate;p.load=.27*plate;
      roll=-side*.049*plate*motion;break;
    }
    case 'close':{
      const spread=env(u,.05,.37,.49,.74),jam=env(u,.43,.70,.85,.99);
      p.tower=-.55*spread+1.25*jam;p.spare=p.tower;p.shaft=-.3*jam;p.load=.69*jam;
      forward=.68*rise(u,.37,.70);swing(2,.35,.66,.15,.28);pitch=.042*jam*motion;break;
    }
  }
  return {articulation,forward,lateral,pitch,roll};
}
function hinge(o:Delta,p:ElephantPoint,rx:number,ry:number,rz:number){
  let x=o.x-p[0],y=o.y-p[1],z=o.z-p[2];let c=Math.cos(rx),s=Math.sin(rx);
  [y,z]=[c*y-s*z,s*y+c*z];c=Math.cos(ry);s=Math.sin(ry);
  [x,z]=[c*x+s*z,-s*x+c*z];c=Math.cos(rz);s=Math.sin(rz);
  [x,y]=[c*x-s*y,s*x+c*y];
  o.x=x+p[0];o.y=y+p[1];o.z=z+p[2];o.rx+=rx;o.ry+=ry;o.rz+=rz;
}
export function applyElephantForgePart(q:ElephantPose,b:FullForgePartBlueprint,_x:number,_y:number,_z:number,o:Delta){
  const name=b.name,r=q.form==='robot',side=name.includes('_L_')?-1:1;
  const i=Number(name.slice(name.lastIndexOf('_')+1)),a=b.beastAnim;
  if(name.startsWith('ElephantTrunkSeg_')&&!r){
    const ring=Number(name.split('_')[1]),u=ring/19;
    // The rings share one spine and deform as a chain. The first pivots preserve the helmet socket.
    const sx=u*u*(1.55-1.1*u),pull=q.trunk,turn=q.curve;
    o.z-=.115*(1-rise(u,0,.32));o.x+=q.side*(1.42*turn*sx-.33*pull*u*u);
    o.y+=.50*pull*u*u+.52*turn*u*u*u;
    o.z+=1.11*pull*u*u-.71*turn*u*u*u;
    const dx=q.side*(1.42*turn*(3.1*u-3.3*u*u)-.66*pull*u),dy=pull*u+1.56*turn*u*u,dz=1.28+2.22*pull*u-2.13*turn*u*u;
    o.rx-=Math.atan2(dy,Math.max(.55,dz))*.52;o.ry+=Math.atan2(dx,Math.max(.55,dz))*.53;
    return true;
  }
  if(name.startsWith('ElephantPillarLeg_')){
    const slot=r?2+(side>0?1:0):(i>=145?2:0)+(side>0?1:0);
    const tier=r?clamp((i-87)/178):clamp((a?.segU??0)/.91),w=tier*tier;
    o.y+=w*((q.lifts[slot]??0)+(q.bias[slot]??0));
    o.z+=w*(q.strides[slot]??0);
    o.x+=w*(q.sidesteps[slot]??0);
    return true;
  }
  if(r&&(name.startsWith('ElephantEarShield_')||name.startsWith('ElephantIvoryTusk_')||name.startsWith('ElephantSiegeArm_'))){
    const active=side===q.side,plate=active?q.tower:q.spare,shaft=active?q.shaft:0;
    // Move the distal arm, its shaft and the tower as linked objects. The shoulder remains fixed.
    const arm=name.startsWith('ElephantSiegeArm_'),tusk=name.startsWith('ElephantIvoryTusk_');
    const w=arm?rise(i,11,68):1;
    const centre:ElephantPoint=[side*1.36,4.44,.17];
    if(tusk){
      hinge(o,[side*1.34,2.95,.78],(.49+.115*Number(q.move==='gate'))*shaft,
        -q.side*.77*q.reversal*Number(active),-.30*q.side*shaft);
    }
    hinge(o,centre,(-.28*plate+.73*shaft)*w,-side*(.68*plate+.31*shaft)*w,-side*.18*plate*w);
    const cross=active&&q.move==='gate'?Math.max(0,q.shaft)*1.49:active&&q.move==='hook'?Math.max(0,q.reversal*-.64):active&&q.move==='catch'?Math.max(0,q.tower)*1.87:0;
    o.z+=(.39*plate+.24*shaft+cross)*w;o.y-=(.24*shaft+cross*(q.move==='gate'?.245:q.move==='catch'?0:.15))*w;
    if(active&&q.move==='hook')o.y+=Math.max(0,-q.reversal)*.249*w;
    if(active&&q.move==='gate')o.x-=q.side*.064*q.reversal*w;
    return true;
  }
  if(!r&&name.startsWith('ElephantEarShield_')){
    const amount=q.curve*.26+(side===q.side?-.23*q.reversal:.19*q.reversal);
    hinge(o,[side*.86,2.25,1.78],0,side*amount,0);return true;
  }
  if(name.startsWith('ElephantBastionHull_')||name.startsWith('ElephantJuggernautHelm_')){
    o.y-=q.load*.078;o.z+=q.load*.045;return true;
  }
  return false;
}

export type ElephantMarch={speed:number;phase:number;line:number;distance:number};
export const initialElephantMarch=():ElephantMarch=>({speed:0,phase:0,line:0,distance:0});
export function stepElephantMarch(old:ElephantMarch,enabled:boolean,throttle:number,dt:number){
  const d=clamp(dt,0,.42),line=clamp(old.line-d,0,8),command=enabled?clamp(throttle,-1,1):0;
  const target=command>=0?4.6*command:2.25*command;
  const speed=target+(old.speed-target)*Math.exp(-d*(target===0?3.95:1.99));
  const distance=(speed+old.speed)*.5*d;
  // Travel rather than wall-time advances the track; idle holds its phase.
  return {speed,phase:(old.phase+Math.abs(distance)*(line>0?4.8:3.35))%(2*Math.PI),line,distance};
}
export function shiftElephantMarch(old:ElephantMarch,enabled:boolean){
  return enabled&&Math.abs(old.speed)>1.0&&old.line<=0?{...old,line:1.18}:old;
}
export function sampleElephantMarch(state:ElephantMarch,form:ElephantForm,side:-1|1){
  const p=clean('settle',form,side),v=clamp(Math.abs(state.speed)/4.6),line=rise(state.line,0,.38);
  for(let i=0;i<4;i++){
    const phase=state.phase+((i===0||i===3)?0:Math.PI)+(.32*(i>=2?1:0));
    const norm=((phase%(2*Math.PI))+2*Math.PI)%(2*Math.PI)/(2*Math.PI);
    const lower=.15,upper=.54;
    if(norm>lower&&norm<upper&&v>.04){
      p.swing[i]=(norm-lower)/(upper-lower);p.lifts[i]=Math.sin(p.swing[i]*Math.PI)**2*v*(.25-.17*line);
    }
  }
  p.load=line*.57;p.tower=line*.24;p.spare=line*.24;
  return p;
}
export function elephantWorldTravel(yaw:number,lateral:number,forward:number){
  return {x:Math.cos(yaw)*lateral+Math.sin(yaw)*forward,z:-Math.sin(yaw)*lateral+Math.cos(yaw)*forward};
}

export function elephantAnchorPaths(anchors:readonly {key:string;point:ElephantPoint}[],move:ElephantMove,side:-1|1){
  const byName=new Map(anchors.map(a=>[a.key,a.point])),tag=side<0?'L':'R';
  const get=(keys:string[])=>{
    const p=keys.map(k=>byName.get(k));
    return p.every(Boolean)?p as ElephantPoint[]:[];
  };
  if(move==='trunk')return [get([14,16,18,19].map(i=>'ElephantTrunkSeg_'+i+'_'+(side<0?6:0)))];
  if(move==='gate'||move==='hook')return [get((move==='gate'?[77,110,137,160,178]:[54,56,77,110]).map(i=>'ElephantIvoryTusk_'+tag+'_'+i))];
  // Actual mesh corner rows, never connecting the empty space between shields.
  const panel=(s:string)=>get([0,13,209,196].map(i=>'ElephantEarShield_'+s+'_'+i));
  return move==='close'?[panel('L'),panel('R')]:[panel(tag)];
}
export function solveElephantSupport(q:ElephantPose,actual:{pads:number[];floor:number},previous:number[],anchored:readonly boolean[]=[],rootY=0){
  const first=q.form==='robot'?2:0,feet=actual.pads.slice(first);
  if(!Number.isFinite(actual.floor)||feet.some(y=>!Number.isFinite(y))||feet.length!==4-first)return null;
  const target=.025;
  // Raise the whole assembly only for true exterior penetration; distributed correction brings the intended supports back.
  const dy=clamp(target-actual.floor,-Math.min(.071,Math.max(0,rootY)),.20);
  const pads=previous.slice(0,4);
  for(let i=first;i<4;i++){
    const delta=target+q.lifts[i]-actual.pads[i]-dy;
    pads[i]=clamp((previous[i]??0)+clamp(delta*.57,-.065,.065),-.53,.53);
  }
  return {dy,pads,contacts:feet.filter((y,i)=>y+dy>=.002&&y+dy<=.083&&(anchored[i+first]??true)).length};
}

type Foot={x:number;z:number;startX:number;startZ:number;targetX:number;targetZ:number;swinging:boolean;forced:number|null};
export type ElephantPlantState={form:ElephantForm;x:number;z:number;yaw:number;marks:Foot[]};
/** A fixed world XZ foothold outside each named column's swing. Stance slots never follow actor travel.
 * Readiness still requires actual transformed sole meshes near the floor (separate height feedback). */
export function plantElephantPillars(q:ElephantPose,old:ElephantPlantState|null,
    root:{x:number;z:number;yaw:number;dx:number;dz:number;dt:number;landing?:(phase:number)=>{x:number;z:number}}){
  const {x,z,yaw}=root,form=q.form,r=form==='robot',first=r?2:0;
  const cos=Math.cos(yaw),sin=Math.sin(yaw),safe=Math.max(.007,root.dt);
  const marks:Foot[]=old?.form===form?old.marks.map(v=>({...v})):[];
  const anchored:boolean[]=[];let air=0;
  for(let i=first;i<4;i++)if(q.swing[i]>0||marks[i]?.forced!==null&&marks[i]?.forced!==undefined)air++;
  for(let i=first;i<4;i++){
    const homeX=(i%2===0?-1:1)*(r?.88:.84),homeZ=r?0:i<2?1.24:-1.32;
    const worldX=x+cos*homeX+sin*homeZ,worldZ=z-sin*homeX+cos*homeZ;
    let foot=marks[i]??{x:worldX,z:worldZ,startX:worldX,startZ:worldZ,targetX:worldX,targetZ:worldZ,swinging:false,forced:null};
    const duration=r?.21:.23,maxOffset=r?.97:1.03;
    let phase=q.swing[i];
    if(foot.forced!==null&&phase>0)foot.forced=null;
    if(foot.forced===null&&phase===0&&!foot.swinging&&air<(r?1:2)&&Math.hypot(foot.x-worldX,foot.z-worldZ)>maxOffset*.83){
      foot.forced=0;air++;
    }
    if(foot.forced!==null){
      foot.forced+=Math.min(.04,root.dt)/duration;
      if(foot.forced>=1)foot.forced=null;
      else{phase=foot.forced;q.lifts[i]=.14*Math.sin(phase*Math.PI)**2;}
    }
    const active=phase>0&&phase<1;
    if(active){
      if(!foot.swinging){
        foot.startX=foot.x;foot.startZ=foot.z;
        const known=foot.forced===null&&q.swingEnd[i]>0?root.landing?.(q.swingEnd[i]):undefined;
        foot.targetX=known?known.x+cos*homeX+sin*homeZ:worldX+clamp(root.dx/safe*.26,-.62,.62);
        foot.targetZ=known?known.z-sin*homeX+cos*homeZ:worldZ+clamp(root.dz/safe*.26,-.69,.69);
      }
      // A hold fixes its landing site at toe-off; late changes to the player's direction wait for the next step.
      const blend=s(phase);
      foot.x=foot.startX+(foot.targetX-foot.startX)*blend;
      foot.z=foot.startZ+(foot.targetZ-foot.startZ)*blend;
    }else if(foot.swinging){
      foot.x=foot.targetX;foot.z=foot.targetZ;
    }
    foot.swinging=active;
    let dx=foot.x-worldX,dz=foot.z-worldZ;
    const error=Math.hypot(dx,dz);
    if(error>maxOffset){
      // Leg reach is finite: recycle a visibly raised step instead of silently dragging a declared plant.
      // Larger discontinuities only happen on reset/teleport; a current cast with bad footing is ineligible.
      dx*=maxOffset/error;dz*=maxOffset/error;
      if(!active){q.lifts[i]=Math.max(q.lifts[i],.11);anchored[i]=false;}
    }
    q.sidesteps[i]=cos*dx-sin*dz;q.strides[i]=sin*dx+cos*dz;
    anchored[i]??=!active;
    marks[i]=foot;
  }
  return {state:{form,x,z,yaw,marks} satisfies ElephantPlantState,anchored};
}

export function elephantHeading(yaw:number,track:number,u:number){return yaw+track*s(u/.48);}
