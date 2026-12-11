import {resolveAnkyloMeshContact,type CombatArenaState} from './cybertronCombatEngine';
import {ANKYLO_MOVES,type AnkyloForm,type AnkyloSide,type AnkyloMove,type AnkyloDrive,type AnkyloGeometry,type AnkyloPose,type AnkyloPoint,type AnkyloPressure} from '../forge/ankylosaurusActions';
export interface AnkyloCast{move:AnkyloMove;form:AnkyloForm;side:AnkyloSide;low:boolean;origin:AnkyloDrive;
 charge:number;t:number;beat:number;combat:boolean;hit:Set<number>;}
export function placeAnkylo(g:AnkyloGeometry){
 if(!Number.isFinite(g.floor))return null;
 const y=.023-g.floor,shift=(p:AnkyloPoint):AnkyloPoint=>[p[0],p[1]+y,p[2]];
 // Enemy aim uses the first hull. Aim at the actual torso, not the swept club hanging out of the body.
 return {y,pads:g.pads.map(p=>p+y),shift,shell:[8,2,3,1,4,5,6,7,0].map(i=>g.shell[i]).filter(b=>Number.isFinite(b.min[0])).map(b=>({min:shift(b.min),max:shift(b.max)}))};
}
export function ankyloBand(c:AnkyloCast,p:AnkyloPose,g:AnkyloGeometry){
 if(c.move==='brace')return g.nose;
 if(c.move==='chisel'||c.move==='double'&&c.beat===2)return p.side<0?g.shoulderL:g.shoulderR;
 return g.knob;
}
export function finishAnkyloBeat(q:{cast:AnkyloCast;pose:AnkyloPose;geometry:AnkyloGeometry;ground:NonNullable<ReturnType<typeof placeAnkylo>>;
 t:number;arena:CombatArenaState;pressure:AnkyloPressure}){
 const {cast:c,pose:p,geometry:g,ground,t,arena}=q;
 const stable=(k:number)=>Number.isFinite(ground.pads[k])&&ground.pads[k]>=.014&&ground.pads[k]<=.11;
 let pressure=q.pressure,note:string|null=null,hit:ReturnType<typeof resolveAnkyloMeshContact>=null;
 c.beat++;
 if(c.move==='plant'){
  const native=c.form==='beast'?[0,1,2,3]:[2,3];
  if(native.every(stable)){
   pressure={value:1,cycle:pressure.cycle+1};note='落足受力 · 承架已储压';
  }else note='承足尚未对齐，未储压';
 }else if(c.combat){
  const families=ankyloBand(c,p,g),opposite=p.side<0?3:2;
  const footing=stable(opposite)&&(c.form==='robot'||(stable(0)||stable(1)));
  if(footing){
   const base=c.move==='ram'?51+Math.round(c.charge*9):c.move==='double'?45:c.move==='chisel'?37:29;
   hit=resolveAnkyloMeshContact(arena,families.map(ground.shift),c.hit,t,base,ANKYLO_MOVES[c.move].title);
   if(hit)c.hit.add(hit.id);
  }
  if(!hit)note=footing?'锤面／甲面未接触机身，没有区域伤害':'反侧承足不实，未传力';
 }
 return {pressure,note,hit};
}
/** Exact armor surface samples, a finite compressed system, no invulnerability or reflection. */
export function absorbAnkyloBolt(arena:CombatArenaState,plate:readonly AnkyloPoint[],dt:number,q:AnkyloPressure){
 if(!arena.active||q.value<.22||plate.length===0)return {pressure:q,id:null};
 const h=Math.max(0,Math.min(.07,dt)),eps=.048,eps2=eps*eps;
 for(const b of arena.bolts){
  if(!b.active)continue;
  const dx=b.vx*h,dy=b.vy*h,dz=b.vz*h,n=dx*dx+dy*dy+dz*dz;
  if(n<1e-10)continue;
  for(const p of plate){
   const xx=p[0]-b.x,yy=p[1]-b.y,zz=p[2]-b.z;
   const u=Math.max(0,Math.min(1,(xx*dx+yy*dy+zz*dz)/n));
   const n0=(xx-u*dx)**2+(yy-u*dy)**2+(zz-u*dz)**2;
   if(n0<=eps2){b.active=false;return {pressure:{...q,value:Math.max(0,q.value-.32)},id:b.id};}
  }
 }
 return {pressure:q,id:null};
}
