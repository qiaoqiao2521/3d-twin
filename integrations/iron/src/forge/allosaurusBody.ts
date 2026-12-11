// Original role-local machine morphology; Allosaurus fragilis-inspired skull, fictional tools.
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
export function createAlloGeometries(){return {
 alloCap:loft([r(-.55,.48,.25,-.07),r(-.24,.67,.45,.05),r(.21,.71,.42,.03),r(.53,.51,.19,-.10)]),
 alloBone:loft([r(-.59,.47,.26),r(-.27,.58,.47),r(.20,.51,.49),r(.57,.37,.28)]),
 alloDeflector:loft([r(-.52,.39,.19,-.09),r(-.25,.57,.34,.015),r(.04,.68,.36,.06),r(.43,.51,.22),r(.61,.27,.08,-.10)]),
 alloAxis:loft([r(-.60,.34,.32),r(-.32,.43,.40),r(.31,.43,.39),r(.60,.31,.29)]),
 alloJaw:loft([r(-.62,.65,.27,.01),r(-.34,.70,.32,.015),r(.10,.62,.30),r(.45,.47,.20,-.05),r(.64,.37,.14,-.10)]),
 alloUpperJaw:loft([r(-.62,.64,.51),r(-.33,.76,.56,.03),r(.02,.68,.40),r(.39,.56,.30,-.025),r(.60,.47,.24,-.053)]),
 alloDigit:loft([r(-.53,.41,.20),r(-.23,.53,.35,.06),r(.14,.45,.27,.02),r(.40,.29,.21,-.06),r(.63,.072,.081,-.20)]),
 alloTarsus:loft([r(-.58,.43,.43),r(-.39,.62,.48),r(.02,.68,.39),r(.34,.53,.32,-.055),r(.58,.37,.19,-.128)]),
 alloHorn:loft([r(-.48,.49,.10,-.05),r(-.28,.56,.29,.035),r(.12,.45,.58,.15),r(.35,.30,.31,.067),r(.52,.24,.095,-.038)]),
 alloSight:loft([r(-.073,.091,.046),r(-.033,.120,.061),r(.018,.124,.055),r(.083,.079,.037)]),
 alloEdge:loft([r(-.61,.64,.17),r(-.38,.69,.26,.05),r(.17,.54,.22,.025),r(.46,.49,.14,0),r(.60,.24,.08,-.072)]),
 alloClutch:loft([r(-.55,.46,.34),r(-.36,.60,.44),r(.14,.59,.34),r(.45,.45,.295),r(.56,.29,.20,-.10)]),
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
const origin:V=[0,0,0];
const body:P['matKey']='alloOxide',link:P['matKey']='alloGray',race:P['matKey']='alloCinder';
const steel:P['matKey']='brushedTitanium',older:P['matKey']='heatBluedTitanium',light:P['matKey']='opticCyan',tooth:P['matKey']='ivoryWhiteClearcoat';
const part=(p:P,g:P['geoKind'],m:P['matKey'],scale:V,A:V,B:V,ar:V=origin,br:V=origin):P=>({...p,geoKind:g,matKey:m,baseScale:scale,truckPos:A,mechaPos:B,truckRot:ar,mechaRot:br,hingeArc:origin,window:[0,1],spinRole:undefined});
const iD=(s:string)=>+s.slice(s.lastIndexOf('_')+1);
export const ALLO_SOLES=['ShinGreaveGuard_Allo_560','ShinGreaveGuard_Allo_561'] as const;
export const ALLO_EYES=['AlloOniBerserkerHelm_96','AlloOniBerserkerHelm_97'] as const;
export const alloToolDock=(form:'beast'|'robot',s:number):V=>form==='beast'?[s*.13,1.79,-.81] : s<0?[-1.02,2.58,1.10]:[1.03,2.51,.98];
export const ALLO_HEAD_DOCK:V=[0,2.34,1.28];
const A=path([[0,1.73,-.95],[0,1.87,-.66],[0,1.93,-.25],[0,1.97,.29],[0,2.03,.68],[0,2.17,1.05],[0,2.34,1.28]],21);
const B=path([[0,1.60,-.09],[0,1.86,-.11],[0,2.17,-.08],[0,2.47,.05],[0,2.80,.17],[0,3.13,.25],[0,3.58,.31]],21);
const H=path([[0,2.32,1.12],[0,2.51,1.47],[0,2.57,1.95],[0,2.53,2.34],[0,2.45,2.65],[0,2.38,3.04]],20);
const C=path([[0,2.95,.35],[0,3.17,.35],[0,3.36,.39],[0,3.52,.44],[0,3.67,.52],[0,3.74,.63]],20);
const Tail=path([[0,1.79,-.78],[0,1.60,-1.26],[0,1.47,-1.84],[0,1.37,-2.53],[.048,1.45,-3.47],[.13,1.57,-4.38]],30);
const cl=(t:number,lo:number,hi:number)=>Math.max(lo,Math.min(hi,t));
const sides=([-1,1] as const).map(s=>{
 const W=alloToolDock('robot',s);
 return {
  armA:path([[s*.54,2.06,.79],[s*.75,1.90,.88],[s*.79,1.62,.92],[s*.77,1.58,1.29],[s*.74,1.51,1.65]],25),
  armB:path(s<0?[[-.48,3.05,.24],[-.85,2.98,.30],[-1.04,2.65,.52],[-1.17,2.52,.76],W]:
    [[.50,3.05,.26],[.85,2.94,.24],[1.10,2.70,.42],[1.12,2.54,.69],W],25),
  legA:path([[s*.54,1.93,-.53],[s*.72,1.63,-.42],[s*.76,1.21,-.23],[s*.72,.82,-.64],[s*.69,.37,-.58],[s*.71,.16,-.08]],29),
  legB:path([[s*.48,1.86,-.06],[s*.59,1.53,-.08],[s*.70,1.11,.15+s*.10],[s*.75,.55,.11+s*.16],[s*.76,.16,.16+s*.14]],29),
  toolB:path(s<0?[[-.76,2.88,.26],[-.98,2.76,.52],[-1.09,2.65,.72],W,[-1.20,2.67,1.43],[-1.15,2.84,1.75],[-.98,2.89,1.85]]:
   [[.75,2.89,.25],[.98,2.73,.48],[1.06,2.56,.70],W,[1.21,2.49,1.38],[1.21,2.42,1.82],[.99,2.20,2.02],[.68,2.16,2.00]],30),
 };
});
export function makeAllosaurus(parts:readonly P[]){
 return parts.map(p=>{
 const n=p.name,i=iD(n),j=Math.floor(i/2),s=i%2?1:-1,S=sides[i%2];
  if(/^AlloBerserkerExhaust_|^AlloMuscularAbdomen_/.test(n)){
   const f=Math.floor(i/20),k=i%20,t=k*Math.PI/10,u=f/20,a=A[f],b=B[f];
   const wx=.43+.32*Math.sin(Math.PI*(.10+.77*u)),hy=.285+.28*Math.sin(Math.PI*(.16+.73*u));
   // Geometry subtraction. The trunk used to be twenty columns of equal
   // weight on each of its twenty-one rings, which the grey model reads as a
   // ribbed hose. The ring now carries a dorsal load-bearing spine, flank
   // plates and a tucked ventral keel, and the columns are long enough to
   // merge into continuous surfaces instead of repeating a band.
   const endTaper=Math.min(1,Math.min(f,20-f)/2.2);
   const bandZ=.30+.40*endTaper;
   if(k===0)return part(p,'alloBone',link,[.95,.85,bandZ],at(a),at(b),turn(a),turn(b));
   const geo=k%5===0?'alloAxis':k%6===1?'alloDeflector':'alloCap';
   const dorsal=k>=4&&k<=8,flank=k<=3||k>=16;
   const push=dorsal?.115:flank?.028:-.058;
   return part(p,geo,k%7===0?older:k%5===1?link:(k===4&&f>12||k===7)?race:body,
   [dorsal?.500:flank?.440:.380,dorsal?.520:flank?.400:.340,bandZ],
   at(a,(wx+push)*Math.cos(t),(hy+push*.72)*Math.sin(t)),
   at(b,((.40+wx*.35)+push*.70)*Math.cos(t),(.23+hy*.28+push*.40)*Math.sin(t)),turn(a),turn(b));
  }
 if(/^AlloDevourerFurnace_|^AlloBeastChestJaw_/.test(n)){
  const lower=j>=139,k=j%7,ring=Math.min(19,Math.floor(j/7)),u=cl((j-139)/40,0,1),a=H[ring];
  if(lower){
   const z=1.56+u*1.37,x=s*(.31-.135*u+(k%3)*.02);
   if(k===4&&j>148)return part(p,'alloDigit',tooth,[.22,.25,.24],[x,2.226,.035+z],[s*(.37+.05*u),3.00-u*.21,.73+.10*u],[.75,0,0],[-.55,s*.22,0]);
   return part(p,'alloJaw',k%4===2?steel:k%4===1?link:older,[.395,.32,.44],[x,2.174-.07*u-.02*(k%4),z],
    [s*(.43-.095*u),2.98-u*.25,.64+.18*u],[.035,s*.08,0],[.25,s*.26,s*.14]);
  }
  const w=.184+.23*Math.sin(Math.PI*(.08+.77*ring/19)),t=(k/7)*Math.PI*2;
  // Hollow-looking lacrimal socket is real clearance: the old overlying front bank is recessed, not alpha masked.
  const socket=ring>=11&&ring<=15,dd=socket?(.80+.035*Math.abs(ring-13)):1,drop=socket?.116-.022*Math.abs(ring-13):0;
  return part(p,k===0?'alloBone':'alloUpperJaw',k%6===0?link:k===4&&ring>10?race:k===6&&ring<10?older:body,[.402,.38,.51],
   at(a,s*w*dd*(.4+Math.abs(Math.cos(t))*.6),.196*Math.sin(t)-drop),
   [s*(.255+.198*Math.abs(Math.cos(t)))*(1-ring*.014),3.115+.124*Math.sin(t)-ring*.0045,.615+ring*.022],
   turn(a),[.18,s*.19,-s*.11]);
 }
 if(/^AlloRipClaw_|^AlloBerserkerArm_/.test(n)){
  if(j>=200){
   const d=j-200,k=d%4,m=Math.floor(d/4),digit=k<3?k:1,a=S.armA.at(-1)!,b=S.armB.at(-1)!;
   const q=cl(m/7,0,1),dx=(digit-1)*(.105+q*.072);
   return part(p,k===3?'alloClutch':'alloDigit',k<3&&m>=5?tooth:k===3?link:body,[k===3?.34:.225,k===3?.29:.24,.342],
    at(a,dx,-.04-q*.12,.02+q*.35),at(b,(digit-1)*.098,-.013-.065*q,.026+q*.17),[.07+q*.34,-s*(digit-1)*.22,0],[.12,s*(digit-1)*.13,0]);
  }
  const f=Math.floor(j/8),k=j%8,t=k*Math.PI/4,a=S.armA[f],b=S.armB[f],u=f/24;
  return part(p,k===0?'alloClutch':'alloDeflector',k===0?link:k===3||k===4?race:k===6?older:body,[.31+.08*(1-u),.332,.39],
   at(a,.137*Math.cos(t),.146*Math.sin(t)),at(b,(.127+.04*(1-u))*Math.cos(t),.158*Math.sin(t)),turn(a),turn(b));
 }
 if(/^AlloChainsawAxe_|^AlloChainsawTooth_/.test(n)){
  const f=Math.floor(j/6),k=j%6,t=k*Math.PI/3,u=f/29,a=Tail[f],b=S.toolB[f];
  // Segments forming the hips become the attached wrist closure; exposed bevels never vanish.
  const w=(.06+(1-u)*.23),hy=(.06+(1-u)*.23);
  const flare=f>11?Math.sin(Math.PI*cl((f-11)/24,0,1))*(s>0?.37:.22):.033;
  const bx=(s>0?.16:.11)+flare,by=(s>0?.17:.115)+flare*.33;
  return part(p,k===0?'alloAxis':f>13&&k>2?'alloEdge':'alloDeflector',k===0?link:f>13&&(k===4||k===5)?steel:k===2&&f<18?race:k===3?older:body,
   [k===0?.31:.335,k===0?.42:.33,.41],at(a,s*w*(.38+.62*Math.abs(Math.cos(t))),hy*Math.sin(t)),
   at(b,bx*Math.cos(t),by*Math.sin(t)),turn(a),turn(b));
 }
 if(/^AlloBerserkerThigh_|^ShinGreaveGuard_Allo_/.test(n)){
  const f=Math.min(28,Math.floor(j/10)),k=j%10,t=k*Math.PI/5,a=S.legA[f],b=S.legB[f],u=f/28;
  if(j>=280){
   const g=k%3-1;
   return part(p,k<=2?'alloTarsus':'alloDigit',k===0?link:k>=7?steel:body,[k===0?.67:.265,k===0?.63:k<7?.40:.33,.60],
    [s*.71+(k?g*.143:0), k===0?.14:.164,-.020+(k>4?.174:0)+(k>7?.085:0)],
    [s*.763+(k?g*.121:0),k===0?.14:.164,.16+s*.14+(k>4?.161:0)],[0,.06*g,0],[0,.03*g,0]);
  }
  return part(p,k===0?'alloClutch':'alloCap',k===0?link:k===4?race:k===8?older:body,[.34+.08*(1-u),.38,.41],
   at(a,(.157+.091*(1-u))*Math.cos(t),(.151+.091*(1-u))*Math.sin(t)),
   at(b,(.178+.04*(1-u))*Math.cos(t),(.158+.03*(1-u))*Math.sin(t)),turn(a),turn(b));
 }
 if(i<96){
  const bank=Math.floor(j/12),c=(j%12)/11,up=Math.sin(c*Math.PI);
  // A very short paired lacrimal wedge near each eye, with no continuous nasal crest.
  return part(p,bank>1?'alloHorn':'alloDeflector',bank>2?race:bank===0?older:body,[.22,bank>1?.39:.31,.29],
    [s*(.36+.041*c),2.62+.037*bank+.107*up,1.73+c*.47],
    [s*(.151+.035*bank),3.66+.023*bank+.04*up,.53-(c-.43)*.365],[.085,-s*.095,s*.22],[.42,s*.17,s*.24]);
 }
 if(i===96||i===97)return part(p,'alloSight',light,[1.09,1.10,1.07],
  [s*.584,2.687,2.219],[s*.198,3.581,.966],[-.09,s*.83,0],[-.033,s*.21,0]);
 if(i===98||i===99||i===100||i===101)return part(p,'alloDeflector',older,[.293,.31,.43],
  [s*(i<100?.466:.447),i<100?2.777:2.554,i<100?2.101:2.130],
  [s*(i<100?.179:.167),i<100?3.693:3.50,.813],[0,s*.47,s*.13],[.04,s*.18,.04]);
 const m=i-96,k=m%10,f=Math.floor(m/10),t=k*Math.PI/5,aa=H[f],bb=C[f];
 if(f>=15)return part(p,k===1?'alloBone':'alloCap',k===3||k===7?race:k===2?older:link,[.34,.358,.41],
   at(aa,.241*Math.cos(t),.205*Math.sin(t)),
   [Math.cos(t)*(.234-.011*(f-15)),3.56+.04*(f-15)+.101*Math.sin(t),.64+.041*(f-15)],
   turn(aa),[.10,-.13*Math.cos(t),.042*Math.sin(t)]);
 return part(p,k===0?'alloClutch':'alloCap',k===0||k===6?link:k===2?older:k===3?race:body,[.31,.354,.405],
   at(aa,.245*Math.cos(t),.21*Math.sin(t)),at(bb,.285*Math.cos(t),.222*Math.sin(t)),turn(aa),turn(bb));
 });
}
const qa=new Quaternion(),qb=new Quaternion(),qx=new Quaternion(),ea=new Euler(),eb=new Euler(),ex=new Euler();
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const step=(t:number,l:number,r:number)=>{const x=cl((t-l)/(r-l),0,1);return x*x*(3-2*x);};
const stroke=(t:number,a:number,b:number,c:number,d:number)=>step(t,a,b)*(1-step(t,c,d));
const anchor=(A:V,B:V,t:number):V=>[mix(A[0],B[0],t),mix(A[1],B[1],t),mix(A[2],B[2],t)];
export function alloTransformCues(p:number){
 return {
  rock:stroke(p,.008,.063,.09,.17),
  doors:stroke(p,.07,.195,.36,.56),
  spine:stroke(p,.24,.39,.55,.70),
  upper:stroke(p,.27,.46,.60,.79),
  jaw:stroke(p,.33,.56,.62,.83),
  tail:stroke(p,.39,.57,.64,.86),
  bladeL:stroke(p,.56,.67,.735,.89),
  bladeR:stroke(p,.66,.78,.83,.945),
  knees:stroke(p,.64,.77,.83,.94),
  visor:stroke(p,.72,.82,.91,.972),
  latch:stroke(p,.91,.952,.97,.999),
 };
}
let lastPhase=NaN,ph=alloTransformCues(0);
const phase=(p:number)=>{if(lastPhase!==p){lastPhase=p;ph=alloTransformCues(p);}return ph;};
const xo=new Vector3();
const turnAt=(v:V,P:V,x:number,y:number,z:number)=>{
 if(Math.abs(x)+Math.abs(y)+Math.abs(z)<1e-8)return;
 qx.setFromEuler(ex.set(x,y,z));
 xo.set(v[0]-P[0],v[1]-P[1],v[2]-P[2]).applyQuaternion(qx);
 v[0]=P[0]+xo.x;v[1]=P[1]+xo.y;v[2]=P[2]+xo.z;
 qa.premultiply(qx);
};
const chestStart:V=[0,2.32,1.12],chestEnd:V=[0,3.11,.615],tailStart:V=[0,1.79,-.78];
const forkEnd:readonly [V,V]=[[-.76,2.88,.26],[.75,2.89,.25]];
function alloLocalPhase(p:number,t:number,name:string,j:number){
 if(name.startsWith('AlloBerserkerExhaust_')||name.startsWith('AlloMuscularAbdomen_')){
  return mix(t,step(p,.219,.72),.51*step(Math.floor(j*2/20),6,18));
 }
 if(name.startsWith('AlloCrimsonOniHorn_')||name.startsWith('AlloOniBerserkerHelm_'))return mix(t,step(p,.65,.916),.62);
 return t;
}
export function foldAllo(p:P,time:number,X:V,E:V){
 const t=time*time*(3-2*time);
 for(let i=0;i<3;i++)X[i]=(1-t)*p.truckPos[i]+t*p.mechaPos[i];
 qa.setFromEuler(ea.set(...p.truckRot)).slerp(qb.setFromEuler(eb.set(...p.mechaRot)),t);
 if(time>0&&time<1){
  const f=phase(time),n=p.name,i=iD(n),j=Math.floor(i/2),s=i%2?1:-1,Hs=i%2;
  if(/^AlloBerserkerExhaust_|^AlloMuscularAbdomen_/.test(n)){
   const ring=Math.floor(i/20),column=i%20,a=A[ring].p,b=B[ring].p,
     l=alloLocalPhase(time,t,n,j), pin=anchor(a.toArray() as V,b.toArray() as V,t);
   // Spinal rings hold the existing center pivots while ribs rotate to expose them.
   const side=column<=5||column>15?1:-1;
   // Release the actual top branches as paired dorsal shutters. Center bearing (0)
   // and lower service rows never leave the tenon; partial rows are the linkage.
   const cover=[0,.23,.68,1,1,1,1,1,.71,.27,.08,0,0,0,0,0,0,0,.06,.10][column],
     hatch=cover*step(ring,3,6)*(1-step(ring,17,20));
   if(hatch>0){
    const collar:V=[pin[0]+side*.255,pin[1]+.105,pin[2]];
    turnAt(X,collar,-.17*f.doors*hatch,side*.22*f.doors*hatch,-side*1.64*f.doors*hatch);
    X[0]+=side*.205*f.doors*hatch;
    X[1]+=.22*f.doors*hatch;
   }
   if(column!==0){
    const spine=step(ring,5,16);
    turnAt(X,pin,.49*f.spine*spine,0,side*.12*f.latch*spine);
    X[1]+=(l-t)*.21*step(ring,8,20);
   }
  }else if(/^AlloDevourerFurnace_|^AlloBeastChestJaw_/.test(n)){
   const node=anchor(chestStart,chestEnd,t);
   if(j>=139){
    const k=step(j,139,155);
    // Each lower-ramus cassette folds out from the jaw root to become chest below the upper rack.
    node[0]=s*.21;
    turnAt(X,node,-2.20*f.jaw*k,s*.42*f.jaw*k,s*.24*f.jaw*k);
    X[0]+=s*.34*f.jaw*k;X[2]+=.08*f.latch*k;
   }else{
    const ring=Math.floor(j/7),link=step(ring,0,9);
    turnAt(X,node,-.89*f.upper*link,s*.15*f.upper*link,0);
    X[1]+=.06*f.rock*link;
   }
  }else if(/^AlloChainsawAxe_|^AlloChainsawTooth_/.test(n)){
   const link=step(Math.floor(j/6),0,8),tail=anchor(tailStart,forkEnd[Hs],t);
   // The two named spine halves turn around their remaining root pin, then seat on opposite tool rails.
   // Width is from the sweep, not scaling the cassette or moving its mounting pin.
   turnAt(X,tail,.44*f.tail*link,-s*1.63*f.tail*link,s*.10*f.tail*link);
   const dock=Hs?f.bladeR:f.bladeL;
   turnAt(X,tail,-.64*dock*link,s*.59*dock*link,0);
   X[1]+=.11*dock*link;X[2]-=.08*f.latch*link;
   const clampTip=step(Math.floor(j/6),13,21),lock=Hs?stroke(time,.865,.932,.956,1):stroke(time,.832,.90,.932,.991);
   const wrist=anchor(Tail[12].p.toArray() as V,alloToolDock('robot',s),t);
   turnAt(X,wrist,.61*lock*clampTip,s*.39*lock*clampTip,s*.19*lock*clampTip);
   // Guide the outer carriage around (not through) the engine and skull. Keep
   // the proximal pin seated; consecutive physical rows form an exposed guide.
   const row=Math.floor(j/6),rail=step(row,3,13);
   const midRail=stroke(time,.36,.46,.58,.68),outerRail=stroke(time,.51,.64,.805,.947);
   const rightDogleg=Hs?stroke(time,.605,.672,.73,.778):0;
   X[0]+=s*rail*(.72*midRail+1.18*outerRail+.56*rightDogleg);
   X[1]+=.10*rail*outerRail;
  }else if(/^AlloRipClaw_|^AlloBerserkerArm_/.test(n)){
   const a=sides[Hs],shoulder=anchor(a.armA[0].p.toArray() as V,a.armB[0].p.toArray() as V,t),r=step(j,0,84);
   const splay=Hs?f.bladeR:f.bladeL;
   turnAt(X,shoulder,-.92*splay*r,s*1.31*splay*r,s*.24*splay*r);
   X[0]+=s*.09*f.doors*r+ s*.04*f.latch*r;
  }else if(/^AlloBerserkerThigh_|^ShinGreaveGuard_Allo_/.test(n)){
   const a=sides[Hs],hip=anchor(a.legA[0].p.toArray() as V,a.legB[0].p.toArray() as V,t);
   const swing=Hs?stroke(time,.66,.80,.84,.945):stroke(time,.55,.69,.72,.86);
   const tibi=step(j,7,90),boot=step(j,140,258);
   X[0]+=s*(.08*f.rock+.13*swing)*tibi;
   X[1]+=(.37*swing+.10*f.rock*(Hs?1:0))*boot;
   X[2]+=.38*swing*boot;
   turnAt(X,hip,-.37*swing*tibi,s*.41*swing*tibi,0);
   const shoe:V=[mix(p.truckPos[0],p.mechaPos[0],t),mix(.14,.14,t)+.37*swing,mix(-.02,.16+s*.14,t)+.38*swing];
   turnAt(X,shoe,-1.19*swing*boot,s*.07*f.latch*boot,0);
  }else{
   const tHead=alloLocalPhase(time,t,n,j),pin=anchor([0,2.32,1.12],[0,3.74,.63],t),w=step(j,0,46);
   // Mounted eye/nasal rails remain physically present: final helmet is the rereading of the existing system.
   const bit=headFan(i);
   turnAt(X,pin,-.89*f.upper*w,.19*f.visor*bit,s*.19*f.visor*bit);
   X[0]+=(tHead-t)*.06*bit;
   X[1]+=.17*f.visor*bit;
   X[2]-=.15*f.visor*bit-.04*f.latch*bit;
  }
 }
 ea.setFromQuaternion(qa);E[0]=ea.x;E[1]=ea.y;E[2]=ea.z;return t;
}
function headFan(i:number){return i<=101?1:step(i,110,230);}
