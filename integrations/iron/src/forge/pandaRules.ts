import type { PandaForm } from './pandaRoleBody';
export type PandaSide=-1|1;
export type PandaMove='curl'|'release'|'yield'|'seat'|'return'|'touch'|'guide'|'tuck'|'exchange'|'brake';
export function pandaSupports(form:PandaForm,side:PandaSide,pads:readonly boolean[]){
  return !!pads[2]&&!!pads[3]&&(form==='robot'||!!pads[side<0?1:0]);
}
