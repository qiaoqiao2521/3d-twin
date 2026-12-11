/** Eight conserved actuator lanes. Both submerged forms use the same names and meshes. */
import { CatmullRomCurve3,Euler,Matrix4,Quaternion,SphereGeometry,TorusGeometry,Vector3,LatheGeometry,Vector2 } from 'three';
import type {FullForgePartBlueprint as Part} from './forgeAssembly514';
type V=[number,number,number];
const zero:V=[0,0,0],tau=Math.PI*2;
export function createOctopusMeshes(){
 const hull=new SphereGeometry(1,16,10);hull.scale(.50,.47,.61);
 const band=new SphereGeometry(1,12,8);band.scale(.45,.46,.72);
 const eye=new SphereGeometry(1,20,12);eye.scale(.54,.31,.24);
 const cup=new LatheGeometry([[.255,-.22],[.30,-.16],[.32,.12],[.51,.23],[.56,.34],[.49,.42],[.36,.38],[.23,.10],[.05,.097],[.0,.097]].map(([r,h])=>new Vector2(r,h)),16);cup.rotateX(Math.PI/2);
 const rim=new TorusGeometry(.45,.083,8,20);
 return {octHull:hull,octLink:band,octCup:cup,octLens:eye,octRim:rim};
}
const v=(p:V)=>new Vector3(...p);
const solid=(p:Part,g:Part['geoKind'],m:Part['matKey'],s:V,a:V,b:V,ra:V=zero,rb:V=zero):Part=>({...p,geoKind:g,matKey:m,baseScale:s,truckPos:a,mechaPos:b,truckRot:ra,mechaRot:rb,window:[0,1],hingeArc:zero,spinRole:undefined});
const titanium='brushedTitanium',shell='octTeal',deep='carbonStealth',skin='octBasalt',warm='octBronze',rim='octBasalt',purple='octUmber',iris='octEyeAmber';
export function octArm(part:Part){const a=part.beastAnim;return a?.gait==='cephalopod_jet'&&a.role==='tail'?(a.side>0?4:0)+a.limbIndex:-1;}
export const octSlot=(part:Part)=>octArm(part)<0?-1:Math.round(part.beastAnim!.segU*(part.group==='chassis_legs_wings'?144:104));
export const octIsCup=(p:Part)=>p.geoKind==='octCup';
export const OCT_PRESSURE_MOUNT:V=[-.56,2.13,.74];
export const octNozzles=['OctopusJetSiphon_330','OctopusJetSiphon_331'] as const;
export const octEyes=['OctopusKrakenHelm_2','OctopusKrakenHelm_3'] as const;
const vecCurve=(ps:V[])=>new CatmullRomCurve3(ps.map(v),false,'centripetal');
export const octopusArmRoot=(s:number,k:number,b:boolean):V=>b?[s*(.36+.095*k),1.84-.112*k,.19-.18*k]:[s*(.34+.105*k),1.20-.028*k,.57-.235*k];
function buildArm(s:number,k:number,b:boolean){
 const root=octopusArmRoot(s,k,b);
 // Four radial outlets per side: inner feeler, lateral feeler, forward ground brake, rear ground brake.
 let target:V, c1:V,c2:V,c3:V;
 if(!b){
   const lanes:V[]=[[1.59,.51,3.30],[2.63,.46,2.63],[3.05,.119,-.15],[2.30,.119,-2.20]];
   const lerps:V[][]=[[[.75,.81,1.21],[1.16,.43,2.09],[1.48,.50,2.84]],[[1.04,.78,.83],[1.84,.40,1.42],[2.45,.43,2.06]],[[1.28,.69,.09],[2.03,.35,-.31],[2.69,.190,-.41]],[[1.02,.78,-.55],[1.77,.42,-1.17],[2.18,.198,-1.77]]];
   target=lanes[k];[c1,c2,c3]=lerps[k];
 }else{
   const lanes:V[]=[[1.32,1.62,3.06],[2.28,1.43,2.64],[1.62,.112,.84],[1.41,.112,-1.33]];
   const lerps:V[][]=[[[.74,2.08,.83],[1.03,1.66,1.61],[1.19,1.51,2.45]],[[.96,1.82,.54],[1.52,1.44,1.20],[1.98,1.35,2.07]],[[.98,1.14,.15],[1.29,.57,.34],[1.52,.238,.60]],[[.86,1.02,-.49],[1.15,.49,-.81],[1.32,.204,-1.14]]];
   target=lanes[k];[c1,c2,c3]=lerps[k];
 }
 const flip=([x,y,z]:V)=>[x*s,y,z] as V;
 return vecCurve([root,flip(c1),flip(c2),flip(c3),flip(target)]);
}
function frame(c:CatmullRomCurve3,u:number){
 const p=c.getPointAt(u),z=c.getTangentAt(u),x=new Vector3(0,1,0).cross(z).normalize(),y=z.clone().cross(x).normalize();
 return {p,x,y,z};
}
type F=ReturnType<typeof frame>;
const pos=(f:F,x=0,y=0,z=0)=>f.p.clone().addScaledVector(f.x,x).addScaledVector(f.y,y).addScaledVector(f.z,z).toArray();
const r=(f:F,cup=false)=>new Euler().setFromRotationMatrix(new Matrix4().makeBasis(f.x,cup?f.z:f.y,cup?f.y.clone().negate():f.z)).toArray().slice(0,3) as V;
const segments=Array.from({length:8},(_,i)=>{
 const a=buildArm(i<4?-1:1,i%4,false),b=buildArm(i<4?-1:1,i%4,true),end=i%4>=2?144:104;
 return [a,b].map(c=>Array.from({length:end+1},(_,j)=>frame(c,j/end)));
});
// Volumetric mantle and robot pressure vessel. A thick throat connects the ocular head/collar to all eight sockets.
const mantleA=vecCurve([[0,1.57,-2.07],[0,1.77,-1.65],[0,1.88,-1.20],[0,1.80,-.74],[0,1.57,-.21],[0,1.32,.29],[0,1.26,.62]]);
const mantleB=vecCurve([[0,1.09,-.43],[0,1.26,-.31],[0,1.48,-.24],[0,1.68,-.17],[0,2.02,-.09],[0,2.24,.02],[0,2.59,.13]]);
const hullFrames=[mantleA,mantleB].map(c=>Array.from({length:13},(_,j)=>frame(c,j/12)));
const qa=new Quaternion(),qb=new Quaternion(),e=new Euler();
export function foldOctopus(p:Part,t:number,pos:V,rot:V){
 const u=t*t*(3-2*t);
 for(let j=0;j<3;j++)pos[j]=p.truckPos[j]+(p.mechaPos[j]-p.truckPos[j])*u;
 qa.setFromEuler(e.set(...p.truckRot));qb.setFromEuler(e.set(...p.mechaRot));qa.slerp(qb,u);e.setFromQuaternion(qa);rot[0]=e.x;rot[1]=e.y;rot[2]=e.z;return u;
}
export function finishOctopusBody(src:readonly Part[]):Part[]{
 return src.map(p=>{
  const i=p.id,n=p.name,k=octArm(p),side=i%2?1:-1;
  if(k>=0){
   const j=octSlot(p),max=k%4>=2?144:104,u=j/max;
   const [a,b]=segments[k].map(fs=>fs[j]);
   const radius=(.181+.042*Math.sin(u*Math.PI))*(1-.71*u),cup=j>13&&j<max-6&&(n.startsWith('OctopusBioSuctionPod')||k%4>=2&&j%6===3);
   if(cup){const s=(j%2?1:-1)*radius*.39,sz=(.29-.124*u);
     return solid(p,'octCup',j%3?warm:rim,[sz,sz,sz],pos(a,s,-radius*.67),pos(b,s,-radius*.67),r(a,true),r(b,true));}
   const s=(j%5===0?1.13:1)*radius;
   return solid(p,'octLink',j%17===0&&j>22?warm:j%5===2?skin:k%4===0||j<max*.36?purple:shell,
    [s*2.42,s*2.13,Math.max(.151,s*.98)],pos(a),pos(b),r(a),r(b));
  }
  if(i<360){
   if(n.startsWith('OctopusJetSiphon')){
    const q=Math.floor((i-312)/2),j=q===9?23:q===23?9:q,t=j/23;
    const a:V=[side*(.22+.127*t),1.18-.15*t,.46+.33*t];
    const b:V=[side*(.38+(side<0?.18:.085)*t),1.81+(side<0?.32:.15)*t,.32+.42*t];
    return solid(p,j>=20?'octRim':'octLink',j===23?warm:j%4===2?titanium:skin,[.45,.44,.32],a,b,[.32,0,0],[-.10,0,0]);
   }
   const row=Math.floor(i/24),k=i%24,u=row/12,t=k*tau/24;
   const width=.27+.582*Math.sin(.13+Math.PI*.85*u),h=.20+.465*Math.sin(.14+Math.PI*.85*u);
   const a=hullFrames[0][row],b=hullFrames[1][row];
   return solid(p,'octHull',row<3?purple:k>=5&&k<=10?skin:k===4||k===11?rim:k%7===0?purple:shell,
      [.36,.39,.49],pos(a,width*Math.cos(t),h*Math.sin(t)),pos(b,.72*width*Math.cos(t),.67*h*Math.sin(t)),r(a),r(b));
  }
  if(i<1260){
   const j=Math.floor((i-780)/2),k=j%12,q=Math.floor(j/12)/19,t=k/11,z=-.79+q*1.37;
   const w=(.45+.41*Math.sin(q*Math.PI))*t;
   const a:V=[side*w,1.14+(.29+.17*Math.sin(Math.PI*q))*Math.sin(t*Math.PI*.45),z];
   const b:V=[side*w*(side>0?1.03:.91),1.72+.41*(1-q)+(.34+.09*Math.sin(Math.PI*q)+(side>0?.15:0))*t,.31-.69*q-(side>0?.23:.095)*t];
   return solid(p,k===11?'octRim':'octHull',k>=9?(q>.65?rim:titanium):k%3===0?skin:shell,[.39,.336,.35],a,b,[.19,0,side*.25*t],[.08,0,side*.42*t]);
  }
  if(i<1620){
   const j=Math.floor((i-1260)/2),row=Math.floor(j/30),k=j%30,t=k*tau/30;
   const a:V=[side*(.44+row*.058)*Math.sin(t*.5),1.07+.21*Math.cos(t),.66-row*.19+.15*Math.sin(t)];
   const b:V=[side*(.24+row*.11)*Math.sin(t*.5),1.33+row*.19+.18*Math.cos(t),.49-.23*row+.14*Math.sin(t)];
   return solid(p,k%8===0?'octRim':'octHull',k%8===0?warm:k%8===2?purple:k%8===4?rim:skin,[.32,.31,.334],a,b,[.05,side*.12,t],[.08,side*.09,t]);
  }
  const j=i-2200;
  if(j<=3){
   if(j<2)return solid(p,'octHull',skin,[1.37,.88,.82],[0,1.47,.64+j*.012],[0,2.48,.17+j*.011]);
   const s=j===2?-1:1;
   return solid(p,'octLens',iris,[.442,.43,.42],[s*.605,1.692,.838],[s*.322,2.624,.605],[0,s*.52,s*.09],[.01,s*.42,-s*.28]);
  }
  if(j===4||j===5){
   const s=j===4?-1:1;
   return solid(p,'octLens',deep,[.361,.151,.34],[s*.647,1.687,.910],[s*.351,2.625,.682],[0,s*.52,s*.09],[0,s*.43,-s*.28]);
  }
  if(j<12){
   const s=j%2===0?-1:1,k=Math.floor((j-4)/2),t=k*Math.PI/3;
   return solid(p,'octRim',k%2?titanium:deep,[.41,.37,.38],
    [s*(.56+.04*Math.cos(t)),1.67+.048*Math.sin(t),.797],
    [s*(.304+.026*Math.cos(t)),2.66+.049*Math.sin(t),.556],[0,s*.53,0],[0,s*.30,-s*.27]);
  }
  if(j>=262){
   const u=(j-262)/17,s=.5+u*.25;
   return solid(p,'octHull',j%4===0?warm:skin,[.28,.28,.35],[0,1.45-u*.21,.64-u*.30],[s*.22,2.54+.34*u,.08-.32*u],[.33,0,0],[-.68,.12,.20]);
  }
  const q=(j-12)%28,band=Math.floor((j-12)/28),t=q*tau/28,u=band/9;
  const w=.59*Math.sin(.65+u*2.45)+.068;
  return solid(p,band>=7?'octLink':'octHull',q%13===0?rim:band>=7?skin:q%8===0?titanium:purple,[.268,.26,.28],
   [w*Math.cos(t)*.73,1.48+(.28-u*.12)*Math.sin(t),.24+u*.62],
   [w*Math.cos(t)*.55,2.54+(.32-u*.13)*Math.sin(t)+Math.max(0,.16-u*.49),.05+u*.53]);
 });
}
