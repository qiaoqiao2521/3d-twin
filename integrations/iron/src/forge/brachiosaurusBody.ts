/**
 * Original armored brachiosaur / crouched surveying machine.
 * B. altithorax informs the deep ribs and fore-high load-bearing proportions;
 * the head and cervical length are explicitly a mechanical reconstruction.
 */
import {BufferGeometry,CatmullRomCurve3,Euler,Float32BufferAttribute,Matrix4,Quaternion,Vector3} from 'three';
import type {FullForgePartBlueprint} from './forgeAssembly514';

type V=[number,number,number];
type Part=FullForgePartBlueprint;
type Ring=[z:number,y:number,w:number,h:number];
const oct=[[-.64,-1],[.64,-1],[1,-.55],[1,.49],[.64,1],[-.64,1],[-1,.49],[-1,-.55]];
function loft(rows:Ring[]):BufferGeometry{
 const ps:number[]=[],uv:number[]=[],ids:number[]=[],g=new BufferGeometry();
 rows.forEach(([z,y,w,h],j)=>oct.forEach(([x,a],i)=>{ps.push(x*w,y+h*a,z);uv.push(i/7,j/(rows.length-1));}));
 for(let j=0;j<rows.length-1;j++) for(let i=0;i<8;i++){
   const a=j*8+i,b=j*8+(i+1)%8; ids.push(a,b,a+8,b,b+8,a+8);
 }
 const k=(rows.length-1)*8;
 for(let i=1;i<7;i++)ids.push(0,i+1,i,k,k+i,k+i+1);
 g.setAttribute('position',new Float32BufferAttribute(ps,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(ids);
 const n=g.toNonIndexed();g.dispose();n.computeVertexNormals();n.computeBoundingBox();n.computeBoundingSphere();return n;
}
export function createBrachiosaurusBodyGeometries(){
 return {
  brachioAxialKey:loft([[-.55,0,.83,.82],[-.43,0,.97,.95],[.41,0,.97,.95],[.55,0,.83,.82]]),
  brachioTaperKey:loft([[-.55,0,.54,.48],[-.42,0,.65,.64],[.40,0,.65,.64],[.55,0,.52,.50]]),
  brachioRingArmor:loft([[-.53,.02,.63,.42],[-.40,0,.96,.70],[.29,.035,1,.75],[.43,.010,.84,.62],[.54,-.05,.55,.47]]),
  brachioRibRocker:loft([[-.53,-.10,.76,.34],[-.40,-.03,.94,.70],[.15,.03,1,.84],[.44,.02,.89,.64],[.54,-.08,.69,.32]]),
  brachioRailBus:loft([[-.55,0,.85,.81],[-.43,.02,1,.99],[-.19,0,.77,.76],[.24,0,.77,.76],[.39,.03,1,.94],[.55,0,.81,.80]]),
  brachioCrestCast:loft([[-.52,0,.57,.50],[-.36,.19,.87,.83],[-.12,.39,1,.92],[.11,.25,.96,.70],[.35,-.16,.71,.37],[.54,-.23,.52,.28]]),
  brachioNoseCast:loft([[-.53,.14,.91,.72],[-.30,.11,1,.75],[.28,.04,.87,.69],[.46,.03,.76,.61],[.55,.05,.58,.44]]),
  brachioJawCast:loft([[-.54,.19,.59,.41],[-.32,.015,.91,.61],[.30,-.02,.81,.57],[.55,.26,.47,.35]]),
  brachioFootPad:loft([[-.52,.12,.55,.51],[-.28,.01,.91,.78],[.20,-.02,1,.71],[.47,-.03,.74,.48],[.54,.07,.61,.33]]),
  brachioPhalanx:loft([[-.48,.10,.62,.43],[-.27,.03,.99,.71],[.16,-.02,.95,.56],[.41,-.11,.67,.40],[.54,-.15,.47,.28]]),
  brachioLoadPiston:loft([[-.54,0,.61,.61],[-.39,0,.83,.83],[-.23,0,.68,.68],[.16,0,.68,.68],[.31,0,1,1],[.50,0,.97,.97],[.54,0,.72,.72]]),
  brachioMaskFace:loft([[-.54,-.04,.61,.49],[-.37,.04,.91,.82],[.17,.08,1,.93],[.42,-.055,.88,.61],[.55,-.09,.55,.37]]).scale(.80,1,1),
  brachioLens:loft([[-.046,0,.062,.044],[-.023,0,.079,.052],[.010,0,.081,.055],[.027,0,.052,.042]]),
  brachioTrunnionCast:loft([[-.54,-.04,.61,.49],[-.37,.04,.91,.82],[.17,.08,1,.93],[.42,-.055,.88,.61],[.55,-.09,.55,.37]]),
  brachioSensorRecess:loft([[-.51,-.02,.77,.56],[-.33,-.08,.98,.70],[.26,.09,.95,.64],[.52,.10,.65,.45]]),
 };
}
const pos=(v:Vector3):V=>[v.x,v.y,v.z];
const rot=(e:Euler):V=>[e.x,e.y,e.z];
const cv=(v:V)=>new Vector3(...v);
const curve=(pts:V[])=>new CatmullRomCurve3(pts.map(cv),false,'centripetal');
const frame=(s:CatmullRomCurve3,t:number)=>{
 const p=s.getPointAt(t),z=s.getTangentAt(t).normalize();
 const x=new Vector3(0,1,0).cross(z).normalize(),y=z.clone().cross(x).normalize();
 return {p,x,y,z};
};
type Frame=ReturnType<typeof frame>;
const angular=(f:Frame,rx:number,ry:number,rz:number)=>rot(new Euler().setFromRotationMatrix(
 new Matrix4().makeBasis(f.x,f.y,f.z).multiply(new Matrix4().makeRotationFromEuler(new Euler(rx,ry,rz)))));
const along=(f:Frame,x=0,y=0,z=0):V=>pos(f.p.clone().addScaledVector(f.x,x).addScaledVector(f.y,y).addScaledVector(f.z,z));
const line=(path:V[],count:number)=>{const c=curve(path);return Array.from({length:count},(_,i)=>frame(c,i/(count-1)));};
const pair=(a:V,b:V,n:number)=>Array.from({length:n},(_,i)=>frame(curve([a,b]),i/(n-1)));
const neutral:V=[0,0,0];
const steel:Part['matKey']='brachioOxidizedSteel',bronze:Part['matKey']='hydraulicBrass',iron:Part['matKey']='darkGunmetal';
const shell:Part['matKey']='copperActuator',oxide:Part['matKey']='copperActuator';
function patch(p:Part,geoKind:Part['geoKind'],matKey:Part['matKey'],baseScale:V,truckPos:V,mechaPos:V,truckRot:V=neutral,mechaRot:V=neutral):Part{
 return {...p,geoKind,matKey,baseScale,truckPos,mechaPos,truckRot,mechaRot,window:[0,1],hingeArc:[0,0,0],spinRole:undefined};
}
const neck=line([[0,2.26,1.10],[0,2.69,1.43],[0,3.27,1.73],[0,4.02,2.05],[0,4.79,2.34],[0,5.40,2.78],[0,5.51,3.23]],24);
const rail=pair([1.50,3.69,-1.85],[.93,3.95,3.00],24);
const trunk=line([[0,1.64,-1.43],[0,1.67,-.81],[0,1.86,-.10],[0,2.11,.68],[0,2.28,1.23]],15);
const chest=line([[0,1.29,-.33],[0,1.57,-.265],[0,2.15,-.20],[0,2.84,-.105],[0,3.39,.01],[0,3.53,.13]],15);
const tail=line([[0,1.65,-1.36],[0,1.59,-1.96],[0,1.46,-2.70],[-.10,1.35,-3.45],[-.26,1.25,-4.07],[-.45,1.30,-4.57]],30);
const spur=line([[0,1.40,-.37],[.07,1.19,-.70],[.15,.92,-1.11],[.19,.55,-1.54],[.21,.25,-1.97],[.20,.14,-2.17]],30);
const legs=([-1,1] as const).map(s=>{
 const front:V[]=[[s*.74,2.23,.95],[s*.93,1.88,1.01],[s*1.052,1.36,.82],[s*1.086,.73,1.02],[s*1.1,.31,1.16]];
 const rear:V[]=[[s*.72,1.65,-1.08],[s*.91,1.30,-.88],[s*1.01,.88,-.82],[s*1.07,.52,-1.19],[s*1.08,.30,-1.29]];
 const arm:V[]=[[s*.79,3.03,.025],[s*1.20,2.90,.23],[s*1.38,2.40,.56],[s*1.26,2.69,.98],[s>0?1.07:-.77,2.93,1.20]];
 const kneel:V[]=s>0?[[.57,1.58,-.21],[.69,1.17,-.15],[.83,.43,.11],[.876,.20,-.22],[.91,.24,-.94]]:
 [[-.57,1.54,-.23],[-.70,1.32,.38],[-.862,1.02,.85],[-.91,.56,.91],[-.934,.17,1.12]];
 return {front:line(front,20),rear:line(rear,24),arm:line(arm,20),kneel:line(kneel,24)};
});
const maxRadius=(u:number)=>.34-.20*Math.pow(u,.80);
/** Separate physical terminals identified by stable blueprint names, not shape inference. */
export const BRACHIO_TERMINALS={
 muzzle:'BrachioNeckRail_336',
 railBack:'BrachioNeckRail_0',
 muzzleLipL:'BrachioNeckRail_337',muzzleLipR:'BrachioNeckRail_338',
 neckFoot:'BrachioNeckRail_2',
 frontL:'BrachioCradleArm_456',frontR:'BrachioCradleArm_457',
 rearL:'ShinGreaveGuard_Brachio_552',rearR:'ShinGreaveGuard_Brachio_553',
 spade:'BrachioRecoilSpade_348',
} as const;

/** Rebuild each conserved slot as a manufactured component; no generated face or mode-only shell. */
export function makeBrachiosaurusBody(parts:readonly Part[]):Part[]{
 return parts.map(p=>{
  const n=p.name,i=Number(n.slice(n.lastIndexOf('_')+1)),s=i%2?-1:1;
  if(n.startsWith('BrachioNeckRail_')){
   if(i<336){
    const ring=Math.floor(i/14),j=i%14,t=ring/23,a=neck[ring],b=rail[ring],r=maxRadius(t);
    if(j===0)return patch(p,'brachioTaperKey',iron,[Math.max(.22,r*1.32),Math.max(.22,r*1.32),.25],pos(a.p),along(b,0,-.04),angular(a,0,0,0),angular(b,0,0,0));
    if(j===1||j===2){
     const x=j===1?-1:1;
     return patch(p,'brachioRailBus',ring%6===0&&j===2?bronze:steel,[.24,.22,.28],along(a,x*r*.65,0),along(b,x*.258,.084),
      angular(a,0,0,0),angular(b,0,0,0));
    }
    const u=(j-3)/11*2*Math.PI,c=Math.cos(u),d=Math.sin(u);
    const skin=j<10, width=skin?.22:.22,height=skin?.22:.22;
    return patch(p,skin?'brachioRingArmor':'armorRivetBolt',skin?(ring%6===0&&d>0?oxide:d>.45?steel:'darkGunmetal'):j===13&&ring%5===0?'opticCyan':iron,
      [width,height,skin?.255:.40],along(a,c*r*.76,d*r*.74,(j%2===0?.01:-.01)),
      along(b,c*.255,d*.075-.095,(j%2===0?.01:-.01)),angular(a,0,0,u-Math.PI*.5),angular(b,0,0,u-Math.PI*.5));
   }
   const j=i-336;
   const ear=(j%2===0?-1:1);
   if(j===0)return patch(p,'brachioNoseCast',steel,[.286,.32,.76],[0,5.47,3.32],[.93,3.952,3.12],[0,0,0],[-.048,-.12,0]);
   if(j===1||j===2)return patch(p,'brachioJawCast',bronze,[.247,.25,.66],[ear*.067,5.322,3.335],[.93+ear*.20,3.829,3.145],[0,0,0],[-.044,-.12,0]);
   if(j===3)return patch(p,'brachioCrestCast',steel,[.34,.37,.72],[0,5.67,3.07],[.929,4.122,2.882],[0,0,0],[-.048,-.12,0]);
   if(j===4||j===5)return patch(p,'brachioSensorRecess',iron,[.22,.22,.22],[ear*.288,5.665,3.207],[.93+ear*.23,4.031,2.96],[0,ear*.58,-ear*.10],[-.04,ear*.82,0]);
   if(j===6||j===7)return patch(p,'brachioLens','opticCyan',[1.02,.92,1.06],[ear*.337,5.661,3.329],[.93+ear*.308,4.064,3.030],[0,ear*.58,-ear*.10],[-.04,ear*.82,0]);
   const k=Math.floor((j-8)/2),side=j%2?-1:1;
   if(k<=4)return patch(p,'brachioRingArmor',k%2?bronze:iron,[.22,.22,.24],[side*(.22-k*.017),5.59-k*.057,3.05+k*.055],
    [.93+side*.235,3.96+k*.021,3.08+k*.04],[.08,side*.42,side*.27],[.09,side*.32,side*.12]);
   return patch(p,'armorRivetBolt',bronze,[.42,.45,.36],[side*.237,5.58-(k-4)*.012,3.10+(k-4)*.044],
    [.93+side*.245,3.94,3.15+(k-4)*.02],[0,side*.92,0],[0,side*.92,0]);
  }
  if(n.startsWith('BrachioFortressTorso_')){
   const f=Math.floor(i/28),j=i%28,t=f/14,a=trunk[f],b=chest[f];
   const v=Math.sin(Math.PI*(.13+t*.74)),wr=.65+.50*v,hr=.41+.37*v;
   if(j===0)return patch(p,'brachioAxialKey',iron,[wr*.84,hr*.78,.29],pos(a.p),pos(b.p),angular(a,0,0,0),angular(b,0,0,0));
   if((f===3||f===7||f===11)&&(j===4||j===10)){
    const direction=j===4?1:-1;
    return patch(p,'brachioTrunnionCast',f===11?steel:f===7?'darkGunmetal':steel,
      [.30,.465,.75],along(a,direction*wr*.86,.06),along(b,direction*(.47+v*.32),.045),
      angular(a,0,0,direction*-1.44),angular(b,0,0,direction*-1.44));
   }
   if(j<14){
    const u=(j-1)/13*Math.PI*2,c=Math.cos(u),d=Math.sin(u);
    return patch(p,c>.76&&t>.60?'brachioLoadPiston':'brachioRibRocker',j===4||j===10?steel:f%5===0&&j%4===0?oxide:iron,
     [.23+.08*v,.25,.24],along(a,c*wr*.84,d*hr*.83),along(b,c*(.44+v*.39),d*.461),angular(a,0,0,u-Math.PI*.5),angular(b,0,0,u-Math.PI*.5));
   }
   const u=(j-14)/14*2*Math.PI,c=Math.cos(u),d=Math.sin(u);
   return patch(p,j%3===1?'brachioLoadPiston':'armorRivetBolt',j%4===0?bronze:j%5===0?steel:iron,
     [.22,.22,.23],along(a,c*wr*.72,d*hr*.72,.055),along(b,c*(.40+v*.37),d*.408,.050),angular(a,0,0,u),angular(b,0,0,u));
  }
  if(n.startsWith('BrachioRecoilSpade_')){
   const k=Math.floor(i/12),j=i%12,t=k/29,a=tail[k],b=spur[k],r=.31*Math.pow(1-t*.94,.82)+.07;
   if(j===0)return patch(p,'brachioAxialKey',iron,[Math.max(.22,r*1.1),Math.max(.22,r*.85),.24],
    pos(a.p),pos(b.p),angular(a,0,0,0),angular(b,0,0,0));
   if(k>=28&&j<4)return patch(p,'brachioFootPad',j===1?steel:oxide,[.23,.22,.27],along(a,0,(j-2)*.028,0),
     [.19+(j-2)*.23,.144,-2.15],angular(a,0,0,0),neutral);
   const u=(j-1)/11*2*Math.PI,c=Math.cos(u),d=Math.sin(u);
   return patch(p,j<8?'brachioRingArmor':'armorRivetBolt',j%4===1&&k%6===0?bronze:j%4===2?steel:iron,
    [.22,.22,.22],along(a,c*r*.57,d*r*.56),along(b,c*(.16+t*.04),d*.09),angular(a,0,0,u-Math.PI*.50),angular(b,0,0,u-Math.PI*.5));
  }
  if(n.startsWith('BrachioCradleArm_')||n.startsWith('BrachioKneelThigh_')||n.startsWith('ShinGreaveGuard_Brachio_')){
   const fore=n.startsWith('BrachioCradleArm_'),index=Math.floor(i/2),ring=Math.min(fore?19:23,Math.floor(index/12)),j=index-ring*12;
   const side=i%2?1:-1,l=legs[i%2],a=fore?l.front[ring]:l.rear[ring],b=fore?l.arm[ring]:l.kneel[ring];
   const t=ring/(fore?19:23);
   if(ring===(fore?19:23)){
    // Wide continuous sole / robot grip or rear kneel, not pointed dinosaur spikes.
    const af=fore?[side*1.10,.23,1.20] as V:[side*1.08,.23,-1.257] as V;
    const bf=fore?[side>0?1.07:-.77,2.93,1.20] as V:[side*.919,side>0?.228:.116,side>0?-.91:1.13] as V;
    if(j===0)return patch(p,'brachioFootPad',iron,[.363,.276,.50],af,bf);
    if(j<4){
     const toe=j-2;
     return patch(p,'brachioPhalanx',j===2?bronze:steel,[.22,.22,.24],
      [af[0]+toe*.191,.155,af[2]+.262-Math.abs(toe)*.04],[bf[0]+toe*.15,bf[1]-.055,bf[2]+.263],[0,toe*.11,0],[0,toe*.11,0]);
    }
    const o=(j-4)%6,c=(o-2.5)*.083;
    return patch(p,j%3===0?'brachioRingArmor':'armorRivetBolt',j%4===0?bronze:shell,[.22,.22,.24],
      [af[0]+c,af[1]+.115,af[2]+(j%2===0?.042:-.044)],[bf[0]+c,bf[1]+.10,bf[2]+(j%2===0?.042:-.044)]);
   }
   if(j===4&&[1,5,9,13,17,21].includes(ring)){
    const roll=side*.38;
    return patch(p,'brachioTrunnionCast',ring===13?'hydraulicBrass':steel,[.375,.235,.43],
      along(a,side*.095,.027),along(b,side*.108,.041),angular(a,.026,0,roll),angular(b,.026,0,roll));
   }
   if(j===0)return patch(p,'brachioAxialKey',iron,[.27+.063*(1-t),.253+.071*(1-t),.25],pos(a.p),pos(b.p),angular(a,0,0,0),angular(b,0,0,0));
   const u=(j-1)/11*2*Math.PI,c=Math.cos(u),d=Math.sin(u),r=.205+.125*(1-t);
   return patch(p,j===2||j===5?'brachioLoadPiston':j<8?'brachioRingArmor':'armorRivetBolt',
    j===2||j===5?steel:ring%5===0&&j%6===0?bronze:iron,[.22,.22,.24],
    along(a,c*r*.68,d*r*.65),along(b,c*r*.71,d*r*.65),angular(a,0,0,u-Math.PI*.5),angular(b,0,0,u-Math.PI*.5));
  }
  const head=i<112,j=head?i:i-112;
  const ang=j*.499,ring=(j%19)/18;
  // The low neckline louvers become its mask and lens, not a second head hidden inside the torso.
  const a:V=[s*(.11+Math.cos(ang)*.22),2.62+ring*.18,1.22+.21*Math.sin(ang)];
  const b:V=[-.23+s*(.071+Math.abs(Math.cos(ang))*.18),3.514+ring*.49,.28+.11*Math.sin(ang)];
  if(i===120)return patch(p,'brachioMaskFace',steel,[.23125,.225,.345],[0,2.625,1.29],[-.24,3.605,.382],[0,0,0],[.128,0,0]);
  if(i===121||i===122)return patch(p,'brachioTrunnionCast',bronze,[.22,.24,.28],[s*.19,2.62,1.26],[-.24+s*.172,3.615,.355],[0,0,0],[.15,0,s*.28]);
  if(i===112)return patch(p,'brachioCrestCast',steel,[.29,.29,.45],[0,2.62,1.24],[-.26,3.724,.17],[0,0,0],[0,0,0]);
  if(i===113)return patch(p,'brachioJawCast',iron,[.265,.25,.34],[0,2.53,1.32],[-.25,3.53,.415]);
  if(i===114||i===115)return patch(p,'brachioSensorRecess',iron,[.22,.23,.22],[s*.26,2.72,1.34],[-.25+s*.147,3.78,.472],[0,0,0],[0,s*.16,0]);
  if(i===116||i===117)return patch(p,'brachioLens','opticCyan',[.82,.59,.88],[s*.28,2.72,1.39],[-.25+s*.146,3.800,.598],[0,0,0],[0,s*.16,0]);
  if(i===118||i===119)return patch(p,'brachioRingArmor',bronze,[.22,.22,.24],[s*.24,2.63,1.40],[-.25+s*.23,3.67,.40],[0,0,0],[0,s*.4,s*.52]);
  return patch(p,head?'brachioLoadPiston':'armorRivetBolt',j%13===0?bronze:j%7===0?steel:iron,
   [.22,.22,.23],a,b,[0,ang,0],[0,ang,0]);
 });
}

/** All assemblies share the fold clock; gains/sockets can then be measured on one rig. */
const qA=new Quaternion(),qB=new Quaternion(),eA=new Euler(),eB=new Euler();
export function sampleBrachioFold(p:Part,t:number,a:V,r:V){
 const u=t*t*(3-2*t);
 for(let i=0;i<3;i++) a[i]=p.truckPos[i]+(p.mechaPos[i]-p.truckPos[i])*u;
 qA.setFromEuler(eA.set(...p.truckRot));qB.setFromEuler(eB.set(...p.mechaRot));eA.setFromQuaternion(qA.slerp(qB,u));
 r[0]=eA.x;r[1]=eA.y;r[2]=eA.z;return u;
}
