import type {RooPose} from './kangarooImpulse';
import type {TigerPose} from './tigerProwlActions';
import type { PandaPose } from './pandaForgeActions';
import {applyChimpPart,type ChimpPose} from './chimpForgeActions';
import type {ZhuPose} from './zhuqueActions';
import {articulatePtera,type PteraPose} from './pteranodonActions';
import {articulateAllo,type AlloPose} from './allosaurusActions';
import {articulateDilo,type DiloPose} from './dilophosaurusActions';
import {articulatePara,type ParaPose} from './parasaurolophusActions';
import {articulateAnkylo,type AnkyloPose} from './ankylosaurusActions';
import {articulateSpino,type SpinoPose} from './spinosaurusActions';
import {deformRaptor,type RaptorPose} from './velociraptorActions';
import {setBrachioPart,type BrachioPose} from './brachiosaurusActions';
import {setSkyPart,type SkyDragonPose} from './skyDragonActions';
import {setSilkPart,type SilkPose} from './spiderSilkStance';
import {setGrimPart,type GrimPose} from './grimlockCommandStance';
import {setDevPart,type DevPose} from './devastatorHydraulics';
import {setSuperionPart,type SuperionPose} from './superionVectorFlight';
import {setBeePart,type BeePose} from './bumblebeeScoutActions';
import {setOpPart,type OpPose} from './optimusRoadActions';
import {applyCrocPart,type CrocPose} from './crocodileForgeActions';
import {applyDragonPart,type DragonPose} from './dragonflyForgeActions';
import {applyTriPart,type TriPose} from './triceratopsForgeActions';
import {applyJellyPart,type JellyPose} from './jellyfishForgeActions';
import {applyChameleonPart,type ChameleonPose} from './chameleonForgeActions';
import {applyElephantForgePart,type ElephantPose} from './elephantForgeActions';
import {applyBatForgePart,type BatPose} from './batForgeActions';
import {applyScorpionForgePart,type ScorpionPose} from './scorpionForgeActions';
import type { FullForgePartBlueprint } from './forgeAssembly514';
import type { SignatureSlot } from '../engine/signatureTargeting';
import { applyCrabArticulationPart, type CrabPose } from './crabSiegeArticulation';
import { applyStegoForgeMovePart,type StegoForgePose } from './stegoForgeActions';
import { applyStegoArticulationPart, type StegoPose } from './stegoTailArticulation';

import {applyOctopusForgeMovePart,type OctopusForgePose} from './octopusForgeActions';

import {applyCrabForgeMovePart,type CrabForgePose} from './crabForgeActions';

import {applySharkForgePart,type SharkPose} from './sharkForgeActions';

import {applyRhinoForgePart,type RhinoPose} from './rhinoForgeActions';

import {applyFalconForgePart,type FalconForgePose} from './falconForgeActions';

export type BodySignatureKit = 'm_octopus' | 'm_crab' | 'j_stegosaurus';
type OctopusPose = { kit:'m_octopus';form?:'vehicle'|'robot';lead?:-1|1; slot?:SignatureSlot; reach:number; curl:number; rearReach:number; rearCurl:number; brace:number };
export type SignatureArticulation = RooPose | TigerPose | PandaPose | ZhuPose | PteraPose | AlloPose | DiloPose | ParaPose | AnkyloPose | SpinoPose | RaptorPose | BrachioPose | SkyDragonPose | OctopusPose | OctopusForgePose | FalconForgePose | RhinoPose | SharkPose | BatPose | ElephantPose | ChameleonPose | JellyPose | DragonPose | ChimpPose | CrocPose | OpPose | BeePose | SuperionPose | DevPose | GrimPose | SilkPose | TriPose | ScorpionPose | CrabPose | CrabForgePose | StegoPose | StegoForgePose;
type PartDelta = { x:number;y:number;z:number;rx:number;ry:number;rz:number };

export function isBodySignatureKit(kit: string): kit is BodySignatureKit {
  return kit==='m_octopus'||kit==='m_crab'||kit==='j_stegosaurus';
}

/** Strike on the authored physical reach/curl, not a legacy cinematic climax flag. */
export const OCTOPUS_CONTACT_PHASE = {R:.57,T:.63} as const;
export const octopusBattleDuration=(form:'vehicle'|'robot',slot:SignatureSlot)=>form==='robot'?(slot==='R'?.94:1.44):(slot==='R'?1.62:2.74);

/** Draw a skipped contact beat once, then resume the physical animation. */
export function advanceOctopusContactPhase(previousSec:number, dt:number, durationSec:number,
    slot:SignatureSlot, contactResolved:boolean) {
  const next=previousSec+Math.max(0,dt);
  const contactPhase=OCTOPUS_CONTACT_PHASE[slot], contactSec=contactPhase*durationSec;
  if(!contactResolved && next>=contactSec)
    return {elapsedSec:contactSec,phase:contactPhase,reachedContact:true};
  return {elapsedSec:next,phase:next/durationSec,reachedContact:false};
}

const smooth=(x:number)=>{const u=Math.max(0,Math.min(1,x)); return u*u*(3-2*u);};
const rise=(u:number,a:number,b:number)=>smooth((u-a)/(b-a));
const envelope=(u:number,a:number,b:number,c:number,d:number)=>rise(u,a,b)*(1-rise(u,c,d));

/** Actual part motion only: independent from VFX, camera path, or hit resolution. */
export function sampleSignatureArticulation(kit:'m_octopus', slot:SignatureSlot, u:number, reducedMotion=false, form:'vehicle'|'robot'='vehicle', lead:-1|1=-1): OctopusPose {
  // Reduced motion trims supporting motion only; active contact geometry is identical.
  const support=reducedMotion ? .72 : 1;
  if (slot==='R') return {kit,form,lead,slot,reach:envelope(u,.04,.36,.65,.87),
    curl:envelope(u,.55,.71,.81,.97)*.75,
    rearReach:support*envelope(u,.15,.49,.65,.85)*.52,rearCurl:support*envelope(u,.53,.72,.83,.99)*.59,
    brace:support*envelope(u,.08,.33,.69,.92)*.45};
  return {kit,form,lead,slot,reach:envelope(u,.035,.27,.63,.84)*.70,curl:envelope(u,.32,.64,.76,.96),
    rearReach:support*envelope(u,.10,.35,.49,.68)*.69,rearCurl:support*envelope(u,.40,.68,.80,.99),
    brace:support*envelope(u,.075,.31,.76,.96)};
}

/**
 * Local rig-space deformation. Each branch follows active blueprint identifiers
 * and rests the proximal nodes. No shader, emitter, or new duplicate meshes.
 */
export function applySignatureArticulationPart(
  cmd:SignatureArticulation,spec:FullForgePartBlueprint,px:number,py:number,pz:number,out:PartDelta,
):boolean {
  out.x=px;out.y=py;out.z=pz;out.rx=0;out.ry=0;out.rz=0;
  if(cmd.kit==='m_crab')return 'move' in cmd?applyCrabForgeMovePart(cmd,spec,px,py,pz,out):applyCrabArticulationPart(cmd,spec,px,py,pz,out);
  if(cmd.kit==='j_stegosaurus')return 'move' in cmd
    ? applyStegoForgeMovePart(cmd,spec,px,py,pz,out):applyStegoArticulationPart(cmd,spec,px,py,pz,out);
  if(cmd.kit==='b_scorpion')return applyScorpionForgePart(cmd,spec,px,py,pz,out);
  if(cmd.kit==='sh_zhuque')return false; // Zhuque applies exact shared joint rotations directly in the rig.
  if(cmd.kit==='j_pteranodon')return articulatePtera(cmd,spec,px,py,pz,out);
  if(cmd.kit==='j_allosaurus')return articulateAllo(cmd,spec,px,py,pz,out);
  if(cmd.kit==='j_dilophosaurus')return articulateDilo(cmd,spec,px,py,pz,out);
  if(cmd.kit==='j_parasaurolophus')return articulatePara(cmd,spec,px,py,pz,out);
  if(cmd.kit==='j_ankylosaurus')return articulateAnkylo(cmd,spec,px,py,pz,out);
  if(cmd.kit==='j_spinosaurus')return articulateSpino(cmd,spec,px,py,pz,out);
  if(cmd.kit==='j_velociraptor'){deformRaptor(spec,cmd,out);return true;}
  if(cmd.kit==='j_brachiosaurus'){setBrachioPart(spec,cmd,out);return true;}
  if(cmd.kit==='skydragon')return setSkyPart(cmd,spec,out);
  if(cmd.kit==='spider')return setSilkPart(cmd,spec,out);
  if(cmd.kit==='grimlock')return setGrimPart(cmd,spec,out);
  if(cmd.kit==='devastator')return setDevPart(cmd,spec,out);
  if(cmd.kit==='superion'){
    const p:{pos:[number,number,number];rot:[number,number,number]}={pos:[px,py,pz],rot:[0,0,0]};
    if(!setSuperionPart(cmd,spec,p))return false;
    [out.x,out.y,out.z]=p.pos;[out.rx,out.ry,out.rz]=p.rot;return true;
  }
  if(cmd.kit==='bumblebee')return setBeePart(cmd,spec,out);
  if(cmd.kit==='optimus')return setOpPart(cmd,spec,out);
  if(cmd.kit==='b_kangaroo'||cmd.kit==='b_tiger')return false; // Tiger articulates its drawn parts before matrix composition.
  if(cmd.kit==='b_panda')return false; // Panda applies the rigid shaft pose before the local matrix is composed.
  if(cmd.kit==='b_chimp')return applyChimpPart(cmd,spec,out);
  if(cmd.kit==='b_crocodile')return applyCrocPart(cmd,spec,out);
  if(cmd.kit==='i_dragonfly')return applyDragonPart(cmd,spec,out);
  if(cmd.kit==='j_triceratops')return applyTriPart(cmd,spec,out);
  if(cmd.kit==='m_jellyfish'){
    out.x=out.y=out.z=0;
    if(!applyJellyPart(cmd,spec,px,py,pz,out))return false;
    out.x+=px;out.y+=py;out.z+=pz;return true;
  }
  if(cmd.kit==='b_chameleon')return applyChameleonPart(cmd,spec,px,py,pz,out);
  if(cmd.kit==='b_elephant')return applyElephantForgePart(cmd,spec,px,py,pz,out);
  if(cmd.kit==='b_bat')return applyBatForgePart(cmd,spec,px,py,pz,out);
  if(cmd.kit==='b_shark')return applySharkForgePart(cmd,spec,px,py,pz,out);
  if(cmd.kit==='b_rhino')return applyRhinoForgePart(cmd,spec,px,py,pz,out);
  if(cmd.kit==='cyber_falcon')return applyFalconForgePart(cmd,spec,px,py,pz,out);
  if ('move' in cmd) return applyOctopusForgeMovePart(cmd,spec,px,py,pz,out);
  const anim=spec.beastAnim;
  if (anim?.gait==='cephalopod_jet' && anim.role==='tail') {
    const rear=spec.name.startsWith('OctopusHoverTentacle_');
    const sign=anim.side, s=anim.segU, w=s*s*(1.12-.12*s);
    const reach=rear?cmd.rearReach:cmd.reach, curl=rear?cmd.rearCurl:cmd.curl;
    if(cmd.form==='robot'){
      const lead=cmd.lead??-1,lane=anim.limbIndex;
      if(rear){
        // R and T each load one diagonal pair. Keep the other two cups visibly above the bed.
        const isAnchor=cmd.slot==='R'?(sign===lead?lane===3:lane===2):(sign===lead?lane===2:lane===3);
        out.y+=w*(isAnchor?0:.33*cmd.brace);
        out.x+=sign*w*(isAnchor?.20:.10)*cmd.brace;
        out.z-=w*(isAnchor?.07:.20)*cmd.brace;
        out.rx+=w*.36*cmd.brace;return true;
      }
      const isActive=cmd.slot==='R'?sign===lead&&lane===1:sign!==lead&&lane===0;
      const q=isActive?1:.17;
      out.y+=w*q*(.72*reach-.245*curl);
      out.z+=w*q*(3.02*reach+.88*curl);
      out.x+=sign*w*q*((cmd.slot==='R'?-.90:.44)*reach-(cmd.slot==='T'?3.68:.32)*curl);
      out.rx+=w*(.24*reach-.65*curl)*q;
      out.ry-=sign*w*.77*curl*q;
      return true;
    }
    const innerReach=cmd.slot==='R'&&anim.limbIndex===0;
    const spread=rear ? .78 : innerReach?.42:1.22, advance=rear ? .76 : 3.2;
    const inward=rear?1.1:1.62;
    out.x+=sign*w*(spread*reach-inward*curl);
    out.y+=w*((rear ? .22:.91)*reach+(.52+.44*s)*curl);
    if(!rear)out.y+=s*((innerReach?1.18:.45)*reach+.72*curl);
    out.z+=w*((rear && anim.limbIndex===3?-.58:advance)*reach-(rear?1.16:.65)*curl);
    out.rx+=s*(.22*reach-1.27*curl);
    out.ry+=sign*s*(.21*reach-.72*curl);
    out.rz+=sign*s*.22*curl;
    return true;
  }
  if (spec.name.startsWith('OctopusMantlePlate_')||spec.name.startsWith('OctopusJetSiphon_')) {
    out.y-=.06*cmd.brace;out.z-=.10*cmd.brace;
    return true;
  }
  return false;
}
