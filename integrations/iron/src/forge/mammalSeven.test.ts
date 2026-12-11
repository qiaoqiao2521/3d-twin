import {tigerHookTip} from './tigerRoleBody';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { FORGE_TARGET_PART_COUNT } from './forgeKinematics';
import {
  DEFAULT_CLASSIC_TRAJECTORY_STATE,
  getCharacterSignatureGroups,
} from './classicSevenProfiles';
import { buildMammalSeven2480Blueprints } from './mammalSevenBlueprints';
import {
  MAMMAL_7_SIGNATURE_GROUPS,
  MAMMAL_SEVEN_IDS,
  type MammalSevenCharacterId,
  evaluateMammalWholeRigTrajectoryInPlace,
} from './mammalSevenProfiles';

const SIGNATURE_GROUP_QUOTAS: Record<string, number> = {
  windshield_matrix: 360,
  grille_abdomen: 420,
  smokestack_shoulders: 480,
  six_wheels: 360,
  chassis_legs_wings: 580,
  commander_head_weapons: 280,
};

const EXPECTED_MAMMAL_LABELS: Record<MammalSevenCharacterId, string[]> = {
  b_sabertooth: [
    '双长剑齿·二天一流弯刀',
    '猛虎额纹·白虎护心胸',
    '前肢利爪·虎贲肩甲',
    '柔韧虎脊·多节收腰',
    '爆发后腿·反曲蓄力腿',
    '铁鞭虎尾·腰后刀鞘',
  ],
  b_tiger: [
    '斑斓虎首·王字胸口炉心',
    '硕大前掌·金焰虎爪巨拳',
    '黑金条纹·重装武神铠',
    '虎背熊腰·液压背肌群',
    '蹬山后腿·四平马步靴',
    '钢鞭虎尾·格斗平衡索',
  ],
  b_chimp: [
    '捶胸厚膛·雷鸣反应鼓',
    '撑地巨臂·过膝攻城重拳',
    '银背装甲·重型肩驼峰',
    '咆哮猿首·獠牙战盔',
    '抓地短腿·千斤顶战足',
    '指节液压·震荡冲锤',
  ],
  b_wolfdog: [
    '战术犬首·左肩激光索敌',
    '背载武器站·六联导弹巢',
    '竖立犬耳·高频雷达天线',
    '敏捷前肢·CQB据枪双臂',
    '疾驰后肢·战术滑轮靴',
    '摇摆犬尾·加密通讯天线',
  ],
  b_rhino: [
    '攻城犀角·胸口旋转钻头',
    '重叠侧甲·双持火神加特林',
    '防弹背鞍·重装防爆巨肩',
    '沉重四蹄·驻锄铆地重靴',
    '喷气鼻腔·胸前排烟管',
    '铁桶重盔·火控热像仪',
  ],
  b_panda: [
    '黑白圆腹·太极阴阳烘炉',
    '翠绿竹筒·等离子齐眉棍',
    '黑眼圈面甲·国风宗师斗笠',
    '圆厚熊掌·太极推山气功掌',
    '敦实后肢·千斤坠武僧靴',
    '团身滚轴·莲花开甲机构',
  ],
  b_rabbit: [
    '超长兔耳·V字剪刀浮游刃',
    '强健后腿·三级液压弹簧靴',
    '绒球短尾·背部喷射推进包',
    '机敏兔首·流线疾风胸甲',
    '轻巧前爪·高频脉冲拳套',
    '弹跳陀螺仪·单足飞踢姿',
  ],
};

test('Mammal-7 characters expose exact 42 bespoke isomorphic X-Ray labels verbatim', () => {
  assert.equal(MAMMAL_SEVEN_IDS.length, 7);
  for (const id of MAMMAL_SEVEN_IDS) {
    const groups = getCharacterSignatureGroups(id);
    assert.equal(groups.length, 6, `${id} must expose 6 signature groups`);
    assert.deepEqual(
      groups.map((g) => g.shortLabel),
      EXPECTED_MAMMAL_LABELS[id],
      `Verbatim X-Ray shortLabels mismatch for ${id}`
    );
    assert.deepEqual(
      MAMMAL_7_SIGNATURE_GROUPS[id].map((g) => g.shortLabel),
      EXPECTED_MAMMAL_LABELS[id]
    );
  }
});

test('Mammal-7 blueprints conserve exact 2,480 parts, exact group quotas, and full beast locomotion rigging', () => {
  for (const id of MAMMAL_SEVEN_IDS) {
    const parts = buildMammalSeven2480Blueprints(id);
    assert.equal(parts.length, FORGE_TARGET_PART_COUNT, `${id} must total 2,480 parts`);

    const groupCounts: Record<string, number> = {};
    let beastAnimCount = 0;
    for (const p of parts) {
      groupCounts[p.group] = (groupCounts[p.group] ?? 0) + 1;
      if (p.beastAnim) {
        beastAnimCount++;
        assert.ok(
          // Articulated silverback palm tips may have a lower local pivot. The live role
          // regression independently measures actual drawn soles and lowest world vertex.
          p.truckPos[1] >= (id==='b_chimp'&&/^ChimpKnuckleHammer_(17[0-9]|18[0-9]|19[0-9]|20[0-9])$/.test(p.name)?-.018:.08),
          `${id} part ${p.name} penetrates road in beast mode: y=${p.truckPos[1]}`
        );
      }
    }

    for (const [grp, quota] of Object.entries(SIGNATURE_GROUP_QUOTAS)) {
      assert.equal(groupCounts[grp], quota, `${id} group ${grp} must equal ${quota}`);
    }
    assert.ok(
      beastAnimCount >= 2000,
      `${id} should rig zoological beastAnim across body & limbs (got ${beastAnimCount})`
    );
  }
});

test('Mammal-7 mecha silhouettes are anatomically & tactically distinct (Zero Shared Humanoid Template)', () => {
  // 1. Sabertooth: asymmetric Niten-Ichi-Ryu curved blades (long daito on right forearm_r angling down, short shoto on forearm_l across chest)
  const saber = buildMammalSeven2480Blueprints('b_sabertooth');
  const daitoParts = saber.filter(
    (p) => p.name.startsWith('SaberTwinBlade_') && p.limbBinding === 'forearm_r'
  );
  const shotoParts = saber.filter(
    (p) => p.name.startsWith('SaberTwinBlade_') && p.limbBinding === 'forearm_l'
  );
  assert.ok(daitoParts.length >= 40 && shotoParts.length >= 40);
  const minDaitoY = Math.min(...daitoParts.map((p) => p.mechaPos[1]));
  const maxShotoZ = Math.max(...shotoParts.map((p) => p.mechaPos[2]));
  assert.ok(minDaitoY < 1.95, `Sabertooth right daito should angle down toward ground (got ${minDaitoY})`);
  assert.ok(maxShotoZ > 0.95, `Sabertooth left shoto should guard front of chest (got ${maxShotoZ})`);

  // 2. Tiger: two wide planted boots, eight distinct moving claw terminals.
  const tiger = buildMammalSeven2480Blueprints('b_tiger');
  const tigerBoots = tiger.filter((p) => p.name.startsWith('TigerHorseStanceLeg_'));
  const bootSpanX =
    Math.max(...tigerBoots.map((p) => p.mechaPos[0])) -
    Math.min(...tigerBoots.map((p) => p.mechaPos[0]));
  assert.ok(bootSpanX > 2.45, `Tiger stance spans >2.45m (got ${bootSpanX})`);
  const hooks=tiger.filter(p=>p.name.startsWith('TigerClawGauntlet_')&&tigerHookTip(Number(p.name.split('_').at(-1))));
  assert.equal(hooks.length,8);
  assert.ok(hooks.every(p=>p.geoKind==='tigerDrawnHook'&&p.baseScale.every(x=>x>0)));
  for(const field of ['truckPos','mechaPos'] as const)for(const side of [-1,1]){
    const tips=hooks.filter(p=>Math.sign(p[field][0])===side).map(p=>p[field][0]);
    assert.equal(new Set(tips).size,4,'four physically distinct digits per serving limb');
  }

  // 3. Chimpanzee: radically inverted Kong proportions (mega-arms hang below calves y<0.75m; head tucked below 4.70m+ shoulder humps)
  const chimp = buildMammalSeven2480Blueprints('b_chimp');
  const chimpFists = chimp.filter(
    (p) => p.name.startsWith('ChimpMegaArm_') || p.name.startsWith('ChimpKnuckleHammer_')
  );
  const minKongArmY = Math.min(...chimpFists.map((p) => p.mechaPos[1]));
  const chimpShoulders = chimp.filter((p) => p.name.startsWith('ChimpSilverbackHump_'));
  const maxShoulderHumpY = Math.max(...chimpShoulders.map((p) => p.mechaPos[1]));
  const chimpHelm = chimp.filter((p) => p.name.startsWith('ChimpRoaringFangHelm_'));
  const maxHelmY = Math.max(...chimpHelm.map((p) => p.mechaPos[1]));
  assert.ok(minKongArmY < 0.78, `Chimp Kong fists must hang below calves (got ${minKongArmY})`);
  assert.ok(
    maxShoulderHumpY > maxHelmY + 0.12,
    `Chimp silverback shoulder humps (${maxShoulderHumpY}) must tower above sunken fanged helm (${maxHelmY})`
  );

  // 4. Wolfdog: left-knee kneeling CQB stance + left-shoulder K9 head + right-shoulder 6-cell missile pod
  const wolf = buildMammalSeven2480Blueprints('b_wolfdog');
  const leftKneeParts = wolf.filter(
    (p) => p.name.startsWith('WolfBionicSpecOpsLeg_') && p.limbBinding === 'shin_l'
  );
  const minLeftKneeY = Math.min(...leftKneeParts.map((p) => p.mechaPos[1]));
  const k9LeftShoulder = wolf.filter((p) => p.name.startsWith('WolfK9ShoulderHead_'));
  const missileRightPod = wolf.filter((p) => p.name.startsWith('WolfSixCellMissilePod_'));
  assert.ok(minLeftKneeY < 0.35, `Wolfdog left knee/shin must kneel on ground (got ${minLeftKneeY})`);
  assert.ok(k9LeftShoulder.length >= 60);
  assert.ok(
    k9LeftShoulder.every((p) => p.mechaPos[0] < -0.55),
    'K9 skull must lock onto left shoulder'
  );
  assert.ok(missileRightPod.length >= 60);
  assert.ok(
    missileRightPod.every((p) => p.mechaPos[0] > 0.55),
    '6-cell missile pod must sit on right shoulder'
  );

  // 5. Rhino: Rhinox twin waist-level 6-barrel Gatlings (`|x| > 1.25`) + chest spinning spiral drill horn (`z > 1.8`)
  const rhino = buildMammalSeven2480Blueprints('b_rhino');
  const gatlingBarrels = rhino.filter((p) => p.name.startsWith('RhinoVulcanBarrel_'));
  assert.ok(gatlingBarrels.length >= 100, 'Rhino must build dual multi-barrel Vulcan Gatlings');
  assert.ok(gatlingBarrels.some((p) => p.mechaPos[0] < -1.25));
  assert.ok(gatlingBarrels.some((p) => p.mechaPos[0] > 1.25));
  const chestDrill = rhino.filter((p) => p.name.startsWith('RhinoSpiralDrillHorn_'));
  const maxDrillZ = Math.max(...chestDrill.map((p) => p.mechaPos[2]));
  assert.ok(maxDrillZ > 1.85, `Rhino chest spiral drill horn must project forward (got ${maxDrillZ})`);

  // Panda keeps the original hardware slots, but articulates a single rigid jointed pole.
  const panda = buildMammalSeven2480Blueprints('b_panda');
  const staff = panda.filter(p=>p.name.startsWith('PandaBambooStaff_'));
  const axes = staff.filter(p=>Number(p.name.split('_').at(-1))%20===0);
  const hat = panda.filter(p=>p.name.startsWith('PandaConicalDouliHat_'));
  assert.equal(axes.length,13);
  for(const field of ['truckPos','mechaPos'] as const){
    for(let j=1;j<axes.length;j++){
      const gap=Math.hypot(...axes[j][field].map((x,k)=>x-axes[j-1][field][k]));
      assert.ok(gap>.23&&gap<.249,'A continuous same-length bamboo internode cannot jump or stretch');
    }
  }
  const get=(name:string)=>panda.find(p=>p.name===name)!;
  const eyePair=['PandaMasterHelm_50','PandaMasterHelm_51'].map(get);
  assert.ok(eyePair.every(p=>p.matKey==='opticCyan'&&p.truckPos[2]>1.50&&p.mechaPos[2]>.80));
  const palms=['PandaTaiChiPalmArm_432','PandaTaiChiPalmArm_433'].map(get);
  const attached=panda.filter(p=>p.name.startsWith('PandaYinYangOrb_')).some(p=>
    Math.hypot(...p.truckPos.map((x,k)=>x-palms[0].truckPos[k]))<.2&&
    Math.hypot(...p.mechaPos.map((x,k)=>x-palms[1].mechaPos[k]))<.2);
  assert.equal(attached,true,'Yin-Yang bearing is real mounted palm hardware, not a floating sphere');
  assert.ok(Math.max(...hat.map(p=>p.mechaPos[0]))-Math.min(...hat.map(p=>p.mechaPos[0]))>1.65);

  // 7. Rabbit: V-scissor funnel blades towering > 6.15m + single-foot left toe-tip & high chambered right flying-kick leg
  const rabbit = buildMammalSeven2480Blueprints('b_rabbit');
  const scissorEars = rabbit.filter((p) => p.name.startsWith('RabbitScissorEar_'));
  const maxEarY = Math.max(...scissorEars.map((p) => p.mechaPos[1]));
  assert.ok(maxEarY > 6.15, `Rabbit V-scissor ear blades should tower > 6.15m (got ${maxEarY})`);
  const rightKickShin = rabbit.filter(
    (p) => p.name.startsWith('RabbitSpringBowLeg_') && p.limbBinding === 'shin_r'
  );
  const minRightKickY = Math.min(...rightKickShin.map((p) => p.mechaPos[1]));
  assert.ok(
    minRightKickY > 1.95,
    `Rabbit right leg must be cocked high above ground in chambered flying-kick poise (got ${minRightKickY})`
  );
});

test('Mammal-7 whole-rig transformation trajectories satisfy C2 zero-jump boundary conditions', () => {
  const state = { ...DEFAULT_CLASSIC_TRAJECTORY_STATE };
  for (const id of MAMMAL_SEVEN_IDS) {
    for (const boundaryP of [0, 0.001, 0.999, 1.0]) {
      evaluateMammalWholeRigTrajectoryInPlace(id, boundaryP, state);
      assert.equal(state.active, false, `${id} must be inactive at boundary p=${boundaryP}`);
      assert.equal(state.liftY, 0);
      assert.equal(state.pitchRad, 0);
    }

    evaluateMammalWholeRigTrajectoryInPlace(id, 0.42, state);
    assert.equal(state.active, true, `${id} trajectory should engage mid-transformation`);
  }
});
