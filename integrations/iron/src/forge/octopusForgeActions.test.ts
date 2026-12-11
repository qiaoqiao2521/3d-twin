import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Group} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {octopusCombatShortcut,advanceOctopusForgeMove,chooseOctopusSlipSide,sampleOctopusCinematic,OCTOPUS_FORGE_TIME,initialOctopusSwim,pulseOctopusSwim,stepOctopusSwim,sampleOctopusForgeMove,sampleOctopusSwim,octopusMoveGate} from './octopusForgeActions';
import {sampleSignatureArticulation} from './signatureArticulation';
import {createCombatArenaState,resetCombatArena,stepCombatArena,resolveOctopusCupScrape,resolveOctopusPressureCone,octopusSonarCell,resolveOctopusSonar,octopusGyreCell,spendOctopusGyreCharge,bendOctopusGyreBolts} from '../engine/cybertronCombatEngine';
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:1,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};

test('octopus buoyancy, counterthrust and siphon lunge have distinct translation; dry and transforming casts never use fallback',()=>{
  for(const form of ['vehicle','robot'] as const){
    const j=sampleOctopusForgeMove('buoy',.52,form);
    const g=sampleOctopusForgeMove('purge',.52,form);
    const v=sampleOctopusForgeMove('jet',.52,form);
    assert.ok(j.lift>1.2&&j.travel===0&&j.articulation.swell>.5);
    assert.ok(g.lift<0&&g.travel<-.8&&g.articulation.siphon===-1&&g.articulation.front>0);
    assert.ok(v.travel>1.5&&v.articulation.front<-.8&&v.articulation.rear<-1);
    assert.ok(sampleOctopusForgeMove('jet',1,form).travel>4.5);
    assert.ok(sampleOctopusForgeMove('purge',1,form).travel<-2.2);
    assert.equal(sampleOctopusForgeMove('buoy',1,form).lift,0);
  }
  assert.match(octopusMoveGate(false,false,false)!,/深海/);
  assert.match(octopusMoveGate(true,true,false)!,/变形/);
  assert.match(octopusMoveGate(true,false,true)!,/巡游/);
  assert.equal(octopusMoveGate(true,false,false),null);
});

test('both actual octopus rigs articulate independent front arms and rear support, then release to neutral',()=>{
  for(const form of ['vehicle','robot'] as const){
    const p=form==='vehicle'?0:1, rig=createCybertronForge514Rig(true,p,'m_octopus');
    try{
      const render=(move:'buoy'|'purge'|'jet',u:number)=>{
        for(let n=0;n<60;n++)rig.update(p,{...dyn,signatureArticulation:sampleOctopusForgeMove(move,u,form).articulation});
        return rig.getOctopusContactPaths(true).map(a=>a.points.at(-1)!);
      };
      const neutral=render('buoy',0),j=render('buoy',.52),g=render('purge',.52),v=render('jet',.52);
      assert.equal(neutral.length,8);
      assert.ok(Math.abs(j[0][0])>Math.abs(neutral[0][0])+.30);
      assert.ok(Math.abs(g[0][0])>Math.abs(v[0][0])+1);
      assert.ok(v[4][1]>neutral[4][1]+.25);
      const end=render('jet',1);
      for(let i=0;i<8;i++)assert.ok(Math.hypot(...end[i].map((value,k)=>value-neutral[i][k]))<.15,JSON.stringify({form,i,from:neutral[i],to:end[i]}));
      // Existing R/T uses the dedicated previous sampler and eligibility rather than the new flight movements.
      const steady=sampleSignatureArticulation('m_octopus','T',.63);
      assert.ok('curl' in steady&&steady.curl>.8&& !('move' in steady));
    } finally {rig.dispose();}
  }
});

test('octopus L permits signed water travel; B is a neutral-only vertical pulse with no inherited boost or residual drift',()=>{
  let s=initialOctopusSwim();
  assert.equal(pulseOctopusSwim(s,false,0),s);
  assert.equal(pulseOctopusSwim(s,true,1),s);
  let z=0;
  for(let n=0;n<75;n++){const t=stepOctopusSwim(s,true,1,1/60);s=t;z+=t.travel;}
  assert.ok(z>4&&s.lift>.65);
  s=pulseOctopusSwim(s,true,0);
  let peak=0;
  for(let n=0;n<40;n++){
    const t=stepOctopusSwim(s,true,1,1/60);s=t;
    assert.equal(t.travel,0,'no translation during the vertical pulse even if throttle is pressed again');
    peak=Math.max(peak,t.lift);
  }
  assert.ok(peak>1.35);
  let dz=0;
  for(let n=0;n<80;n++){const t=stepOctopusSwim(s,true,-1,1/60);s=t;dz+=t.travel;}
  assert.ok(dz<-4);
  assert.ok(sampleOctopusSwim(stepOctopusSwim(s,true,-1,.016),'robot',1).pitch<0);
  for(let n=0;n<120;n++){const t=stepOctopusSwim(s,false,1,1/60);s=t;assert.equal(t.travel,0);}
  assert.ok(s.lift<.02&&Math.abs(s.speed)<.02&&s.pulse===0);
});


test('octopus new authored contact beats survive frame skips exactly once, with genuine dry and humanoid gates',()=>{
  assert.equal(octopusCombatShortcut('cybertron_forge_514','m_octopus',true,'KeyV'),null);
  assert.equal(octopusCombatShortcut('cybertron_forge_514','m_octopus',true,'KeyU'),'slip');
  assert.equal(octopusCombatShortcut('cybertron_forge_514','m_octopus',true,'KeyO'),'gyre');
  assert.equal(octopusCombatShortcut('cybertron_forge_514','m_octopus',false,'KeyO'),null);
  assert.equal(octopusCombatShortcut('cybertron_forge_514','j_stegosaurus',true,'KeyO'),null);
  for(const move of ['scrape','pressure','sonar'] as const){
    const phase=move==='pressure'?.61:.56,time=OCTOPUS_FORGE_TIME[move]*phase;
    const one=advanceOctopusForgeMove(time-.07,.4,move,false);
    assert.deepEqual(one,{clock:time,u:phase,contact:true});
    assert.equal(advanceOctopusForgeMove(one.clock,.4,move,true).contact,false);
  }
  assert.match(octopusMoveGate(true,false,false,'pressure','vehicle')!,/海皇/);
  assert.equal(octopusMoveGate(true,false,false,'pressure','robot'),null);
});

test('octopus X uses actual six cup bezels against a stock wing in both forms; separated sources miss',()=>{
  const dt=1/60;
  for(const form of ['vehicle','robot'] as const){
    const p=form==='vehicle'?0:1,rig=createCybertronForge514Rig(true,p,'m_octopus'),root=new Group();root.add(rig.root);
    try{
      const state=createCombatArenaState();resetCombatArena(state,0,0,false);
      for(let n=0;n<Math.ceil(1.35/dt);n++)stepCombatArena(state,dt,n*dt,0,0,0,false,false);
      const sample=sampleOctopusForgeMove('scrape',.56,form);root.position.z=sample.travel;
      rig.update(p,{...dyn,elapsedSec:1.35,signatureArticulation:sample.articulation});
      const cups=rig.getOctopusForgeCups(),stock=state.drones.find(d=>d.id===3)!;
      const hp=stock.hp, wings=[stock.parts.left_wing.integrity,stock.parts.right_wing.integrity];
      assert.equal(cups.length,6);
      assert.equal(resolveOctopusCupScrape(state,[]),null);
      assert.equal(resolveOctopusCupScrape(state,cups.map(c=>({...c,point:[c.point[0],c.point[1]+2,c.point[2]]}))),null);
      const hit=resolveOctopusCupScrape(state,cups);
      assert.equal(hit?.id,3);
      assert.ok(hit.part==='left_wing'||hit.part==='right_wing');
      assert.equal(wings[0]+wings[1]-stock.parts.left_wing.integrity-stock.parts.right_wing.integrity,36);
      assert.equal(stock.hp,hp);
    }finally{rig.dispose();}
  }
});

test('octopus F robot basal tube uses measured local aim: stock shield loss only, behind/far/missing axis/no shield do not hit',()=>{
  const rig=createCybertronForge514Rig(true,1,'m_octopus');
  try{
    const state=createCombatArenaState();resetCombatArena(state,0,0,false);
    const dt=1/60;
    for(let n=0;n<Math.ceil(1.05/dt);n++)stepCombatArena(state,dt,n*dt,0,0,0,false,false);
    const target=state.drones.find(d=>d.id===1)!,hp=target.hp;
    const sample=sampleOctopusForgeMove('pressure',.61,'robot');
    // The real in-game integer slider values, reachable without lock assistance.
    sample.articulation.aim=[-41*Math.PI/180,34*Math.PI/180];
    for(let n=0;n<30;n++)rig.update(1,{...dyn,elapsedSec:1.05,signatureArticulation:sample.articulation});
    const pipe=rig.getOctopusPressureNozzle()!;
    assert.ok(pipe.origin[1]>2&&pipe.origin[1]<2.4&&pipe.axis[0]<-.48&&pipe.axis[2]>.60);
    assert.deepEqual(resolveOctopusPressureCone(state,pipe.origin,[0,0,0]),[]);
    assert.deepEqual(resolveOctopusPressureCone(state,pipe.origin,[0,0,-1]),[]);
    assert.deepEqual(resolveOctopusPressureCone(state,[pipe.origin[0],pipe.origin[1],pipe.origin[2]-10],pipe.axis),[]);
    assert.deepEqual(resolveOctopusPressureCone(state,pipe.origin,pipe.axis),[1]);
    assert.equal(target.shield,0);assert.equal(target.hp,hp);
    assert.deepEqual(resolveOctopusPressureCone(state,pipe.origin,pipe.axis),[]);
  }finally{rig.dispose();}
});


test('octopus U only avoids stock fire through actual lateral position, and a late attempt can still be hit',()=>{
  const simulate=(start:number)=>{
    const state=createCombatArenaState();resetCombatArena(state,0,0,false);
    let side:-1|1=1,offset=0;
    const dt=1/60;
    for(let n=0;n<193;n++){
      const t=n*dt;
      if(t>=start&&t-dt<start)side=chooseOctopusSlipSide(0,0,state.bolts);
      if(t>=start)offset=sampleOctopusForgeMove('slip',(t-start)/1.10,'vehicle',false,side).lateral??0;
      stepCombatArena(state,dt,t,offset,0,0,false,false);
    }
    assert.equal(state.parryCount,0);assert.equal(state.perfectDodges,0);
    return state.playerShield;
  };
  assert.equal(simulate(Infinity),90);
  assert.equal(simulate(2.47),100);
  assert.equal(simulate(2.62),90);
  assert.equal(chooseOctopusSlipSide(4.8,0,[]),-1);
});

test('octopus Q actual fins delay one stock enemy in each form; no fins and turned-away corridor cannot act',()=>{
  const dt=1/60;
  for(const form of ['vehicle','robot'] as const){
    const p=form==='robot'?1:0,rig=createCybertronForge514Rig(true,p,'m_octopus');
    try {
      const state=createCombatArenaState();resetCombatArena(state,0,0,false);
      const yaw=0,start=.72;
      rig.root.rotation.y=yaw;
      for(let i=0;i<107;i++){
        const t=i*dt;
        if(t>=start)rig.update(p,{...dyn,elapsedSec:t,
          signatureArticulation:sampleOctopusForgeMove('sonar',(t-start)/1.88,form).articulation});
        stepCombatArena(state,dt,t,0,0,0,false,false);
      }
      rig.update(p,{...dyn,elapsedSec:107*dt,signatureArticulation:sampleOctopusForgeMove('sonar',.56,form).articulation});
      const fins=rig.getOctopusFlowSources('sonar'),expected=3;
      const target=state.drones.find(d=>d.id===expected)!,hp=target.hp,shield=target.shield;
      assert.equal(fins.length,2);
      assert.deepEqual(resolveOctopusSonar(state,octopusSonarCell([],yaw)),[]);
      assert.deepEqual(resolveOctopusSonar(state,octopusSonarCell(fins,yaw+Math.PI)),[]);
      assert.deepEqual(resolveOctopusSonar(state,octopusSonarCell(fins,yaw)),[expected]);
      assert.equal(target.fireCooldownSec,1.6);assert.equal(target.hp,hp);assert.equal(target.shield,shield);
    }finally{rig.dispose();}
  }
});

test('octopus O needs 100 percent charge; measured twin outlets turn a real hostile bolt once, preserving velocity norm and damage',()=>{
  const dt=1/60;
  for(const form of ['vehicle','robot'] as const){
    const p=form==='robot'?1:0,rig=createCybertronForge514Rig(true,p,'m_octopus');
    try {
      const state=createCombatArenaState();resetCombatArena(state,0,0,false);state.overdrive01=99;
      assert.equal(spendOctopusGyreCharge(state),false);state.overdrive01=100;
      assert.equal(spendOctopusGyreCharge(state),true);assert.equal(state.overdrive01,0);
      const touched=new Set<number>();let seen=false;
      for(let i=0;i<217;i++){
        const t=i*dt,e=t-(form==='robot'?.72:1.05);
        if(e>=0)rig.update(p,{...dyn,elapsedSec:t,signatureArticulation:sampleOctopusForgeMove('gyre',e/2.85,form).articulation});
        if(e>=.65&&e<=2.2){
          const mouths=rig.getOctopusFlowSources('gyre'),center=octopusGyreCell(mouths,0)!;
          const boltId=form==='robot'?4:5;
          const b=state.bolts.find(b=>b.active&&b.id===boltId)!;
          if(b&&!touched.has(b.id)){
            const speed=Math.hypot(b.vx,b.vy,b.vz),old=b.vx,damage=b.damage;
            assert.deepEqual(bendOctopusGyreBolts(state,[center[0]+15,center[1],center[2]],new Set(),dt),[]);
            if(bendOctopusGyreBolts(state,center,touched,dt).includes(boltId)){
              assert.notEqual(b.vx,old);
              assert.ok(Math.abs(Math.hypot(b.vx,b.vy,b.vz)-speed)<1e-6);
              assert.equal(b.damage,damage);assert.ok(b.active&&b.vz<0);
              assert.deepEqual(bendOctopusGyreBolts(state,center,touched,dt),[]);
              seen=true;
            }
          }
        }
        stepCombatArena(state,dt,t,0,0,0,false,false);
      }
      assert.ok(seen);
    }finally{rig.dispose();}
  }
});

test('octopus C is native noncombat playback with continuous travel and exact neutral/form handback',()=>{
  for(const form of ['vehicle','robot'] as const){
    const j=sampleOctopusCinematic(.89,form),v=sampleOctopusCinematic(2.56,form),g=sampleOctopusCinematic(3.99,form);
    assert.deepEqual([j.move,v.move,g.move],['buoy','jet','purge']);
    assert.ok(j.lift>1&&j.travel===0&&v.travel>1&&g.travel>2);
    const times=[1.76,3.30,4.69];
    for(const t of times){
      assert.ok(Math.abs(sampleOctopusCinematic(t-.0001,form).travel-sampleOctopusCinematic(t+.0001,form).travel)<.003);
    }
    const reset=sampleOctopusCinematic(6,form);
    assert.ok(reset.done&&Math.abs(reset.travel)<1e-8&& reset.articulation.form===form);
  }
});
