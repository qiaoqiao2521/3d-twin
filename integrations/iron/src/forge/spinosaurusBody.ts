/** Mechanized sailback informed by fossil forms; transforms use the same drawn pieces. */
import {BufferGeometry,CatmullRomCurve3,Euler,Float32BufferAttribute,Matrix4,Quaternion,Vector3} from 'three';
import type {FullForgePartBlueprint} from './forgeAssembly514';
type P=FullForgePartBlueprint;
type V=[number,number,number];
type Rib=[x:number,y:number,width:number,height:number,z:number];
const shell=[[-.61,-.91],[.61,-.91],[1,-.42],[1,.33],[.59,.85],[-.59,.85],[-1,.33],[-1,-.42]];
function loft(rows:readonly Rib[]){
 const v:number[]=[],ix:number[]=[],uv:number[]=[];
 rows.forEach(([x,y,w,h,z],j)=>shell.forEach(([a,b],k)=>{v.push(x+a*w,y+b*h,z);uv.push(k/7,j/(rows.length-1));}));
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<8;i++){const a=j*8+i,b=j*8+(i+1)%8;ix.push(a,b,a+8,b,b+8,a+8);}
 const e=(rows.length-1)*8;for(let k=1;k<7;k++)ix.push(0,k+1,k,e,e+k,e+k+1);
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(v,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(ix);
 const a=g.toNonIndexed();g.dispose();a.computeVertexNormals();a.computeBoundingBox();a.computeBoundingSphere();return a;
}
const C=(z:number,w:number,h:number,y=0):Rib=>[0,y,w,h,z];
export function createSpinoGeometries(){
 return {
  spinoVertebra:loft([C(-.55,.32,.31),C(-.39,.55,.53),C(.08,.58,.54),C(.39,.56,.51),C(.55,.32,.33)]),
  spinoCranialRosette:loft([C(-.56,.40,.38),C(-.35,.57,.47),C(-.15,.43,.47,-.04),C(.14,.36,.41,-.10),C(.43,.57,.39,-.13),C(.57,.42,.30,-.09)]),
  spinoMandible:loft([C(-.56,.48,.55,.12),C(-.41,.59,.47,.02),C(-.11,.47,.43,-.045),C(.21,.37,.36,-.038),C(.48,.54,.33,.016),C(.58,.37,.24,.06)]),
  spinoSailPanel:loft([C(-.53,.23,.19,-.31),C(-.37,.35,.66,-.09),C(.15,.46,.84,.02),C(.47,.34,.58,.09),C(.56,.21,.28,-.04)]),
  spinoSailRib:loft([C(-.55,.44,.69,-.24),C(-.32,.56,.73,-.12),C(.30,.48,.70,.03),C(.56,.17,.38,.30)]),
  spinoReelCast:loft([C(-.54,.33,.38),C(-.37,.61,.53),C(-.16,.70,.66),C(.32,.66,.59),C(.54,.42,.31)]),
  spinoHydroFluke:loft([C(-.56,.27,.65,-.03),C(-.27,.36,.86,.07),C(.19,.37,.87,.03),C(.47,.24,.52,-.03),C(.58,.12,.22,-.06)]),
  spinoLanceLever:loft([C(-.54,.41,.36),C(-.34,.62,.49),C(.10,.64,.47),C(.43,.42,.31),C(.66,.13,.17,.04)]),
  spinoFoot:loft([C(-.55,.40,.38),C(-.30,.67,.47),C(.21,.57,.42),C(.46,.43,.29,.01),C(.63,.22,.14,.034)]),
  spinoTooth:loft([C(-.49,.69,.71),C(-.18,.63,.64,.10),C(.28,.39,.41,.11),C(.59,.035,.029,.22)]),
  spinoOptic:loft([C(-.045,.091,.048),C(-.02,.105,.053,.003),C(.031,.105,.047),C(.051,.071,.032)]),
  spinoHelm:loft([C(-.55,.34,.43),C(-.33,.60,.68),C(.14,.68,.66),C(.43,.62,.54),C(.56,.39,.27,-.07)]),
 };
}
const v=(p:V)=>new Vector3(...p),vec=(p:Vector3):V=>[p.x,p.y,p.z];
function chain(nodes:V[],n:number){
 const c=new CatmullRomCurve3(nodes.map(v),false,'centripetal');
 return Array.from({length:n},(_,i)=>{
  const t=i/(n-1),z=c.getTangentAt(t).normalize();
  const up=Math.abs(z.y)>.9?new Vector3(0,0,-1):new Vector3(0,1,0);
  const x=up.cross(z).normalize(),y=z.clone().cross(x);
  if(x.x<-.25){x.negate();y.negate();}
  return {c:c.getPointAt(t),x,y,z};
 });
}
type F=ReturnType<typeof chain>[number];
const p=(f:F,x=0,y=0,z=0)=>vec(f.c.clone().addScaledVector(f.x,x).addScaledVector(f.y,y).addScaledVector(f.z,z));
const e=(f:F):V=>{const a=new Euler().setFromRotationMatrix(new Matrix4().makeBasis(f.x,f.y,f.z));return [a.x,a.y,a.z];};
const plate:P['matKey']='spinoStormBlue',oxid:P['matKey']='spinoTideBrass',light:P['matKey']='brushedTitanium',dark:P['matKey']='darkGunmetal',inner:P['matKey']='hydraulicBrass';
const zero:V=[0,0,0];
const M=(src:P,g:P['geoKind'],mat:P['matKey'],s:V,a:V,b:V,ar:V=zero,br:V=zero):P=>({...src,geoKind:g,matKey:mat,baseScale:s,truckPos:a,mechaPos:b,truckRot:ar,mechaRot:br,window:[0,1],hingeArc:zero,spinRole:undefined});
const tA=chain([[0,2.13,-.73],[0,2.18,-1.46],[.03,2.03,-2.38],[.07,1.88,-3.57],[.08,1.91,-4.55],[.15,2.00,-5.24]],30);
// Both tools share one rear butt/fore grip; robot jaw becomes its wide head, the caudals the channelled shaft.
const tB=chain([[.47,3.12,-.42],[.64,3.29,.09],[.67,3.35,.80],[.68,3.34,1.21],[.66,3.34,1.61],[.69,3.36,2.01]],30);
const jA=chain([[0,2.66,.83],[0,2.90,1.20],[0,3.04,1.68],[0,2.91,2.22],[0,2.83,2.79],[0,2.81,3.42]],24);
const jB=chain([[.65,3.33,1.13],[.69,3.34,1.60],[.70,3.36,2.09],[.72,3.35,2.57],[.72,3.34,3.12]],24);
const aBody=chain([[0,2.13,-.92],[0,2.34,-.40],[0,2.55,.21],[0,2.58,.71],[0,2.66,1.05]],14);
const bBody=chain([[0,2.17,-.35],[0,2.58,-.29],[0,3.11,-.10],[0,3.63,.02],[0,4.13,.11]],14);
const helmA=chain([[0,2.52,.76],[0,2.64,1.07],[0,3.02,1.47],[0,3.03,1.69]],14);
const helmB=chain([[0,3.63,.16],[0,4.11,.13],[0,4.45,.33],[0,4.58,.39]],14);
const limbs=([-1,1] as const).map(s=>({
 a:chain([[s*.42,2.46,.77],[s*.61,2.28,.60],[s*.72,1.97,.61],[s*.73,1.77,.98],[s*.68,1.66,1.28]],24),
 b:chain([[s*.67,3.89,-.07],[s*.93,3.70,.22],[s*.96,3.38,.59],[s*.68,3.26,.97],[s>0?.71:.28,3.34,1.18]],24),
 aL:chain([[s*.51,2.15,-.54],[s*.68,1.76,-.11],[s*.77,1.40,.31],[s*.81,.66,-.44],[s*.86,.16,.03]],23),
 bL:chain([[s*.53,2.20,-.25],[s*.69,1.78,-.14],[s*.74,1.30,s>0?.32:-.12],[s*.79,.73,s>0?.37:-.55],[s*.86,.16,s>0?.45:-.28]],23),
}));
const kIndex=(x:string)=>+x.slice(x.lastIndexOf('_')+1);
export const SPINO_OPTICS=['SpinoSeaEmperorHelm_114','SpinoSeaEmperorHelm_115','SpinoSeaEmperorHelm_116','SpinoSeaEmperorHelm_117'] as const;
export const SPINO_LEGS=['ShinGreaveGuard_Spino_564','ShinGreaveGuard_Spino_565'] as const;
export const SPINO_SHAFT=['SpinoPaddleShaft_305','SpinoPaddleShaft_311','SpinoLowerJaw_355'] as const;
export function makeSpinosaurus(parts:readonly P[]):P[]{
 return parts.map(src=>{
  const n=src.name,i=kIndex(n),s=i%2?1:-1,j=Math.floor(i/2),l=limbs[i%2],a=Math.PI*2;
  if(/^Spino(JawVanguard|LowerJaw)_/.test(n)){
   if(i===354)return M(src,'spinoCranialRosette',plate,[.52,.41,1.32],[0,2.950,2.801],[.72,3.42,2.723]);
   if(i===355)return M(src,'spinoMandible',oxid,[.49,.37,1.24],[0,2.707,2.822],[.712,3.245,2.735]);
   const f=Math.min(23,Math.floor(i/15)),k=i%15,A=jA[f],B=jB[f],u=f/23,ph=(k-1)*a/14;
   const lower=n.startsWith('SpinoLowerJaw_'), y=lower?-.121+Math.min(0,Math.sin(ph))*.16:Math.sin(ph)*.155;
   if(k===0)return M(src,'spinoVertebra',dark,[.36,.39,.34],p(A,0,Math.max(y,-.07)),p(B,0,y),e(A),e(B));
   const tooth=k===3||k===4||k===8;
   const x=Math.cos(ph)*(.29-(u*.112)+(u>.82?.038:0));
   return M(src,tooth?'spinoTooth':k===6?'spinoReelCast':'spinoCranialRosette',
     tooth?light:k===6&&f%3===0?oxid:lower?dark:plate,tooth?[.22,.22,.265]:[.227,.235,.34],
     p(A,x,y),p(B,x*.82,y),tooth?[lower?-1.33:1.24,s*.16,0]:e(A),tooth?[.18,s*.21,s*.12]:e(B));
  }
  if(n.startsWith('SpinoReaperFireWing_')){
   const f=Math.floor(j/10),k=j%10,t=f/20;
   const h=.39+2.28*Math.sin(Math.PI*t)**.84*(.85+.25*(1-t));
   const z=1.10-2.38*t,baseY=2.57-.25*t;
   const bX=s*(.43+.96*t),bY=3.78+1.89*t-.94*t*t,bZ=-.12-.65*t;
   const y=baseY+h*k/9,x=s*(.046+.036*Math.sin(k/9*Math.PI));
   // Three real shapes per row: bolted keel, thin warm sail infill, then the exposed structural spine.
   const full=k===1||k===3||k===5||k===7;
   return M(src,k===0?'spinoReelCast':full?'spinoSailPanel':k===8?'spinoSailRib':'spinoVertebra',
    k===0?inner:full?(f%7===0?light:oxid):k===8?light:plate,
    k===0?[.34,.38,.38]:full?[.22,.44,.36]:[.22,.36,.28],
    [x,y,z], [bX+s*(k/9)*.51,bY-(k/9)*.55,bZ-(k/9)*.09], [0,0,s*.06],[-.23,s*.31,s*-.72]);
  }
  if(n.startsWith('SpinoPaddleShaft_')){
   const f=Math.floor(i/12),k=i%12,t=f/29,A=tA[f],B=tB[f],h=(.19+.5*Math.sin(t*Math.PI)**.89)*(1-.65*t);
   if(k===0)return M(src,'spinoVertebra',dark,[.39,.40,.345],p(A),p(B),e(A),e(B));
   const ph=(k-1)*a/11,d=Math.sin(ph),c=Math.cos(ph),fin=Math.abs(d)>.52;
   return M(src,fin?'spinoHydroFluke':k===2?'spinoReelCast':'spinoVertebra',
    fin?(k===3||k===8?oxid:plate):k===2&&f%5===0?light:dark,
    fin?[.22,.29+Math.abs(d)*.42*(1-t*.41),.37]:[.22,.24,.34],
    p(A,c*(.16-.09*t),d*h),p(B,c*.17,d*(.095+.093*t)),e(A),e(B));
  }
  if(n.startsWith('SpinoBarbedArm_')){
   const f=Math.floor(j/10),k=j%10,A=l.a[f],B=l.b[f],ph=(k-1)*a/9;
   if(j>232&&j<236){
    const u=j-234;
    return M(src,'spinoTooth',light,[.25,.26,.42],[s*(.70+.11*u),1.53+.038*Math.abs(u),1.23+.041*(1-Math.abs(u))],
      [s*(.60+.07*u),3.28,1.13+.031*(1-Math.abs(u))],[.61,s*.19*u,0],[-.36,.22*u,0]);
   }
   if(k===0)return M(src,'spinoVertebra',dark,[.25,.29,.30],p(A),p(B),e(A),e(B));
   const rim=Math.cos(ph),d=Math.sin(ph),hinge=f%7===2&&k===2;
   return M(src,hinge?'spinoReelCast':k===6?'spinoLanceLever':'spinoVertebra',hinge?light:k===6?oxid:plate,[.235,.265,.28],
    p(A,.12*rim,.132*d),p(B,.127*rim,.155*d),e(A),e(B));
  }
  if(n.startsWith('SpinoWaterCooledChest_')){
   const f=Math.min(13,Math.floor(i/15)),k=i%15,A=aBody[f],B=bBody[f],t=f/13,ph=(k-1)*a/14;
   if(k===0)return M(src,'spinoVertebra',dark,[.95,.65,.47],p(A),p(B),e(A),e(B));
   const panel=k===3||k===6||k===8;const r=.49+.12*Math.sin(Math.PI*t);
   return M(src,panel?'spinoReelCast':'spinoVertebra',panel&&f%4===0?oxid:panel?plate:dark,
    panel?[.41,.43,.435]:[.25,.24,.34],p(A,Math.cos(ph)*r,Math.sin(ph)*.37),
    p(B,Math.cos(ph)*(r+.12*t),Math.sin(ph)*.38),e(A),e(B));
  }
  if(/^SpinoTyrantThigh_|^ShinGreaveGuard_Spino_/.test(n)){
   const o=j-106,f=Math.min(22,Math.floor(o/8)),k=o%8,A=l.aL[f],B=l.bL[f],phi=(k-1)*a/7;
   if(f>=21){
    const heel=f===21;
    const spread=k===0?0:k<=4?(k-2.5)*.153:(k-6)*.149;
    const z=heel?-.155:k<=4?.16+(k===2||k===3?.085:0):-.01;
    const y=heel?.254:k===0?.13:k<=4?.104:.268;
    const sc:V=heel?[k===0?.62:.275,.40,k===0?.68:.48]:k===0?[.62,.69,.68]:k<=4?[.25,.54,.58]:[.28,.33,.36];
    return M(src,k===0||!heel&&k<=4?'spinoFoot':k===6?'spinoReelCast':'spinoVertebra',k===0?dark:k===2||k===6?light:k===3?oxid:plate,sc,
      [s*.86+spread,y,z],[s*.86+spread,y,z+(s>0?.39:-.34)],[0,spread*.19,0],[0,spread*.19,0]);
   }
   if(k===0)return M(src,'spinoVertebra',dark,[.38,.43,.38],p(A),p(B),e(A),e(B));
   return M(src,k===3?'spinoReelCast':'spinoVertebra', k===3&&f%5===1?oxid:k===6?light:plate,[.26,.284,.33],
    p(A,Math.cos(phi)*.21,Math.sin(phi)*.20),p(B,Math.cos(phi)*.23,Math.sin(phi)*.22),e(A),e(B));
  }
  if(i===114||i===115){
   return M(src,'spinoOptic','opticCyan',[1.02,1.05,.99],[s*.476,3.183,1.857],[s*.213,4.555,.841],
    [0,s*.88,0],[0,s*.28,s*.10]);
  }
  if(i===116||i===117){
   // Inner readout hardware travels under the armored lower brow; not an alternate face.
   return M(src,'spinoOptic','heatBluedTitanium',[.72,.61,.72],[s*.207,2.899,1.102],
    [s*.108,4.429,.61],[.07,s*.81,0],[0,s*.21,0]);
  }
  if(i===228)return M(src,'spinoHelm',dark,[.558,.54,.68],[0,3.012,1.579],[0,4.55,.349],[-.12,0,0],[-.18,0,0]);
  if(i===229)return M(src,'spinoMandible',oxid,[.43,.39,.43],[0,2.838,1.69],[0,4.365,.609]);
  if(i===270||i===271)return M(src,'spinoCranialRosette',light,[.26,.265,.39],
   [s*.350,3.266,1.631],[s*.209,4.635,.621],[.43,s*.30,s*.24],[.36,s*.26,s*.34]);
  if(i===272||i===273)return M(src,'spinoReelCast',plate,[.33,.29,.43],
   [s*.349,3.081,1.712],[s*.219,4.503,.631],[-.28,s*.49,s*.07],[.13,s*.24,-s*.25]);
  const f=Math.min(13,Math.floor(i/20)),k=i%20,ph=(k-1)*a/19,A=helmA[f],B=helmB[f],u=f/13;
  return M(src,k===0?'spinoVertebra':k===2&&u>.76?'spinoHelm':'spinoReelCast',
   k===0?dark:k%7===2?oxid:k%5===1?light:plate,[.257,.262,.29],
    p(A,Math.cos(ph)*(.21-.05*u),Math.sin(ph)*.21),
    p(B,Math.cos(ph)*(.24-.047*u),Math.sin(ph)*(.23-.056*u)),e(A),e(B));
 });
}
const e1=new Euler(),e2=new Euler(),qa=new Quaternion(),qb=new Quaternion();
export function foldSpino(part:P,u:number,pos:V,rot:V){
 const t=u*u*(3-2*u);
 for(let k=0;k<3;k++)pos[k]=part.truckPos[k]+t*(part.mechaPos[k]-part.truckPos[k]);
 qa.setFromEuler(e1.set(...part.truckRot)).slerp(qb.setFromEuler(e2.set(...part.mechaRot)),t);e1.setFromQuaternion(qa);
 rot[0]=e1.x;rot[1]=e1.y;rot[2]=e1.z;return t;
}
