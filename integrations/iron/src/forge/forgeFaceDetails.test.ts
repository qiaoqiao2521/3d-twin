import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Box3, Vector3 } from 'three';
import { createCybertronForge514Rig, getCharacterBlueprints } from './forgeAssembly514';
import { buildForgeFaceDetailPlan } from './forgeFaceDetails';
import { applyIconicAnimalPartLiveDynamicsInPlace } from './iconicFourAnimalsBlueprints';
import { buildProceduralCharacterSceneForGlb, FORGE_CHARACTER_ROSTER } from './forgeCharacters';

test('all 87 face profiles have finite visible geometry and preserve conserved part IDs', () => {
  assert.equal(FORGE_CHARACTER_ROSTER.length, 87);
  for (const { id } of FORGE_CHARACTER_ROSTER) {
    const parts = getCharacterBlueprints(id);
    assert.equal(parts.length, 2480, id);
    assert.equal(parts.every((p, n) => p.id === n), true, id);
    const plan = buildForgeFaceDetailPlan(id, parts);
    if(id==='j_stegosaurus'){
      assert.deepEqual(plan,{alt:null,robot:null});
      assert.deepEqual(parts.filter(x=>x.geoKind==='stegoLens').map(x=>x.name).sort(),['StegoSwordDemonMask_188','StegoSwordDemonMask_189']);
      continue;
    }
    if(id==='sh_zhuque'){
      assert.deepEqual(plan,{alt:null,robot:null});
      assert.deepEqual(parts.filter(x=>x.geoKind==='zhuEye').map(x=>x.name).sort(),['ZhuquePhoenixHelm_Eye_L','ZhuquePhoenixHelm_Eye_R']);
      continue;
    }
    if(id==='j_pteranodon'){
      assert.equal(plan.alt,null);assert.equal(plan.robot,null);
      assert.deepEqual(parts.filter(x=>x.geoKind==='ptLens').map(x=>x.name).sort(),['PteraSkyArcherHelm_128','PteraSkyArcherHelm_129']);
      continue;
    }
    if(id==='j_allosaurus'){
      assert.equal(plan.alt,null);assert.equal(plan.robot,null);
      assert.deepEqual(parts.filter(x=>x.geoKind==='alloSight').map(x=>x.name).sort(),['AlloOniBerserkerHelm_96','AlloOniBerserkerHelm_97']);
      continue;
    }
    if(id==='j_dilophosaurus'){
      assert.equal(plan.alt,null);assert.equal(plan.robot,null);
      assert.deepEqual(parts.filter(x=>x.geoKind==='diloEye').map(x=>x.name).sort(),['DilophoOniTricksterMask_120','DilophoOniTricksterMask_121']);
      continue;
    }
    if(id==='j_parasaurolophus'){
      assert.equal(plan.alt,null);assert.equal(plan.robot,null);
      assert.deepEqual(parts.filter(x=>x.geoKind==='paraOptic').map(x=>x.name).sort(),['ParasaurSonarHelm_108','ParasaurSonarHelm_109']);
      continue;
    }
    if (id === 'j_ankylosaurus') {
      assert.equal(plan.alt,null);assert.equal(plan.robot,null);
      assert.deepEqual(parts.filter(p=>p.geoKind==='ankyloOptic').map(p=>p.name).sort(),
        ['AnkyloBarrelSlitOptic_0','AnkyloBarrelSlitOptic_1','AnkyloBarrelSlitOptic_2','AnkyloBarrelSlitOptic_3']);
      continue;
    }
    if (id === 'j_spinosaurus') {
      assert.equal(plan.alt,null);assert.equal(plan.robot,null);
      assert.deepEqual(parts.filter(p=>p.geoKind==='spinoOptic').map(p=>p.name).sort(),
        ['SpinoSeaEmperorHelm_114','SpinoSeaEmperorHelm_115','SpinoSeaEmperorHelm_116','SpinoSeaEmperorHelm_117']);
      continue;
    }
    if (id === 'j_velociraptor') {
      assert.equal(plan.alt,null);assert.equal(plan.robot,null);
      assert.deepEqual(parts.filter(p=>p.geoKind==='raptorOptic').map(p=>p.name).sort(),
        ['RaptorHeadChest_88','RaptorHeadChest_89','RaptorShinobiSlitVisor_0','RaptorShinobiSlitVisor_1']);
      continue;
    }
    if (id === 'b_crocodile') {
      assert.equal(plan.alt,null);assert.equal(plan.robot,null);
      const pair=parts.filter(p=>/^CrocDreadHelm_[23]$/.test(p.name));
      assert.equal(pair.length,2);
      assert.ok(pair.every(p=>p.geoKind==='opticVisorStrip'&&p.matKey==='energonOrange'&&p.baseScale.every(a=>a>=.28)));
      continue;
    }
    if (id === 'j_triceratops') {
      assert.equal(plan.alt,null,'no separate creature face shrinks away in the physical fold');
      assert.equal(plan.robot,null,'no separate visor pops in at the end of the physical fold');
      const mounted=parts.filter(p=>p.name==='TriceraCorinthianHelm_72'||p.name==='TriceraCorinthianHelm_73');
      assert.equal(mounted.length,2);
      assert.ok(mounted.every(p=>p.geoKind==='opticVisorStrip'&&p.matKey==='opticCyan'&&p.baseScale.every(a=>a>=.22)));
      continue;
    }
    if (id === 'j_brachiosaurus') {
      assert.equal(plan.alt, null, 'native socket has no interchangeable lizard overlay');
      assert.equal(plan.robot, null, 'native lens has no generic scanner overlay');
      const lenses=parts.filter(p=>p.geoKind==='brachioLens');
      assert.deepEqual(lenses.map(p=>p.name).sort(),[
        'BrachioNeckRail_342','BrachioNeckRail_343','BrachioSniperHelm_116','BrachioSniperHelm_117']);
      assert.ok(lenses.every(p=>p.truckPos.every(Number.isFinite)&&p.mechaPos.every(Number.isFinite)&&p.baseScale.every(v=>v>=.22)));
      continue;
    }
    if (id === 'skydragon') {
      assert.equal(plan.alt, null);
      assert.equal(plan.robot, null);
      assert.ok(parts.some(p=>p.name==='DragonShoulderCranium_0'&&p.geoKind==='sculptedRoundInsert'));
      assert.ok(parts.some(p=>p.name==='DragonWarGodCrownHelm_178'&&p.geoKind==='sculptedRoundInsert'));
      continue;
    }
    if (id === 'grimlock') {
      assert.equal(plan.alt, null, 'original eye wells, not procedural overlay');
      assert.equal(plan.robot, null);
      assert.equal(parts.filter(p=>p.geoKind==='grimlockEyeLens').length,2);
      assert.equal(parts.filter(p=>p.geoKind==='grimlockHelmOptic').length,2);
      continue;
    }
    if(id==='m_octopus'){
      assert.deepEqual(plan,{alt:null,robot:null});
      const optics=parts.filter(p=>p.geoKind==='octLens');
      assert.equal(optics.length,4);
      assert.ok(optics.every(p=>p.truckPos.every(Number.isFinite)&&p.mechaPos.every(Number.isFinite)&&p.baseScale.every(v=>v>=.15)));
      continue;
    }
    if (id === 'm_jellyfish') {
      assert.deepEqual(plan,{alt:null,robot:null},'no faded clone face atop a physical hood');
      const lenses=parts.filter(p=>p.geoKind==='medusaLens'&&p.matKey==='medusaEye');
      assert.deepEqual(lenses.map(p=>p.name),['MedusaOracleHelm_2','MedusaOracleHelm_3']);
      assert.ok(lenses.every((l,i)=>l.mechaPos[0]*(i?1:-1)>0));
      continue;
    }
    if (id === 'm_crab') {
      assert.deepEqual(plan,{alt:null,robot:null},'no duplicate crab face fading between states');
      const eyes=parts.filter(p=>p.geoKind==='crabIris'&&p.matKey==='crabLensAmber');
      assert.deepEqual(eyes.map(p=>p.name),['CrabFortressHelm_2','CrabFortressHelm_3']);
      assert.ok(eyes[0].truckPos[0]<0&&eyes[1].truckPos[0]>0&&eyes[0].mechaPos[0]<0&&eyes[1].mechaPos[0]>0);
      continue;
    }
    if (id === 'spider') {
      assert.equal(plan.alt, null, 'no overlapping legacy eye overlay');
      assert.equal(plan.robot, null);
      continue; // true eye construction checked below
    }
    if(id==='b_kangaroo'){
      assert.deepEqual(plan,{alt:null,robot:null});
      const seats=parts.filter(p=>/^RooStrikerHelm_1[01]$/.test(p.name));
      const lenses=parts.filter(p=>/^RooStrikerHelm_1[23]$/.test(p.name));
      assert.equal(seats.length,2);assert.equal(lenses.length,2);
      for(const mode of ['truckPos','mechaPos'] as const)for(let i=0;i<2;i++){
        assert.equal(lenses[i].matKey,'opticCyan');
        assert.ok(lenses[i][mode][0]*(i?1:-1)>0&&lenses[i][mode][2]>seats[i][mode][2]);
        assert.ok(Math.hypot(...lenses[i][mode].map((v,k)=>v-seats[i][mode][k]))<.116);
      }
      continue;
    }
    if (id === 'b_tiger') {
      assert.deepEqual(plan,{alt:null,robot:null},'no swapping or hiding Tiger face hardware');
      for(const pair of [
        {stem:'TigerHeadFurnace_',lens:[16,17],seat:[14,15],field:'truckPos',mat:'energonOrange'},
        {stem:'TigerMartialGodHelm_',lens:[6,7],seat:[4,5],field:'mechaPos',mat:'opticCyan'},
      ] as const)for(let i=0;i<2;i++){
        const lens=parts.find(p=>p.name===pair.stem+pair.lens[i])!,seat=parts.find(p=>p.name===pair.stem+pair.seat[i])!;
        assert.equal(lens.matKey,pair.mat);
        assert.ok(lens[pair.field][0]*(i?1:-1)>0);
        assert.ok(lens[pair.field][2]>seat[pair.field][2]);
        assert.ok(Math.hypot(...lens[pair.field].map((x,j)=>x-seat[pair.field][j]))<.10);
      }
      continue;
    }
    if (id === 'b_panda') {
      assert.deepEqual(plan,{alt:null,robot:null},'mounted lenses must not be replaced by a camera-only face');
      const eyes=parts.filter(p=>/^PandaMasterHelm_5[01]$/.test(p.name)),pads=parts.filter(p=>/^PandaMasterHelm_4[89]$/.test(p.name));
      assert.equal(eyes.length,2);assert.equal(pads.length,2);
      assert.ok(eyes.every(p=>p.geoKind==='sculptedHeadShell'&&p.matKey==='opticCyan'&&p.limbBinding==='head'&&p.baseScale.every(v=>v>=.22)));
      assert.ok(pads.every(p=>p.matKey==='brushedTitanium'&&p.limbBinding==='head'));
      for(const field of ['truckPos','mechaPos'] as const)for(let i=0;i<2;i++){
        assert.ok(Number.isFinite(eyes[i][field][2])&&eyes[i][field][2]>pads[i][field][2]);
        assert.ok(Math.hypot(...eyes[i][field].map((v,k)=>v-pads[i][field][k]))<.075,'each lens fits its actual bilateral mounting seat');
      }
      continue;
    }
    if (id === 'b_chimp') {
      assert.equal(plan.alt, null, id);
      assert.equal(plan.robot, null, id);
      const sculpt = parts.filter(p => p.name.startsWith('ChimpRoaringFangHelm_')&&p.geoKind.startsWith('sculpted'));
      assert.equal(sculpt.length, 26);
      assert.equal(parts.filter(p=>p.name.startsWith('ChimpKnuckleHammer_')&&p.geoKind==='sculptedHeadShell').length,80);
      for (const label of ['NeckRoot', 'Cranium', 'Muzzle', 'Mandible', 'AmberLensL', 'AmberLensR', 'EarL', 'EarR']) {
        assert.ok(sculpt.some(p => p.name === 'ChimpRoaringFangHelm_' + label), label);
      }
      assert.ok(sculpt.every(p => p.limbBinding === 'head' && p.group === 'commander_head_weapons'));
      continue;
    }
    for (const mode of ['alt', 'robot'] as const) {
      const e = plan[mode];
      assert.ok(e && e.pieces.length >= 4, id + ':' + mode);
      assert.ok(parts[e.attachmentId], id + ':' + mode);
      assert.equal(new Set(e.pieces.map(p => p.name)).size, e.pieces.length);
      for (const p of e.pieces) {
        assert.ok(p.position.every(Number.isFinite));
        assert.ok(p.rotation.every(Number.isFinite));
        assert.ok(p.scale.every(v => Number.isFinite(v) && v > 0));
        assert.ok(Math.hypot(...p.position.map((v, i) => v - e.origin[i])) < 2.8);
      }
    }
  }
});

test('Spider has eight individual eye apertures on a real head; tapered tips stay on eight leg chains', () => {
  const parts = getCharacterBlueprints('spider');
  const bridge = parts.find(p => p.name === 'SpiderProsomaOcularBridge')!;
  assert.equal(bridge.geoKind, 'sculptedHeadShell');
  assert.equal(bridge.limbBinding, 'head');
  const optics = parts.filter(p => p.name.startsWith('SpiderEightEyeArray_'));
  const sockets = parts.filter(p => p.name.startsWith('SpiderProsomaSocket_'));
  assert.equal(optics.length, 8);
  assert.equal(sockets.length, 8);
  for (const eye of optics) {
    const socket = sockets.find(p => p.name.endsWith(eye.name.slice('SpiderEightEyeArray'.length)))!;
    assert.equal(eye.limbBinding, 'head');
    assert.equal(socket.limbBinding, 'head');
    assert.equal(eye.geoKind, 'sculptedHeadShell');
    assert.equal(socket.geoKind, 'sculptedRoundInsert');
    assert.equal(socket.matKey, 'carbonStealth');
    for (const ep of ['truckPos', 'mechaPos'] as const) {
      assert.deepEqual(eye[ep].slice(0, 2), socket[ep].slice(0, 2));
      assert.ok(eye[ep][2] > socket[ep][2]);
      assert.ok(optics.every(next => next === eye ||
        Math.hypot(eye[ep][0]-next[ep][0],eye[ep][1]-next[ep][1]) >
        (Math.min(eye.baseScale[0],eye.baseScale[1]) + Math.min(next.baseScale[0],next.baseScale[1])) * .04));
    }
  }
  const hooks = parts.filter(p => p.geoKind === 'spiderTarsalClaw');
  assert.equal(hooks.length, 60);
  for (const side of ['L','R']) for (let pair=0;pair<4;pair++){
    const links=hooks.filter(p=>p.name.startsWith('SpiderDorsalSpear_'+side+'_'+pair+'_'));
    assert.equal(links.length,pair < 2 ? 8 : 7);
    const [first,last]=[links[0],links.at(-1)!];
    assert.ok(last.baseScale[0] <= first.baseScale[0] * .72, last.name);
    assert.equal(last.beastAnim?.role,'leg');
    assert.equal(last.beastAnim?.limbIndex,pair);
  }
});

test('vehicle front trim is functional geometry, not an animal or robot face', () => {
  const criteria = {
    optimus: ['WarmProjectorL-1', 'RadiatorFrame1'],
    bumblebee: ['LampHousingL', 'RadiatorFrame1'],
    superion: ['RadomeTopSensorHood', 'RadomeSensorWindow'],
    devastator: ['LampHousingL', 'BladeLipCenter'],
  } as const;
  for (const id of Object.keys(criteria) as Array<keyof typeof criteria>) {
    const alt = buildForgeFaceDetailPlan(id, getCharacterBlueprints(id)).alt!;
    for (const name of criteria[id]) assert.ok(alt.pieces.some(p => p.name === name));
    assert.ok(alt.pieces.every(p => !/eye|brow|muzzle|cheek/i.test(p.name)));
  }
});

test('live face trim follows the rig, disappears in mid-morph and X-ray, and never counts as a conserved part', () => {
  const rig = createCybertronForge514Rig(true);
  const update = (progress: number, elapsedSec = 0) => rig.update(progress, {
    wheelSpinRad: elapsedSec * 3, steerAngleRad: 0.2, elapsedSec,
    walkPhaseRad: elapsedSec, walkAmplitude: 1, swordSlashPhase: 0, cannonRecoil: 0,
  });
  try {
    for (const id of ['optimus', 'b_lion', 'b_owl', 'b_chimp'] as const) {
      rig.setCharacter(id);
      update(0);
      const alt = rig.root.getObjectByName('FaceDetail_alt');
      const robot = rig.root.getObjectByName('FaceDetail_robot');
      assert.equal(rig.auditConservation().visibleParts, 2480);
      if (id === 'b_chimp') {
        assert.equal(alt, undefined);
        assert.equal(robot, undefined);
        continue;
      }
      assert.ok(alt?.visible);
      assert.equal(robot?.visible, false);
      const extent = new Box3().setFromObject(alt);
      assert.ok(extent.getSize(new Vector3()).length() > 0.1);
      const before = alt.position.clone();
      update(0, 0.33);
      if (id !== 'optimus') assert.ok(alt.position.distanceTo(before) > 0.0001, id);
      update(0.5);
      assert.equal(alt.visible, false);
      assert.equal(robot?.visible, false);
      update(1);
      assert.equal(alt.visible, false);
      assert.ok(robot?.visible);
      rig.setXRayGroup('commander_head_weapons');
      update(1);
      assert.equal(robot.visible, false);
      rig.setXRayGroup(null);
      assert.equal(rig.auditConservation().totalParts, 2480);
    }
  } finally {
    rig.dispose();
  }
});

test('procedural GLB scene bakes endpoint trim into material meshes', () => {
  const id = 'superion';
  const full = getCharacterBlueprints(id);
  const endpoints = buildForgeFaceDetailPlan(id, full);
  const specimen = full.filter(p => p.id === endpoints.alt?.attachmentId || p.id === endpoints.robot?.attachmentId);
  for (const mode of ['alt', 'mecha'] as const) {
    const plain = buildProceduralCharacterSceneForGlb(specimen, mode);
    const detailed = buildProceduralCharacterSceneForGlb(specimen, mode, id);
    const count = (r: typeof plain) => r.scene.children.reduce((n, object) => {
      if ('geometry' in object) {
        return n + (object.geometry as { attributes: { position: { count: number } } }).attributes.position.count;
      }
      return n;
    }, 0);
    assert.ok(count(detailed) > count(plain), mode);
  }
});

test('megalodon lower jaw opens about stationary bilateral hinge points', () => {
  const parts = getCharacterBlueprints('b_shark');
  const at = (name: string, t: number) => {
    const p = parts.find(q => q.name === name)!;
    const io = { pos: [...p.truckPos] as [number, number, number], rot: [...p.truckRot] as [number, number, number] };
    applyIconicAnimalPartLiveDynamicsInPlace('b_shark', p, 0, 1, 0, t, io);
    return new Vector3(...io.pos);
  };
  const peak = Math.PI / (2 * 3.1);
  for (const k of [0, 139]) {
    const name = 'SharkBiteJaw_' + k;
    assert.ok(at(name, 0).distanceTo(at(name, peak)) < 0.0001, name);
  }
  assert.ok(at('SharkBiteJaw_70', 0).y - at('SharkBiteJaw_70', peak).y > 0.15);
  assert.equal(parts.length, 2480);
});
