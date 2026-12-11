/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CybertronCharacterId } from './forgeCharacters';
import type { PartKinematicsSpec, SignatureGroupMeta } from './forgeKinematics';
import type { ClassicPartLiveScratch } from './classicSevenProfiles';
import {
  type VanguardLegendId,
  isVanguardLegendCharacter,
} from './vanguardLegendBlueprints';

/**
 * Bespoke 6 Isomorphic Conservation X-Ray Labels for all 5 奇械传奇 (Vanguard Legends).
 */
export const VANGUARD_LEGEND_SIGNATURE_GROUPS: Record<
  VanguardLegendId,
  SignatureGroupMeta[]
> = {
  v_anubis: [
    {
      id: 'windshield_matrix',
      shortLabel: '法老金领·冥核',
      mappingTitle: '胡狼神兽胸肋与法老鬃甲折展 → 黄金阔领神铠与青金冥界星核 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '神裙腰甲·狼尾',
      mappingTitle: '胡狼后躯与鎏金长尾折叠收束 → 埃及百褶神裙与象形护腰甲 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '金字塔肩·法老臂',
      mappingTitle: '胡狼前肢翻转升肩 → 金字塔翼状重肩甲与青金战腕双臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '烈阳安卡·浮光环',
      mappingTitle: '悬浮太阳神轮重组展翼 → 背后高耸的黄金生命之符安卡巨环 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '胡狼后肢·稳踏腿',
      mappingTitle: '敏捷胡狼后腿纵展落地 → 擎天柱基准稳踏重甲双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '双耳狼盔·安卡戟',
      mappingTitle: '标志性高耸双胡狼耳头冠 + 右手黄金安卡权杖长戟与左腕炮 (280件)',
    },
  ],

  v_valkyrie: [
    {
      id: 'windshield_matrix',
      shortLabel: '圣甲胸铠·星核',
      mappingTitle: '天马神机流线白金机首翻转 → 雕塑感象牙白金女武神胸甲 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '燕尾战裙·细腰',
      mappingTitle: '星环尾翼推力器收拢成腰 → 高开衩圣洁燕尾战裙与星轨腰腹 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '前掠羽肩·圣臂',
      mappingTitle: '神机前鸭翼叠折成肩甲 → 层叠羽刃女武神肩铠与轻灵战臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '六翼星环·浑天仪',
      mappingTitle: '六片主星翼与三层浑天仪环展开 → 背后旋转黄金星轨环与六翼圣羽 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '推进双腿·踝翼',
      mappingTitle: '高空推进吊舱纵展化腿 → 纤长高挑踝翼女武神双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '羽冠星盔·螺旋枪',
      mappingTitle: '炽天使鎏金羽冠头雕 + 右手4米星环螺旋圣枪与左腕光炮 (280件)',
    },
  ],

  v_locomotive: [
    {
      id: 'windshield_matrix',
      shortLabel: '锅炉重胸·熔炉核',
      mappingTitle: '重装蒸汽列车赤铜圆筒锅炉立起 → 炽红火箱锅炉重装宽胸 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '煤水车腰·活塞腹',
      mappingTitle: '驾驶室与煤水箱压缩锁扣 → 粗壮赤铜气压管与重型腰带 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '双烟囱肩·蒸汽臂',
      mappingTitle: '高耸铜烟囱与蒸汽气缸翻转立肩 → 双高烟囱穹顶巨肩与重铁臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '六驱动轮·背飞轮',
      mappingTitle: '六组耦合黄铜列车驱动巨轮折叠 → 背后双对高速旋转黄铜飞轮涡轮 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '铁轨车架·重柱腿',
      mappingTitle: '钢铁底盘纵梁与排障器纵劈成型 → 1.28倍超厚蒸汽铁柱双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '潜钟铜盔·打桩锤',
      mappingTitle: '维多利亚铜罩探照灯头雕 + 右手赤铜蒸汽打桩巨锤与左腕蒸汽炮 (280件)',
    },
  ],

  v_samurai: [
    {
      id: 'windshield_matrix',
      shortLabel: '大铠胸甲·绯核',
      mappingTitle: '赤备战马胸甲与高颈铠折合 → 层叠绯红鎏金日本大铠胸膛 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '草摺战裙·马鞍腰',
      mappingTitle: '战马鞍具与飞扬马尾收束展开 → 宽幅外扩战国草摺四片战裙 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '大袖肩盾·武士臂',
      mappingTitle: '赤备战马前肢折转铸盾 → 标志性方正垂挂大袖肩盾与护腕臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '双战旗背·靠旗阵',
      mappingTitle: '战马侧翼旗帜高扬舒展 → 背后7.4米双杆交叉绯红家纹靠背战旗 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '铁蹄后肢·佩楯腿',
      mappingTitle: '铁蹄战马后肢纵展立起 → 绯黑战国胫当重甲稳踏双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '月牙兜盔·村正刀',
      mappingTitle: '黄金大月牙兜武士头雕 + 右手4.4米大弧度绯红村正太刀 (280件)',
    },
  ],

  v_cerberus: [
    {
      id: 'windshield_matrix',
      shortLabel: '熔岩肋胸·狱核',
      mappingTitle: '炼狱三头恶犬宽阔熔岩胸膛立起 → 黑曜炽炎肋骨狂战胸铠 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '铁链腰带·骨刺尾',
      mappingTitle: '恶犬倒刺长尾与后脊收束中轴 → 铁链锁扣腰带与锯齿战裙 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '双犬首肩·魔爪臂',
      mappingTitle: '左右两侧咆哮副犬首直接锁定双肩 → 活体双地狱犬首巨肩与利爪臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '炼狱锁链·岩脊刺',
      mappingTitle: '项圈铁链与背脊岩刺向后展裂 → 背后垂挂炼狱铁链与炽炎背刺 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '恶犬后肢·狂战腿',
      mappingTitle: '强健黑曜恶犬后肢纵展落地 → 厚重利爪狂战士重甲双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '冥犬主盔·双叉剑',
      mappingTitle: '地狱三头犬主首恶角头雕 + 右手锯齿双叉熔岩炼狱大剑 (280件)',
    },
  ],
};

/**
 * Zero-GC bespoke live micro-dynamics for all 5 Vanguard Legends in Mecha-Mode:
 * - Anubis: majestic floating & subtle sway on the Golden Ankh dorsal halo.
 * - Valkyrie: triple counter-rotating Astrolabe Clockwork Rings + 6 gently breathing Seraph Wings.
 * - Locomotive: twin counter-rotating brass back flywheel gears + rhythmic chimney steam pulse.
 * - Samurai: wind-rippling twin Sashimono war-banners.
 * - Cerberus: snarling twin shoulder Hellhound heads + swaying infernal iron chains.
 */
export function applyVanguardLegendPartLiveDynamicsInPlace(
  charId: CybertronCharacterId,
  spec: PartKinematicsSpec,
  p: number,
  _truckBlend: number,
  mechaBlend: number,
  elapsedSec: number,
  out: ClassicPartLiveScratch
): void {
  if (!isVanguardLegendCharacter(charId) || mechaBlend < 0.02) return;
  const mb = mechaBlend * Math.min(1, p * 1.25);

  if (charId === 'v_anubis' && spec.name.startsWith('AnubisAnkhHalo_')) {
    const hover = Math.sin(elapsedSec * 1.4) * 0.10 * mb;
    const tilt = Math.sin(elapsedSec * 0.9) * 0.06 * mb;
    out.pos[1] += hover;
    out.rot[1] += tilt;
    return;
  }

  if (charId === 'v_valkyrie') {
    if (spec.name.startsWith('ValkyrieAstrolabeRing_')) {
      const ringIdx = spec.name.includes('_0_') ? 0 : spec.name.includes('_1_') ? 1 : 2;
      const dir = ringIdx % 2 === 0 ? 1 : -1;
      const ang = elapsedSec * (0.45 + ringIdx * 0.22) * dir * mb;
      const cx = out.pos[0];
      const cy = out.pos[1] - 5.15;
      const c = Math.cos(ang);
      const s = Math.sin(ang);
      out.pos[0] = cx * c - cy * s;
      out.pos[1] = 5.15 + cx * s + cy * c;
      out.rot[2] += ang;
      return;
    }
    if (spec.name.startsWith('ValkyrieSeraphWing_')) {
      const side = spec.name.includes('_L_') ? -1 : 1;
      const tier = spec.name.includes('_0_') ? 0 : spec.name.includes('_1_') ? 1 : 2;
      const flap = Math.sin(elapsedSec * 1.65 - tier * 0.45) * 0.11 * mb;
      const dist = Math.max(0, Math.abs(out.pos[0]) - 0.5);
      out.pos[1] += flap * dist * 0.42;
      out.rot[2] += side * flap * 0.36;
      return;
    }
  }

  if (charId === 'v_locomotive') {
    if (spec.name.startsWith('LocomotiveWheelFlywheel_')) {
      const side = spec.name.includes('_L_') ? -1 : 1;
      const spin = elapsedSec * 1.65 * side * mb;
      const dx = out.pos[0] - side * 1.18;
      const dy = out.pos[1] - 4.72;
      const c = Math.cos(spin);
      const s = Math.sin(spin);
      out.pos[0] = side * 1.18 + dx * c - dy * s;
      out.pos[1] = 4.72 + dx * s + dy * c;
      out.rot[2] += spin;
      return;
    }
    if (spec.name.startsWith('LocomotiveChimney_')) {
      const chug = Math.sin(elapsedSec * 4.2) * 0.025 * mb;
      out.pos[1] += chug;
      return;
    }
  }

  if (charId === 'v_samurai' && spec.name.startsWith('SamuraiWarBanner_')) {
    const side = spec.name.includes('_L_') ? -1 : 1;
    const height = Math.max(0, out.pos[1] - 5.2);
    const flutter = Math.sin(elapsedSec * 3.2 - height * 1.8) * 0.12 * height * mb;
    out.pos[2] += flutter;
    out.rot[1] += side * flutter * 0.35;
    return;
  }

  if (charId === 'v_cerberus') {
    if (spec.name.startsWith('CerberusShoulderHead_')) {
      const side = spec.name.includes('_L_') ? -1 : 1;
      const snarl = Math.sin(elapsedSec * 2.2 + (side < 0 ? 0 : 1.4)) * 0.08 * mb;
      out.pos[1] += snarl * 0.5;
      out.rot[0] += snarl;
      return;
    }
    if (spec.name.startsWith('CerberusInfernalChain_')) {
      const side = spec.name.includes('_L_') ? -1 : 1;
      const sway = Math.sin(elapsedSec * 2.4 + out.pos[1] * 0.9) * 0.09 * mb;
      out.pos[0] += side * sway;
      out.pos[2] += sway * 0.5;
    }
  }
}
