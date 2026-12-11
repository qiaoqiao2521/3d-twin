import type {FinisherCameraShot} from './nonHumanoidFinisherCamera';
type P=[number,number,number];
const ease=(t:number)=>{const x=Math.max(0,Math.min(1,t));return x*x*(3-2*x);};
const dot=(a:P,b:P)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
type WaterShot={heading:number;aspect:number;phase?:number;side?:-1|1;reduced?:boolean;manual?:boolean};
function waterBasis(v:WaterShot){
  const weight=v.phase===undefined||v.reduced?0:ease(v.phase/.27)*(1-ease((v.phase-.79)/.21));
  const side=v.side??-1,az=v.heading-.52+weight*(side*1.17+.52),base=.31+.06*(1-weight),flat=Math.sqrt(1-base*base);
  const unit:P=[Math.sin(az)*flat,base,Math.cos(az)*flat],up:P=[-Math.sin(az)*base,flat,-Math.cos(az)*base],
    right:P=[Math.cos(az),0,-Math.sin(az)];
  const lens=46-3*weight,tan=Math.tan(Math.PI*lens/360);
  return {weight,unit,up,right,lens,h:.78*tan*v.aspect,v:.70*tan};
}
/** Exactly the support directions needed by the 4 perspective side inequalities, not guessed arm padding. */
export function sharkWaterSupportDirections(s:WaterShot):P[]{
  if(s.manual||s.aspect<=0||!Number.isFinite(s.aspect))return [];
  const b=waterBasis(s);
  if(b.weight<=.015)return [];
  const exact=(u:P,a:P,k:number)=>u.map((x,i)=>x+k*a[i]) as P;
  return [b.right,exact([0,0,0],b.right,-1),b.up,exact([0,0,0],b.up,-1),b.unit,exact([0,0,0],b.unit,-1),
    exact(b.unit,b.right,1/b.h),exact(b.unit,b.right,-1/b.h),exact(b.unit,b.up,1/b.v),exact(b.unit,b.up,-1/b.v)];
}
export function sampleSharkWaterCamera(v:WaterShot&{center:P;anchors:readonly P[];hit?:P;precise?:readonly P[]}):FinisherCameraShot|null{
  if(v.manual||v.anchors.length<6||v.aspect<=0||
    ![...v.center,...v.anchors.flat(),v.heading,v.aspect,v.phase??0].every(Number.isFinite))return null;
  const b=waterBasis(v),{weight,unit,up,right,lens}=b;
  const list:P[]=[...v.anchors,v.center],extra:P[]=[];
  if(v.hit&&weight>.05)for(const y of [-.60,.60])extra.push([v.hit[0],v.hit[1]+y,v.hit[2]]);
  list.push(...extra);
  const precise=v.precise?.length===10&&v.precise.flat().every(Number.isFinite)?[...v.precise,v.center,...extra]:list;
  const mid=(dir:P,pts:readonly P[])=>{const q=pts.map(p=>dot(p,dir));return (Math.min(...q)+Math.max(...q))*.5;};
  const trim=(axis:P)=>mid(axis,list)*(1-weight)+mid(axis,precise)*weight;
  const x=trim(right), y=trim(up), z=trim(unit);
  const target=right.map((q,k)=>q*x+up[k]*y+unit[k]*z) as P;
  const fit=(pts:readonly P[])=>Math.max(7.0,...pts.map(p=>dot(p,unit)-z+
    Math.max(Math.abs(dot(p,right)-x)/b.h,Math.abs(dot(p,up)-y)/b.v)));
  const tight=fit(precise),wide=fit(list),distance=Math.max(tight,wide*(1-weight)+tight*weight);
  return {target,position:target.map((q,k)=>q+distance*unit[k]) as P,weight,fov:lens};
}
