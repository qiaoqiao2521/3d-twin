import {ExtrudeGeometry,Shape,SphereGeometry,Euler,Quaternion,Vector3} from 'three';
import type {FullForgePartBlueprint as P} from './forgeAssembly514';
type V=[number,number,number];
const rect=(coords:number[][],depth:number,bevel:number)=>{
  const face=new Shape();
  coords.forEach(([x,y],j)=>j?face.lineTo(x,y):face.moveTo(x,y));face.closePath();
  const g=new ExtrudeGeometry(face,{depth,bevelEnabled:true,bevelThickness:bevel,bevelSize:bevel,bevelSegments:2,steps:1});
  g.translate(0,0,-depth*.5);g.computeBoundingBox();return g;
};
const ellipsoid=(x:number,y:number,z:number)=>{const g=new SphereGeometry(1,12,8);g.scale(x,y,z);return g;};
export function createStegoGeometries(){
  return {
    stegoPlate:rect([[-.39,-.5],[.40,-.5],[.57,-.10],[.31,.34],[-.09,.57],[-.52,.19]],.14,.055),
    stegoLamella:rect([[-.61,-.22],[.53,-.25],[.66,.13],[.39,.32],[-.50,.29]],.45,.069),
    stegoJoint:ellipsoid(.59,.63,.63),stegoLens:ellipsoid(.56,.34,.53),
    stegoBladeEdge:rect([[-.42,-.55],[.24,-.52],[.48,.10],[.19,.56],[-.23,.58]],.32,.038),
  };
}

const e=new Euler(),q=new Quaternion(),q2=new Quaternion();
const lerp=(a:V,b:V,t:number)=>a.map((x,i)=>x+(b[i]-x)*t) as V;
const ease=(u:number)=>u*u*(3-2*u);
export function foldStego(p:P,progress:number,xy:V,rot:V){
  const t=ease(progress);
  for(let i=0;i<3;i++)xy[i]=p.truckPos[i]+(p.mechaPos[i]-p.truckPos[i])*t;
  q.setFromEuler(e.set(...p.truckRot)).slerp(q2.setFromEuler(e.set(...p.mechaRot)),t);
  e.setFromQuaternion(q);rot[0]=e.x;rot[1]=e.y;rot[2]=e.z;
  return t;
}
const steel='stegoBurnished',ox='stegoOxblood',bone='stegoPale',gold='hydraulicBrass',base='darkGunmetal',amber='energonOrange';
export const STEGO_THORNS=[312,313,348,349] as const;
export const STEGO_SHEATH=[-.86,2.64,.48] as const;
export const STEGO_BLADE_PIVOT:[number,number,number]=[-.86,2.64,.48];
function layer(p:P,shape:P['geoKind'],size:V,mat:P['matKey']){
  p.geoKind=shape;p.baseScale=size;p.matKey=mat;
  p.spinRole=undefined;
}
export function finishStegosaurus(parts:P[]){
  for(const p of parts){
    const n=p.name,anim=p.beastAnim!,side=anim.side||1,id=Number(n.split('_').at(-1));
    if(n.startsWith('StegoHaloBlade_')){
      const original=p.truckPos,oldAngle=p.truckRot;
      const k=Number(n.split('_')[1]),col=id%3-1,s=k%2?1:-1;
      const u=k/13,sh=Math.sin(u*Math.PI),cz=1.63-3.12*u;
      const x=s*(.42+.20*sh),y=1.65+.75*sh;
      const height=.49+1.11*sh+.25*u;
      const r=k*Math.PI*2/14,rad=1.18;
      const cx=Math.cos(r),cy=Math.sin(r);
      const offset=Math.floor(id/3)/9;
      if(id===1){
        // One faceted, visibly discrete osteoderm and one attached mecha armour
        // segment per dock, independent of the other staggered row.
        p.truckPos=[x+s*.075,y+height*.50,cz]; p.truckRot=[.30,.94,s*-.14];
        p.mechaPos=[cx*1.66,4.03+cy*1.66,-.83];p.mechaRot=[.05,0,r-Math.PI*.5];
        layer(p,'stegoPlate',[.44+.11*sh,height,.56],k%3===0?steel:ox);
      } else {
        p.truckPos=[x+s*.07*offset,y+height*(.053+.82*offset),cz+col*(.05+.12*Math.sin(offset*Math.PI))];
        p.truckRot=[.21,.80,-s*.11];
        p.mechaPos=[cx*(rad+offset*1.04)-cy*col*.085,4.03+cy*(rad+offset*1.04)+cx*col*.085,-.81-(col===0?.025:0)];
        p.mechaRot=[0,0,r-Math.PI*.5];
        layer(p,offset<.2?'stegoJoint':'stegoLamella',offset<.2?[.34,.32,.28]:[.22,.288,.23],offset<.22?steel:col===0?gold:ox);
      }
      // The first two leading-plate guard pads are registered in U; keep their proven physical seats.
      if(k<=1&&id>=21&&id<=23){
        p.truckPos=id===22?original:lerp(p.truckPos,original,.74);p.truckRot=id===22?oldAngle:lerp(p.truckRot,oldAngle,.64);
      }
    }else if(n.startsWith('StegoDorsalHaloRail_')){
      const u=Math.floor(id/2)/51,ang=id*Math.PI*2/104;
      p.truckPos=[side*.28,1.62+.74*Math.sin(Math.PI*u),1.68-3.32*u];
      p.mechaPos=id<26?[side*(.29+id*.017),3.70+.018*id,-.33-id*.017]:
        [Math.cos(ang)*1.10,4.03+Math.sin(ang)*1.10,-.73];
      p.mechaRot=[0,0,ang];
      layer(p,'stegoJoint',[.51,.48,.49],id%3===0?gold:steel);
    }else if(n.startsWith('StegoGreatTachi_')){
      const info=anim.segU;
      if(!STEGO_THORNS.includes(id as typeof STEGO_THORNS[number])){
        const hint=id>=116*2&&(Math.floor(id/2)%6<2);
        const oldWidth=.24*(1-.66*info);
        p.truckPos=[side*(oldWidth+.025),1.74-.36*info+.16*Math.sin(info*Math.PI)+(hint?.035:0),-1.18-info*2.62];
        p.truckRot=[.08,0,0];
        // Shared dimensions and long-axis alignment form continuous hardware; no scale swaps at the fold.
        if(id<22)layer(p,'stegoJoint',[.35,.36,.46],id<4?gold:steel);
        else layer(p,'stegoBladeEdge',[.34+.12*(1-info),.40,.39+.19*(1-info)],id%6===0?bone:id%7===0?gold:steel);
        p.mechaPos=[-.86-info*1.88+side*.046,2.64+info*.96+Math.sin(info*Math.PI)*.24,.48-info*2.08];
        p.mechaRot=[-.83,0,0.76];
      }else{
        // These are the four legacy named tip geometries. Don’t move their
        // proven Beast strike endpoints or lengths; the whole shell is refitted around them.
        const k=id<340?.82:.94;p.mechaPos=[-.86-k*1.88+side*.074,2.64+k*.96,.48-k*2.08];
        p.mechaRot=[-.89,0,.76];
        p.matKey=bone;
      }
      for(const [k,z,y] of [[152,-3.463,1.47],[153,-3.463,1.47],[172,-3.727,1.44],[173,-3.727,1.44]]){
        if(Math.floor(id/2)===k){
          p.truckPos=[side*.44,y,z];p.truckRot=[0,0,side*-.9];
          layer(p,'stegoJoint',[.62,.52,.46],steel);
        }
      }
    }else if(n.startsWith('StegoRoninKasaBrim_')){
      const a=id*Math.PI*2/168,row=(id%12)/11;
      p.truckPos=[side*(.20+.14*Math.sin(a)),1.63+.14*Math.sin(a*2),.26+.78*row];
      p.mechaPos=[Math.cos(a)*(.11+.68*row),4.76+.28*(1-row),.14+Math.sin(a)*(.11+.68*row)];
      p.mechaRot=[.11,-a,0];
      layer(p,row<.3?'stegoJoint':'stegoLamella',[.28,.28,.34],row>.86?gold:steel);
    }else if(n.startsWith('StegoSwordDemonMask_')){
      const h=id-168,i=Math.floor(h/2);
      const b=i%7,a=Math.floor(i/7);
      p.truckPos=[side*(.15+.037*b),1.48+.028*a,.44+.062*b];
      p.mechaPos=[side*(.11+b*.037),4.18+.086*a,.18+.034*(b%3)];
      layer(p,'stegoJoint',[.35,.33,.36],a<3?steel:ox);
      if(id===188||id===189){
        p.truckPos=[side*.411,1.435,2.18];p.truckRot=[.08,side*.42,0];
        p.mechaPos=[side*.162,4.55,.472];p.mechaRot=[-.08,side*.08,-side*.11];
        layer(p,'stegoLens',[.325,.235,.31],amber);
      }
      if(id===204||id===205){
        p.truckPos=[side*.33,1.504,2.06];p.mechaPos=[side*.18,4.63,.39];p.mechaRot=[0,0,-side*.15];
        layer(p,'stegoLamella',[.50,.27,.40],base);
      }
      if(id>=200&&id<215&&id!==204&&id!==205){
        p.truckPos=[side*.25,1.36,1.99+.06*(id%4)];p.mechaPos=[side*(.14+.034*(id%4)),4.38,.38];
        layer(p,'stegoLamella',[.38,.31,.32],steel);
      }
    }else if(n.startsWith('StegoLowSkullDomaru_')||n.startsWith('StegoSamuraiChestMirror_')){
      const ix=Math.floor(id/2);
      if(ix<26){
        const u=ix/25;p.truckPos=[side*(.12+.12*Math.sin(u*Math.PI)),1.37+.082*Math.sin(u*Math.PI),1.58+.60*u];
        if(id>1)layer(p,'stegoJoint',[.45,.38,.39],id<12?steel:ox);
      }else if(ix<64){
        const u=(ix-26)/37,upper=ix%2===0;
        p.truckPos=[side*(.21-.127*u),upper?1.23-.12*u:1.066-.084*u,2.07+.68*u];
        layer(p,'stegoLamella',[.39-.14*u,.30,.38],upper?(u>.57?bone:steel):base);
      }else if(ix<104){
        p.truckPos[1]+=.13;p.truckPos[2]-=.04;
        layer(p,'stegoJoint',[.37,.38,.40],id%6===0?bone:steel);
      }else{
        p.truckPos[1]+=.05;
        const z=p.mechaPos[2];layer(p,'stegoLamella',[.48,.46,.46],id%8===2?gold:z>.20?ox:steel);
      }
    }else if(n.startsWith('StegoSamuraiSodeArm_')||n.startsWith('StegoKusazuriThigh_')||n.startsWith('ShinGreaveGuard_Stego_')){
      // Preserve real support selection, old guard samples, and arm bearings.
      if(n.startsWith('StegoSamuraiSodeArm_')){
        if(id>=468)p.mechaPos=[-.86+side*.10,2.64,.48];
        const k=Math.floor(id/2),amount=Math.max(0,1-Math.abs(k-88)/3);
        if(amount>0){p.mechaPos=[p.mechaPos[0]+side*(side<0?.074:.131)*amount,p.mechaPos[1]-.024*amount,
          p.mechaPos[2]+(side<0?.24:.135)*amount];}
      }
      p.matKey=id%9===1?gold:id%7===3?bone:id%2?steel:ox;
    }
  }
  return parts;
}
