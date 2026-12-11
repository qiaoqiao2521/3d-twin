import {Euler,Quaternion} from 'three';
import type { FullForgePartBlueprint as Part } from './forgeAssembly514';
import {SCULPTED_FACE_UNIT,type ForgeMaterialKey} from './forgeGeometriesAndMaterials';
export type TigerForm='vehicle'|'robot';
export type TigerPoint=[number,number,number];
export type TigerSide=-1|1;
export const tigerClamp=(v:number,lo=0,hi=1)=>Math.min(hi,Math.max(lo,v));
export const tigerEase=(v:number)=>{let x=tigerClamp(v);return x*x*(3-2*x);};
const rootEuler=new Euler(),qa=new Quaternion(),qb=new Quaternion(),tau=Math.PI*2;
const blend=(a:TigerPoint,b:TigerPoint,u:number):TigerPoint=>[a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*u];
const norm=(d:TigerPoint)=>d.map(x=>x/SCULPTED_FACE_UNIT) as TigerPoint;
const sgn=(i:number)=>i%2?1:-1;
const index=(p:Part)=>Number(p.name.slice(p.name.lastIndexOf('_')+1));
const MAIN='tigerStripeCoat', DARK='carbonStealth', EDGE='darkGunmetal', WHITE='ivoryWhiteClearcoat', GOLD='hydraulicBrass';
const shell='sculptedHeadShell', plate='tigerWrapPlate', claw='tigerDrawnHook';
export function tigerLimbAnchors(form:TigerForm,j:number):TigerPoint[]{
 const s=sgn(j);
 if(form==='vehicle')return j<2?[[s*.54,1.47,.94],[s*.76,1.00,.83],[s*.71,.48,1.13],[s*.69,.198,1.24]]:
 [[s*.60,1.26,-1.08],[s*.72,.86,-.87],[s*.68,.49,-1.22],[s*.65,.198,-.96]];
 if(j<2)return s<0?[[-.79,3.63,-.02],[-1.23,3.24,.24],[-1.02,2.85,.82],[-.94,2.79,1.06]]:
 [[.83,3.62,-.02],[1.27,3.24,.04],[1.20,2.86,.34],[1.09,2.78,.50]];
 return [[s*.58,2.19,0],[s*1.14,1.41,.28],[s*1.325,.62,-.04],[s*1.445,.197,.24]];
}
export function tigerTailLine(form:TigerForm,u:number):TigerPoint{
 if(form==='vehicle')return [.42*u*u*Math.sin(u*Math.PI*1.3),1.32-.49*Math.sin(u*2.6)+.32*u*u,-1.36-1.93*u];
 return [.83*u+.31*Math.sin(u*2.7),2.49-.67*u+.20*Math.sin(Math.PI*u),-.34-.89*u];
}
function tailRot(f:TigerForm,u:number):TigerPoint{
 const a=tigerTailLine(f,u),b=tigerTailLine(f,tigerClamp(u+.002)),q=tigerTailLine(f,tigerClamp(u-.002));
 const x=b[0]-q[0],y=b[1]-q[1],z=b[2]-q[2];
 return [Math.atan2(-y,Math.hypot(x,z)),Math.atan2(-x,-z),0];
}
export function tigerClawRange(i:number){const k=i>>1;return k>=184&&k<232&&(k-184)%12>=9;}
export function tigerHookTip(i:number){const k=i>>1;return k>=184&&k<232&&(k-184)%12===11;}
export function mountTigerPart(p:Part):Part{
 const n=p.name,i=index(p),j=i>>1,s=sgn(i);
 let geo:Part['geoKind']=shell,mat:ForgeMaterialKey=MAIN,d:TigerPoint=[.22,.22,.25],A:TigerPoint=[0,0,0],B:TigerPoint=[0,0,0],r:TigerPoint=[0,0,0],q:TigerPoint=[0,0,0];
 if(n.startsWith('TigerHeadFurnace_')){
   if(j<=24){
     const rows: Array<{a:TigerPoint,b:TigerPoint,d:TigerPoint,m:ForgeMaterialKey,g?:Part['geoKind']}>=[
       {a:[s*.073,1.56,1.48],b:[s*.20,3.24,.26],d:[.91,.73,.85],m:MAIN},
       {a:[s*.205,1.73,1.64],b:[s*.44,3.57,.26],d:[.45,.25,.53],m:MAIN},
       {a:[s*.167,1.416,1.989],b:[s*.39,3.08,.43],d:[.413,.273,.404],m:WHITE},
       {a:[s*.060,1.493,2.146],b:[s*.21,3.42,.590],d:[.187,.109,.125],m:DARK},
       {a:[s*.111,1.279,1.92],b:[s*.245,2.95,.49],d:[.43,.224,.50],m:WHITE},
       {a:[s*.397,1.881,1.48],b:[s*.666,3.668,.13],d:[.270,.276,.181],m:DARK},
       {a:[s*.407,1.910,1.395],b:[s*.698,3.68,.087],d:[.123,.103,.059],m:WHITE},
       {a:[s*.253,1.665,1.887],b:[s*.509,3.48,.41],d:[.251,.113,.106],m:DARK},
       {a:[s*.257,1.677,1.963],b:[s*.494,3.444,.484],d:[.128,.073,.071],m:'energonOrange'},
       {a:[s*.361,1.46,1.654],b:[s*.557,3.11,.37],d:[.314,.408,.477],m:WHITE},
       {a:[s*.281,1.761,1.704],b:[s*.365,3.62,.473],d:[.238,.061,.175],m:DARK,g:plate},
       {a:[s*.185,1.824,1.584],b:[s*.184,3.54,.517],d:[.055,.083,.215],m:DARK,g:plate},
       {a:[s*.227,1.359,2.001],b:[s*.431,3.18,.57],d:[.071,.141,.087],m:WHITE,g:claw},
       {a:[s*.158,1.345,2.141],b:[s*.34,3.236,.54],d:[.276,.038,.054],m:DARK,g:plate},
       {a:[s*.311,1.514,1.918],b:[s*.49,3.17,.51],d:[.117,.037,.121],m:DARK,g:plate},
       {a:[s*.38,1.558,1.847],b:[s*.540,3.223,.502],d:[.098,.069,.115],m:EDGE,g:plate},
       {a:[s*.162,1.530,1.967],b:[s*.271,3.30,.58],d:[.071,.056,.075],m:EDGE},
       {a:[s*.018,1.400,2.145],b:[s*.12,3.07,.571],d:[.033,.109,.046],m:DARK,g:plate},
       {a:[s*.305,1.197,1.641],b:[s*.520,3.00,.39],d:[.201,.154,.256],m:WHITE},
       {a:[s*.263,1.674,1.785],b:[s*.448,3.48,.45],d:[.165,.051,.147],m:EDGE,g:plate},
       {a:[s*.170,1.534,1.778],b:[s*.288,3.432,.498],d:[.057,.138,.084],m:MAIN},
       {a:[s*.301,1.786,1.584],b:[s*.620,3.438,.32],d:[.14,.061,.214],m:DARK,g:plate},
       {a:[s*.245,1.351,2.009],b:[s*.43,3.154,.51],d:[.094,.101,.161],m:EDGE},
       {a:[s*.078,1.512,2.159],b:[s*.174,3.387,.591],d:[.060,.028,.035],m:'brushedTitanium'},
       {a:[s*.338,1.597,1.807],b:[s*.548,3.192,.493],d:[.109,.059,.190],m:WHITE,g:plate},
     ];
     const h=rows[j];A=h.a;B=h.b;d=h.d;mat=h.m;geo=h.g??shell;
     if(j===7||j===8||j===10){r=[-.08,s*.29,-s*.26];q=[-.16,s*.2,-s*.30];}
     if(j===12){r=[.72,s*.12,-s*.17];q=[-.46,s*.31,s*.48];}
   }else{
     const u=(j-25)/154,a=j%11/11*Math.PI,c=Math.cos(a),t=Math.sin(a),ww=.34+.09*Math.sin(Math.PI*u);
     A=[s*(.08+ww*t),1.42+c*.31,1.41-u*.65];
     B=[s*(.09+u*.63),3.50-u*.64+c*.135,.31+t*.24];
     geo=plate;d=[.24,.173,.23];mat=j%12<2?DARK:j%13===6?GOLD:c<-.87?WHITE:MAIN;r=[.19,0,-s*.20];q=[.16,s*.27,-s*.40];
   }
 }else if(n.startsWith('TigerLatissimusTorso_')){
   if(j<6){
     const rows:TigerPoint[]=[[1.39,1.01,1.36],[1.19,.87,1.65],[1.22,.82,1.02],[1.11,.70,1.80],[.98,.50,.90],[.73,.56,.78]];
     A=[[s*.02,1.44,.64],[s*.015,1.29,-.11],[s*.03,1.20,-.91],[s*.02,1.14,.36],[s*.018,1.20,-.65],[s*.03,1.46,1.05]][j] as TigerPoint;
     B=[[s*.04,3.22,.07],[s*.03,2.83,.02],[s*.028,2.42,-.09],[s*.021,3.00,-.14],[s*.02,2.20,.03],[s*.034,3.62,.09]][j] as TigerPoint;
     d=rows[j];mat=j===3?DARK:j===2||j===4?EDGE:MAIN;
   }else{
     const cell=(j-6)%17,a=.04+cell/16*Math.PI,c=Math.cos(a),h=Math.sin(a);const zClass=Math.floor((j-6)/17);
     const f=zClass/11,z=1.15-2.34*f+(h-.41)*((zClass%2?1:-1)*.24)+(cell%3/3)*.031;
     const radius=.62-.14*Math.sin(Math.PI*f);
     A=[s*h*radius,1.32+.48*c,z];
     B=[s*(h*(.67-.14*f)),3.64-1.51*f+.12*c,.01+.44*c+ (cell/16)*.06];
     const stripe=zClass%3===1&&cell>1&&cell<13&&!(cell===4&&zClass===7);
     mat=stripe?DARK:cell>13?EDGE:zClass%4===0&&cell>8?'brushedTitanium':MAIN;
     geo=plate;d=[.15+Math.abs(c)*.08,.206+(stripe?.03:0),stripe?.107:.24];r=[.20*c,s*.19,-s*.67*(h-.49)];q=[.03,s*.29,-s*.48];
   }
 }else if(n.startsWith('TigerClawGauntlet_')||n.startsWith('TigerHorseStanceLeg_')){
   const front=n.startsWith('TigerClawGauntlet_'),k=(i%2)+(front?0:2),limit=front?174:265,u=tigerClamp(j/limit),t=u*3;
   const x=tigerLimbAnchors('vehicle',k),y=tigerLimbAnchors('robot',k),l=Math.min(2,Math.floor(t)),f=t-l;
   A=blend(x[l],x[l+1],f);B=blend(y[l],y[l+1],f);
   if(j>=limit){
     const end=j-limit;
     if(front&&j>=184&&j<232){
       const k=j-184,finger=Math.floor(k/12),phase=k%12,t0=phase/11,fan=finger-1.5;
       A=[A[0]+fan*.111+fan*.019*t0,.198+.079*t0,A[2]+.073+.277*t0];
       B=[B[0]+fan*.116+fan*.043*t0,B[1]+.076*t0,B[2]+.06+.371*t0];
       const isHook=phase===11;
       geo=isHook?claw:phase>=8?shell:plate;mat=isHook?'brushedTitanium':phase===8?GOLD:phase<=2?EDGE:DARK;
       d=isHook?[.068,.116,.187]:[.118,.122,.113];r=[-.19,s*.026+fan*.16,0];q=[-.26,fan*.22,s*.06];
     }else if(front&&j>=232){
       const t=(j-232)/7;A=[A[0]-s*.215,.402+.13*t,A[2]-.07+.17*t];
       B=[B[0]-s*.255,B[1]+.105-.055*t,B[2]+.05+.30*t];
       d=j===239?[.071,.111,.164]:[.119,.124,.123];geo=j===239?claw:shell;mat=j===239?'brushedTitanium':EDGE;r=[-.17,s*.44,s*.32];q=[-.16,s*.47,s*.37];
     }else{
       const f= (end%5)-2,t=(end%6)/5;
       A=[A[0]+f*.073,.191+.011*(end%3),A[2]-.105+t*.263];
       B=[B[0]+f*(front?.069:.094),(front?B[1]:.193)+.011*(end%3),B[2]-.11+t*.27];
       d=end===0?[front?.52:.54,.337,front?.50:.56]:[.142,.236,.28];
       geo=end===0?shell:plate;mat=end%11===5?'brushedTitanium':end%3===0?DARK:EDGE;
     }
   }else{
     const a=j%10/10*tau,c=Math.cos(a),sn=Math.sin(a);
     const ra=(front?.226:.222)*(1-.37*u);
     A=[A[0]+ra*c,A[1]+.045*sn,A[2]+ra*sn];
     B=[B[0]+(ra+.025)*c,
       B[1]+(!front&&j>188?.19*Math.sin(Math.PI*tigerClamp((j-188)/86))**.65:0),B[2]+(ra+.020)*sn];
     d=j%10===0?[.393,.46,.44]:[.235,.229,.255];geo=j%10===0?shell:plate;
     const stripes=(Math.floor(j/11)%4===1&&sn>=-.49)||(j%19>10&&u>.76);
     mat=stripes?DARK:u>.76?EDGE:j%17===2?GOLD:MAIN;
     r=[c*.12,0,sn*.15];q=[.07,s*.15,s*.34];
     if(front&&((j>=48&&j<=60)||(j>=102&&j<=113))){
       // Two maintained joint collars are one set of real bands, not accent decals.
       geo=plate;d=[.228,.235,.286];
       mat=j%5===0?GOLD:j%5===1?DARK:'brushedTitanium';
     }else if(front&&((j>=63&&j<=76)||(j>=126&&j<=139))&&j%3===0){
       geo=shell;d=[.131,.134,.343];mat=j%2===0?'brushedTitanium':DARK;
       // Paired actual runners sit within the existing cuff envelope.
       r=[-.12,s*.07,-s*.14];q=[-.04,s*.12,-s*.20];
     }
   }
 }else if(n.startsWith('TigerTailWhip_')){
   const u=j/179,w=(.292*(1-u)+.106*u),ang=j%8/8*tau;
   A=tigerTailLine('vehicle',u);B=tigerTailLine('robot',u);r=tailRot('vehicle',u);q=tailRot('robot',u);
   A[0]+=s*.020*Math.cos(ang);B[0]+=s*.019*Math.cos(ang);
   d=[w,w,.22*(1-u)+.130*u];mat=(Math.floor(j/12)%3!==1&&u<.9)?MAIN:DARK;
 }else if(n.startsWith('TigerMartialGodHelm_')){
   if(j<=13){
     const rows=[[[.075,.081,.038],[.75,.50,.63]],[[.208,-.04,.10],[.29,.31,.31]],[[.205,.028,.352],[.327,.151,.12]],[[.203,.031,.421],[.158,.065,.083]],[[.241,.244,.013],[.203,.30,.198]],[[.342,.137,.038],[.224,.16,.244]],[[.107,-.163,.247],[.251,.13,.138]],[[.044,.244,.154],[.067,.136,.095]],[[.198,-.177,.145],[.162,.18,.17]],[[.082,-.23,.051],[.51,.26,.39]],[[.263,.146,.210],[.121,.063,.151]],[[.336,-.013,.114],[.123,.14,.164]],[[.119,-.046,.298],[.091,.15,.071]],[[.061,-.103,.330],[.078,.090,.041]]] as [TigerPoint,TigerPoint][];
     const [off,dim]=rows[j];d=dim;
     const {0:xx,1:yy,2:zz}=off; A=[s*(.18+xx*.67),1.37+yy,1.00+zz*.45];
     B=[s*xx,4.02+yy,.25+zz];mat=([MAIN,EDGE,DARK,'opticCyan',MAIN,EDGE,EDGE,GOLD,MAIN,EDGE,DARK,GOLD,EDGE,WHITE] as ForgeMaterialKey[])[j];
     geo=[3,0,9].includes(j)?shell:plate;
     q=[-.06,s*.18,j===4?s*.32:j===2?-s*.22:0];
     // Eye hardware seats behind the neck in Beast; only the animal eye pair is outward there.
     if(j===3){A[2]-=.13;A[1]-=.12;}
   }else{
     const u=(j-14)/45,a=j%8/8*Math.PI;
     A=[s*(.25+.115*Math.sin(a)),1.48+.16*Math.cos(a),.66+.51*u];
     B=[s*(.07+.31*Math.sin(a)),3.78+.53*u,.13*Math.cos(a)+.17];
     geo=plate;d=[.23,.19,.17];mat=j%9===0?GOLD:j%2===0?DARK:MAIN;q=[.12,s*.11,-s*.24];
   }
 }else if(n.startsWith('TigerMartialMantle_')){
   const k=j-60,u=k/79,a=k%10/10*Math.PI,t=Math.sin(a),c=Math.cos(a);
   if(k<5){
     A=[s*.556,1.46,.62+(k%4)*.092];
     B=[s*(.69+k*.105),3.61+.052*k,.02-k*.054];
     d=[.46,.32,.64];geo=plate;mat=k===2?DARK:MAIN;r=[.1,s*.40,-s*.49];q=[-.10,s*.24,s*.39];
   }else{
     A=[s*(.49+.15*t),1.36+.27*c,.92-u*1.99];
     B=[s*(.62+.49*(1-u)+.15*t),3.67-u*1.63,(i%2===0?.08:-.24)+.19*c];
     d=[.229,.235,.312];geo=plate;mat=k%8<3?DARK:k%9===1?GOLD:MAIN;r=[.17,s*.31,-s*.49];q=[.21,s*.21,s*.44];
   }
 }else return p;
 return {...p,geoKind:geo,matKey:mat,baseScale:norm(d),truckPos:A,mechaPos:B,truckRot:r,mechaRot:q,spinRole:undefined};
}
export function foldTiger(p:Part,u:number,target:TigerPoint,angle:TigerPoint){
 const t=tigerEase(u),curve=Math.sin(Math.PI*t),n=p.name,i=index(p);
 for(let k=0;k<3;k++)target[k]=p.truckPos[k]+(p.mechaPos[k]-p.truckPos[k])*t;
 qa.setFromEuler(rootEuler.set(...p.truckRot)).slerp(qb.setFromEuler(rootEuler.set(...p.mechaRot)),t);
 rootEuler.setFromQuaternion(qa);angle[0]=rootEuler.x;angle[1]=rootEuler.y;angle[2]=rootEuler.z;
 if(n.startsWith('TigerTailWhip_')){
   target[2]+=.16*curve*(1-i/448);target[1]+=.20*curve*(1-i/560);
 }else if(n.startsWith('TigerMartialGodHelm_')){
   target[1]-=.11*curve;target[2]+=.11*curve;
 }
 return t;
}
