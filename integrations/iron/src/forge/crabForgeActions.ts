import type {FullForgePartBlueprint} from './forgeAssembly514';

export type CrabForm='vehicle'|'robot';
export type CrabForgeMove='jack'|'seabed'|'pivot'|'sweep'|'pins'|'lure'|'shutter'|'breakwater';
export type CrabForgePose={kit:'m_crab';move:CrabForgeMove|'crawl';form:CrabForm;
  shell:number;stance:number;phase:number;stride:number;steer:-1|1;claw:number;load:number;aim?:[number,number];drive?:number};
export const CRAB_SHUTTER_PLATES:Record<CrabForm,readonly [string,string]>={
  vehicle:['CrabCarapaceArmor_344','CrabCarapaceArmor_340'],
  robot:['CrabVentralPlastron_235','CrabVentralPlastron_221'],
};
export const CRAB_FORGE_TIME:Record<CrabForgeMove,number>={jack:1.71,seabed:1.60,pivot:1.97,sweep:1.67,pins:1.92,lure:1.82,shutter:1.32,breakwater:2.74};
export const CRAB_FORGE_NAME:Record<CrabForgeMove,string>={jack:'多足顶壳',seabed:'收甲俯伏',pivot:'分足换向',sweep:'右螯横拨',pins:'楔钉双程',lure:'斜冠诱射',shutter:'腹甲挡伤',breakwater:'多足拒马'};
const clamp=(x:number,a=0,b=1)=>Math.max(a,Math.min(b,x));
const ease=(x:number)=>{const t=clamp(x);return t*t*(3-2*t);};
const rise=(x:number,a:number,b:number)=>ease((x-a)/(b-a));
const band=(x:number,a:number,b:number,c:number,d:number)=>rise(x,a,b)*(1-rise(x,c,d));
const damp=(actual:number,target:number,k:number,dt:number)=>target+(actual-target)*Math.exp(-k*dt);
export const crabForgeMoveGate=(water:boolean,transforming:boolean,crawling:boolean,move?:CrabForgeMove,form?:CrabForm)=>
  !water?'帝王蟹需要深海地面':transforming?'等帝王蟹变形完成':crawling?'请先退出底栖横移':move==='pins'&&form!=='robot'?'楔钉炮需要人形左螯炮口':
  move==='lure'&&form!=='robot'?'斜冠诱射需要人形背冠':null;

export function advanceCrabForgeMove(elapsed:number,dt:number,move:CrabForgeMove,mask:number){
  const duration=CRAB_FORGE_TIME[move], next=elapsed+clamp(dt,0,.12);
  const beats=move==='sweep'?[.55]:move==='pins'?[.45,.72]:[];
  for(let i=0;i<beats.length;i++){
    const bit=1<<i,phase=beats[i];
    if(!(mask&bit)&&next>=phase*duration)return {elapsed:phase*duration,u:phase,beat:i,bit};
  }
  return {elapsed:next,u:next/duration,beat:null,bit:0};
}

export function sampleCrabForgeMove(move:CrabForgeMove,u:number,form:CrabForm,reduced=false,side:-1|1=1){
  const trim=reduced?.52:1;
  const pose:CrabForgePose={kit:'m_crab',move,form,shell:0,stance:0,phase:0,stride:0,steer:side,claw:0,load:0};
  if(move==='jack'){
    // Every actual tip stays planted while the central shell rises on articulated proximal segments.
    const raise=band(u,.07,.42,.65,.97);
    pose.shell=(form==='robot'?.64:.50)*raise;
    pose.stance=-.42*raise;
    pose.claw=.46*raise;
    return {articulation:pose,shift:pose.shell,yaw:0,travel:0};
  }
  if(move==='seabed'){
    const settle=band(u,.03,.38,.69,.99);
    pose.shell=-(form==='robot'?.55:.34)*settle;
    pose.stance=.58*settle;
    pose.claw=-.62*settle;
    pose.load=settle;
    return {articulation:pose,shift:pose.shell,yaw:0,travel:0};
  }
  if(move==='sweep'){
    // Heavy right palm leaves the open jaws intact; its exterior rails sweep across the front.
    const load=band(u,.06,.26,.34,.51),hit=band(u,.33,.54,.63,.90);
    pose.shell=-.14*hit;pose.claw=.26*load+.61*hit;
    pose.load=load;pose.drive=hit;pose.stance=.29*hit;
    return {articulation:pose,shift:pose.shell,yaw:0,travel:1.29*rise(u,.40,.56)};
  }
  if(move==='pins'){
    const staged=band(u,.06,.27,.80,.98),kickA=band(u,.38,.45,.46,.57),kickB=band(u,.63,.72,.75,.92);
    pose.shell=-.11*staged;pose.stance=.48*staged;
    pose.claw=.58*staged;pose.load=staged;pose.drive=.62*kickA+kickB;pose.phase=u;
    return {articulation:pose,shift:pose.shell,yaw:0,travel:0};
  }
  if(move==='lure'){
    // Only the real robot crest takes the highly asymmetric false silhouette.
    const flare=band(u,.06,.36,.76,.98);
    pose.claw=-.39*flare;pose.shell=-.23*flare;pose.stance=.45*flare;
    pose.load=flare;pose.drive=flare;
    return {articulation:pose,shift:pose.shell,yaw:0,travel:0};
  }
  if(move==='shutter'){
    const close=band(u,.04,.24,.73,.95);
    pose.shell=-.15*close;pose.stance=.58*close;pose.claw=-.34*close;pose.load=close;
    pose.drive=close;
    return {articulation:pose,shift:pose.shell,yaw:0,travel:0};
  }
  if(move==='breakwater'){
    const wide=band(u,.06,.33,.74,.98);
    pose.shell=-.18*wide;pose.stance=.82*wide;pose.claw=.07*wide;pose.load=wide;pose.drive=wide;
    return {articulation:pose,shift:pose.shell,yaw:0,travel:0};
  }
  const first=rise(u,.13,.39),second=rise(u,.48,.79);
  pose.shell=-.10*band(u,.08,.28,.77,.99);
  pose.stance=.22*band(u,.02,.23,.75,.96);
  pose.phase=u*Math.PI*2;
  pose.stride=trim*.69*band(u,.08,.18,.73,.96);
  pose.claw=.27*band(u,.07,.35,.67,.93);
  return {articulation:pose,shift:pose.shell,yaw:side*(.43*first+.41*second),travel:0};
}

export const crabForgeCombatShortcut=(engine:string,role:string,active:boolean,key:string)=>
  engine==='cybertron_forge_514'&&role==='m_crab'&&active?(key==='KeyU'?'shutter':key==='KeyO'?'breakwater':null):null;
export function sampleCrabCinematic(raw:number,form:CrabForm,reduced=false){
  let t=Math.max(0,raw),home=0,side:-1|1=1,move:CrabForgeMove='jack';
  if(t>=CRAB_FORGE_TIME.jack){t-=CRAB_FORGE_TIME.jack;move='seabed';}
  if(move==='seabed'&&t>=CRAB_FORGE_TIME.seabed){t-=CRAB_FORGE_TIME.seabed;move='pivot';}
  if(move==='pivot'&&t>=CRAB_FORGE_TIME.pivot){t-=CRAB_FORGE_TIME.pivot;home=.84;side=-1;}
  const u=t/CRAB_FORGE_TIME[move],shot=sampleCrabForgeMove(move,clamp(u),form,reduced,side);
  return {...shot,move,yaw:home+shot.yaw,done:side===-1&&u>=1};
}
export type CrabTraverse={speed:number;phase:number;load:number;lock:number};
export const initialCrabTraverse=():CrabTraverse=>({speed:0,phase:0,load:0,lock:0});
export function lockCrabTraverse(s:CrabTraverse,enabled:boolean) {
  return !enabled||s.lock>0||Math.abs(s.speed)<.42?s:{...s,lock:1.18};
}
export function stepCrabTraverse(s:CrabTraverse,enabled:boolean,signed:number,dt:number){
  const step=clamp(dt,0,.12),lock=enabled?Math.max(0,s.lock-step):0;
  const brake=lock>.001;
  const load=damp(s.load,brake?1:0,brake?11:7,step);
  const speed=damp(s.speed,enabled&&!brake?clamp(signed,-1,1)*3.45:0,brake?14:5.5,step);
  return {speed,phase:(s.phase+Math.abs(speed)*2.4*step)%(Math.PI*2),load,lock,
    lateral:enabled?speed*step:0};
}
export function sampleCrabTraverse(s:ReturnType<typeof stepCrabTraverse>,form:CrabForm,reduced=false){
  const trim=reduced?.52:1,walk=Math.min(1,Math.abs(s.speed)/3.45);
  const articulation:CrabForgePose={kit:'m_crab',move:'crawl',form,
    shell:-.29*s.load, stance:.52*s.load-.12*walk,phase:s.phase,stride:(!s.lock?1:0)*walk,
    steer:s.speed<0?-1:1,claw:-.30*s.load*trim,load:s.load};
  return {articulation,shift:articulation.shell};
}

type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export function applyCrabForgeMovePart(c:CrabForgePose,spec:FullForgePartBlueprint,x:number,y:number,z:number,out:Delta){
  const a=spec.beastAnim;
  if(a?.gait!=='crustacean_scuttle')return false;
  const sign=a.side,robot=c.form==='robot',walk=spec.name.startsWith('CrabWalkingLeg_'),fortress=spec.name.startsWith('CrabFortressLeg_');
  if((robot&&fortress)||(!robot&&walk)){
    const suffix=spec.name.split('_'), pair=Number(suffix[2]),u=Number(suffix[3])/(robot?144:69);
    const w=ease(u),arch=Math.sin(Math.PI*u);
    const group=(pair+(sign<0?0:1))%2;
    out.y+=c.shell*(1-w)+arch*c.stance*.44;
    if(robot&&c.move==='breakwater')out.z+=.21*c.load*(1-w);
    out.x+=sign*arch*c.stance*.23;
    if(c.move==='pivot'){
      const t=c.phase/(Math.PI*2),first=rise(t,.13,.39),second=rise(t,.48,.79),last=rise(t,.82,.96);
      const against=c.steer*(group===0?-.43*first*(1-second):-.41*second*(1-last));
      const lift=group===0?band(t,.42,.53,.70,.82):
        Math.max(band(t,.08,.18,.31,.42),band(t,.78,.86,.91,.98));
      const angle=w*against,co=Math.cos(angle),si=Math.sin(angle);
      out.x+=x*(co-1)+z*si;out.z+=-x*si+z*(co-1);
      out.y+=w*c.stride*lift*(robot?.44:.32);out.ry+=angle;
    }else if(c.move==='crawl'){
      const phase=((c.phase+group*Math.PI)/(2*Math.PI))%1,air=phase<.5;
      const foot=air?-.65+1.30*rise(phase,0,.5):.65-2.62*(phase-.5);
      out.x+=c.steer*w*foot*c.stride;
      out.y+=air?w*Math.sin(phase*2*Math.PI)*c.stride*(robot?.36:.28):0;
    }
    out.rz-=sign*arch*c.stance*.10;
    return true;
  }
  if(robot&&walk){ // Crest, not a grounded limb.
    out.y+=c.shell;
    if(c.move==='lure'){
      // Swing each entire real crest row about its actual mounted point.
      const fan=.26+a.limbIndex*.46, hx=sign*(.42+Math.cos(fan)*.72),hy=4.18+Math.sin(fan)*.72+c.shell;
      const y1=out.y-hy, x1=x-hx;
      const angle=(sign===c.steer?-sign*.94:sign*.35)*c.load,co=Math.cos(angle),si=Math.sin(angle);
      out.x=hx+x1*co-y1*si;out.y=hy+x1*si+y1*co;out.rz+=angle;
    }else out.rz+=sign*.15*c.claw*a.segU;
    return true;
  }
  if(robot===false&&fortress){out.y+=c.shell*.76;return true;}
  if(a.role==='pincer'||a.role==='body'||spec.group==='commander_head_weapons'){
    out.y+=c.shell;
    if(robot&&c.move==='breakwater')out.z+=.21*c.load;
    if(a.role==='pincer'){
      // Keep each whole pincer connected: adjacent parts share one proximal rotation.
      const pivotX=sign*(robot?.92:.95),pivotY=(robot?4.38:.98)+c.shell,pivotZ=robot?.04:.75;
      const angle=c.move==='breakwater'&&robot?.65*c.load:Math.abs(c.claw)*(sign>0?-.38:-.27);
      const cs=Math.cos(angle),ss=Math.sin(angle),yy=out.y-pivotY,zz=z-pivotZ;
      out.y=pivotY+yy*cs-zz*ss;out.z=pivotZ+yy*ss+zz*cs;out.rx+=angle;
      out.x=x+(x-pivotX)*.10*c.stance;
      if(c.move==='sweep'){
        const twist=sign>0 ? .24*c.load-1.01*(c.drive??0) : .17*(c.drive??0);
        const ct=Math.cos(twist),st=Math.sin(twist),qx=out.x-pivotX,qz=out.z-pivotZ;
        out.x=pivotX+qx*ct+qz*st;out.z=pivotZ-qx*st+qz*ct;out.ry+=twist;
        const distal=ease(a.segU)*(c.drive??0);
        if(sign>0){out.x-=(robot?.76:.46)*distal;out.z+=(robot?.48:.34)*distal;}
        else if(robot){out.y+=.37*distal;out.z-=.37*distal;}
      }else if(c.move==='pins'){
        const kick=c.drive??0;
        const twist=sign<0?.36*c.load:.48*c.load;
        const ct=Math.cos(twist),st=Math.sin(twist),qx=out.x-pivotX,qz=out.z-pivotZ;
        out.x=pivotX+qx*ct+qz*st;out.z=pivotZ-qx*st+qz*ct;
        if(sign<0)out.z-=ease(a.segU)*.21*kick;
        else{
          // Counterweight only: the firing left barrel/priming geometry is untouched.
          // First loading beat opens high to take recoil; second closes down to the shell.
          const a=band(c.phase,.12,.38,.48,.62),b=band(c.phase,.53,.69,.78,.92);
          const pitch=-.24*a+.26*b,roll=.77*a-.47*b;
          const x0=out.x-pivotX,y0=out.y-pivotY,z0=out.z-pivotZ;
          const cp=Math.cos(pitch),sp=Math.sin(pitch),cr=Math.cos(roll),sr=Math.sin(roll);
          const y1=y0*cp-z0*sp;
          out.x=pivotX+x0*cr-y1*sr;out.y=pivotY+x0*sr+y1*cr;
          out.z=pivotZ+y0*sp+z0*cp;
          out.rx+=pitch;out.rz+=roll;
        }
        out.ry+=twist;
      }else if(c.move==='shutter'){
        const twist=-sign*.50*c.load,ct=Math.cos(twist),st=Math.sin(twist),qx=out.x-pivotX,qz=out.z-pivotZ;
        out.x=pivotX+qx*ct+qz*st;out.z=pivotZ-qx*st+qz*ct;
        out.ry+=twist;out.x+=sign*.19*ease(a.segU)*c.load;
      }else if(c.move==='breakwater'){
        const ang=sign*.38*c.load,co=Math.cos(ang),si=Math.sin(ang),qx=x-pivotX,qz=out.z-pivotZ;
        out.x=pivotX+qx*co+qz*si;out.z=pivotZ-qx*si+qz*co+ease(a.segU)*(robot?1.69:1.44)*c.load+(robot?.21*c.load:0);
        out.ry+=ang;
        if(!robot)out.y+=.20*ease(a.segU)*c.load;
      }
    }else if(spec.name.startsWith('CrabVentralPlastron_')){
      out.z+=.24*c.load*a.segU;out.rx+=.27*c.load*a.segU;
      if(c.move==='shutter'&&robot){
        const brace=(c.drive??0)*(.63+.37*Math.max(0,1-a.segU));
        out.z+=.76*brace;out.y+=.36*brace;out.rx-=.40*brace;
      }
    }else if(c.move==='shutter'&&!robot&&spec.name.startsWith('CrabCarapace')) {
      // The anterior upper armored bands lift around a shared collar, not proxy centerlines.
      const hinge=.16, cy=1.22+c.shell, open=.51*c.load*rise(z,hinge,.76)*rise(y,1.03,1.45);
      const ct=Math.cos(open),st=Math.sin(open),dy=out.y-cy,dz=out.z-hinge;
      out.y=cy+dy*ct+dz*st;out.z=hinge-dy*st+dz*ct+.36*c.load*rise(z,.30,.94);
      out.rx-=open;
    }
    return true;
  }
  return false;
}
