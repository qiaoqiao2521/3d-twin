/** Load-bearing osteoderm plates and paired solid club; original game geometry. */
import {BufferGeometry,CatmullRomCurve3,Euler,Float32BufferAttribute,Matrix4,Quaternion,Vector3} from 'three';
import type {FullForgePartBlueprint} from './forgeAssembly514';
type P=FullForgePartBlueprint;
type V=[number,number,number];
type Ring=[z:number,halfX:number,halfY:number,centerY:number];
const profile=[[-.58,-1],[.58,-1],[.93,-.63],[1,.35],[.59,.89],[-.59,.89],[-1,.35],[-.93,-.63]];
function hull(r:Ring[]){
 const pts:number[]=[],ix:number[]=[],uv:number[]=[];
 r.forEach(([z,x,y,c],j)=>profile.forEach(([u,v],i)=>{pts.push(u*x,c+v*y,z);uv.push(i/7,j/(r.length-1));}));
 for(let j=0;j<r.length-1;j++)for(let i=0;i<8;i++){const a=j*8+i,b=j*8+(i+1)%8;ix.push(a,b,a+8,b,b+8,a+8);}
 for(let k=1;k<7;k++){const e=(r.length-1)*8;ix.push(0,k+1,k,e,e+k,e+k+1);}
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pts,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(ix);
 const n=g.toNonIndexed();g.dispose();n.computeVertexNormals();n.computeBoundingBox();n.computeBoundingSphere();return n;
}
const r=(z:number,x:number,y:number,c=0):Ring=>[z,x,y,c];
export function createAnkyloGeometries(){
 return {
  ankyloBackscute:hull([r(-.56,.49,.19,-.11),r(-.42,.71,.31),r(-.22,.82,.48,.07),r(.10,.77,.45,.057),r(.45,.56,.30),r(.57,.33,.17,-.10)]),
  ankyloMosaicTrim:hull([r(-.54,.53,.26,-.13),r(-.37,.73,.43),r(.20,.70,.36,.04),r(.45,.43,.19,-.02),r(.57,.11,.07,-.15)]),
  ankyloScuteRim:hull([r(-.54,.49,.34,-.05),r(-.38,.66,.42,.01),r(.08,.73,.56,.07),r(.44,.55,.28,.01),r(.56,.24,.13,-.09)]),
  ankyloLoadPin:hull([r(-.55,.40,.41),r(-.42,.60,.61),r(-.25,.58,.57),r(.36,.55,.56),r(.52,.36,.36)]),
  ankyloColumnCast:hull([r(-.56,.42,.39),r(-.37,.61,.54),r(.06,.60,.62),r(.39,.54,.52),r(.55,.40,.31)]),
  ankyloFootTread:hull([r(-.54,.50,.42),r(-.36,.65,.48),r(.18,.68,.48),r(.48,.60,.35,-.04),r(.61,.40,.24,.017)]),
  ankyloKnobL:hull([r(-.55,.40,.26,-.06),r(-.39,.63,.44,.006),r(-.15,.77,.55,.04),r(.23,.73,.53,.039),r(.46,.54,.36,-.05),r(.56,.35,.23,-.07)]),
  ankyloKnobR:hull([r(-.54,.35,.21,-.07),r(-.32,.62,.43,.005),r(.06,.67,.49,.07),r(.36,.58,.42,.04),r(.54,.37,.24,-.02)]),
  ankyloHandle:hull([r(-.54,.40,.30),r(-.41,.51,.48),r(-.07,.52,.48),r(.39,.48,.43),r(.54,.36,.26)]),
  ankyloSkullBeak:hull([r(-.55,.44,.54),r(-.32,.66,.61),r(-.06,.64,.54,.02),r(.26,.54,.42,-.065),r(.52,.38,.24,-.15),r(.60,.24,.14,-.21)]),
  ankyloCornerHorn:hull([r(-.50,.40,.41,-.15),r(-.30,.55,.53,-.06),r(.03,.47,.57,.09),r(.31,.30,.40,.19),r(.60,.034,.047,.26)]),
  ankyloBrowCanopy:hull([r(-.55,.37,.29),r(-.35,.55,.58,.08),r(-.04,.63,.64,.06),r(.32,.60,.50,-.02),r(.54,.44,.31,-.07)]),
  ankyloOptic:hull([r(-.048,.079,.047),r(-.024,.095,.054),r(.018,.094,.045),r(.049,.069,.033,-.003)]),
 };
}
const v=(p:V)=>new Vector3(...p),t=(q:Vector3):V=>q.toArray();
function frames(points:V[],n:number){
 const c=new CatmullRomCurve3(points.map(v),false,'centripetal');
 return Array.from({length:n},(_,i)=>{
  const u=i/(n-1),z=c.getTangentAt(u).normalize();
  const x=(Math.abs(z.y)>.93?new Vector3(0,0,-1):new Vector3(0,1,0)).cross(z).normalize();
  const up=z.clone().cross(x);if(x.x<-.30){x.negate();up.negate();}
  return {p:c.getPointAt(u),x,y:up,z};
 });
}
type F=ReturnType<typeof frames>[number];
const at=(f:F,x=0,y=0,z=0)=>t(f.p.clone().addScaledVector(f.x,x).addScaledVector(f.y,y).addScaledVector(f.z,z));
const turn=(f:F)=>{const e=new Euler().setFromRotationMatrix(new Matrix4().makeBasis(f.x,f.y,f.z));return [e.x,e.y,e.z] as V;};
const N:V=[0,0,0];
const basalt:P['matKey']='ankyloBasalt',warm:P['matKey']='ankyloAntiqueVerdigris',gun:P['matKey']='darkGunmetal',silver:P['matKey']='brushedTitanium',pin:P['matKey']='hydraulicBrass';
function solid(p:P,geo:P['geoKind'],mat:P['matKey'],scale:V,alt:V,robot:V,altR:V=N,robotR:V=N):P{
 return {...p,geoKind:geo,matKey:mat,baseScale:scale,truckPos:alt,mechaPos:robot,truckRot:altR,mechaRot:robotR,
  window:[0,1],hingeArc:N,spinRole:undefined};
}
const tailA=frames([[0,1.23,-1.02],[0,1.16,-1.46],[.025,1.04,-1.90],[.034,1.025,-2.49],[.046,1.035,-3.18],[.046,1.049,-3.78]],22);
const tailB=frames([[.56,2.26,.37],[.75,2.13,.65],[.88,1.98,.99],[.94,1.90,1.46],[.97,1.86,2.03],[.99,1.82,2.55]],22);
const headA=frames([[0,1.25,.90],[0,1.34,1.19],[0,1.32,1.45],[0,1.29,1.72],[0,1.20,1.94]],14);
const headB=frames([[0,2.53,.34],[0,2.80,.37],[0,3.02,.43],[0,3.22,.58],[0,3.26,.69]],14);
const waistA=frames([[0,1.12,-1.27],[0,1.12,-.82],[0,1.16,-.26],[0,1.17,.40],[0,1.22,1.02]],14);
const waistB=frames([[0,1.58,-.16],[0,1.78,-.13],[0,2.10,.15],[0,2.33,.29],[0,2.67,.35]],14);
const supports=([-1,1] as const).map(s=>({
 foreA:frames([[s*.72,1.26,.86],[s*.88,1.07,.89],[s*.90,.69,1.08],[s*.86,.36,.76],[s*.90,.19,1.12]],26),
 foreB:frames(s<0?[[-.67,2.61,.20],[-.94,2.44,.43],[-.99,2.16,.73],[-.93,2.07,.93],[-.85,2.06,1.18]]
  :[[.65,2.63,.22],[.93,2.40,.47],[1.02,2.24,.70],[.87,2.12,.84],[.89,2.10,.96]],26),
 hindA:frames([[s*.78,1.29,-.82],[s*.96,1.12,-.84],[s*1.02,.77,-.67],[s*.98,.40,-1.13],[s*.95,.19,-.96]],29),
 hindB:frames([[s*.51,1.80,-.05],[s*.64,1.52,-.06],[s*.68,1.17,s>0?.36:-.17],[s*.75,.62,s>0?.24:-.46],[s*.82,.19,s>0?.30:-.40]],29),
}));
const index=(n:string)=>+n.slice(n.lastIndexOf('_')+1);
export const ANKYLO_SOLES=['AnkyloDwarvenArm_460','AnkyloDwarvenArm_461','ShinGreaveGuard_Ankylo_560','ShinGreaveGuard_Ankylo_561'] as const;
export const ANKYLO_OPTICS=['AnkyloBarrelSlitOptic_0','AnkyloBarrelSlitOptic_1','AnkyloBarrelSlitOptic_2','AnkyloBarrelSlitOptic_3'] as const;
export const ANKYLO_KNOBS=['AnkyloMeteorMace_358','AnkyloMeteorMace_359'] as const;
export function makeAnkylosaurus(parts:readonly P[]){
 return parts.map(p=>{
  const n=p.name,i=index(n),j=Math.floor(i/2),s=i%2?1:-1,f=supports[i%2];
  if(n.startsWith('AnkyloFlexChain_')){
   const c=Math.floor(i/10),k=i%10,u=c/21,A=tailA[c],B=tailB[c],q=(k-1)*Math.PI*2/9,upper=Math.sin(q);
   if(k===0)return solid(p,'ankyloHandle',gun,[.41,.45,.37],at(A),at(B),turn(A),turn(B));
   const piece=c<7?'ankyloLoadPin':'ankyloHandle';
   return solid(p,piece,k===6&&c%4===0?silver:k===4&&c%3===0?warm:gun,[.22,.245,.31],
    at(A,Math.cos(q)*(.197-.03*u),upper*(.137-.026*u)),at(B,Math.cos(q)*.135,upper*.131),turn(A),turn(B));
  }
  if(n.startsWith('AnkyloMeteorMace_')){
   const c=Math.floor(j/12),k=j%12,u=c/14,q=k*Math.PI*2/12;
   const core=i===358||i===359;
   if(core)return solid(p,i%2?'ankyloKnobR':'ankyloKnobL',warm,i%2?[.34,.32,.57]:[.368,.365,.62],
    [s*.239,1.05,-3.78],[.989+s*.241,1.829,2.536],[0,s*.112,.06],[.08,s*.12,.09]);
   const radial=Math.sin(Math.PI*(.10+.8*u)),x=s*(.212+Math.cos(q)*.168*radial), y=Math.sin(q)*.23*radial,z=(u-.5)*.58;
   return solid(p,k===1||k===7?'ankyloScuteRim':'ankyloMosaicTrim',k===1&&c%5===0?silver:k%3===0?warm:basalt,[.228,.227,.284],
    [x,1.05+y,-3.78+z],[.989+x,1.829+y,2.535+z],[.17,0,s*(q-.5)*.24],[.20,.09,s*(q-.5)*.24]);
  }
  if(n.startsWith('AnkyloXuanwuShell_')){
   const row=Math.floor(j/14),k=j%14,u=row/14,w=k/13,q=.42+.58*Math.sin(Math.PI*(.13+.74*u))**.70;
   const x=s*(.05+w*1.20*q),y=1.33+(.65-w*w*.62)*q,z=1.35-u*2.78;
   const xx=s<0?(-.43-1.02*w)-.06*Math.sin(u*Math.PI):.36+.63*w;
   const yy=s<0?2.08+.80*(1-u)+.15*w:2.77+.32*(1-u)-.38*w;
   const zz=s<0?.76+.49*w-.17*Math.sin(u*Math.PI):-.49+.75*(1-u)+.29*w;
   const lens=k===2||k===7||k===11, rim=k>=11, tier=k===0||k===3||k===8;
   return solid(p,rim?'ankyloScuteRim':lens?'ankyloBackscute':'ankyloMosaicTrim',
    lens&&row%4===1?warm:rim&&row%5===2?silver:tier?gun:basalt,
    lens?[.38,.62,.40]:rim?[.29,.36,.39]:[.31,.43,.40],
    [x,y,z],[xx,yy,zz],[0,s*.035*(row%3-1),-s*w*.58],[0,s*.25,s*.33+.25*u]);
  }
  if(n.startsWith('AnkyloBlastChestSlab_')){
   const row=Math.min(13,Math.floor(i/16)),k=i%16,A=waistA[row],B=waistB[row],u=row/13;
   if(k===0)return solid(p,'ankyloColumnCast',gun,[.88,.61,.43],at(A),at(B),turn(A),turn(B));
   const q=(k-1)*Math.PI*2/15, x=(.61+.10*Math.sin(Math.PI*u))*Math.cos(q),y=.26*Math.sin(q);
   const metal=k===4||k===8||k===12;
   return solid(p,metal?'ankyloScuteRim':'ankyloColumnCast',metal?warm:k===15?basalt:gun,metal?[.45,.43,.47]:[.27,.32,.355],
    at(A,x,y),at(B,x*.89,y*1.13),turn(A),turn(B));
  }
  if(n.startsWith('AnkyloDwarvenArm_')){
   const row=Math.min(25,Math.floor((j-110)/5)),k=(j-110)%5,A=f.foreA[row],B=f.foreB[row],u=row/25;
   const plate=j>=230;
   if(plate){
    const a=j-230,spread=(a%5-2)*.084,heel=a<5;
    const power=a===0?1:a===5?.61:.39;
    const x=s*.90+spread,bx=s<0?-.89+.11*spread:.915+.11*spread;
    return solid(p,heel||a===5?'ankyloFootTread':'ankyloMosaicTrim',a===3||a===6?silver:a%3===0?gun:basalt,
     [.47*power+.09,a===0?.67:heel?.49:.33,heel?.53:.45],
     [x,a===0?.145:heel?.16:.265,.94+(heel?0:.22)],[bx,2.10+spread*.40,.83+(heel?0:.22)],[0,-s*.055,0],[s*.15,s*.25,0]);
   }
   const q=k*Math.PI*2/5;
   return solid(p,k===0?'ankyloColumnCast':k===4?'ankyloLoadPin':'ankyloScuteRim',k===0?gun:k===4&&row%5===1?silver:k===2?warm:basalt,
    k===0?[.38,.36,.34]:[.25,.29,.335],at(A,.128*Math.cos(q),.122*Math.sin(q)),at(B,.135*Math.cos(q),.132*Math.sin(q)),turn(A),turn(B));
  }
  if(/^AnkyloSquatPillar_|^ShinGreaveGuard_Ankylo_/.test(n)){
   const row=Math.min(28,Math.floor(j/10)),k=j%10,A=f.hindA[row],B=f.hindB[row];
   if(j>=280){
    const dx=(k%5-2)*.094,heel=k<5,h=k===0;
    return solid(p,heel||k===5?'ankyloFootTread':'ankyloMosaicTrim',h?gun:k%4===1?silver:k===2?warm:basalt,
      [h?.56:.27,h?.67:heel?.49:.34,h?.62:.45],
      [s*.95+dx,h?.145:heel?.163:.253,-1.12+(heel?0:.233)],
      [s*.83+dx,h?.145:heel?.163:.253,(s>0?.18:-.50)+(heel?0:.233)],[0,-s*.055,0],[0,0,0]);
   }
   const q=k*Math.PI*2/10;
   if(k===0)return solid(p,'ankyloColumnCast',gun,[.40,.41,.39],at(A),at(B),turn(A),turn(B));
   return solid(p,k===7?'ankyloLoadPin':'ankyloScuteRim',k===7&&row%4===2?silver:k===2?warm:basalt,[.26,.30,.34],
    at(A,.17*Math.cos(q),.18*Math.sin(q)),at(B,.155*Math.cos(q),.19*Math.sin(q)),turn(A),turn(B));
  }
  if(n.startsWith('AnkyloArmoredSnoutCollar_')){
   const row=Math.max(0,Math.floor((i-220)/10)),k=(i-220)%10,A=headA[row],B=headB[row],a=k*Math.PI*2/10;
   if(i===344)return solid(p,'ankyloSkullBeak',basalt,[.75,.49,.67],[0,1.269,1.64],[0,2.55,.72],[.10,0,0],[.08,0,0]);
   if(i===346||i===347)return solid(p,'ankyloCornerHorn',warm,[.36,.32,.47],[s*.358,1.344,1.29],[s*.43,2.66,.50],[-.16,s*1.30,-s*.16],[-.18,-s*.74,-s*.21]);
   return solid(p,k===0?'ankyloLoadPin':'ankyloMosaicTrim',k===0?gun:k===7&&row%4===1?silver:basalt,[.27,.29,.318],
    at(A,.26*Math.cos(a),.143*Math.sin(a)),at(B,.20*Math.cos(a),.159*Math.sin(a)),turn(A),turn(B));
  }
  if(i===0||i===1)return solid(p,'ankyloOptic','opticCyan',[.94,1.06,.95],[s*.482,1.521,1.723],[s*.198,3.328,.899],[.08,s*.85,0],[0,s*.20,s*.12]);
  if(i===2||i===3)return solid(p,'ankyloOptic','heatBluedTitanium',[.72,.68,.66],[s*.172,1.30,1.35],[s*.125,3.24,.657],[0,s*.47,0]);
  if(i===248)return solid(p,'ankyloBrowCanopy',gun,[.59,.55,.63],[0,1.34,1.392],[0,3.31,.44],[-.07,0,0],[-.10,0,0]);
  if(i===252||i===253)return solid(p,'ankyloScuteRim',silver,[.32,.30,.43],
    [s*.367,1.615,1.518],[s*.176,3.393,.635],[-.15,s*.49,-s*.10],[.10,-s*.15,s*.12]);
  if(i===254||i===255)return solid(p,'ankyloBackscute',warm,[.41,.33,.52],
    [s*.333,1.427,1.524],[s*.205,3.193,.670],[-.12,s*.36,-s*.14],[.18,-s*.12,-s*.36]);
  const row=Math.min(13,Math.floor(i/20)),k=i%20,A=headA[row],B=headB[row],q=k*Math.PI*2/20;
  return solid(p,k===0?'ankyloColumnCast':k===3?'ankyloLoadPin':'ankyloMosaicTrim',k===0?gun:k===3&&row%4===1?silver:k%8===2?warm:basalt,[.233,.28,.30],
   at(A,.253*Math.cos(q),.161*Math.sin(q),-.055),at(B,.204*Math.cos(q),.166*Math.sin(q),-.077),turn(A),turn(B));
 });
}
const ca=new Quaternion(),cb=new Quaternion(),ea=new Euler(),eb=new Euler();
export function foldAnkylo(p:P,u:number,pos:V,rot:V){
 const q=u*u*(3-2*u);
 for(let n=0;n<3;n++)pos[n]=p.truckPos[n]+q*(p.mechaPos[n]-p.truckPos[n]);
 ca.setFromEuler(ea.set(...p.truckRot)).slerp(cb.setFromEuler(eb.set(...p.mechaRot)),q);ea.setFromQuaternion(ca);
 rot[0]=ea.x;rot[1]=ea.y;rot[2]=ea.z;return q;
}
