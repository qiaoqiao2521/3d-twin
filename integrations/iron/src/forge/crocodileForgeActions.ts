import type {FullForgePartBlueprint} from './forgeAssembly514';
export type CrocForm='vehicle'|'robot';
export type CrocPoint=[number,number,number];
export type CrocMove='rise'|'set'|'sidle'|'snare'|'press'|'pivot'|'mace'|'gauntlet'|'shoulder'|'vise'|'brace';
export const CROC_LABEL:Record<CrocMove,string>={rise:'分足抬胸',set:'沉胸卸压',sidle:'退颚让巷',snare:'伏颚咬口',press:'错足拖摔',pivot:'尾舵倒楔',mace:'尾锤卡退',gauntlet:'低拳扎口',shoulder:'偏肩借载',vise:'交钳锁巷',brace:'反步楔停'};
export const CROC_DURATION:Record<CrocMove,number>={rise:1.48,set:1.31,sidle:1.4,snare:1.7,press:1.94,pivot:1.48,mace:1.48,gauntlet:1.82,shoulder:1.37,vise:2.55,brace:.84};
export const CROC_BEATS:Partial<Record<CrocMove,readonly number[]>>={snare:[.59],press:[.61],mace:[.56],gauntlet:[.63],vise:[.43,.68]};
export const CROC_DEMO:CrocMove[]=['rise','set','sidle'];
export const CROC_GROUND=.024;
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a:number)=>{a=clamp(a);return a*a*(3-2*a);};
const r=(u:number,a:number,b:number)=>smooth((u-a)/(b-a));
const w=(u:number,a:number,b:number,c:number,d:number)=>r(u,a,b)*(1-r(u,c,d));
export function crocGate(move:CrocMove,form:CrocForm,ground:boolean,transform:boolean,combat:boolean,held:boolean,entry=0){
  if(!ground||transform)return '请保持真实地面、等形态合锁';
  if((move==='snare'||move==='press'||move==='pivot')&&form!=='vehicle')return '切回重鳄态，再用实际颚板或尾舵';
  if((move==='mace'||move==='gauntlet'||move==='shoulder'||move==='vise')&&form!=='robot')return '切到重装态，再用右颚拳或左尾锤';
  if((move==='shoulder'||move==='vise'||move==='press')&&!combat)return '进入地面演练，才能使用这一招';
  if(move==='press'&&!held)return '先用 R 让实际牙颚捕到近处低机，再选侧拖摔';
  if(Math.abs(entry)>1.22&&!['set','brace','sidle'].includes(move))return '先减轻来速，再选内巷角度';
  return null;
}
export const crocWindow=(move:CrocMove,u:number)=>move==='shoulder'&&u>=.34&&u<=.72;
export const crocBranch=(prior:CrocMove,next:CrocMove,held:boolean,load=false)=>
  prior==='snare'&&held&&(next==='press'||next==='sidle')||prior==='shoulder'&&load&&next==='gauntlet';
export function advanceCroc(clock:number,dt:number,move:CrocMove,i:number){
  const d=CROC_DURATION[move],b=CROC_BEATS[move]?.[i],n=clock+Math.max(0,dt);
  return b!==undefined&&n>=d*b?{clock:d*b,u:b,beat:true,done:false}:{clock:n,u:clamp(n/d),beat:false,done:n>=d};
}
export type CrocPose={kit:'b_crocodile';form:CrocForm;move:CrocMove|'walk';side:-1|1;turn:number;neck:number;thrust:number;jaw:number;body:number;
  tail:number;push:number;left:number;right:number;rightYaw:number;aim:number;rise:number;
  lifts:number[];swing:number[];land:number[];dx:number[];dz:number[];bias:number[];
  foldMix?:number;probe?:'jaw'|'mace'|'shoulder';targets?:readonly {point:CrocPoint;radius:number}[];shots?:readonly (readonly [CrocPoint,CrocPoint])[]};
const four=()=>[0,0,0,0];
export function crocRest(form:CrocForm,side:-1|1):CrocPose{return {
  kit:'b_crocodile',form,move:'walk',side,turn:0,neck:0,thrust:0,jaw:0,body:0,tail:0,push:0,left:0,right:0,rightYaw:0,aim:0,rise:0,
  lifts:four(),swing:four(),land:four(),dx:four(),dz:four(),bias:four()};}
// Blend the last mounted physical stance out at departure, and move into native
// rest before the next ground solver starts; no probe survives a morph.
export function crocFoldStance(progress:number,side:-1|1,depart?:CrocPose){
  const form=progress<.5?'vehicle':'robot';
  const weight=form==='vehicle'?1-r(progress,.01,.235):r(progress,.887,.995);
  if(weight===0)return undefined;
  const same=depart?.form===form?depart:undefined;
  return {...(same??crocRest(form,side)),foldMix:weight,probe:undefined,targets:undefined,shots:undefined} as CrocPose;
}
export function sampleCroc(move:CrocMove,u:number,form:CrocForm,side:-1|1,entry=0,reduced=false,held=false,first=false){
  const p=crocRest(form,side);p.move=move;
  const beast=form==='vehicle',near=side<0?0:1,other=1-near;
  const z=(a:number,b:number)=>r(u,a,b),v=(a:number,b:number,c:number,d:number)=>w(u,a,b,c,d);
  let x=0,forward=0,yaw=0,pitch=0,roll=0;const calm=reduced?.60:1;
  const step=(i:number,a:number,b:number,y:number)=>{const t=clamp((u-a)/(b-a));if(t>0&&t<1){p.swing[i]=t;p.land[i]=b;p.lifts[i]=y*Math.sin(Math.PI*t)**2;}};
  const decel=(stop:number,hard=false)=>{
    const l=clamp(u/stop),t=CROC_DURATION[move]*stop;
    return entry*t*(hard?l-l*l+l*l*l/3:l-.5*l*l);
  };
  if(move==='rise'){
    const elbow=v(.03,.22,.39,.72),rear=v(.34,.53,.65,.89);
    if(beast){step(near,.11,.29,.16);step(other,.28,.46,.13);}
    step(other+2,.46,.67,.15);step(near+2,.67,.87,.12);
    p.rise=.65*elbow+.31*rear;p.neck=-.29*elbow;p.tail=side*.46*rear;p.jaw=.22*elbow;
    p.left=-.29*elbow;p.right=-.32*elbow;p.body=-.48*elbow;
    x=.18*side*z(.15,.60);forward=.48*z(.34,.77);pitch=-.025*elbow;roll=side*.047*rear*calm;
  }else if(move==='set'||move==='brace'){
    const quick=move==='brace',load=v(.02,quick?.18:.41,quick?.57:.72,.97);
    p.body=.87*load;p.tail=-side*(quick?.62:.34)*load;p.neck=.40*load;p.jaw=-.10*load;
    p.left=.40*load;p.right=-.32*load;
    forward=decel(quick?.52:.67,quick);pitch=.032*load;
    if(quick){step(other+2,.08,.27,.09);if(beast)step(near,.26,.42,.08);}
  }else if(move==='sidle'){
    const letGo=v(0,.20,.46,.84),crest=v(.20,.40,.66,.98);
    p.jaw=.84*letGo;p.neck=.29*letGo;p.turn=-.56*side*crest;p.tail=side*.79*crest;
    p.body=.29*crest;p.left=.32*crest;p.right=-.44*crest;
    if(beast){step(other,.07,.23,.17);step(near+2,.14,.34,.16);step(near,.38,.60,.19);step(other+2,.51,.75,.16);}
    else{step(near+2,.08,.32,.17);step(other+2,.40,.66,.18);}
    x=side*.94*(.39*z(.09,.33)+.61*z(.35,.71));forward=-.50*z(.17,.60)+decel(.24,true);
    yaw=-side*.25*z(.22,.71);roll=.06*side*crest*calm;
  }else if(move==='snare'){
    const open=v(.10,.27,.47,.61),attack=v(.42,.57,.67,.91),grip=held?z(.59,.70):0;
    p.neck=-.34*open-.65*attack-.49*grip;p.thrust=.80*attack+.43*grip;p.turn=side*.14*attack;
    p.jaw=.91*open-.10*grip;p.tail=-side*.43*attack;p.body=.37*open+.29*attack;
    step(near,.07,.23,.13);step(other+2,.22,.38,.15);step(other,.33,.51,.12);
    forward=1.64*(.20*z(.12,.26)+.37*z(.26,.44)+.43*z(.42,.54));
    x=side*.24*z(.27,.53);pitch=-.018*attack;
  }else if(move==='press'){
    const load=v(.12,.32,.64,.95),hit=v(.29,.49,.64,.88),start=p.side;
    const drag=z(.62,.95);
    p.neck=-.62*(1-z(.03,.26))-.81*hit;p.thrust=.77*(1-z(.03,.26))+.82*hit;
    p.jaw=-.075*(1-z(.67,.97));p.turn=side*(.14*hit+.34*v(.62,.79,.87,.99));p.tail=-start*1.12*load;p.body=.74*load;
    step(other,.09,.28,.18);step(near+2,.24,.43,.16);
    // Set the diagonal under an already-closed mouth, then translate only after the witnessed bite.
    x=side*.63*z(.62,.89);forward=.23*z(.64,.86);yaw=side*.39*drag;
    roll=-side*(.076*load*(1-z(.34,.54))+.027*load);pitch=-.016*hit;
  }else if(move==='pivot'){
    const tuck=v(.05,.29,.64,.96);
    p.jaw=-.07*tuck;p.turn=-side*.38*tuck;p.tail=-side*.89*tuck;p.body=.43*tuck;
    step(near,.08,.34,.14);step(other+2,.22,.46,.19);step(other,.47,.66,.14);
    yaw=side*.58*z(.20,.62);x=side*.19*z(.25,.63);forward=-.14*z(.15,.58);
  }else if(move==='mace'){
    const shift=v(.03,.26,.49,.84),strike=v(.25,.42,.60,.93);
    p.left=1.0*strike-.18*shift;p.push=.84*strike;p.right=-.42*shift;p.body=.43*shift;p.tail=.12*strike;p.turn=-.53*shift;
    step(2,.05,.23,.14);step(3,.23,.43,.15);
    x=-.66*z(.10,.45);forward=1.26*z(.17,.46)+.32*z(.43,.55);roll=.088*shift*calm;
  }else if(move==='shoulder'){
    const brace=v(.07,.34,.67,.95);
    p.left=-.47*brace;p.right=-.18*brace;p.push=1.05*brace;p.body=.55*brace;p.tail=-.19*brace;
    x=-.13*z(.14,.37);forward=.12*z(.16,.38);roll=.086*brace;
  }else if(move==='gauntlet'){
    const chamber=v(.06,.28,.43,.60),reach=v(.36,.62,.72,.94);
    p.jaw=.80*chamber-.09*reach;p.right=.96*reach-.25*chamber;p.rightYaw=-.72*reach;p.aim=.80*reach;
    p.left=-.42*chamber-.27*reach;p.body=.64*reach;
    step(3,.07,.21,.12);step(2,.22,.37,.14);step(3,.37,.52,.13);step(2,.52,.607,.12);
    if(u>=.37&&p.swing[3]>0)p.land[3]=.59; // place the loaded leading boot ahead before the final fixed puncture
    forward=1.80*(.28*z(.12,.31)+.72*z(.31,.53))+.84*z(.51,.63);x=-.23*z(.36,.54);pitch=.054*reach;
  }else{
    const mace=v(.14,.38,.48,.59),knock=v(.51,.64,.72,.94),on=first?1:.28;
    p.left=1.22*mace-.55*knock;p.push=.98*mace;p.tail=.19*mace;p.right=-.20*mace+1.17*knock*on;
    p.rightYaw=-.96*knock*on;p.aim=.71*knock*on;p.jaw=.47*v(.40,.53,.55,.63)-.12*knock;p.body=.38*mace+.74*knock;
    step(2,.06,.22,.18);step(3,.21,.35,.17);
    step(2,.48,.56,.13);step(3,.56,.65,.14);if(u>=.48&&p.swing[2]>0)p.land[2]=.65;
    x=-.55*z(.10,.38)+.23*side*on*z(.52,.68);forward=1.49*z(.12,.40)+1.10*on*z(.52,.68);
    yaw=-.19*z(.20,.45)+.72*side*on*z(.48,.66);roll=(.07*mace-.06*knock)*calm;pitch=.04*knock;
  }
  return {pose:p,x,z:forward,yaw,pitch,roll};
}

export function crocLockedPitch(groundY:number,targetY:number,distance:number){
  if(![groundY,targetY,distance].every(Number.isFinite)||distance<=0)return 0;
  const high=clamp((targetY-2.20)/.56);
  // The same right shoulder can hinge farther back for an elevated visible body.
  // Meter/contact remain contingent on actual two-face geometry at the authored beat.
  return clamp(Math.atan2(groundY+3.20-targetY,distance)-.60,-.28-.17*high,.36);
}
export const crocPath=(yaw:number,x:number,z:number)=>({x:x*Math.cos(yaw)+z*Math.sin(yaw),z:z*Math.cos(yaw)-x*Math.sin(yaw)});
type Part={x:number;y:number;z:number;rx:number;ry:number;rz:number};
function hinge(o:Part,p:CrocPoint,rx:number,ry:number,rz:number){
  const a=o.x-p[0],b=o.y-p[1],c=o.z-p[2],x=a*Math.cos(rz)-b*Math.sin(rz),y0=a*Math.sin(rz)+b*Math.cos(rz);
  const y=y0*Math.cos(rx)-c*Math.sin(rx),z=y0*Math.sin(rx)+c*Math.cos(rx);
  o.x=p[0]+x*Math.cos(ry)+z*Math.sin(ry);o.y=p[1]+y;o.z=p[2]+z*Math.cos(ry)-x*Math.sin(ry);
  o.rx+=rx;o.ry+=ry;o.rz+=rz;
}
export function crocPad(b:FullForgePartBlueprint,form:CrocForm,sole=false){
  if(!b.name.startsWith('CrocFortressLeg_')||!b.beastAnim||sole&&b.beastAnim.segU<=.86)return -1;
  const i=b.beastAnim.limbIndex;
  return form==='vehicle'?i:2+i%2;
}
export function applyCrocPart(p:CrocPose,b:FullForgePartBlueprint,o:Part){
  const n=b.name,a=b.beastAnim,beast=p.form==='vehicle',i=Number(n.slice(n.lastIndexOf('_')+1)),pad=crocPad(b,p.form);
  if(pad>=0&&a){
    const u=a.segU,t=r(u,.17,.86);
    o.x+=p.dx[pad]*t;o.z+=p.dz[pad]*t;o.y+=(p.lifts[pad]+p.bias[pad])*t;
    o.y+=(p.rise*.18-p.body*.21)*(1-t);o.x+=a.side*(p.body*.095-p.rise*.065)*(1-t);
    if(u<=.86){
      // The actual flat floor is met by the authored toe mesh, not by the formerly
      // dangling final shin flange just before this row. Nest only that pad-adjacent shell.
      o.y+=(beast?.24:.095)*r(u,.61,.84)*(1-.10*r(u,.84,.86));
      if(beast&&p.move==='press')o.y+=.106*r(u,.53,.64)*(1-r(u,.73,.84))*clamp(p.body/.58);
    }
    return true;
  }
  const lower=n.startsWith('CrocSnapJaw_'),upper=n.startsWith('CrocUpperJaw_'),helmet=n.startsWith('CrocDreadHelm_');
  if(lower||upper||helmet&&beast){
    if(beast){
      const q=lower?r(i-140,0,126):upper?r(i,0,126):0;
      const open=lower?Math.max(0,p.jaw)*.34:upper?-Math.max(0,p.jaw)*.10:0;
      hinge(o,[0,.74,1.70],.34*p.neck+open,.44*p.turn,0);
      const ext=(lower||upper?.95:1)*p.thrust;
      o.z+=(.54+.36*q)*ext;o.y+=.38*ext+(q*.08);
      if(lower)o.y+=.11*Math.max(0,-p.jaw)*q;
      return true;
    }
    const q=lower?r(i-140,0,126):r(i,0,126),open=(lower?.36:-.09)*Math.max(0,p.jaw);
    hinge(o,[1.13,3.43,.32],p.aim+open,p.rightYaw,-.14*p.right);
    o.z+=p.right*(.48+.63*q+.30*q*q+(p.move==='gauntlet'?.16*q*q:p.move==='vise'?.53*q*q:0));o.y-=.23*p.right;
    // Seat basal pieces into the existing forward shoulder socket; distal actual teeth keep their authored reach.
    const socket=1-r(q,.07,.45);
    o.y+=(.45+.23*p.right)*socket;o.z-=.24*socket;o.x-=.16*socket;
    if(lower)o.y+=(.10*Math.max(0,-p.jaw)+(p.move==='vise'?.05*Math.max(0,p.right):0))*q;
    return true;
  }
  if(n.startsWith('CrocRudderTail_')&&a){
    if(beast){
      const u=a.segU,phi=p.tail*(u*.56+u*u*.35),z=2.84*u;
      // Curved chain with arc length preserved along rear rudder and rotation carried by each row.
      const c=Math.abs(phi)<.0001?1:Math.sin(phi)/phi,s=Math.abs(phi)<.0001?0:(1-Math.cos(phi))/phi;
      o.x+=z*s;o.z+=z*(1-c);o.ry-=phi;
    }else{
      // The same authored rows are bound to the left wrist in the robot.
      hinge(o,[-1.15,4.55,.13],-.79*p.left,-.64*p.left,+.24*p.left);
      if(p.move==='mace'||p.move==='vise'){
        const grip=r(a.segU,.15,.40),tip=r(a.segU,.48,.86);
        o.x-=p.push*(.19*grip+.18*tip);o.z+=p.push*(.27*grip+.72*tip);o.y-=p.push*(.08*grip+.14*tip);
      }
    }
    return true;
  }
  if(n.startsWith('CrocSiegeShoulderL_')){
    if(beast){o.y-=p.body*.08;return true;}
    hinge(o,[-1.15,4.55,.13],-.79*p.left,-.64*p.left,+.24*p.left);
    const u=r(i,280,474);
    if(p.push>0){
      if(p.move==='mace'||p.move==='vise'){o.x-=.21*p.push*u;o.z+=.34*p.push*u;o.y-=.10*p.push*u;}
      else{o.x-=.42*p.push*(.25+.75*u);o.z+=.66*p.push*u;o.y-=.49*p.push*u;}
    }
    return true;
  }
  if(n.startsWith('CrocDorsalScute_')||n.startsWith('CrocArmorTorso_')||n.startsWith('CrocBellyScale_')){
    if(beast){
      const tip=r(o.z,.79,1.78),bridge=tip*(1-r(Math.abs(o.x),.47,.76));
      o.y+=p.rise*.22-p.body*.15+bridge*.27*p.thrust;
      o.z+=.62*bridge*p.thrust;o.x+=.17*tip*p.turn;
    }else{
      o.y-=.079*p.body;
      const collar=r(o.y,4.14,4.82)*(1-r(Math.abs(o.x),.26,.61));
      o.y+=.24*collar;o.z+=.045*collar;
      // Existing collar front tiers support the right-arm hinge in loaded form.
      const shoulder=r(o.x,.30,.93)*r(o.y,3.25,4.65);
      o.z+=shoulder*.23*p.right;
    }
    return true;
  }
  return false;
}

export type CrocStride={speed:number;travel:number;phase:number};
export const newCrocStride=():CrocStride=>({speed:0,travel:0,phase:0});
export function stepCrocStride(old:CrocStride,active:boolean,axis:number,dt:number,form:CrocForm){
  const h=clamp(dt,0,.24),f=active?clamp(axis,-1,1):0,max=f<0?1.2:form==='vehicle'?1.72:1.83;
  const want=f*max,speed=want+(old.speed-want)*Math.exp(-(f===0?4.0:3.18)*h),travel=(old.speed+speed)*.5*h;
  return {speed,travel,phase:(old.phase+Math.abs(travel)*(form==='vehicle'?1.11:.84))%1};
}
export function sampleCrocStride(stride:CrocStride,form:CrocForm,side:-1|1){
  const p=crocRest(form,side),v=Math.abs(stride.speed),beast=form==='vehicle';
  if(v<.035)return p;
  for(let i=beast?0:2;i<4;i++){
    const d=(stride.phase+(beast?[0,.50,.69,.19][i]:(i-2)*.50))%1;
    if(d>.025&&d<.39){p.swing[i]=(d-.025)/.365;p.lifts[i]=Math.sin(Math.PI*p.swing[i])**2*(beast?.15:.18);}
  }
  p.tail=Math.sin(stride.phase*Math.PI*2)*.23*v;p.body=.21*Math.min(1,v);
  p.left=-.24*v;p.right=-.14*v;p.jaw=.09*v;return p;
}
type Body={x:number;z:number;yaw:number};
type Foot={x:number;z:number;originX:number;originZ:number;targetX:number;targetZ:number;inSwing:boolean};
export type CrocPlants={form:CrocForm;foot:Foot[]};
const HOME={vehicle:[[-1.194,1.482],[1.192,1.195],[-1.189,-.866],[1.200,-.522]],
  robot:[[0,0],[0,0],[-.641,.199],[.754,.306]]} as const;
function home(form:CrocForm,i:number,b:Body){const [x,z]=HOME[form][i],o=crocPath(b.yaw,x,z);return {x:b.x+o.x,z:b.z+o.z};}
export function plantCroc(p:CrocPose,prior:CrocPlants|null,b:Body,landing:(i:number,u:number)=>Body|undefined){
  if(!prior||p.form!==prior.form)prior={form:p.form,foot:HOME[p.form].map((_,i)=>{
    const h=home(p.form,i,b);return {x:h.x,z:h.z,originX:h.x,originZ:h.z,targetX:h.x,targetZ:h.z,inSwing:false};
  })};
  const ok:boolean[]=[];
  for(let i=p.form==='vehicle'?0:2;i<4;i++){
    const f=prior.foot[i],h=home(p.form,i,b),u=p.swing[i];
    if(u>0&&!f.inSwing){
      const end=landing(i,p.land[i])??b,next=home(p.form,i,end);
      f.originX=f.x;f.originZ=f.z;f.targetX=next.x;f.targetZ=next.z;f.inSwing=true;
    }
    if(u>0){
      const t=smooth(u);
      f.x=f.originX+(f.targetX-f.originX)*t;f.z=f.originZ+(f.targetZ-f.originZ)*t;
    }else if(f.inSwing){f.x=f.targetX;f.z=f.targetZ;f.inSwing=false;}
    const span=Math.hypot(f.x-h.x,f.z-h.z),reach=p.form==='vehicle'?.84:.79;
    if(span>reach){
      // Exhausted anchor is not claimed to be planted: catch up, then accept new support next step.
      const d=reach/span;f.x=h.x+(f.x-h.x)*d;f.z=h.z+(f.z-h.z)*d;
    }
    const q=crocPath(-b.yaw,f.x-h.x,f.z-h.z);p.dx[i]=q.x;p.dz[i]=q.z;
    ok[i]=u===0&&span<=reach+.002;
  }
  return {state:prior,loaded:ok};
}
export function solveCrocGround(p:CrocPose,m:{floor:number;pads:number[]},loaded:readonly boolean[],bias:readonly number[]){
  if(!Number.isFinite(m.floor))return null;
  const dy=CROC_GROUND-m.floor,pads=m.pads.map(y=>y+dy);
  const next=pads.map((y,i)=>Number.isFinite(y)?clamp((bias[i]??0)+clamp((CROC_GROUND+p.lifts[i]-y)*.76,-.13,.13),-.48,.34):0);
  const planted=pads.map((y,i)=>loaded[i]&&y>=CROC_GROUND-.008&&y<=.089&&p.lifts[i]<.025);
  return {dy,next,pads,planted,count:planted.filter(Boolean).length};
}
