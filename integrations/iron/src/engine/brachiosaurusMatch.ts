import {resolveBrachioLine,resolveBrachioStrike,type CombatArenaState,type BrachioHit} from './cybertronCombatEngine';
import {validBrachioLock,type BrachioDrive,type BrachioForm,type BrachioGeometry,type BrachioLock,type BrachioMove,type BrachioPoint} from '../forge/brachiosaurusActions';
export type BrachioSight=BrachioLock&{aim:number;pitch:number};
export interface BrachioAction {
 move:BrachioMove;form:BrachioForm;high:boolean;side:-1|1;t:number;i:number;combat:boolean;
 x:number;z:number;yaw:number;aim:number;pitch:number;hit:Set<number>;
}
export const settleBrachioGeometry=(g:BrachioGeometry)=>{
 if(!Number.isFinite(g.floor))return null;
 const dy=.022-g.floor,shift=(p:BrachioPoint):BrachioPoint=>[p[0],p[1]+dy,p[2]];
 return {dy,touches:g.pads.filter(y=>Number.isFinite(y)&&y+dy<.14).length,
  hull:g.hull.filter(h=>Number.isFinite(h.min[0])).map(h=>({min:shift(h.min),max:shift(h.max)})),
  mouth:g.muzzle?{origin:shift(g.muzzle.origin),axis:g.muzzle.axis}:null,shift};
};
export function resolveBrachioBeat(args:{a:BrachioAction;g:BrachioGeometry;geometry:NonNullable<ReturnType<typeof settleBrachioGeometry>>;
 time:number;state:CombatArenaState;drive:BrachioDrive;lock:BrachioSight|null}){
 const {a,g,geometry,time,state,drive}=args;
 const {touches,mouth,shift}=geometry,minPads=a.form==='beast'?3:2;
 let lock=args.lock,hit:BrachioHit|null=null,status:string|null=null,line:{from:BrachioPoint;to:BrachioPoint}|null=null;
 const index=a.i++;
 if(a.move==='survey'){
  if(touches>=minPads&&(a.form==='beast'||mouth)){
   lock={form:a.form,high:a.high,x:drive.x,z:drive.z,heading:drive.yaw,expires:time+6,aim:a.aim,pitch:a.pitch,
    line:a.form==='robot'?mouth??undefined:undefined};
   status=a.form==='beast'?'柱脚与前颈就位 · T 可压线':'驻膝轨轴已实测 · 不自动追踪';
  }else status='接地见证不足，未建立定线';
 }else if(a.combat){
  const isLine=a.form==='robot'&&a.move!=='step',lockNeeded=a.move==='press'||a.move==='indexed';
  if(touches>=minPads&&(!lockNeeded||validBrachioLock(lock,a.form,a.high,drive,time))){
   if(isLine&&mouth){
    const l=lock?.line,live=mouth.axis;
    const same=!lockNeeded||l&&Math.hypot(...mouth.origin.map((x,i)=>x-l.origin[i]))<.38&&
     live[0]*l.axis[0]+live[1]*l.axis[1]+live[2]*l.axis[2]>.991;
    if(same){
     const length=a.move==='bump'?5.2:20;
     hit=resolveBrachioLine(state,mouth.origin,live,length,a.hit,time,a.move==='bump'?28:a.move==='indexed'?49:63);
     line={from:mouth.origin,to:hit?.point??mouth.origin.map((v,i)=>v+live[i]*length) as BrachioPoint};
    }
   }else if(!isLine){
    const points=(a.move==='step'?(a.side<0?g.left:g.right):g.head).map(shift);
    hit=resolveBrachioStrike(state,points,a.hit,time,a.move==='step'?25:a.move==='bump'?30:a.move==='indexed'?44:63);
   }
  }
  if(hit)a.hit.add(hit.id);
  else status=touches<minPads?'支撑尚未安定，没有出招':'未触及实体目标；没有伤害或充能';
  if(a.move==='press'||a.move==='indexed'&&index===1)lock=null;
 }
 return {hit,lock,status,line};
}
