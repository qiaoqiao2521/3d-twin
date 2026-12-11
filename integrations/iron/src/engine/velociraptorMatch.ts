import {resolveRaptorMeshStrike,type CombatArenaState} from './cybertronCombatEngine';
import {RAPTOR_MOVES,type RaptorGeometry,type RaptorMark,type RaptorMove,type RaptorPose,type RaptorForm,type RaptorSide,type RaptorDrive,type RaptorPoint} from '../forge/velociraptorActions';

export interface RaptorCast {move:RaptorMove;form:RaptorForm;side:RaptorSide;front:boolean;t:number;beat:number;combat:boolean;
 origin:RaptorDrive;hit:Set<number>;marked:boolean}
export function placeRaptor(g:RaptorGeometry) {
 if(!Number.isFinite(g.floor))return null;
 const y=.022-g.floor,shift=(p:RaptorPoint):RaptorPoint=>[p[0],p[1]+y,p[2]];
 const pads=g.pads.map(n=>n+y),shell=g.shell.filter(h=>Number.isFinite(h.min[0])).map(h=>({min:shift(h.min),max:shift(h.max)}));
 return {y,pads,shift,shell};
}
export function resolveRaptorBeat(args:{cast:RaptorCast;world:RaptorDrive;pose:RaptorPose;geometry:RaptorGeometry;
 ground:NonNullable<ReturnType<typeof placeRaptor>>;clock:number;arena:CombatArenaState;mark:RaptorMark|null}) {
 const {cast,world,pose,geometry,ground,clock,arena}=args;
 const pad=(side:RaptorSide)=>ground.pads[side<0?0:1],stable=(side:RaptorSide)=>Number.isFinite(pad(side))&&pad(side)>=.014&&pad(side)<=.15;
 let mark=args.mark,hit:null|NonNullable<ReturnType<typeof resolveRaptorMeshStrike>>=null,hint:string|null=null;
 cast.beat++;
 if(cast.move==='register'){
  if(stable(-1)&&stable(1)){
   mark={form:cast.form,side:cast.side,front:cast.front,expires:clock+5.0,x:world.x,z:world.z,yaw:world.yaw};
   hint='两趾着地 · 已记当前切入侧，T 不自动追靶';
  }else hint='两座尚未压稳，不能记线';
 }else if(cast.combat){
  const targetSide=pose.side,other=targetSide===1?-1:1;
  const shape=targetSide<0?'edgeL':'edgeR';
  const points=cast.move==='low'&&cast.form==='beast'?geometry.face:
   cast.move==='cross'&&cast.form==='robot'?(targetSide<0?geometry.armL:geometry.armR):geometry[shape];
  if(stable(other)&&(cast.move!=='slice'&&cast.move!=='exchange'||cast.marked)){
   hit=resolveRaptorMeshStrike(arena,points.map(ground.shift),cast.hit,clock,
    cast.move==='slice'?61:cast.move==='exchange'?47:cast.move==='cross'?29:25,RAPTOR_MOVES[cast.move].name);
   if(hit)cast.hit.add(hit.id);
  }
  if(!hit)hint=!stable(other)?'支撑趾没有到位，不结算':'实刃未碰到机体';
  if(cast.move==='slice'||cast.move==='exchange'&&cast.beat===2)mark=null;
 }
 return {mark,hit,hint};
}
