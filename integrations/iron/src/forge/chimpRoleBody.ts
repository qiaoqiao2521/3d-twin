import { Euler, Quaternion } from 'three';
import type { FullForgePartBlueprint as Part } from './forgeAssembly514';
import { chimpEase } from './chimpForgeActions';
type P=[number,number,number];
const ea=new Euler(),qa=new Quaternion(),qb=new Quaternion();
const u=(x:number,a:number,b:number)=>chimpEase((x-a)/(b-a));
/** Cooperate through the actual chest/core on the way between the two endpoint mounts. */
export function foldChimp(part:Part,progress:number,out:P,rot:P){
  const t=chimpEase(progress);
  for(let k=0;k<3;k++)out[k]=part.truckPos[k]+(part.mechaPos[k]-part.truckPos[k])*t;
  qa.setFromEuler(ea.set(...part.truckRot)).slerp(qb.setFromEuler(ea.set(...part.mechaRot)),t);
  ea.setFromQuaternion(qa);rot[0]=ea.x;rot[1]=ea.y;rot[2]=ea.z;
  const id=Number(part.name.slice(part.name.lastIndexOf('_')+1));
  const overlap=u(progress,.08,.34)*(1-u(progress,.72,.97)),hi=u(progress,.42,.83);
  if(part.name.startsWith('ChimpThunderChestDrum_InnerBridge_')){
    out[0]*=1-.25*overlap;out[1]+=.14*overlap;out[2]+=.20*hi;
  }else if(part.name.startsWith('ChimpSilverbackHump_ShoulderSaddle_')){
    out[0]*=1-.20*overlap;out[2]+=.08*overlap;
  }else if(part.name.startsWith('ChimpRoaringFangHelm_')){
    out[2]-=.21*overlap;
  }else if(part.name.startsWith('ChimpJackFootLeg_')&&id%16>=14){
    out[0]*=1-.09*overlap;out[2]+=.11*overlap;
  }
  return t;
}
