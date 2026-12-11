import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {driveRaptor,gateRaptor,restRaptor,sampleRaptorIdle,sampleRaptorMove,tickRaptor,validRaptorMark,isNativeRaptorKey,
  type RaptorForm,type RaptorMark,type RaptorMove,type RaptorSide} from './velociraptorActions';
import {placeRaptor,resolveRaptorBeat,type RaptorCast} from '../engine/velociraptorMatch';
import {createCombatArenaState,resetCombatArena,stepCombatArena} from '../engine/cybertronCombatEngine';
import {sampleRaptorCut} from './velociraptorCamera';
type Input={at:number;key?:RaptorMove;forward?:number;turn?:number;side?:RaptorSide};
const dt=1/60,base={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
const clamp=(x:number,a:number,b:number)=>Math.max(a,Math.min(x,b));
export function replayRaptor(form:RaptorForm,input:readonly Input[],until:number,options:{debug?:boolean;seed?:number;reduced?:boolean}={}){
 const s=createCombatArenaState();resetCombatArena(s,0,0,false);
 if(options.seed!==undefined)s.overdrive01=options.seed;
 const g=new Group(),r=createCybertronForge514Rig(true,Number(form==='robot'),'j_velociraptor');g.add(r.root);
 let drive=restRaptor(),fwd=0,turn=0,side:RaptorSide=-1,front=true,c:RaptorCast|null=null,mark:RaptorMark|null=null,index=0,y=0;
 const memo:{now:{key:string;earth:NonNullable<ReturnType<typeof placeRaptor>>}|null}={now:null};
 const accepts=[],rejects=[],hits=[],beats=[],cameras=[];
 try{
  for(let k=0;k<Math.ceil(until*60);k++){
   const t=k*dt;
   while(index<input.length&&input[index].at<=t+1e-9){
    const e=input[index++];
    if(e.forward!==undefined)fwd=e.forward;
    if(e.turn!==undefined){turn=e.turn;if(turn)side=turn>0?-1:1;}
    if(e.side!==undefined)side=e.side;
    if(!e.key)continue;
    const marked=validRaptorMark(mark,form,side,front,drive,t),err=gateRaptor(e.key,false,true,drive.v,marked,s.overdrive01);
    if(err||c){rejects.push({key:e.key,t,error:err??'busy'});continue;}
    if(e.key==='exchange')s.overdrive01=0;
    c={move:e.key,form,side,front,t:0,beat:0,combat:true,origin:{...drive},hit:new Set(),marked};
    if(e.key==='slice'||e.key==='exchange')mark=null;
    accepts.push({key:e.key,t});
   }
   if(mark&&!validRaptorMark(mark,form,side,front,drive,t))mark=null;
   const step=c&&tickRaptor(c.move,c.t,dt,c.beat),a=c&&step&&sampleRaptorMove(c.move,form,c.side,c.front,step.u,options.reduced);
   if(c&&step&&a){
    c.t=step.t;const z=a.z,x=a.x,yaw=c.origin.yaw;
    drive={...c.origin,x:clamp(c.origin.x+Math.cos(yaw)*x+Math.sin(yaw)*z,-6.6,6.6),z:clamp(c.origin.z+Math.cos(yaw)*z-Math.sin(yaw)*x,-13,18),
     v:0,distance:c.origin.distance+z};
   }else drive=driveRaptor(drive,form,fwd,turn,dt);
   const pose=a?.pose??sampleRaptorIdle(form,side,front,drive);pose.sample=step?.beat??false;
   g.position.set(drive.x,y,drive.z);g.rotation.y=drive.yaw;g.updateMatrixWorld(true);
   const rest=!c&&drive.v===0?`${drive.x}/${drive.z}/${drive.yaw}/${side}/${front}`:null;
   let earth:NonNullable<ReturnType<typeof placeRaptor>>;
   if(rest!==null&&memo.now?.key===rest)earth=memo.now.earth;
   else{
    r.update(Number(form==='robot'),{...base,elapsedSec:t,signatureArticulation:pose});
    earth=placeRaptor(r.getVelociraptorGeometry())!;y+=earth.y;
    memo.now=rest===null?null:{key:rest,earth};
   }
   const geo=r.getVelociraptorGeometry();
   if(c&&step?.beat){
    const a=resolveRaptorBeat({cast:c,world:drive,pose,geometry:geo,ground:earth,clock:t,arena:s,mark});
    mark=a.mark;const shape=c.move==='low'&&form==='beast'?geo.face:c.move==='cross'&&form==='robot'?(pose.side<0?geo.armL:geo.armR):(pose.side<0?geo.edgeL:geo.edgeR);
    const ps=shape.map(earth.shift),near=options.debug?s.drones.map(d=>[d.id,d.x,d.y,d.z,ps.reduce((m,p)=>Math.min(m,Math.hypot(d.x-p[0],d.y-p[1],d.z-p[2])),Infinity)]):null;
    beats.push({key:c.move,t,u:step.u,pads:earth.pads,actual:[drive.x,drive.z,drive.yaw],side:pose.side,hint:a.hint,
      ...(near?{near,box:[0,1,2].map(k=>[Math.min(...ps.map(p=>p[k])),Math.max(...ps.map(p=>p[k]))])}:{})});
    if(a.hit){
     hits.push({key:c.move,id:a.hit.id,t,u:step.u,meter:s.overdrive01});
     if(c.move==='slice'){
      const cue={...a.hit,time:t,form,side:c.side,yaw:drive.yaw};
      const cam=sampleRaptorCut(cue,earth.shell,t+.16,9/16,false,false)!;
      const projection=new PerspectiveCamera(cam.fov,9/16,.05,100);projection.position.fromArray(cam.position);projection.lookAt(new Vector3(...cam.target));projection.updateMatrixWorld(true);
      const body=earth.shell.flatMap(b=>Array.from({length:8},(_,i)=>new Vector3(...b.min.map((v,k)=>i&(1<<k)?b.max[k]:v) as [number,number,number])));
      const ndc=Math.max(...[...body,new Vector3(...cue.at),new Vector3(...cue.point)].map(p=>{const q=p.project(projection);return Math.max(Math.abs(q.x),Math.abs(q.y));}));
      cameras.push({ndc,weight:cam.weight,manual:sampleRaptorCut(cue,earth.shell,t+.16,9/16,true,false),reduced:sampleRaptorCut(cue,earth.shell,t+.16,9/16,false,true),
       expired:sampleRaptorCut(cue,earth.shell,t+.91,9/16,false,false)});
     }
    }
   }
   if(c&&step?.done){if(c.move==='down'||c.move==='up'){front=c.move==='up';mark=null;}c=null;}
   stepCombatArena(s,dt,t,drive.x,y,drive.z,false,false,drive.yaw,drive.z,false,undefined,false,undefined,undefined,undefined,undefined,undefined,earth.shell);
  }
  return {accepts,rejects,hits,beats,cameras,drive,meter:s.overdrive01,shield:s.playerShield};
 }finally{r.dispose();}
}
if(process.env.RAPTOR_DEBUG==='1'){
 const f=(process.env.RAPTOR_FORM??'beast') as RaptorForm;
 console.log(JSON.stringify(replayRaptor(f,JSON.parse(process.env.RAPTOR_INPUT??'[]'),+(process.env.RAPTOR_END??'4'),
  {debug:true,seed:process.env.RAPTOR_SEED===undefined?undefined:+process.env.RAPTOR_SEED})));
}
test('Raptor has singular native shortcut dispatch; old mark or empty energy cannot cast',()=>{
 for(const key of ['KeyR','KeyT','KeyF','KeyX','KeyU','KeyV','KeyB','KeyJ','KeyG','KeyO']){
  assert.ok(isNativeRaptorKey('cybertron_forge_514','j_velociraptor',key));
  assert.equal(isNativeRaptorKey('transformium_glb','j_velociraptor',key),false);
  assert.equal(isNativeRaptorKey('cybertron_forge_514','j_brachiosaurus',key),false);
 }
 assert.ok(gateRaptor('slice',false,true,0,false,100));
 assert.ok(gateRaptor('exchange',false,true,0,true,99.9));
 assert.equal(gateRaptor('exchange',false,true,0,true,100),null);
});

const left=(end:number):Input[]=>[{at:0,turn:1},{at:end,turn:0}];
const follow=(key:RaptorMove):Input[]=>[{at:.25,key:'register'},{at:key==='exchange'?1.08:1.11,key}];
for(const form of ['beast','robot'] as const){
 test(`Raptor ${form} true T contacts stock #3 only on the chosen line; actual 9:16 fits body/hit and honors manual motion settings`,()=>{
  const good=replayRaptor(form,[...left(.12),...follow('slice')],1.94);
  assert.deepEqual(good.hits.map(h=>[h.key,h.id,h.u]),[['slice',3,.57]]);
  const beat=good.beats.find(b=>b.key==='slice')!;
  assert.ok(beat.pads.some(p=>Math.abs(p-.022)<.0002));
  if(form==='beast')assert.ok(beat.pads.some(p=>p>.9));
  else assert.ok(beat.pads.every(p=>p<.055));
  assert.equal(good.cameras.length,1);
  const cam=good.cameras[0];assert.ok(cam.ndc<.83&&cam.weight>.94);
  assert.equal(cam.manual,null);assert.equal(cam.reduced,null);assert.equal(cam.expired,null);
  const straight=replayRaptor(form,follow('slice'),1.91);
  assert.equal(straight.rejects.length,0);assert.equal(straight.hits.length,0);
  assert.equal(straight.cameras.length,0);
  const unmarked=replayRaptor(form,[{at:0,key:'slice'}],.03);
  assert.match(unmarked.rejects[0].error,/先 R/);assert.equal(unmarked.hits.length,0);
 });
 test(`Raptor ${form} F/X use their own native contacts instead of generic fire; O requires both R and charge`,()=>{
  const low=replayRaptor(form,form==='beast'?[...left(.13),{at:.32,key:'low'}]:[...left(.29),{at:1.29,key:'low'}],1.84);
  assert.deepEqual(low.hits.map(h=>[h.key,h.id,h.u]),[['low',3,.54]]);
  const cross=replayRaptor(form,[...left(.13),{at:.32,key:'cross'}],1.04);
  assert.deepEqual(cross.hits.map(h=>[h.key,h.id,h.u]),[['cross',form==='beast'?3:2,.56]]);
  const combo=replayRaptor(form,[...left(.12),...follow('exchange')],2.30,{seed:100});
  assert.ok(combo.accepts.some(a=>a.key==='exchange'));
  assert.deepEqual(combo.hits.map(h=>[h.key,h.id,h.u]),[['exchange',3,.42]]);
  assert.equal(combo.meter,14);
  const noMark=replayRaptor(form,[{at:0,key:'exchange'}],.03,{seed:100});
  assert.match(noMark.rejects[0].error,/先 R/);assert.equal(noMark.meter,100);
 });
}
test('Raptor true signed locomotion, raised/low stance and moving marks stay within their native contracts',()=>{
 let d=restRaptor();for(let i=0;i<45;i++)d=driveRaptor(d,'beast',1,0,dt);
 const forward=d.z;assert.ok(forward>1&&d.v>2.8);
 assert.match(gateRaptor('register',false,true,d.v,false,100)!,/先卸速/);
 for(let i=0;i<120;i++)d=driveRaptor(d,'beast',-1,0,dt);
 assert.ok(d.z<forward&&d.v<0);
 const mark:RaptorMark={form:'beast',side:-1,front:true,x:d.x,z:d.z,yaw:d.yaw,expires:5};
 assert.ok(validRaptorMark(mark,'beast',-1,true,d,4));
 assert.equal(validRaptorMark(mark,'beast',1,true,d,4),false);
 assert.equal(validRaptorMark(mark,'beast',-1,false,d,4),false);
 assert.equal(validRaptorMark(mark,'beast',-1,true,{...d,z:d.z+.93},4),false);
 assert.equal(validRaptorMark(mark,'beast',-1,true,d,5.001),false);
 for(const k of ['down','up','retreat','tuck'] as RaptorMove[]){
  const poses=[.22,.52,.83].map(u=>sampleRaptorMove(k,'beast',-1,true,u));
  assert.ok(poses.every(p=>Number.isFinite(p.z)&&Number.isFinite(p.x)));
 }
});
