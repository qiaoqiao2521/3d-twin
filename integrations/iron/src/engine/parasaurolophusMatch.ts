import {resolveParaSoundfront,resolveAnkyloMeshContact,type CombatArenaState} from './cybertronCombatEngine';
import {PARA_MOVES,paraTune,type ParaDrive,type ParaForm,type ParaGeometry,type ParaMove,type ParaPoint,type ParaPose,type ParaRegister,type ParaTune} from '../forge/parasaurolophusActions';
export interface ParaCast{move:ParaMove;form:ParaForm;register:ParaRegister;side:number;origin:ParaDrive;time:number;beat:number;combat:boolean;hit:Set<number>;}
export interface ParaEmitter{origin:ParaPoint;axis:ParaPoint;radius:number;}
export interface ParaWave extends ParaEmitter{band:ParaRegister;at:number;age:number;distance:number;max:number;speed:number;fan:number;damage:number;used:Set<number>;stage:number;form:ParaForm;}
type Touch=Extract<NonNullable<ReturnType<typeof resolveParaSoundfront>>,{blocked:false}>;
const center=(p:readonly ParaPoint[]):ParaPoint=>{
 const sum=p.reduce<ParaPoint>((a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],[0,0,0]);
 return sum.map(v=>v/p.length) as ParaPoint;
};
const dir=(p:ParaPoint):ParaPoint=>{const l=Math.hypot(...p);return p.map(v=>l>1e-8?v/l:0) as ParaPoint;};
const cross=(a:ParaPoint,b:ParaPoint):ParaPoint=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function dot(a:ParaPoint,b:ParaPoint){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
const offset=(a:ParaPoint,b:ParaPoint,k:number):ParaPoint=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
export function placePara(g:ParaGeometry){
 if(!Number.isFinite(g.floor))return null;
 const y=.023-g.floor,shift=(p:ParaPoint):ParaPoint=>[p[0],p[1]+y,p[2]];
 return {y,shift,pads:g.pads.map(p=>p+y),shell:g.shell.filter(b=>Number.isFinite(b.min[0])).map(b=>({min:shift(b.min),max:shift(b.max)}))};
}
export function measureParaEmitter(front:readonly ParaPoint[],back:readonly ParaPoint[]):ParaEmitter|null{
 if(front.length<36||back.length<36)return null;
 const origin=center(front),b=center(back),axis=dir(offset(origin,b,-1));
 if(!axis.every(Number.isFinite)||Math.hypot(...axis)<.98||Math.hypot(...offset(origin,b,-1))<.017)return null;
 const all=front.map(p=>{const v=offset(p,origin,-1),d=dot(v,axis);return Math.hypot(...offset(v,axis,-d));}).sort((a,b)=>a-b);
 // Use the rings' inner quartile, not outer trim spikes or emitter bounding circle.
 const radius=all[Math.floor(all.length*.30)];
 if(!Number.isFinite(radius)||radius<.075||radius>.95)return null;
 return {origin,axis,radius};
}
export function startParaWave(e:ParaEmitter,reg:ParaRegister,t:number,stage:number,form:ParaForm,shared=new Set<number>()):ParaWave{
 return {...e,band:reg,at:t,age:0,distance:0,max:reg==='open'?4.8:8.25,speed:reg==='open'?7.8:11.6,
 fan:reg==='open'?.28:.094,damage:stage===0?(reg==='open'?46:53):(reg==='open'?45:51),used:shared,stage,form};
}
export const paraWaveRadius=(w:ParaWave,d:number)=>w.radius*.66+w.fan*Math.max(0,d);
export function marchParaWave(arena:CombatArenaState,w:ParaWave,clock:number,dt:number):{hit:Touch|null;done:boolean}{
 if(!arena.active||!Number.isFinite(clock)||w.distance>=w.max)return {hit:null,done:true};
 const end=Math.min(w.max,w.distance+Math.max(0,Math.min(.07,dt))*w.speed);
 const a=w.axis,side=dir(cross([0,1,0],a)),up=dir(cross(a,side));
 const points:ParaPoint[]=[];const start=Math.max(0,w.distance-.045);
 for(const d of [start,.5*(start+end),end]){
   const center=offset(w.origin,a,d),r=paraWaveRadius(w,d);
   if(center[1]>.035)points.push(center);
   for(const dr of [.48,1])for(let j=0;j<12;j++){
     const theta=j*Math.PI/6;
     const p=offset(offset(center,side,r*dr*Math.cos(theta)),up,r*dr*Math.sin(theta));
     if(p[1]>.035)points.push(p);
   }
 }
 w.distance=end;w.age+=dt;
 const hit=resolveParaSoundfront(arena,points,w.origin,w.axis,w.used,clock,w.damage,w.band==='open'?'开瓣实际前锋':'束瓣实际前锋');
 if(hit){if(hit.blocked===true)return {hit:null,done:true};w.used.add(hit.id);return {hit,done:true};}
 return {hit:null,done:end>=w.max};
}
export function finishParaBeat(q:{cast:ParaCast;pose:ParaPose;geometry:ParaGeometry;ground:NonNullable<ReturnType<typeof placePara>>;clock:number;arena:CombatArenaState}){
 const {cast:c,pose:p,geometry:g,ground,clock,arena}=q;
 c.beat++;
 const good=(i:number)=>Number.isFinite(ground.pads[i])&&ground.pads[i]>=.012&&ground.pads[i]<=.118;
 const supported=c.form==='beast'?good(2)&&good(3)&&(good(0)||good(1)):good(2)||good(3);
 let tune:ParaTune|null=null,wave:ParaWave|null=null,note:string|null=null;
 let touch:ReturnType<typeof resolveAnkyloMeshContact>=null;
 if(c.move==='listen'||c.move==='call'||c.move==='counterpoint'){
   const e=measureParaEmitter(g.front.map(ground.shift),g.back.map(ground.shift));
   if(!e||!supported){note='冠口与足架未稳，未形成声路';}
   else if(c.move==='listen'){
     tune=paraTune(c.register,clock);note=c.register==='open'?'短腔对拍 · 0.27 秒后可应答':'长腔对拍 · 等 0.84 秒起振';
   }else if(c.combat&&c.move==='call'){
     wave=startParaWave(e,p.register,clock,0,c.form);note='冠口出波 · 等真实前锋遇靶';
   }else if(c.combat){
     wave=startParaWave(e,p.register,clock,c.beat,c.form,c.hit);note=c.beat===1?'第一寄存器出波':'换管后发第二前锋';
   }
 }else if(c.combat){
   const supports=[0,1,2,3].filter(good),opposite=p.side<0?1:0;
   const braced=c.form==='beast'?supports.length>=2&&(good(opposite)||good(opposite+2)):supports.some(k=>k>=2);
   if(!braced)return {tune,wave,note:'切拍时对侧没有支撑',touch};
   const nudge=c.move==='nudge',surface=(nudge?g.nudge:g.sweep).map(ground.shift);
   touch=resolveAnkyloMeshContact(arena,surface,c.hit,clock,nudge?29:39,PARA_MOVES[c.move].label);
   if(touch)c.hit.add(touch.id);else note='着力面没碰到目标';
 }
 return {tune,wave,note,touch};
}
