import {BufferGeometry,Float32BufferAttribute,SphereGeometry,Euler,Quaternion,Vector3,Matrix4,CatmullRomCurve3} from 'three';
import type {FullForgePartBlueprint as P} from './forgeAssembly514';

type V=[number,number,number];
const tau=Math.PI*2;
const pear='medusaPearl',blue='medusaDeepCeramic',cyan='medusaCanal',glass='medusaMembrane',eye='medusaEye',dark='carbonStealth';
const zero:V=[0,0,0];
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const smooth=(n:number)=>{const t=clamp(n);return t*t*(3-2*t);};
const mix=(a:V,b:V,t:number)=>a.map((v,j)=>v+(b[j]-v)*t) as V;
const polar=(r:number,y:number,a:number):V=>[r*Math.sin(a),y,r*Math.cos(a)];
const u1=new Euler(),u2=new Quaternion(),u3=new Quaternion();
export function foldMedusa(p:P,progress:number,x:V,rot:V){
  const t=smooth(progress);
  for(let i=0;i<3;i++)x[i]=p.truckPos[i]+(p.mechaPos[i]-p.truckPos[i])*t;
  u2.setFromEuler(u1.set(...p.truckRot)).slerp(u3.setFromEuler(u1.set(...p.mechaRot)),t);
  u1.setFromQuaternion(u2);rot[0]=u1.x;rot[1]=u1.y;rot[2]=u1.z;
  return t;
}
function lens(x:number,y:number,z:number){const g=new SphereGeometry(1,14,9);g.scale(x,y,z);return g;}
function membrane(){
  const n=5,pos:number[]=[],idx:number[]=[],uv:number[]=[];
  for(const s of [-1,1])for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const x=i/(n-1)*2-1,z=j/(n-1)*2-1;
    pos.push(.60*x*(.92+.08*(1-z*z)),.11*(1-x*x)*(1-z*z)+.064*s,.64*z);
    uv.push(i/(n-1),j/(n-1));
  }
  for(let k=0;k<2;k++)for(let j=0;j<n-1;j++)for(let i=0;i<n-1;i++){
    const a=k*n*n+j*n+i,b=a+1,c=a+n,d=c+1;
    idx.push(...(k===1?[a,c,b,b,c,d]:[a,b,c,b,d,c]));
  }
  for(let j=0;j<n-1;j++)for(const [a,b] of [[j+1,j],[(n-1)*n+j,(n-1)*n+j+1],[j*n,(j+1)*n],[(j+1)*n+n-1,j*n+n-1]]){
    idx.push(a,b,a+n*n,b,b+n*n,a+n*n);
  }
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));
  g.setIndex(idx);g.computeVertexNormals();g.computeBoundingBox();return g;
}
export function createMedusaGeometries(){
  return {medusaFilm:membrane(),medusaLens:lens(.57,.35,.43),medusaRib:lens(.57,.27,.67),
    medusaTassel:lens(.44,.28,.59),medusaWire:lens(.35,.35,.73),medusaCuff:lens(.57,.51,.65),medusaMask:lens(.62,.54,.57)};
}
const vector=(v:V)=>new Vector3(...v);
function membraneRot(t:number,tilt:number):V{
  const x=new Vector3(Math.cos(t),0,-Math.sin(t));
  const z=new Vector3(Math.sin(t)*Math.cos(tilt),-Math.sin(tilt),Math.cos(t)*Math.cos(tilt));
  const y=z.clone().cross(x).normalize();
  const angle=new Euler().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z));
  return [angle.x,angle.y,angle.z];
}
type Segment={p:V;r:V};
const vv=new Vector3(),nn=new Vector3(),bb=new Vector3(),axis=new Vector3(),mb=new Matrix4(),e=new Euler();
function path(a:V[],len:number):Segment[]{
  const q=new CatmullRomCurve3(a.map(vector),false,'centripetal');
  return Array.from({length:len},(_,i)=>{
    const t=i/(len-1),base=q.getPointAt(t).toArray(),z=q.getTangentAt(t);
    axis.set(0,Math.abs(z.y)>.94?0:1,Math.abs(z.y)>.94?-1:0);
    vv.crossVectors(axis,z).normalize();nn.crossVectors(z,vv).normalize();bb.copy(z);
    e.setFromRotationMatrix(mb.makeBasis(vv,nn,bb));
    return {p:base,r:[e.x,e.y,e.z]};
  });
}
const frills=Array.from({length:4},(_,k)=>{
  const a=k*tau/4+.50;
  return path([polar(.22,3.17,a),polar(.42,2.77,a+.15),polar(.62,2.27,a-.34),
    polar(.48,1.72,a+.52),polar(.76,1.18,a+.48),polar(.55,.61,a+1.03)],105);
});
const hanging=Array.from({length:8},(_,k)=>{
  const s=k<4?-1:1,m=k%4,a=s*(m+.5)*Math.PI/4,b=polar(1.45,2.71,a);
  const c=m<2?2.43:2.15,h=.24+(m%3)*.074;
  return {
    jelly:path([b,polar(1.44,2.39,a),[b[0]*.97,1.67,b[2]-.16],[b[0]*.89,1.02,b[2]-.43],[b[0]*.83,h,b[2]-.63]],73),
    oracle:path([polar(.52,3.06,a),polar(.65,2.80,a+.10),polar(.70,2.31,a+.24),polar(.88,1.74,a+.19),
      polar(1.07,1.13,a+.33),polar(1.17,c-1.90,a+.44),polar(1.25,h+.095,a+.51)],73),
  };
});
const cuffMount=Array.from({length:4},(_,k)=>{
  const side=k<2?-1:1,v=k%2;
  return path([[side*.39,4.50-v*.18,.012-v*.04],[side*.71,4.40-v*.16,.03],[side*1.10,4.12-v*.17,.29+v*.06],
    [side*1.48,3.77-v*.15,.68],[side*1.69,3.55-v*.25,1.07],[side*1.82,3.37-v*.30,1.34]],105);
});
function make(p:P,geoKind:P['geoKind'],matKey:P['matKey'],baseScale:V,truckPos:V,mechaPos:V,truckRot:V=zero,mechaRot:V=zero):P{
  return {...p,geoKind,matKey,baseScale,truckPos,mechaPos,truckRot,mechaRot,window:[0,1],hingeArc:zero,spinRole:undefined};
}
export function finishMedusa(parts:readonly P[]):P[]{
 return parts.map(p=>{
  const n=p.name,j=+n.split('_').at(-1)!,a=p.beastAnim!,s=a.side<0?-1:1;
  if(n.startsWith('MedusaBellPetal_')||n.startsWith('MedusaCoreTorso_')){
    const ring=Math.floor(j/24),v=ring/14,cap=j%24,t=cap*tau/24,r=.10+1.56*Math.sin(v*Math.PI/2);
    const body=polar(r,4.12-1.24*v*v,t),pitch=-Math.atan2(2.48*v,2.45*Math.max(.22,Math.cos(v*Math.PI/2)));
    const w=Math.max(.18,r*Math.PI/12/.96),zSize=.19+.028*v;
    const k=Math.floor(j/2),u=k<110?k/109:(k-110)/69,phi=(j%16)*tau/16;
    const robot:V=k<110?[s*(.42+.84*Math.sin(Math.PI*u)),4.95-.76*u+.27*Math.sin(Math.PI*u),-.25-.40*Math.sin(Math.PI*u)]:polar(.41+.20*Math.sin(u*Math.PI),3.00+1.48*u,phi);
    const canal=cap%6===0||k===0;
    const type=canal?'medusaRib':'medusaFilm',material=canal?cyan:glass;
    return make(p,type,material,[w,.29,zSize],body,robot,membraneRot(t,-pitch),[.17,s*.60,s*(-.18+.52*u)]);
  }
  if(n.startsWith('MedusaBellRimPetal_')){
    const layer=Math.floor(j/120),k=j%120,t=k*tau/120,u=(k%60)/59,sl=k<60?-1:1;
    const ap=polar(1.56+.035*layer+.035*Math.cos(t*8),2.88-layer*.070+Math.cos(t*8)*.05,t);
    const bp:V=[sl*(.52+1.10*u),4.48+Math.sin(u*1.65)*(.65-layer*.085)-.064*layer,-.19-.61*u];
    const key=layer===0?'medusaRib':layer===3?'medusaFilm':'medusaTassel';
    return make(p,key,layer===0?cyan:layer===1?blue:layer===2?pear:glass,[.315,.25,.29],ap,bp,[.13,t,0],[.10,sl*.45,sl*.29]);
  }
  if(n.startsWith('MedusaBioHaloRing')||n.startsWith('MedusaWaistGirdle')){
    const halo=n.startsWith('MedusaBioHaloRing'),k=Math.floor(j/2),u=(halo?k/107:(k-108)/71),a0=s*u*Math.PI,band=j%9;
    const ap=polar(.52+.072*band,3.12+.042*(band%3-1),a0);
    const bp:V=halo?[s*(.29+.78*Math.sin(u*Math.PI)),4.52+.94*Math.cos(u*Math.PI),-.12-.31*Math.sin(u*Math.PI)]:polar(.36+.12*Math.sin(u*Math.PI),3.06+.10*Math.sin(a0*2),a0);
    return make(p,band%3===0?'medusaRib':'medusaCuff',band%3===0?cyan:band%3===1?pear:blue,[.32,.28,.31],ap,bp,[0,a0,0],[.12,a0,s*.27]);
  }
  if(n.startsWith('MedusaStingerTentacle_')){
    const k=(s<0?0:4)+a.limbIndex,rec=hanging[k],u=a.segU,model=rec.jelly[j],bot=rec.oracle[j];
    const base=[.25-.080*u,.255-.070*u,.35-.077*u] as V;
    const catchWeight=a.limbIndex===0?smooth((u-.42)/.17):0;
    return make(p,(catchWeight>.99?p.geoKind:j%11===1?'medusaTassel':'medusaWire'),j<3?pear:j%13===1?cyan:glass,catchWeight>.99?p.baseScale:base,
      mix(model.p,p.truckPos,catchWeight),bot.p,mix(model.r,p.truckRot,catchWeight),bot.r);
  }
  if(n.startsWith('MedusaOralWhipArm_')){
    const u=a.segU,k=(s<0?0:2)+a.limbIndex,frill=frills[k][j],cuff=cuffMount[k][j],preserve=smooth((u-.42)/.22);
    const f=u>.68,material=j%9<1?cyan:a.limbIndex===0?pear:blue;
    const scale:V=f?p.baseScale:[.36-.08*u,.37-.05*u,.39-.06*u];
    const px=frill.p.slice() as V;px[0]+=Math.sin(u*24+k)*.053*u;
    return make(p,f?p.geoKind:j%11<3?'medusaTassel':'medusaCuff',material,scale,px,mix(cuff.p,p.mechaPos,preserve),
      frill.r,mix(cuff.r,p.mechaRot,preserve));
  }
  if(j===0){
    return make(p,'medusaMask',blue,[.78,.76,.70],[0,3.19,.02],[0,5.12,.12],[0,0,0],[.09,0,0]);
  }
  if(j===2||j===3){
    const side=j===2?-1:1;
    return make(p,'medusaLens',eye,[.30,.16,.30],[side*.15,3.06,.46],[side*.20,5.16,.492],[0,side*.08,0],[0,side*.21,side*.26]);
  }
  if(j===4||j===5){
    const side=j===4?-1:1;
    return make(p,'medusaLens',dark,[.13,.12,.16],[side*.155,3.064,.53],[side*.211,5.16,.557],[0,0,0],[0,side*.12,side*.20]);
  }
  const u=j/279,theta=(j%24)*tau/24;
  const ap=polar(.42+.18*Math.sin(Math.PI*u),3.15+.39*u,theta);
  const b0=j<102,cy=b0?5.17+.49*u:4.84+.44*u;
  const bp:V=b0?[s*(.30+.10*Math.sin(u*4)),cy,.06+.16*Math.cos(theta)]:[Math.sin(theta)*(.37-.10*u),cy,.08+.22*Math.cos(theta)];
  return make(p,b0?'medusaRib':'medusaMask',j%11===3?cyan:j%7<2?pear:blue,[.25,.31,.29],ap,bp,[.17,theta,0],[.12,s*.18,s*.30]);
 });
}
