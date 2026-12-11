import type {DiloForm,DiloPoint,DiloSide} from './dilophosaurusActions';
export interface DiloCue{time:number;at:DiloPoint;point:DiloPoint;form:DiloForm;yaw:number;side:DiloSide;kind:'snap'|'cross';radius:number;}
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(b,x));
const n=(a:DiloPoint):DiloPoint=>{const w=Math.hypot(...a)||1;return a.map(x=>x/w) as DiloPoint;};
const cross=(a:DiloPoint,b:DiloPoint):DiloPoint=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const d=(a:DiloPoint,b:DiloPoint)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export function diloPortrait(c:DiloCue,body:readonly {min:DiloPoint;max:DiloPoint}[],now:number,aspect:number,manual:boolean,reduced:boolean){
 const age=now-c.time,duration=c.kind==='cross'?1.04:.88;
 if(age<0||age>duration||manual||reduced||aspect<.49||aspect>.72||!body.length)return null;
 const pts:DiloPoint[]=[c.at,c.point];
 for(const b of body)for(let m=0;m<8;m++)pts.push(b.min.map((x,k)=>m&(1<<k)?b.max[k]:x) as DiloPoint);
 for(let i=0;i<8;i++)pts.push(c.at.map((v,k)=>v+(i&(1<<k)?1:-1)*c.radius) as DiloPoint);
 if(pts.some(p=>!p.every(Number.isFinite)))return null;
 // Frame somewhat down the sweep, not pure profile; late cross reads from above the opposite hinge.
 const a=c.yaw+c.side*(c.kind==='cross'?.62:.58);
 const back=n([Math.sin(a),c.kind==='cross'?.78:.54,Math.cos(a)]),side=n(cross([0,1,0],back)),up=cross(back,side);
 const ws=pts.map(p=>[d(p,side),d(p,up),d(p,back)]);
 const mid=[0,1,2].map(k=>.50*(Math.min(...ws.map(p=>p[k]))+Math.max(...ws.map(p=>p[k]))));
 const target=[0,1,2].map(i=>side[i]*mid[0]+up[i]*mid[1]+back[i]*mid[2]) as DiloPoint;
 const fov=c.form==='beast'?43:42,fr=Math.tan(fov*Math.PI/360);
 const dist=Math.max(4.3,...ws.map(p=>(p[2]-mid[2])+Math.max(Math.abs(p[0]-mid[0])/(aspect*fr),Math.abs(p[1]-mid[1])/fr)/.82));
 const eye=target.map((x,k)=>x+back[k]*dist) as DiloPoint;
 const weight=.963*clamp(age/.187,0,1)*clamp((duration-age)/.24,0,1);
 return {eye,target,dist,fov,weight};
}
