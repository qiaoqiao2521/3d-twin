import { BufferGeometry, CatmullRomCurve3, Euler, Float32BufferAttribute, Matrix4, Vector3 } from 'three';
import type { FullForgePartBlueprint } from './forgeAssembly514';

/** Original mechanical dragon, not a reconstruction of an animal or an artwork. */
type V=[number,number,number];
type SkyLink={readonly slots:readonly [string,string];readonly from:string;readonly to:string;readonly rad:number;readonly half:number;readonly bend:V};
export const SKY_LINK_TEMPLATE_RADIUS=.24;
export const SKY_BODY_LINKS:readonly SkyLink[]=[
 // Both hind legs stay on their own sockets from coil to upper segment to greave.
 {slots:['DragonCelestialFloatGreave_290','DragonCelestialFloatGreave_294'],from:'DragonLivingCoilSeg_61_258',to:'DragonCelestialFloatGreave_390',rad:.107,half:.70,bend:[-.65,.38,-.29]},
 {slots:['DragonCelestialFloatGreave_291','DragonCelestialFloatGreave_295'],from:'DragonLivingCoilSeg_63_265',to:'DragonCelestialFloatGreave_305',rad:.107,half:.70,bend:[.65,.38,-.29]},
 {slots:['DragonCelestialFloatGreave_288','DragonCelestialFloatGreave_292'],from:'DragonCelestialFloatGreave_306',to:'DragonCelestialFloatGreave_488',rad:.080,half:.68,bend:[-.44,.15,-.45]},
 {slots:['DragonCelestialFloatGreave_289','DragonCelestialFloatGreave_293'],from:'DragonCelestialFloatGreave_309',to:'DragonCelestialFloatGreave_489',rad:.080,half:.61,bend:[.44,.15,-.45]},
 // The upper spine and helm use two distinct folding cradles, not free-floating trim.
 {slots:['DragonGoldenCloudPauldron_28','DragonGoldenCloudPauldron_29'],from:'DragonLivingCoilSeg_0_0',to:'DragonShoulderCranium_162',rad:.082,half:.38,bend:[-.29,-.42,.31]},
 {slots:['DragonWarGodCrownHelm_186','DragonWarGodCrownHelm_187'],from:'DragonWarGodCrownHelm_193',to:'DragonLivingCoilSeg_15_67',rad:.074,half:.51,bend:[.20,-.52,-.17]},
 {slots:['DragonThunderHalberdCrescent_382','DragonThunderHalberdCrescent_383'],from:'DragonThunderHalberdCrescent_384',to:'DragonThunderHalberdShaft_256',rad:.059,half:.43,bend:[-.30,-.38,-.23]},
 {slots:['DragonWhisker_9','DragonWhisker_11'],from:'DragonWhisker_5',to:'DragonShoulderCranium_160',rad:.055,half:.75,bend:[-.43,-.54,.32]},
];
const skyLinkSlots=new Map(SKY_BODY_LINKS.flatMap(l=>l.slots.map((slot,i)=>[slot,{link:l,inner:i===1}] as const)));
type Part=FullForgePartBlueprint;
type Ring=[z:number,y:number,halfWidth:number,halfHeight:number];
const loop=[[-.66,-.99],[.66,-.99],[1,-.51],[1,.42],[.67,1],[-.67,1],[-1,.42],[-1,-.51]];
function loft(rings:Ring[]):BufferGeometry {
 const g=new BufferGeometry(),ps:number[]=[],uv:number[]=[],ids:number[]=[];
 rings.forEach(([z,y,w,h],j)=>loop.forEach(([x,k],i)=>{ps.push(x*w,y+k*h,z);uv.push(i/7,j/(rings.length-1));}));
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<8;i++){
   const a=j*8+i,b=j*8+(i+1)%8,c=a+8,d=b+8; ids.push(a,b,c,b,d,c);
 }
 const k=(rings.length-1)*8;
 for(let i=1;i<7;i++)ids.push(0,i+1,i,k,k+i,k+i+1);
 g.setAttribute('position',new Float32BufferAttribute(ps,3));
 g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(ids);
 const n=g.toNonIndexed();g.dispose();n.computeVertexNormals();n.computeBoundingBox();n.computeBoundingSphere();return n;
}
export function createSkyDragonBodyGeometries(){
 return {
   skyDragonJointRod:loft([[-.5,0,.66,.69],[-.35,0,1,.96],[-.19,0,.67,.66],[.29,0,.66,.66],[.40,0,.92,.89],[.5,0,.56,.58]]).scale(SKY_LINK_TEMPLATE_RADIUS,SKY_LINK_TEMPLATE_RADIUS,1),
   skyDragonJointSleeve:loft([[-.5,0,.77,.73],[-.35,0,.99,1],[.19,0,.99,1],[.28,0,.75,.75],[.5,0,.70,.66]]).scale(SKY_LINK_TEMPLATE_RADIUS,SKY_LINK_TEMPLATE_RADIUS,1),
   skyDragonBrowHousing:loft([[-.31,0,.30,.16],[-.15,.035,.34,.25],[.19,.004,.29,.21],[.32,-.017,.20,.115]]),
   skyDragonMuzzlePlates:loft([[-.28,-.025,.23,.13],[-.14,-.025,.29,.157],[.14,.01,.23,.12],[.305,.029,.17,.052]]),
   skyDragonLowerJaw:loft([[-.24,0,.108,.066],[-.10,-.04,.156,.082],[.14,-.026,.144,.063],[.27,.026,.096,.029]]),
   skyDragonNape:loft([[-.34,.02,.274,.208],[-.14,.015,.345,.237],[.16,.03,.309,.249],[.31,.021,.25,.197]]),
   skyDragonSpineKeel:loft([[-.132,0,.208,.16],[-.071,0,.259,.196],[.071,0,.259,.196],[.142,0,.192,.14]]),
   skyDragonSpineScale:loft([[-.105,0,.173,.042],[-.051,0,.235,.081],[.026,.008,.218,.072],[.125,.002,.083,.021]]),
   skyDragonVentralLink:loft([[-.123,-.003,.136,.033],[-.06,.017,.183,.054],[.08,.01,.175,.049],[.132,0,.122,.028]]),
   skyDragonTailFlange:loft([[-.195,-.02,.11,.068],[-.08,.048,.141,.083],[.05,.106,.09,.052],[.18,.148,.022,.015]]),
   skyDragonTalonJoint:loft([[-.066,-.023,.044,.043],[-.040,-.005,.064,.047],[.033,.009,.055,.034],[.078,.017,.037,.027]]),
   skyDragonCurvedTalon:loft([[-.105,.025,.057,.045],[-.055,.02,.066,.049],[.048,.005,.049,.036],[.141,-.032,.027,.025],[.195,-.107,.008,.008]]),
   skyDragonShoulderYoke:loft([[-.31,-.06,.073,.083],[-.23,-.03,.20,.139],[-.12,-.04,.24,.169],[.015,-.056,.194,.135],[.084,-.065,.233,.151],[.231,-.11,.15,.103]]),
   skyDragonShoulderAxle:loft([[-.18,0,.139,.139],[-.112,0,.175,.175],[-.07,0,.134,.134],[-.024,0,.132,.132],[.031,0,.158,.158],[.056,0,.158,.158],[.088,0,.072,.072]]),
   skyDragonClawSeat:loft([[-.24,.04,.124,.117],[-.11,.01,.216,.160],[.12,.010,.21,.152],[.23,-.03,.133,.084]]),
   skyDragonFoldedHookBlade:loft([[-.43,-.05,.071,.058],[-.31,-.021,.122,.072],[.06,.041,.142,.045],[.28,.109,.103,.033],[.43,.224,.009,.012]]),
   skyDragonWindHook:loft([[-.177,0,.080,.041],[-.094,.018,.117,.055],[.047,.039,.091,.043],[.175,.076,.035,.021]]),
   skyDragonHornBranch:loft([[-.172,0,.045,.041],[-.09,.017,.061,.046],[.04,.06,.044,.032],[.158,.112,.009,.009]]),
   skyDragonWhiskerLink:loft([[-.086,0,.028,.026],[-.055,.005,.032,.032],[.052,.025,.023,.021],[.086,.026,.016,.016]]),
   skyDragonWarHelm:loft([[-.204,-.03,.165,.192],[-.125,.008,.255,.298],[.119,-.004,.242,.26],[.207,.004,.142,.187]]),
   skyDragonCuisses:loft([[-.20,-.02,.23,.11],[-.11,0,.29,.28],[.092,.011,.245,.29],[.186,.019,.143,.20]]),
   skyDragonCloudPauldrons:loft([[-.33,-.11,.183,.151],[-.24,-.012,.258,.221],[-.17,.014,.31,.244],[-.036,.017,.34,.258],[.034,.013,.29,.212],[.085,.009,.308,.238],[.204,-.02,.263,.177],[.28,-.052,.206,.117]]),
 };
}

const path=(xs:V[])=>new CatmullRomCurve3(xs.map(v=>new Vector3(...v)),false,'centripetal');
const beast=path([[0,2.47,1.99],[.03,2.33,1.56],[.12,2.15,1.09],[.29,2.16,.57],[.28,2.26,-.13],[.14,2.44,-.85],[-.16,2.51,-1.53],[-.27,2.32,-2.10],[-.15,2.11,-2.68],[.15,2.24,-3.23],[.38,2.60,-3.78],[.32,2.83,-4.12]]);
const robot=path([[1.36,5.07,.43],[1.01,4.92,.24],[.63,5.17,-.27],[-.11,5.00,-.67],[-.79,4.70,-.46],[-.95,4.26,.08],[-.71,3.87,.62],[.04,3.68,.71],[.77,3.67,.49],[.68,3.33,-.04],[.23,3.03,-.39],[-.39,3.05,-.29]]);
export function skyDragonSpineFrame(s:number,kind:'beast'|'robot') {
 const spline=kind==='beast'?beast:robot;
 const t=Math.max(0,Math.min(1,s));
 const position=spline.getPointAt(t),z=spline.getTangentAt(t).negate().normalize();
 const x=new Vector3(0,1,0).cross(z).normalize(),y=z.clone().cross(x).normalize();
 const rotation=new Euler().setFromRotationMatrix(new Matrix4().makeBasis(x,y,z));
 return {position,x,y,z,rotation};
}
const asPos=(v:Vector3):V=>[v.x,v.y,v.z];
const asRot=(v:Euler):V=>[v.x,v.y,v.z];
function part(p:Part,g:Part['geoKind'],m:Part['matKey'],s:V,a:V,b:V,ar:V=p.truckRot,br:V=p.mechaRot):Part{
 return {...p,geoKind:g,matKey:m,baseScale:s,truckPos:a,mechaPos:b,truckRot:ar,mechaRot:br};
}
const U:V=[1,1,1];
function branch(p:Part,s:number,k:number,m0:number){
 const t=Math.max(0,Math.min(1,k)), sign=s<0?-1:1;
 const x=.271+(1-Math.cos(t*Math.PI))* .347,y=2.622-Math.sin(t*Math.PI*.88)*.227;
 const z=2.72-t*.84+Math.sin(t*Math.PI)*.21;
 const rx=-.58-t*.48,ry=sign*(.091+t*.28),rz=sign*(-.19-t*.25);
 return part(p,'skyDragonWhiskerLink',m0%8<3?'hydraulicBrass':'brushedTitanium',[.57,.58,.60],
    [sign*x,y,z],[sign*(.212+t*.175),5.66+t*.53,.087-t*.30],[rx,ry,rz],p.mechaRot);
}
export function rebuildSkyDragonBody(parts:readonly Part[]):Part[]{
 const frames=[0,1].map(i=>Array.from({length:100},(_,n)=>skyDragonSpineFrame(n/99,i?'robot':'beast')));
 const seen=new Array<number>(100).fill(0);
 return parts.map(p=>{
  const n=p.name,i=Number(n.slice(n.lastIndexOf('_')+1)),j=Math.floor(i/2),s=i%2===0?-1:1;
  const coupling=skyLinkSlots.get(n);
  if(coupling){
   const {link,inner}=coupling;
   return part(p,inner?'skyDragonJointSleeve':'skyDragonJointRod',inner?'brushedTitanium':'darkGunmetal',
     [link.rad/SKY_LINK_TEMPLATE_RADIUS,link.rad/SKY_LINK_TEMPLATE_RADIUS,link.half+.072],p.truckPos,p.mechaPos);
  }
  if(n.startsWith('DragonLivingCoilSeg_')){
   const nd=Number(n.split('_')[1]),u=nd/99,pos=seen[nd]++,v=1-u*.53;
   const type=pos===0?'skyDragonSpineKeel':pos===1?'skyDragonVentralLink':pos===4&&u>.94?'skyDragonTailFlange':'skyDragonSpineScale';
   const side=pos===2?-1:pos===3?1:0;
   const ends=frames.map(arr=>{const f=arr[nd],q=f.position.clone().addScaledVector(f.x,side*.169*v).addScaledVector(f.y,(pos===1?-.139:pos===4?.169:.025*pos)*v);
    return [asPos(q),asRot(f.rotation)] as const;});
   const steel=pos===0?'darkGunmetal':pos===1?'brushedTitanium':nd%9<2?'copperActuator':'hydraulicBrass';
   const q=part(p,type,steel,[v*(type==='skyDragonSpineScale'?.83:1),v,.63],ends[0][0],ends[1][0],ends[0][1],ends[1][1]);
   if(q.beastAnim)q.beastAnim={...q.beastAnim,segU:u,limbIndex:nd,pivot:asPos(frames[0][nd].position)};
   return q;
  }
  if(n.startsWith('DragonShoulderCranium_')){
   if(j===0)return part(p,'sculptedRoundInsert','opticCyan',[1.85,2.10,.85],[s*.397,2.813,2.403],[1.36+s*.364,5.207,.632],[.045,s*.94,0],[0,s*.91,0]);
   if(j===1)return part(p,'sculptedRoundInsert','darkGunmetal',[2.36,2.54,1.01],[s*.387,2.813,2.397],[1.36+s*.354,5.207,.626],[.045,s*.94,0],[0,s*.91,0]);
   if(j===5||j===81||j===119||j===150){
    const k=[5,81,119,150].indexOf(j),geo=k===0?'skyDragonNape':k===1?'skyDragonBrowHousing':'skyDragonMuzzlePlates';
    return part(p,geo,k===0?'brushedTitanium':k===2?'copperActuator':'hydraulicBrass',
     [k<2?.82:.72,k<2?1:.81,k===3?.75:.91],
     [s*(k<2?.098:.067),[2.605,2.878,2.720,2.649][k],[1.999,2.227,2.662,2.960][k]],
     [1.36+s*(k<2?.091:.037),[5.007,5.208,5.119,5.071][k],[.265,.513,.802,.996][k]],
     [.03,s*.032,0],[.11,s*.035,0]);
   }
   return part(p,p.geoKind,j%9===0?'copperActuator':'darkGunmetal',[.38,.36,.45],
     [p.truckPos[0]*.72,p.truckPos[1]-.037,p.truckPos[2]],[1.36+(p.mechaPos[0]-1.36)*.66,p.mechaPos[1]-.041,p.mechaPos[2]]);
  }
  if(n.startsWith('DragonShoulderHeadJaw_')&&[25,38,50,61].includes(j))
   return part(p,'skyDragonLowerJaw','brushedTitanium',[1.21,1.18,1.02],p.truckPos,p.mechaPos);
  if(n.startsWith('DragonGoldenCloudPauldron_')){
   if([9,16,24,33,43,54].includes(j)){
    const k=[9,16,24,33,43,54].indexOf(j);
    return part(p,'skyDragonNape',k%3===1?'copperActuator':'brushedTitanium',
      [.58,.67,.76],[s*(.15+.028*k),2.63+.022*k,1.66+k*.070],
      [s*(.67+.103*k),4.89+(k%3)*.047,-.098+.061*k],
      [.18,s*.11,0],[.21,-s*.18,-s*.14]);
   }
   return part(p,'skyDragonWhiskerLink','darkGunmetal',[.44,.50,.54],
     [s*(.211+.004*(j%30)),2.57+(j%4)*.072,1.76+(j%11)*.027],
     p.mechaPos,p.truckRot,p.mechaRot);
  }
  if(n==='DragonRightThunderHalberdCore')
   return part(p,'skyDragonFoldedHookBlade','brushedTitanium',[1,1,1.04],
     [.274,2.94,2.075],[1.20,4.92,.755],[.46,.24,-.20],[.61,.06,.19]);
  if(n.startsWith('DragonThunderHalberdCrescent_')||n.startsWith('DragonThunderHalberdShaft_')){
   const curled=n.includes('Crescent'), t=((j%64)/63), w=Math.min(1,j>210?(j-210)/30:(j-155)/55);
   const altX=s*(.265+.28*t+.15*Number(j%3===2)),altY=2.86+.48*t+.12*Math.sin(t*Math.PI),altZ=2.11-.66*t;
   const hook=curled&&j<210, end=w<=0?0:w;
   const r:V=hook?[s*(1.27+.18*Math.sin(end*Math.PI)),4.13+.44*Math.sin(end*Math.PI*.88),.61+.71*end]:p.mechaPos;
   return part(p,hook?'skyDragonWindHook':'skyDragonHornBranch',hook?(j%9===0?'mirrorChrome':'copperActuator'):(j%11===0?'brushedTitanium':'hydraulicBrass'),
     hook?[.46,.52,.60]:[.69,.58,.60],[altX,altY,altZ],r,
     [-.83,s*.201,s*.22],hook?[.12+end*.27,s*.14,s*.21]:p.mechaRot);
  }
  if(/^DragonCelestialFloatGreave_(29[0-9]|30[0-5])$/.test(n)){
   const k=(i-290)/2;
   return part(p,'skyDragonClawSeat',k<3?'brushedTitanium':'hydraulicBrass',[1.11,.86,.84],
     [s*(.245+.016*k),p.truckPos[1]+.105,-1.37-.028*k],p.mechaPos,[.08,s*1.09,s*.13],p.mechaRot);
  }
  if(n==='DragonThunderPearl_Core'||n.startsWith('DragonThunderPearl_')){
   if(n==='DragonThunderPearl_Core')return part(p,p.geoKind,'brushedTitanium',[.78,.78,.78],[0,2.549,1.984],[0,4.50,.476]);
   if(n==='DragonThunderPearl_186'){
    const seat=parts.find(v=>v.name==='DragonThunderPearl_187')!;
    const u=Math.atan2(seat.truckPos[1]-2.52,seat.truckPos[2]-2.94);
    return part(p,p.geoKind,'hydraulicBrass',[.31,.32,.32],[seat.truckPos[0]*.63+.023,2.553+Math.sin(u)*.29,2.07+Math.cos(u)*.29],
      [seat.mechaPos[0]+.023,seat.mechaPos[1],seat.mechaPos[2]],seat.truckRot,seat.mechaRot);
   }
   const c=.29,iAlt=Math.atan2(p.truckPos[1]-2.52,p.truckPos[2]-2.94);
   return part(p,p.geoKind,i%13===0?'opticCyan':i%3===0?'hydraulicBrass':'darkGunmetal',[.31,.32,.32],
    [p.truckPos[0]*.63,2.553+Math.sin(iAlt)*c,2.07+Math.cos(iAlt)*c],p.mechaPos);
  }
  if(n.startsWith('DragonWhisker_')){
   // Curled metal feelers separately mounted at the two muzzle corners.
   return branch(p,s,j/87,j);
  }
  if(n==='DragonWarGodHelmDome')return part(p,'skyDragonWarHelm','darkGunmetal',[1.15,1,1.07],p.truckPos,p.mechaPos);
  if(/^DragonWarGodCrownHelm_(178|179|184|185)$/.test(n)){
    const lens=i<184;
    return part(p,lens?'sculptedRoundInsert':'skyDragonNape',lens?'opticCyan':'brushedTitanium',
       lens?[2.61,1.58,.70]:[.57,.52,.52],p.truckPos,
       lens?[s*.107,5.778,.366]:[s*.146,5.434,.26],p.truckRot,lens?[0,s*.22,s*.15]:[.19,s*.09,0]);
  }
  if(n.startsWith('DragonWarGodCrownHelm_')&&[123,131,143,151].includes(j)){
   const v=[123,131,143,151].indexOf(j);
   return part(p,v===0?'skyDragonHornBranch':'skyDragonWhiskerLink',v===2?'copperActuator':'hydraulicBrass',
       v===0?[1,1,.84]:[.86,.85,.82],[s*.38,2.77+v*.08,2.08-v*.058],
       [s*(.22+.067*v),5.87+v*.041,.10-v*.032],[.24,s*.23,s*.34],[.30,s*.29,s*.67]);
  }
  if(n.startsWith('DragonClawGoldenArmor_')&&[15,26,38,49,61,78,94,108,129].includes(j)){
   const v=[15,26,38,49,61,78,94,108,129].indexOf(j);
   if(v>=6){
    const plate=v===6,axle=v===8,geo=plate?'skyDragonCloudPauldrons':axle?'skyDragonShoulderAxle':'skyDragonShoulderYoke';
    const x=s*(1.01+(v%3)*.15),y=4.78-(v%3)*.11;
    const [tx,ty,tz]=p.truckPos;
    // Overlay a load-carrying cap and side-mounted axle on a single shell,
    // not three identical smooth blocks filling the same outline.
    return part(p,geo,plate?'brushedTitanium':axle?'hydraulicBrass':'copperActuator',
      plate?[1.13,1.02,.94]:axle?[1.14,1.14,1.06]:[1.02,.94,.92],
      [tx+s*(axle?.246:.047),ty+(axle?.11:.0),tz+(axle?.015:.051)],
      [x+s*(axle?.099:.029),y+(axle?.10:.02),.06],
      axle?[.051,s*1.36,0]:p.truckRot,axle?[.07,s*1.42,0]:[.051,s*.315,s*.17]);
   }
   return part(p,'skyDragonCuisses',v===2?'copperActuator':'brushedTitanium',[1.12,1.1,.92],p.truckPos,
      [s*(.28+.053*(v%3)),4.36-.143*v,.49],p.truckRot,[.051,s*.315,s*.17]);
  }
  if(n.startsWith('DragonClawGoldenArmor_')||n.startsWith('DragonCelestialFloatGreave_')){
   const leg=j>=145?'hind':'fore',l=j%145,digit=l%2===0?-1:1;
   if(l>=100){
    const u=Math.min(1,(Math.floor((l-100)/2))/21),tip=l===142||l===143;
    // Two splayed, knuckled toes on each claw. Use the original part pool and
    // retain the original greave/cuff destinations; each tip has its own root.
    const anchor=s*(leg==='hind'?.727:.737),axis=anchor+digit*(.034+.080*u);
    const depth=(leg==='hind'?-1.52:.96)+.135+.245*u-(tip?0:.031*Math.sin(u*Math.PI));
    const row=(leg==='hind'?1.32:1.86)+.055*Math.sin(u*Math.PI)-.099*u;
    const key=tip?'skyDragonCurvedTalon':'skyDragonTalonJoint';
    const a:V=l===144?[anchor,row+.09,depth-.12]:[axis,row,depth],ar:V=[.12+.34*u,digit*(.13+.26*u),-s*.09];
    const b=p.mechaPos,br=p.mechaRot;
    return part(p,key,tip?'brushedTitanium':l%8===0?'hydraulicBrass':'darkGunmetal',
      tip?[.88,.92,.93]:[.91,.96,1],a,b,ar,br);
   }
  }
  return p;
 });
}
