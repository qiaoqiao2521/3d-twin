/** Original mechanical Mongolian dromaeosaur, not a film character or exact fossil reconstruction. */
import {BufferGeometry,CatmullRomCurve3,Euler,Float32BufferAttribute,Matrix4,Quaternion,Vector3} from 'three';
import type {FullForgePartBlueprint} from './forgeAssembly514';
type P=FullForgePartBlueprint;
type V=[number,number,number];
type Rib=[z:number,y:number,width:number,height:number];
const oct=[[-.58,-1],[.58,-1],[1,-.43],[1,.40],[.60,1],[-.60,1],[-1,.40],[-1,-.43]];
function loft(rows:readonly Rib[]){
 const g=new BufferGeometry(),a:number[]=[],uv:number[]=[],id:number[]=[];
 rows.forEach(([z,y,w,h],j)=>oct.forEach(([x,f],i)=>{a.push(x*w,y+f*h,z);uv.push(i/7,j/(rows.length-1));}));
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<8;i++){
  const x=j*8+i,y=j*8+(i+1)%8;id.push(x,y,x+8,y,y+8,x+8);
 }
 const last=8*(rows.length-1);
 for(let k=1;k<7;k++)id.push(0,k+1,k,last,last+k,last+k+1);
 g.setAttribute('position',new Float32BufferAttribute(a,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(id);
 const un=g.toNonIndexed();g.dispose();un.computeVertexNormals();un.computeBoundingBox();un.computeBoundingSphere();return un;
}
export function createRaptorGeometries(){
 return {
  raptorTendonCore:loft([[-.55,0,.68,.66],[-.41,0,.91,.91],[.35,0,.97,.91],[.55,0,.61,.60]]),
  raptorTailNarrow:loft([[-.55,0,.25,.24],[-.40,0,.48,.42],[.30,0,.48,.45],[.54,0,.26,.26]]),
  raptorTailJoint:loft([[-.53,0,.31,.22],[-.36,.014,.59,.53],[.30,.02,.51,.41],[.55,0,.23,.24]]),
  raptorTalonInner:loft([[-.52,0,.28,.22],[-.36,0,.46,.39],[.36,.02,.46,.46],[.52,0,.27,.24]]),
  raptorSocketPlate:loft([[-.53,0,.56,.58],[-.37,.02,.83,.82],[-.12,.045,1,.96],[.34,0,.89,.75],[.55,-.05,.58,.43]]),
  raptorDorsalVane:loft([[-.60,.05,.69,.49],[-.29,.025,1,.71],[.12,-.03,.75,.66],[.44,-.04,.35,.46],[.63,-.06,.055,.12]]),
  raptorFaceMaxilla:loft([[-.55,.01,.70,.61],[-.36,.065,.92,.86],[-.13,-.13,.87,.68],[.22,-.24,.61,.56],[.43,-.155,.53,.44],[.54,-.04,.38,.26]]),
  raptorJaw:loft([[-.55,.26,.62,.40],[-.38,.09,.88,.58],[-.02,-.02,.79,.56],[.25,.03,.58,.43],[.55,.25,.40,.27]]),
  raptorAngularOrbit:loft([[-.53,0,.66,.55],[-.30,.12,.89,.78],[.13,.09,1,.94],[.38,-.11,.71,.66],[.54,-.18,.46,.36]]),
  raptorOptic:loft([[-.051,0,.062,.036],[-.025,0,.086,.049],[.016,0,.083,.042],[.046,0,.061,.031]]),
  raptorHinge:loft([[-.55,0,.62,.54],[-.40,0,.92,.81],[-.24,0,.96,.83],[.27,0,.67,.72],[.46,0,.92,.91],[.55,0,.58,.59]]),
  raptorToeSole:loft([[-.55,.1,.48,.57],[-.37,0,.76,.75],[.17,-.033,1,.68],[.47,-.004,.64,.416],[.55,.06,.47,.35]]),
  raptorRaisedSickle:loft([[-.56,-.08,.72,.54],[-.40,.14,.91,.55],[-.24,.38,.95,.52],[.04,.50,.73,.43],[.30,.45,.48,.31],[.53,.14,.23,.16],[.59,-.30,.035,.025]]),
  raptorBladeLug:loft([[-.55,.05,.63,.42],[-.35,.05,.75,.65],[.22,-.05,1,.83],[.47,-.04,.61,.60],[.55,0,.34,.44]]),
  raptorHelmOcciput:loft([[-.55,-.09,.66,.53],[-.33,.16,.98,.90],[.12,.105,1,.99],[.36,.047,.82,.68],[.55,-.17,.50,.52]]),
 };
}
const a=(v:Vector3):V=>[v.x,v.y,v.z], r=(v:Euler):V=>[v.x,v.y,v.z], vv=(v:V)=>new Vector3(...v);
const curve=(poses:V[])=>new CatmullRomCurve3(poses.map(vv),false,'centripetal');
const frames=(poses:V[],count:number)=>{
 const c=curve(poses);return Array.from({length:count},(_,j)=>{
  const t=j/(count-1),z=c.getTangentAt(t).normalize(),x=new Vector3(0,1,0).cross(z).normalize(),y=z.clone().cross(x).normalize();
  return {p:c.getPointAt(t),x,y,z};
 });
};
type Frame=ReturnType<typeof frames>[number];
const along=(v:Frame,x=0,y=0,z=0)=>a(v.p.clone().addScaledVector(v.x,x).addScaledVector(v.y,y).addScaledVector(v.z,z));
const angle=(v:Frame,theta=0):V=>r(new Euler().setFromRotationMatrix(new Matrix4().makeBasis(v.x,v.y,v.z)
 .multiply(new Matrix4().makeRotationFromEuler(new Euler(0,0,theta)))));
const flat:V=[0,0,0];
const satin:P['matKey']='raptorFerriticAccent',steel:P['matKey']='raptorPatina',base:P['matKey']='darkGunmetal',titan:P['matKey']='brushedTitanium',brass:P['matKey']='hydraulicBrass',bronze:P['matKey']='copperActuator';
function part(p:P,g:P['geoKind'],m:P['matKey'],s:V,f0:V,f1:V,r0:V=flat,r1:V=flat):P{
 return {...p,geoKind:g,matKey:m,baseScale:s,truckPos:f0,mechaPos:f1,truckRot:r0,mechaRot:r1,window:[0,1],hingeArc:[0,0,0],spinRole:undefined};
}
const aTail=frames([[0,1.57,-.46],[0,1.63,-1.02],[.04,1.59,-1.85],[.13,1.66,-2.65],[.30,1.70,-3.40],[.34,1.75,-3.92]],28);
const bTail=frames([[0,2.17,-.33],[0,2.30,-.48],[.08,2.60,-.55],[.18,2.87,-.49],[.30,3.13,-.40],[.27,3.41,-.27],[.25,3.53,-.24]],28);
const aBody=frames([[0,1.55,-.69],[0,1.69,-.21],[0,1.76,.31],[0,1.90,.65],[0,2.04,.96]],14);
const bBody=frames([[0,2.14,-.29],[0,2.29,-.051],[0,2.55,.19],[0,2.79,.47],[0,3.04,.70]],14);
const aHead=frames([[0,2.00,.83],[0,2.16,1.14],[0,2.34,1.42],[0,2.40,1.71],[0,2.344,2.05],[0,2.34,2.36]],24);
const bHead=frames([[0,2.42,.12],[0,2.56,.33],[0,2.73,.51],[0,2.86,.63],[0,3.02,.79]],24);
const legs=([-1,1] as const).map((s)=>{
 const aLeg=frames([[s*.4,1.62,-.37],[s*.52,1.27,-.05],[s*.53,1.09,.18],[s*.50,.61,-.38],[s*.50,.20,.045]],24);
 const bLeg=frames(s<0?[[-.4,2.16,-.24],[-.56,1.74,.13],[-.68,1.27,.68],[-.64,.65,.47],[-.58,.21,.54]]:
  [[.4,2.16,-.24],[.52,1.84,-.33],[.57,1.36,-.20],[.60,.72,-.65],[.62,.21,-.63]],24);
 const aArm=frames([[s*.40,1.87,.64],[s*.55,1.69,.57],[s*.68,1.45,.40],[s*.69,1.33,.78],[s*.646,1.23,1.10]],24);
 const bArm=frames([[s*.53,2.90,.51],[s*.76,2.87,.57],[s*.90,2.52,.63],[s*.87,2.40,.92],[s*.80,2.48,1.23]],24);
 const aClaw=frames([[s*.37,.20,.055],[s*.385,.32,.24],[s*.35,.53,.42],[s*.315,.59,.59],[s*.30,.46,.72]],18);
 const bClaw=frames([[s*.80,2.47,1.23],[s*.91,2.55,.99],[s*1.02,2.59,.72],[s*1.22,2.58,.31],[s*1.34,2.48,-.19]],18);
 return {aLeg,bLeg,aArm,bArm,aClaw,bClaw};
});
const key='raptorTendonCore',panel='raptorSocketPlate';
/**
 * Named masses of one leg segment. The old layout gave all eleven outer pads
 * the same weight and the same radius, which is exactly the equal-weight
 * repeated banding the grey model exposed.
 */
type RaptorLegRole='front_plate'|'pivot_boss'|'counterweight'|'dorsal_ridge'|'merged_band';
const RAPTOR_LEG_ROLE:Record<number,RaptorLegRole>={
  1:'front_plate',
  3:'pivot_boss',
  6:'counterweight',
  8:'dorsal_ridge',
};
export const RAPTOR_LENSES=['RaptorHeadChest_88','RaptorHeadChest_89','RaptorShinobiSlitVisor_0','RaptorShinobiSlitVisor_1'] as const;
export function makeRaptorBody(source:readonly P[]){
 return source.map(p=>{
  const n=p.name,i=Number(n.slice(n.lastIndexOf('_')+1)),side=i%2?1:-1,j=Math.floor(i/2),l=legs[i%2];
  if(n.startsWith('RaptorHeadChest_')){
   const f=Math.floor(i/15),k=i%15,A=aHead[f],B=bHead[f],t=f/23;
   if(i===348)return part(p,'raptorFaceMaxilla',steel,[.241,.252,.81],[0,2.313,2.104],[0,2.879,.793]);
   if(i===349)return part(p,'raptorJaw',satin,[.237,.22,.77],[0,2.164,2.100],[0,2.670,.744]);
   if(i===327)return part(p,'raptorAngularOrbit',satin,[.268,.255,.59],[0,2.425,1.655],[-.27,3.005,.681],[0,0,0],[.62,0,0]);
   if(i===328)return part(p,'raptorAngularOrbit',satin,[.256,.247,.56],[0,2.418,1.761],[.27,3.005,.681],[0,0,0],[.62,0,0]);
   if(i===88||i===89)return part(p,'raptorOptic','energonOrange',[1.05,.91,.94],[side*.307,2.500,1.884],[side*.240,2.976,.998],[.08,side*.63,0],[.03,side*.38,0]);
   if(i===90||i===91)return part(p,'raptorAngularOrbit',base,[.22,.22,.22],[side*.247,2.480,1.807],[side*.214,2.943,.939],[.05,side*.65,0],[.02,side*.38,0]);
   if(k===0)return part(p,key,base,[.22+.04*Math.sin(Math.PI*t),.22,.22],a(A.p),a(B.p),angle(A),angle(B));
   const q=(k-1)*Math.PI*2/14,c=Math.cos(q),d=Math.sin(q);
   return part(p,k%3===1?'armorRivetBolt':panel,k===7&&f%3===0?bronze:d>.45?steel:base,[.22,.22,.22],
    along(A,c*(.15-.037*t),d*.111),along(B,c*(.11+.37*t),d*.18),angle(A,q-Math.PI*.5),angle(B,q-Math.PI*.5));
  }
  if(n.startsWith('RaptorBackShuriken_')){
   const f=Math.floor(i/8),k=i%8,A=aTail[f],B=bTail[f],t=f/27;
   if(k===0)return part(p,f>12?'raptorTailNarrow':key,base,[.22,.22,.24],a(A.p),a(B.p),angle(A),angle(B));
   const q=(k-1)*2*Math.PI/7,c=Math.cos(q),d=Math.sin(q),w=(1-t*.74);
   return part(p,k===4&&f<14?'raptorDorsalVane':k%3===2?'armorRivetBolt':f>=13?'raptorTailJoint':panel,k===4&&f%7===0?brass:d>.36?steel:base,
    [.22,.22,.22],along(A,c*.165*w,d*.128*w),along(B,c*(.103+t*.09),d*.145),angle(A,q-Math.PI*.5),angle(B,q-Math.PI*.5));
  }
  if(n.startsWith('RaptorLeanWaist_')){
   const z=i-224,bank=Math.min(13,Math.floor(z/14)),k=z%14,A=aBody[bank],B=bBody[bank],t=bank/13;
   if(k===0)return part(p,key,base,[.53,.373,.25],a(A.p),a(B.p),angle(A),angle(B));
   const q=(k-1)*2*Math.PI/13,c=Math.cos(q),d=Math.sin(q),w=.37+.14*Math.sin(Math.PI*t);
   const big=(bank===3||bank===7||bank===11)&&(k===2||k===7);
   return part(p,k===3?'raptorHinge':big?'raptorAngularOrbit':panel,big?satin:k===1&&bank%3!==1?steel:k===3&&bank%3===1?bronze:base,
    big?[.32,.25,.61]:[.22,.22,.23],
    along(A,c*w*.83,d*.281),along(B,c*w*.88,d*.29),angle(A,q-Math.PI*.5),angle(B,q-Math.PI*.5));
  }
  if(n.startsWith('RaptorNinjaScarf_')||n.startsWith('RaptorShinobiArm_')){
   const f=Math.floor(j/10),k=j%10,A=l.aArm[f],B=l.bArm[f],t=f/23;
   // Three shallow hooked terminal phalanges: mobile mechanical fingers, not fist plates.
   if(j>=232&&j<=234){
    const pal=j-233;
    return part(p,'raptorRaisedSickle',satin,[.22,.22,.292],
      [side*(.646+.086*pal),1.205-.017*Math.abs(pal),1.232+.034*(1-Math.abs(pal))],
      [side*(.824+.052*pal),2.444,1.250+.036*(1-Math.abs(pal))],
      [.27,side*.16*pal,side*.17],[.21,side*.19*pal,side*.12]);
   }
   if(k===0)return part(p,key,base,[.238,.224,.24],a(A.p),a(B.p),angle(A),angle(B));
   const q=(k-1)*Math.PI*2/9,c=Math.cos(q),d=Math.sin(q);
   const vane=(k===3||k===5)&&(f===6||f===10||f===14||f===18);
   return part(p,vane?'raptorDorsalVane':k===1?'raptorHinge':k===7?'armorRivetBolt':panel,vane?titan:k===1&&[14,18,21].includes(f)?satin:k===1&&f%5===0?brass:k===3&&f%4!==2?steel:base,
    vane?[.223,.22,.61]:[.22,.22,.235],along(A,c*(.152-.038*t),d*(.135-.022*t)+(vane?.082:0)),
    along(B,c*.205,d*.145),angle(A,q-Math.PI*.5+(vane?.14:0)),angle(B,q-Math.PI*.5));
  }
  if(n.startsWith('RaptorReverseBlade_')){
   const f=Math.floor(j/10),k=j%10,A=l.aClaw[f],B=l.bClaw[f],t=f/17;
   if(j===130)return part(p,'raptorRaisedSickle','silverClearcoat',[.222,.276,.82],
    [side*.378,.370,.465],along(B,0,.141,-.099),[.12,side*.068,0],angle(B,0));
   if(j===132)return part(p,'raptorBladeLug',satin,[.22,.221,.26],
     [side*.367,.339,.341],along(B,.014,.044,-.059),[.10,side*.023,0],angle(B,0));
   const lifts=.124*(1-Math.min(1,f/6))**1.27;
   if(k===0)return part(p,key,base,[.22,.22,.22],along(A,0,lifts),a(B.p),angle(A),angle(B));
   const q=(k-1)*2*Math.PI/9,c=Math.cos(q),d=Math.sin(q);
   return part(p,k%3===0?'raptorBladeLug':'raptorTalonInner',k===4&&f%3===0?steel:k===2&&f%4===0?bronze:base,
    [.22,.22,.22],along(A,c*.078,d*.076+lifts),along(B,c*(.117-.029*t),d*.070),angle(A,q-Math.PI*.5),angle(B,q-Math.PI*.5));
  }
  if(n.startsWith('RaptorSpringThigh_')||n.startsWith('ShinGreaveGuard_Raptor_')){
   const f=Math.min(23,Math.floor(j/12)),k=j%12,A=l.aLeg[f],B=l.bLeg[f],u=f/23;
   if(f===23){
    const af:V=[side*.50,.170,.121],bf:V=[side*(side>0?.62:.58),.170,side>0?-.545:.655];
    if(k===0)return part(p,'raptorToeSole',base,[.293,.22,.382],af,bf);
    if(k===2||k===3){
     const s=k===2?.063:.243;
     return part(p,'raptorToeSole',k===2?satin:bronze,[.22,.22,.248],
      [af[0]+side*s,.145,af[2]+(k===2?.172:.11)],[bf[0]+side*s*.5,.145,bf[2]+.134],[0,side*.16*(k-2),0]);
    }
    return part(p,k%2===0?panel:'armorRivetBolt',k===4?satin:k%2===0?steel:base,[.22,.22,.228],
     [af[0]+((k%5)-2)*.067,.252,af[2]+.061],[bf[0]+((k%5)-2)*.070,.241,bf[2]+.058]);
   }
   const gap=f>=20?.093*Math.sin((f-19)*Math.PI/8):0;
   // Geometry subtraction. The leg used to be an even ring of eleven pads of
   // equal weight on every one of the twenty-four segments, which the grey
   // model reads as a corrugated hose instead of a digitigrade leg. The ring is
   // now four named masses over one merged band: a load-bearing front plate, a
   // lateral pivot boss, a rear counterweight and a dorsal tendon ridge.
   // The band is long enough to overlap into one continuous surface and it
   // tapers toward the ankle so it never reaches through the ground.
   const bandTaper=1-(()=>{const t=Math.max(0,Math.min(1,(u-.74)/.23));return t*t*(3-2*t);})();
   const bandZ=.22+.30*bandTaper;
   if(k===0)return part(p,key,base,[.248+.070*(1-u),.228+.054*(1-u),bandZ],along(A,0,gap),a(B.p),angle(A),angle(B));
   if(k===2&&[2,5,9,14,18,21].includes(f))return part(p,panel,steel,[.324,.246,.48],along(A,side*.092,.055+gap),along(B,side*.109,.027),angle(A,-side*.35),angle(B,-side*.39));
   const q=(k-1)/11*2*Math.PI,c=Math.cos(q),d=Math.sin(q);
   const role=RAPTOR_LEG_ROLE[k];
   if(role==='front_plate')return part(p,panel,steel,[.300,.262,bandZ],
    along(A,c*(.232+.058*(1-u)),d*.196+gap),along(B,c*(.228+.066*(1-u)),d*.204),angle(A,q-Math.PI*.5),angle(B,q-Math.PI*.5));
   if(role==='pivot_boss')return part(p,'raptorHinge',f%5===0?bronze:titan,[.286,.286,bandZ],
    along(A,c*(.212+.050*(1-u)),d*.182+gap),along(B,c*(.209+.058*(1-u)),d*.190),angle(A,q-Math.PI*.5),angle(B,q-Math.PI*.5));
   if(role==='counterweight')return part(p,panel,k===7?titan:base,[.282,.246,bandZ],
    along(A,c*(.208+.054*(1-u)),d*.178+gap),along(B,c*(.206+.062*(1-u)),d*.186),angle(A,q-Math.PI*.5),angle(B,q-Math.PI*.5));
   if(role==='dorsal_ridge')return part(p,'raptorTendonCore',k===7?titan:base,[.248,.230,bandZ],
    along(A,c*(.172+.046*(1-u)),d*.152+gap),along(B,c*(.170+.054*(1-u)),d*.160),angle(A,q-Math.PI*.5),angle(B,q-Math.PI*.5));
   // The merged band: longer plates that overlap into one continuous ridge.
   // The repeated transverse banding disappears; the leg reads as a surface.
   return part(p,k%5===0?'armorRivetBolt':panel,k===3&&f%5===0?bronze:base,[.220,.220,bandZ],
    along(A,c*(.140+.052*(1-u)),d*.140+gap),along(B,c*(.138+.060*(1-u)),d*.150),angle(A,q-Math.PI*.5),angle(B,q-Math.PI*.5));
  }
  // Beast's inner collar is redeployed as robot's low narrow helm. The actual pair of optical solids is never replaced.
  if(i===0||i===1)return part(p,'raptorOptic','energonOrange',[.89,.69,.96],[side*.246,2.298,1.258],[side*.129,3.291,1.398],[.02,side*.82,0],[.05,side*.15,side*.13]);
  if(i===2||i===3)return part(p,'raptorAngularOrbit',base,[.22,.22,.238],[side*.234,2.284,1.204],[side*.123,3.276,1.289],[0,side*.72,0],[.16,side*.15,side*.10]);
  if(i===112)return part(p,'raptorHelmOcciput',steel,[.300,.297,.535],[0,2.109,1.064],[0,3.310,1.12],[-.2,0,0],[.27,0,0]);
  if(i===113)return part(p,'raptorJaw',satin,[.239,.221,.290],[0,2.062,1.155],[0,3.126,1.275],[0,0,0],[.09,0,0]);
  if(i===114||i===115)return part(p,'raptorDorsalVane',titan,[.232,.241,.444],[side*.242,2.193,.988],[side*.263,3.337,1.063],[.03,side*.86,side*.32],[.27,side*.28,side*.69]);
  const ang=i*.508,u=(i%17)/16,c=Math.cos(ang),d=Math.sin(ang);
  return part(p,i%5===0?'raptorHinge':'armorRivetBolt',i%17===0?bronze:base,[.22,.22,.22],
   [c*.165,2.047+u*.24,1.03+d*.16],[c*.192,3.063+u*.436,1.176+d*.09],[0,ang,0],[.12,ang,0]);
 });
}
const E=new Euler(),F=new Euler(),A=new Quaternion(),B=new Quaternion();
export function sampleRaptorFold(s:P,p:number,pos:V,rot:V){
 const t=p*p*(3-2*p);
 for(let i=0;i<3;i++)pos[i]=s.truckPos[i]+t*(s.mechaPos[i]-s.truckPos[i]);
 A.setFromEuler(E.set(...s.truckRot));B.setFromEuler(F.set(...s.mechaRot));E.setFromQuaternion(A.slerp(B,t));
 [rot[0],rot[1],rot[2]]=[E.x,E.y,E.z];return t;
}
