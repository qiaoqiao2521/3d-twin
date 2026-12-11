import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Group,Matrix4,PerspectiveCamera,Vector3} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints} from './forgeAssembly514';
import {advanceTri,braceTri,plantTri,restTri,sampleTri,sampleTriMarch,solveTriGround,stepTriMarch,triFoldClearance,triGate,triHoldWindow,triLocal,triShieldSegments,TRI_BEAT,TRI_DEMO,TRI_DURATION,type TriMove,type TriPlants,type TriPoint} from './triceratopsForgeActions';
import {catchTriPlate,createCombatArenaState,resetCombatArena,resolveTriContact,spendTriPass,stepCombatArena} from '../engine/cybertronCombatEngine';
import {sampleTriGateCamera,triGateDirections} from '../engine/triceratopsGateCamera';
const dt=1/60,base={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
const arena=()=>{const s=createCombatArenaState();resetCombatArena(s,0,0,false);return s;};
test('Triceratops eligible current form gates the ten distinct geometry/body choices and preserves coarse-frame contact timing',()=>{
  assert.deepEqual(TRI_DEMO,['set','sink','sideGate']);
  for(const move of Object.keys(TRI_DURATION) as TriMove[]){
    assert.ok(triGate(move,'vehicle',false,false,true));assert.ok(triGate(move,'robot',true,true,true));
  }
  for(const m of ['pin','brow','angle'] as const)assert.ok(triGate(m,'robot',true,false,true));
  for(const m of ['edge','borer','plate','pass'] as const)assert.ok(triGate(m,'vehicle',true,false,true));
  assert.ok(triGate('pass','robot',true,false,false));
  for(const [m,index] of Object.entries(TRI_BEAT) as [TriMove,readonly number[]][]){
    let clock=0;const beats=[];
    while(clock<TRI_DURATION[m]){
      const t=advanceTri(clock,.41,m,beats.length);clock=t.clock;if(t.beat)beats.push(t.u);
    }
    assert.deepEqual(beats,index);
  }
  assert.ok(triHoldWindow('pass',.28));assert.equal(triHoldWindow('pass',.74),false);
  assert.ok(sampleTri('pass',.74,'robot',-1,false,true).articulation.drill>sampleTri('pass',.74,'robot').articulation.drill*3);
});
test('Triceratops rhythm advances on actual travel; B never generates speed and held wrong-world bearing preserves local side',()=>{
  assert.equal(braceTri(restTri(),true).brace,0);
  let q=restTri();for(let i=0;i<80;i++)q=stepTriMarch(q,true,1,dt);
  assert.ok(q.speed>2.4&&q.d>0);
  const braking=braceTri(q,true),slow=stepTriMarch(braking,true,1,.35);
  assert.ok(slow.speed<q.speed*.30&&slow.brace>0);
  assert.ok(stepTriMarch(restTri(),true,-1,.36).speed<0);
  const local=triLocal(Math.PI/2,1,2);assert.ok(Math.abs(local.x-2)<1e-10&&Math.abs(local.z+1)<1e-10);
});
test('Triceratops nasal rail does not do damage, moving rear/upper bolts are not covered by fictitious shields, and drill needs its first touch',()=>{
  const s=arena(),[a,b]=s.drones,point=(d:typeof a):TriPoint=>[d.x,d.y,d.z];
  const old=[a.hp,a.shield,a.fireCooldownSec],outer=a.orbitRadius,bearing=b.orbitAngle;
  assert.equal(resolveTriContact(s,[point(a)],'pin',0,2),null);
  assert.equal(resolveTriContact(s,[point(a)],'pin',0,3),a.id);
  assert.deepEqual([a.hp,a.shield,a.fireCooldownSec],old);assert.equal(a.orbitRadius,Math.max(2.18,outer-.82));
  assert.equal(resolveTriContact(s,[point(b)],'edge',0,2),b.id);assert.equal(b.orbitAngle,bearing-.54);
  assert.equal(resolveTriContact(s,[point(a)],'borer',0,2,{beat:1}),null);
  const s0=s.overdrive01;
  assert.equal(resolveTriContact(s,[point(a)],'borer',0,2,{beat:0}),a.id);
  assert.equal(a.shield,0);assert.equal(a.hp,old[0]);assert.equal(s.overdrive01,s0+17);
  assert.equal(resolveTriContact(s,[point(b)],'borer',0,2,{beat:1,prior:a.id}),null);
  assert.equal(resolveTriContact(s,[point(a)],'borer',0,2,{beat:1,prior:a.id}),a.id);assert.ok(a.hp<old[0]);
  assert.equal(resolveTriContact(s,[point(a)],'pass',0,2),null);
  const plasma=(id:number,x:number,y:number)=>({id,x,y,z:1.21,vx:0,vy:0,vz:-8,lifeSec:.15,maxLifeSec:2.2,damage:10,active:true});
  s.bolts=[plasma(21,-1,2),plasma(22,1,2),plasma(23,-1,4)];
  const strip:TriPoint[]=[[-1,2,1],[-1,2,.99],[-1,2,1.01]];
  assert.equal(catchTriPlate(s,strip,.06,1),null);assert.equal(catchTriPlate(s,strip,.06,2),21);
  assert.deepEqual(s.bolts.map(b=>[b.active,b.damage]),[[false,10],[true,10],[true,10]]);
  assert.equal(resolveTriContact(s,[point(b)],'pass',0,2,{covered:21}),b.id);
  s.overdrive01=99;assert.equal(spendTriPass(s),false);s.overdrive01=100;assert.equal(spendTriPass(s),true);assert.equal(s.overdrive01,0);
});
test('Triceratops full raw model proves real supported contacts and whole-rig camera handback',()=>{
  const group=new Group(),pivot=new Group(),rig=createCybertronForge514Rig(true,0,'j_triceratops');group.add(pivot);pivot.add(rig.root);
  for(const form of ['vehicle','robot'] as const){
    let lift=0,bias:number[]=[],plants:TriPlants|null=null,feet=0;
    for(let i=0;i<35;i++){
      const a=sampleTriMarch(restTri(),form,-1);
      const stance=plantTri(a,plants,{x:0,z:0,yaw:.2,dx:0,dz:0,dt});plants=stance.state;a.bias=bias;
      pivot.position.y=lift;rig.update(form==='vehicle'?0:1,{...base,elapsedSec:i*dt,signatureArticulation:a});
      const m=solveTriGround(a,rig.getTriGround(),bias,lift,stance.loaded);assert.ok(m);
      lift+=m.dy;bias=m.bias;feet=m.contacts;
    }
    assert.equal(feet,form==='vehicle'?4:2);
    const p=sampleTri(form==='vehicle'?'brow':'borer',.64,form,-1).articulation;p.probe=0;p.bias=bias;
    for(let i=0;i<14;i++)rig.update(form==='vehicle'?0:1,{...base,signatureArticulation:p});
    const contacts=rig.getTriVertices(),selected=form==='vehicle'?contacts.horn:contacts.drill;
    assert.ok(selected.length>25&&selected.every(v=>v.every(Number.isFinite)));
    for(const side of [-1,1] as const){
      const v={yaw:.2,aspect:9/16,side,phase:.775,hitPhase:.64},pts=rig.getTriProjection(triGateDirections(v)),impact:TriPoint=[-1.45,1.95,4.6];
      const shot=sampleTriGateCamera({...v,points:pts,impact})!;
      const camera=new PerspectiveCamera(shot.fov,v.aspect,.01,100);
      camera.position.fromArray(shot.position);camera.lookAt(new Vector3(...shot.target));camera.updateMatrixWorld();
      for(const b of [...pts,impact]){
        const q=new Vector3(...b).project(camera);assert.ok(Math.abs(q.x)<.998&&Math.abs(q.y)<.998);
      }
      assert.ok(shot.weight>.92);
      assert.equal(sampleTriGateCamera({...v,points:pts,manual:true}),null);
      assert.deepEqual(triGateDirections({...v,phase:1}),triGateDirections({...v,phase:undefined}));
      assert.deepEqual(triGateDirections({...v,reduced:true}),triGateDirections({...v,phase:undefined}));
      for(const q of [{...v,hitPhase:undefined}, {...v,phase:.64}, {...v,reduced:true},
        {...v,aspect:16/9}, {...v,phase:1}]){
        const actual=rig.getTriProjection(triGateDirections(q));
        assert.equal(sampleTriGateCamera({...q,points:actual,impact})?.weight,0,'no unconfirmed / pre-impact / accessibility takeover');
      }
    }
  }
  rig.dispose();
});

test('Triceratops shield broad-phase reduces live composed mesh work without granting coverage outside the visible left plate',()=>{
  const pivot=new Group(),rig=createCybertronForge514Rig(true,1,'j_triceratops');pivot.add(rig.root);
  const pose=sampleTri('plate',.43,'robot').articulation;
  for(let i=0;i<24;i++)rig.update(1,{...base,elapsedSec:1,signatureArticulation:pose});
  pose.defend=true;rig.update(1,{...base,elapsedSec:1,signatureArticulation:pose});
  const full=rig.getTriVertices().plate;
  assert.ok(full.length>2400);
  const p=full[Math.trunc(full.length*.34)];
  const s=arena();
  const plasma=(id:number,x:number,y:number,z:number)=>({id,x,y,z,vx:0,vy:0,vz:-7,lifeSec:.1,maxLifeSec:2,damage:10,active:true});
  s.bolts=[plasma(41,p[0],p[1],p[2]+.09),plasma(42,p[0]+9,p[1],p[2]+.09)];
  pose.shots=triShieldSegments(s.bolts,dt);
  rig.update(1,{...base,elapsedSec:1,signatureArticulation:pose});
  const partial=rig.getTriVertices().plate;
  assert.ok(partial.length>0&&partial.length<full.length*.45);
  assert.equal(catchTriPlate(s,partial,dt,2),41);
  assert.equal(s.bolts[1].active,true);
  pose.shots=triShieldSegments(s.bolts,dt);rig.update(1,{...base,elapsedSec:1,signatureArticulation:pose});
  assert.equal(rig.getTriVertices().plate.length,0);
  rig.dispose();
});

function ordinaryTriReplay(move:'pin'|'brow'|'borer'|'edge'|'pass'|'plate',initial:number,input:number){
  const form=move==='pin'||move==='brow'?'vehicle':'robot',action=move,side=-1 as const;
  const a=arena(),g=new Group(),p=new Group(),rig=createCybertronForge514Rig(true,form==='robot'?1:0,'j_triceratops');
  g.add(p);p.add(rig.root);
  // Fully independent O geometry replay; resource economy is a separate receipt.
  if(move==='pass'){a.overdrive01=100;assert.ok(spendTriPass(a));}
  let plants:TriPlants|null=null,bias:number[]=[],lift=0,x=0,z=0,clock=0,index=0,cover:number|undefined,prime:number|undefined;
  const hits:{id:number|null;contacts:number;time:number}[]=[];
  const transfers:{time:number;phase:number;delta:number;loadedBefore:boolean;loadedAfter:boolean}[]=[];
  const rightForeHoof=getCharacterBlueprints('j_triceratops').find(p=>p.name==='TriceraForeHoof_301')!.id;
  const footWorld=new Vector3(),footMatrix=new Matrix4();let previousFoot:Vector3|null=null;
  const start=Math.round(input/dt);
  function frame(u:number,at:number,beat:boolean){
    const s=u<0?null:sampleTri(action,u,form,side,false,cover!==undefined);
    const q=s?.articulation??sampleTriMarch(restTri(),form,side),yaw=initial+(s?.heading??0);
    const dest=triLocal(yaw,s?.lateral??0,s?.forward??0),dx=dest.x-x,dz=dest.z-z;x=dest.x;z=dest.z;
    const handoff=action==='brow'&&q.swing[1]>0&&plants?.feet[1]?.emergency!=null;
    const fixed=plantTri(q,plants,{x,z,yaw,dx,dz,dt,landing:u=>{
      const w=sampleTri(action,u,form,side,false,cover!==undefined),yaw=initial+w.heading;
      return {...triLocal(yaw,w.lateral,w.forward),yaw};
    }});
    plants=fixed.state;q.bias=bias;q.probe=beat?index:undefined;
    q.shots=u>=0&&cover===undefined&&triHoldWindow(action,u)?triShieldSegments(a.bolts,dt):[];
    q.defend=q.shots.length>0;
    g.position.set(x,0,z);g.rotation.y=yaw;p.position.y=lift;p.rotation.set(s?.pitch??0,0,s?.roll??0);
    rig.update(form==='vehicle'?0:1,{...base,elapsedSec:at,signatureArticulation:q});
    const solved=solveTriGround(q,rig.getTriGround(),bias,lift,fixed.loaded);assert.ok(solved);
    p.position.y=lift+=solved.dy;bias=solved.bias;
    if(action==='brow'){
      assert.ok(rig.readInspectionPart(rightForeHoof,footMatrix));
      rig.root.updateWorldMatrix(true,false);
      const w=footWorld.setFromMatrixPosition(footMatrix.premultiply(rig.root.matrixWorld));
      if(handoff&&previousFoot)transfers.push({time:at,phase:u,delta:w.distanceTo(previousFoot),loadedBefore:false,loadedAfter:fixed.loaded[1]});
      previousFoot=w.clone();
    }
    if(q.defend||beat){
      const pts=rig.getTriVertices();
      if(q.defend){const c=catchTriPlate(a,pts.plate,dt,solved.contacts);if(c!==null)cover=c;}
      if(beat&&action!=='plate'){
        const used=action==='pin'||action==='brow'?pts.horn:action==='edge'?pts.plate:pts.drill;
        const id=resolveTriContact(a,used,action,at,solved.contacts,{beat:index,prior:prime,covered:cover});
        if(action==='borer'&&index===0&&id!==null)prime=id;
        hits.push({id,contacts:solved.contacts,time:at});index++;
      }
    }
    return yaw;
  }
  for(let n=-30;n<=start+Math.ceil(TRI_DURATION[action]/dt)+2;n++){
    const t=n*dt;
    const q=n<start?null:advanceTri(clock,dt,action,index);if(q)clock=q.clock;
    const yaw=frame(q?.u??-1,Math.max(0,t),!!q?.beat);
    if(n>=0)stepCombatArena(a,dt,t,x,lift,z,false,false,yaw,z);
    if(q?.done)break;
  }
  rig.dispose();return {a,hits,cover,transfers};
}

test('Triceratops ordinary nose checks and selected brow require aligned actual geometry and loaded feet',()=>{
  const pin=ordinaryTriReplay('pin',-.22,.72);
  assert.deepEqual(pin.hits.map(e=>e.id),[3]);assert.ok(pin.hits[0].contacts>=3);
  assert.equal(pin.a.drones[2].hp,115);assert.equal(pin.a.drones[2].orbitRadius,3.53);
  const good=ordinaryTriReplay('brow',0,0),bad=ordinaryTriReplay('brow',-.52,0);
  assert.deepEqual(good.hits.map(e=>e.id),[3]);assert.deepEqual(bad.hits.map(e=>e.id),[null]);
  // The original emergency→authored handover rewound this actual rigid hoof by .748m.
  const handover=good.transfers.find(event=>Math.abs(event.phase-1/3)<1e-6);
  assert.ok(handover,JSON.stringify(good.transfers));
  assert.ok(handover.delta<.09&&!handover.loadedBefore&&!handover.loadedAfter,JSON.stringify(handover));
});

test('Triceratops ordinary O requires an actual staged left-plate response before its own drilling contact',()=>{
  const correct=ordinaryTriReplay('pass',-.35,2.05),tooSoon=ordinaryTriReplay('pass',-.35,0);
  assert.equal(correct.cover,4);assert.deepEqual(correct.hits.map(h=>h.id),[3]);assert.equal(correct.hits[0].contacts,2);
  assert.equal(tooSoon.cover,undefined);assert.deepEqual(tooSoon.hits.map(h=>h.id),[null]);
});
