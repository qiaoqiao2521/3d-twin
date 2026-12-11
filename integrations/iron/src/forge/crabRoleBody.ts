/** Conserved king-crab hardware: real hinges, six Beast toes, four Fortress soles. No imported geometry. */
import {BufferGeometry,Float32BufferAttribute,CatmullRomCurve3,Euler,Matrix4,Quaternion,Vector3,SphereGeometry,CylinderGeometry,TorusGeometry} from 'three';
import type {FullForgePartBlueprint as P} from './forgeAssembly514';
type V=[number,number,number];
const tau=Math.PI*2,z0:V=[0,0,0],box=(k:number)=>Math.max(0,Math.min(1,k));
const recipe=[[.77,-.78],[.96,-.37],[.91,.29],[.67,.72],[.30,.93],[-.30,.93],[-.67,.72],[-.91,.29],[-.96,-.37],[-.77,-.78]];
function cast(rings:[z:number,w:number,h:number,y:number][]){
 const xyz:number[]=[],uv:number[]=[],ix:number[]=[],n=recipe.length;
 for(let j=0;j<rings.length;j++)for(let k=0;k<n;k++){
  const [z,w,h,y]=rings[j],[a,b]=recipe[k];xyz.push(a*w,b*h+y,z);uv.push(k/(n-1),j/(rings.length-1));
 }
 for(let j=0;j<rings.length-1;j++)for(let k=0;k<n;k++){const a=n*j+k,b=n*j+(k+1)%n;ix.push(a,b,a+n,b,b+n,a+n);}
 for(let k=1;k<n-1;k++){const t=(rings.length-1)*n;ix.push(0,k+1,k,t,t+k,t+k+1);}
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(xyz,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(ix);
 const shape=g.toNonIndexed();g.dispose();shape.computeVertexNormals();shape.computeBoundingBox();return shape;
}
const z=(z:number,w:number,h:number,y=0):[number,number,number,number]=>[z,w,h,y];
export function createCrabRoleMeshes(){
 const eye=new SphereGeometry(1,18,10);eye.scale(.54,.43,.33);
 const hinge=new CylinderGeometry(.46,.48,.60,12);hinge.rotateX(Math.PI/2);
 const pipe=new TorusGeometry(.44,.092,8,20);
 return {
  crabKeel:cast([z(-.62,.31,.26),z(-.41,.61,.49),z(.06,.67,.44),z(.44,.52,.31),z(.63,.31,.19)]),
  crabScute:cast([z(-.57,.40,.15),z(-.35,.63,.23),z(.10,.63,.24),z(.45,.49,.19),z(.61,.30,.108)]),
  crabSpur:cast([z(-.55,.28,.18),z(-.25,.47,.27),z(.12,.52,.22,-.03),z(.42,.31,.12,-.10),z(.63,.10,.068,-.18)]),
  crabPalm:cast([z(-.66,.34,.27),z(-.40,.64,.41,.014),z(.09,.71,.47,-.022),z(.47,.57,.29,-.071),z(.61,.38,.20,-.027)]),
  crabFinger:cast([z(-.66,.44,.36),z(-.39,.57,.39),z(.10,.51,.34,-.024),z(.43,.33,.24,-.077),z(.63,.14,.13,-.11)]),
  crabToe:cast([z(-.44,.33,.29),z(-.22,.54,.38),z(.12,.54,.29,-.035),z(.43,.42,.16,-.10),z(.590,.22,.12,-.12)]),
  crabIris:eye,crabHinge:hinge,crabNozzle:pipe,
 };
}
export const crabSide=(p:P): -1|1=>/_L(?:_|$)/.test(p.name)?-1:/_R(?:_|$)/.test(p.name)?1:(p.id&1)===0?-1:1;
type AA={p:Vector3,x:Vector3,y:Vector3,z:Vector3};
function path(points:V[],n:number):AA[]{
 const co=new CatmullRomCurve3(points.map(v=>new Vector3(...v)),false,'centripetal');
 return Array.from({length:n},(_,i)=>{
  const u=i/(n-1),zz=co.getTangentAt(u).normalize();
  const xx=new Vector3(0,Math.abs(zz.y)>.94?0:1,Math.abs(zz.y)>.94?-1:0).cross(zz).normalize(),yy=zz.clone().cross(xx);
  return {p:co.getPointAt(u),x:xx,y:yy,z:zz};
 });
}
const pt=(a:AA,w=0,h=0)=>a.p.clone().addScaledVector(a.x,w).addScaledVector(a.y,h).toArray();
const ag=(a:AA)=>new Euler().setFromRotationMatrix(new Matrix4().makeBasis(a.x,a.y,a.z)).toArray().slice(0,3) as V;
const C=(p:P,geoKind:P['geoKind'],matKey:P['matKey'],baseScale:V,truckPos:V,mechaPos:V,truckRot:V=z0,mechaRot:V=z0):P=>({...p,geoKind,matKey,baseScale,truckPos,mechaPos,truckRot,mechaRot,window:[0,1],hingeArc:z0,spinRole:p.name==='CrabSiegePincerJaw_L_84'?'cannon_barrel':undefined});
const red='crabHaematite',rust='crabOxide',iron='crabGunmetal',copper='crabIngot',ink='carbonStealth',eye='crabLensAmber',z2:V=[0,0,0];
export const CRAB_EYES=['CrabFortressHelm_2','CrabFortressHelm_3'] as const;
export const CRAB_PIN_MOUNT:V=[-1.49,4.31,1.89];
export const crabShoulder=(side:number,robot:boolean):V=>robot?[side*(side>0?1.10:.89),4.26,.21]:[side*.91,1.21,.65];
const leftOld=[[-1.2117578206,4.2625862594,2.3871345144],[-1.2488087942,3.3748374329,2.4705331769]] as V[];
const rightOld=[[1.4058789617,4.3062167278,2.5325105940],[1.3682695147,3.1883741105,2.6360960956]] as V[];
function elbow(s:number,b:boolean){
 const root=crabShoulder(s,b);
 return b?path([root,[s*1.28,4.12,.28],[s*1.48,3.93,.48],[s*1.76,3.73,.75],[s*1.73,3.62,1.08]],96):
  path([root,[s*1.18,1.30,.75],[s*1.49,1.20,.96],[s*1.65,1.03,1.24],[s*1.65,.98,1.68]],96);
}
function chela(s:number,b:boolean,f:number){
 const j=f===0?1:-1, tip=b?(s>0?rightOld:leftOld)[f]:[s*(s>0?1.69:1.41),j*(s>0?.24:.19)+(s>0?1.0:1.09),s>0?2.91:2.74] as V;
 const base=b?[s*1.70,3.61,1.00] as V:[s*1.65,.98,1.61] as V;
 const c=b?[[s*1.78,3.62+j*.19,1.31],[s*1.75,3.68+j*.48,1.58],[s*1.64,3.72+j*.51,1.94],[tip[0],tip[1],tip[2]],[tip[0]-s*.06,tip[1]-.025*j,tip[2]+.10]] as V[]:
 [[s*1.84,1.08+j*.17,1.82],[s*1.99,1.04+j*.31,2.15],[s*1.88,1.08+j*.36,2.48],[tip[0],tip[1],tip[2]],[tip[0]-s*.08,tip[1]-.03*j,tip[2]+.11]] as V[];
 return path([base,...c],72);
}
const legs=Array.from({length:6},(_,i)=>{
 const s=i<3?-1:1,k=i%3;
 const a0=s*(k===1?.89:.81),zz=[.49,-.16,-.76][k],toe=[1.26,-.30,-1.39][k];
 const a=path([[a0,1.06,zz],[s*1.40,1.20,zz+(toe-zz)*.13],[s*(1.80+.20*(k===1?1:0)),1.54,zz+(toe-zz)*.39],[s*(2.24+.09*(k===1?1:0)),1.34,zz+(toe-zz)*.62],[s*(2.68+.18*(k===1?1:0)),.56,zz+(toe-zz)*.89],[s*(2.90+.22*(k===1?1:0)),.113,toe]],70);
 const b=path([[s*(.50+.09*k),3.88+.14*k,-.36-.09*k],[s*(.77+.16*(2-k)),4.02+.22*k,-.51],[s*(1.15+.24*(2-k)),4.29+.31*k,-.63],[s*(1.42+.41*(2-k)),4.62+.39*k,-.82],[s*(1.49+.51*(2-k)),4.86+.42*k,-.87]],70);
 return [a,b];
});
const siege=Array.from({length:4},(_,i)=>{
 const s=i<2?-1:1,k=i%2,front=k===0,sg=front?1:-1;
 const a=path([[s*.37,.91,sg*.29],[s*.54,.83,sg*.39],[s*.75,.74,sg*.56],[s*.92,.60,sg*.53],[s*.88,.46,sg*.28]],145);
 const b=path([[s*.50,2.46,sg*.24],[s*.87,2.52,sg*.43],[s*1.31,2.49,sg*.75],[s*1.63,1.90,sg*1.03],[s*1.74,.88,sg*1.18],[s*1.78,.134,sg*(front?1.19:1.04)]],145);
 return [a,b];
});
const carA=path([[0,1.22,-1.31],[0,1.30,-.92],[0,1.35,-.48],[0,1.33,.02],[0,1.28,.56],[0,1.25,.98]],15);
const carB=path([[0,2.34,-.01],[0,2.69,.03],[0,3.08,.04],[0,3.48,.05],[0,3.87,.09],[0,4.39,.21]],15);
const arms=[-1,1].map(s=>({a:elbow(s,false),b:elbow(s,true),ja:[chela(s,false,0),chela(s,false,1)],jb:[chela(s,true,0),chela(s,true,1)]}));
const e=new Euler(),qa=new Quaternion(),qb=new Quaternion();
export function foldCrabRole(b:P,p:number,x:V,r:V){
 const t=p*p*(3-2*p);
 for(let j=0;j<3;j++)x[j]=b.truckPos[j]+(b.mechaPos[j]-b.truckPos[j])*t;
 qa.setFromEuler(e.set(...b.truckRot));qb.setFromEuler(e.set(...b.mechaRot));qa.slerp(qb,t);e.setFromQuaternion(qa);
 [r[0],r[1],r[2]]=[e.x,e.y,e.z];return t;
}
export function finishCrabRole(part:readonly P[]){
 return part.map(p=>{
  const i=p.id,n=p.name,s=crabSide(p),b=s<0?arms[0]:arms[1];
  if(n.startsWith('CrabCarapace')){
   const k=Math.floor(i/24),j=i%24,u=k/14,t=j*tau/24;
   const d=.46+.65*Math.sin(Math.PI*(.14+.70*u)),h=.31+.20*Math.sin(Math.PI*(.15+.64*u));
   const ap=pt(carA[k],d*Math.cos(t),h*Math.sin(t)),bp=pt(carB[k],(.50+.31*u)*Math.cos(t),(.42+.12*u)*Math.sin(t));
   const spine=n.startsWith('CrabCarapaceSpike')&&(j%2===0||j===9||j===17)&&k>2&&k<13;
   if(spine){ap[1]+=.055;bp[1]+=.055;}
   return C(p,spine?'crabSpur':j%4===0?'crabKeel':'crabScute',spine?rust:[4,12,20].includes(j)?iron:k===3||k===10?rust:red,
    spine?[.453,.565,.403]:[.37,.40,.43],ap,bp,ag(carA[k]),ag(carB[k]));
  }
  if(n.startsWith('CrabChelipedArm')){
   const j=Number(n.split('_').at(-1)),u=j/95,th=.27+(.22+.034*s)*u;
   const a=b.a[j],q=b.b[j],part=j%12===2?'crabHinge':j<64?'crabKeel':'crabPalm';
   return C(p,part,j%13===2?copper:j%7===0?iron:red,[th*(1.45+.24*s),th*1.28,.36],pt(a),pt(q),ag(a),ag(q));
  }
  if(n.startsWith('CrabSiegePincerJaw')){
   const j=Number(n.split('_').at(-1)),k=Math.floor(j/2),f=j%2,u=k/71,a=b.ja[f][k],q=b.jb[f][k];
   const ap=pt(a),bp=pt(q);const size=(.52+.055*s)*(1-.64*u);
   if(j===134||j===135){
    const exact=(s>0?rightOld:leftOld)[f];bp.splice(0,3,...exact);
   }
   if(n==='CrabSiegePincerJaw_L_84')return C(p,'crabNozzle',copper,[.51,.51,.41],pt(a),CRAB_PIN_MOUNT,ag(a),[.09,.09,0]);
   const tooth=k%9===7&&k>18&&k<65;
   return C(p,tooth?'crabSpur':u<.38?'crabPalm':'crabFinger',tooth?copper:k%13===2?iron:k<20?rust:red,
     [size*(tooth?.69:1.25),size*(tooth?.84:1.08),Math.max(.238,size*.96)],ap,bp,ag(a),ag(q));
  }
  if(n.startsWith('CrabWalkingLeg')){
   const [,side,l,j]=n.split('_'),key=+l,k=+j,u=k/69,entry=legs[(side==='L'?0:3)+key];
   const [a,b]=entry.map(branch=>branch[k]),ring=k%11===0||k===33||k===34;
   const radius=.34-.11*u+.023*Math.sin(u*Math.PI);
   return C(p,k>=67?'crabToe':ring?'crabHinge':'crabScute',ring?copper:k>=64?iron:k>11&&k<48?red:rust,
    [radius,radius*.95,.32-.04*u],pt(a),pt(b),ag(a),ag(b));
  }
  if(n.startsWith('CrabFortressLeg')){
   const [,side,l,j]=n.split('_'),key=+l,k=+j,u=k/144,entry=siege[(side==='L'?0:2)+key];
   const [a,b]=entry.map(branch=>branch[k]),ring=k%17===0||k===56;
   const radius=.49-.121*u+.069*Math.sin(u*Math.PI);
   const offset=(k<135?Math.sin(k%5*tau/5):0)*radius*.18;
   return C(p,k>=136?'crabToe':ring?'crabHinge':u>.52?'crabScute':'crabKeel',k>=136?iron:ring?copper:k%13===1?rust:red,
    [radius*.94,radius,.37],pt(a,offset),pt(b,offset),ag(a),ag(b));
  }
  if(n.startsWith('CrabVentralPlastron')){
   const j=Number(n.split('_').at(-1)),k=Math.floor(j/24),t=j%24*tau/24,u=k/14;
   const a:V=[(.55+.30*Math.sin(u*Math.PI))*Math.sin(t),.80+.23*Math.cos(t),.65-u*1.77];
   const b:V=[(.53+.22*Math.sin(u*Math.PI))*Math.sin(t),2.14+u*.71,.06+(.54+.12*Math.sin(u*Math.PI))*Math.cos(t)];
   return C(p,k%3===1?'crabScute':'crabKeel',k%6===2?copper:j%4===2?iron:rust,[.39,.38,.38],a,b,[.24,.25*Math.sin(t),.12*s],[.06,t*.64,s*.16]);
  }
  const j=Number(n.split('_').at(-1)),u=(j%40)/39;
  if(j<2)return C(p,'crabKeel',iron,[1.43,.89,.74],[0,1.32,1.02+j*.02],[0,4.35,.26+j*.02],[.13,0,0],[.03,0,0]);
  if(j===2||j===3){
   const side=j===2?-1:1;
   return C(p,'crabIris',eye,[.34,.39,.38],[side*.556,1.61,1.37],[side*.226,4.54,.66],[0,side*.38,0],[0,side*.23,side*.19]);
  }
  if(j===4||j===5){
   const side=j===4?-1:1;
   return C(p,'crabIris',ink,[.25,.21,.26],[side*.587,1.60,1.453],[side*.239,4.548,.744],[0,side*.38,0],[0,side*.23,side*.19]);
  }
  if(j<68){
   const k=Math.floor((j-6)/2),u=k/30,side=j%2?1:-1;
   const a:V=[side*(.32+u*.21),1.35+u*.23,1.13+u*.20],b:V=[side*(.15+u*.09),4.34+u*.23,.39+u*.21];
   return C(p,k%5===0?'crabHinge':'crabKeel',k%5===0?copper:iron,[.229,.275,.29],a,b,[.11,s*.30,.09],[.076,side*.24,-side*.12]);
  }
  if(j<152){
   const q=Math.floor((j-68)/2),u=Math.floor(q/7)/5,t=(q%7)*.64;
   const a:V=[s*(.08+.41*u),1.13+.10*Math.sin(t)+.087*u,.99+.29*Math.cos(t*.43)];
   const b:V=[s*(.075+.24*u),4.20+.13*Math.sin(t)+u*.13,.39+.20*Math.cos(t*.37)];
   return C(p,'crabFinger',q%4===0?copper:iron,[.24,.23,.27],a,b,[.27,s*.22,t*.17],[.11,s*.18,t*.15]);
  }
  const k=j-152,h=Math.floor(k/16)/7,t=(k%16)*tau/16;
  const a:V=[Math.cos(t)*(.40+.05*h),1.38+Math.sin(t)*(.14+.06*h),1.03-.32*h];
  const headB:V=[Math.cos(t)*(.21+.04*h),4.47+Math.sin(t)*(.23+.07*h),.23-.32*h];
  return C(p,k%9===1?'crabSpur':'crabScute',k%9===1?rust:k%7===2?copper:iron,[.31,.28,.36],a,headB,[.08,s*.07,t],[0,s*.12,t]);
 });
}
