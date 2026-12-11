import type {PteraPoint,PteraForm,PteraSide} from './pteranodonActions';
export interface PteraCue {time:number;at:PteraPoint;point:PteraPoint;form:PteraForm;yaw:number;side:PteraSide;radius:number;}
const s=(x:number)=>Math.max(0,Math.min(1,x));
const dot=(a:PteraPoint,b:PteraPoint)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const cross=(a:PteraPoint,b:PteraPoint):PteraPoint=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=(a:PteraPoint)=>a.map(p=>p/(Math.hypot(...a)||1)) as PteraPoint;
export function pteraPortrait(c:PteraCue,body:readonly {min:PteraPoint;max:PteraPoint}[],now:number,aspect:number,manual:boolean,reduced:boolean){
 const age=now-c.time;
 if(age<0||age>1.00||manual||reduced||aspect<.49||aspect>.72||!body.length)return null;
 const pts:PteraPoint[]=[c.at,c.point],push=(a:PteraPoint,b:PteraPoint)=>{
  for(let mask=0;mask<8;mask++)pts.push(a.map((x,k)=>mask&(1<<k)?b[k]:x) as PteraPoint);
 };
 for(const b of body)push(b.min,b.max);
 push(c.at.map(x=>x-c.radius) as PteraPoint,c.at.map(x=>x+c.radius) as PteraPoint);
 if(pts.some(p=>!p.every(Number.isFinite)))return null;
 const a=c.yaw+Math.PI*(c.form==='beast'?.61:.29)*c.side,back=norm([Math.sin(a),c.form==='beast'?.63:.35,Math.cos(a)]);
 const right=norm(cross([0,1,0],back)),up=cross(back,right),w=pts.map(p=>[dot(p,right),dot(p,up),dot(p,back)]);
 const mid=[0,1,2].map(k=>.5*(Math.min(...w.map(v=>v[k]))+Math.max(...w.map(v=>v[k]))));
 const target=mid.map((_,k)=>mid[0]*right[k]+mid[1]*up[k]+mid[2]*back[k]) as PteraPoint;
 const fov=c.form==='beast'?41:43,k=Math.tan(fov*Math.PI/360);
 const dist=Math.max(4.1,...w.map(v=>v[2]-mid[2]+Math.max(Math.abs(v[0]-mid[0])/(aspect*k),Math.abs(v[1]-mid[1])/k)/.84));
 const eye=target.map((x,i)=>x+back[i]*dist) as PteraPoint;
 return {target,eye,dist,fov,weight:.961*s(age/.20)*s((1-age)/.25)};
}
