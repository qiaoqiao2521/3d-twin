import type {ParaPoint,ParaForm} from './parasaurolophusActions';
export interface ParaCue{time:number;at:ParaPoint;point:ParaPoint;origin:ParaPoint;axis:ParaPoint;form:ParaForm;radius:number;}
const clip=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const normalize=(a:ParaPoint):ParaPoint=>{const l=Math.hypot(...a)||1;return a.map(v=>v/l) as ParaPoint;};
const cross=(a:ParaPoint,b:ParaPoint):ParaPoint=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a:ParaPoint,b:ParaPoint)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export function paraPortrait(c:ParaCue,body:readonly {min:ParaPoint;max:ParaPoint}[],now:number,aspect:number,manual:boolean,reduced:boolean){
 const t=now-c.time;if(t<0||t>1.07||manual||reduced||aspect<.49||aspect>.72||!body.length)return null;
 const v:ParaPoint[]=[c.origin,c.point,c.at];
 for(let i=0;i<8;i++)v.push(c.at.map((x,k)=>x+(i&(1<<k)?1:-1)*c.radius) as ParaPoint);
 for(const b of body)for(let i=0;i<8;i++)v.push(b.min.map((x,k)=>i&(1<<k)?b.max[k]:x) as ParaPoint);
 if(v.some(p=>!p.every(Number.isFinite)))return null;
 const l=c.form==='beast'?-1:1,flat=normalize([c.axis[0],0,c.axis[2]]);
 // Look obliquely down the travelling axis to use portrait height; a pure side view makes the cast tiny.
 const back=normalize([flat[0]*.68+flat[2]*l*.55,.59,flat[2]*.68-flat[0]*l*.55]);
 const side=normalize(cross([0,1,0],back)),up=cross(back,side);
 const projected=v.map(p=>[dot(p,side),dot(p,up),dot(p,back)]);
 const mid=[0,1,2].map(k=>.5*(Math.min(...projected.map(p=>p[k]))+Math.max(...projected.map(p=>p[k]))));
 const target=[0,1,2].map(k=>side[k]*mid[0]+up[k]*mid[1]+back[k]*mid[2]) as ParaPoint;
 const fov=c.form==='beast'?43:42,fr=Math.tan(fov*Math.PI/360);
 const dist=Math.max(4.6,...projected.map(p=>(p[2]-mid[2])+Math.max(Math.abs(p[0]-mid[0])/(aspect*fr),Math.abs(p[1]-mid[1])/fr)/.83));
 const eye=target.map((k,i)=>k+dist*back[i]) as ParaPoint;
 const w=clip(t/.20,0,1)*clip((1.07-t)/.27,0,1);
 return {eye,target,fov,dist,weight:w*.96};
}
