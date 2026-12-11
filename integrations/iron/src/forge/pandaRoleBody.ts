import { Euler,Quaternion,Vector3 } from 'three';
import type { FullForgePartBlueprint as Part } from './forgeAssembly514';
import { SCULPTED_FACE_UNIT, type ForgeMaterialKey } from './forgeGeometriesAndMaterials';
export type PandaPoint=[number,number,number];
export type PandaForm='vehicle'|'robot';
const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
const vMix=(a:PandaPoint,b:PandaPoint,t:number):PandaPoint=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
export const pandaEase=(u:number)=>{const q=Math.max(0,Math.min(1,u));return q*q*(3-2*q);};
const ori=new Euler(), qa=new Quaternion(), qb=new Quaternion(), turn=new Quaternion(),local=new Vector3(),axis=new Vector3();
const y=new Vector3(0,1,0);
const TAU=Math.PI*2;
const idOf=(p:Part)=>Number(p.name.slice(p.name.lastIndexOf('_')+1));
type Geo=Part['geoKind'];
const white='ivoryWhiteClearcoat', black='carbonStealth', grey='darkGunmetal', jade='dragonEmerald', bronze='hydraulicBrass';
const shell:Geo='sculptedHeadShell', disk:Geo='sculptedRoundInsert', plate:Geo='sculptedFacePlate';
const sph=(r:PandaPoint):PandaPoint=>r.map(x=>x/SCULPTED_FACE_UNIT) as PandaPoint;
const arm=(j:number)=>j<2;
const sgn=(j:number)=>j%2?1:-1;
function limbs(i:number,front:boolean,mode:PandaForm): PandaPoint[]{
 const s=sgn(i);
 if(mode==='vehicle')return front?[[s*.59,1.19,.72],[s*.74,.80,.93],[s*.68,.37,1.14],[s*.67,.21,1.25]]:
 [[s*.60,1.13,-.65],[s*.77,.80,-.92],[s*.71,.38,-.94],[s*.70,.21,-.86]];
 return front?[[s*.75,3.42,.02],[s*1.06,2.95,.18],[s*.94,2.54,.48],[s*.91,2.34,.63]]:
 [[s*.54,2.10,0],[s*.73,1.37,.18],[s*.76,.61,-.01],[s*.84,.21,.24]];
}
const gripMount=(form:PandaForm):PandaPoint=>form==='vehicle'?[.03,1.34,1.37]:[.08,2.47,.71];
const rodAngle=(form:PandaForm)=>form==='vehicle'?1.38:-1.04;
const flipX=(form:PandaForm)=>form==='vehicle'?-.08:.60;
const rodHalf=1.45;
function rodTransform(center:PandaPoint,rz:number,rx:number,u:number,rad=0,phi=0):{pos:PandaPoint;rot:PandaPoint}{
 turn.setFromEuler(ori.set(rx,0,rz,'XYZ'));
 local.set(Math.cos(phi)*rad,u,Math.sin(phi)*rad).applyQuaternion(turn);
 return {pos:[center[0]+local.x,center[1]+local.y,center[2]+local.z],rot:[rx,0,rz]};
}
export function pandaStaffIndex(p:Part){return p.name.startsWith('PandaBambooStaff_')?idOf(p):-1;}
export function pandaMountBlueprint(p:Part):Part{
 const n=p.name,i=idOf(p),i2=i>>1,s=sgn(i);
 let geo:Geo=shell,mat:ForgeMaterialKey=white,d:PandaPoint=[.25,.26,.24],truck:PandaPoint=[0,0,0],robot:PandaPoint=[0,0,0],tr:PandaPoint=[0,0,0],rr:PandaPoint=[0,0,0];
 if(n.startsWith('PandaTaiChiBelly_')){
   if(i<8){
     const k=i>>1;
     d=[[1.66,1.28,1.90],[1.44,1.00,1.03],[1.57,1.10,.93],[.90,.67,.83]][k] as PandaPoint;
     truck=[[s*.045,1.23,-.23],[s*.04,1.28,.60],[s*.04,1.09,-.59],[s*.05,1.46,.94]][k] as PandaPoint;
     robot=[[s*.05,2.64,.03],[s*.035,3.14,.27],[s*.03,2.30,-.10],[s*.04,3.44,-.03]][k] as PandaPoint;
     mat=k===1?black:k===3?grey:white;
   }else{
     const f=(i2-4)/176,a=(i2%18)/18*TAU,c=Math.cos(a),q=Math.sin(a),t=f*2-1,r=.39+.35*Math.sqrt(1-t*t);
     truck=[c*r,1.25+q*r*.76,-.98+1.89*f];
     robot=[c*r,2.14+f*1.56,q*r*.75];
     geo=plate;d=[.28,.23,.20];tr=[q*.40,0,-c*.29];rr=[q*.22,a*.25,c*.20];
     mat=f>.78&&i2%8<5?black:i2%15===0?jade:i2%7===0?grey:white;
   }
 }else if(n.startsWith('PandaBambooStaff_')){
   const g=Math.floor(i/20),k=i%20,u=(g-6)/6*rodHalf;
   // Thirteen joined jade-rich internodes. End rings, grip collars and raised seam pads share this hardware.
   const angle=k/20*TAU, r=k>15?.115:k>7?.086:.034;
   const a=rodTransform(gripMount('vehicle'),rodAngle('vehicle'),flipX('vehicle'),u,r,angle);
   const b=rodTransform(gripMount('robot'),rodAngle('robot'),flipX('robot'),u,r,angle);
   truck=a.pos;robot=b.pos;tr=a.rot;rr=b.rot;
   if(k===0){geo='smokestackPipe';d=[1.64,.22,1.64];mat=jade;}
   else if(k>15){geo=disk;d=sph([.064,.081,.045]);mat=k===18?bronze:jade;}
   else{geo=shell;d=sph([.11,.269,.105]);mat=g===0||g===12?(k%5===0?grey:jade):k%5===0?grey:jade;}
 }else if(n.startsWith('PandaYinYangOrb_')){
   const k=i-260,u=k/159,a=k*2.399963,c=2*u-1,h=Math.sqrt(1-c*c);
   // Solid mounted palm bearing, never a levitating hit proxy.
   const q:PandaPoint=[.155*h*Math.cos(a),.075*c,.127*h*Math.sin(a)];
   truck=[-.66+q[0],.340+q[1],1.205+q[2]];
   robot=[.865+q[0],2.34+q[1],.70+q[2]];
   d=[.115,.09,.12];mat=k%13===0?jade:q[1]+q[2]*.53>0?white:black;geo=shell;
 }else if(n.startsWith('PandaTaiChiPalmArm_')||n.startsWith('PandaMonkStanceLeg_')){
   const front=n.startsWith('PandaTaiChiPalmArm_'),max=front?239:289,kmax=max-23,
   u=Math.min(1,i2/kmax),index=front?i%2:2+i%2,bank=i2%12,a=bank/12*TAU;
   const ap=limbs(index,front,'vehicle'),bp=limbs(index,front,'robot');
   const k=Math.min(2,Math.floor(u*3)),t=u*3-k;
   const v=vMix(ap[k],ap[k+1],t),m=vMix(bp[k],bp[k+1],t);
   if(i2>=kmax){
     const b=i2-kmax,f=(b%5)-2,frontFoot=front&&b>18;
     // Last four parts form the independent inner contact pad: enlarged wrist support, not a sixth digit.
     d=frontFoot?[.19,.35,.26]:b===0?[.53,.36,.63]:b<8?[.24,.32,.36]:[.122,.26,.27];
     truck=[v[0]+(frontFoot?-s*.23:f*.068),.184,v[2]+(b<8?0:.14+(b%3)*.033)];
     robot=[m[0]+(frontFoot?-s*.24:f*.072),front?m[1]+(frontFoot?.11:0):.184,m[2]+(b<8?0:.11+(b%3)*.039)];
     mat=frontFoot?'brushedTitanium':kmax===i2?black:b%6===1?grey:black;
   }else{
     const r=(front?.17:.20)*(1-.37*u);
     truck=[v[0]+Math.cos(a)*r,v[1],v[2]+Math.sin(a)*r];
     robot=[m[0]+Math.cos(a)*r,m[1],m[2]+Math.sin(a)*r];
     d=bank===3?[.37,.39,.46]:[.23,.29,.29];
     mat=bank===0&&i2%10===0?bronze:bank===4||bank===9?grey:black;
   }
 }else if(n.startsWith('PandaLotusMantle_')){
   const a=i2%15/15*TAU,t=i2/179,k=1-t;
   truck=[s*(.34+.30*k)+.10*Math.cos(a),1.48+.39*Math.sin(a)*k,-.20-t*.58];
   robot=[s*(.35+t*.53)+.14*Math.cos(a),3.61-t*.97,-.36+.16*Math.sin(a)];
   geo=plate;d=[.34,.34,.31];mat=i2%10===0?grey:i2%6===0?jade:t<.45?black:white;
   tr=[.10,0,s*.23];rr=[.20,s*.24,s*.30];
 }else if(n.startsWith('PandaMasterHelm_')){
   const hc=[[0,1.64,1.14],[0,3.90,.40]] as PandaPoint[];
   const add=(v:PandaPoint,c:PandaPoint):PandaPoint=>[c[0]+v[0],c[1]+v[1],c[2]+v[2]];
   let a:PandaPoint,b:PandaPoint|undefined;
   if(i2<5){
     a=[s*.40,.32,-.03+(i2%3)*.026];b=[s*.39,.23,-.10+(i2%3)*.026];
     d=[.27,.27,.16];mat=black;
   }else if(i2<9){
     a=[s*.057,.03,0];d=[.95,.71,.69];mat=white;
   }else if(i2<13){
     a=[s*.16,-.132,.305];b=[s*.14,-.115,.327];d=[.413,.28,.30];mat=white;
   }else if(i2<17){
     a=[s*.050,-.14,.466];b=[s*.043,-.145,.449];d=[.224,.12,.14];mat=black;
   }else if(i2<24){
     a=[s*.224,.049+(i2%3-1)*.018,.300];b=[s*.213,.052+(i2%3-1)*.016,.306];d=[.31,.32,.124];mat=black;tr=[0,s*.29,-s*.22];rr=tr;
   }else if(i2===24){
     a=[s*.222,.072,.368];b=[s*.212,.069,.376];d=[.147,.106,.084];mat='brushedTitanium';
   }else if(i2===25){
     a=[s*.222,.071,.411];b=[s*.212,.070,.419];d=[.087,.066,.052];mat='opticCyan';
   }else if(i2===26){
     a=[s*.124,-.239,.414];d=[.284,.038,.063];mat=grey;
   }else if(i2<29){
     a=[s*.226,-.121,.237];d=[.39,.31,.31];mat=white;
   }else{
     const angle=(i2-29)/36*TAU;
     a=[s*(.20+.18*Math.abs(Math.cos(angle))),-.13+.29*Math.sin(angle),-.07+.115*Math.cos(angle)];
     d=[.279,.21,.26];mat=i2%7===0?grey:white;geo=plate;
   }
   truck=add(a,hc[0]);robot=add(b??a,hc[1]);
 }else if(n.startsWith('PandaConicalDouliHat_')){
   const j=i2-65,r=.10+.89*j/74,a=(j%22)/22*TAU;
   robot=[s*Math.abs(Math.cos(a))*r,4.58-.35*r,Math.sin(a)*r-.13];
   truck=[s*(.29+.32*j/74),1.62+.13*Math.sin(a),-.12-.73*j/74];
   d=[.34,.19,.32];geo=plate;mat=j%12===0?bronze:j%5===0?grey:jade;
   tr=[.18,0,s*.24];rr=[.15,a,s*.26];
 }else return p;
 return {...p,geoKind:geo,matKey:mat,baseScale:n.startsWith('PandaBambooStaff_')?d:sph(d),truckPos:truck,mechaPos:robot,truckRot:tr,mechaRot:rr,spinRole:undefined};
}
export function foldPanda(p:Part,progress:number,pos:PandaPoint,rot:PandaPoint){
 const t=pandaEase(progress),id=pandaStaffIndex(p);
 if(id>=0){
   const a=(id%20)/20*TAU,r=id%20>15?.115:id%20>7?.086:.034;
   const m=vMix(gripMount('vehicle'),gripMount('robot'),t);
   const f=rodTransform(m,mix(rodAngle('vehicle'),rodAngle('robot'),t),mix(flipX('vehicle'),flipX('robot'),t),(Math.floor(id/20)-6)/6*rodHalf,r,a);
   for(let k=0;k<3;k++){pos[k]=f.pos[k];rot[k]=f.rot[k];}
 }else{
   for(let k=0;k<3;k++)pos[k]=mix(p.truckPos[k],p.mechaPos[k],t);
   qa.setFromEuler(ori.set(...p.truckRot)).slerp(qb.setFromEuler(ori.set(...p.mechaRot)),t);
   ori.setFromQuaternion(qa);rot[0]=ori.x;rot[1]=ori.y;rot[2]=ori.z;
 }
 return t;
}
export const pandaArmMount=(form:PandaForm,j:number)=>limbs(j,arm(j),form)[3];
export const pandaBambooRest=gripMount;
export const pandaBambooAngles=(form:PandaForm)=>[flipX(form),rodAngle(form)] as const;
