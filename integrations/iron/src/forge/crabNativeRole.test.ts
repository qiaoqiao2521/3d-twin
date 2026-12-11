import assert from 'node:assert/strict';
import {test} from 'node:test';
import {Matrix4,Vector3} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {crabSide} from './crabRoleBody';
import {canCrabBattleArticulate,type SignatureActor} from '../engine/signatureTargeting';
import {createCombatArenaState,previewSignatureCombat,resetCombatArena,resolveCrabBreakwater,resolveSignatureCombat,spendCrabBreakwaterCharge,stepCombatArena,stepRegionalSignatureModes} from '../engine/cybertronCombatEngine';
import {advanceCrabCast,crabBattleDuration,sampleCrabArticulation} from './crabSiegeArticulation';
import {advanceCrabForgeMove,CRAB_FORGE_TIME,initialCrabTraverse,sampleCrabForgeMove,sampleCrabTraverse,stepCrabTraverse} from './crabForgeActions';
const dt=1/60,dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};

test('King Crab keeps one visible physical inventory, six named walking rows and four re-used Fortress pads',()=>{
  const specs=getCharacterBlueprints('m_crab'),r=createCybertronForge514Rig(true,0,'m_crab');
  const m=new Matrix4(),scale=new Vector3();
  try{
    assert.equal(new Set(specs.map(p=>p.name)).size,2480);
    const rows=specs.filter(p=>p.name.startsWith('CrabWalkingLeg_')),fortress=specs.filter(p=>p.name.startsWith('CrabFortressLeg_'));
    assert.equal(rows.length,6*70);
    assert.equal(fortress.length,4*145);
    for(const s of [-1,1])for(const p of [...rows,...fortress].filter(b=>b.name.includes(s<0?'_L_':'_R_'))){
      assert.equal(crabSide(p),s,p.name);assert.ok(p.truckPos[0]*s>0&&p.mechaPos[0]*s>0,p.name);
    }
    assert.equal(specs.filter(p=>p.name.startsWith('CrabSiegePincerJaw_R_')).length,144);
    assert.equal(specs.filter(p=>p.name.startsWith('CrabSiegePincerJaw_L_')).length,144);
    assert.deepEqual(specs.filter(p=>p.matKey==='crabLensAmber').map(p=>p.name),['CrabFortressHelm_2','CrabFortressHelm_3']);
    let baseline: string[]|undefined;
    const frames=Array.from({length:17},(_,i)=>i/16);
    for(const f of [...frames,...frames.slice().reverse()]){
      r.update(f,{...dyn,elapsedSec:f*3.2,dpDtAbs:.31});
      const snapshot=r.snapshotCrabInspection()!;
      let count=0;
      r.root.traverse(o=>{
        const mesh=o as typeof o & {isMesh?:boolean;isInstancedMesh?:boolean;count?:number};
        if(mesh.isMesh&&mesh.visible&&mesh.parent?.visible)count+=mesh.isInstancedMesh?mesh.count??0:1;
      });
      assert.equal(count,2480,'the live draw must not include any appearing or fading solid overlay');
      const identity=snapshot.parts.map(piece=>{
        const b=specs[piece.id];m.fromArray(piece.matrix);
        assert.ok(m.elements.every(Number.isFinite),b.name);
        const s=scale.setFromMatrixScale(m).toArray();
        assert.ok(s.every((n,k)=>n>=.14&&Math.abs(n-b.baseScale[k])<2e-6),b.name);
        return `${piece.id}:${piece.name}:${piece.geometryKey}`;
      });
      assert.equal(identity.length,2480);
      if(baseline)assert.deepEqual(identity,baseline);
      else baseline=identity;
      snapshot.dispose();
    }
  }finally{r.dispose();}
});

test('Crab actual paired ground soles hold during both casts; crawl and residual shift block battle without opening a generic flight route',()=>{
 for(const form of ['vehicle','robot'] as const){
  const p=form==='robot'?1:0,r=createCybertronForge514Rig(true,p,'m_crab');
  const a:SignatureActor={x:0,y:p?2.2:1.65,z:0,yaw:0,form,speed:0,swim:true};
  try{
   for(const slot of ['R','T'] as const){
    const duration=crabBattleDuration(form,slot,slot==='R'?1.62:2.74);
    let clock=0,mask=0,frames=0;const stepPeak=new Array<number>(p?4:6).fill(0);
    while(clock<duration){
      const f=advanceCrabCast(clock,dt,duration,slot,p===1,mask);
      clock=f.elapsedSec;mask|=f.bit;
      r.update(p,{...dyn,elapsedSec:clock,signatureArticulation:sampleCrabArticulation(slot,f.phase,p===1,false,form)});
      r.root.position.y+=Math.max(-.16,Math.min(.21,.025-Math.min(...r.getCrabRolePads())));
      const feet=r.getCrabRolePads();
      assert.equal(feet.length,p?4:6);
      feet.forEach((h,i)=>{assert.ok(Number.isFinite(h)&&h>=.0249,String(h));stepPeak[i]=Math.max(stepPeak[i],h);});
      const support=p?[1,2]:slot==='R'?[1,3,5]:[0,2,4];
      assert.ok(support.every(i=>feet[i]<.08),JSON.stringify({slot,form,feet,clock}));
      frames++;
    }
    assert.ok(frames>66);
    const lifted=p?[0,3]:slot==='R'?[0,2,4]:[1,3,5];
    assert.ok(lifted.every(i=>stepPeak[i]>.13),JSON.stringify({slot,form,stepPeak}));
   }
   let travel=initialCrabTraverse();
   for(let i=0;i<34;i++)travel=stepCrabTraverse(travel,true,-1,dt);
   assert.ok(travel.speed<-3);
   assert.equal(canCrabBattleArticulate({...a,flight:true}),false);
   assert.equal(canCrabBattleArticulate({...a,speed:Math.abs(travel.speed)}),false);
   assert.equal(canCrabBattleArticulate({...a,swim:false}),false);
   const offset=sampleCrabTraverse(stepCrabTraverse(travel,true,-1,dt),form);
   r.update(p,{...dyn,signatureArticulation:offset.articulation});
   assert.equal(r.getCrabRolePads().length,p?4:6);
   assert.equal(canCrabBattleArticulate(a),true);
  }finally{r.dispose();}
 }
});


test('King Crab whole-model 60 Hz fold follows the actual shell/sole floor without clipping either direction',()=>{
  const r=createCybertronForge514Rig(true,0,'m_crab');
  try{
    let before=.08;
    for(const dir of [1,-1])for(let i=0;i<=192;i++){
      const q=i/192,u=dir>0?q:1-q;r.update(u,{...dyn,elapsedSec:i/60,dpDtAbs:.3125});
      const raw=r.getCrabMorphFloor()-r.root.position.y;
      assert.ok(Number.isFinite(raw));
      const lift=Math.max(-.28,Math.min(.21,.025-raw));
      r.root.position.y=lift;
      assert.ok(Math.abs(r.getCrabMorphFloor()-.025)<.001);
      assert.ok(Math.abs(lift-before)<.025,JSON.stringify({dir,i,lift,before}));
      before=lift;
    }
  }finally{r.dispose();}
});

type Cast={slot:'R'|'T';elapsed:number;mask:number;center:boolean;ids:Set<number>};
type Stance={move:'pivot'|'breakwater';clock:number;side:-1|1;yaw:number};
type ArenaKey='R'|'T'|'V-left'|'V-right'|'O';

test('King Crab both native forms really earn full charge and push an incoming stock opponent without damaging it',()=>{
  for(const form of ['vehicle','robot'] as const){
    const isRobot=form==='robot',p=Number(isRobot),s=createCombatArenaState(),r=createCybertronForge514Rig(true,p,'m_crab');
    resetCombatArena(s,0,0,false);
    assert.equal(s.overdrive01,25,'real default battle meter, not seeded to 100');
    const schedule:readonly [number,ArenaKey][]=isRobot?
      [[27,'R'],[130,'T'],[297,'V-left'],[420,'R'],[520,'T'],[687,'V-right'],[966,'O']]:
      [[27,'R'],[112,'T'],[207,'R'],[281,'R'],[356,'O']];
    const inputs=new Map(schedule),hit=new Set<number>(),beforeImpact:number[]=[];
    let cast:Cast|null=null,aux:Stance|null=null,yaw=0,spent=false;
    try{
      for(let i=0;i<=(isRobot?1160:550);i++){
        const t=i/60,press=inputs.get(i),actor:SignatureActor={x:0,y:(isRobot?2.2:1.65)+r.root.position.y,z:0,yaw,swim:true,flight:false,speed:0,form};
        if(press){
          assert.equal(cast,null,'complete previous full animation before issuing an action');
          assert.equal(aux,null);
          if(press==='R'||press==='T'){
            assert.equal(previewSignatureCombat(s,'m_crab',press,actor).gateHint,null);
            cast={slot:press,elapsed:.001,mask:0,center:form==='robot'&&(s.signatureTactics.crabCharge?.absorbed??0)>=18,ids:new Set()};
          }else{
            if(press==='O'){assert.equal(s.overdrive01,100);assert.ok(spendCrabBreakwaterCharge(s));spent=true;}
            aux={move:press==='O'?'breakwater':'pivot',side:press==='V-left'?-1:1,clock:0,yaw};
          }
        }
        const a:ReturnType<typeof advanceCrabCast>|null=cast?advanceCrabCast(cast.elapsed,dt,crabBattleDuration(form,cast.slot,cast.slot==='R'?1.62:2.74),cast.slot,cast.center,cast.mask):null;
        if(a&&cast){cast.elapsed=a.elapsedSec;cast.mask|=a.bit;}
        if(aux)aux.clock=advanceCrabForgeMove(aux.clock,dt,aux.move,0).elapsed;
        const v:ReturnType<typeof sampleCrabForgeMove>|null=aux?sampleCrabForgeMove(aux.move,aux.clock/CRAB_FORGE_TIME[aux.move],form,false,aux.side):null;
        if(aux&&v)yaw=aux.yaw+v.yaw;
        r.root.rotation.y=yaw;actor.yaw=yaw;
        r.update(p,{...dyn,elapsedSec:t,signatureArticulation:a&&cast?sampleCrabArticulation(cast.slot,a.phase,cast.center,false,form):v?.articulation});
        r.root.position.y+=Math.max(-.16,Math.min(.21,.025-Math.min(...r.getCrabRolePads())));
        actor.y=(isRobot?2.2:1.65)+r.root.position.y;
        if(a?.beat&&cast){
          const result=resolveSignatureCombat(s,'m_crab',cast.slot,actor,undefined,{beat:a.beat,pincers:r.getCrabSiegePincers(),pads:r.getCrabRolePads(),
            beastTip:form==='vehicle'&&cast.slot==='T'?{vertices:r.getCrabBeastTipVertices(),clock:t}:undefined,alreadyHit:cast.ids});
          result.ids.forEach(id=>cast?.ids.add(id));beforeImpact.push(s.overdrive01);
        }
        if(aux?.move==='breakwater'&&aux.clock>=.89&&aux.clock<=2.02){
          const anchors=new Map(r.getCrabForgeAnchors().map(a=>[a.key,a.point]));
          const rim=['L','R'].map(side=>anchors.get('CrabSiegePincerJaw_'+side+'_138')!);
          const toes=[...anchors.entries()].filter(([k])=>k.startsWith(isRobot?'CrabFortressLeg_':'CrabWalkingLeg_')).map(([,v])=>v);
          const hp=s.drones.map(d=>d.hp+d.shield);
          assert.deepEqual(resolveCrabBreakwater(s,rim,toes.map(([x,y,z])=>[x,y+1,z]),yaw,new Set()),[], 'same field, raised foot rejects');
          const affected=resolveCrabBreakwater(s,rim,toes,yaw,hit); // reducer itself records one push per target
          if(affected.length){
            assert.deepEqual(affected,[2],form);
            assert.deepEqual(s.drones.map(d=>d.hp+d.shield),hp);
            assert.equal(s.overdrive01,0);
          }
        }
        if(aux&&aux.clock>=CRAB_FORGE_TIME[aux.move])aux=null;
        if(a&&a.phase>=1)cast=null;
        stepRegionalSignatureModes(s,'m_crab',actor,dt);
        stepCombatArena(s,dt,t,0,r.root.position.y+(v?.shift??0),0,false,false,yaw,0);
      }
      assert.ok(spent&&hit.has(2),form+' must earn and physically spend O against unmodified stock');
      assert.notEqual(beforeImpact[0],100);
      assert.ok(beforeImpact.includes(100));
    }finally{r.dispose();}
  }
});

test('King Crab Beast cannot close across the empty space between wide stock proximity and its rendered wings',()=>{
  const r=createCybertronForge514Rig(true,0,'m_crab'),s=createCombatArenaState();
  resetCombatArena(s,0,0,false);
  const keys=new Map<number,'R'|'T'>([[27,'R'],[112,'T'],[207,'R'],[372,'T']]);
  let cast:Cast|null=null,yaw=0;
  const outcomes: number[][]=[];
  try{
    for(let i=0;i<=449;i++){
      const t=i/60,press=keys.get(i),actor:SignatureActor={x:0,y:1.65+r.root.position.y,z:0,yaw,swim:true,flight:false,speed:0,form:'vehicle'};
      if(press){
        assert.equal(cast,null);
        assert.equal(previewSignatureCombat(s,'m_crab',press,actor).gateHint,null);
        cast={slot:press,elapsed:.001,mask:0,center:false,ids:new Set()};
      }
      if(!cast){
        const aim=t>=4.62&&t<6.45?-.14:0;
        yaw=aim+(yaw-aim)*Math.exp(-6/60);
      }
      actor.yaw=yaw;r.root.rotation.y=yaw;
      const phase:ReturnType<typeof advanceCrabCast>|null=cast?advanceCrabCast(cast.elapsed,dt,crabBattleDuration('vehicle',cast.slot,0),cast.slot,false,cast.mask):null;
      if(phase&&cast){cast.elapsed=phase.elapsedSec;cast.mask|=phase.bit;}
      r.update(0,{...dyn,elapsedSec:t,signatureArticulation:phase&&cast?sampleCrabArticulation(cast.slot,phase.phase,false,false,'vehicle'):undefined});
      r.root.position.y+=Math.max(-.16,Math.min(.21,.025-Math.min(...r.getCrabRolePads())));
      actor.y=1.65+r.root.position.y;
      if(phase?.beat&&cast){
        const pincers=r.getCrabSiegePincers(),pads=r.getCrabRolePads(),vertices=r.getCrabBeastTipVertices();
        if(cast.slot==='T')assert.ok(vertices.length>200);
        if(cast.slot==='T'&&i>400){
          const d=s.drones.find(d=>d.id===2)!,claw=pincers.find(p=>p.side===1)!;
          assert.ok(d.alive);
          const centerGuess=Math.min(...[claw.lower,claw.upper].map(p=>Math.hypot(d.x-p[0],d.y-p[1],d.z-p[2])));
          // A live stock attack fixture where the old generous center sphere did accept.
          assert.ok(centerGuess<d.radius+.21,String(centerGuess));
          const missing=resolveSignatureCombat(s,'m_crab','T',actor,undefined,{beat:phase.beat,pincers,pads});
          assert.equal(missing.accepted,false,'old anchors alone cannot cause a hit');
        }
        const result=resolveSignatureCombat(s,'m_crab',cast.slot,actor,undefined,{beat:phase.beat,pincers,pads,beastTip:cast.slot==='T'?{vertices,clock:t}:undefined});
        assert.equal(result.accepted,true);
        outcomes.push(result.ids);
      }
      if(phase&&phase.phase>=1)cast=null;
      stepRegionalSignatureModes(s,'m_crab',actor,dt);
      stepCombatArena(s,dt,t,0,r.root.position.y,0,false,false,yaw,0);
    }
    assert.deepEqual(outcomes,[[3],[3],[2],[]]);
  }finally{r.dispose();}
});
