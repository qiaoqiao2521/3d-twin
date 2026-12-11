import {Euler,Quaternion} from 'three';
import type {FullForgePartBlueprint as Part} from './forgeAssembly514';
import {SCULPTED_FACE_UNIT,type ForgeMaterialKey} from './forgeGeometriesAndMaterials';
export type RooV=[number,number,number];
export type RooSide=-1|1;
export type RooForm='vehicle'|'robot';
type Geo=Part['geoKind'];
export const rooClamp=(x:number,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const rooEase=(x:number)=>{const t=rooClamp(x);return t*t*(3-2*t);};
const shell='sculptedHeadShell',armor='sculptedFacePlate',cyl='sculptedRoundInsert',leaf='rooLeafFin',sole='rooSoleRail';
const oxide='crimsonClearcoat',glass='darkGunmetal',rubber='carbonStealth',ivory='ivoryWhiteClearcoat',alloy='brushedTitanium',bronze='hydraulicBrass';
const norm=(p:RooV)=>p.map(v=>v/SCULPTED_FACE_UNIT) as RooV;
export const rooMix=(a:RooV,b:RooV,t:number):RooV=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
const extend=(a:RooV,b:RooV,f:number)=>[a[0]+b[0]*f,a[1]+b[1]*f,a[2]+b[2]*f] as RooV;
const sub=(a:RooV,b:RooV):RooV=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const tau=Math.PI*2, e=new Euler(),q=new Quaternion(),r=new Quaternion();
export function rooPartKey(n:string){
 const i=Number(n.slice(n.lastIndexOf('_')+1)),leg=n.startsWith('RooSpringLeg_'),side=(leg?n.includes('_L_'):i%2===0)?-1:1;
 return {i,k:n.startsWith('RooTripodTail_')||leg?i:i>>1,leg,side:side as RooSide,
  arm:n.startsWith('RooBoxerArm_')||n.startsWith('RooBoxerGlove_'),tail:n.startsWith('RooTripodTail_')};
}
export function rooFeet(form:RooForm,side:RooSide):[RooV,RooV,RooV,RooV]{
 return form==='vehicle'?[[side*.43,1.64,-.21],[side*.62,1.11,.50],[side*.61,.27,-.27],[side*.61,.146,.18]]:
  [[side*.42,2.40,-.01],[side*(side<0?.64:.72),1.46,side<0?.25:.05],[side*.69,.39,side<0?.09:-.23],[side*.72,.157,side<0?.34:.01]];
}
export function rooHands(form:RooForm,side:RooSide):[RooV,RooV,RooV,RooV]{
 return form==='vehicle'?[[side*.31,2.49,.50],[side*.46,2.06,.64],[side*.43,1.95,.94],[side*.43,1.90,1.18]]:
  [[side*.77,3.99,.08],[side*(side<0?1.11:1.22),3.38,side<0?.28:.01],[side*(side<0?.97:1.18),3.22,side<0?.91:.57],[side*(side<0?.89:1.12),3.24,side<0?1.14:.75]];
}
export function rooTail(form:RooForm,t:number):RooV{
 if(form==='vehicle')return [.26*t*t,1.50-1.02*Math.sin(t*1.26)+.13*t*t,-.42-2.29*t];
 return [t*.49,2.47-.92*t+.23*Math.sin(t*Math.PI),-.35-1.47*t];
}
const chain=(p:readonly RooV[],t:number)=>{
 const u=rooClamp(t)*3,j=Math.min(2,Math.floor(u));return rooMix(p[j],p[j+1],u-j);
};
const pitch=(v:RooV):RooV=>[Math.atan2(-v[1],Math.hypot(v[0],v[2])),Math.atan2(v[0],v[2]),0];
const sphereLayer=(center:RooV,relation:RooV,i:number,k:number):RooV=>{
 const az=k/12*Math.PI,ring=i%6/6*tau;
 return [center[0]+relation[0]*Math.sin(az)*Math.cos(ring),center[1]+relation[1]*Math.cos(az),center[2]+relation[2]*Math.sin(az)*Math.sin(ring)];
};
export function rooContactPart(n:string,mode:'feet'|'hands',side:RooSide|0){
 const a=rooPartKey(n);
 return (!side||a.side===side)&&(mode==='feet'?a.leg&&(a.k===239||a.k>=254&&a.k<=275):a.arm&&(a.k===185||a.k>=224&&a.k<=235));
}
export function rooPad(n:string,f:RooForm){
 const a=rooPartKey(n);
 if(a.leg&&a.k>=238&&a.k<279)return a.side<0?0:1;
 if(f==='vehicle'&&a.arm&&a.k>=221&&a.k<239)return a.side<0?2:3;
 if(a.tail&&a.k>=322)return 4;
 return -1;
}
export function mountRoo(p:Part):Part{
 const n=p.name,{i,k,side:s,leg,arm,tail}=rooPartKey(n);
 let a:RooV,b:RooV,d:RooV=[.22,.22,.21],ar:RooV=[0,0,0],br:RooV=[0,0,0],geo:Geo=armor,m:ForgeMaterialKey=oxide;
 if(n.startsWith('RooKineticChest_')||n.startsWith('RooPouchAbdomen_')){
   const chest=n.startsWith('RooKinetic'),rows=chest?180:210;
   if(k<7){
     const aq=chest?[[.015,2.47,.45],[.028,2.29,.33],[.03,2.08,.42],[.043,2.70,.64],[.044,2.83,.73],[.05,2.45,.79],[.06,2.37,.76]]:
       [[.025,1.62,-.22],[.03,1.85,-.11],[.028,1.97,.04],[.035,1.52,-.34],[.04,1.97,.33],[.025,1.71,.31],[.034,1.66,.28]];
     const bq=chest?[[.02,3.94,.13],[.07,3.82,.04],[.032,3.66,.10],[.08,4.15,.16],[.055,4.27,.20],[.16,3.93,.322],[.22,3.60,.302]]:
       [[.019,2.56,-.03],[.02,2.83,-.03],[.023,3.18,.05],[.03,2.52,-.19],[.055,3.09,.398],[.286,2.73,.284],[.253,2.62,.276]];
     const size=chest?[[.76,.79,.69],[.96,.64,.69],[.78,.73,.74],[.65,.54,.63],[.53,.49,.52],[.43,.42,.31],[.38,.30,.22]]:
       [[1.07,.77,1.10],[.97,.70,.96],[.83,.79,.82],[.88,.53,.80],[.65,.69,.44],[.56,.49,.38],[.41,.37,.40]];
     a=[s*aq[k][0],aq[k][1],aq[k][2]];b=[s*bq[k][0],bq[k][1],bq[k][2]];d=size[k] as RooV;geo=k<5?shell:armor;
     m=k>=5?ivory:k===2?glass:oxide;
   }else{
     const t=(k-7)/(rows-8),n0=Math.floor((k-7)/9),l=(k-7)%9,u=(l+.45)/9*Math.PI,c=Math.cos(u),sn=Math.sin(u);
     const za=chest?.15+.67*t:.16*t-.22,ya=chest?2.09+.67*t:1.42+.66*t;
     const ra=chest?.38-.09*t:.52-.10*t;
     a=[s*ra*sn,ya+.156*Math.sin(u*2),za+.34*c];b=[s*(chest?.68-.115*t:.45-.12*t)*sn,chest?3.52+t*.74:2.39+t*1.02,(chest?.08:.02)+.40*c];
     d=[chest?.20:.21,chest?.235:.204,.247];m=c>.40?(l<2?ivory:l===2?alloy:oxide):k%13===2?bronze:k%5===0?glass:oxide;
     if(l<2)b[2]=-.063+.18*c; // same pale belly hardware docks beneath the upright breastplate
     ar=[-.10,s*.16,-s*.47*(sn-.2)];br=[.06,s*.19,s*.47*(sn-.3)];
   }
 }else if(arm||leg){
   const q=arm?rooHands:rooFeet,pin=arm?184:239,u=rooClamp(k/pin), angle=k%9/9*tau;
   a=chain(q('vehicle',s),u);b=chain(q('robot',s),u);
   if(k<pin){
     const bone=arm?.070+.026*u:.21-.104*u;
     const x=Math.cos(angle),y=Math.sin(angle);
     a[0]+=bone*x;a[1]+=bone*y*(arm?.80:.94);a[2]+=bone*y*.46;
     b[0]+=(bone+(arm?.09:.015))*x;b[1]+=(bone+(arm?.034:0))*y*.68;b[2]+=bone*y*.65;
     const c=k%12===0||arm&&k>72&&k<92&&k%4===0||leg&&k>94&&k<125&&k%4===0;
     geo=c?cyl:armor;d=arm?(c?[.23,.18,.27]:[.197,.199,.24]):c?[.33,.34,.35]:[.287,.271,.316];
     m=c?(k%3===0?bronze:alloy):arm&&u>.58?(k%11<3?alloy:oxide):k%21<3?glass:oxide;
     // The load chain stays the same mesh through the fold: visible dark sleeves,
     // nested steel strips and contrasting end rings distinguish the extending rail.
     if(leg&&k>96&&k<229){
       const collar=(k>=110&&k<=121)||(k>=194&&k<=205);
       m=collar?(c?bronze:glass):Math.cos(angle)*s>.29?alloy:k%13===0?glass:rubber;
     }
     ar=[.10*x,s*.18,-s*.33];br=[.10*x,s*.19,s*.23];
     if(leg&&k>=199){const g=.238*Math.sin((k-199)/40*Math.PI*.76);a[1]+=.86*g;b[1]+=g;}
   }else{
     const j=k-pin;
     if(leg){
       const row=j%7,seg=Math.floor(j/7), spread=(row-3)*.043;
       if(j===0){
         a[2]+=.019;b[2]+=.003;d=[.32,.244,.88];geo=sole;m=rubber;
       }else{
         a[0]+=spread;a[1]=.143+.041*(j%3);a[2]+=(.10*seg-.39);
         b[0]+=spread*1.28;b[1]=.151+.041*(j%3);b[2]+=.086*seg-.31;
         d=[.12,.162,.251];geo=j%3===0?sole:armor;m=j%4===0?bronze:j%4===1?alloy:j%5===0?oxide:glass;
       }
     }else{
       const f=Math.floor(j/8),p=(j%8)/7,c=(f-3)*.057;
       // The Beast has narrow grasping hands; this same palmar cage opens into
       // a heavier split mechanic's cuff in the upright silhouette.
       if(j===0||j===1){a[2]+=.012+j*.074;b[2]+=.012+j*.096;d=[.28,.29,.35];geo=shell;}
       else{
         a[0]+=c*.74;a[1]+=-.064+.11*p;a[2]+=-.14+.315*p;
         b[0]+=c*1.62;b[1]+=-.08+.172*p;b[2]+=-.15+.32*p;
         d=[.13,.148,.179];geo=p>.55?sole:armor;
       }
       m=j<8?oxide:j%9<3?alloy:j%9===6?bronze:rubber;
     }
   }
 }else if(tail){
   const t=k/359,A=rooTail('vehicle',t),B=rooTail('robot',t),v=k%8/8*tau,width=.331*(1-t)+.095*t;
   a=[A[0]+.40*width*Math.cos(v),A[1]+.30*width*Math.sin(v),A[2]];
   b=[B[0]+.37*width*Math.cos(v),B[1]+.26*width*Math.sin(v),B[2]];
   ar=pitch(sub(rooTail('vehicle',rooClamp(t+.006)),rooTail('vehicle',rooClamp(t-.006))));
   br=pitch(sub(rooTail('robot',rooClamp(t+.006)),rooTail('robot',rooClamp(t-.006))));
   geo=t>.91?sole:k%12<2?cyl:shell;d=[width*1.61,width*1.38,.27*(1-t)+.141*t];
   m=t>.91?rubber:k%22<3?alloy:k%24===5?bronze:oxide;
 }else if(n.startsWith('RooEarFin_')){
   const j=k-80,u=j/59,band=j%5;
   // Tall tapered red-kangaroo leaves become shorter cowl panels that can
   // be independently identified on the reverse fold, not duplicate rabbit ears.
   a=[s*(.224+u*.220+.012*Math.sin(j)),2.99+u*.661,.82-u*.281];
   b=[s*(.36+.30*u),4.55-.62*u,.045-.22*u+.10*Math.cos(j)];
   d=[.335*(1-u)+.130,.350*(1-u)+.194,.095+.018*(band%2)];geo=leaf;
   m=j%7===0?glass:band===1&&u<.82?alloy:oxide;
   ar=[-.35,s*.37,-s*.27];br=[-.21,s*.36,-s*.67];
 }else if(n.startsWith('RooStrikerHelm_')){
   if(k<16){
     const aa=[
     [.055,2.917,.893,.57,.66,.57],[.115,2.774,1.179,.432,.476,.618],
     [.140,2.605,1.327,.402,.278,.405],[.11,2.723,1.474,.344,.315,.38],
     [.075,2.760,1.648,.204,.155,.139],[.281,2.903,1.209,.258,.181,.219],
     [.300,2.919,1.294,.175,.133,.120],[.167,2.596,1.129,.268,.310,.390],
     [.16,2.69,1.399,.094,.162,.313],[.184,2.80,1.284,.106,.081,.235],
     [.050,2.913,1.346,.233,.156,.187],[.237,3.009,1.064,.207,.138,.247],
     [.192,3.137,.909,.185,.214,.203],[.172,2.776,.891,.407,.47,.453],
     [.263,2.915,1.234,.103,.066,.112],[.123,2.671,1.58,.181,.141,.152]];
     const bb=[
     [.038,4.584,.152],[.070,4.362,.281],[.157,4.188,.322],[.128,4.273,.289],
     [.134,4.206,.321],[.176,4.545,.432],[.178,4.550,.531],[.175,4.226,.39],
     [.108,4.32,.428],[.266,4.448,.445],[.039,4.610,.478],[.228,4.628,.38],
     [.174,4.742,.152],[.110,4.322,.205],[.147,4.548,.479],[.092,4.317,.45]];
     const v=aa[k];a=[s*v[0],v[1],v[2]];b=[s*bb[k][0],bb[k][1],bb[k][2]];
     if(k===1||k===3){b[1]-=.10;b[2]-=.075;}
     if(k===8||k===9){b[0]=s*(k===8?.285:.328);b[1]=k===8?4.18:4.22;b[2]=.247;br=[-.18,s*.22,s*.34];}
     if(k===13){b=[s*.09,4.246,.408];}

     d=v.slice(3) as RooV;if(k===13)d[1]=.350;geo=k<=7?shell:armor;
     m=k===6?'opticCyan':k===4||k===5||k===14?rubber:k===13?glass:k===2||k===8||k===9?ivory:k===12?bronze:oxide;
     ar=[-.07,s*.20,s*.14];if(k!==8&&k!==9)br=[-.08,s*.12,-s*.14];
   }else{
     const u=(k-16)/63,v=k%12/12*Math.PI;
     a=[s*(.06+.254*Math.sin(v)),2.585+.49*u+.084*Math.sin(v),.91+.16*Math.cos(v)];
     b=[s*(.04+.28*Math.sin(v)),4.29+.43*u,.15+.235*Math.cos(v)];
     d=[.239,.224,.236];m=k%17<3?bronze:k%15<2?alloy:glass;ar=[.27,s*.17,-s*.17];br=[.19,s*.24,s*.14];
   }
 }else return p;
 return {...p,geoKind:geo,matKey:m,truckPos:a,mechaPos:b,truckRot:ar,mechaRot:br,baseScale:norm(d),spinRole:undefined};
}
const rooCouple=(p:number,a:number,b:number)=>rooEase((p-a)/(b-a));
const rooStroke=(p:number,l:number,m:number,n:number,o:number)=>rooCouple(p,l,m)*(1-rooCouple(p,n,o));
/** Phase locators also describe the mechanical route; progress owns reversible phase state. */
export function rooFoldCues(p:number){
 return {
  unlock:rooStroke(p,.025,.155,.33,.60),
  covers:rooStroke(p,.085,.247,.397,.665),
  carriage:rooStroke(p,.19,.42,.58,.80),
  ankle:rooStroke(p,.14,.37,.52,.74),
  shoulder:rooStroke(p,.235,.455,.64,.83),
  cowl:rooStroke(p,.302,.51,.65,.88),
  rearBrace:rooStroke(p,.47,.67,.825,.973),
  seat:rooStroke(p,.66,.80,.865,.988),
  legIndex:rooCouple(p,.082,.70), footIndex:rooCouple(p,.20,.658),
  armIndex:rooCouple(p,.315,.82), skullIndex:rooCouple(p,.427,.835), tailIndex:rooCouple(p,.475,.890),
 };
}
const hingeQ=new Quaternion(),hingeE=new Euler();
/** Rigid shared hinge. At a terminal bank weight=1, component-relative transforms are invariant. */
function rooHinge(v:RooV,anchor:RooV,x:number,y:number,z:number){
 const dx=v[0]-anchor[0],dy=v[1]-anchor[1],dz=v[2]-anchor[2];
 // Same XYZ order as Three.Euler('XYZ'): world-local Z, Y then X.
 const sz=Math.sin(z),cz=Math.cos(z),sy=Math.sin(y),cy=Math.cos(y),sx=Math.sin(x),cx=Math.cos(x);
 const a=dx*cz-dy*sz,b=dx*sz+dy*cz,c=a*cy+dz*sy,d=-a*sy+dz*cy;
 v[0]=anchor[0]+c;v[1]=anchor[1]+b*cx-d*sx;v[2]=anchor[2]+b*sx+d*cx;
 hingeQ.setFromEuler(hingeE.set(x,y,z));
 q.premultiply(hingeQ);
}
const vSkull:RooV=[0,2.74,.92],mSkull:RooV=[0,4.38,.19];
let prevK=-1,prevC=rooFoldCues(0);
const rooPins=([-1,1] as const).map(s=>({vLeg:rooFeet('vehicle',s),mLeg:rooFeet('robot',s),vArm:rooHands('vehicle',s),mArm:rooHands('robot',s)}));
function phaseAt(progress:number){
 if(prevK!==progress){prevC=rooFoldCues(progress);prevK=progress;}
 return prevC;
}
export function foldRoo(p:Part,progress:number,out:RooV,rot:RooV){
 const t=rooEase(progress),a=rooPartKey(p.name),h=Math.sin(Math.PI*t),n=p.name,s=a.side;
 const k=progress>0&&progress<1?phaseAt(progress):null;
 const head=n.startsWith('RooStrikerHelm_')||n.startsWith('RooEarFin_');
 const pins=rooPins[s<0?0:1];
 let local=t;
 let fixedA:RooV|undefined,fixedB:RooV|undefined,worldPin:RooV|undefined;
 if(k){
  if(a.leg){
   const ankle=rooEase((a.k-131)/78);
   const localHip=t+(k.legIndex-t)*.76;
   local=localHip+(k.footIndex-localHip)*.64*ankle;
   // Both the lifted lower leg and the heel remain registered to the same knee chain.
   fixedA=rooMix(pins.vLeg[0],pins.vLeg[2],ankle);fixedB=rooMix(pins.mLeg[0],pins.mLeg[2],ankle);
   worldPin=rooMix(fixedA,fixedB,t+(localHip-t)*ankle);
  }else if(a.arm){
   local=t+(k.armIndex-t)*.80;
   fixedA=pins.vArm[0];fixedB=pins.mArm[0];worldPin=rooMix(fixedA,fixedB,t);
  }else if(a.tail){
   local=t+(k.tailIndex-t)*.80;
   fixedA=rooTail('vehicle',0);fixedB=rooTail('robot',0);worldPin=rooMix(fixedA,fixedB,t);
  }else if(head){
   local=t+(k.skullIndex-t)*.86;
   fixedA=vSkull;fixedB=mSkull;worldPin=rooMix(fixedA,fixedB,t);
  }
 }
 for(let j=0;j<3;j++){
  const value=p.truckPos[j]+(p.mechaPos[j]-p.truckPos[j])*local;
  out[j]=fixedA&&fixedB&&worldPin?value-fixedA[j]-(fixedB[j]-fixedA[j])*local+worldPin[j]:value;
 }
 if(a.tail){out[1]+=.12*h*(a.k/359);out[2]+=.095*h;}
 if(a.leg){out[2]+=.09*h*(a.k/289);}
 q.setFromEuler(e.set(...p.truckRot)).slerp(r.setFromEuler(e.set(...p.mechaRot)),local);
 if(k){
  const f=k;
  if(a.leg){
   const hipPhase=t+(f.legIndex-t)*.76,nominalAnkle=rooMix(pins.vLeg[2],pins.mLeg[2],hipPhase);
   const shaft=rooEase(Math.min(1,a.k/157));
   // The hip housing gives clearance while the knee carriage moves on its own arc.
   const drive=rooStroke(progress+s*.062,.139,.38,.50,.74);
   const spread=s*(.23*f.unlock+.39*f.carriage)*(0.28+.72*shaft);
   out[0]+=spread;
   out[1]+=.27*f.carriage*shaft;
   out[2]-=.28*f.carriage*shaft;
   const k=rooEase((a.k-135)/75);
   const joint=nominalAnkle;joint[0]+=s*(.23*f.unlock+.39*f.carriage);joint[1]+=.27*f.carriage;joint[2]-=.28*f.carriage;
   // The long original heel shell and each toe turn together across the ankle.
   rooHinge(out,joint,-1.35*drive*k+s*.17*f.seat*k,s*.23*drive*k,-s*.18*f.carriage*k);
  }else if(a.arm){
   const pivot=rooMix(pins.vArm[0],pins.mArm[0],t);
   // Retain the actual shoulder socket. By the forearm the full actuator bank is rigid.
   const band=.25+.75*rooEase((a.k-16)/119);
   const strut=rooStroke(progress+s*.052,.248,.443,.616,.846);
   rooHinge(out,pivot,-.93*strut*band,s*.86*strut*band,s*.39*strut*band);
   out[0]+=s*(.16*f.unlock+.11*f.shoulder)*(1-.33*band);
   out[1]+=.07*f.seat*band;
  }else if(a.tail){
   const pivot=rooMix(rooTail('vehicle',0),rooTail('robot',0),t);
   // Leaving the hip does not teleport the tail: the mounted root stays seated as the long lever sets back.
   pivot[2]+=.095*h;
   rooHinge(out,pivot,.81*f.rearBrace,.16*f.rearBrace,0);
  }else if(n.startsWith('RooEarFin_')){
   const pivot=rooMix([s*.224,2.99-vSkull[1],.82-vSkull[2]],[s*.36,4.55-mSkull[1],.045-mSkull[2]],local);
   for(let j=0;j<3;j++)pivot[j]+=(worldPin??vSkull)[j];
   rooHinge(out,pivot,-1.02*f.cowl,0,-s*.46*f.cowl);
  }else if(n.startsWith('RooKineticChest_')||n.startsWith('RooPouchAbdomen_')){
   const chest=n.startsWith('RooKinetic'),width=Math.abs(out[0]),shell=rooEase((width-.10)/.28);
   const pivot=rooMix([s*.21,chest?2.52:1.75,chest?.51:.03],[s*.24,chest?4.02:2.83,chest?.18:.10],t);
   // Existing outer shoulder/hip scales act as split armor; the center chassis remains still.
   const open=shell*(chest?f.unlock*.64+f.shoulder*.36:f.unlock*.78+f.carriage*.22);
   if(chest&&a.k>=7){
     const column=(a.k-7)%9,row=Math.floor((a.k-7)/9);
     // One cover bank for each side. Slots 3–5 use the same fixed pivot and rigid
     // rotation; their narrow hinge links (slots 1/2/6) interpolate at the seat.
     const links=[0,.14,.55,1,1,1,.70,.24,0][column];
     const bank=(row<2?.60:row>16?.80:1)*links*f.covers;
     const bushing=rooMix([s*.186,2.42,.14],[s*.245,3.72,.01],t);
     if(bank>0)rooHinge(out,bushing,.10*bank,s*1.31*bank,-s*.11*bank);
     // Center trunk and columns 0/8 are the exposed fixed underframe.
   }else if(!chest){
     rooHinge(out,pivot,.24*open,s*.59*open,-s*.42*open);
     out[0]+=s*.20*open;
   }
   out[2]-=.09*f.seat*shell;
  }
 }
 e.setFromQuaternion(q);rot[0]=e.x;rot[1]=e.y;rot[2]=e.z;
 return t;
}
