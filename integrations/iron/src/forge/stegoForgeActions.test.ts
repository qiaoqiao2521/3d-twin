import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Group} from 'three';
import {applyStegoForgeMovePart,advanceStegoForgeMove,sampleStegoForgeMove,initialStegoFlight,stepStegoFlight,boostStegoFlight,sampleStegoSustainFlight,shouldDispatchLegacyGuardV,shouldDispatchStegoGuardKey,stegoForgeMoveGate,stegoGroundingCorrection} from './stegoForgeActions';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {buildStegosaurus2480Blueprints} from './jurassicTenBlueprints';
import {createCombatArenaState,resetCombatArena,resolveStegoGroundContact,resolveStegoPacket,resolveStegoTachi,stepCombatArena,takeStegoMirrorBolt,absorbStegoBucklerBolt,projectStegoLattice,resolveStegoLattice,spendStegoLatticeCharge} from '../engine/cybertronCombatEngine';

const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:1,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};
test('Stego consumes V only for the glide; U is guarded role key and robot-only action gates cannot auto-transform',()=>{
  assert.equal(shouldDispatchLegacyGuardV('cybertron_forge_514','j_stegosaurus',true),false);
  assert.equal(shouldDispatchLegacyGuardV('cybertron_forge_514','m_crab',true),true);
  assert.equal(shouldDispatchLegacyGuardV('transformium_glb','j_stegosaurus',true),true);
  assert.equal(shouldDispatchStegoGuardKey('cybertron_forge_514','j_stegosaurus',true,'KeyV'),false);
  assert.equal(shouldDispatchStegoGuardKey('cybertron_forge_514','j_stegosaurus',true,'KeyU'),true);
  for(const robotOnly of ['glide','tachi','rail','mirror'] as const) {
    assert.ok(stegoForgeMoveGate(robotOnly,'vehicle',false,false));
    assert.equal(stegoForgeMoveGate(robotOnly,'robot',false,false),null);
    assert.ok(stegoForgeMoveGate(robotOnly,'robot',true,false));
    assert.ok(stegoForgeMoveGate(robotOnly,'robot',false,true));
  }
});

test('Stego J travels low, V covers longer airborne travel and G has two grounded real support contacts instead',()=>{
  for(const form of ['vehicle','robot'] as const) {
    const rig=createCybertronForge514Rig(true,1,'j_stegosaurus');
    const pivot=new Group();pivot.add(rig.root);
    try{
      const gait=(p:number,pose:ReturnType<typeof sampleStegoForgeMove>,elapsedSec:number)=>{
        pivot.position.set(0,pose.lift,pose.travel);pivot.rotation.x=pose.rootPitch;
        rig.update(p,{...dyn,elapsedSec,signatureArticulation:pose.articulation});
      };
      const j=sampleStegoForgeMove('vault',.50,form);
      const v=sampleStegoForgeMove('glide',.50,'robot');
      assert.ok(j.lift>.8&&j.travel>1&&j.travel<2);
      assert.ok(v.lift>1.4&&v.travel>j.travel&&v.articulation.halo>.8);
      assert.equal(sampleStegoForgeMove('glide',1,'robot').travel,4.45);
      assert.equal(sampleStegoForgeMove('vault',1,form).lift,0);
      let elapsed=0,mask=0,landings:readonly number[][]=[];
      const state=createCombatArenaState();resetCombatArena(state,0,0,false,true);
      const damage=new Set<number>();
      for(let i=0;i<108;i++) {
        const tick=advanceStegoForgeMove(elapsed,1/60,'drop',mask);elapsed=tick.elapsed;mask|=tick.bit;
        const frame=sampleStegoForgeMove('drop',tick.u,form);
        assert.equal(frame.travel,0);
        gait(form==='robot'?1:0,frame,elapsed);
        if(tick.contact==='fore'||tick.contact==='hind') {
          pivot.position.y+=stegoGroundingCorrection([...rig.getStegoFootOrigins('fore'),...rig.getStegoFootOrigins('hind')]);
          const landed=rig.getStegoFootOrigins(tick.contact);
          assert.ok(landed.some(p=>p[1]>=-.06&&p[1]<=.115),JSON.stringify({form,tick,landed}));
          landings=[...landings,landed[0]];
          const result=resolveStegoGroundContact(state,landed,damage,tick.contact==='hind');
          result.forEach(id=>damage.add(id));
        }
        stepCombatArena(state,1/60,elapsed,0,0,0,false,false,0,0,true);
        if(tick.u>=1)break;
      }
      assert.equal(landings.length,2);
      assert.ok(Math.hypot(landings[0][0]-landings[1][0],landings[0][2]-landings[1][2])>1.1);
      if(form==='vehicle')assert.deepEqual([...damage],[state.drones[2].id]);
      assert.deepEqual(resolveStegoGroundContact(state,[[0,.8,-3.5]],new Set(),true),[]);
    } finally{rig.dispose();}
  }
});

test('Stego X is one measured blade stroke; actual blade hits stock turret and locked F comes off a different named fixture',()=>{
  const rig=createCybertronForge514Rig(true,1,'j_stegosaurus');
  try{
    const state=createCombatArenaState();resetCombatArena(state,0,0,false,true);
    for(let i=0;i<62;i++){
      rig.update(1,{...dyn,elapsedSec:i/60,signatureArticulation:sampleStegoForgeMove('tachi',.53*i/61,'robot').articulation});
      stepCombatArena(state,1/60,i/60,0,0,0,false,false,0,0,true);
    }
    const path=rig.getStegoTachiPath(),grip=rig.getStegoTachiGrip();
    assert.equal(path.length,3);assert.equal(grip.length,3);
    assert.ok(grip.slice(1).some(p=>Math.hypot(...p.map((v,k)=>v-grip[0][k]))<.54),JSON.stringify(grip));
    assert.equal(resolveStegoTachi(state,path,0),state.drones[1].id,JSON.stringify({path,drones:state.drones.map(d=>[d.x,d.y,d.z])}));
    assert.equal(resolveStegoTachi(state,[],0),null);
    let elapsed=0,mask=0,hits=0;
    for(let i=0;i<8;i++){
      const beat=advanceStegoForgeMove(elapsed,.42,'tachi',mask);elapsed=beat.elapsed;
      if(beat.contact){assert.equal(beat.contact,'blade');assert.equal(beat.u,.53);mask|=beat.bit;hits++;}
    }
    assert.equal(hits,1);
    for(let i=0;i<20;i++)rig.update(1,{...dyn,signatureArticulation:sampleStegoForgeMove('rail',.61,'robot').articulation});
    const muzzle=rig.getStegoForgeAnchor('rail'),mirror=rig.getStegoForgeAnchor('mirror');
    assert.ok(muzzle&&mirror&&Math.hypot(...muzzle.map((v,i)=>v-mirror[i]))>1);
    const target=state.drones[0];
    const middle=muzzle.map((v,i)=>v+([target.x,target.y,target.z][i]-v)*.28) as [number,number,number];
    assert.equal(resolveStegoPacket(state,muzzle,middle,false),null,'short early flight cannot pre-hit lock');
    assert.equal(resolveStegoPacket(state,middle,[target.x,target.y,target.z],false),target.id);
  } finally{rig.dispose();}
});

test('Stego Q reflects only a physically approaching staged shot from the real chest mirror, never a distant or rear bolt',()=>{
  const rig=createCybertronForge514Rig(true,1,'j_stegosaurus');
  try{
    const state=createCombatArenaState();resetCombatArena(state,0,0,false,true);
    for(let i=0;i<20;i++)rig.update(1,{...dyn,signatureArticulation:sampleStegoForgeMove('mirror',.55,'robot').articulation});
    const p=rig.getStegoForgeAnchor('mirror')!;
    assert.ok(p[2]>.95,JSON.stringify(p));
    const bolt=(id:number,x:number,y:number,z:number,vz:number)=>({id,x,y,z,active:true,vx:0,vy:0,vz,lifeSec:0,maxLifeSec:1,damage:25});
    state.bolts.push(bolt(1,p[0],p[1],p[2]-1,20),bolt(2,p[0]+3,p[1],p[2]+1,-20));
    assert.equal(takeStegoMirrorBolt(state,p,0,.042),null);
    state.bolts.push(bolt(3,p[0]+.1,p[1],p[2]+1.2,-20));
    const traced=takeStegoMirrorBolt(state,p,0,.041)!;
    assert.equal(traced.id,3);assert.equal(traced.direction[2],20);
    assert.equal(state.bolts[2].active,false);
    assert.equal(takeStegoMirrorBolt(state,p,0,.041),null);
  } finally{rig.dispose();}
});

test('Stego Guard absorbs at the actual armor in both forms without Q reflection or pooled parry damage',()=>{
  for(const form of ['vehicle','robot'] as const){
    const rig=createCybertronForge514Rig(true,1,'j_stegosaurus');
    try{
      for(let i=0;i<20;i++)rig.update(form==='robot'?1:0,{...dyn,signatureArticulation:sampleStegoForgeMove('buckler',.43,form).articulation});
      const armor=rig.getStegoBucklerSpan();
      assert.equal(armor.length,2);
      const [a,b]=armor, mid=a.map((v,i)=>(v+b[i])*.5);
      const state=createCombatArenaState();resetCombatArena(state,0,0,false,true);
      state.playerShield-=25;
      const shield=state.playerShield,hp=state.drones[0].hp;
      const bolt=(id:number,x:number,z:number,vz:number)=>({id,x,z,y:mid[1],vx:0,vy:0,vz,active:true,lifeSec:0,maxLifeSec:1,damage:25});
      state.bolts.push(bolt(1,mid[0],mid[2]+.71,18),bolt(2,mid[0]+4,mid[2]+.71,-18));
      assert.equal(absorbStegoBucklerBolt(state,armor,0,.06),null);
      state.bolts.push(bolt(3,mid[0],mid[2]+.71,-18));
      assert.equal(absorbStegoBucklerBolt(state,armor,0,.06),3);
      assert.equal(state.playerShield,shield+8);
      assert.equal(state.drones[0].hp,hp);
      assert.equal(state.bolts[2].active,false);
      assert.equal(absorbStegoBucklerBolt(state,armor,0,.06),null);
    }finally{rig.dispose();}
  }
});

test('Stego Overdrive spends charge for a measured visible grounded triangle; outside, high, and singular fields cannot slow',()=>{
  const rig=createCybertronForge514Rig(true,1,'j_stegosaurus');
  try{
    for(let i=0;i<20;i++)rig.update(1,{...dyn,signatureArticulation:sampleStegoForgeMove('lattice',.47,'robot').articulation});
    const anchors=rig.getStegoLatticeAnchors(),field=projectStegoLattice(anchors,0);
    assert.equal(field.length,3);
    const state=createCombatArenaState();resetCombatArena(state,0,0,false,true);
    assert.equal(spendStegoLatticeCharge(state),false);
    state.overdrive01=100;
    assert.equal(spendStegoLatticeCharge(state),true);assert.equal(state.overdrive01,0);
    const [a,b,c]=field;
    const x=(a[0]+b[0]+c[0])/3,z=(a[2]+b[2]+c[2])/3;
    const [front,high,outside]=state.drones;
    Object.assign(front,{x,z,y:2.45});
    Object.assign(high,{x,z,y:4.3});
    Object.assign(outside,{x:x+12,z,y:2.4});
    const hp=front.hp;
    const affected=resolveStegoLattice(state,field,new Set());
    assert.deepEqual(affected,[front.id]);assert.equal(front.hp,hp);
    assert.equal(state.signatureControl.get(front.id)?.kind,'web');
    assert.deepEqual(resolveStegoLattice(state,[a,a,a],new Set()),[]);
    assert.deepEqual(resolveStegoLattice(state,field,new Set(affected)),[front.id],'stays slowed while actually inside');
  }finally{rig.dispose();}
});

test('Stego O plants a real low two-arm diagonal, unlike Q open-chest and U folded armor',()=>{
  const specs=buildStegosaurus2480Blueprints();
  const part=(name:string)=>specs.find(s=>s.name===name)!;
  const posed=(name:string,move:'lattice'|'mirror'|'buckler',u:number)=>{
    const spec=part(name);
    const [x,y,z]=spec.mechaPos;
    const out={x,y,z,rx:0,ry:0,rz:0};
    assert.ok(applyStegoForgeMovePart(sampleStegoForgeMove(move,u,'robot').articulation,spec,x,y,z,out));
    return [out.x,out.y,out.z];
  };
  const l='StegoSamuraiSodeArm_478',r='StegoSamuraiSodeArm_479';
  const left=posed(l,'lattice',.41),right=posed(r,'lattice',.41);
  const qRight=posed(r,'mirror',.41),uRight=posed(r,'buckler',.41);
  assert.ok(left[0]<-1.8&&right[0]>1.5&&right[1]<left[1]-1,'both existing distal arms open on opposite sides');
  assert.ok(right[0]>qRight[0]+1.2&&right[0]>uRight[0]+2.4&&right[1]<qRight[1]-1);
  for(const [root,tip] of [['StegoSamuraiSodeArm_108',l],['StegoSamuraiSodeArm_109',r]]){
    const rest=Math.hypot(...part(root).mechaPos.map((v,i)=>v-part(tip).mechaPos[i]));
    const braced=Math.hypot(...posed(root,'lattice',.41).map((v,i)=>v-posed(tip,'lattice',.41)[i]));
    assert.ok(Math.abs(braced-rest)<1e-8,'each shoulder chain retains authored length');
    assert.deepEqual(posed(tip,'lattice',1),part(tip).mechaPos);
  }
});

test('Stego O uses a 100-percent seeded charge, then actually slows a stock low drone and expires',()=>{
  const rig=createCybertronForge514Rig(true,1,'j_stegosaurus');
  try {
    const state=createCombatArenaState();resetCombatArena(state,0,0,false,true);
    state.overdrive01=100;
    assert.equal(spendStegoLatticeCharge(state),true);
    const dt=1/60, seen=new Set<number>();
    for(let i=0;i<140;i++){
      const t=i*dt;
      rig.update(1,{...dyn,elapsedSec:t,signatureArticulation:sampleStegoForgeMove('lattice',t/2.45,'robot').articulation});
      if(t>=.63&&t<=1.95)resolveStegoLattice(state,projectStegoLattice(rig.getStegoLatticeAnchors(),0),seen).forEach(id=>seen.add(id));
      stepCombatArena(state,dt,t,0,0,0,false,false,0,0,true);
    }
    assert.deepEqual([...seen],[2]);
    assert.equal(state.signatureControl.has(2),false);
  }finally{rig.dispose();}
});

test('Stego L/B genuine travel vs one-shot V: sustained flight warms up, boost latches once, off lands',()=>{
  let state=initialStegoFlight(),distance=0;
  assert.equal(boostStegoFlight(state,false),state);
  assert.equal(boostStegoFlight(state,true),state);
  for(let i=0;i<80;i++){
    const next=stepStegoFlight(state,true,0,.016);state=next;distance+=next.travel;
  }
  assert.ok(state.lift>1.0&&state.lift<1.3&&state.speed>2.6&&distance>2.75);
  const stable=state,accelerating=boostStegoFlight(stable,true);
  assert.ok(accelerating.boost>0);
  assert.equal(boostStegoFlight(accelerating,true),accelerating);
  state=accelerating;
  for(let i=0;i<30;i++)state=stepStegoFlight(state,true,.75,.016);
  assert.ok(state.lift>stable.lift&&state.speed>stable.speed+2.4);
  const l=sampleStegoSustainFlight(state,1),r=sampleStegoSustainFlight(state,-1);
  assert.ok(l.bank<0&&r.bank>0);assert.equal(l.articulation.move,'sustain');
  assert.equal(sampleStegoForgeMove('glide',1,'robot').articulation.move,'glide');
  let backing=stable,reverse=0;
  for(let i=0;i<160;i++){
    const step=stepStegoFlight(backing,true,-1,.016);backing=step;reverse+=step.travel;
  }
  assert.ok(backing.speed< -1.5&&reverse< -2,'reverse input can leave the forward arena limit');
  for(let i=0;i<160;i++)state=stepStegoFlight(state,false,0,.016);
  assert.ok(state.lift<.001&&state.speed<.001&&state.deployment<.001);
  assert.equal(state.boost,0);
});

test('ordinary first-wave enemy volley is intercepted by live beast/robot armor or reflected by the real robot mirror',()=>{
  for(const [move,form,start,limit] of [
    ['buckler','vehicle',2.1,.72],['buckler','robot',2.1,.72],['mirror','robot',2.4,.87],
  ] as const){
    const rig=createCybertronForge514Rig(true,1,'j_stegosaurus');
    try{
      const state=createCombatArenaState();resetCombatArena(state,0,0,false,true);
      const dt=1/60;let absorbed:number|null=null;
      for(let i=0;i<Math.ceil((start+limit)/dt);i++){
        const now=i*dt,t=now-start;
        if(t>=0)rig.update(form==='robot'?1:0,{...dyn,elapsedSec:now,
          signatureArticulation:sampleStegoForgeMove(move,t/(move==='buckler'?1.06:1.28),form).articulation});
        if(t>=(move==='buckler'?.23:.36)&&t<=limit){
          absorbed=move==='buckler'?absorbStegoBucklerBolt(state,rig.getStegoBucklerSpan(),0,dt)
            : takeStegoMirrorBolt(state,rig.getStegoForgeAnchor('mirror')!,0,dt)?.id??null;
          if(absorbed!==null)break;
        }
        stepCombatArena(state,dt,now,0,0,0,false,false,0,0,true);
      }
      assert.equal(absorbed,4,JSON.stringify({move,form,start,absorbed}));
      assert.equal(state.bolts.find(b=>b.id===absorbed)?.active,false);
    }finally{rig.dispose();}
  }
});
