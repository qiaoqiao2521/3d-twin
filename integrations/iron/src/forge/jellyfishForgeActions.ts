import type {FullForgePartBlueprint} from './forgeAssembly514';

export type JellyForm='vehicle'|'robot';
export type JellyPoint=[number,number,number];
export type JellyMove='contract'|'settle'|'brush'|'cradle'|'jink'|'read'|'curtain'|'trim'|'retrieve'|'ladder';
export const JELLY_LABEL:Record<JellyMove,string>={contract:'合伞收水',settle:'松伞悬降',brush:'衣缘消耗',cradle:'双袖压层',jink:'偏伞换层',read:'腹环读流',curtain:'双帘裁流',trim:'内环抱浮',retrieve:'扣裙上撤',ladder:'双阶送返'};
export const JELLY_DURATION:Record<JellyMove,number>={contract:1.53,settle:1.52,brush:1.31,cradle:1.53,jink:1.16,read:.94,curtain:1.97,trim:1.66,retrieve:1.36,ladder:2.64};
export const JELLY_BEATS:Partial<Record<JellyMove,readonly number[]>>={read:[.31],curtain:[.56],brush:[.44,.49,.54],cradle:[.57],ladder:[.30,.66]};
export const jellyDuration=(move:JellyMove,form:JellyForm)=>
  form==='robot'&&move==='read'?1.72:form==='robot'&&move==='curtain'?1.18:JELLY_DURATION[move];
export const JELLY_SLEEVE_DWELL=.65;
export type JellyDwell={id:number;held:number};
export function advanceJellyDwell(prev:JellyDwell|null,ids:readonly number[],dt:number):JellyDwell|null{
  const next=prev&&ids.includes(prev.id)?prev.id:ids[0];
  if(next===undefined||!Number.isFinite(dt)||dt<0)return null;
  return {id:next,held:prev?.id===next?prev.held+Math.min(dt,.12):0};
}
export const jellyReady=(v:JellyDwell|null|undefined)=>v&&v.held+1e-7>=JELLY_SLEEVE_DWELL?v.id:undefined;
export const jellySleeveWindow=(u:number)=>u>=.22&&u<=.88;
export const JELLY_DEMO:JellyMove[]=['contract','settle','jink'];
export type JellyPose={kit:'m_jellyfish';form:JellyForm;side:-1|1;move:JellyMove|'drift';
  bell:number;asy:number;rim:number;lashL:number;lashR:number;train:number;halo:number;sleeve:number;curl:number;fold:number;gateCurl:number;probe?:boolean;continuous?:boolean};
type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export const jellyClamp=(v:number,lo=0,hi=1)=>Math.max(lo,Math.min(v,hi));
const sm=(v:number)=>{const t=jellyClamp(v);return t*t*(3-2*t);};
const rise=(v:number,a:number,b:number)=>sm((v-a)/(b-a));
const env=(v:number,a:number,b:number,c:number,d:number)=>rise(v,a,b)*(1-rise(v,c,d));
export function jellyGate(move:JellyMove,form:JellyForm,underwater:boolean,transforming:boolean,combat:boolean){
  if(!underwater)return '深渊神谕的伞／光裙需要原深海水域';
  if(transforming)return '先等悬浮机构完成换形';
  if((move==='brush'||move==='cradle'||move==='ladder')&&form!=='robot')return '仅海渊神谕态可展开实体长袖';
  if(!combat&&(move==='ladder'||move==='brush'||move==='read'||form==='robot'&&move==='curtain'))return '此动作需要演练里的真实来弹或敌机';
  return null;
}
export const jellyReadWindow=(u:number)=>u>=.31&&u<=.78;
export const jellyCanBranch=(old:JellyMove,seen:number,next:JellyMove)=>old==='read'&&seen>0&&(next==='jink'||next==='curtain');
export function advanceJelly(old:number,dt:number,move:JellyMove,index:number,form:JellyForm='vehicle'){
  const duration=jellyDuration(move,form),at=(form==='robot'&&move==='curtain'?[.43]:JELLY_BEATS[move])?.[index],n=old+Math.max(0,dt);
  if(at!==undefined&&n>=at*duration)return {clock:at*duration,u:at,beat:true,done:false};
  return {clock:n,u:jellyClamp(n/duration),beat:false,done:n>=duration};
}
export function jellyLocal(yaw:number,lateral:number,forward:number){
  return {x:lateral*Math.cos(yaw)+forward*Math.sin(yaw),z:forward*Math.cos(yaw)-lateral*Math.sin(yaw)};
}
const blank=(form:JellyForm,side:-1|1,move:JellyPose['move']):JellyPose=>({kit:'m_jellyfish',form,side,move,bell:0,asy:0,rim:0,lashL:0,lashR:0,train:0,halo:0,sleeve:0,curl:0,fold:0,gateCurl:0});
export function sampleJelly(move:JellyMove,phase:number,form:JellyForm,side:-1|1=-1,reduced=false,entry=0){
  const u=jellyClamp(phase),p=blank(form,side,move),r=form==='robot',m=reduced?.68:1;
  let lift=0,forward=0,lateral=0,pitch=0,roll=0;
  switch(move){
    case 'contract':{
      const pump=env(u,.03,.24,.32,.57),relax=env(u,.38,.67,.81,1);
      p.bell=pump-.31*relax;p.rim=.45*pump-.31*relax;p.train=.67*pump;p.halo=.53*pump-.48*relax;
      p.sleeve=.40*pump-.12*relax;
      lift=(r?.67:.93)*env(u,.13,.50,.68,1);forward=.24*rise(u,.18,.61);break;
    }
    case 'settle':{
      const spill=env(u,0,.30,.66,1);p.bell=-.80*spill;p.rim=-.48*spill;p.train=-.37*spill;p.halo=.21*spill;p.sleeve=-.34*spill;
      lift=-(r?.30:.42)*spill;forward=entry*(.56*JELLY_DURATION.settle/3)*(1-(1-jellyClamp(u/.56))**3);pitch=.075*spill*m;break;
    }
    case 'brush':{
      const wind=env(u,.03,.28,.37,.51),sweep=env(u,.31,.44,.57,.88);
      p.lashL=-.42*wind+1.06*sweep;p.lashR=-.58*wind-.49*sweep;p.train=.45*sweep;p.sleeve=-.28*sweep;p.halo=-.33*sweep;
      lateral=-.42*rise(u,.28,.54);roll=.13*sweep*m;break;
    }
    case 'cradle':{
      const cup=env(u,.07,.39,.68,1),tip=env(u,.36,.57,.65,.96);
      p.lashL=.82*cup;p.lashR=.82*cup;p.sleeve=1.06*cup;p.train=-.34*cup;p.halo=.32*cup;
      // Choose the lower sleeve set with the right input; this is a different mounted depth path, not a wider hit box.
      p.fold=(side>0?-.38:.59)*tip;lift=(side>0?-.33:-.28)*tip;forward=2.62*rise(u,.17,.56);pitch=.089*tip*m;break;
    }
    case 'jink':{
      const load=env(u,0,.13,.27,.68),recover=env(u,.24,.53,.64,1);
      p.asy=side*.95*load;p.bell=.55*load-.38*recover;p.rim=-.43*recover;
      p.train=.78*load+.36*recover;p.halo=side*.73*load;p.sleeve=side*.60*load;
      lateral=side*(r?1.89:2.27)*rise(u,.006,.190);forward=.63*rise(u,.016,.32);
      lift=-(r?.17:.27)*load+.36*recover;roll=-side*.22*load*m;pitch=-.09*recover*m;break;
    }
    case 'read':{
      if(r){
        const lay=env(u,.02,.21,.89,1);
        p.sleeve=1.58*lay;p.fold=-1.80*lay;p.halo=-.38*lay;
        p.lashL=(side<0?-.32:.25)*lay;p.lashR=(side>0?-.32:.25)*lay;
        p.gateCurl=.47*side*lay;p.train=.19*lay;
        lift=-.17*lay;forward=1.16*rise(u,.06,.23);
        break;
      }
      const antenna=env(u,.02,.18,.71,1);
      p.bell=-.34*antenna;p.rim=-.37*antenna;p.halo=.86*antenna;p.train=.24*antenna;p.curl=-.28*antenna;
      p.lashL=.74*antenna;p.lashR=.74*antenna;break;
    }
    case 'curtain':{
      if(r){
        const hold=1-rise(u,.67,.99),cross=env(u,.15,.42,.57,.84);
        p.sleeve=1.58*hold+.16*cross;p.fold=-1.80*hold+.24*cross;p.halo=(-.38-.22*cross)*hold;
        p.lashL=(side<0?-.32:.25)*hold+(side<0?-.65:1.10)*cross;
        p.lashR=(side>0?-.32:.25)*hold+(side>0?-.65:1.10)*cross;
        p.gateCurl=.58*side*cross;p.train=.19*hold+.10*cross;
        lift=-.17*hold;forward=.27*rise(u,.24,.43);
        break;
      }
      const lay=env(u,.06,.32,.65,.97),close=env(u,.33,.56,.66,.94);
      p.bell=.46*close-.33*lay;p.rim=-.26*lay+.64*close;p.train=lay;p.curl=close;p.halo=-.45*close;
      lift=.48*lay;forward=2.71*rise(u,.34,.56);pitch=-.08*lay*m;break;
    }
    case 'trim':{
      const set=env(u,.05,.45,.78,1);p.bell=.31*set;p.rim=.36*set;p.halo=-1.03*set;
      p.fold=-.57*set;p.train=-.43*set;p.sleeve=.30*set;lift=.40*set;break;
    }
    case 'retrieve':{
      const bundle=env(u,.04,.28,.58,.95);
      p.fold=.97*bundle;p.train=.61*bundle;p.bell=.51*bundle;p.rim=.20*bundle;p.lashL=-.55*bundle;p.lashR=-.55*bundle;
      p.halo=-.23*bundle;lift=.61*bundle;forward=-1.17*rise(u,.18,.61);pitch=-.11*bundle*m;break;
    }
    case 'ladder':{
      const lower=env(u,.02,.20,.35,.54),upper=env(u,.41,.60,.76,1);
      p.lashL=.94*lower-.21*upper;p.lashR=-.27*lower+1.05*upper;p.sleeve=.79*lower+.99*upper;
      p.halo=-.72*lower+.93*upper;p.train=.58*lower-.40*upper;p.fold=.29*upper;p.gateCurl=-.84*lower+.92*upper;
      lift=-.35*lower+.57*upper;forward=1.75*rise(u,.06,.28)+.62*rise(u,.48,.63);roll=.09*(lower-upper)*m;break;
    }
  }
  return {articulation:p,lift,forward,lateral,pitch,roll};
}
export function blendJellyPose(p:JellyPose,old:JellyPose|undefined,u:number):JellyPose{
  if(!old)return p;
  const w=1-rise(u,0,.25);
  for(const k of ['bell','asy','rim','lashL','lashR','train','halo','sleeve','curl','fold','gateCurl'] as const)
    p[k]=p.form==='robot'&&p.move==='curtain'&&old.move==='read'?p[k]*(1-w)+old[k]*w:p[k]+old[k]*w;
  return p;
}
export type JellyDrift={speed:number;vertical:number;depth:number;phase:number;coast:number;planned:number};
export const newJellyDrift=():JellyDrift=>({speed:0,vertical:0,depth:.69,phase:0,coast:0,planned:0});
export function coastJelly(d:JellyDrift,enabled:boolean,throttle:number){
  return !enabled||Math.abs(throttle)>.15||Math.abs(d.speed)<.42||d.coast>0?d:{...d,coast:1.08};
}
export function stepJellyDrift(d:JellyDrift,active:boolean,throttle:number,dt:number,offset=.69){
  let {speed,vertical,depth,phase,coast}=d,dz=0;
  const secs=jellyClamp(dt,0,.45),pieces=Math.max(1,Math.ceil(secs/.025));
  const h=secs/pieces;
  for(let i=0;i<pieces;i++){
    const effort=active?jellyClamp(throttle,-1,1):0;
    if(Math.abs(effort)>.12)coast=0;
    const drag=coast>0?.73:active?1.83:2.9;
    const pump=Math.max(0,Math.sin(phase))**2;
    speed=(speed+effort*(1.35+5.9*pump)*h)*Math.exp(-drag*h);
    dz+=speed*h;phase=(phase+(1.95+Math.abs(effort)*2.75)*h)%(Math.PI*2);
    const buoy=active?Math.abs(effort)*.21*pump+Math.min(1.15,Math.abs(speed))*.13:0;
    vertical=(vertical+(offset+buoy-depth)*5.2*h)*Math.exp(-3.93*h);
    depth=jellyClamp(depth+vertical*h,.18,1.92);
    coast=Math.max(0,coast-h);
  }
  return {speed,vertical,depth,phase,coast,planned:dz};
}
export function sampleJellyDrift(q:JellyDrift,form:JellyForm,side:-1|1,turn:number,reduced=false){
  const p=blank(form,side,'drift'),pump=Math.max(0,Math.sin(q.phase))**2,weight=Math.min(1,Math.abs(q.speed)/1.6);
  const glide=q.coast>0?env(1-q.coast/1.08,0,.27,.70,1):0;
  p.bell=(.24+.41*weight)*pump*(1-glide)-.42*glide;
  p.rim=.50*p.bell;p.train=.17*weight+.67*glide;p.fold=.29*glide;p.asy=turn*weight*.38;
  p.halo=.24*pump-.28*glide;p.sleeve=.17*pump;
  return {articulation:p,roll:turn*weight*(reduced?.053:.091),pitch:Math.sign(q.speed)*weight*-.07};
}
export function applyJellyPart(p:JellyPose,spec:FullForgePartBlueprint,px:number,py:number,pz:number,d:Delta){
  const n=spec.name,t=spec.beastAnim,bot=p.form==='robot';
  if(!t||!n.startsWith('Medusa'))return false;
  const owned=t.side||1,u=t.segU,side=n.startsWith('MedusaBell')||n.startsWith('MedusaCoreTorso')?((bot?spec.mechaPos[0]:spec.truckPos[0])<0?-1:1):owned,bell=p.bell+side*p.asy;
  if(n.startsWith('MedusaBellRimPetal_')||n.startsWith('MedusaBellPetal_')||!bot&&n.startsWith('MedusaCoreTorso_')){
    // Whole dome contracts, with alternate sides offset around the original bell centroid.
    const r=n.startsWith('MedusaBellRimPetal_')?1:.21+.79*u;
    const w=bot?(n.startsWith('MedusaBellRimPetal_')?.80:.27):r;
    d.x=-(px-(bot?side*.51:0))*(bell*.22+p.rim*.11)*w;
    d.z=-(pz+(bot?.27:0))*bell*.19*w;
    d.y=(bell*.29+p.rim*.10)*w;d.rz=side*(bell*.25+p.rim*.12)*w;d.rx=px*.03*p.asy;
    return true;
  }
  if(n.startsWith('MedusaBioHaloRing_')||n.startsWith('MedusaWaistGirdle_')){
    const theta=p.halo*(n.startsWith('MedusaWaistGirdle_')?.07:.22),cy=bot?4.82:3.11;
    const dy=py-cy,z=pz+(bot?.72:0);
    d.y=dy*(Math.cos(theta)-1)-z*Math.sin(theta);d.z=dy*Math.sin(theta)+z*(Math.cos(theta)-1);d.rx=theta;
    if(!bot){d.x=-px*bell*.07;d.z-=pz*bell*.07;}
    return true;
  }
  if(n.startsWith('MedusaStingerTentacle_')){
    const strand=t.limbIndex,tip=u*u*(3-2*u),base=p.bell+side*p.asy;
    if(!bot){
      const alpha=((strand+.5)/4)*Math.PI,ax=side*Math.sin(alpha)*1.38,az=Math.cos(alpha)*1.38;
      // Use common bell-rim transform at the strand attachment; warp a smooth chain below it.
      d.x=-ax*(base*.22+p.rim*.11);d.z=-az*base*.19;d.y=base*.29+p.rim*.10;
      if(strand===0){
        d.z+=(3.13*p.train-.18*p.curl)*tip;d.y+=(.43*p.train+.24*p.curl)*tip;d.x+=side*(.64*(side<0?p.lashL:p.lashR)-p.curl*.48)*tip;
      }else{
        d.z+=(-.29*p.train+.18*p.fold)*tip;d.y+=(.36*p.train+.57*p.fold)*tip;
        d.x-=side*(.21*p.fold+.22*p.curl)*tip;
      }
      d.rx=-.35*p.train*tip;d.rz=side*.17*p.fold*tip;
    }else{
      d.x=side*(-.22*p.fold+.17*p.train)*tip;d.z=(.38*p.train-.13*p.fold)*tip;
      d.y=(.67*p.fold-.14*p.train)*tip;d.rx=.20*p.train*tip;d.rz=side*.18*p.fold*tip;
      // Opposite the contact sleeve the free train folds upward into a real diagonal opening,
      // then hands the opening to the other side. Neither sampled sleeve, root or mount is displaced here.
      const tuck=Math.max(0,-side*p.gateCurl);
      d.x-=side*.58*tuck*tip;d.y+=1.10*tuck*tip;d.z-=.68*tuck*tip;
      d.rx-=.57*tuck*tip;d.rz+=side*.31*tuck*tip;
    }
    return true;
  }
  if(n.startsWith('MedusaOralWhipArm_')){
    const cast=side<0?p.lashL:p.lashR,k=u*u*(3-2*u);
    if(bot){
      // Each of the two rows on each arm shares a shoulder anchor; do not shift the weapon hardware into air.
      d.x=side*(cast*.52-p.sleeve*.50-p.fold*.29)*k;
      d.y=(-.38*p.sleeve+.59*p.fold-.34*cast)*k;
      d.z=(1.35*p.sleeve+.51*cast+.25*p.fold)*k;
      d.rz=side*(.27*cast-.16*p.sleeve)*k;d.rx=-.25*p.sleeve*k;
    }else{
      d.x=side*(.88*cast+.20*p.bell-.43*p.fold)*k;d.z=(.33*p.curl-.30*p.train+(t.limbIndex===0?.25:-.31)*cast)*k;
      d.y=(.38*p.fold+.23*p.curl)*k;d.rx=.22*p.curl*k;
    }
    return true;
  }
  if(bot&&n.startsWith('MedusaOracleHelm_')){d.rx=-.054*p.halo;return true;}
  return false;
}
/** Conservative floor/surface bound from composed whole-rig extrema, not root height or a ground-foot check. */
export function jellyWaterCorrection(min:number,max:number){
  if(![min,max].every(Number.isFinite)||min>max)return 0;
  const lo=.06-min,hi=14.94-max;
  if(lo>hi)return 0;
  return Math.max(lo,Math.min(hi,0));
}
