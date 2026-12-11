/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CybertronCharacterId } from './forgeCharacters';
import type { PartKinematicsSpec, SignatureGroupMeta } from './forgeKinematics';
import type { ClassicPartLiveScratch } from './classicSevenProfiles';
import {
  type ShanhaijingMythicId,
  isShanhaijingMythicCharacter,
} from './shanhaijingMythicBlueprints';

/**
 * Bespoke 6 Isomorphic Conservation X-Ray Labels for all 5 山海经神兽 (Shanhaijing Mythic Pantheon).
 */
export const SHANHAIJING_MYTHIC_SIGNATURE_GROUPS: Record<
  ShanhaijingMythicId,
  SignatureGroupMeta[]
> = {
  sh_zhuque: [
    {
      id: 'windshield_matrix',
      shortLabel: '凤胸离火·星核',
      mappingTitle: '赤金朱雀流线龙骨胸羽 → 擎天柱同款倒三角统帅胸甲与离火双涡轮星核 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '凤尾收腰·金裙',
      mappingTitle: '五翎焚天凤凰长尾折叠内收 → 紧致液压蜂腰腹甲与赤金战裙 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '内翼立肩·双腕',
      mappingTitle: '火凤内层主羽翼翻折上扬 → 14°斜扬重装双肩甲与持剑护腕臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '焚天双翼·火羽',
      mappingTitle: '6.6米赤金焚天主翼与多层飞羽 → 背后展开的炽炎光环凤凰背翼 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '凤爪劈腿·稳踏',
      mappingTitle: '收拢利爪纵劈延伸立起 → 与擎天柱严格对齐的12°外撇重装双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '凤冠统帅·离火剑',
      mappingTitle: '朱雀鎏金凤冠战斗面罩头雕 + 右手4米离火神剑与左腕离子炮 (280件)',
    },
  ],

  sh_xuanwu: [
    {
      id: 'windshield_matrix',
      shortLabel: '龟腹重胸·玄核',
      mappingTitle: '厚重青铜龟腹甲翻转护心 → 倒三角重装统帅胸甲与玄冥星核炉 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '灵蛇盘腰·护腹',
      mappingTitle: '龟背盘绕腾蛇灵躯沿中轴收束 → 密封液压战腰与盘蛇护腹重甲 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '前足重肩·巨腕',
      mappingTitle: '镇岳玄武双前巨柱腿折转立肩 → 重装堡垒双肩甲与双臂战腕 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '八卦龟甲·背盾',
      mappingTitle: '穹顶六棱八卦青铜巨龟甲纵分两翼 → 镇岳双片玄武背负重盾 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '后柱化腿·镇岳',
      mappingTitle: '重型龟后足柱纵劈延展 → 与擎天柱同高同距的稳踏重甲双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '玄帝战盔·蛇矛戟',
      mappingTitle: '玄武玄金统帅头雕 + 右手4米镇岳玄武蛇矛重刃与左腕脉冲炮 (280件)',
    },
  ],

  sh_qinglong: [
    {
      id: 'windshield_matrix',
      shortLabel: '龙颈化胸·苍核',
      mappingTitle: '苍翠S形神龙前颈鳞甲折叠 → 倒三角青龙统帅胸甲与苍穹星核 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '龙尾盘腹·云腰',
      mappingTitle: '7.2米东方神龙长尾螺旋收束 → 贴合中轴的青金液压战腰腹甲 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '龙前爪肩·战臂',
      mappingTitle: '踏云龙前爪翻转铸就双肩 → 14°龙鳞重肩与持枪铁腕双臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '苍龙背鳍·云翼',
      mappingTitle: '贯脊鎏金龙鳍与祥云飘带展开 → 背后凌空舒展的双对青龙云翼 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '龙后爪腿·擎天',
      mappingTitle: '龙后爪与后段龙躯分立落地 → 与擎天柱严格对齐的英雄外撇双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '金角龙盔·偃月枪',
      mappingTitle: '双分叉鎏金龙角统帅面罩头雕 + 右手4米青龙偃月重刃与左腕炮 (280件)',
    },
  ],

  sh_baihu: [
    {
      id: 'windshield_matrix',
      shortLabel: '白虎胸肋·庚核',
      mappingTitle: '伏击白虎流线胸肋白钛黑纹甲 → 倒三角统帅胸甲与庚金星核 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '虎腰虎尾·战裙',
      mappingTitle: '修长白虎腰腹段收紧锁扣 → 银黑虎纹密封液压战腰与护胯甲 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '虎前肢肩·利腕',
      mappingTitle: '白虎强劲前肢折叠上扬 → 虎纹14°斜扬重肩与利爪战臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '庚金风翼·钢尾',
      mappingTitle: '背部疾风双翼刃与白金黑纹钢鞭尾 → 背后张开的斩风白虎双翼 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '虎后肢腿·稳踏',
      mappingTitle: '三段趾行强健白虎后肢纵展 → 与擎天柱完全对齐的英雄双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '虎耳战盔·虎啸刃',
      mappingTitle: '立耳虎王统帅面罩头雕 + 右手4米庚金虎啸重剑与左腕离子炮 (280件)',
    },
  ],

  sh_yamata: [
    {
      id: 'windshield_matrix',
      shortLabel: '蛇躯重胸·赤核',
      mappingTitle: '黑曜赤金大蛇前躯主干立起 → 倒三角统帅胸甲与八岐猩红星核 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '盘蛇缠腰·战甲',
      mappingTitle: '盘地大蛇巨尾螺旋收束中轴 → 暗紫鎏金密封液压腹肌与护腰 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '双蛇立肩·魔臂',
      mappingTitle: '左右外侧两颗大蛇首锁死双肩 → 八岐双蛇肩铠与持剑重战臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '六岐背首·蛇环',
      mappingTitle: '余下六颗高昂大蛇颈首背后扇展 → 环绕战神背部的六岐活体蛇首环 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '蛇盘劈腿·重踏',
      mappingTitle: '盘踞大地的巨蛇下盘纵劈成型 → 与擎天柱严格对齐的重甲双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '八岐魔盔·天丛云',
      mappingTitle: '八岐角冠统帅战斗面罩头雕 + 右手4米天丛云神剑与左腕离子炮 (280件)',
    },
  ],
};

/**
 * Live per-part mythological motion (flapping Phoenix wings, breathing Xuanwu shell,
 * undulating Qinglong cloud fins, whipping Baihu steel tail, and 6 independently writhing
 * Yamata-no-Orochi dorsal hydra heads!).
 */
export function applyShanhaijingMythicPartLiveDynamicsInPlace(
  charId: CybertronCharacterId,
  spec: PartKinematicsSpec,
  p: number,
  _truckBlend: number,
  mechaBlend: number,
  elapsedSec: number,
  out: ClassicPartLiveScratch
): void {
  if (!isShanhaijingMythicCharacter(charId) || mechaBlend < 0.02) return;
  const mb = mechaBlend * Math.min(1, p * 1.25);

  if (charId === 'sh_zhuque') {
    if (spec.name.startsWith('ZhuqueSolarHalo_')) {
      const dx = out.pos[0];
      const dy = out.pos[1] - 5.45;
      const rotAng = Math.sin(elapsedSec * 0.9) * 0.14 * mb;
      const c = Math.cos(rotAng);
      const s = Math.sin(rotAng);
      out.pos[0] = dx * c - dy * s;
      out.pos[1] = 5.45 + dx * s + dy * c;
      out.rot[2] += rotAng;
      return;
    }
    if (spec.name.startsWith('ZhuquePhoenixWing_')) {
      const side = spec.name.includes('_L_') ? -1 : 1;
      const flap = Math.sin(elapsedSec * 1.9 + (side < 0 ? 0 : 0.12)) * 0.13 * mb;
      const dist = Math.max(0, Math.abs(out.pos[0]) - 0.48);
      out.pos[1] += flap * dist * 0.48;
      out.pos[2] -= Math.abs(flap) * dist * 0.16;
      out.rot[2] += side * flap * 0.48;
      return;
    }
  }

  if (charId === 'sh_xuanwu' && spec.name.startsWith('XuanwuAegisShell_')) {
    const side = spec.name.includes('_L_') ? -1 : 1;
    const breath = Math.sin(elapsedSec * 1.25) * 0.04 * mb;
    out.pos[0] += side * breath;
    out.pos[2] -= breath * 0.45;
    return;
  }

  if (charId === 'sh_qinglong' && spec.name.startsWith('QinglongCloudFin_')) {
    const side = spec.name.includes('_L_') ? -1 : 1;
    const dist = Math.max(0, Math.abs(out.pos[0]) - 0.15);
    const wave = Math.sin(elapsedSec * 1.85 - dist * 1.35) * 0.14 * mb;
    out.pos[1] += wave * (0.35 + dist * 0.32);
    out.pos[2] += Math.cos(elapsedSec * 1.85 - dist * 1.35) * 0.10 * mb;
    out.rot[2] += side * wave * 0.28;
    return;
  }

  if (charId === 'sh_baihu') {
    if (spec.name.startsWith('BaihuSteelTail_')) {
      const dist = Math.max(0, -out.pos[2] - 0.42);
      const whip = Math.sin(elapsedSec * 3.1 - dist * 2.2) * 0.24 * mb;
      out.pos[0] += whip * dist;
      out.pos[1] += Math.cos(elapsedSec * 2.2 - dist * 1.8) * 0.08 * dist * mb;
      return;
    }
    if (spec.name.startsWith('BaihuGaleWing_')) {
      const side = spec.name.includes('_L_') ? -1 : 1;
      const pulse = Math.sin(elapsedSec * 2.1) * 0.07 * mb;
      out.pos[1] += pulse * Math.max(0, Math.abs(out.pos[0]) - 0.5);
      out.rot[2] += side * pulse * 0.35;
      return;
    }
  }

  if (charId === 'sh_yamata' && spec.name.startsWith('YamataDorsalHead_')) {
    const side = spec.name.includes('_L_') ? -1 : 1;
    const neckIdx = spec.name.includes('_0_') ? 0 : spec.name.includes('_1_') ? 1 : 2;
    const phase = elapsedSec * (2.3 + neckIdx * 0.35) + neckIdx * 1.9 + (side < 0 ? 0 : 1.1);
    const reach = Math.max(0, Math.hypot(out.pos[0] - side * 0.42, out.pos[1] - 4.92));
    const writheY = Math.sin(phase) * 0.16 * mb * (0.25 + reach * 0.48);
    const writheZ = Math.cos(phase * 0.85) * 0.14 * mb * (0.25 + reach * 0.48);
    out.pos[1] += writheY;
    out.pos[2] += writheZ;
    out.rot[0] += Math.sin(phase) * 0.16 * mb;
    out.rot[1] += side * Math.cos(phase) * 0.14 * mb;
  }
}
