// Original directional red-bird hardware. No museum assets imported.
import {BufferGeometry,CatmullRomCurve3,Euler,Float32BufferAttribute,Matrix4,Quaternion,Vector3} from 'three';
import type {FullForgePartBlueprint} from './forgeAssembly514';
type P=FullForgePartBlueprint;
export type ZhuPos=[number,number,number];
type V=ZhuPos;
type Ring=[z:number,w:number,h:number,y:number];
const z0:V=[0,0,0];
export const zhuSideOf=(n:string): -1|1=>/_L(?:_|$)/.test(n)||n.endsWith('LeftIonEmitter')?-1:1;
export const zhuIndex=(n:string)=>Number(n.slice(n.lastIndexOf('_')+1));
const outline=[[-.70,-.77],[.70,-.77],[.98,-.18],[.89,.30],[.61,.83],[-.61,.83],[-.89,.30],[-.98,-.18]];
function solid(r:Ring[]){
 const p:number[]=[],uv:number[]=[],ix:number[]=[];
 r.forEach(([z,w,h,y],j)=>outline.forEach(([a,b],k)=>{p.push(w*a,b*h+y,z);uv.push(k/7,j/(r.length-1));}));
 for(let j=0;j<r.length-1;j++)for(let k=0;k<8;k++){const a=j*8+k,b=j*8+(k+1)%8;ix.push(a,b,a+8,b,b+8,a+8);}
 for(let k=1;k<7;k++){const q=(r.length-1)*8;ix.push(0,k+1,k,q,q+k,q+k+1);}
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(ix);
 const n=g.toNonIndexed();g.dispose();n.computeVertexNormals();n.computeBoundingBox();n.computeBoundingSphere();return n;
}
const r=(z:number,w:number,h:number,y=0):Ring=>[z,w,h,y];
export function createZhuGeometries(){return {
 zhuShell:solid([r(-.57,.42,.28),r(-.34,.66,.38),r(.09,.72,.38),r(.44,.59,.30),r(.58,.32,.18)]),
 zhuCheek:solid([r(-.59,.51,.30),r(-.29,.57,.40),r(.14,.65,.38),r(.45,.51,.27,-.018),r(.56,.33,.14,-.04)]),
 zhuFeather:solid([r(-.65,.47,.19),r(-.43,.70,.22,.03),r(.05,.80,.16,.018),r(.43,.61,.11,-.014),r(.69,.19,.05,-.041)]),
 zhuSpine:solid([r(-.53,.41,.31),r(-.29,.55,.40),r(.16,.49,.34),r(.55,.30,.24)]),
 zhuGold:solid([r(-.60,.28,.30),r(-.27,.40,.45),r(.18,.45,.42),r(.58,.23,.24)]),
 zhuToe:solid([r(-.55,.38,.33),r(-.28,.57,.44),r(.11,.54,.39),r(.41,.42,.29),r(.58,.14,.16,-.02)]),
 zhuBeak:solid([r(-.61,.62,.47),r(-.24,.68,.42),r(.17,.51,.36,-.014),r(.44,.31,.23,-.030),r(.64,.11,.11,-.095)]),
 zhuEye:solid([r(-.063,.079,.037),r(-.035,.11,.066),r(.026,.106,.057),r(.068,.071,.047)]),
 zhuBlade:solid([r(-.60,.53,.24),r(-.29,.66,.24,.02),r(.23,.64,.19,.015),r(.51,.44,.11,-.01),r(.58,.29,.07,-.022)]),
 zhuCrest:solid([r(-.63,.59,.23),r(-.35,.68,.25),r(.15,.51,.17,.025),r(.45,.36,.10,.015),r(.64,.11,.07,-.01)]),
};}
function vec(a:V){return new Vector3(...a);}
function curve(points:V[],n:number){
 const c=new CatmullRomCurve3(points.map(vec),false,'centripetal');
 return Array.from({length:n},(_,i)=>{
  const u=i/(n-1),z=c.getTangentAt(u).normalize(),x=(Math.abs(z.y)>.94?new Vector3(0,0,-1):new Vector3(0,1,0)).cross(z).normalize(),y=z.clone().cross(x);
  return {p:c.getPointAt(u),x,y,z};
 });
}
type Frame=ReturnType<typeof curve>[number];
function at(f:Frame,x=0,y=0,z=0):V{return f.p.clone().addScaledVector(f.x,x).addScaledVector(f.y,y).addScaledVector(f.z,z).toArray();}
function angle(f:Frame):V{return new Euler().setFromRotationMatrix(new Matrix4().makeBasis(f.x,f.y,f.z)).toArray().slice(0,3) as V;}
const lean=(u:number)=>Math.max(0,Math.min(1,u));
const scar:P['matKey']='zhuVermilion',ox:P['matKey']='zhuLacquer',warm:P['matKey']='zhuBrass',dark:P['matKey']='carbonStealth',steel:P['matKey']='brushedTitanium',optic:P['matKey']='zhuEyeAmber';
const made=(p:P,g:P['geoKind'],m:P['matKey'],scale:V,A:V,B:V,ar:V=z0,br:V=z0):P=>({...p,geoKind:g,matKey:m,baseScale:scale,truckPos:A,mechaPos:B,truckRot:ar,mechaRot:br,window:[0,1],hingeArc:z0,spinRole:undefined});
export const ZHU_SOLES=['ZhuquePhoenixHelm_Leg_L_280','ZhuquePhoenixHelm_Leg_R_280'] as const;
export const ZHU_EYES=['ZhuquePhoenixHelm_Eye_L','ZhuquePhoenixHelm_Eye_R'] as const;
export const ZHU_BEAK='ZhuquePhoenixHelm_Battlemask';
export const ZHU_BLADE='ZhuquePhoenixHelm_WeaponPart_192';
export const zhuWingJoint=(s:number):V=>[s*.35,1.96,.31];
export const zhuRobotWing=(s:number):V=>[s*.46,2.81,.01];
export const ZHU_FAN_DOCK:V=[0,1.85,-.48],ZHU_WRIST_DOCK:V=[-.76,2.36,.91];
const chestA=curve([[0,1.70,-.90],[0,1.83,-.49],[0,1.87,-.10],[0,1.92,.29],[0,2.00,.50],[0,2.17,.58],[0,2.43,.56]],17);
const chestB=curve([[0,1.39,-.012],[0,1.68,.06],[0,1.97,.11],[0,2.30,.10],[0,2.65,.12],[0,2.92,.17],[0,3.14,.20]],17);
const headA=curve([[0,2.25,.49],[0,2.42,.56],[0,2.57,.61],[0,2.66,.71],[0,2.64,.83],[0,2.58,.93]],8);
const headB=curve([[0,2.88,.18],[0,3.07,.22],[0,3.23,.26],[0,3.34,.31],[0,3.36,.42],[0,3.32,.52]],8);
const tracks=[-1,1].map(s=>({
 s, armA:curve([[.30*s,1.96,.31],[.55*s,1.99,.36],[.83*s,2.05,.40],[1.19*s,2.10,.42],[1.67*s,2.16,.41],[2.10*s,2.16,.35]],20),
 armB:curve([zhuRobotWing(s),[s*.69,2.83,.20],[s*.88,2.67,.31],[s*.97,2.47,.42],[s*.84,2.32,.66],s<0?ZHU_WRIST_DOCK:[.82,2.17,.58]],20),
 legA:curve([[s*.31,1.72,-.41],[s*.42,1.55,-.47],[s*.475,1.23,-.66],[s*.52,.84,-.73],[s*.46,.47,-.63],[s*.47,.16,-.39]],29),
 legB:curve([[s*.36,1.67,.025],[s*.50,1.49,.04],[s*.59,1.19,.15],[s*.64,.79,.09],[s*.59,.46,.23],[s*.60,.16,.34]],29),
 wingA:curve([[s*.33,1.94,.27],[s*.66,1.98,.35],[s*1.10,2.08,.46],[s*1.82,2.18,.51],[s*2.60,2.28,.32],[s*3.26,2.33,.07],[s*3.90,2.45,-.23]],12),
 wingB:curve(s>0?[[.45,2.81,.03],[.79,2.94,-.08],[1.07,3.10,-.21],[1.42,3.35,-.34],[1.76,3.55,-.39],[2.10,3.75,-.38]]:
 [[-.46,2.80,.03],[-.77,2.92,.00],[-1.02,3.06,-.10],[-1.27,3.17,-.22],[-1.54,3.16,-.39],[-1.83,3.02,-.51]],12),
}))
const tails=Array.from({length:5},(_,k)=>{
 const s=k-2;
 return {
  a:curve([[s*.097,1.85,-.53],[s*.19,1.76,-.81],[s*.29,1.80,-1.08],[s*.41,1.93,-1.62],[s*.58,2.05,-(2.26-Math.abs(s)*.24)],[s*.70,2.36-Math.abs(s)*.123,-(3.18-Math.abs(s)*.33)]],21),
  b:curve([[s*.097,1.89,-.12],[s*.13,1.79,-.26],[s*.25,1.70,-.48],[s*.34,1.51,-.54],[s*.44,1.14,-.67],[s*.48,.95+Math.abs(s)*.092,-.95]],21)
 };
});
const bladeA=curve([[0,1.85,-.46],[0,1.83,-.73],[0,1.90,-1.04],[0,1.99,-1.54],[0,2.15,-2.20],[0,2.42,-3.09]],25);
const bladeB=curve([ZHU_WRIST_DOCK,[-.82,2.36,1.14],[-.86,2.43,1.39],[-.91,2.55,1.69],[-1.0,2.66,2.18],[-1.09,2.78,2.76]],25);
export function makeZhuque(src:readonly P[]){
 return src.map(p=>{
  const i=p.id,n=p.name,side=zhuSideOf(n),S=tracks[side>0?1:0];
  if(i<3){
   const a=[0,1.96,.56+i*.035] as V,b=[0,2.55,.428+i*.038] as V;
   return made(p,i?'zhuGold':'zhuCheek',i?warm:optic,[.43,.42,.41],a,b);
  }
  if(i<360){
   const q=i-3,j=Math.floor(q/21),k=q%21,t=k*2*Math.PI/21,u=j/16,a=chestA[j],b=chestB[j];
   const w=.287+.28*Math.sin(Math.PI*(.104+.81*u)),h=.19+.27*Math.sin(Math.PI*(.10+.73*u));
   return made(p,k%7===0?'zhuSpine':'zhuShell',k===4||k===5?warm:k%7===0?dark:k%3?scar:ox,[.42,.381,.43],
    at(a,w*Math.cos(t),h*Math.sin(t)),at(b,(.23+.48*w)*Math.cos(t),(.12+.29*h)*Math.sin(t)),angle(a),angle(b));
  }
  if(i<780){
   const q=i-360,j=q%84,k=Math.floor(j/4),n=j%4,w=Math.floor(q/84),a=tails[w].a[k],b=tails[w].b[k],u=k/20,t=n*Math.PI/2;
   const h=(.074+.040*Math.sin(u*Math.PI))*(1-.71*u);
   return made(p,n===0?'zhuSpine':'zhuFeather',n===2||n===0?warm:n===1?scar:ox,
    [.32-.11*u,.31-.095*u,.52-.10*u],at(a,h*Math.cos(t),h*Math.sin(t)),at(b,.83*h*Math.cos(t),.7*h*Math.sin(t)),angle(a),angle(b));
  }
  if(i<1260){
   const q=zhuIndex(n),j=Math.floor(q/12),k=q%12,t=k*Math.PI/6,a=S.armA[j],b=S.armB[j],sp=.112+.063*Math.sin(Math.PI*j/19);
   return made(p,k%4===0?'zhuSpine':'zhuShell',k===0||k===3?warm:k===2?dark:k%4===0?ox:scar,[.374,.371,.394],
    at(a,sp*Math.cos(t),sp*Math.sin(t)),at(b,(sp+.043)*Math.cos(t),(sp+.015)*Math.sin(t)),angle(a),angle(b));
  }
  if(i<1332){
   const q=zhuIndex(n),j=q%24,t=j*Math.PI/23,u=(q-24)/11;
   const a:V=q<24?[side*.46*Math.sin(t),2.34+.48*Math.cos(t),.30]:[side*(.19+.22*u),2.12+u*.34,.31];
   const b:V=q<24?[side*.55*Math.sin(t),3.17+.56*Math.cos(t),.071]:[side*(.13+.38*u),2.72+u*.30,.10];
   return made(p,q%7===0?'zhuCrest':'zhuGold',q%8===0?'zhuHaloAmber':warm,[.334,.389,.420],a,b,[.05,0,side*t],[.07,0,side*t]);
  }
  if(i<1620){
   const n0=+n.slice(n.lastIndexOf('_')+1)-36,j=n0%12,k=Math.floor(n0/12),u=j/11,v=k/11,a=S.wingA[j],b=S.wingB[j];
   // Joined wing shoulder along row zero; contour grows into overlapping, real three-dimensional feathers.
   const chord=(.84+.24*Math.sin(Math.PI*u)-.41*u)*v;
   const x=side*(.07+.48*u)*v, z=-chord-.07*v*v;
   const ax:[number,number,number]=[a.p.x+x,a.p.y+.085*v*Math.sin(u*Math.PI)-.065*v,a.p.z+z];
   const bx:V=[b.p.x+side*(.09+.15*u)*v,b.p.y-(.27+.30*u)*v,b.p.z-(.45+.25*u)*v];
   return made(p,k===0?'zhuSpine':'zhuFeather',k===0||k===11&&j%3===0?warm:k<3?ox:k%4===2?warm:scar,
    [k===0?.44:.43+u*.04,k===0?.52:.34,k===0?.61:.55],
    ax,bx,[.09+v*.12,side*(.24+u*.54),side*.055],[.41+v*.52,side*(.68+u*.12),side*.23]);
  }
  if(i<2200){
   const q=zhuIndex(n),j=Math.min(28,Math.floor(q/10)),k=q%10,t=k*Math.PI/5,a=S.legA[j],b=S.legB[j];
   if(q>=280){
    const digit=(k-1)%3-1,rank=Math.max(0,Math.floor((k-1)/3)),toe=k===0?0:digit,arch=k===0?.123:.144+rank*.017;
    return made(p,'zhuToe',k===0?dark:rank===2?warm:rank===1?steel:scar,[k===0?.57:.24,k===0?.53:.26,k===0?.60:.38],
     [side*.47+toe*(.078+rank*.044),arch+(rank===2?.013:0),-.40+rank*.104+(k? .094:0)],
     [side*.60+toe*(.086+rank*.026),arch,.30+rank*.101+(k?.064:0)],
     [rank===2?.24:.02,toe*.19,0],[rank===2?.22:.02,toe*.11,0]);
   }
   const e=.063+.080*Math.sin(j*Math.PI/28)*(1-.64*j/28),f=e*.77;
   return made(p,k%5===0?'zhuSpine':'zhuCheek',k===3||j>=23&&k<3?warm:k%5===0?dark:k===7?steel:scar,[.313,.324,.401],
    at(a,f*Math.cos(t),f*Math.sin(t)),at(b,(e+.021)*Math.cos(t),(e+.006)*Math.sin(t)),angle(a),angle(b));
  }
  if(n===ZHU_EYES[0]||n===ZHU_EYES[1]){
   return made(p,'zhuEye',optic,[1.30,1.31,1.35],[side*.281,2.627,.975],[side*.186,3.294,.721],[-.034,side*.74,0],[.02,side*.19,0]);
  }
  if(i===2200)return made(p,'zhuCheek',ox,[.63,.62,.60],[0,2.55,.67],[0,3.23,.36]);
  if(i===2201)return made(p,'zhuCrest',warm,[.38,.30,.63],[0,2.70,.41],[0,3.53,.36],[-.52,Math.PI,0],[-.71,Math.PI,0]);
  if(i===2202)return made(p,'zhuBeak',warm,[.354,.303,.708],[0,2.539,1.094],[0,3.158,.62],[-.12,0,0],[.59,0,0]);
  if(i<2221){const j=+n.slice(n.lastIndexOf('_')+1),u=j/7;
   return made(p,'zhuCrest',j===6?warm:scar,[.25,.26,.39],
    [side*(.063+.135*u),2.71+.145*u,.52-.70*u],[side*(.10+.10*u),3.43+.25*u,.35-.18*u],
    [.69+u*.34,side*.18,side*.14],[.87+u*.31,side*.21,side*.31]);
  }
  if(i<2280){
   const j=i-2221,k=Math.min(7,Math.floor(j/8)),t=(j%8)*Math.PI/4,a=headA[k],b=headB[k];
   const w=.165+.076*Math.sin(k*Math.PI/7),h=.105+.044*Math.sin(k*Math.PI/7);
   return made(p,k%4===0?'zhuCheek':'zhuShell',j%12===0?warm:j%3===0?dark:scar,[.34,.267,.413],
    at(a,w*Math.cos(t),h*Math.sin(t)),at(b,.79*w*Math.cos(t),.97*h*Math.sin(t)),angle(a),angle(b));
  }
  const j=i-2280,k=Math.floor(j/8),q=j%8,t=q*Math.PI/4,a=bladeA[k],b=bladeB[k],u=k/24;
  const w=.097*(1-u)+.064;
  return made(p,q===0?'zhuSpine':'zhuBlade',q===4?steel:q===1||q===7?warm:q===3&&k%5===0?optic:ox,[.303,.288,.405],
   at(a,w*Math.cos(t),.061*Math.sin(t)),at(b,(w+.017)*Math.cos(t),.048*Math.sin(t)),angle(a),angle(b));
 });
}
const qa=new Quaternion(),qb=new Quaternion(),e=new Euler();
const smooth=(p:number)=>{const a=lean(p);return a*a*(3-2*a);};
export function foldZhu(p:P,t:number,pos:V,rot:V){
 const u=smooth(t);
 for(let j=0;j<3;j++)pos[j]=p.truckPos[j]+(p.mechaPos[j]-p.truckPos[j])*u;
 qa.setFromEuler(e.set(...p.truckRot));qb.setFromEuler(e.set(...p.mechaRot));qa.slerp(qb,u);e.setFromQuaternion(qa);rot[0]=e.x;rot[1]=e.y;rot[2]=e.z;
 return u;
}
export function zhSole(n:string){return ZHU_SOLES.indexOf(n as typeof ZHU_SOLES[number]);}
export function zhBodyCluster(p:P){return p.id<360?0:p.id<780?1:p.id<1260?zhuSideOf(p.name)<0?2:3:p.id<1620?zhuSideOf(p.name)<0?2:3:p.id<2200?zhuSideOf(p.name)<0?4:5:p.id<2280?0:1;}
