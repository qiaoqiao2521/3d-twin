import {absorbAnkyloBolt} from './ankylosaurusMatch';
import {resolveAnkyloMeshContact,type CombatArenaState} from './cybertronCombatEngine';
import {ZHU_MOVES,type ZhuForm,type ZhuGeometry,type ZhuMove,type ZhuPose,type ZhuSide} from '../forge/zhuqueActions';
import type {ZhuPos} from '../forge/zhuqueBody';
export interface ZhuCast{move:ZhuMove;form:ZhuForm;side:ZhuSide;time:number;beat:number;battle:boolean;screenUsed:boolean;hit:Set<number>;}
export function placeZhu(g:ZhuGeometry,alt:number){
 if(!Number.isFinite(g.floor)||!Number.isFinite(alt))return null;
 const y=.023+Math.max(0,alt)-g.floor,shift=(p:ZhuPos):ZhuPos=>[p[0],p[1]+y,p[2]];
 return {y,shift,pads:g.pads.map(v=>v+y),shell:g.shell.filter(b=>Number.isFinite(b.min[0])).map(b=>({min:shift(b.min),max:shift(b.max)}))};
}
export type ZhuGround=NonNullable<ReturnType<typeof placeZhu>>;
type Hit=NonNullable<ReturnType<typeof resolveAnkyloMeshContact>>;
export interface ZhuImpact{hit:Hit;kind:ZhuMove;yaw:number;side:ZhuSide;}
export function zhuBeat(s:CombatArenaState,c:ZhuCast,pose:ZhuPose,g:ZhuGeometry,ground:ZhuGround,clock:number,yaw:number){
 c.beat++;
 if(!c.battle||c.move==='stroke')return {impact:null,note:null};
 if((c.move==='sweep'||c.move==='crown')&&pose.alt<.095)return {impact:null,note:'回翎已落地'};
 const power=c.move==='sweep'?62:c.move==='crown'?49:c.move==='heel'?44:33;
 const hit=resolveAnkyloMeshContact(s,g.contact.map(ground.shift),c.hit,clock,power,ZHU_MOVES[c.move].label);
 if(!hit)return {impact:null,note:'这拍翎缘没经过目标'};
 c.hit.add(hit.id);const impact:ZhuImpact={hit,kind:c.move,yaw,side:pose.season?(c.side===1?-1:1):c.side};
 return {impact,note:null};
}
export function zhuScreen(s:CombatArenaState,c:ZhuCast,p:ZhuPose,shape:ZhuPos[],dt:number){
 if(c.move!=='screen'||!p.guard||c.screenUsed||!c.battle)return null;
 const {id}=absorbAnkyloBolt(s,shape,dt,{value:.23,cycle:0});if(id!=null)c.screenUsed=true;return id;
}
