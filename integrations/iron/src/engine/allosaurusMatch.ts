import {absorbAnkyloBolt} from './ankylosaurusMatch';
import {hasAllosaurusClosureContact,resolveAnkyloMeshContact,type CombatArenaState} from './cybertronCombatEngine';
import {ALLO_MOVES,insideAlloClosure,type AlloCarry,type AlloDrive,type AlloForm,type AlloGeometry,type AlloMove,type AlloPoint,type AlloPose,type AlloSide} from '../forge/allosaurusActions';

export interface AlloCast{move:AlloMove;form:AlloForm;side:AlloSide;high:boolean;origin:AlloDrive;
 time:number;beat:number;combat:boolean;carry:AlloCarry|null;hit:Set<number>;coverUsed:boolean;}
export function placeAllo(g:AlloGeometry){
 if(!Number.isFinite(g.floor))return null;
 const y=.023-g.floor,shift=(p:AlloPoint):AlloPoint=>[p[0],p[1]+y,p[2]];
 return {y,pads:g.pads.map(p=>p+y),shift,shell:g.shell.filter(b=>Number.isFinite(b.min[0])).map(b=>({min:shift(b.min),max:shift(b.max)}))};
}
type Ground=NonNullable<ReturnType<typeof placeAllo>>;
const foot=(y:number)=>Number.isFinite(y)&&y>=.013&&y<=.112;
export function liveAlloCatch(m:AlloCast|null,g:AlloGeometry,ground:Ground|null,arena:CombatArenaState,clock:number){
 if(!m||m.move!=='catch'||!insideAlloClosure(m.time)||!ground?.pads.some(foot))return false;
 // The opponent leaves freely. A snap is tested in the live gap now, not remembered by ID or world point.
 return hasAllosaurusClosureContact(arena,g.closure.map(ground.shift),clock);
}
export function finishAlloBeat(q:{cast:AlloCast;pose:AlloPose;geometry:AlloGeometry;ground:Ground;clock:number;arena:CombatArenaState}){
 const {cast,pose,geometry,ground,clock,arena}=q;cast.beat++;
 const points=geometry.sweep.map(ground.shift);
 const hasSupport=ground.pads.some(foot),both=ground.pads.every(foot),pressure=cast.move==='counter';
 if(!cast.combat)return {hit:null,note:null,points};
 if(!hasSupport||pressure&&!both)return {hit:null,note:pressure?'反剪前双足未落稳':'支足悬着',points};
 const damage=pressure?68:cast.move==='finish'?54:cast.move==='cross'?43:31;
 const hit=resolveAnkyloMeshContact(arena,points,cast.hit,clock,damage,ALLO_MOVES[cast.move].label);
 if(hit)cast.hit.add(hit.id);
 return {hit,note:hit?null:'实体颚缘或刀面未贴壳，空挥',points};
}
export function coverAlloBolt(state:CombatArenaState,cast:AlloCast,pose:AlloPose,points:readonly AlloPoint[],dt:number){
 if(cast.move!=='cover'||!pose.guard||cast.coverUsed)return null;
 const v=absorbAnkyloBolt(state,points,dt,{value:.25,cycle:0});
 if(v.id!==null)cast.coverUsed=true;
 return v.id;
}
