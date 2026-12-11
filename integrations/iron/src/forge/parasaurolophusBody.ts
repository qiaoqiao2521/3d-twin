/** Original mechanical duck-bill, crest conduit and connected folding horn; no external model. */
import {BufferGeometry,CatmullRomCurve3,Euler,Float32BufferAttribute,Matrix4,Quaternion,Vector3} from 'three';
import type {FullForgePartBlueprint} from './forgeAssembly514';
type P=FullForgePartBlueprint;
type V=[number,number,number];
type Ring=[z:number,w:number,h:number,y:number];
const rounded=[[-.62,-1],[.62,-1],[.91,-.71],[1,-.10],[.84,.66],[.52,.96],[-.52,.96],[-.84,.66],[-1,-.10],[-.91,-.71]];
function loft(r:Ring[]){
 const pv:number[]=[],ix:number[]=[],uv:number[]=[];const n=rounded.length;
 r.forEach(([z,w,h,y],j)=>rounded.forEach(([x,v],i)=>{pv.push(x*w,y+v*h,z);uv.push(i/(n-1),j/(r.length-1));}));
 for(let j=0;j<r.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}
 for(let k=1;k<n-1;k++){const e=(r.length-1)*n;ix.push(0,k+1,k,e,e+k,e+k+1);}
 return mesh(pv,ix,uv);
}
function mesh(p:number[],ix:number[],uv:number[]){
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(ix);
 const a=g.toNonIndexed();g.dispose();a.computeVertexNormals();a.computeBoundingBox();a.computeBoundingSphere();return a;
}
const r=(z:number,w:number,h:number,y=0):Ring=>[z,w,h,y];
/** Solid annular sector with a real opening. Geometry dimensions are the same in either form. */
function flaredRim(){
 const p:number[]=[],ix:number[]=[],uv:number[]=[];
 const zs:[number,number][]=[[-.5,.51],[.27,.61],[.54,.76],[.55,.56],[.23,.40],[-.51,.37]];
 for(let j=0;j<zs.length;j++)for(let i=0;i<=8;i++){
   const a=(-.366+i*.0915);const [z,h]=zs[j];p.push(h*Math.sin(a),h*Math.cos(a)-.52,z);uv.push(i/8,j/5);
 }
 for(let j=0;j<zs.length;j++)for(let i=0;i<8;i++){
   const a=j*9+i,b=((j+1)%zs.length)*9+i;ix.push(a,b,a+1,b,b+1,a+1);
 }
 for(const k of [0,8])for(let j=1;j<5;j++)ix.push(k,k+(j+1)*9,k+j*9);
 return mesh(p,ix,uv);
}
export function createParasaurGeometries(){return {
 paraCrestShell:loft([r(-.58,.53,.38),r(-.35,.61,.61,.035),r(.10,.67,.65),r(.40,.56,.49,-.035),r(.56,.42,.31)]),
 paraResonatorNut:loft([r(-.53,.53,.44),r(-.32,.66,.66),r(.31,.64,.63),r(.54,.49,.39)]),
 paraDuctFin:loft([r(-.54,.63,.23,-.16),r(-.38,.79,.32),r(-.08,.89,.48,.035),r(.30,.74,.37),r(.55,.39,.15,-.10)]),
 paraPanel:loft([r(-.54,.53,.19),r(-.39,.77,.33,.034),r(-.08,.86,.44,.08),r(.31,.70,.36),r(.58,.46,.15,-.10)]),
 paraJaw:loft([r(-.56,.44,.40),r(-.32,.62,.37),r(.12,.81,.28,-.053),r(.40,.86,.22,-.10),r(.60,.66,.14,-.13)]),
 paraYoke:loft([r(-.54,.42,.44),r(-.36,.63,.58),r(.18,.65,.64,.02),r(.43,.55,.49),r(.56,.38,.32)]),
 paraHoof:loft([r(-.58,.53,.34),r(-.40,.76,.43),r(.15,.77,.45),r(.47,.70,.30,-.04),r(.66,.53,.19,.015)]),
 paraBrow:loft([r(-.60,.44,.28),r(-.41,.69,.43),r(-.08,.74,.54,.06),r(.36,.63,.45),r(.54,.38,.27,-.055)]),
 paraOptic:loft([r(-.06,.091,.050),r(-.027,.105,.057),r(.027,.089,.050),r(.048,.063,.034)]),
 paraDiaphragm:loft([r(-.57,.43,.37),r(-.40,.57,.52),r(.25,.61,.51,.03),r(.48,.51,.39)]),
 paraLip:flaredRim(),
};}
const vv=(p:V)=>new Vector3(...p);
function frames(points:V[],n:number){
 const c=new CatmullRomCurve3(points.map(vv),false,'centripetal');return Array.from({length:n},(_,i)=>{
  const u=i/(n-1),z=c.getTangentAt(u).normalize(),x=(Math.abs(z.y)>.94?new Vector3(0,0,-1):new Vector3(0,1,0)).cross(z).normalize(),y=z.clone().cross(x);
  if(x.x<-.31){x.negate();y.negate();}
  return {p:c.getPointAt(u),x,y,z};
 });
}
type F=ReturnType<typeof frames>[number];
const at=(f:F,x=0,y=0,z=0):V=>f.p.clone().addScaledVector(f.x,x).addScaledVector(f.y,y).addScaledVector(f.z,z).toArray();
const turn=(f:F):V=>new Euler().setFromRotationMatrix(new Matrix4().makeBasis(f.x,f.y,f.z)).toArray().slice(0,3) as V;
const z0:V=[0,0,0]; const tide:P['matKey']='paraPetrol',cream:P['matKey']='paraIvory',gun:P['matKey']='darkGunmetal',steel:P['matKey']='brushedTitanium',gold:P['matKey']='hydraulicBrass';
function solid(p:P,geo:P['geoKind'],mat:P['matKey'],sz:V,a:V,b:V,ar:V=z0,br:V=z0):P{
 return {...p,geoKind:geo,matKey:mat,baseScale:sz,truckPos:a,mechaPos:b,truckRot:ar,mechaRot:br,window:[0,1],hingeArc:z0,spinRole:undefined};
}
const crestA=frames([[0,2.38,1.77],[0,2.61,1.60],[0,2.88,1.37],[0,3.17,.94],[0,3.37,.37],[0,3.47,-.29],[0,3.39,-.78]],20);
const crestB=frames([[.45,2.73,.26],[.66,2.62,.48],[.87,2.48,.70],[.93,2.39,1.13],[.94,2.37,1.54],[.95,2.39,2.04],[.95,2.41,2.42]],20);
const bodyA=frames([[0,1.57,-1.44],[0,1.71,-.91],[0,1.73,-.23],[0,1.78,.47],[0,1.94,1.07],[0,2.15,1.47],[0,2.37,1.73]],21);
const bodyB=frames([[0,1.53,-.35],[0,1.65,-.37],[0,1.92,-.32],[0,2.17,-.24],[0,2.47,-.15],[0,2.80,.00],[0,3.10,.10]],21);
const tailA=frames([[0,1.64,-1.32],[0,1.52,-1.66],[0,1.42,-2.16],[0,1.41,-2.67],[0,1.45,-3.22],[0,1.49,-3.74]],30);
const finB=(s:number)=>frames([[s*.44,2.65,-.25],[s*.63,2.66,-.50],[s*.83,2.74,-.64],[s*1.04,2.98,-.89],[s*1.25,3.23,-1.11],[s*1.38,3.40,-1.16]],30);
const throatA=frames([[0,2.04,1.39],[0,2.21,1.57],[0,2.30,1.86],[0,2.26,2.12],[0,2.20,2.30]],14);
const throatB=frames([[0,2.79,.06],[0,2.92,.11],[0,3.13,.17],[0,3.32,.26],[0,3.37,.35]],14);
const supports=([-1,1] as const).map(s=>({
 armA:frames([[s*.55,1.91,.96],[s*.63,1.52,1.03],[s*.72,1.18,.92],[s*.68,.67,1.22],[s*.65,.20,1.24]],33),
 armB:frames(s<0?[[-.59,2.77,-.04],[-.89,2.56,.15],[-1.05,2.34,.20],[-.93,2.16,.58],[-.69,2.31,.91]]
                     :[[.59,2.79,.07],[.96,2.62,.23],[1.12,2.42,.49],[1.03,2.27,.74],[.94,2.27,1.03]],33),
 legA:frames([[s*.63,1.76,-.79],[s*.79,1.49,-.69],[s*.91,1.04,-.66],[s*.87,.59,-1.07],[s*.85,.19,-.99]],29),
 legB:frames([[s*.47,1.75,-.21],[s*.56,1.46,-.13],[s*.65,1.06,s*.17],[s*.72,.59,s*.27],[s*.73,.19,s*.36]],29),b:finB(s)
}));
export const PARASAUR_SOLES=['ParasaurSplitterArm_462','ParasaurSplitterArm_463','ShinGreaveGuard_Parasaur_560','ShinGreaveGuard_Parasaur_561'] as const;
export const PARASAUR_LIP=[0,1,2,3,4,5,6,7,8,9,10,11].map(i=>'ParasaurSonicRing_'+i);
export const PARASAUR_EYES=['ParasaurSonarHelm_108','ParasaurSonarHelm_109'] as const;
export function makeParasaurolophus(parts:readonly P[]){
 return parts.map(p=>{
 const n=p.name,i=+n.slice(n.lastIndexOf('_')+1),j=Math.floor(i/2),s=i%2?1:-1,f=supports[i%2];
 if(n.startsWith('ParasaurSonicHorn_')||/^ParasaurWoofer_\d/.test(n)){
  const c=Math.floor(i/18),k=i%18,u=c/19,A=crestA[c],B=crestB[c],w=.198+.111*Math.sin(.15+u*1.78),v=.194+.045*Math.sin(u*Math.PI);
  if(k===0&&c<15)return solid(p,'paraYoke',gun,[.47,.42,.35],at(A),at(B),turn(A),turn(B));
  const t=k*Math.PI*2/18,rb=.28+.20*u*u,inner=k===0&&c>=15;
  return solid(p,k%5===0?'paraResonatorNut':'paraCrestShell',k%7===0?gold:k%6===0?steel:c%5===0?cream:tide,
   [inner?.23:.258,.259,.29],at(A,Math.cos(t)*w,Math.sin(t)*v),at(B,rb*Math.cos(t),rb*Math.sin(t)),turn(A),turn(B));
 }
 if(n.startsWith('ParasaurWoofer_Chest_')||n.startsWith('ParasaurAcousticTorso_')){
  const c=Math.floor(i/20),k=i%20,u=c/20,A=bodyA[c],B=bodyB[c],t=k*Math.PI*2/20;
  const w=.24+.44*Math.sin(Math.PI*(.11+.75*u)),h=.22+.54*Math.sin(Math.PI*(.13+.72*u));
  if(k===0)return solid(p,'paraYoke',gun,[.70,.66,.45],at(A),at(B),turn(A),turn(B));
  return solid(p,k%4===0?'paraDiaphragm':'paraPanel',k===4||k===8||k===19?cream:k%3===0?steel:tide,
    [c<15?.41:.34,k%5===0?.43:.32,.35],at(A,w*Math.cos(t),h*Math.sin(t)),at(B,(.34+w*.30)*Math.cos(t),(.20+h*.23)*Math.sin(t)),turn(A),turn(B));
 }
 if(n.startsWith('ParasaurSplitterArm_')){
  if(j<42){
   if(i===80||i===81)return solid(p,'paraJaw',i===80?cream:gun,[.51,.45,.54],[s*.226,i===80?2.245:2.177,2.222],[s*.69,2.35,.94],[0,s*.11,0],[.12,0,s*.12]);
   const c=Math.min(6,Math.floor(j/6)),k=j%6,t=k/5,upper=c%2===0;
   return solid(p,upper?'paraJaw':'paraPanel',upper?cream:gun,[.27,.29,.32],
   [s*(.105+.264*t),2.12+(upper?.142:.035)+.019*Math.sin(t*Math.PI),1.82+c*.072],
   [s*(.66+t*.18),2.29+(upper?.14:-.012),.51+c*.068],[.025,s*.08,0],[.20,s*.17,0]);
  }
  if(j>=231){
   const k=j-231,off=(k%4-1.5)*.087;
   return solid(p,'paraHoof',k%3===0?gun:k%2===0?cream:tide,[k===0?.49:.23,k===0?.67:.42,.51],
      [s*.65+(k===0?0:off),k===0?.145:.17,1.36+(k>3?.19:0)],[s*(s<0?.69:.94)+off,2.25,1.03+(k>3?.19:0)],[0,0,0],[.21,s*.17,0]);
  }
  const c=Math.floor((j-42)/6),k=(j-42)%6,A=f.armA[c],B=f.armB[c],u=c/32,t=k*Math.PI*2/6;
  if(k===0)return solid(p,'paraYoke',gun,[.35,.36,.33],at(A),at(B),turn(A),turn(B));
  return solid(p,k%3===0?'paraDuctFin':'paraPanel',k===5?steel:k===2?cream:tide,[.27,.30,.35],
   at(A,(.125-.052*u)*Math.cos(t),(.129-.04*u)*Math.sin(t)),at(B,.155*Math.cos(t),.148*Math.sin(t)),turn(A),turn(B));
 }
 if(n.startsWith('ParasaurTuningWing_')){
  const c=Math.floor(j/6),k=j%6,A=tailA[c],B=f.b[c],u=c/29,t=k*Math.PI*2/6,w=(1-u)*.29+.034,h=(1-u)*.30+.05;
  if(k===0)return solid(p,'paraYoke',gun,[.32-.09*u,.37-.11*u,.36],at(A),at(B),turn(A),turn(B));
  return solid(p,k===4?'paraDuctFin':'paraPanel',k===5?cream:k%2===0?steel:tide,[.28-.05*u,.29-.04*u,.34],
   at(A,s*w*Math.cos(t),h*Math.sin(t)),at(B,.123*Math.cos(t),.143*Math.sin(t)),turn(A),turn(B));
 }
 if(/^ParasaurDamperThigh_|^ShinGreaveGuard_Parasaur_/.test(n)){
  const c=Math.floor(j/10),k=j%10,A=f.legA[c],B=f.legB[c],t=k*Math.PI*2/10;
  if(j>=280){
   const off=(k%5-2)*.093;
   return solid(p,'paraHoof',k===0?gun:k%3===0?cream:tide,[k===0?.62:.26,k===0?.67:k<5?.42:.34,.60],
    [s*.86+(k?off:0),k===0?.145:k<5?.17:.27,-.88+(k<5?0:.21)],[s*.74+(k?off:0),k===0?.145:k<5?.17:.27,s*.36+(k<5?0:.21)]);
  }
  if(k===0)return solid(p,'paraYoke',gun,[.47,.44,.43],at(A),at(B),turn(A),turn(B));
  return solid(p,k%3===0?'paraResonatorNut':'paraPanel',k===6?steel:k===3?cream:tide,[.35,.34,.36],
   at(A,.211*Math.cos(t),.249*Math.sin(t)),at(B,.132*Math.cos(t),.180*Math.sin(t)),turn(A),turn(B));
 }
 if(n.startsWith('ParasaurSonicRing_')){
  const layer=Math.floor(i/12),k=i%12,t=k*Math.PI/6,rb=.41+layer*.013, ra=.24+.008*(layer%4);
  const xa=Math.sin(t),ya=Math.cos(t);
  return solid(p,'paraLip',layer===0?cream:k%3===0?gold:tide,[.39,.36,.40],
    [xa*ra,2.23+ya*ra,2.25-layer*.063],[.95+xa*rb,2.41+ya*rb,2.53-layer*.075],[0,0,-t],[0,0,-t]);
 }
 if(i===108||i===109)return solid(p,'paraOptic','opticCyan',[1.07,.98,1.02],
    [s*.444,2.512,1.946],[s*.223,3.393,.775],[0,s*.80,-s*.10],[0,s*.28,-s*.056]);
 if(i===110||i===111)return solid(p,'paraBrow',gun,[.31,.43,.48],
    [s*.306,2.555,1.74],[s*.174,3.556,.493],[.04,s*.46,-s*.20],[.04,-s*.10,-s*.20]);
 if(i===112||i===113)return solid(p,'paraBrow',cream,[.37,.47,.53],
    [s*.246,2.39,1.80],[s*.178,3.245,.551],[.14,s*.38,s*.12],[.14,s*.15,s*.16]);
 const a=i-108,c=Math.min(13,Math.floor(a/12)),k=a%12,A=throatA[c],B=throatB[c],t=k*Math.PI*2/12;
 return solid(p,k%5===0?'paraYoke':'paraBrow',k%5===0?gun:k===6?cream:tide,[.28,.34,.27],at(A,.27*Math.cos(t),.18*Math.sin(t)),at(B,.224*Math.cos(t),.207*Math.sin(t)),turn(A),turn(B));
 });
}
const qa=new Quaternion(),qb=new Quaternion(),ea=new Euler(),eb=new Euler();
export function foldParasaur(p:P,u:number,pos:V,rot:V){
 const q=u*u*(3-2*u);for(let n=0;n<3;n++)pos[n]=p.truckPos[n]+q*(p.mechaPos[n]-p.truckPos[n]);
 qa.setFromEuler(ea.set(...p.truckRot)).slerp(qb.setFromEuler(eb.set(...p.mechaRot)),q);ea.setFromQuaternion(qa);
 rot[0]=ea.x;rot[1]=ea.y;rot[2]=ea.z;return q;
}
