import {resolveSpinoMeshContact,type CombatArenaState} from './cybertronCombatEngine';
import {SPINO_MOVES,type SpinoForm,type SpinoSide,type SpinoMoor,type SpinoPoint,type SpinoMove,type SpinoGeometry,type SpinoPose,type SpinoDrive} from '../forge/spinosaurusActions';
export interface SpinoCast {move:SpinoMove;form:SpinoForm;side:SpinoSide;shoal:boolean;origin:SpinoDrive;
 t:number;beat:number;combat:boolean;moored:boolean;hit:Set<number>;}
export function placeSpino(g:SpinoGeometry){
 if(!Number.isFinite(g.floor))return null;
 const y=.024-g.floor,shift=(p:SpinoPoint):SpinoPoint=>[p[0],p[1]+y,p[2]];
 return {y,shift,pads:g.pads.map(p=>p+y),shell:g.shell.filter(h=>Number.isFinite(h.min[0])).map(h=>({min:shift(h.min),max:shift(h.max)}))};
}
export function finishSpinoBeat(q:{cast:SpinoCast;world:SpinoDrive;pose:SpinoPose;geometry:SpinoGeometry;
 ground:NonNullable<ReturnType<typeof placeSpino>>;clock:number;arena:CombatArenaState;mark:SpinoMoor|null}){
 const {cast:c,world:d,pose:p,geometry:g,ground,clock,arena}=q;
 const stable=(k:number)=>Number.isFinite(ground.pads[k])&&ground.pads[k]>=.012&&ground.pads[k]<.148;
 let mark=q.mark,note:string|null=null,hit:ReturnType<typeof resolveSpinoMeshContact>=null;
 c.beat++;
 if(c.move==='moor'){
  if(stable(0)&&stable(1)){
   mark={form:c.form,side:c.side,shallow:c.shoal,limit:clock+4.6,x:d.x,z:d.z,yaw:d.yaw};
   note='两套承力靴已定铰；回潮不改变你的选择';
  }else note='两脚承力未稳，不能定铰';
 }else if(c.combat){
  const t=c.move==='snap'?g.mouth:c.move==='shear'&&c.form==='beast'?(p.side<0?g.clawL:g.clawR)
   :c.form==='beast'?g.fluke:c.move==='flood'&&c.beat===2?g.fluke:g.mouth;
  if(stable(p.side<0?1:0)&&(c.move!=='ebb'&&c.move!=='flood'||c.moored)){
   hit=resolveSpinoMeshContact(arena,t.map(ground.shift),c.hit,clock,
    c.move==='ebb'?56:c.move==='flood'?47:c.move==='shear'?36:29,SPINO_MOVES[c.move].name);
   if(hit)c.hit.add(hit.id);
  }
  if(!hit)note='当前实件或支点未与目标对上';
  if(c.move==='ebb'||c.move==='flood'&&c.beat===2)mark=null;
 }
 return {hit,note,mark};
}
