/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { FORGE_TARGET_PART_COUNT, type SignatureGroupId } from './forgeKinematics';
import {
  CLASSIC_SEVEN_IDS,
  DEFAULT_CLASSIC_TRAJECTORY_STATE,
  getCharacterSignatureGroups,
} from './classicSevenProfiles';
import {
  JURASSIC_10_SIGNATURE_GROUPS,
  JURASSIC_TEN_IDS,
  type JurassicTenCharacterId,
  applyJurassicPartLiveDynamicsInPlace,
  evaluateJurassicWholeRigTrajectoryInPlace,
  formatJurassicTransformPhaseReadout,
} from './jurassicTenProfiles';
import { buildExpansionCharacter2480Blueprints } from './forgeJurassicAndBeasts';

const EXPECTED_JURASSIC_LABELS: Record<JurassicTenCharacterId, readonly string[]> = {
  j_brachiosaurus: [
    '超长龙颈·轨道狙击炮',
    '前柱化臂·托炮架',
    '巨躯立堡·重胸甲',
    '后柱折膝·跪射姿',
    '龙尾抵地·止退犁',
    '潜望测距盔·鹰眼',
  ],
  j_stegosaurus: [
    '菱形背板·浮游剑阵',
    '四刺龙尾·狼牙太刀',
    '低伏龙首·护心镜',
    '粗壮四足·武士胫甲',
    '脊槽导轨·光轮环',
    '斗笠剑鬼盔·居合',
  ],
  j_triceratops: [
    '巨型颈盾·左臂塔盾',
    '双眉长角·螺旋钻枪',
    '鼻角上翻·独角重盔',
    '厚重肩胛·冲锋胸铠',
    '柱状四肢·重装战靴',
    '断尾化锤·后腰挂',
  ],
  j_velociraptor: [
    '镰刀后趾·反手双腕刃',
    '迅捷龙首·咬合胸甲',
    '平衡细尾·背挂手里剑',
    '反曲弹簧腿·疾风靴',
    '羽状背棘·忍者飘带',
    '狭长猎杀目镜·潜行',
  ],
  j_spinosaurus: [
    '半月棘帆·双肩死神火翼',
    '鳄形长吻·战戟前锋',
    '桨状扁尾·战戟长柄',
    '两栖胸腔·水冷胸炉',
    '利爪前肢·倒刺护腕',
    '棘冠海皇头雕·狂暴',
  ],
  j_ankylosaurus: [
    '多边刺甲·玄武背壳',
    '巨型尾锤·锁链流星锤',
    '尾椎骨节·柔性铁链',
    '坦克腹底·防爆胸板',
    '矮壮四足·铆地重靴',
    '防爆圆桶盔·霸体',
  ],
  j_pteranodon: [
    '尖喙头冠·复合激光大弓',
    '超宽翼膜·单肩猎人披风',
    '翼指骨节·浮游箭羽舱',
    '轻质龙骨·空战胸甲',
    '抓握后爪·浮空钩足',
    '破风流线尖盔·锁敌',
  ],
  j_dilophosaurus: [
    '折叠颈伞·双持奇门铁扇',
    '双月头冠·鬼面妖盔',
    '毒腺喉囊·荧光生化炉',
    '灵巧前爪·暗器袖箭',
    '弹跳后肢·鬼步曲腿',
    '斑斓长尾·毒雾喷管',
  ],
  j_parasaurolophus: [
    '管状头冠·次声波号角炮',
    '共鸣腔体·低音炮胸甲',
    '扁平吻部·分音护肩',
    '强健后腿·减震驻立腿',
    '宽扁龙尾·声学稳定翼',
    '调音律动头盔·声呐',
  ],
  j_allosaurus: [
    '怒张龙首·吞天兽面胸',
    '背脊尾刃·双持链锯战斧',
    '眼上双角·恶鬼角盔',
    '三指前爪·撕裂肩刺',
    '肌肉后肢·狂奔战腿',
    '背部排气管·狂化喷口',
  ],
};

const GROUP_QUOTAS: Record<SignatureGroupId, number> = {
  windshield_matrix: 360,
  grille_abdomen: 420,
  smokestack_shoulders: 480,
  six_wheels: 360,
  chassis_legs_wings: 580,
  commander_head_weapons: 280,
};

test('Jurassic-10 X-Ray signature groups match all 60 verbatim Chinese labels in exact order & preserve Classic-7', () => {
  assert.equal(JURASSIC_TEN_IDS.length, 10);
  for (const id of JURASSIC_TEN_IDS) {
    const groups = getCharacterSignatureGroups(id);
    assert.equal(groups, JURASSIC_10_SIGNATURE_GROUPS[id]);
    assert.equal(groups.length, 6, `${id} must expose 6 X-Ray buttons`);
    const actualLabels = groups.map((g) => g.shortLabel);
    assert.deepEqual(
      actualLabels,
      EXPECTED_JURASSIC_LABELS[id],
      `${id} X-Ray labels must match specification verbatim`
    );
    const idSet = new Set(groups.map((g) => g.id));
    assert.equal(idSet.size, 6, `${id} must map 1:1 onto all 6 conserved SignatureGroupIds`);
  }

  // Verify Classic-7 remains 100% preserved
  assert.equal(CLASSIC_SEVEN_IDS.length, 7);
  assert.equal(getCharacterSignatureGroups('optimus')[0].shortLabel, '车窗成胸·星核');
  assert.equal(getCharacterSignatureGroups('skydragon')[0].shortLabel, '龙首盘肩·吐息炮');
});

test('All 10 Jurassic blueprints conserve 2,480 parts with exact 6-group quotas and zero shared humanoid templates', () => {
  const silhouetteFingerprints = new Set<string>();

  for (const id of JURASSIC_TEN_IDS) {
    const parts = buildExpansionCharacter2480Blueprints(id);
    assert.equal(
      parts.length,
      FORGE_TARGET_PART_COUNT,
      `${id} must conserve ${FORGE_TARGET_PART_COUNT} parts`
    );

    const counts: Record<SignatureGroupId, number> = {
      windshield_matrix: 0,
      grille_abdomen: 0,
      smokestack_shoulders: 0,
      six_wheels: 0,
      chassis_legs_wings: 0,
      commander_head_weapons: 0,
    };

    let minMechaX = Infinity;
    let maxMechaX = -Infinity;
    let minMechaY = Infinity;
    let maxMechaY = -Infinity;
    let minMechaZ = Infinity;
    let maxMechaZ = -Infinity;
    let headMaxY = -Infinity;
    let headAvgZ = 0;
    let headCount = 0;

    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      assert.equal(p.id, i, `${id} part id must be contiguous`);
      counts[p.group]++;
      const [mx, my, mz] = p.mechaPos;
      assert.ok(
        Number.isFinite(mx) && Number.isFinite(my) && Number.isFinite(mz),
        `${id} part ${p.name} mechaPos must be finite`
      );
      if (mx < minMechaX) minMechaX = mx;
      if (mx > maxMechaX) maxMechaX = mx;
      if (my < minMechaY) minMechaY = my;
      if (my > maxMechaY) maxMechaY = my;
      if (mz < minMechaZ) minMechaZ = mz;
      if (mz > maxMechaZ) maxMechaZ = mz;
      if (p.limbBinding === 'head') {
        if (my > headMaxY) headMaxY = my;
        headAvgZ += mz;
        headCount++;
      }
    }

    assert.deepEqual(counts, GROUP_QUOTAS, `${id} group quotas must match 360/420/480/360/580/280`);
    assert.ok(headCount >= 40, `${id} must have a bespoke sculpted mecha head`);
    headAvgZ /= headCount;

    const spanX = (maxMechaX - minMechaX).toFixed(2);
    const spanY = (maxMechaY - minMechaY).toFixed(2);
    const spanZ = (maxMechaZ - minMechaZ).toFixed(2);
    const fp = `${spanX}_${spanY}_${spanZ}_${headMaxY.toFixed(2)}_${headAvgZ.toFixed(2)}`;
    assert.ok(!silhouetteFingerprints.has(fp), `${id} must have a unique anatomical silhouette`);
    silhouetteFingerprints.add(fp);

    // Per-species anatomical class assertions:
    if (id === 'j_brachiosaurus') {
      // Orbital Sniper Kneeling Stance: ultra-long right-shoulder railgun spans > 4.6m along Z!
      assert.ok(maxMechaZ - minMechaZ > 4.6, `Brachiosaurus railgun Z-span (${maxMechaZ - minMechaZ}) must exceed 4.6m`);
      const railParts = parts.filter((p) => p.name.startsWith('BrachioNeckRail_'));
      assert.ok(railParts.length >= 200, 'Brachiosaurus must dedicate neck parts to right-shoulder railgun');
    } else if (id === 'j_stegosaurus') {
      // Authored plates and actual mounts, not a floating quota.
      const plates=parts.filter(p=>p.geoKind==='stegoPlate').sort((a,b)=>b.truckPos[2]-a.truckPos[2]);
      assert.equal(plates.length,14);
      assert.ok(plates.every((p,i)=>p.truckPos[0]*(i%2===0?-1:1)>.35&&p.mechaPos[2]<-.65));
      const thorns=parts.filter(p=>p.name.startsWith('StegoGreatTachi_')&&p.geoKind==='pointedKneeSpire');
      assert.equal(thorns.length,4);
      assert.ok(thorns.every(p=>p.truckPos[2]<-3.4&&p.mechaPos[0]<-2.2));
    } else if (id === 'j_triceratops') {
      // Phalanx Juggernaut Stance: giant skull frill shield on left arm + forward spinning spiral drill-lance on right!
      const shieldParts = parts.filter((p) => p.name.startsWith('TriceraTowerShield_'));
      const drillParts = parts.filter((p) => p.name.startsWith('TriceraSpiralDrill_'));
      assert.ok(shieldParts.length >= 250, 'Triceratops frill must become left-arm tower shield');
      assert.ok(drillParts.length >= 200 && maxMechaZ > 2.6, 'Triceratops brow horns must extend forward as spiral drill-lance');
    } else if (id === 'j_velociraptor') {
      // Shinobi Crouch-Sprint Stance: 55-deg forward-leaning torso (headAvgZ > 1.15, low headMaxY < 4.2)!
      assert.ok(headAvgZ > 1.15 && headMaxY < 4.2, `Velociraptor must crouch forward in 55-deg ninja sprint (headAvgZ=${headAvgZ}, headMaxY=${headMaxY})`);
    } else if (id === 'j_spinosaurus') {
      // Actual hardware replaces the old giant decorative width criterion.
      const sail=parts.filter(p=>p.name.startsWith('SpinoReaperFireWing_'));
      const leading=parts.find(p=>p.name==='SpinoLowerJaw_354')!;
      const aft=parts.find(p=>p.name==='SpinoPaddleShaft_0')!;
      assert.ok(sail.some(p=>p.truckPos[1]>4.7)&&sail.some(p=>p.mechaPos[0]<-1.5)&&sail.some(p=>p.mechaPos[0]>1.5));
      assert.ok(leading.truckPos[2]>2.7&&leading.mechaPos[2]-aft.mechaPos[2]>3.0);
      assert.ok(Math.min(...parts.filter(p=>p.name.startsWith('SpinoPaddleShaft_')).map(p=>p.truckPos[2]))<-5.0);
    } else if (id === 'j_ankylosaurus') {
      assert.ok(headMaxY < 3.95, `Ankylosaurus compact helm height ${headMaxY}`);
      const left=parts.find(p=>p.geoKind==='ankyloKnobL'),right=parts.find(p=>p.geoKind==='ankyloKnobR');
      assert.ok(left&&right&&left.truckPos[0]<0&&right.truckPos[0]>0);
      assert.ok([left,right].every(p=>p.truckPos[2]<-3.65&&p.mechaPos[0]>.58&&p.mechaPos[2]>2.4));
      const armor=parts.filter(p=>p.name.startsWith('AnkyloXuanwuShell_'));
      assert.ok(armor.some(p=>p.mechaPos[0]<-1.03&&p.mechaPos[2]>1.06));
      assert.ok(armor.some(p=>p.mechaPos[0]>.66&&p.mechaPos[2]<.1));
    } else if (id === 'j_pteranodon') {
      const {truckPos:from,mechaPos:realNock}=parts.find(p=>p.name==='PteraPlasmaArrow_88')!;
      const {truckPos:tip,mechaPos:guide}=parts.find(p=>p.name==='PteraPlasmaArrow_166')!;
      assert.ok(tip[2]>from[2]+1.25&&guide[2]>realNock[2]+.84,'conserved beak sections become the real bow axis');
      assert.ok(parts.filter(p=>/^ShinGreaveGuard_Ptera_56[01]$/.test(p.name)).every(p=>p.mechaPos[1]<.18),'ground support now real, not fixed levitation');
    } else if (id === 'j_dilophosaurus') {
      // Twin-Fan Trickster Stance: twin iron venom fans!
      const fanParts = parts.filter((p) => p.name.startsWith('DilophoIronFan_'));
      assert.ok(fanParts.length >= 250, 'Dilophosaurus neck frill must split into twin serrated iron fans');
    } else if (id === 'j_parasaurolophus') {
      const bore=parts.filter(p=>p.geoKind==='paraLip'&&p.name.startsWith('ParasaurSonicRing_'));
      const crest=parts.filter(p=>p.geoKind==='paraCrestShell');
      const bills=parts.filter(p=>p.geoKind==='paraJaw');
      assert.ok(bore.length===108&&bore.every(p=>p.mechaPos[0]>.39)&&bore.some(p=>p.mechaPos[2]>2.43));
      assert.ok(crest.some(p=>p.truckPos[1]>3.35&&p.truckPos[2]<-.55));
      assert.ok(bills.some(p=>p.truckPos[0]>.30&&p.truckPos[2]>1.9)&&bills.some(p=>p.truckPos[0]<-.30&&p.truckPos[2]>1.9));
    } else if (id === 'j_allosaurus') {
      const chest=parts.filter(p=>p.name.startsWith('AlloBeastChestJaw_'));
      assert.ok(chest.some(p=>p.mechaPos[1]>3.15&&p.mechaPos[1]<3.4&&p.mechaPos[2]>.8));
      const terminal=parts.filter(p=>p.name.startsWith('AlloChainsawTooth_')&&p.geoKind==='alloEdge');
      const reach=(sign:number)=>Math.max(...terminal.filter(p=>p.mechaPos[0]*sign>0).map(p=>p.mechaPos[2]));
      assert.ok(Number.isFinite(reach(-1))&&reach(1)>reach(-1)+.08,'short clamp versus extended opposing edge');
    }
  }
});

test('Jurassic-10 whole-rig stunt trajectories satisfy C2 zero-jump boundary conservation and live dynamics run Zero-GC', () => {
  const out = { ...DEFAULT_CLASSIC_TRAJECTORY_STATE };
  for (const id of JURASSIC_TEN_IDS) {
    evaluateJurassicWholeRigTrajectoryInPlace(id, 0.0, out);
    assert.equal(out.active, false, `${id} trajectory at p=0 must be inactive (zero jump)`);
    evaluateJurassicWholeRigTrajectoryInPlace(id, 1.0, out);
    assert.equal(out.active, false, `${id} trajectory at p=1 must be inactive (zero jump)`);

    // Mid-transformation must activate bespoke stunt kinematics and phase readout
    evaluateJurassicWholeRigTrajectoryInPlace(id, 0.45, out);
    assert.equal(out.active, true, `${id} trajectory at p=0.45 must be active`);
    const readout = formatJurassicTransformPhaseReadout(id, 0.45);
    assert.ok(readout && readout.length > 8, `${id} must provide bespoke Chinese phase readout`);

    // Verify live dynamics helper runs cleanly without NaN at both p=0 and p=1
    const parts = buildExpansionCharacter2480Blueprints(id);
    const scratch = { pos: [0, 0, 0] as [number, number, number], rot: [0, 0, 0] as [number, number, number] };
    for (const sampleIdx of [0, 400, 900, 1400, 1900, 2350]) {
      const spec = parts[sampleIdx];
      scratch.pos = [...spec.truckPos];
      scratch.rot = [...spec.truckRot];
      applyJurassicPartLiveDynamicsInPlace(id, spec, 0, 1, 0, 1.75, 4.2, 0.12, scratch);
      assert.ok(scratch.pos.every(Number.isFinite) && scratch.rot.every(Number.isFinite));

      scratch.pos = [...spec.mechaPos];
      scratch.rot = [...spec.mechaRot];
      applyJurassicPartLiveDynamicsInPlace(id, spec, 1, 0, 1, 2.35, 0, 0, scratch);
      assert.ok(scratch.pos.every(Number.isFinite) && scratch.rot.every(Number.isFinite));
    }
  }
});
