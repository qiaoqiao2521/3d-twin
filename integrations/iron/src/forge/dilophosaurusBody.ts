/** Original twin nasolacrimal crests and an explicitly fictional pair of neck fans. */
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
export function createDiloGeometries(){return {
 diloCrown:loft([r(-.56,.36,.24,-.13),r(-.40,.57,.54,.04),r(-.07,.65,.71,.09),r(.28,.51,.56,.04),r(.56,.28,.12,-.14)]),
 diloSpine:loft([r(-.54,.57,.26,-.10),r(-.28,.72,.39,.02),r(.22,.68,.34),r(.54,.39,.16,-.15)]),
 diloShell:loft([r(-.53,.59,.28,-.12),r(-.33,.72,.45,.035),r(.03,.77,.49,.035),r(.29,.72,.38),r(.57,.35,.19,-.12)]),
 diloKnuckle:loft([r(-.52,.38,.33),r(-.32,.52,.53),r(.24,.57,.55),r(.49,.37,.32)]),
 diloFanRib:loft([r(-.55,.18,.21),r(-.30,.42,.34,.022),r(.18,.49,.37,.018),r(.51,.35,.20,-.04)]),
 diloFanVane:loft([r(-.58,.51,.20,-.04),r(-.32,.79,.27,.019),r(.24,.92,.21,-.008),r(.54,.66,.15,-.04)]),
 diloFanEdge:loft([r(-.43,.49,.17,-.03),r(-.23,.70,.30,.025),r(.20,.64,.26,.037),r(.54,.30,.074,-.015)]),
 diloUpperJaw:loft([r(-.57,.56,.41,-.02),r(-.34,.70,.46),r(.09,.65,.39,-.02),r(.39,.56,.28,-.065),r(.61,.37,.21,-.123)]),
 diloLowerJaw:loft([r(-.55,.46,.37,.03),r(-.32,.60,.34,.07),r(.14,.64,.27),r(.39,.52,.19,-.04),r(.63,.32,.10,-.08)]),
 diloToe:loft([r(-.54,.45,.36),r(-.32,.64,.43),r(.09,.65,.38),r(.39,.53,.30,-.03),r(.62,.46,.17,-.10)]),
 diloFinger:loft([r(-.54,.37,.30,-.03),r(-.26,.55,.49,.035),r(.11,.48,.42,.034),r(.35,.33,.28,-.015),r(.59,.074,.10,-.19)]),
 diloEye:loft([r(-.070,.109,.044),r(-.025,.112,.059),r(.028,.098,.051),r(.064,.060,.038)]),
 diloJowl:loft([r(-.56,.44,.39,-.05),r(-.29,.69,.57,.05),r(.1,.71,.47,.07),r(.36,.58,.33,.03),r(.54,.37,.26,-.028)]),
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
const zero:V=[0,0,0], metal:P['matKey']='diloBlueIron',shell:P['matKey']='diloRaku',
 brick:P['matKey']='diloBurntViolet',bone:P['matKey']='ivoryWhiteClearcoat',steel:P['matKey']='brushedTitanium',
 warm:P['matKey']='hydraulicBrass',optic:P['matKey']='opticCyan';
function part(p:P,geo:P['geoKind'],mat:P['matKey'],sz:V,a:V,b:V,ar:V=zero,br:V=zero):P{
 return {...p,geoKind:geo,matKey:mat,baseScale:sz,truckPos:a,mechaPos:b,truckRot:ar,mechaRot:br,window:[0,1],hingeArc:zero,spinRole:undefined};
}
export const diloFanPivot=(f:'beast'|'robot',s:number):V=>f==='beast'?[s*.341,2.086,.96]
 : s<0?[-.93,2.18,1.17]:[.48,2.78,.94];
const trunkA=path([[0,1.60,-.95],[0,1.78,-.61],[0,1.78,-.16],[0,1.79,.43],[0,1.98,.92],[0,2.12,1.30]],21);
const trunkB=path([[0,1.48,-.20],[0,1.69,-.25],[0,2.05,-.20],[0,2.36,-.08],[0,2.67,.05],[0,3.02,.16]],21);
const snoutA=path([[0,2.08,1.11],[0,2.23,1.47],[0,2.31,1.74],[0,2.23,2.01],[0,2.14,2.46],[0,2.09,2.69]],20);
const helmB=path([[0,2.71,.13],[0,2.91,.13],[0,3.06,.19],[0,3.24,.27],[0,3.39,.34]],20);
const tailA=path([[0,1.70,-.77],[0,1.56,-1.12],[0,1.45,-1.82],[0,1.44,-2.40],[0,1.49,-3.20],[0,1.57,-3.78]],30);
const set=([-1,1] as const).map(s=>({
 armA:path([[s*.44,1.97,1.00],[s*.58,1.72,.98],[s*.60,1.50,.88],[s*.64,1.39,1.27],[s*.64,1.35,1.59]],28),
 armB:path(s<0?[[-.56,2.70,.04],[-.86,2.52,.20],[-.99,2.24,.38],[-1.00,2.13,.74],diloFanPivot('robot',s)]:
 [[.57,2.72,.07],[.89,2.52,.21],[.83,2.37,.50],[.71,2.56,.77],diloFanPivot('robot',s)],28),
 legA:path([[s*.56,1.75,-.47],[s*.71,1.46,-.34],[s*.75,1.13,-.21],[s*.72,.73,-.68],[s*.68,.35,-.57],[s*.70,.17,-.13]],29),
 legB:path([[s*.44,1.64,-.12],[s*.56,1.45,-.10],[s*.64,1.10,s*.12],[s*.69,.64,s*.24],[s*.73,.19,s*.30]],29),
 tailB:path([[s*.28,1.96,-.33],[s*.47,2.15,-.45],[s*.58,2.43,-.59],[s*.64,2.83,-.76],[s*(s>0?.89:.70),s>0?3.20:2.96,-1.04]],30),
}));
const num=(k:string)=>+k.slice(k.lastIndexOf('_')+1);
export const DILO_SOLES=['ShinGreaveGuard_Dilopho_560','ShinGreaveGuard_Dilopho_561'] as const;
export const DILO_EYES=['DilophoOniTricksterMask_120','DilophoOniTricksterMask_121'] as const;
export function makeDilophosaurus(parts:readonly P[]){
 return parts.map(p=>{
  const name=p.name,i=num(name),j=Math.floor(i/2),s=i%2?1:-1,f=set[i%2];
  if(name.startsWith('DilophoIronFan_')){
   const side=name.startsWith('DilophoIronFan_L')?-1:1,A=diloFanPivot('beast',side),B=diloFanPivot('robot',side);
   const ray=i%18,k=Math.floor(i/18),u=k/9,t=-1.08+ray*.134,ra=.041+u*.71,rb=.038+u*(side>0?.76:.84);
   const x=side*(.19+ra*.59*Math.sin(t)+.16*ra),y=ra*Math.cos(t)*.66,z=-.19+ra*(.15*Math.sin(t)-.64);
   const dx=rb*Math.sin(t),dy=rb*Math.cos(t)*(side>0?.87:.66),dz=rb*(side>0?.33:.26);
   if(k===0&&ray===8)return part(p,'diloKnuckle',metal,[.67,.62,.59],A,B);
   return part(p,k===9?'diloFanEdge':ray%4===0?'diloFanRib':'diloFanVane',
    k===9?(ray%6===0?steel:brick):ray%6===0?warm:ray%4===0?metal:shell,[.292,.25,.365],
    [A[0]+x,A[1]+y,A[2]+z],[B[0]+dx,B[1]+dy,B[2]+dz],
    [-.80,side*.70,-side*t],[1.15,side*.20,-t]);
  }
  if(name.startsWith('DilophoBioPlasmaCore_')||name.startsWith('DilophoTricksterTorso_')){
   const c=Math.floor(i/20),k=i%20,A=trunkA[c],B=trunkB[c],u=c/20,t=k*Math.PI*2/20;
   const w=.26+.38*Math.sin(Math.PI*(.11+.73*u)),h=.20+.39*Math.sin(Math.PI*(.12+.71*u));
   if(k===0)return part(p,'diloKnuckle',metal,[.80,.69,.49],at(A),at(B),turn(A),turn(B));
   return part(p,k%3===0?'diloSpine':'diloShell',k%7===0?steel:k%6===1?metal:k%5===2?brick:shell,
    [c<14?.405:.38,k%6===0?.42:.34,.37],at(A,w*Math.cos(t),h*Math.sin(t)),at(B,(.32+w*.28)*Math.cos(t),(.19+h*.26)*Math.sin(t)),turn(A),turn(B));
  }
  if(name.startsWith('DilophoSleeveDartArm_')){
   if(j>=224){
    const k=j-224,toe=k%4,seg=Math.floor(k/4),a=f.armA.at(-1)!,b=f.armB.at(-1)!;
    return part(p,'diloFinger',toe===3?metal:k%4===1?steel:brick,[seg===3?.235:.273,.24,.33],
     at(a,(toe-1.4)*.095,-.015-.036*seg,.025+seg*.083),at(b,(toe-1.5)*.074,seg%2*.039,-.035+seg*.055),
     [-.15-seg*.09,s*(toe-1.3)*.12,0],[.09-seg*.1,s*(toe-1.15)*.14,0]);
   }
   const c=Math.min(27,Math.floor(j/8)),k=j%8,t=k*Math.PI/4,A=f.armA[c],B=f.armB[c],u=c/27;
   if(k===0)return part(p,'diloKnuckle',metal,[.35,.42,.34],at(A),at(B),turn(A),turn(B));
   return part(p,k%4===0?'diloSpine':'diloShell',k%3===0?steel:k%5===2?brick:shell,[.27,.31,.352],
    at(A,(.117-.057*u)*Math.cos(t),(.134-.06*u)*Math.sin(t)),at(B,.14*Math.cos(t),.153*Math.sin(t)),turn(A),turn(B));
  }
  if(name.startsWith('DilophoVenomMistPipe_')){
   const c=Math.floor(j/6),k=j%6,t=k*Math.PI/3,u=c/29,A=tailA[c],B=f.tailB[c];
   if(k===0)return part(p,'diloKnuckle',metal,[.39-.14*u,.45-.14*u,.42],at(A),at(B),turn(A),turn(B));
   return part(p,k===3?'diloSpine':'diloShell',k===3?steel:k===2&&c%4===0?brick:shell,[.29-.059*u,.30-.052*u,.35],
    at(A,s*(.025+.264*(1-u))*Math.cos(t),(.04+.225*(1-u))*Math.sin(t)),at(B,.143*Math.cos(t),.160*Math.sin(t)),turn(A),turn(B));
  }
  if(/^DilophoPhantomThigh_|^ShinGreaveGuard_Dilopho_/.test(name)){
   const c=Math.min(28,Math.floor(j/10)),k=j%10,t=k*Math.PI/5,A=f.legA[c],B=f.legB[c];
   if(j>=280){
    const dx=(k%4-1.2)*.111;
    return part(p,k===0?'diloToe':k<6?'diloToe':'diloFinger',k===0?metal:k%3===0?brick:shell,[k===0?.63:.26,k===0?.67:k<6?.41:.31,.58],
     [s*.70+(k?dx:0),k===0?.145:.165,-.04+(k>5?.16:0)],[s*.735+(k?dx:0),k===0?.145:.165,s*.30+(k>5?.16:0)],[0,s*.03,0]);
   }
   if(k===0)return part(p,'diloKnuckle',metal,[.42,.41,.44],at(A),at(B),turn(A),turn(B));
   return part(p,k%3===0?'diloSpine':'diloShell',k===8?steel:k===5?brick:shell,[.33,.36,.35],
    at(A,.196*Math.cos(t),.192*Math.sin(t)),at(B,.149*Math.cos(t),.174*Math.sin(t)),turn(A),turn(B));
  }
  if(name.startsWith('DilophoTwinMoonCrest_')){
   const c=Math.floor(j/5),k=j%5,t=c/11,bump=Math.sin(Math.PI*(.12+.79*t));
   const y=2.54+k*.093+bump*.205,crestX=s*(.184+.014*Math.cos(t*2));
   const ry=s<0?3.40+k*.09+bump*.10:3.43+k*.12+bump*.125;
   return part(p,k===4?'diloFanEdge':'diloCrown',k===4?steel:k<=1?metal:k%2?brick:shell,[.22,k===4?.34:.32,.32],
    [crestX,y,1.44+t*1.02],[s*(.175+.06*t),ry,.12+(t-.5)*.40],[-.03,s*.022,0],[.19,s*.20,s*.14]);
  }
  const b=i-120,bj=Math.floor(b/2),c=Math.min(19,Math.floor(b/8)),k=b%8,A=snoutA[c],B=helmB[c],t=k*Math.PI/4;
  if(i===120||i===121)return part(p,'diloEye',optic,[1.02,.96,1.00],
    [s*.453,2.472,2.062],[s*.229,3.346,.776],[.03,s*.81,-s*.081],[.04,s*.27,-s*.069]);
  if(i===122||i===123)return part(p,'diloJowl',metal,[.39,.41,.53],
    [s*.319,2.618,1.754],[s*.183,3.500,.473],[.04,s*.31,s*.21],[.12,-s*.15,s*.20]);
  if(i===124||i===125)return part(p,'diloJowl',steel,[.34,.37,.54],
    [s*.345,2.352,1.864],[s*.171,3.203,.570],[.05,s*.40,0],[.15,s*.26,s*.05]);
  if(i===264||i===265)return part(p,'diloUpperJaw',shell,[.55,.48,.68],[s*.187,2.18,2.54],[s*.157,3.183,.504],[.04,s*.12,0],[.16,s*.1,0]);
  if(i===266||i===267)return part(p,'diloLowerJaw',metal,[.56,.36,.66],[s*.174,2.004,2.47],[s*.156,3.056,.421],[.03,s*.095,0],[.22,s*.09,0]);
  if(i>250&&i%4===3)return part(p,'diloFinger',bone,[.224,.228,.265],[s*.10,2.108,2.10+(bj%9)*.057],
   [s*.068,3.16,.47+.016*(bj%8)],[.81,s*.22,.28],[.76,s*.16,0]);
  return part(p,k%4===0?'diloKnuckle':k%2?'diloJowl':'diloShell',k%5===0?metal:k%7===0?brick:shell,
    [.30,.33,.33],at(A,.215*Math.cos(t),.168*Math.sin(t)),at(B,.190*Math.cos(t),.215*Math.sin(t)),turn(A),turn(B));
 });
}
const aQ=new Quaternion(),bQ=new Quaternion(),aE=new Euler(),bE=new Euler();
export function foldDilo(p:P,u:number,pos:V,rot:V){
 const t=u*u*(3-2*u);
 for(let j=0;j<3;j++)pos[j]=p.truckPos[j]+t*(p.mechaPos[j]-p.truckPos[j]);
 aQ.setFromEuler(aE.set(...p.truckRot)).slerp(bQ.setFromEuler(bE.set(...p.mechaRot)),t);aE.setFromQuaternion(aQ);
 rot[0]=aE.x;rot[1]=aE.y;rot[2]=aE.z;return t;
}
