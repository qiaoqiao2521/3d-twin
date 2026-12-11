import type {FullForgePartBlueprint} from './forgeAssembly514';
export type TriForm='vehicle'|'robot';
export type TriPoint=[number,number,number];
export type TriMove='set'|'sink'|'edge'|'borer'|'sideGate'|'pin'|'brow'|'angle'|'plate'|'pass';
export const TRI_LABEL:Record<TriMove,string>={set:'展肘列足',sink:'收颌压领',edge:'盾沿转线',borer:'螺牙卸盾',sideGate:'横步换门',pin:'低鼻拨路',brow:'择眉截门',angle:'转领封窄',plate:'左盾守口',pass:'承盾交钻'};
export const TRI_DURATION:Record<TriMove,number>={set:1.50,sink:1.37,edge:1.68,borer:2.02,sideGate:1.84,pin:1.57,brow:2.30,angle:1.61,plate:1.62,pass:2.94};
export const TRI_BEAT:Partial<Record<TriMove,readonly number[]>>={pin:[.62],brow:[.64],edge:[.59],borer:[.49,.68],pass:[.74]};
export const TRI_DEMO:TriMove[]=['set','sink','sideGate'];
export const triHoldWindow=(move:TriMove,u:number)=>move==='plate'&&u>=.31&&u<=.72||move==='pass'&&u>=.19&&u<=.46;
export const triShape=(u:number)=>{const x=Math.max(0,Math.min(1,u));return x*x*(3-2*x);};
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const rise=(u:number,a:number,b:number)=>triShape((u-a)/(b-a));
const env=(u:number,a:number,b:number,c:number,d:number)=>rise(u,a,b)*(1-rise(u,c,d));
export function triGate(move:TriMove,form:TriForm,ground:boolean,transforming:boolean,combat:boolean){
  if(!ground||transforming)return '固定地面并先让两态机构合锁';
  if((move==='pin'||move==='brow'||move==='angle')&&form!=='vehicle')return '切回四足态，使用实际鼻角、眉角和颈盾';
  if((move==='edge'||move==='borer'||move==='plate'||move==='pass')&&form!=='robot')return '切到重卫态，展开实际左盾和右钻';
  if((move==='pass'||move==='plate')&&!combat)return '在演练中迎接来弹';
  return null;
}
export function advanceTri(old:number,dt:number,move:TriMove,index:number){
  const dur=TRI_DURATION[move],beat=TRI_BEAT[move]?.[index],next=old+Math.max(0,dt);
  if(beat!==undefined&&next>=dur*beat)return {clock:dur*beat,u:beat,beat:true,done:false};
  return {clock:next,u:clamp(next/dur),beat:false,done:next>=dur};
}
export type TriPose={kit:'j_triceratops';form:TriForm;move:TriMove|'march';side:-1|1;
  neck:number;turn:number;shove:number;brow:number;frill:number;load:number;tail:number;shield:number;drill:number;spin:number;tilt:number;
  lift:number[];swing:number[];land:number[];dx:number[];dz:number[];bias:number[];foldMix?:number;probe?:number;defend?:boolean;shots?:readonly (readonly [TriPoint,TriPoint])[]};
const blank=(form:TriForm,move:TriPose['move'],side:-1|1):TriPose=>({kit:'j_triceratops',form,move,side,
  neck:0,turn:0,shove:0,brow:0,frill:0,load:0,tail:0,shield:0,drill:0,spin:0,tilt:0,
  lift:[0,0,0,0],swing:[0,0,0,0],land:[0,0,0,0],dx:[0,0,0,0],dz:[0,0,0,0],bias:[]});
export function sampleTri(move:TriMove,phase:number,form:TriForm,side:-1|1=-1,reduced=false,ready=false,entry=0){
  const u=clamp(phase),q=blank(form,move,side),r=form==='robot',m=reduced?.64:1;
  const near=side<0?2:3,far=5-near;
  let forward=0,lateral=0,heading=0,pitch=0,roll=0;
  const step=(i:number,a:number,b:number,y:number)=>{const v=clamp((u-a)/(b-a));if(v>0&&v<1){q.swing[i]=v;q.land[i]=b;q.lift[i]=Math.sin(Math.PI*v)**2*y;}};
  switch(move){
    case 'set':{
      const spread=env(u,.06,.22,.61,.96);q.load=-.54*spread;q.frill=.35*spread;q.shield=-.51*spread;q.tail=-.48*spread;
      if(!r){step(near-2,.10,.30,.21);step(far-2,.32,.54,.22);}
      step(near,.23,.42,.18);step(far,.51,.74,.16);
      lateral=side*.32*rise(u,.15,.72);forward=.42*rise(u,.31,.70);roll=.06*side*spread*m;break;
    }
    case 'sink':{
      const hold=env(u,.06,.42,.72,1);q.neck=.68*hold;q.frill=.61*hold;q.load=.62*hold;q.tail=.38*hold;
      q.shield=.49*hold;q.drill=-.26*hold;q.tilt=.4*hold;
      pitch=.055*hold*m;forward=entry*(.61*TRI_DURATION.sink/3)*(1-(1-clamp(u/.61))**3);break;
    }
    case 'sideGate':{
      const stepBank=env(u,.10,.43,.63,1);q.frill=-.56*stepBank;q.turn=side*.52*stepBank;q.tail=-side*.93*stepBank;
      q.shield=.45*stepBank;q.drill=-.29*stepBank;
      if(!r){step(near-2,.05,.22,.22);step(far,.23,.43,.17);step(far-2,.34,.58,.21);step(near,.56,.79,.19);}
      else{step(near,.07,.34,.22);step(far,.36,.64,.22);step(near,.67,.86,.15);}
      lateral=side*(r?1.00:1.22)*(.46*rise(u,.09,.35)+.54*rise(u,.40,.72));
      forward=-.19*rise(u,.13,.61);roll=-.057*side*stepBank*m;break;
    }
    case 'pin':{
      const dip=env(u,.11,.42,.71,.99),tip=env(u,.49,.62,.68,.91);
      q.neck=.97*dip;q.shove=.98*tip;q.frill=.32*dip;q.tail=-.36*side*dip;q.load=.40*dip;q.turn=side*.22*tip;
      step(near-2,.06,.27,.17);step(far,.19,.42,.19);
      forward=.98*rise(u,.14,.41);lateral=side*.32*rise(u,.18,.44);
      pitch=.045*dip*m;break;
    }
    case 'brow':{
      const load=env(u,.10,.30,.45,.61),reach=env(u,.36,.58,.69,.93),close=env(u,.51,.64,.71,.94);
      q.neck=-.40*load+.34*close;q.turn=side*(.42*load+.46*reach);q.shove=.91*reach;q.brow=1.12*close;
      q.frill=.57*load-.38*reach;q.tail=-side*(.35*load+.78*close);q.load=.65*close;
      step(near-2,.075,.27,.27);step(near,.17,.36,.23);step(far-2,.33,.52,.26);step(far,.37,.54,.19);
      forward=2.12*(.23*rise(u,.075,.22)+.37*rise(u,.18,.38)+.40*rise(u,.34,.52));
      lateral=side*.37*rise(u,.26,.52);heading=side*.15*rise(u,.18,.52);
      pitch=-.086*load*m+.054*close*m;break;
    }
    case 'angle':{
      const tuck=env(u,.07,.37,.71,1);q.turn=-side*.66*tuck;q.frill=1.12*tuck;q.load=.27*tuck;q.tail=side*.75*tuck;
      step(near-2,.08,.30,.18);step(far,.27,.52,.22);step(far-2,.49,.72,.15);
      heading=side*.58*rise(u,.10,.70);lateral=side*.185*rise(u,.33,.60);break;
    }
    case 'edge':{
      const close=env(u,.03,.35,.48,.72),sweep=env(u,.41,.59,.66,.94);
      q.shield=.87*sweep-.42*close;q.tilt=.71*close-.76*sweep;q.drill=-.42*sweep;q.tail=.37*sweep;q.load=.46*close;
      step(2,.06,.26,.19);step(3,.27,.48,.19);
      lateral=-.94*rise(u,.11,.45);forward=1.14*rise(u,.16,.48);roll=.103*sweep*m;break;
    }
    case 'borer':{
      const set=env(u,.04,.26,.52,.68),press=env(u,.28,.49,.72,.94);
      q.shield=-.49*set-.37*press;q.tilt=.29*set;q.drill=.93*press;q.spin=1.9*rise(u,.28,.73)*(1-rise(u,.77,1));q.load=.50*press;
      q.tail=-.26*press;q.brow=.95*env(u,.53,.66,.71,.86);
      step(2,.055,.23,.16);step(3,.17,.37,.19);
      forward=1.71*(.45*rise(u,.09,.25)+.55*rise(u,.21,.38));pitch=.037*press*m;break;
    }
    case 'plate':{
      const fill=env(u,.07,.30,.68,1);
      q.shield=.69*fill;q.tilt=-.46*fill;q.load=.54*fill;q.drill=-.35*fill;q.tail=.48*fill;roll=.045*fill*m;
      break;
    }
    case 'pass':{
      const fill=env(u,.05,.20,.42,.56),wind=env(u,.39,.64,.77,1);
      q.shield=.82*fill-.72*wind;q.tilt=-.37*fill+.41*wind;q.load=.71*fill+.46*wind;
      q.drill=-.46*fill+(ready?1.29:.36)*wind;q.brow=ready?1.47*wind:0;q.spin=(ready?2.4:.55)*rise(u,.41,.74)*(1-rise(u,.81,1));
      q.tail=-.62*fill+.79*wind;
      step(3,.47,.61,.23);step(2,.57,.69,.19);
      forward=(ready?1.65:.53)*rise(u,.45,.71);pitch=.06*wind*m;break;
    }
  }
  return {articulation:q,forward,lateral,heading,pitch,roll};
}
export function triLocal(yaw:number,x:number,z:number){return {x:x*Math.cos(yaw)+z*Math.sin(yaw),z:z*Math.cos(yaw)-x*Math.sin(yaw)};}
type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
function hinge(o:Delta,p:TriPoint,rx:number,ry:number,rz:number){
  let x=o.x-p[0],y=o.y-p[1],z=o.z-p[2];let c=Math.cos(rx),s=Math.sin(rx);
  [y,z]=[c*y-s*z,s*y+c*z];c=Math.cos(ry);s=Math.sin(ry);[x,z]=[c*x+s*z,-s*x+c*z];
  c=Math.cos(rz);s=Math.sin(rz);[x,y]=[c*x-s*y,s*x+c*y];
  o.x=p[0]+x;o.y=p[1]+y;o.z=p[2]+z;o.rx+=rx;o.ry+=ry;o.rz+=rz;
}
export function triFootSlot(b:FullForgePartBlueprint,form:TriForm,terminal=false){
  const n=b.name,a=b.beastAnim; if(!a)return -1;
  const s=a.side>0?1:0,idx=Number(n.slice(n.lastIndexOf('_')+1));
  if(form==='vehicle'&&(n.startsWith('TriceraSpartanArm_')||n.startsWith('TriceraForeHoof_')))
    return terminal&&!n.startsWith('TriceraForeHoof_')?-1:s;
  if(n.startsWith('ShinGreaveGuard_Tricera_')||n.startsWith('TriceraPhalanxThigh_'))return terminal&&idx<498?-1:2+s;
  return -1;
}
export function isTriWeaponPart(name:string){
  return name.startsWith('TriceraTowerShield_')||name.startsWith('TriceraSpiralDrill_')||name.startsWith('TriceraUnicornHelmSpire_')||
    name.startsWith('TriceraCorinthianHelm_')||name.startsWith('TriceraSpartanArm_')||name.startsWith('TriceraForeHoof_');
}
/** Keep the installed neck bearing in both the cold endpoint and the active pose. */
export function triFixedJointOffset(b:FullForgePartBlueprint,formBlend:number,fold:number){
  const n=b.name;
  if(n.startsWith('TriceraPhalanxCuirass_')){
    const collar=rise(b.mechaPos[1],3.54,4.26)*(1-.64*rise(Math.abs(b.mechaPos[0]),.28,.69));
    return [0,.324*collar*formBlend,-.089*collar*formBlend] as const;
  }
  if(n.startsWith('TriceraWaistWarMace_')){
    // A short telescoping lap folds existing terminal rings into the same waist coupling.
    // Not present at either terminal form, or during a live tail-loaded ground action.
    const u=b.beastAnim?.segU??0,lap=rise(u,.89,.98)*env(fold,.335,.425,.57,.69);
    return [-(b.beastAnim?.side??1)*.087*lap,0,.145*lap] as const;
  }
  return null;
}

/** Mid-fold ground clearance from actual drawn mesh; no transitional foot gets attack credit. */
export function triFoldClearance(floor:number,dt?:number){
  if(!Number.isFinite(floor))return 0;
  const diff=.026-floor;
  // Upward correction always clears actual metal; downward handoff cannot drop a planted
  // actor by the entire difference between the two poses in one render frame.
  return dt===undefined?diff:Math.max(-3.15*Math.min(Math.max(0,dt),.045),diff);
}

export function triFoldStance(p:number,side:-1|1,depart?:TriPose):TriPose|undefined{
  const form=p<.5?'vehicle':'robot',w=form==='vehicle'?1-rise(p,.008,.18):rise(p,.87,.994);
  if(w<=.0001)return undefined;
  // Carry the complete last planted offsets and lift, not just vertical centering:
  // the rear pads can sit over a metre from the cold default just before reversal.
  const q=depart?.form===form?{...depart,probe:undefined,defend:false,shots:undefined}:
    sampleTriMarch(restTri(),form,side);
  q.foldMix=w;
  return q;
}

export function applyTriPart(q:TriPose,b:FullForgePartBlueprint,o:Delta){
  const n=b.name,a=b.beastAnim,r=q.form==='robot';if(!a)return false;
  const side=a.side<0?-1:1,idx=Number(n.slice(n.lastIndexOf('_')+1)),pad=triFootSlot(b,q.form);
  if(pad>=0){
    const fore=pad<2,w=rise(a.segU,fore?.21:.29,fore?.82:.86);
    o.x+=q.dx[pad]*w;o.z+=q.dz[pad]*w;o.y+=(q.lift[pad]+(q.bias[pad]??0))*w;
    if(w<.99){o.y-=.12*q.load*(1-w);o.rx+=q.load*.085*(1-w);}
    if(!r){
      // Actual old elbow/hock armor hung below the contact toes. Nest the distal armor
      // towards its parent link while keeping toe endpoints and sensible articulated overlap.
      if(fore&&n.startsWith('TriceraSpartanArm_'))o.y+=.255*rise(a.segU,.46,.79);
      if(!fore&&a.segU<.84)o.y+=.205*rise(a.segU,.53,.83);
    }
    return true;
  }
  if(!r&&(n.startsWith('TriceraTowerShield_')||n.startsWith('TriceraCorinthianHelm_')||n.startsWith('TriceraSpiralDrill_')||n.startsWith('TriceraUnicornHelmSpire_'))){
    // Frill fan is keyed to the same cervical hinge, but its inner collar must stay seated
    // on the far end of the cuirass instead of following the leading horn as a loose plate.
    const shield=n.startsWith('TriceraTowerShield_');
    const sector=(Math.floor(idx/2)%30)/29;
    const fan=shield?.11+.89*rise(sector,.10,.75):1;
    hinge(o,[0,1.62,1.25],.35*q.neck*fan,.47*q.turn*fan,.054*q.tail*fan);
    o.z+=.51*q.shove*fan;o.y-=.10*q.load;
    if(shield){
      const lip=rise(sector,.67,.97);
      o.z+=lip*(.19+(q.move==='brow'?.15:0))*q.shove;
      // The forward pair is the inner throat hem, not the side silhouette: curl its edge
      // in towards the moving cranial socket on both sides, retaining the original broad fan.
      o.x-=side*lip*(.11+.29*q.shove);
    }
    if(n.startsWith('TriceraSpiralDrill_')&&side===q.side){
      const u=Math.floor(idx/2)/129,w=u*u;
      // The planted pose is slightly higher after a continuous swing handoff. Carry
      // the selected brow down to the contact plane instead of using a larger collider.
      o.z+=.47*q.brow*w;o.y-=.174*q.brow*w;o.rx+=.19*q.brow*w;
    }
    if(q.move==='pin'&&n.startsWith('TriceraUnicornHelmSpire_')){
      const w=(idx/71)**2;o.z+=.21*q.shove*w;o.y-=.11*q.shove*w;
    }
    if(shield)hinge(o,[side*.24,1.78,1.25],0,-side*.14*q.frill*fan,side*.09*q.frill*fan);
    return true;
  }
  if(r&&(n.startsWith('TriceraTowerShield_')||n.startsWith('TriceraSpiralDrill_')||n.startsWith('TriceraSpartanArm_')||n.startsWith('TriceraForeHoof_'))){
    const shield=n.startsWith('TriceraTowerShield_'),drill=n.startsWith('TriceraSpiralDrill_');
    const left=shield||!drill&&side<0,w=shield||drill?1:rise(idx,262,389);
    if(left){
      const f=q.shield,t=q.tilt;
      hinge(o,[-.50,3.73,.83],.24*f*w,(-.43*f+.48*t)*w,(-.34*f+.60*t)*w);
      const push=q.move==='edge'?Math.max(0,f):0;
      o.x+=(-.27*f+.22*t-1.18*push)*w;o.y-=(.22*f+.37*push)*w;o.z+=(.85*f+.36*Math.abs(t)+1.42*push)*w;
    }else{
      const a=q.drill;
      hinge(o,[.68,3.86,.28],.53*a*w,-.66*a*w,-.12*a*w);
      o.z+=(1.20*a+.59*q.brow)*w;o.y+=(-.47*a+(q.move==='pass'?.24:.108)*q.brow)*w;o.x+=(.28*a-.12*q.brow)*w;
      if(drill){
        const t=Math.floor(idx/2)/129;
        // Every ring keeps the same axis as its adjacent ring. Spin axial helical detail only.
        o.rz+=q.spin*rise(t,.16,.59);
      }
    }
    return true;
  }
  if(n.startsWith('TriceraWaistWarMace_')){
    hinge(o,[0,r?2.76:1.60,r?-.62:-1.22],r?0:.12*q.load,.26*q.tail*(r?.32:a.segU),r?.23*q.tail:0);
    return true;
  }
  if(n.startsWith('TriceraPhalanxCuirass_')){
    o.y-=.12*q.load;o.z+=.05*q.load;o.rz+=.058*q.tail;
    if(!r){
      const collar=rise(idx,321,418)*.83;
      hinge(o,[0,1.62,1.25],.21*q.neck*collar,.36*q.turn*collar,.048*q.tail*collar);
      o.z+=.43*q.shove*collar;
      // The narrow final curved neck tiers bridge the cranial socket through loaded pitch.
      const bridge=rise(idx,360,418)*(1-.70*rise(Math.abs(o.x),.42,.81));
      o.z+=(.32+.21*q.shove)*bridge;o.y+=.052*bridge;
    }
    return true;
  }
  return false;
}
export type TriMarch={speed:number;d:number;phase:number;brace:number};
export const restTri=():TriMarch=>({speed:0,d:0,phase:0,brace:0});
export function braceTri(old:TriMarch,on:boolean){
  return on&&Math.abs(old.speed)>.52&&old.brace<=0?{...old,brace:.88}:old;
}
export function stepTriMarch(old:TriMarch,on:boolean,axis:number,dt:number){
  dt=clamp(dt,0,.42);
  const brake=Math.max(0,old.brace-dt);
  const want=on&&brake<=0?(axis<0?1.6:2.55)*clamp(axis,-1,1):0;
  const k=brake>0?5.7:want===0?4.6:3.22,speed=want+(old.speed-want)*Math.exp(-k*dt);
  const d=(old.speed+speed)*.5*dt;
  return {speed,d,phase:(old.phase+Math.abs(d)*8.2)%(2*Math.PI),brace:brake};
}
export function sampleTriMarch(old:TriMarch,form:TriForm,side:-1|1){
  const a=blank(form,'march',side),first=form==='robot'?2:0,v=clamp(Math.abs(old.speed)/2.55),br=rise(old.brace,0,.35);
  a.load=.59*br;a.frill=.51*br;a.shield=.66*br;a.tilt=-.37*br;a.drill=-.17*br;
  for(let i=first;i<4;i++){
    const phase=(old.phase/(2*Math.PI)+(i===0?0:i===2?.24:i===1?.5:.74))%1;
    if(phase>.05&&phase<.39&&v>.024){
      a.swing[i]=(phase-.05)/.34;a.lift[i]=Math.sin(Math.PI*a.swing[i])**2*(.23-.10*br);
    }
  }
  return a;
}
type TriFoot={x:number;z:number;ax:number;az:number;tx:number;tz:number;active:boolean;emergency:number|null;handoffLift?:number};
export type TriPlants={form:TriForm;feet:TriFoot[]};
// Named fore and hind terminal home values; the robot uses only its asymmetric two boots.
export const TRI_HOME={vehicle:[[-.864,1.434],[.864,1.434],[-.864,-.870],[.864,-.870]],
  robot:[[0,0],[0,0],[-.721,.485],[.859,-.525]]} as const;
export function plantTri(a:TriPose,old:TriPlants|null,r:{x:number;z:number;yaw:number;dx:number;dz:number;dt:number;landing?:(u:number)=>{x:number;z:number;yaw:number}}){
  const rob=a.form==='robot',first=rob?2:0,c=Math.cos(r.yaw),s=Math.sin(r.yaw),feet=old?.form===a.form?old.feet.map(f=>({...f})):[];
  const loaded:boolean[]=[];let airborne=0;
  for(let i=first;i<4;i++)if(a.swing[i]>0||feet[i]?.emergency!=null)airborne++;
  for(let i=first;i<4;i++){
    const [hx,hz]=TRI_HOME[a.form][i],g=triLocal(r.yaw,hx,hz),x=r.x+g.x,z=r.z+g.z,lim=rob?.91:1.10;
    const f=feet[i]??{x,z,ax:x,az:z,tx:x,tz:z,active:false,emergency:null};
    let t=a.swing[i];
    if(t>0&&f.emergency!==null){
      // An authored step can take over a running emergency foothold correction.
      // Restart at the current foot, not the previous swing's now-distant origin.
      f.handoffLift=.155*Math.sin(Math.PI*f.emergency)**2;
      f.emergency=null;f.active=false;
    }
    if(t>0&&f.handoffLift!==undefined)a.lift[i]+=f.handoffLift*(1-triShape(t/.38));
    if(t===0&&f.emergency===null&&!f.active&&airborne<(rob?1:2)&&Math.hypot(f.x-x,f.z-z)>.74*lim){
      f.emergency=0;airborne++;
    }
    if(f.emergency!==null){
      f.emergency+=Math.min(.045,r.dt)/(rob?.19:.22);
      if(f.emergency>=1)f.emergency=null;else{t=f.emergency;a.lift[i]=.155*Math.sin(Math.PI*t)**2;}
    }
    if(t>0&&t<1){
      if(!f.active){
        const p=a.land[i]>0&&f.emergency===null?r.landing?.(a.land[i]):undefined;
        const v=p?triLocal(p.yaw,hx,hz):g;
        f.ax=f.x;f.az=f.z;f.tx=p?p.x+v.x:x+clamp(r.dx/Math.max(.006,r.dt)*.16,-.42,.42);
        f.tz=p?p.z+v.z:z+clamp(r.dz/Math.max(.006,r.dt)*.16,-.45,.45);
      }
      f.active=true;const e=triShape(t);f.x=f.ax+e*(f.tx-f.ax);f.z=f.az+e*(f.tz-f.az);
    }else if(f.active){f.active=false;f.x=f.tx;f.z=f.tz;f.handoffLift=undefined;}
    let vx=f.x-x,vz=f.z-z,err=Math.hypot(vx,vz);
    if(err>lim){vx*=lim/err;vz*=lim/err;if(!f.active)a.lift[i]=Math.max(.10,a.lift[i]);}
    loaded[i]=!f.active&&err<=lim;
    a.dx[i]=vx*c-vz*s;a.dz[i]=vx*s+vz*c;feet[i]=f;
  }
  return {state:{form:a.form,feet},loaded};
}
export function solveTriGround(a:TriPose,p:{floor:number;pads:number[]},bias:number[],height:number,loaded:boolean[]){
  const first=a.form==='robot'?2:0,target=.026;
  if(!Number.isFinite(p.floor)||p.pads.slice(first).some(x=>!Number.isFinite(x)))return null;
  const dy=clamp(target-p.floor,-Math.min(.060,Math.max(0,height)),.20),next=bias.slice();
  for(let i=first;i<4;i++)next[i]=clamp((bias[i]??0)+clamp((target+a.lift[i]-p.pads[i]-dy)*.59,-.071,.071),-.54,.54);
  return {dy,bias:next,contacts:p.pads.slice(first).filter((y,i)=>loaded[i+first]&&y+dy>=.002&&y+dy<=.083).length};
}

/** Forward only the live projectile segments that would be evaluated by this frame's shield check. */
export function triShieldSegments(bolts:readonly {active:boolean;x:number;y:number;z:number;vx:number;vy:number;vz:number;lifeSec:number;maxLifeSec:number}[],dt:number){
  if(!Number.isFinite(dt))return [];
  const lines:[TriPoint,TriPoint][]=[];
  for(const b of bolts){
    if(!b.active||b.lifeSec>=b.maxLifeSec)continue;
    const h=Math.min(clamp(dt,0,.13),b.maxLifeSec-b.lifeSec);
    lines.push([[b.x,b.y,b.z],[b.x+b.vx*h,b.y+b.vy*h,b.z+b.vz*h]]);
  }
  return lines;
}
export function triSegmentNear(x:number,y:number,z:number,radius:number,segments:NonNullable<TriPose['shots']>){
  for(const [a,b] of segments){
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],n=dx*dx+dy*dy+dz*dz;
    const q=n>0?clamp(((x-a[0])*dx+(y-a[1])*dy+(z-a[2])*dz)/n):0;
    if(Math.hypot(x-a[0]-q*dx,y-a[1]-q*dy,z-a[2]-q*dz)<=radius)return true;
  }
  return false;
}
