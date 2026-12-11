import {absorbAnkyloBolt} from './ankylosaurusMatch';
import {resolveAnkyloMeshContact,type CombatArenaState} from './cybertronCombatEngine';
import {DILO_MOVES,type DiloCarry,type DiloDrive,type DiloForm,type DiloGeometry,type DiloMove,type DiloPoint,type DiloPose,type DiloSide} from '../forge/dilophosaurusActions';
export interface DiloCast{move:DiloMove;form:DiloForm;side:DiloSide;high:boolean;origin:DiloDrive;
 time:number;beat:number;combat:boolean;carry:DiloCarry|null;hit:Set<number>;screenUsed:boolean;}
export function placeDilo(g:DiloGeometry){
 if(!Number.isFinite(g.floor))return null;
 const y=.023-g.floor,shift=(p:DiloPoint):DiloPoint=>[p[0],p[1]+y,p[2]];
 return {y,pads:g.pads.map(p=>p+y),shift,shell:[0,3,6,7,4,5,1,2,8].map(i=>g.shell[i]).filter(b=>Number.isFinite(b.min[0])).map(b=>({min:shift(b.min),max:shift(b.max)}))};
}
export function finishDiloBeat(q:{cast:DiloCast;pose:DiloPose;geometry:DiloGeometry;ground:NonNullable<ReturnType<typeof placeDilo>>;clock:number;arena:CombatArenaState}){
 const {cast,pose,geometry,ground,clock,arena}=q;cast.beat++;
 const points=(cast.move==='jab'?geometry.jab:geometry.edge).map(ground.shift);
 const stable=(i:number)=>Number.isFinite(ground.pads[i])&&ground.pads[i]>=.014&&ground.pads[i]<=.125;
 const opposite=pose.side<0?1:0;
 if(!cast.combat)return {hit:null,note:null,points};
 if(!stable(opposite)){return {hit:null,note:'反侧支足悬着，扇面失力',points};}
 const damage=cast.move==='snap'?42:cast.move==='cross'?61:cast.move==='finale'?49:cast.move==='slash'?41:31;
 const hit=resolveAnkyloMeshContact(arena,points,cast.hit,clock,damage,DILO_MOVES[cast.move].label);
 if(hit)cast.hit.add(hit.id);
 return {hit,note:hit?null:'扇缘／颚面未接触，空挥',points};
}
/** A real plate can spend the one screen interception, not grant global immunity. */
export function screenDiloBolt(s:CombatArenaState,cast:DiloCast,pose:DiloPose,points:readonly DiloPoint[],dt:number){
 if(cast.move!=='screen'||!pose.guard||cast.screenUsed)return null;
 const block=absorbAnkyloBolt(s,points,dt,{value:.25,cycle:0});
 if(block.id!==null)cast.screenUsed=true;
 return block.id;
}
