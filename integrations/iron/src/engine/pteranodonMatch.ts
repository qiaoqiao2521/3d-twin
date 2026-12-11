import {absorbAnkyloBolt} from './ankylosaurusMatch';
import {resolveAnkyloMeshContact,type CombatArenaState} from './cybertronCombatEngine';
import {PTERA_MOVES,type PteraForm,type PteraGeometry,type PteraMove,type PteraPoint,type PteraPose,type PteraSide} from '../forge/pteranodonActions';
export interface PteraCast{move:PteraMove;form:PteraForm;side:PteraSide;time:number;beat:number;battle:boolean;guardUsed:boolean;hit:Set<number>;}
export function placePtera(g:PteraGeometry,alt:number){
 if(!Number.isFinite(g.floor)||!Number.isFinite(alt))return null;
 const y=.023+Math.max(0,alt)-g.floor,shift=(p:PteraPoint):PteraPoint=>[p[0],p[1]+y,p[2]];
 return {y,pads:g.pads.map(p=>p+y),shift,shell:g.shell.filter(b=>Number.isFinite(b.min[0])).map(b=>({min:shift(b.min),max:shift(b.max)}))};
}
export type PteraGround=NonNullable<ReturnType<typeof placePtera>>;
export interface PteraPulse{from:PteraPoint;axis:PteraPoint;travel:number;range:number;speed:number;damage:number;kind:PteraMove;side:PteraSide;
 yaw:number;excluded:Set<number>;present:PteraPoint;previous:PteraPoint;}
type Strike=NonNullable<ReturnType<typeof resolveAnkyloMeshContact>>;
export interface PteraImpact{hit:Strike;kind:PteraMove;side:PteraSide;yaw:number;}
const add=(a:PteraPoint,b:PteraPoint,u:number):PteraPoint=>[a[0]+b[0]*u,a[1]+b[1]*u,a[2]+b[2]*u];
export function pteraBeat(s:CombatArenaState,c:PteraCast,p:PteraPose,g:PteraGeometry,ground:PteraGround,clock:number,yaw:number){
 c.beat++;
 let impact:PteraImpact|null=null,pulse:PteraPulse|null=null;
 if(!c.battle)return {impact,pulse,note:null};
 if((c.move==='pass'||c.move==='finale')&&p.alt<.15)return {impact,pulse,note:'贴地过低，停在安全落足'};
 if(p.band==='bow'){
  const [a,b]=g.aperture;
  if(!a||!b)return {impact,pulse,note:'实体出弦口未就绪'};
  const from=ground.shift(a),tip=ground.shift(b),d=tip.map((x,i)=>x-from[i]),len=Math.hypot(...d);
  if(!Number.isFinite(len)||len<.52)return {impact,pulse,note:'实体导弦轴未就绪'};
  const axis=d.map(v=>v/len) as PteraPoint,r=c.move==='peck'?4.1:c.move==='finale'?7.8:8.8;
  pulse={from,axis,travel:0,range:r,speed:c.move==='peck'?19:23,damage:c.move==='peck'?31:c.move==='pass'?61:49,
   kind:c.move,side:p.side,yaw,excluded:c.hit,previous:from,present:from};
  return {impact,pulse,note:null};
 }
 const damage=c.move==='peck'?31:c.move==='pass'?64:c.move==='finale'?52:41;
 const shape=g.touch.map(ground.shift),h=resolveAnkyloMeshContact(s,shape,c.hit,clock,damage,PTERA_MOVES[c.move].label);
 if(h){c.hit.add(h.id);impact={hit:h,kind:c.move,side:p.side,yaw};}
 return {impact,pulse,note:impact?null:'真喙／翼缘没有触壳'};
}
export function stepPteraPulse(s:CombatArenaState,p:PteraPulse,dt:number,now:number){
 if(!Number.isFinite(dt)||dt<0)return {done:true,impact:null};
 const n=Math.min(p.range,p.travel+Math.min(.0667,dt)*p.speed),div=Math.max(1,Math.ceil((n-p.travel)/.052));
 const points:PteraPoint[]=[];let floor=false;
 p.previous=p.present;
 for(let i=1;i<=div;i++){
  const v=add(p.from,p.axis,p.travel+(n-p.travel)*i/div);
  if(v[1]<.08){floor=true;break;}
  points.push(v);
 }
 p.travel=n;p.present=points.at(-1)??p.present;
 // Clock advances from the actual bow, no steering, cached opponent, invisible long-range windows, or auto hits.
 for(const v of points){
  const h=resolveAnkyloMeshContact(s,[v],p.excluded,now,p.damage,PTERA_MOVES[p.kind].label);
  if(h){p.excluded.add(h.id);p.present=v;return {done:true,impact:{hit:h,kind:p.kind,side:p.side,yaw:p.yaw}};}
 }
 return {done:floor||n>=p.range,impact:null};
}
export function pteraCover(s:CombatArenaState,c:PteraCast,p:PteraPose,points:readonly PteraPoint[],dt:number){
 if(c.move!=='cover'||!p.guard||c.guardUsed)return null;
 const e=absorbAnkyloBolt(s,points,dt,{value:.23,cycle:0});
 if(e.id!==null)c.guardUsed=true;
 return e.id;
}
