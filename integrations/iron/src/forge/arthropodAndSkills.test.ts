import {OP_TIME} from './optimusRoadActions';
import {SILK_MOVES} from './spiderSilkStance';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {ROO_TIMES} from './kangarooImpulse';
import {TIGER_DUR} from './tigerProwlActions';
import {ZHU_MOVES} from './zhuqueActions';
import {
  FORGE_TARGET_PART_COUNT,
  evaluateConservedPartPoseInPlace,
  type SignatureGroupId,
} from './forgeKinematics';
import { FORGE_CHARACTER_ROSTER } from './forgeCharacters';
import { getCharacterSignatureGroups } from './classicSevenProfiles';
import {
  ARTHROPOD_AVIAN_MARINE_IDS,
  DEFAULT_CLASSIC_TRAJECTORY_STATE_FOR_TEST,
} from './arthropodAvianMarineTestHelpers';
import {
  ARTHROPOD_8_SIGNATURE_GROUPS,
  evaluateArthropodWholeRigTrajectoryInPlace,
  formatArthropodTransformPhaseReadout,
} from './arthropodAvianMarineProfiles';
import { buildArthropodAvianMarine2480Blueprints } from './arthropodAvianMarineBlueprints';
import {
  CHARACTER_SKILL_REGISTRY,
  evaluateCharacterSkillKinematicsInPlace,
  evaluateLockedCombatCameraShotInPlace,
  getCharacterSkillLoadout,
  type EvaluatedSkillKinematics,
  type LockedCombatCameraShot,
} from './characterSignatureSkills';

const EXPECTED_GROUP_COUNTS: Record<SignatureGroupId, number> = {
  windshield_matrix: 360,
  grille_abdomen: 420,
  smokestack_shoulders: 480,
  six_wheels: 360,
  chassis_legs_wings: 580,
  commander_head_weapons: 280,
};

const EXPECTED_VERBATIM_XRAY_LABELS: Record<string, string[]> = {
  b_scorpion: [
    '液压双螯·锯齿粉碎巨钳',
    '倒卷毒尾·过顶电浆狙击针',
    '八条步足·肋部外露排刺',
    '扁平背甲·重型防弹胸板',
    '复眼口器·凶煞魔神战盔',
    '腹底节板·低伏重装战腿',
  ],
  b_centipede: [
    '多节虫躯·S形外露战脊',
    '密集百足·六臂阿修罗镰刀',
    '尾端节肢·电磁九节长鞭',
    '剧毒颚钩·凶神双肩倒刺',
    '触角双须·狂魔长翎头冠',
    '逆曲节足·外八字利爪腿',
  ],
  b_cobra: [
    '修长蛇躯·无足盘蛇底座',
    '威慑颈兜·法老皇冠肩领',
    '致命毒牙·双持淬毒刺剑',
    '蛇腹鳞片·柔韧锁子腹甲',
    '分叉蛇信·激光锁定瞄准',
    '竖瞳蛇皇盔·催眠威压',
  ],
  b_bat: [
    '膜质骨翼·哥特伯爵披风',
    '巨型耳廓·超声波尖耳盔',
    '鼻叶声呐·胸前暗能炉心',
    '翼指钩爪·猩红利爪手',
    '倒挂后爪·浮空幽灵战靴',
    '吸能獠牙·暗紫脉冲球',
  ],
  b_owl: [
    '静音双翼·合拢燕尾风衣',
    '集音面盘·270°转首星瞳盔',
    '初级飞羽·浮游羽刃飞镖',
    '反曲鸟胫·趾行暗杀爪腿',
    '扇形尾羽·后摆推进裙甲',
    '羽冠耳簇·全息夜视仪',
  ],
  cyber_falcon: [
    '流线鹰首·破风胸甲核心',
    '后掠猛禽翼·背后X型刀翼',
    '锋利鹰爪·反曲浮空战足',
    '尾羽舵面·腰部矢量喷口',
    '尖锐鹰喙·空战破风头盔',
    '翼缘羽刃·双腕等离子光刀',
  ],
  b_crane: [
    '朱砂丹顶·剑仙赤玉高冠',
    '修长鹤喙·悬空御风飞剑',
    '洁白宽翼·白金飘逸水袖',
    'S形鹤颈·纤细束腰内构',
    '竹节长腿·单足鹤立仙履',
    '墨黑次羽·燕尾流苏裙甲',
  ],
  b_whale: [
    '巨鲸上下颌·穹顶重胸肩盾',
    '宽大胸鳍·双臂水压重锤',
    '水平尾鳍·小腿潜航推进舵',
    '腹褶沟槽·深海水冷腹甲',
    '背部喷水孔·过肩深水鱼雷',
    '声呐隆额·深潜探照圆盔',
  ],
};

test('All 8 Arthropod/Avian/Marine characters conserve 2,480 parts and verbatim X-Ray labels', () => {
  const outPos: [number, number, number] = [0, 0, 0];
  const outRot: [number, number, number] = [0, 0, 0];

  for (const id of ARTHROPOD_AVIAN_MARINE_IDS) {
    const parts = buildArthropodAvianMarine2480Blueprints(id);
    assert.equal(parts.length, FORGE_TARGET_PART_COUNT, `${id} must have exactly 2,480 parts`);

    const counts: Record<SignatureGroupId, number> = {
      windshield_matrix: 0,
      grille_abdomen: 0,
      smokestack_shoulders: 0,
      six_wheels: 0,
      chassis_legs_wings: 0,
      commander_head_weapons: 0,
    };

    for (const p of parts) {
      counts[p.group]++;
      const minScale = Math.min(p.baseScale[0], p.baseScale[1], p.baseScale[2]);
      assert.ok(
        Number.isFinite(minScale) && minScale >= 0.22,
        `${id} ${p.name} violated minScale >= 0.22 (got ${minScale})`
      );
      for (const sampleT of [0, 0.35, 0.72, 1]) {
        evaluateConservedPartPoseInPlace(p, sampleT, outPos, outRot);
        assert.ok(
          Number.isFinite(outPos[0]) && Number.isFinite(outPos[1]) && Number.isFinite(outPos[2]),
          `${id} ${p.name} non-finite pose at t=${sampleT}`
        );
      }
    }

    assert.deepEqual(counts, EXPECTED_GROUP_COUNTS, `${id} sub-group counts must match 2,480 spec`);

    const routedGroups = getCharacterSignatureGroups(id);
    assert.equal(routedGroups.length, 6, `${id} must expose 6 X-Ray groups`);
    assert.deepEqual(
      routedGroups.map((g) => g.shortLabel),
      EXPECTED_VERBATIM_XRAY_LABELS[id],
      `${id} X-Ray labels must match specification verbatim`
    );
    assert.deepEqual(
      ARTHROPOD_8_SIGNATURE_GROUPS[id].map((g) => g.shortLabel),
      EXPECTED_VERBATIM_XRAY_LABELS[id]
    );

    for (const p of [0, 0.3, 0.7, 1.0]) {
      const readout = formatArthropodTransformPhaseReadout(id, p);
      assert.ok(readout && readout.length > 8, `${id} missing phase readout at p=${p}`);
    }
  }
});

test('Anti-humanoid anatomical silhouettes hold for Cobra, Centipede, Scorpion, Bat, Owl, Falcon, Crane, and Whale', () => {
  // 1. King Cobra: strictly legless 3-ring coiled serpentine base on ground
  const cobra = buildArthropodAvianMarine2480Blueprints('b_cobra');
  const cobraCoils = cobra.filter((p) => p.name.startsWith('CobraCoilBase_'));
  assert.ok(cobraCoils.length >= 400, 'Cobra must build massive 3-ring coiled base');
  let maxCoilRadius = 0;
  for (const c of cobraCoils) {
    const r = Math.hypot(c.mechaPos[0], c.mechaPos[2]);
    if (r > maxCoilRadius) maxCoilRadius = r;
  }
  assert.ok(maxCoilRadius > 1.35, 'Cobra coiled base must span wide concentric rings on ground');

  // 2. Centipede: razor-narrow S-curve spine + 6 Asura scythe arms
  const centipede = buildArthropodAvianMarine2480Blueprints('b_centipede');
  const sSpine = centipede.filter((p) => p.name.startsWith('CentiSSpine_'));
  assert.ok(sSpine.length >= 200, 'Centipede must expose segmented S-curve spine');
  for (const sp of sSpine) {
    assert.ok(Math.abs(sp.mechaPos[0]) <= 0.32, 'Centipede S-spine must abolish wide boxy belly');
  }
  const scytheArms = centipede.filter((p) => p.name.startsWith('CentiAsuraArm_'));
  assert.ok(scytheArms.length >= 300, 'Centipede must deploy 6 Asura scythe arms');

  // 3. Giant Scorpion: rotating crusher jaws + overhead stinger arching above head
  const scorpion = buildArthropodAvianMarine2480Blueprints('b_scorpion');
  const jaws = scorpion.filter((p) => p.name.startsWith('ScorpRotatingCrusherJaw_'));
  const stingerTip = scorpion.filter((p) => p.name.startsWith('ScorpPlasmaStinger_'));
  assert.ok(jaws.length > 40, 'Scorpion must feature rotating crusher jaws');
  assert.ok(
    stingerTip.some((p) => p.mechaPos[1] > 5.4 && p.mechaPos[2] > 0.6),
    'Scorpion tail must arch overhead above skull aiming forward'
  );

  // 4. Night Bat & Cyber Falcon: levitating / airborne mecha stances (zero ground touch)
  const bat = buildArthropodAvianMarine2480Blueprints('b_bat');
  const batMinY = Math.min(...bat.map((p) => p.mechaPos[1]));
  assert.ok(batMinY >= 0.58, `Bat Vampire Count must levitate off floor (got minY=${batMinY})`);

  const falcon = buildArthropodAvianMarine2480Blueprints('cyber_falcon');
  const falconMinY = Math.min(...falcon.map((p) => p.mechaPos[1]));
  assert.ok(
    falconMinY >= 1.55,
    `Cyber Falcon must hover >= 1.55m airborne in mecha mode (got minY=${falconMinY})`
  );
  assert.ok(
    falcon.some((p) => p.name.startsWith('FalconXWingBlade_')),
    'Cyber Falcon must deploy dorsal X-wing cross blades'
  );

  // 5. Night Owl: crossed swallowtail trenchcoat wings + 12 orbiting feather darts
  const owl = buildArthropodAvianMarine2480Blueprints('b_owl');
  assert.ok(owl.some((p) => p.name.startsWith('OwlCloakWing_L_')));
  assert.ok(owl.some((p) => p.name.startsWith('OwlCloakWing_R_')));
  assert.ok(owl.filter((p) => p.name.startsWith('OwlFloatingFeatherDart_')).length >= 120);

  // 6. Red-Crowned Crane: one-legged poise + levitating flying sword
  const crane = buildArthropodAvianMarine2480Blueprints('b_crane');
  assert.ok(crane.some((p) => p.name.startsWith('CraneStandingLeftLeg_')));
  assert.ok(crane.some((p) => p.name.startsWith('CraneStandingRightLeg_')));
  assert.ok(crane.some((p) => p.name.startsWith('CraneFlyingSword_')));

  // 7. Deep-Sea Whale: ultra-broad diving-bell dreadnought silhouette
  const whale = buildArthropodAvianMarine2480Blueprints('b_whale');
  const whaleMinX = Math.min(...whale.map((p) => p.mechaPos[0]));
  const whaleMaxX = Math.max(...whale.map((p) => p.mechaPos[0]));
  assert.ok(whaleMaxX - whaleMinX > 3.5, 'Whale dreadnought must span > 3.5m across shoulder domes');
  assert.ok(whale.some((p) => p.name.startsWith('WhaleDivingBellHelm_')));
});

test('Whole-rig trajectories settle cleanly to zero at endpoints p = 0 and p = 1', () => {
  const traj = { ...DEFAULT_CLASSIC_TRAJECTORY_STATE_FOR_TEST };
  for (const id of ARTHROPOD_AVIAN_MARINE_IDS) {
    evaluateArthropodWholeRigTrajectoryInPlace(id, 0, traj);
    assert.equal(traj.active, false);
    assert.equal(traj.liftY, 0);

    evaluateArthropodWholeRigTrajectoryInPlace(id, 1, traj);
    assert.equal(traj.active, false);
    assert.equal(traj.liftY, 0);

    evaluateArthropodWholeRigTrajectoryInPlace(id, 0.5, traj);
    assert.equal(traj.active, true);
    assert.ok(Number.isFinite(traj.liftY) && Number.isFinite(traj.yawRad));
  }
});

test('All 87 registry entries have distinct IDs/names, correct native durations and finite legacy camera metadata', () => {
  assert.equal(FORGE_CHARACTER_ROSTER.length, 87);
  const tacticalNames = new Set<string>();
  const ultimateNames = new Set<string>();
  const combinedNames = new Set<string>();
  const skillIds = new Set<string>();

  const kinScratch: EvaluatedSkillKinematics = {
    active: false,
    liftY: 0,
    surgeZ: 0,
    lateralX: 0,
    crouchDepth: 0,
    strikeDrive: 0,
    torsoPitchRad: 0,
    torsoYawRad: 0,
    leftArmSweep: 0,
    kneeSplit: 0,
    meleeComboU: 0,
    jetpackBoost: 0,
    beamIntensity: 0,
    coatWingFlare: 0,
    fovKickDeg: 0,
    climaxWindow: false,
  };

  for (const ch of FORGE_CHARACTER_ROSTER) {
    const loadout = getCharacterSkillLoadout(ch.id);
    assert.ok(loadout, `Missing skill loadout for ${ch.id}`);
    assert.equal(loadout, CHARACTER_SKILL_REGISTRY[ch.id]);

    assert.ok(!tacticalNames.has(loadout.tactical.name), `Duplicate tactical name: ${loadout.tactical.name}`);
    assert.ok(!ultimateNames.has(loadout.ultimate.name), `Duplicate ultimate name: ${loadout.ultimate.name}`);
    assert.ok(!combinedNames.has(loadout.tactical.name), `Cross-duplicate skill name: ${loadout.tactical.name}`);
    assert.ok(!combinedNames.has(loadout.ultimate.name), `Cross-duplicate skill name: ${loadout.ultimate.name}`);
    assert.ok(!skillIds.has(loadout.tactical.id));
    assert.ok(!skillIds.has(loadout.ultimate.id));

    tacticalNames.add(loadout.tactical.name);
    ultimateNames.add(loadout.ultimate.name);
    combinedNames.add(loadout.tactical.name);
    combinedNames.add(loadout.ultimate.name);
    skillIds.add(loadout.tactical.id);
    skillIds.add(loadout.ultimate.id);

    if(ch.id==='optimus')assert.deepEqual([loadout.tactical.durationSec,loadout.ultimate.durationSec],[OP_TIME.screen,OP_TIME.clearance]);
    if(ch.id==='spider')assert.deepEqual([loadout.tactical.durationSec,loadout.ultimate.durationSec],[SILK_MOVES.weave.time,SILK_MOVES.nip.time]);
    if(ch.id==='sh_zhuque'){
      // Role-native beat lengths rather than an unused cinematic-duration floor.
      assert.deepEqual([loadout.tactical.durationSec,loadout.ultimate.durationSec],
        [ZHU_MOVES.stroke.duration,ZHU_MOVES.sweep.duration]);
      assert.ok([loadout.tactical,loadout.ultimate].every(s=>s.beamIntensity===0&&s.projectileCount===0));
    }
    if(ch.id==='b_tiger'){
      assert.deepEqual([loadout.tactical.durationSec,loadout.ultimate.durationSec],[TIGER_DUR.compress,TIGER_DUR.pounce]);
      assert.ok([loadout.tactical,loadout.ultimate].every(s=>s.apexLiftY===0&&s.surgeZ===0&&s.slashWaveCount===0&&s.beamIntensity===0&&s.projectileCount===0&&s.craterDepthM===0&&!s.constructMode));
    }
    if(ch.id==='b_kangaroo'){
      assert.deepEqual([loadout.tactical.durationSec,loadout.ultimate.durationSec],[ROO_TIMES.compress,ROO_TIMES.release]);
      assert.ok([loadout.tactical,loadout.ultimate].every(s=>s.apexLiftY===0&&s.surgeZ===0&&s.slashWaveCount===0&&s.beamIntensity===0&&s.projectileCount===0&&s.craterDepthM===0&&!s.constructMode));
    }
    for (const spec of [loadout.tactical, loadout.ultimate]) {
      if(ch.id!=='optimus'&&ch.id!=='spider'&&ch.id!=='sh_zhuque'&&ch.id!=='b_tiger'&&ch.id!=='b_kangaroo')assert.ok(spec.durationSec >= 1.1 && spec.durationSec <= 3.5);
      for (const u of [0, 0.25, 0.58, 0.85, 1.0]) {
        evaluateCharacterSkillKinematicsInPlace(spec, u, kinScratch);
        assert.ok(Number.isFinite(kinScratch.liftY) && Number.isFinite(kinScratch.surgeZ));
      }
    }
  }

  assert.equal(tacticalNames.size, 87, 'Must have 87 distinct tactical skill names');
  assert.equal(ultimateNames.size, 87, 'Must have 87 distinct ultimate finisher names');
  assert.equal(combinedNames.size, 174, 'All 174 tactical + ultimate skill names must be 100% unique');

  const camScratch: LockedCombatCameraShot = {
    pos: [0, 0, 0],
    target: [0, 0, 0],
    fov: 42,
    rollRad: 0,
  };
  evaluateLockedCombatCameraShotInPlace('flank_ballistic_wide', 0, 0, 0.5, 15, camScratch);
  assert.ok(
    camScratch.pos[0] > 9.5,
    'Flank ballistic camera must offset >9.5m laterally off the forward beam axis to eliminate whiteout'
  );
  assert.ok(camScratch.fov >= 40 && camScratch.fov <= 50);
});
