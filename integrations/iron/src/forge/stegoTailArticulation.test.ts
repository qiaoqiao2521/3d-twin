import assert from 'node:assert/strict';
import {test} from 'node:test';
import {PerspectiveCamera,Vector3} from 'three';
import {advanceStegoCast,STEGO_BEATS,sampleStegoArticulation} from './stegoTailArticulation';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {createCombatArenaState,resetCombatArena,resolveSignatureCombat,stepCombatArena} from '../engine/cybertronCombatEngine';
import {sampleStegoSweepCamera} from '../engine/stegoSweepCamera';
import type {SignatureActor} from '../engine/signatureTargeting';

const actor:SignatureActor={x:0,y:1.65,z:0,yaw:0,speed:0,form:'vehicle',swim:false};
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:1,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:.016};
test('Stego real low flank is reachable on ordinary arena R and T and form gates clear',()=>{
  const rig=createCybertronForge514Rig(true,1,'j_stegosaurus');
  try{
    const state=createCombatArenaState();resetCombatArena(state,0,0,false,true);
    const stock=createCombatArenaState();resetCombatArena(stock,0,0);
    assert.deepEqual(state.drones.slice(0,2),stock.drones.slice(0,2));
    assert.ok(state.drones[2].z<0&&stock.drones[2].z>0);
    assert.equal(state.drones[2].orbitRadius,stock.drones[2].orbitRadius);
    const sample=(slot:'R'|'T',u:number,time:number)=>{
      for(let i=0;i<15;i++)rig.update(0,{...dyn,elapsedSec:time,signatureArticulation:sampleStegoArticulation(slot,u)});
      return rig.getStegoTailSpans();
    };
    let time=0;
    const solve=(slot:'R'|'T',duration:number,expect:string[])=>{
      const hitIds=new Set<number>(), beats:string[]=[];
      let mask=0,elapsed=.001;
      for(let i=0;i<12;i++){
        const tick=advanceStegoCast(elapsed,.4,duration,slot,mask);elapsed=tick.elapsedSec;
        if(tick.phase>=1)break;
        time+=.25;
        for(let j=0;j<5;j++)stepCombatArena(state,.05,time+j*.05,0,0,0,false,false,0,0,true);
        const spans=sample(slot,tick.phase,time);
        assert.equal(spans.length,4);
        if(!tick.beat)continue;
        beats.push(tick.beat);mask|=tick.bit;
        const hit=resolveSignatureCombat(state,'j_stegosaurus',slot,actor,undefined,undefined,{spans,beat:tick.beat,alreadyHit:hitIds});
        assert.deepEqual(hit.ids,tick.beat==='right'?[]:[state.drones[2].id]);
        hit.ids.forEach(id=>hitIds.add(id));
      }
      assert.deepEqual(beats,expect);
    };
    solve('R',1.38,['whip']);
    solve('T',2.55,['left','right']);
    for(const mode of [{...actor,flight:true},{...actor,swim:true},{...actor,transforming:true},{...actor,form:'robot' as const}]) {
      const spans=sample('R',.56,3);
      assert.equal(resolveSignatureCombat(state,'j_stegosaurus','R',mode,undefined,undefined,{spans,beat:'whip'}).accepted,false);
    }
    const living=createCombatArenaState();resetCombatArena(living,0,0,false,true);
    const start=living.drones[2].z;
    stepCombatArena(living,.10,time,0,0,0,false,false);
    assert.ok(living.drones[2].z>start&&living.drones[2].z<0,'restoration has no teleport');
    for(let i=1;i<15;i++)stepCombatArena(living,.10,time+i*.10,0,0,0,false,false);
    assert.ok(living.drones[2].z>0,'leaving this role smoothly restores the original formation target');
    rig.update(1,dyn);
    assert.deepEqual(rig.getStegoTailSpans(),[]);
    assert.equal(rig.auditConservation().totalParts,2480);
  } finally {rig.dispose();}
});

test('Stego opposite tail stroke and portrait camera recover with no invalid fallback',()=>{
  const rig=createCybertronForge514Rig(true,1,'j_stegosaurus');
  try{
    let left=0,right=0;
    for(const phase of [0,.24,STEGO_BEATS.left,.56,STEGO_BEATS.right,.9,1]){
      for(let i=0;i<25;i++)rig.update(0,{...dyn,signatureArticulation:sampleStegoArticulation('T',phase)});
      const spans=rig.getStegoTailSpans();
      const input={actor,spans,aspect:9/16};
      const base=sampleStegoSweepCamera(input)!;
      const fit=sampleStegoSweepCamera({...input,phase})!;
      if(phase===0||phase===1)assert.deepEqual(fit,base);
      if(phase===STEGO_BEATS.left)left=spans.reduce((a,s)=>a+s.b[0],0)/4;
      if(phase===STEGO_BEATS.right)right=spans.reduce((a,s)=>a+s.b[0],0)/4;
      assert.deepEqual(sampleStegoSweepCamera({...input,phase,reducedMotion:true}),base);
      assert.equal(sampleStegoSweepCamera({...input,phase,manual:true}),null);
      assert.equal(sampleStegoSweepCamera({...input,phase,actor:{...actor,form:'robot'}}),null);
      const camera=new PerspectiveCamera(fit.fov,9/16,.12,200);
      camera.position.fromArray(fit.position);camera.lookAt(new Vector3().fromArray(fit.target));camera.updateMatrixWorld(true);
      for(const point of [...spans.flatMap(s=>[s.a,s.b]),[0,1.55,2.85],[0,3.9,-.25]]){
        const q=new Vector3().fromArray(point).project(camera);
        assert.ok(Math.abs(q.x)<.88&&Math.abs(q.y)<.83,JSON.stringify({phase,q}));
      }
    }
    assert.ok(left<-.75&&right>1.2);
  } finally {rig.dispose();}
});
