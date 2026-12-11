// Original Pteranodon wing membrane, rear crest and role-local fantasy bow.
import {BufferGeometry,CatmullRomCurve3,Euler,Float32BufferAttribute,Matrix4,Quaternion,Vector3} from 'three';
import type {FullForgePartBlueprint} from './forgeAssembly514';
type P=FullForgePartBlueprint;
type V=[number,number,number];
type Ring=[z:number,w:number,h:number,y:number];
const outline=[[-.58,-1],[.58,-1],[.92,-.56],[.98,.26],[.62,.88],[-.62,.88],[-.98,.26],[-.92,-.56]];
function loft(r:Ring[]){
 const p:number[]=[],uv:number[]=[],ix:number[]=[];
 r.forEach(([z,w,h,y],j)=>outline.forEach(([a,b],k)=>{p.push(w*a,y+h*b,z);uv.push(k/7,j/(r.length-1));}));
 for(let j=0;j<r.length-1;j++)for(let k=0;k<8;k++){const a=j*8+k,b=j*8+(k+1)%8;ix.push(a,b,a+8,b,b+8,a+8);}
 for(let k=1;k<7;k++){const e=(r.length-1)*8;ix.push(0,k+1,k,e,e+k,e+k+1);}
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(ix);
 const n=g.toNonIndexed();g.dispose();n.computeVertexNormals();n.computeBoundingBox();n.computeBoundingSphere();return n;
}
const r=(z:number,w:number,h:number,y=0):Ring=>[z,w,h,y];
export function createPteraGeometries(){return {
 ptMembrane:loft([r(-.60,.48,.085),r(-.44,.66,.111,.045),r(.11,.73,.108,.045),r(.43,.66,.08,.007),r(.59,.48,.045,-.01)]),
 ptWingBone:loft([r(-.58,.41,.30),r(-.31,.48,.42),r(.18,.49,.36),r(.52,.35,.26)]),
 ptShell:loft([r(-.59,.49,.25),r(-.30,.69,.45,.021),r(.14,.71,.46),r(.46,.64,.30),r(.59,.45,.14,-.046)]),
 ptBeak:loft([r(-.58,.65,.24,.02),r(-.32,.63,.27,.025),r(.03,.56,.23),r(.36,.41,.16,-.03),r(.62,.141,.068,-.042)]),
 ptCoating:loft([r(-.58,.63,.20),r(-.32,.72,.44),r(.20,.59,.48,.04),r(.51,.39,.22,-.033)]),
 ptRearKeel:loft([r(-.52,.35,.21),r(-.36,.46,.44),r(-.05,.50,.52,.08),r(.29,.36,.36,.067),r(.57,.17,.13)]),
 ptCuff:loft([r(-.59,.43,.32),r(-.32,.59,.45),r(.19,.55,.50),r(.52,.46,.27)]),
 ptTip:loft([r(-.62,.44,.21),r(-.30,.49,.37),r(.04,.45,.35),r(.34,.33,.23),r(.61,.075,.082,-.14)]),
 ptFoot:loft([r(-.56,.44,.36),r(-.32,.60,.48),r(.12,.59,.38),r(.40,.50,.30,-.04),r(.62,.32,.22,-.055)]),
 ptLens:loft([r(-.065,.083,.035),r(-.038,.109,.061),r(.029,.102,.051),r(.071,.075,.044)]),
 ptBow:loft([r(-.58,.34,.22),r(-.30,.48,.33),r(.15,.48,.30),r(.48,.38,.20),r(.59,.22,.14)]),
 ptNock:loft([r(-.57,.44,.30),r(-.31,.54,.37),r(.18,.45,.35),r(.51,.30,.22)]),
};}
const v=(a:V)=>new Vector3(...a);
function path(pts:V[],n:number){
 const c=new CatmullRomCurve3(pts.map(v),false,'centripetal');
 return Array.from({length:n},(_,i)=>{
  const u=i/(n-1),z=c.getTangentAt(u).normalize();
  const x=(Math.abs(z.y)>.94?new Vector3(0,0,-1):new Vector3(0,1,0)).cross(z).normalize(),y=z.clone().cross(x);
  if(x.x<-.25){x.negate();y.negate();}
  return {p:c.getPointAt(u),x,y,z};
 });
}
type F=ReturnType<typeof path>[number];
const at=(q:F,x=0,y=0,z=0):V=>q.p.clone().addScaledVector(q.x,x).addScaledVector(q.y,y).addScaledVector(q.z,z).toArray();
const turn=(f:F):V=>new Euler().setFromRotationMatrix(new Matrix4().makeBasis(f.x,f.y,f.z)).toArray().slice(0,3) as V;
const origin:V=[0,0,0], shell:P['matKey']='ptOxide', mem:P['matKey']='ptWingcloth', warm:P['matKey']='ptBrassSheath';
const steel:P['matKey']='brushedTitanium', aqua:P['matKey']='opticCyan', dark:P['matKey']='carbonStealth';
const part=(p:P,g:P['geoKind'],m:P['matKey'],scale:V,A:V,B:V,ar:V=origin,br:V=origin):P=>({...p,geoKind:g,matKey:m,baseScale:scale,truckPos:A,mechaPos:B,truckRot:ar,mechaRot:br,hingeArc:origin,window:[0,1],spinRole:undefined});
const id=(s:string)=>+s.slice(s.lastIndexOf('_')+1),c=(u:number)=>Math.max(0,Math.min(1,u));
export const PTERA_SOLES=['ShinGreaveGuard_Ptera_560','ShinGreaveGuard_Ptera_561'] as const;
export const PTERA_EYES=['PteraSkyArcherHelm_128','PteraSkyArcherHelm_129'] as const;
export const PTERA_NOCK='PteraPlasmaArrow_88',PTERA_GUIDE='PteraPlasmaArrow_166';
export const PT_BOW_PIVOT:V=[-.89,2.56,.97],PT_HEAD_DOCK:V=[0,2.02,.56];
export const ptWingRoot=(s:number):V=>[s*.33,1.89,.26];
const A=path([[0,1.55,-.85],[0,1.66,-.52],[0,1.70,-.15],[0,1.81,.31],[0,1.96,.57],[0,2.08,.67]],21);
const B=path([[0,1.57,-.06],[0,1.85,-.15],[0,2.15,-.13],[0,2.47,.023],[0,2.76,.14],[0,3.14,.23],[0,3.55,.35]],21);
const H=path([[0,1.99,.50],[0,2.21,.67],[0,2.42,.89],[0,2.45,1.10],[0,2.397,1.30],[0,2.36,1.48]],20);
const C=path([[0,2.96,.25],[0,3.18,.30],[0,3.38,.37],[0,3.53,.44],[0,3.63,.60],[0,3.67,.72]],20);
const sides=([-1,1] as const).map(s=>({
 spar:path([[s*.27,1.90,.24],[s*.71,1.94,.28],[s*1.17,1.98,.37],[s*1.77,2.01,.56],[s*2.21,2.05,.57],[s*2.73,2.09,.41],[s*3.30,2.14,.20],[s*3.95,2.17,-.30]],33),
 cloak:path(s>0?[[.22,2.83,.17],[.61,2.74,.09],[.81,2.54,-.16],[.99,2.28,-.32],[1.056,1.94,-.50],[1.18,1.61,-.78],[1.27,1.44,-1.06]]:
  [[-.29,2.68,.19],[-.59,2.65,.19],[-.78,2.54,.14],[-.87,2.37,-.15],[-.91,2.25,-.34],[-.93,2.12,-.57]],33),
 wingSpine:path([[s*.29,1.78,.15],[s*.85,1.95,.26],[s*1.51,1.99,.49],[s*2.18,2.02,.54],[s*2.79,2.075,.33],[s*3.50,2.13,-.02],[s*3.92,2.16,-.30]],30),
 quiver:path(s>0?[[.24,2.38,-.12],[.38,2.51,-.32],[.50,2.67,-.43],[.54,2.95,-.48],[.56,3.22,-.47],[.52,3.42,-.38]]:
  [[-.30,2.48,-.06],[-.46,2.56,-.18],[-.64,2.64,-.36],[-.68,2.81,-.39],[-.66,3.07,-.40]],30),
 armA:path([[s*.31,1.90,.23],[s*.63,1.94,.30],[s*.89,1.97,.34],[s*1.23,1.95,.38],[s*1.77,1.97,.47],[s*2.18,2.00,.51]],15),
 armB:path(s<0?[[-.37,2.82,.15],[-.59,2.68,.28],[-.82,2.52,.42],[-.93,2.50,.67],PT_BOW_PIVOT]:
  [[.45,2.85,.16],[.77,2.68,.23],[.94,2.52,.57],[.66,2.55,.88],[.31,2.65,1.05]],15),
 legA:path([[s*.36,1.65,-.46],[s*.49,1.51,-.50],[s*.54,1.24,-.65],[s*.55,.83,-.73],[s*.49,.46,-.65],[s*.52,.15,-.51]],29),
 legB:path([[s*.43,1.79,-.05],[s*.57,1.55,-.03],[s*.63,1.19,.07],[s*.65,.77,-.03],[s*.61,.41,.16],[s*.62,.15,.20+s*.15]],29),
}));
export function makePteranodon(parts:readonly P[]){
 return parts.map(p=>{
 const n=p.name,i=id(n),j=Math.floor(i/2),s=i%2?1:-1,S=sides[i%2];
 if(n.startsWith('PteraBowString_')){
  const u=j/41,v=(j%7)*.01,a=A[6+Math.floor(u*13)];
  return part(p,j%6===0?'ptCuff':'ptNock',j%5===0?steel:warm,[.28,.38,.27],
    at(a,s*(.23+v),-.15+v,-.04),
    [-.83+u*.094,2.58+s*.79*u,.80-u*.10],[.13,s*.06,s*.11],[.07,s*.16,0]);
 }
 if(n.startsWith('PteraPlasmaArrow_')){
  const k=j-42,u=k/41,span=.144*(1-u)+.027;
  if(n===PTERA_NOCK||n===PTERA_GUIDE){
   return part(p,'ptBeak',warm,[.33,.349,.39],[s*span,2.359+(n===PTERA_GUIDE?.003:.024),1.47+u*1.48],
      [-.79,2.66,n===PTERA_GUIDE?1.89:.97],[.07,0,0],[0,0,0]);
  }
  return part(p,k<3?'ptCuff':'ptBeak',k%13===0?steel:warm,[.275+(1-u)*.121,.251+(1-u)*.153,.406-(u*.068)],
   [s*span,2.383+(s>0?.042:-.036)*(1-u)-u*.066,1.44+u*1.53],
   [-.79+(s*.031)*(1-u),2.662+.013*Math.sin(j),.875+u*1.03],[.036*s,s*.08,0],[0,0,0]);
 }
 if(n.startsWith('PteraLaserBow_')){
  const u=(j-84)/95,k=(j-84)%5,t=(k/5)*Math.PI*2,f=Math.min(19,Math.floor((j-84)/5)),a=H[f];
  return part(p,k===0?'ptWingBone':'ptBow',k===3?warm:k===0?dark:shell,[.30,.326,.36],
   at(a,s*(.125+.091*Math.sin(u*Math.PI))*Math.cos(t*.28),.13*Math.sin(t)),
   [-.87+u*.044+(k%2)*.049,2.56+s*(.03+u*.96),.94+.44*Math.sin(Math.PI*u)-.19*u],
   turn(a),[s*(.12+u*.66),.08,s*.12]);
 }
 if(n.startsWith('PteraAirframeChest_')){
  const f=Math.floor(i/20),k=i%20,t=k*Math.PI/10,u=f/20,a=A[f],b=B[f];
  const w=.29+.29*Math.sin(Math.PI*(.10+.79*u)),h=.208+.24*Math.sin(Math.PI*(.12+.74*u));
  return part(p,k===0?'ptCuff':k%6===0?'ptCoating':'ptShell',k%6===0?warm:k%4===2?steel:shell,
   [.43,k%6===0?.43:.37,.41],at(a,w*Math.cos(t),h*Math.sin(t)),
   at(b,(.27+.39*w)*Math.cos(t),(.16+.26*h)*Math.sin(t)),turn(a),turn(b));
 }
 if(n.startsWith('PteraHunterCloak_')){
  const f=j%33,k=Math.floor(j/33),u=f/32,a=S.spar[f],b=S.cloak[f],v=k/4;
  const span=(1.33-.94*u)*(.62+.38*Math.sin(Math.PI*c(u+.2))),chord=v*span;
  const x=a.p.x,y=a.p.y-(.076+.055*u)*v,z=a.p.z-chord;
  return part(p,k===0?'ptWingBone':'ptMembrane',k===0?warm:k===1&&f%6===0?steel:k<3?mem:shell,
    [k===0?.37:.52,k===0?.414:.28,k===0?.48:.51],
    [x,y,z],[b.p.x+s*(.19+.11*u)*v,b.p.y-.102*v,b.p.z-(s>0?.61:.47)*v],
    [0,s*(.095+u*.235),-.038*s],[.55,s*(.46+.18*u),s*(.04+.18*v)]);
 }
 if(n.startsWith('PteraArcherArm_')){
  const k=j-165,f=Math.floor(k/5),q=k%5,t=q*Math.PI*2/5,a=S.armA[f],b=S.armB[f],u=f/14;
  return part(p,q===0?'ptCuff':u>.83?'ptTip':'ptCoating',q===2?warm:q===4?steel:shell,[.32,.35,.39],
    at(a,.118*Math.cos(t),.111*Math.sin(t)),at(b,.124*Math.cos(t),.128*Math.sin(t)),turn(a),turn(b));
 }
 if(n.startsWith('PteraFloatingQuiver_')){
  const f=Math.floor(j/6),k=j%6,t=k*Math.PI/3,u=f/29,a=S.wingSpine[f],b=S.quiver[f];
  return part(p,k===0?'ptWingBone':k===3&&f>20?'ptNock':'ptMembrane',k===0?warm:k===3&&f>23?steel:k===4?mem:shell,
    [k===0?.341:.362,k===0?.43:.31,.50],
    at(a,.085*Math.cos(t),(.060+.035*(1-u))*Math.sin(t),-.028),at(b,.12*Math.cos(t),.15*Math.sin(t)),
    turn(a),turn(b));
 }
 if(/^PteraHoverThigh_|^ShinGreaveGuard_Ptera_/.test(n)){
  const f=Math.min(28,Math.floor(j/10)),k=j%10,t=k*Math.PI/5,a=S.legA[f],b=S.legB[f];
  if(j>=280){
   const g=k%3-1;
   return part(p,k<=2?'ptFoot':'ptTip',k===0?dark:k>7?warm:shell,[k===0?.58:.252,k===0?.57:.37,.59],
    [s*.52+(k?g*.122:0),k===0?.143:.170,-.506+(k>4?.163:0)],
    [s*.62+(k?g*.123:0),k===0?.143:.170,.20+s*.15+(k>4?.156:0)],[0,g*.045,0],[0,g*.043,0]);
  }
  return part(p,k===0?'ptCuff':'ptCoating',k===0||k===5?warm:k===7?steel:shell,[.305,.351,.392],
    at(a,.145*Math.cos(t),.138*Math.sin(t)),at(b,.138*Math.cos(t),.157*Math.sin(t)),turn(a),turn(b));
 }
 if(n.startsWith('PteraStreamlineCrest_')){
  const f=Math.floor(j/6),k=j%6,u=f/7,t=k*Math.PI/3;
  return part(p,k===0?'ptCuff':'ptRearKeel',k===3?warm:k===2?steel:shell,[.253,.344,.413],
    [s*(.079+.074*Math.abs(Math.cos(t)))*(1-.65*u),2.48+.51*u+.071*Math.sin(t),1.00-1.50*u],
    [s*(.115+.041*Math.abs(Math.cos(t)))*(1-.42*u),3.60+.20*u+.061*Math.sin(t),.44-.54*u],
    [.29+u*.17,.05*s,.09*s],[.29,.10*s,.05*s]);
 }
 if(i===128||i===129)return part(p,'ptLens',aqua,[1.03,1.06,1.04],
  [s*.365,2.496,1.414],[s*.224,3.616,.981],[-.04,s*.79,0],[.032,.24*s,0]);
 if(i===130||i===131||i===132||i===133)return part(p,'ptCoating',dark,[.274,.226,.37],
  [s*.303,i<132?2.585:2.369,1.362],[s*.182,i<132?3.71:3.514,.845],[0,s*.52,s*.09],[.081,s*.17,0]);
 const j2=i-96,f=Math.floor(j2/10),k=j2%10,t=k*Math.PI/5,a=H[f],b=C[f];
 return part(p,k===0?'ptCuff':'ptShell',k===0?warm:k%3===2?steel:shell,[.33,.347,.396],
   at(a,.16*Math.cos(t),.143*Math.sin(t)),at(b,.20*Math.cos(t),.202*Math.sin(t)),turn(a),turn(b));
 });
}
const e0=new Euler(),e1=new Euler(),q0=new Quaternion(),q1=new Quaternion();
export function foldPtera(p:P,weight:number,position:V,rotation:V){
 const s=weight*weight*(3-2*weight);
 for(let i=0;i<3;i++)position[i]=p.truckPos[i]+(p.mechaPos[i]-p.truckPos[i])*s;
 q0.setFromEuler(e0.set(...p.truckRot)).slerp(q1.setFromEuler(e1.set(...p.mechaRot)),s);
 e0.setFromQuaternion(q0);rotation[0]=e0.x;rotation[1]=e0.y;rotation[2]=e0.z;return s;
}
