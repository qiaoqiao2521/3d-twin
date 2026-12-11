import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Group,PerspectiveCamera,Vector3} from 'three';
import {sampleSkyContactCamera} from './skyDragonCamera';
import { createCybertronForge514Rig } from './forgeAssembly514';
import { advanceSkyAction, restrictSkyContact, sampleSkyAction, sampleSkyIdle, skyMoveGate,
 skyBodyBeatBand, stepSkyPilot, type SkyForm, type SkyMove, type SkyPoint, type SkySide } from './skyDragonActions';
import { advanceSkyMouthPulse, createCombatArenaState, launchSkyMouthPulse, resetCombatArena,
 resolveSkyBodyContact, stepCombatArena, type SkyMouthPulse } from '../engine/cybertronCombatEngine';

type Input={at:number; key?:SkyMove; forward?:number; turn?:number; aim?:number; pitch?:number; side?:SkySide};
type Trace={form:SkyForm; points:SkyPoint[]; x:number; y:number; z:number; until:number;};
type Cast={key:SkyMove; t:number; beat:number; side:SkySide; d:number; yaw:number; aim:number; pitch:number; hit:Set<number>;};
const clamp=(x:number,l:number,h:number)=>Math.min(h,Math.max(l,x));

/** Stock wave, signed held controls, actual rendered rig buffers and the real combat solver.
 * This is a deterministic headless game simulation, not browser events or a synthetic teleported enemy. */
function ordinaryFlight(form:SkyForm,inputs:Input[],until:number,flight=true){
 (globalThis as any).document??={createElement:()=>({getContext:()=>null})};
 const tStep=1/60,pMorph=Number(form==='robot'),arena=createCombatArenaState(),runner=new Group();
 resetCombatArena(arena,0,0,flight);
 const rig=createCybertronForge514Rig(true,pMorph,'skydragon');
 runner.add(rig.root);
 const dyn={wheelSpinRad:0,steerAngleRad:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:tStep};
 const realBands=form==='beast'?['lead','belt','tail'] as const:['hookL','belt','hookR'] as const;
 let pilot={x:0,z:0,yaw:0,speed:0},lift=0,level=1.42,turn=0,forward=0,ni=0,side:SkySide=1;
 let trace:Trace|null=null,cast:Cast|null=null,pulse:SkyMouthPulse|null=null;
 const accepted:SkyMove[]=[],rejections:string[]=[],wounds:{move:SkyMove;id:number;phase:number}[]=[],chargeSteps:number[]=[];
 const cameraWitnesses:{id:number;fov:number;bodySupported:boolean;manualNeutral:boolean;reducedNeutral:boolean;emptyNeutral:boolean;expiredNeutral:boolean;easeOut:boolean}[]=[];
 try{
  for(let frame=-28;frame*tStep<until;frame++){
   const now=Math.max(0,frame*tStep),height=lift+(form==='beast'?1.65:2.2);
   while(frame>=0&&ni<inputs.length&&inputs[ni].at<=now+1e-8){
    const cmd=inputs[ni++];
    if(cmd.forward!==undefined)forward=cmd.forward;
    if(cmd.turn!==undefined){turn=cmd.turn;if(turn!==0)side=turn>0?-1:1;}
    if(cmd.side!==undefined)side=cmd.side;
    if(!cmd.key)continue;
    const hasTrace=!!trace&&now<=trace.until&&trace.form===form&&Math.hypot(pilot.x-trace.x,pilot.z-trace.z)<6.8&&Math.abs(height-trace.y)<2.7;
    const gate=skyMoveGate(cmd.key,form,false,true,flight,height,hasTrace,arena.overdrive01);
    if(gate||cast){rejections.push(gate??'busy');continue;}
    cast={key:cmd.key,t:0,beat:0,side,d:0,yaw:pilot.yaw,aim:(cmd.aim??0)*Math.PI/180,pitch:-(cmd.pitch??0)*Math.PI/180,hit:new Set()};
    accepted.push(cmd.key);
    if(cmd.key==='converge')arena.overdrive01=0;
   }
   if(frame>=0){
    pilot=stepSkyPilot(pilot,forward*(cast?.key?.86:1),cast?.key?0:turn,tStep,form,flight);
    lift+=((flight?level:0)-lift)*(-Math.expm1(-4.4*tStep));
    if(trace&&now>=trace.until)trace=null;
   }
   const tick=cast&&advanceSkyAction(cast.key,cast.t,tStep,cast.beat),
    move=cast&&tick&&sampleSkyAction(cast.key,form,cast.side,tick.u,false,cast.aim,cast.pitch);
   if(cast&&tick&&move){
    cast.t=tick.t;
    if(form==='robot'&&move.approach!==cast.d){
     const delta=move.approach-cast.d;cast.d=move.approach;
     pilot.x=clamp(pilot.x+Math.sin(cast.yaw)*delta,-6.6,6.6);
     pilot.z=clamp(pilot.z+Math.cos(cast.yaw)*delta,-13,18);
    }
   }
   runner.position.set(pilot.x,lift,pilot.z);runner.rotation.y=pilot.yaw;
   runner.updateMatrixWorld(true);
   const posed=move?.pose??sampleSkyIdle(form,side,now,flight);
   posed.sample=!!tick&&tick.beat;posed.collectHull=true;
   rig.update(pMorph,{...dyn,elapsedSec:now,signatureArticulation:posed});
   const live=rig.getSkyDragonGeometry();
   if(cast&&tick?.beat){
    const k=cast.beat++;
    if(cast.key==='survey'){
     const points=realBands.map(label=>live.path[label]).filter(a=>a.length).map(a=>{
      const sums=a.reduce<SkyPoint>((m,v)=>[m[0]+v[0],m[1]+v[1],m[2]+v[2]],[0,0,0]);
      return sums.map(x=>x/a.length) as SkyPoint;
     });
     if(points.length===3&&Math.hypot(points[2][0]-points[0][0],points[2][2]-points[0][2])>.7)
      trace={form,points,x:pilot.x,y:height,z:pilot.z,until:now+6.5};
    }else if(cast.key==='breath'&&live.mouth)pulse=launchSkyMouthPulse(live.mouth.origin,live.mouth.axis);
    else if(cast.key==='lash'||((cast.key==='return'||cast.key==='converge')&&trace&&now<=trace.until&&Math.hypot(pilot.x-trace.x,pilot.z-trace.z)<6.8)){
      const band=skyBodyBeatBand(cast.key,form,cast.side,k);
      const points=cast.key==='lash'?live.path[band.name]:restrictSkyContact(live.path[band.name],trace?.points[band.index]??null);
      const d=resolveSkyBodyContact(arena,points,cast.hit,now,cast.key==='lash'?28:cast.key==='converge'?56:39);
      if(d!==null){
       cast.hit.add(d);wounds.push({move:cast.key,id:d,phase:tick.u});chargeSteps.push(arena.overdrive01);
       if(cast.key==='return'){
        const stock=arena.drones.find(e=>e.id===d)!;
        const center:[number,number,number]=[stock.x,stock.y,stock.z];
        const point=points.reduce((min,p)=>Math.hypot(p[0]-center[0],p[1]-center[1],p[2]-center[2])<
          Math.hypot(min[0]-center[0],min[1]-center[1],min[2]-center[2])?p:min,points[0]);
        const body=live.hull.filter(b=>Number.isFinite(b.min[0]));
        const fit={now:now+.18,aspect:9/16,manual:false,reduced:false,enabled:true,
          eye:[pilot.x-3,lift+4,pilot.z+8] as SkyPoint,baseline:[pilot.x,lift+2.4,pilot.z] as SkyPoint,
          body,hit:{time:now,form,center,closest:point,radius:stock.radius}};
        const view=sampleSkyContactCamera(fit)!;
        assert.ok(view,'ordinary real T hit must have an admissible portrait framing cue');
        const cam=new PerspectiveCamera(view.fov,9/16,.05,100);
        cam.position.fromArray(view.position);cam.lookAt(new Vector3(...view.target));cam.updateMatrixWorld(true);
        const supported=(x:number,y:number,z:number)=>{
          const a=new Vector3(x,y,z).project(cam);
          return Math.abs(a.x)<.91&&Math.abs(a.y)<.91&&a.z>-1&&a.z<1;
        };
        cameraWitnesses.push({id:d,fov:view.fov,
          bodySupported:body.every(b=>b.min.every(Number.isFinite)&&[b.min[0],b.max[0]].every(x=>
           [b.min[1],b.max[1]].every(y=>[b.min[2],b.max[2]].every(z=>supported(x,y,z)))))
           &&supported(...center)&&supported(...point),
          manualNeutral:sampleSkyContactCamera({...fit,manual:true})===null,
          reducedNeutral:sampleSkyContactCamera({...fit,reduced:true})===null,
          emptyNeutral:sampleSkyContactCamera({...fit,hit:null})===null,
          expiredNeutral:sampleSkyContactCamera({...fit,now:now+.95})===null,
          easeOut:(sampleSkyContactCamera({...fit,now:now+.86})?.weight??1)<view.weight*.2});
       }
      }
      if(cast.key==='return'&&k===2||cast.key==='converge'&&k===1)trace=null;
    }
   }
   if(cast&&tick?.done){
    if(flight&&(cast.key==='raise'||cast.key==='lower'))level=clamp(level+(cast.key==='raise'?.63:-.63),.36,3.72);
    cast=null;
   }
   if(frame>=0){
    if(pulse){
     const d=advanceSkyMouthPulse(arena,pulse,tStep,now);
     if(d!==null)wounds.push({move:'breath',id:d,phase:0});
     if(pulse.life<=0)pulse=null;
    }
    stepCombatArena(arena,tStep,now,pilot.x,lift,pilot.z,false,flight,pilot.yaw,pilot.z,
      false,undefined,false,undefined,undefined,undefined,undefined,undefined,live.hull.filter(b=>Number.isFinite(b.min[0])));
   }
  }
  return {accepted,rejections,wounds,charge:arena.overdrive01,chargeSteps,cameraWitnesses};
 }finally{rig.dispose();}
}

test('ordinary airborne SkyDragon mouth: stock Beast and Robot positives, precisely changed UI angles miss',()=>{
 const beast=(pitch:number):Input[]=>[{at:0,turn:1},{at:8/60,turn:0},{at:.8,key:'breath',aim:-8,pitch}];
 const robot=(pitch:number,aim:number):Input[]=>[{at:0,turn:1},{at:.55,turn:0},{at:.8,key:'breath',aim,pitch}];
 assert.equal(ordinaryFlight('beast',beast(12),1.9).wounds[0]?.id,3);
 assert.equal(ordinaryFlight('beast',beast(18),1.9).wounds.length,0);
 assert.equal(ordinaryFlight('robot',robot(-3,-24),1.9).wounds[0]?.id,2);
 assert.equal(ordinaryFlight('robot',robot(-3,-16),1.9).wounds.length,0);
});

test('ordinary SkyDragon R/T needs a real turn and the right side, positive and negative in both forms',()=>{
 const beast=(selected:boolean):Input[]=>[
  {at:0,turn:-1}, ...(selected?[{at:1.86,turn:1}]:[]),
  {at:selected?1.88333:1.86,turn:0},{at:1.98,key:'survey'},{at:3.36,key:'return'}
 ];
 const robot=(steered:boolean):Input[]=>[
  ...(steered?[{at:0,turn:1},{at:.45,turn:0}]:[]),
  {at:.47,key:'survey'},{at:1.84,key:'return'}
 ];
 const beastHit=ordinaryFlight('beast',beast(true),4.88);
 assert.deepEqual(beastHit.wounds,[{move:'return',id:3,phase:.74}]);
 assert.deepEqual(ordinaryFlight('beast',beast(false),4.88).wounds,[]);
 const robotHit=ordinaryFlight('robot',robot(true),3.54);
 assert.deepEqual(robotHit.wounds,[{move:'return',id:2,phase:.40}]);
 const negative=ordinaryFlight('robot',robot(false),3.54);
 assert.deepEqual(negative.wounds,[]);
 assert.deepEqual(negative.cameraWitnesses,[]);
 for(const [proof,id] of [[beastHit,3],[robotHit,2]] as const){
  assert.deepEqual(proof.cameraWitnesses,[{id,fov:45,bodySupported:true,manualNeutral:true,
    reducedNeutral:true,emptyNeutral:true,expiredNeutral:true,easeOut:true}]);
 }
});


test('ordinary signed X hits by a real chosen hook in both air and ground, or by the Beast tail',()=>{
 const stinger:Input[]=[{at:0,turn:-1},{at:1.86,turn:1},{at:1.88333,turn:0},{at:1.98,key:'lash'}];
 const hook:Input[]=[{at:0,turn:1},{at:.45,turn:0},{at:.47,key:'lash'}];
 assert.deepEqual(ordinaryFlight('beast',stinger,2.9).wounds,[{move:'lash',id:3,phase:.56}]);
 assert.deepEqual(ordinaryFlight('robot',hook,1.4).wounds,[{move:'lash',id:2,phase:.56}]);
 assert.deepEqual(ordinaryFlight('robot',hook,1.4,false).wounds,[{move:'lash',id:1,phase:.56}]);
 const wrong:Input[]=[{at:.47,key:'lash'}];
 assert.deepEqual(ordinaryFlight('robot',wrong,1.4).wounds,[]);
});


test('stock-beast chase earns overdrive only through real confirmed contacts and spends it once',()=>{
 const result=ordinaryFlight('beast',[
  {at:0,turn:-1},{at:1.86,turn:1},{at:1.88333,turn:0},
  {at:1.98,key:'lash'},{at:3.23,key:'lash'},{at:4.48,key:'lash'},{at:5.73,key:'lash'},
  {at:9.48,key:'survey'},{at:10.86,key:'converge'},
 ],12.34);
 assert.deepEqual(result.chargeSteps.slice(0,4),[39,67,81,100]);
 assert.ok(result.accepted.includes('converge'));
 assert.equal(result.charge,0);
 assert.equal(result.wounds.filter(v=>v.move==='converge').length,0,
   'A valid spent action is not an automatic hit when the former target is already gone.');
});
