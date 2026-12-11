import type { FullForgePartBlueprint } from './forgeAssembly514';
import {crabShoulder} from './crabRoleBody';
import type { SignatureSlot } from '../engine/signatureTargeting';

export type CrabPose={kit:'m_crab'; form?:'vehicle'|'robot';slot?:SignatureSlot;brace:number; step:number; place:number; spread:number; forward:number; close:number; cross:number; support:number};
export type CrabBeat='brace'|'sides'|'center';
export const crabBattleDuration=(f:'vehicle'|'robot',s:SignatureSlot,robotDuration:number)=>f==='vehicle'?(s==='R'?1.15:1.54):robotDuration;
export const CRAB_BEAT_PHASE={brace:.51,sides:.55,center:.75} as const;
const smooth=(x:number)=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
const ramp=(u:number,a:number,b:number)=>smooth((u-a)/(b-a));
const window=(u:number,a:number,b:number,c:number,d:number)=>ramp(u,a,b)*(1-ramp(u,c,d));

export function advanceCrabCast(previousSec:number, dt:number, duration:number,slot:SignatureSlot,charged:boolean,readOnlyBeatMask:number) {
  const next=previousSec+Math.max(0,dt);
  const expected:CrabBeat[]=slot==='R'?['brace']:charged?['sides','center']:['sides'];
  for(const [index,beat] of expected.entries()) {
    const bit=1<<index, phase=CRAB_BEAT_PHASE[beat], sec=phase*duration;
    if(!(readOnlyBeatMask&bit)&&next>=sec) return {elapsedSec:sec,phase,beat,bit};
  }
  return {elapsedSec:next,phase:next/duration,beat:null,bit:0};
}

export function sampleCrabArticulation(slot:SignatureSlot,u:number,charged=false,reduced=false,form:'vehicle'|'robot'='robot'):CrabPose {
  if(form==='vehicle'){
    const brace=window(u,.035,.27,.76,.97),sweep=window(u,.20,.48,.65,.92);
    // A low left guide and a distinct short right snap, rather than the Fortress pressure center.
    return {kit:'m_crab',form,slot,brace,step:window(u,.06,.23,.30,.49),
      place:window(u,.10,.34,.68,.93),spread:slot==='R'?.67*sweep:-.42*sweep,forward:sweep,
      close:slot==='R'?.40*window(u,.38,.49,.59,.78):window(u,.32,.51,.66,.84),
      cross:0,support:reduced?.67:1};
  }
  // Contact-pincer motion unchanged with reduced motion; shorten only the secondary chassis step.
  const support=reduced?.43:1;
  if(slot==='R') return {kit:'m_crab',form,slot,
    brace:window(u,.02,.25,.72,.97),
    step:support*(window(u,.08,.22,.27,.42)+.66*window(u,.76,.85,.89,.99)),
    place:support*window(u,.10,.34,.81,.99),support,
    spread:-.36*window(u,.09,.34,.64,.90),forward:window(u,.19,.48,.57,.89),
    close:.63*window(u,.21,.47,.60,.86),cross:0};
  const brace=window(u,.04,.26,.83,.98);
  const cross=charged?window(u,.61,.735,.79,.94):0;
  return {kit:'m_crab',form,slot,brace,support,
    step:support*.72*(window(u,.07,.20,.23,.34)+.55*window(u,.83,.89,.92,.99)),
    place:support*.72*window(u,.08,.30,.86,1),
    spread:.62*window(u,.10,.36,.57,.70)-.15*cross,
    forward:.92*window(u,.17,.48,.79,.95),cross,
    close:window(u,.40,.54,.57,.65)*.93 + .98*cross};
}

type Delta={x:number;y:number;z:number;rx:number;ry:number;rz:number};
export function applyCrabArticulationPart(pose:CrabPose,spec:FullForgePartBlueprint,px:number,py:number,pz:number,out:Delta):boolean {
  const anim=spec.beastAnim;
  if(anim?.gait!=='crustacean_scuttle')return false;
  const sign=anim.side;
  if(pose.form==='vehicle'){
    const leading=pose.slot==='R'?-1:1;
    if(spec.group==='smokestack_shoulders'&&anim.role==='pincer'){
      const idx=+spec.name.split('_').at(-1)!,jaw=spec.name.startsWith('CrabSiegePincerJaw'),u=jaw?idx/143:0;
      const link=jaw?1:smooth(idx/95),w=smooth(u),work=leading===sign?1:.13;
      const angle=sign*(pose.slot==='R'?.38:-.89)*pose.forward*work*link;
      const [ax,ay,az]=crabShoulder(sign,false),c=Math.cos(angle),s=Math.sin(angle);
      out.x=ax+(px-ax)*c+(pz-az)*s;
      out.z=az-(px-ax)*s+(pz-az)*c+link*(pose.slot==='R'?(.63+1.04*w):(.52+.79*w))*pose.forward*work;
      out.y+=link*(.14+.80*w)*pose.forward*work;
      if(jaw){
        const digit=idx%2===0?1:-1;out.y-=digit*(.04+(pose.slot==='T'?.13:.17)*w)*pose.close*work;out.rx+=digit*.25*w*pose.close*work;
        if(leading===1&&sign===1){out.x-=.68*pose.close*w;out.y-=.27*pose.close*w;}
      }
      out.ry+=angle;return true;
    }
    if(spec.name.startsWith('CrabWalkingLeg_')){
      const [,side,pair,j]=spec.name.split('_'),u=+j/69,k=+pair,w=smooth(u),contra=side===(leading<0?'R':'L');
      const planted=contra?k!==1:k===1, arch=Math.sin(Math.PI*u);
      if(!planted){out.y+=.22*w*pose.step*pose.support;out.x+=sign*.16*w*pose.place*pose.support;}
      out.y-=.13*arch*pose.brace;out.z+=arch*.09*pose.brace;
      out.rz+=sign*.12*arch*pose.brace;return true;
    }
    if(anim.role==='body'||spec.group==='commander_head_weapons') {
      out.y-=.10*pose.brace;out.x+=leading*.07*pose.brace;return true;
    }
    return false;
  }
  if(spec.group==='smokestack_shoulders'&&anim.role==='pincer'){
    const jaw=spec.name.startsWith('CrabSiegePincerJaw_');
    const idx=Number(spec.name.slice(spec.name.lastIndexOf('_')+1));
    if(!Number.isFinite(idx))return false;
    const finger=jaw?idx/143:0;
    // The elbow blends into the palm root; the bulb/palm is rigid in this portion.
    const linked=jaw?1:smooth(idx/95);
    const distal=smooth(finger);
    const vertical=idx%2===0?1:-1;
    const close=Math.min(1,pose.close);
    out.x+=sign*(pose.spread*(.56+.44*distal)*linked-pose.cross*(.56+.52*distal));
    out.y-=linked*(.41*pose.brace+.72*pose.forward+.20*pose.forward*distal);
    if(jaw) {
      out.y-=vertical*(.06+.20*distal)*close;
      out.z+=.11*distal*close;
      out.rx+=vertical*.32*distal*close;
    }
    out.z+=linked*(.82*pose.forward+1.02*pose.forward*distal+.27*pose.cross*distal);
    out.ry+=sign*(.24*pose.spread-.42*pose.cross)*linked;
    out.rz-=sign*.22*pose.brace*linked;
    return true;
  }
  if(spec.name.startsWith('CrabFortressLeg_')){
    const name=spec.name.split('_'), rear=name[2]==='1';
    const u=Number(name[3])/144;
    const distal=smooth(u);
    const moving=(rear&&sign===1)||(!rear&&sign===-1);
    const arch=Math.sin(Math.PI*u)*pose.brace;
    // Two diagonal feet stay at their original ground points as knees take load.
    const place=moving?pose.place*distal:0;
    out.x+=sign*(.64*place+.18*arch);
    out.y+=moving?.25*distal*pose.step:0;
    out.z+=(rear?-1:1)*(.40*place+.11*arch);
    out.y-=.22*arch;
    out.rz+=sign*.16*arch;
    return true;
  }
  if(spec.group==='grille_abdomen'&&anim.role==='leg'){
    // In the robot rig these six links are a crest, not extra grounded feet.
    out.x+=sign*.25*anim.segU*pose.brace*pose.support;
    out.y-=.30*pose.brace;
    out.rz-=sign*.14*anim.segU*pose.brace*pose.support;
    return true;
  }
  if(anim.role==='body'||spec.group==='commander_head_weapons'){
    out.y-=.35*pose.brace;
    out.z+=.10*pose.brace;
    return true;
  }
  return false;
}
