import type {TigerForm,TigerSide} from './tigerRoleBody';
export type TigerMove='rise'|'lower'|'weave'|'compress'|'pounce'|'tap'|'slash'|'cover'|'cross'|'brake';
export function tigerSupported(form:TigerForm,side:TigerSide,loaded:readonly boolean[]){
 return !!loaded[2]&&!!loaded[3]&&(form==='robot'||!!loaded[side<0?1:0]);
}
