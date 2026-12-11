import {test} from 'node:test';
import assert from 'node:assert/strict';
import {Euler,PerspectiveCamera,Quaternion,Vector3} from 'three';
import {createCybertronForge514Rig,getCharacterBlueprints,type FullForgePartBlueprint} from './forgeAssembly514';
import {
  advanceOp,blendOpPose,OP_BEATS,OP_DEMO,OP_KEYS,OP_TIME,newOpDrive,opCanBranch,opCoverWindow,opDriveTurn,
  opGate,opPacketTrim,opProbePart,opRelayRight,opRoadArc,opSole,plantOp,sampleOpDrive,
  sampleOptimusRoad,setOpPart,solveOpFloor,stepOpDrive,suppressOpRepeat,
  type OpForm,type OpMove,type OpPoint,type OpPose,
} from './optimusRoadActions';
import {optimusRoadCameraDirections,sampleOptimusRoadCamera} from '../engine/optimusRoadCamera';

const dt=1/60;
const dyn={wheelSpinRad:0,steerAngleRad:0,elapsedSec:0,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt};
const hull=getCharacterBlueprints('optimus');
const source=(name:string)=>{
  const part=hull.find(p=>p.name===name);
  assert.ok(part,`missing real Optimus part: ${name}`);
  return part;
};
const rest=(form:OpForm='robot')=>sampleOpDrive(newOpDrive(),form,1);
function transformed(p:OpPose,s:FullForgePartBlueprint,at?:OpPoint){
  const home=at??(p.form==='robot'?s.mechaPos:s.truckPos);
  const result={x:home[0],y:home[1],z:home[2],rx:0,ry:0,rz:0};
  setOpPart(p,s,result);
  assert.ok(Object.values(result).every(Number.isFinite),`${p.move}: ${s.name} has a non-finite transform`);
  return result;
}
const point=(p:OpPose,s:FullForgePartBlueprint,at?:OpPoint)=>{
  const q=transformed(p,s,at);return new Vector3(q.x,q.y,q.z);
};
const palmL=source('PalmChassisBlock_L'),palmR=source('PalmChassisBlock_R');
const blade=source('MoltenEnergonMainBlade'),emitter=source('WaistPlasmaEmitterCore');
const swordDirection=new Vector3(0,1,0).applyEuler(new Euler(Math.PI*.73,-.06,-.28));
const swordTip=new Vector3(1.48,3.44,.44).addScaledVector(swordDirection,3.48).toArray() as OpPoint;
const cast=(move:OpMove,u:number,form:OpForm='robot')=>sampleOptimusRoad(move,u,form,1,0);

test('Optimus discrete skills do not repeat on held keys and the demo uses the four combat moves',()=>{
  assert.equal(OP_KEYS.size,13);
  for(const key of OP_KEYS){
    assert.equal(suppressOpRepeat('optimus',key,true),true);
    assert.equal(suppressOpRepeat('optimus',key,false),false);
    assert.equal(suppressOpRepeat('spider',key,true),false);
  }
  assert.equal(suppressOpRepeat('optimus','KeyA',true),false);
  assert.deepEqual(OP_DEMO,['backhand','packet','screen','clearance']);
});

test('X/F/R and the finisher request can preview without battle, speed or an incoming projectile',()=>{
  for(const move of Object.keys(OP_TIME) as OpMove[])for(const form of ['robot','vehicle'] as const){
    assert.equal(opGate(move,form,true,false,false,0),null);
    assert.equal(opGate(move,form,true,false,true,8),null);
    assert.ok(opGate(move,form,true,true,true,0));
    assert.ok(opGate(move,form,false,false,true,0));
  }
  // The router accepts vehicle T and transforms before starting this robot choreography.
  assert.equal(opGate('clearance','vehicle',true,false,false,0),null);
  assert.equal(opCanBranch('screen',.75,'clearance','robot'),true);
  assert.equal(opCanBranch('screen',.75,'clearance','vehicle'),false);
  assert.equal(opCanBranch('screen',.75,'backhand','robot'),true);
  assert.equal(opCanBranch('screen',.50,'backhand','robot'),false);
  assert.equal(opCanBranch('clearance',.8,'peel','robot'),false);
  assert.equal(opCoverWindow('screen',.34),false);
  assert.equal(opCoverWindow('shelter',.34),true);
  assert.equal(opRelayRight('relay',.72),false);
});

test('real-time and stalled frames deliver every attack beat once, including three X hits and two R hits',()=>{
  assert.equal(OP_BEATS.backhand?.length,3);
  assert.equal(OP_BEATS.screen?.length,2);
  assert.equal(OP_BEATS.packet?.length,1);
  assert.equal(OP_BEATS.clearance?.length,1);
  assert.ok(OP_TIME.clearance>=3&&OP_TIME.clearance<=4);
  for(const [move,beats] of Object.entries(OP_BEATS) as [OpMove,readonly number[]][])for(const step of [dt,.79,8]){
    let clock=0,index=0,done=false;
    const seen:number[]=[];
    for(let frame=0;frame<1000&&!done;frame++){
      const next=advanceOp(clock,step,move,index);
      assert.ok(next.sec>=clock);
      clock=next.sec;done=next.done;
      if(next.hit){seen.push(next.u);index++;}
    }
    assert.equal(done,true,`${move} did not finish`);
    assert.deepEqual(seen,beats);
    assert.equal(advanceOp(clock,step,move,index).hit,false);
  }
});

test('drive starts from rest, has signed reverse steering, and braking settles without a toggle prerequisite',()=>{
  let drive=newOpDrive();
  for(let i=0;i<60;i++)drive=stepOpDrive(drive,dt,true,-1,1,'vehicle');
  assert.ok(drive.speed<-3);
  assert.ok(opDriveTurn('vehicle',drive.speed,drive.steer,dt)<0);
  assert.equal(opDriveTurn('vehicle',0,1,dt),0);
  for(let i=0;i<90;i++)drive=stepOpDrive(drive,dt,false,-1,1,'vehicle');
  assert.equal(drive.speed,0);
  for(const length of [-2.3,3])for(const angle of [-.64,.51]){
    const a=opRoadArc(length,angle,.42),b=opRoadArc(length,angle,.420001);
    const side=(b.x-a.x)*Math.cos(a.yaw)-(b.z-a.z)*Math.sin(a.yaw);
    assert.ok(Math.abs(side)<1e-10);
    const along=(b.x-a.x)*Math.sin(a.yaw)+(b.z-a.z)*Math.cos(a.yaw);
    assert.equal(Math.sign(along),Math.sign(length));
  }
  assert.ok(cast('carry',.8,'vehicle').z>3);
  assert.ok(cast('shunt',.7,'vehicle').z<0);
  assert.ok(Math.abs(cast('peel',.8).x)>2);
});

test('weapon probes bind to the real existing blade and cannon in both forms',()=>{
  assert.equal(hull.filter(p=>opSole(p,'vehicle')>=0).length,6);
  assert.equal(hull.filter(p=>opSole(p,'robot')>=0).length,2);
  assert.equal(hull.filter(p=>opProbePart(p,'vehicle','blade')).length,0);
  for(const form of ['robot','vehicle'] as const){
    assert.deepEqual(hull.filter(p=>opProbePart(p,form,'emitter')).map(p=>p.name),['WaistPlasmaEmitterCore']);
  }
  const cover=hull.filter(p=>opProbePart(p,'robot','cover'));
  assert.ok(cover.length>=9&&cover.every(p=>p.limbBinding==='forearm_l'));
  assert.ok(hull.some(p=>p.name==='HeroicAutobotCrestShield'&&!opProbePart(p,'robot','cover')));
  assert.ok(hull.filter(p=>opProbePart(p,'robot','blade')).every(p=>p.limbBinding==='forearm_r'));
});

test('every action starts and ends on the same articulated rest hull without changing source geometry',()=>{
  const before=JSON.stringify(hull);
  const markers=[palmL,palmR,blade,emitter,source('WindshieldPane_L'),source('MainFootChassisSole_L'),source('MainFootChassisSole_R')];
  for(const form of ['robot','vehicle'] as const)for(const move of Object.keys(OP_TIME) as OpMove[])for(const u of [0,1]){
    const pose=cast(move,u,form).pose,idle=rest(form);
    for(const part of markers){
      assert.ok(point(pose,part).distanceTo(point(idle,part))<1e-7,`${form}/${move}/${u}/${part.name} does not return to its carrier`);
      const q=transformed(pose,part);
      const turn=new Quaternion().setFromEuler(new Euler(q.rx,q.ry,q.rz,'YXZ'));
      assert.ok(turn.angleTo(new Quaternion())<1e-6);
    }
    for(const field of ['chestOpen','matrixCharge','bladeCharge','cannonCharge','cannonDeploy','recoil','impact','grip'] as const)assert.equal(pose[field],0);
  }
  assert.equal(JSON.stringify(hull),before);
});

test('reduced motion keeps the same body, joints, weapon and attack timing',()=>{
  for(const move of ['backhand','packet','screen','clearance','enter','settle'] as const){
    for(const form of ['robot','vehicle'] as const)for(const u of [.12,.25,.45,.55,.66,.79,.92]){
      assert.deepEqual(sampleOptimusRoad(move,u,form,-1,0,true),sampleOptimusRoad(move,u,form,-1,0,false));
    }
  }
});

test('X has three distinct blade strokes driven by the waist and wrist while the body stays near its origin',()=>{
  const strikes=OP_BEATS.backhand!.map(u=>cast('backhand',u));
  const tips=strikes.map(s=>point(s.pose,blade,swordTip));
  // All three strokes can hit the same opponent; their approach paths must differ.
  const winds=[.12,.36,.64].map(u=>point(cast('backhand',u).pose,blade,swordTip));
  const strokes=tips.map((tip,i)=>tip.clone().sub(winds[i]));
  assert.ok(strokes.every(v=>v.length()>3));
  assert.ok(strokes[0].x< -2&&strokes[1].x>2);
  assert.ok(strokes[2].y< -4);
  assert.ok(strikes[0].pose.waistYaw>0&&strikes[1].pose.waistYaw<0);
  assert.ok(strikes.every(s=>Math.hypot(s.x,s.z)<.8));
  const guard=point(rest(),palmL);
  assert.ok(strikes.some(s=>point(s.pose,palmL).distanceTo(guard)>.5));
});

test('T opens the chest, joins both hands to the hilt, raises the sword and strikes before recovery',()=>{
  const door=source('WindshieldPane_L'),idle=rest();
  const reveal=cast('clearance',.23),hold=cast('clearance',.55),impact=cast('clearance',OP_BEATS.clearance![0]);
  assert.ok(point(reveal.pose,door).distanceTo(point(idle,door))>.35);
  assert.ok(hold.pose.matrixCharge>.9&&hold.pose.bladeCharge>.9);
  for(const u of [.45,.55,.66]){
    const pose=cast('clearance',u).pose,l=point(pose,palmL),r=point(pose,palmR);
    const hilt=point(pose,blade,[1.48,3.44,.44]);
    assert.ok(r.distanceTo(hilt)<1e-6,'the sword must remain in the right palm');
    assert.ok(l.distanceTo(r)>=.24&&l.distanceTo(r)<.38,`two-hand grip separated at ${u}: ${l.distanceTo(r)}`);
  }
  const raised=point(hold.pose,blade,swordTip),struck=point(impact.pose,blade,swordTip);
  assert.ok(raised.y>7);
  assert.ok(raised.distanceTo(struck)>5);
  assert.ok(struck.z>2);
  assert.ok(impact.z<.7);
  assert.ok(point(cast('clearance',1).pose,door).distanceTo(point(idle,door))<1e-7);
  for(const u of [.10,.40,.66,.90]){
    const t=cast('clearance',u),o=cast('relay',u);o.pose.move='clearance';
    assert.deepEqual(o,t);
  }
});

test('elbow, wrist and knee carriers remain connected throughout the authored moves',()=>{
  const anchor=(bind:FullForgePartBlueprint['limbBinding'],hand=false)=>({
    ...hull.find(p=>p.limbBinding===bind)!,name:hand?'PalmChassisBlock_Test':'CarrierJoint_Test',group:'smokestack_shoulders',
  }) as FullForgePartBlueprint;
  const almost=(a:Vector3,b:Vector3,why:string)=>assert.ok(a.distanceTo(b)<1e-6,why);
  for(const move of ['backhand','packet','screen','clearance','enter','settle','peel'] as const)for(const u of [.10,.25,.40,.55,.66,.79,.94]){
    const pose=cast(move,u).pose;
    for(const side of [-1,1] as const){
      const suffix=side<0?'l':'r',wrist:OpPoint=side<0?[-.78,3.48,.56]:[1.48,3.44,.44];
      const elbow:OpPoint=[side*1.37,4.10,.05],knee:OpPoint=[side*.65,2.04,.16];
      almost(point(pose,anchor(`arm_${suffix}`),elbow),point(pose,anchor(`forearm_${suffix}`),elbow),`${move}/${u}: detached elbow`);
      almost(point(pose,anchor(`forearm_${suffix}`),wrist),point(pose,anchor(`forearm_${suffix}`,true),wrist),`${move}/${u}: detached wrist`);
      almost(point(pose,anchor(`leg_${suffix}`),knee),point(pose,anchor(`shin_${suffix}`),knee),`${move}/${u}: detached knee`);
    }
  }
});

test('F uses an actual forearm brace and recoil; aim changes the physical emitter axis',()=>{
  const neutral=point(rest(),emitter),loaded=cast('packet',.40).pose,fired=cast('packet',.45).pose;
  assert.ok(point(loaded,emitter).distanceTo(neutral)>.5);
  assert.ok(point(fired,emitter).distanceTo(point(loaded,emitter))>.15);
  const trim=opPacketTrim(-25,30);
  assert.ok(trim.pitch>0&&trim.yaw>0);
  const aimed=cast('packet',.40).pose;
  aimed.left[0]+=trim.pitch;aimed.left[1]+=trim.yaw;
  const axis=(p:OpPose)=>{
    const t=transformed(p,emitter);
    return new Vector3(0,0,1).applyEuler(new Euler(t.rx,t.ry,t.rz,'YXZ'));
  };
  assert.ok(axis(aimed).angleTo(axis(loaded))>.3);
});

test('R can branch into X/F/T without snapping its wrists, weapon, chest or feet back to rest',()=>{
  const from=cast('screen',.75).pose;
  const markers:[FullForgePartBlueprint,OpPoint?][]=[
    [palmL],[palmR],[blade,swordTip],[source('WindshieldPane_L')],[source('MainFootChassisSole_L')],
  ];
  const quaternion=(p:OpPose,s:FullForgePartBlueprint)=>{
    const t=transformed(p,s);
    return new Quaternion().setFromEuler(new Euler(t.rx,t.ry,t.rz,'YXZ'));
  };
  for(const move of ['backhand','packet','clearance'] as const){
    const start=cast(move,0).pose;
    assert.equal(blendOpPose(from,start,0),start);
    for(const [part,at] of markers){
      assert.ok(point(start,part,at).distanceTo(point(from,part,at))<1e-6,`${move}: branch start moved ${part.name}`);
      assert.ok(quaternion(start,part).angleTo(quaternion(from,part))<1e-6,`${move}: branch start rotated ${part.name}`);
    }
    let previous=start;
    const frames=Math.ceil(OP_TIME[move]*.25/dt);
    for(let frame=1;frame<=frames;frame++){
      const u=.25*frame/frames,t=u/.25,w=t*t*(3-2*t),pose=cast(move,u).pose;
      blendOpPose(from,pose,w);
      for(const [part,at] of markers){
        const distance=point(pose,part,at).distanceTo(point(previous,part,at));
        assert.ok(distance<(part===blade?1.25:.40),`${move}: discontinuity in ${part.name}: ${distance}`);
      }
      previous=pose;
    }
    const authored=cast(move,.25).pose;
    for(const [part,at] of markers){
      assert.ok(point(previous,part,at).distanceTo(point(authored,part,at))<1e-6);
      assert.ok(quaternion(previous,part).angleTo(quaternion(authored,part))<1e-6);
    }
  }
});

test('the grille cannon deploys above its support and recoils before returning to the truck',()=>{
  assert.ok(emitter.truckPos[2]>2.8,'the reused cannon ring must be mounted in the front grille, not hidden at the trailer');
  const neutral=point(rest('vehicle'),emitter),loaded=point(cast('packet',.35,'vehicle').pose,emitter),fired=point(cast('packet',.45,'vehicle').pose,emitter);
  assert.ok(loaded.y>neutral.y+.12);
  assert.ok(loaded.z>neutral.z+.15);
  assert.ok(fired.z<loaded.z-.15);
  assert.ok(point(cast('packet',1,'vehicle').pose,emitter).distanceTo(neutral)<1e-7);
  const aimed=cast('packet',.45,'vehicle').pose;
  aimed.left[0]=.25;aimed.left[1]=.40;
  const axis=(pose:OpPose)=>{
    const t=transformed(pose,emitter);
    return new Vector3(0,0,1).applyEuler(new Euler(t.rx,t.ry,t.rz,'YXZ'));
  };
  assert.ok(axis(aimed).angleTo(axis(cast('packet',.45,'vehicle').pose))>.4);
});

test('jump height survives floor solving and airborne feet are not counted as planted',()=>{
  const jump=cast('enter',.44).pose;
  assert.ok(jump.rootLift>1.9);
  const planted=plantOp(jump,null,{x:0,z:0,yaw:0},()=>({x:0,z:0,yaw:0}));
  assert.deepEqual(planted.load,[false,false]);
  const floor=.025+jump.rootLift;
  const result=solveOpFloor(jump,{floor,pads:[floor+jump.height[0],floor+jump.height[1]]},planted.load,[0,0])!;
  assert.ok(Math.abs(result.dy)<1e-9);
  assert.equal(result.count,0);
  const landed=cast('enter',1).pose;
  assert.equal(landed.rootLift,0);
  assert.equal(solveOpFloor(landed,{floor:.025,pads:[.025,.025]},[true,true],[0,0])?.count,2);
});

test('actual rig muzzles are finite in both forms and the raised sword fits wide and portrait cameras',()=>{
  const rig=createCybertronForge514Rig(true,1,'optimus');
  try{
    for(const form of ['robot','vehicle'] as const){
      const pose=cast('packet',.45,form).pose;pose.probe='emitter';
      rig.update(form==='robot'?1:0,{...dyn,signatureArticulation:pose});
      const muzzle=rig.getOptimusRoadGeometry().emitter;
      assert.ok(muzzle,`${form} must fire from a real mesh probe`);
      assert.ok([...muzzle.origin,...muzzle.axis].every(Number.isFinite));
      assert.ok(Math.abs(new Vector3(...muzzle.axis).length()-1)<1e-6);
      if(form==='vehicle')assert.ok(muzzle.origin[2]>2.5);
    }
    for(const phase of [.15,.33,.50,.66,.84,.99]){
      const pose=cast('clearance',phase).pose;
      rig.update(1,{...dyn,signatureArticulation:pose});
      for(const aspect of [16/9,9/16]){
        const input={yaw:.2,aspect,phase,move:'clearance' as const};
        const points=rig.getOptimusRoadProjection(optimusRoadCameraDirections(input));
        const shot=sampleOptimusRoadCamera({...input,points})!;
        assert.ok(shot);
        const camera=new PerspectiveCamera(shot.fov,aspect,.05,300);
        camera.position.fromArray(shot.position);camera.lookAt(...shot.target);camera.updateMatrixWorld();
        for(const p of points){
          const q=new Vector3(...p).project(camera);
          assert.ok(Math.abs(q.x)<.84&&Math.abs(q.y)<.78,`clipped at phase ${phase}, aspect ${aspect}: ${q.toArray()}`);
        }
        assert.equal(sampleOptimusRoadCamera({...input,points,manual:true}),null);
        assert.equal(sampleOptimusRoadCamera({...input,points,reduced:true})?.weight,0);
      }
    }
  }finally{rig.dispose();}
});

