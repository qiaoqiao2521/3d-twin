import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Group,Vector3} from 'three';
import {createCybertronForge514Rig} from './forgeAssembly514';
import {advanceCrabForgeMove,crabForgeCombatShortcut,crabForgeMoveGate,CRAB_SHUTTER_PLATES,CRAB_FORGE_TIME,sampleCrabCinematic,initialCrabTraverse,lockCrabTraverse,sampleCrabForgeMove,stepCrabTraverse} from './crabForgeActions';
import {sampleCrabArticulation} from './crabSiegeArticulation';
import {createCombatArenaState,resetCombatArena,stepCombatArena,pushCrabWithPalm,
  resolveCrabPinImpact,resolveCrabBreakwater,spendCrabBreakwaterCharge,type CrabDefensiveGeometry} from '../engine/cybertronCombatEngine';
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:1,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60};

test('Crab J/G load distinct shell heights with real six/four named supports and no aerial mode',()=>{
  for(const form of ['vehicle','robot'] as const){
    const p=form==='vehicle'?0:1,rig=createCybertronForge514Rig(true,p,'m_crab');
    try{
      const pose=(move:'jack'|'seabed',u:number)=>{
        for(let i=0;i<50;i++)rig.update(p,{...dyn,signatureArticulation:sampleCrabForgeMove(move,u,form).articulation});
        return new Map(rig.getCrabForgeAnchors().map(it=>[it.key,it.point]));
      };
      const idle=pose('jack',0),raised=pose('jack',.52),lowered=pose('seabed',.52);
      const keys=[...idle.keys()].filter(k=>k.startsWith(form==='vehicle'?'CrabWalkingLeg_':'CrabFortressLeg_'));
      assert.equal(keys.length,form==='vehicle'?6:4);
      assert.ok(raised.get('CrabCarapaceSpike_0')![1]>idle.get('CrabCarapaceSpike_0')![1]+.36);
      assert.ok(lowered.get('CrabCarapaceSpike_0')![1]<idle.get('CrabCarapaceSpike_0')![1]-.27);
      for(const k of keys){
        assert.ok(Math.abs(raised.get(k)![1]-idle.get(k)![1])<.04);
        assert.ok(Math.abs(lowered.get(k)![1]-idle.get(k)![1])<.04);
      }
    }finally{rig.dispose();}
  }
  assert.match(crabForgeMoveGate(false,false,false)!,/深海/);
  assert.match(crabForgeMoveGate(true,true,false)!,/变形/);
  assert.match(crabForgeMoveGate(true,false,true)!,/横移/);
  assert.equal(crabForgeMoveGate(true,false,false),null);
});

test('Crab V first same-side group stays world anchored while the opposite group steps; the reverse group holds second beat',()=>{
  for(const form of ['vehicle','robot'] as const){
    const p=form==='vehicle'?0:1,rig=createCybertronForge514Rig(true,p,'m_crab'),root=new Group();root.add(rig.root);
    try {
      const pose=(u:number)=>{
        const f=sampleCrabForgeMove('pivot',u,form);
        root.rotation.y=f.yaw;
        for(let i=0;i<75;i++)rig.update(p,{...dyn,signatureArticulation:f.articulation});
        return new Map(rig.getCrabForgeAnchors().map(it=>[it.key,it.point]));
      };
      const id=form==='vehicle'?'CrabWalkingLeg':'CrabFortressLeg',step=form==='vehicle'?69:144;
      const support0=id+'_L_0_'+step,support1=id+'_R_0_'+step;
      const near=(states:ReturnType<typeof pose>[],key:string)=>Math.hypot(...states[0].get(key)!.map((v,i)=>v-states[1].get(key)![i]));
      const a=pose(.13),b=pose(.34),c=pose(.48),d=pose(.74),end=pose(1);
      assert.ok(near([a,b],support0)<.05);
      assert.ok(near([a,b],support1)>.25);
      assert.ok(near([c,d],support1)<.05);
      assert.ok(near([c,d],support0)>.28);
      assert.ok(near([d,end],support1)>.25);
      assert.ok(Math.abs(root.rotation.y-.84)<1e-8);
      assert.equal(sampleCrabForgeMove('pivot',1,form,false,-1).yaw,-.84);
      assert.ok(!('move' in sampleCrabArticulation('T',.55,true)));
    }finally{rig.dispose();}
  }
});

test('Crab L uses signed terrestrial traversal, B needs real motion and brakes without afterburn or vertical displacement',()=>{
  let s=initialCrabTraverse(),x=0;
  assert.equal(lockCrabTraverse(s,true),s);
  const dt=1/60;
  for(let i=0;i<75;i++){const n=stepCrabTraverse(s,true,1,dt);s=n;x+=n.lateral;}
  assert.ok(x>3 && s.speed>3.2);
  assert.equal(lockCrabTraverse(s,false),s);
  s=lockCrabTraverse(s,true);assert.ok(s.lock>1);
  let stop=0;
  for(let i=0;i<65;i++){const n=stepCrabTraverse(s,true,1,dt);s=n;stop+=n.lateral;}
  assert.ok(Math.abs(s.speed)<.05&&s.load>.97&&stop<.3);
  const previous=s;
  assert.equal(lockCrabTraverse(previous,true),previous);
  let retreat=0;
  for(let i=0;i<100;i++){const n=stepCrabTraverse(s,true,-1,dt);s=n;retreat+=n.lateral;}
  assert.ok(retreat<-4&&s.load<.02);
  const exit=stepCrabTraverse(s,false,-1,dt);
  assert.equal(exit.lateral,0);
});


test('Crab X real right rim makes a safe no-damage side displacement in both ordinary moving arena fixtures',()=>{
  for(const form of ['vehicle','robot'] as const){
    const p=form==='vehicle'?0:1,rig=createCybertronForge514Rig(true,p,'m_crab'),anchor=new Group();anchor.add(rig.root);
    try{
      const state=createCombatArenaState();resetCombatArena(state,0,0,false);
      const dt=1/60;
      let result:number|null=null;
      for(let i=0;i<=56;i++){
        const time=i*dt,u=Math.min(.55,time/1.67),sample=sampleCrabForgeMove('sweep',u,form);
        anchor.position.z=sample.travel;
        rig.update(p,{...dyn,elapsedSec:time,signatureArticulation:sample.articulation});
        if(i===56){
          const a=new Map(rig.getCrabForgeAnchors().map(a=>[a.key,a.point]));
          const rim=[110,126,138].map(i=>a.get('CrabSiegePincerJaw_R_'+i)!);
          const d=state.drones.find(d=>d.id===(form==='robot'?1:3))!,x=d.x,hp=d.hp;
          assert.equal(pushCrabWithPalm(state,rim.map(([x,y,z])=>[x,y+7,z]),0),null);
          result=pushCrabWithPalm(state,rim,0);
          assert.equal(result,d.id);assert.equal(d.hp,hp);assert.ok(Math.abs(d.x-(x-1.32))<1e-7);
        }
        stepCombatArena(state,dt,time,0,sample.shift,sample.travel,false,false,0,sample.travel);
      }
      assert.ok(result);
    }finally{rig.dispose();}
  }
});

test('Crab F real human barrel releases two measured finite stock shots; only a primed matching second impact damages',()=>{
  const rig=createCybertronForge514Rig(true,1,'m_crab');
  try{
    assert.match(crabForgeMoveGate(true,false,false,'pins','vehicle')!,/左螯/);
    assert.equal(crabForgeMoveGate(true,false,false,'pins','robot'),null);
    const state=createCombatArenaState();resetCombatArena(state,0,0,false);
    const target=state.drones.find(d=>d.id===1)!;const dt=1/60,primed=new Set<number>();
    const shots:({origin:Vector3;axis:Vector3;life:number}|null)[]=[null,null];
    const outcomes:{id:number;primed:boolean;damage:number}[]=[];
    for(let i=0;i<129;i++){
      const t=i*dt;
      if(i===62||i===93){
        const stage=i===62?0:1,act=sampleCrabForgeMove('pins',stage===0?.45:.72,'robot').articulation;
        const x=target.x+1.55,y=target.y-3.8,z=target.z-1.75;
        act.aim=[Math.max(-.76,Math.min(.76,Math.atan2(x,z))),Math.max(-.52,Math.min(.55,Math.atan2(y,Math.hypot(x,z))))];
        for(let n=0;n<35;n++)rig.update(1,{...dyn,elapsedSec:t,signatureArticulation:act});
        const a=new Map(rig.getCrabForgeAnchors().map(a=>[a.key,a.point]));
        const origin=new Vector3().fromArray(a.get('CrabSiegePincerJaw_L_84')!);
        const axis=new Vector3().fromArray(a.get('CrabPinAxis')!).sub(origin).normalize();
        assert.ok(axis.z>.7&&origin.y>4);
        shots[stage]={origin,axis,life:.49};
      }
      for(const stage of [0,1] as const){
        const shot=shots[stage];if(!shot)continue;
        const prev=shot.origin.toArray();shot.origin.addScaledVector(shot.axis,(stage===0?21:18)*dt);shot.life-=dt;
        if(stage===1){
          const isolated=resolveCrabPinImpact(state,prev,shot.origin.toArray(),1,new Set());
          if(isolated)assert.equal(isolated.damage,0);
        }
        const hit=resolveCrabPinImpact(state,prev,shot.origin.toArray(),stage,primed);
        if(hit){outcomes.push(hit);shots[stage]=null;}
        else if(shot.life<=0)shots[stage]=null;
      }
      stepCombatArena(state,dt,t,0,0,0,false,false);
    }
    assert.deepEqual(outcomes.map(({id,damage})=>[id,damage]),[[1,0],[1,68]]);
    assert.equal(target.hp,92);assert.equal(target.shield,0);
    const m=advanceCrabForgeMove(.85,.4,'pins',0);
    assert.equal(m.beat,0);assert.equal(advanceCrabForgeMove(1.30,.4,'pins',m.bit).beat,1);
    assert.equal(advanceCrabForgeMove(1.38,.4,'pins',3).beat,null);
  }finally{rig.dispose();}
});

test('Crab Q opens a measured real human crest and redirects exactly one normal enemy launch without canceling it',()=>{
  const rig=createCybertronForge514Rig(true,1,'m_crab');
  try{
    assert.match(crabForgeMoveGate(true,false,false,'lure','vehicle')!,/背冠/);
    const dt=1/60,state=createCombatArenaState();resetCombatArena(state,0,0,false);
    const defense:CrabDefensiveGeometry={};
    for(let i=0;i<163;i++){
      const t=i*dt,e=t-1.75,active=e>=.63&&e<=1.42;
      let y=0;
      if(e>=0){
        const shot=sampleCrabForgeMove('lure',e/CRAB_FORGE_TIME.lure,'robot');
        rig.update(1,{...dyn,elapsedSec:t,signatureArticulation:shot.articulation});y=shot.shift;
        if(active)defense.decoy=rig.getCrabForgeAnchors().find(a=>a.key==='CrabWalkingLeg_R_0_69')?.point;
      }
      stepCombatArena(state,dt,t,0,y,0,false,false,0,0,false,active?defense:undefined);
    }
    assert.ok(defense.lured&&(defense.decoy?.[0]??0)>2.3);
    const bolt=state.bolts.find(b=>b.id===4)!;
    assert.ok(bolt.active&&bolt.damage===10&&bolt.vx>10);
  }finally{rig.dispose();}
});

test('Crab U actual form-specific armor intersects ordinary stock bolts with real partial damage, no parry or charge',()=>{
  for(const form of ['vehicle','robot'] as const){
    const p=form==='vehicle'?0:1,rig=createCybertronForge514Rig(true,p,'m_crab');
    try{
      const state=createCombatArenaState();resetCombatArena(state,0,0,false);
      const dt=1/60,defense:CrabDefensiveGeometry={},start=form==='vehicle'?2.66:2.24;
      let mitigation=false;
      for(let i=0;i<228;i++){
        const t=i*dt,e=t-start,active=e>=.30&&e<=.98;
        let y=0;
        if(e>=0){
          const f=sampleCrabForgeMove('shutter',e/1.32,form);y=f.shift;
          rig.update(p,{...dyn,elapsedSec:t,signatureArticulation:f.articulation});
          if(active){
            const map=new Map(rig.getCrabForgeAnchors().map(a=>[a.key,a.point]));
            const names=CRAB_SHUTTER_PLATES[form];
            defense.armor=names.map(k=>map.get(k)!);
          }
        }
        const pre=state.playerShield,charge=state.overdrive01;
        const step=stepCombatArena(state,dt,t,0,y,0,false,false,0,0,false,active?defense:undefined);
        if(defense.mitigated){
          assert.ok(step.playerDamaged);assert.ok(Math.abs(pre-state.playerShield-4.2)<1e-7);
          assert.equal(state.parryCount,0);assert.equal(state.overdrive01,charge);mitigation=true;break;
        }
      }
      assert.ok(mitigation,form);
    }finally{rig.dispose();}
  }
});

test('Crab O seeded full charge, supported measured real rim only pushes the stock low #3; elevated/missing supports reject',()=>{
  for(const form of ['vehicle','robot'] as const){
    const p=form==='vehicle'?0:1,rig=createCybertronForge514Rig(true,p,'m_crab');
    try{
      const state=createCombatArenaState();resetCombatArena(state,0,0,false);
      state.overdrive01=99;assert.equal(spendCrabBreakwaterCharge(state),false);
      state.overdrive01=100;assert.equal(spendCrabBreakwaterCharge(state),true);
      const dt=1/60,touched=new Set<number>();let found=false;
      for(let i=0;i<122;i++){
        const t=i*dt,f=sampleCrabForgeMove('breakwater',t/2.74,form);
        rig.update(p,{...dyn,elapsedSec:t,signatureArticulation:f.articulation});
        if(t>=.89&&t<=2.02){
          const map=new Map(rig.getCrabForgeAnchors().map(a=>[a.key,a.point]));
          const rim=['L','R'].map(side=>map.get('CrabSiegePincerJaw_'+side+'_138')!);
          const feet=[...map.entries()].filter(([k])=>k.startsWith(form==='vehicle'?'CrabWalkingLeg_':'CrabFortressLeg_')).map(([,v])=>v);
          assert.deepEqual(resolveCrabBreakwater(state,rim,[],0,new Set()),[]);
          assert.deepEqual(resolveCrabBreakwater(state,rim,feet.map(([x,y,z])=>[x,y+1,z]),0,new Set()),[]);
          const hits=resolveCrabBreakwater(state,rim,feet,0,touched);
          if(hits.length){
            assert.deepEqual(hits,[3]);const d=state.drones.find(d=>d.id===3)!;
            assert.equal(d.hp,d.maxHp);assert.equal(state.signatureTactics.impulses.get(3)?.z,3.7);
            assert.deepEqual(resolveCrabBreakwater(state,rim,feet,0,touched),[]);
            found=true;break;
          }
        }
        stepCombatArena(state,dt,t,0,f.shift,0,false,false);
      }
      assert.ok(found,form);
    }finally{rig.dispose();}
  }
});

test('Crab role-scoped keyboard aliases and C preserve current form and reverse the planted turn to neutral',()=>{
  assert.equal(crabForgeCombatShortcut('cybertron_forge_514','m_crab',true,'KeyU'),'shutter');
  assert.equal(crabForgeCombatShortcut('cybertron_forge_514','m_crab',true,'KeyO'),'breakwater');
  assert.equal(crabForgeCombatShortcut('cybertron_forge_514','m_crab',true,'KeyV'),null);
  assert.equal(crabForgeCombatShortcut('cybertron_forge_514','m_octopus',true,'KeyU'),null);
  assert.equal(crabForgeCombatShortcut('cybertron_forge_514','m_crab',false,'KeyO'),null);
  for(const form of ['vehicle','robot'] as const){
    const a=sampleCrabCinematic(.70,form),b=sampleCrabCinematic(2.5,form),turn=sampleCrabCinematic(5.28,form),end=sampleCrabCinematic(8,form);
    assert.deepEqual([a.move,b.move,turn.move],['jack','seabed','pivot']);
    assert.ok(a.shift>.35&&b.shift<-.28&&Math.abs(turn.yaw-.84)<.02);
    assert.ok(end.done&&Math.abs(end.yaw)<1e-10&&end.articulation.form===form);
  }
});

test('Crab F visible non-firing counterweight has a genuinely high load then low recoil without forcing its return pose',()=>{
  const rig=createCybertronForge514Rig(true,1,'m_crab');
  try{
    const point=(u:number)=>{
      const pose=sampleCrabForgeMove('pins',u,'robot').articulation;pose.aim=[-.5,.19];
      for(let n=0;n<60;n++)rig.update(1,{...dyn,elapsedSec:1.05,signatureArticulation:pose});
      const map=new Map(rig.getCrabForgeAnchors().map(a=>[a.key,a.point]));
      return [map.get('CrabSiegePincerJaw_R_138')!,map.get('CrabSiegePincerJaw_L_84')!];
    };
    const [idle,leftIdle]=point(0),[high,leftHigh]=point(.45),[low,leftLow]=point(.72),[after,leftAfter]=point(1);
    assert.ok(high[1]-idle[1]>1.5&&idle[1]-low[1]>.65);
    assert.ok(Math.abs(leftHigh[1]-leftLow[1])<.08);
    assert.ok(Math.hypot(...after.map((v,i)=>v-idle[i]))<.03);
    assert.ok(Math.hypot(...leftAfter.map((v,i)=>v-leftIdle[i]))<.03);
  }finally{rig.dispose();}
});
