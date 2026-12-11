import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Box3, DoubleSide, Matrix4, Mesh, MeshBasicMaterial, Raycaster, Vector3 } from 'three';
import { createCybertronForge514Rig, getCharacterBlueprints } from './forgeAssembly514';
import { createGrimlockRoleGeometry, grimlockModuleForPart } from './grimlockRoleGeometry';
import { grimGroup, grimPad, newGrimPose, sampleGrimlockCommand, setGrimPart } from './grimlockCommandStance';

test('the Grimlock modules own finite non-placeholder surface geometry', () => {
  const geometry=createGrimlockRoleGeometry();
  for(const [name,g] of Object.entries(geometry)){
    const a=g.getAttribute('position'),n=g.getAttribute('normal'),uv=g.getAttribute('uv');
    assert.ok(a.count>=24&&n?.count===a.count&&uv?.count===a.count,name);
    assert.ok(a.array.every(Number.isFinite),name);
    g.computeBoundingBox();
    const span=g.boundingBox!.getSize(new Vector3());
    assert.ok([span.x,span.y,span.z].every(value=>value>0.01),name);
  }
  const geom=geometry.grimlockEyeWell, mesh=new Mesh(geom,new MeshBasicMaterial({side:DoubleSide}));
  mesh.updateMatrixWorld(true);
  const ray=(x:number,y:number)=>new Raycaster(new Vector3(x,y,1),new Vector3(0,0,-1)).intersectObject(mesh);
  assert.equal(ray(0,0).length,0,'actual optical opening extends through the shroud');
  assert.ok(ray(.112,0).length>0,'aperture still has a real wall');
  mesh.material.dispose();
  for(const g of Object.values(geometry))g.dispose();
});

test('the same attributed shape assembles into a reading T-Rex and distinct commander',()=>{
  const parts=getCharacterBlueprints('grimlock');
  const find=(name:string)=>{const part=parts.find(p=>p.name===name);assert.ok(part,name);return part;};
  const modules=new Set(parts.map(p=>grimlockModuleForPart(p.name)));
  assert.ok(!modules.has(null));
  for(const key of ['skull','jaw','eyes','foreclaw','spine','shoulder','hip','hindLeg','hindFoot','tail','helm','throat'] as const){
    assert.ok(modules.has(key),key);
  }
  const twoClaws=parts.filter(p=>p.geoKind==='grimlockForeFinger');
  assert.equal(twoClaws.length,4);
  for(const [parity,pad] of [[0,448],[1,449]] as const){
    const branch=twoClaws.filter(p=>p.name.endsWith('_'+(36+parity))||p.name.endsWith('_'+(54+parity)));
    const [a,b]=branch;
    assert.equal(branch.length,2);
    assert.ok(Math.abs(a.truckPos[0]-b.truckPos[0])>.1);
    assert.ok(a.truckPos[1]>1&&b.truckPos[1]>1);
    assert.notEqual(a.truckRot[1],b.truckRot[1]);
    assert.equal(grimPad(find('RexDigitigradeTalon_'+pad)),parity);
  }
  const caps=parts.filter(p=>p.geoKind==='grimlockToeCap');
  assert.ok(caps.length>0&&caps.every(p=>grimPad(p)===-1&&grimlockModuleForPart(p.name)==='hindFoot'));
  assert.ok(parts.filter(p=>grimPad(p)>=0).every(p=>p.geoKind==='clawToeSegment'),'preserve established contact sole geometries');
  const optics=parts.filter(p=>p.geoKind==='grimlockHelmOptic');
  assert.equal(optics.length,2);
  assert.ok(optics.every(p=>p.limbBinding==='head'&&Math.abs(p.mechaPos[0])>.08));
  const muzzle=find('RexSkullThroatPlasmaMuzzle'),clamp=find('RexTailPincerBlade_PrimaryCore');
  assert.equal(grimGroup(muzzle,'breath','robot'),3);
  assert.equal(grimGroup(clamp,'pincer','robot'),2);
  assert.equal(muzzle.limbBinding,'forearm_r');
  assert.equal(clamp.limbBinding,'forearm_l');
  for(const p of parts.filter(p=>/_Fang_/.test(p.name))){
    assert.equal(grimGroup(p,'crush','beast'),p.name.includes('Lower')?0:1);
    assert.equal(p.limbBinding,'forearm_r');
  }
});

test('native Beast motion folds both real fingers locally through the arm hierarchy, robot keeps folded assemblies',()=>{
  const parts=getCharacterBlueprints('grimlock'), make=(p:typeof parts[number],form:'beast'|'robot')=>{
    const [x,y,z]=form==='beast'?p.truckPos:p.mechaPos,[rx,ry,rz]=form==='beast'?p.truckRot:p.mechaRot;
    return {x,y,z,rx,ry,rz};
  };
  const pluck=(i:number)=>parts.find(p=>p.name==='RexTinyForeclaw_'+i)!;
  for(const side of [0,1]){
    const elbow=pluck(16+side), wrist=pluck(34+side), a=pluck(36+side),b=pluck(54+side);
    assert.equal(elbow.geoKind,'grimlockForeJoint'); assert.equal(wrist.geoKind,'grimlockForeJoint');
    const pose=newGrimPose('beast',-1); pose.neck=.44; pose.lift[(1-side) as 0|1]=.19;
    const e=make(elbow,'beast'), w=make(wrist,'beast'), fa=make(a,'beast'),fb=make(b,'beast');
    for(const [part,pos] of [[elbow,e],[wrist,w],[a,fa],[b,fb]] as const)assert.equal(setGrimPart(pose,part,pos),true);
    assert.ok(Math.abs((fa.rx-a.truckRot[0])-(fb.rx-b.truckRot[0]))>.012,'each finger has its own amount of curl');
    assert.ok(Math.abs(fa.x-fb.x)>.10);
    assert.ok(Math.hypot(fa.x-w.x,fa.y-w.y,fa.z-w.z)<.17);
    assert.ok(Math.hypot(e.x-w.x,e.y-w.y,e.z-w.z)<.22);
    const robot=newGrimPose('robot',-1); robot.neck=.44;
    const pos=make(a,'robot'), initial=make(a,'robot'); setGrimPart(robot,a,pos);
    for(const axis of ['x','y','z','rx','ry','rz'] as const) assert.ok(Math.abs(pos[axis]-initial[axis])<1e-12,axis);
  }
});


test('active Beast throat yokes carry the visible core back into the rear hull, independent of bite hit groups',()=>{
  (globalThis as any).document??={createElement:()=>({getContext:()=>null})};
  const rig=createCybertronForge514Rig(true,0,'grimlock'),pts=new Vector3(),mat=new Matrix4();
  try {
    for(const u of [.427807,.481283,.525847]){
      const pose=sampleGrimlockCommand('crush',u,'beast',-1).pose;
      for(let i=0;i<4;i++)rig.update(0,{
        wheelSpinRad:0,steerAngleRad:0,elapsedSec:u*1.87,walkPhaseRad:0,walkAmplitude:0,swordSlashPhase:0,cannonRecoil:0,dt:1/60,signatureArticulation:pose,
      });
      const shot=rig.snapshotGrimlockInspection()!;
      try {
        function worldBounds(name:string){
          const piece=shot.parts.find(x=>x.name===name)!;
          assert.ok(piece,name); mat.fromArray(piece.matrix);
          const a=shot.geometry.get(piece.geometryKey)!.getAttribute('position'),b=new Box3();
          for(let i=0;i<a.count;i++)b.expandByPoint(pts.fromBufferAttribute(a,i).applyMatrix4(mat));
          return b;
        }
        const nozzle=worldBounds('RexSkullThroatPlasmaMuzzle');
        for(const [yokeName,hullName] of [['RexUpperSkullCannon_0','RexTyrantGildedTorso_466'],['RexUpperSkullCannon_1','RexTyrantGildedTorso_467']]){
          const yoke=worldBounds(yokeName),hull=worldBounds(hullName);
          // Broad-phase seating regression; literal triangle witnesses are independently checked.
          assert.ok(yoke.clone().expandByScalar(.02).intersectsBox(nozzle),yokeName+':core:'+u);
          assert.ok(yoke.clone().expandByScalar(.02).intersectsBox(hull),yokeName+':hull:'+u);
          assert.equal(grimGroup(getCharacterBlueprints('grimlock').find(x=>x.name===yokeName)!,'crush','beast'),-1);
        }
      } finally {shot.dispose();}
    }
  } finally {rig.dispose();}
});
