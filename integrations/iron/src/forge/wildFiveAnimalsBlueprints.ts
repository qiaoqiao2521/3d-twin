import {mountRoo} from './kangarooRoleBody';
import { buildFuturistCheetahBlueprints } from './futuristCheetahSculpt';
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import type { ForgeGeoKind, FullForgePartBlueprint } from './forgeAssembly514';
import { createCollector, type CybertronCharacterId } from './forgeCharacters';
import { clamp01, type PartKinematicsSpec, type SignatureGroupMeta } from './forgeKinematics';
import type { ClassicWholeRigTrajectoryState } from './classicSevenProfiles';

export type WildFiveAnimalId =
  | 'b_cheetah'
  | 'b_crocodile'
  | 'b_stag'
  | 'b_kangaroo'
  | 'b_chameleon';

export const WILD_FIVE_ANIMAL_IDS: readonly WildFiveAnimalId[] = [
  'b_cheetah',
  'b_crocodile',
  'b_stag',
  'b_kangaroo',
  'b_chameleon',
] as const;

export function isWildFiveAnimalCharacter(
  id: CybertronCharacterId | string
): id is WildFiveAnimalId {
  return (
    id === 'b_cheetah' ||
    id === 'b_crocodile' ||
    id === 'b_stag' ||
    id === 'b_kangaroo' ||
    id === 'b_chameleon'
  );
}

export const WILD_FIVE_SIGNATURE_GROUPS: Record<WildFiveAnimalId, SignatureGroupMeta[]> = {
  b_cheetah: [
    {
      id: 'windshield_matrix',
      shortLabel: '液态豹首·胸肋流线',
      mappingTitle: '液态镀铬猎豹雕塑首颈与胸骨龙骨 → 未来主义疾速刺客面甲胸廓',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '镂空肋骨·黑铬脊',
      mappingTitle: '22节黑铬脊椎与11对拉丝钛灰镂空解剖肋笼 → 雕塑感镂空束腰胸腹',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '熔铬肩翼·前臂风刃',
      mappingTitle: '双层熔融镀铬肩胛披覆与流线前肢 → 波丘尼疾速肩甲与后掠臂翼',
    },
    {
      id: 'six_wheels',
      shortLabel: '风洞流带·S形长尾',
      mappingTitle: '二十余道扭转金属风洞流线带与28节S形尾鞭 → 扇状展开背后音速尾迹翼',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '肌腱豹腿·风刃战胫',
      mappingTitle: '交织镀铬肌肉束与双爪着地疾驰后肢 → 波丘尼前倾冲刺雕塑双腿与腿翼',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '雕塑豹冠·无光面甲',
      mappingTitle: '流线猫科颅骨与黑铬泪沟 → 零发光纯金属未来主义疾速头雕',
    },
  ],
  b_crocodile: [
    {
      id: 'windshield_matrix',
      shortLabel: '骨板重胸·深渊炉',
      mappingTitle: '厚重双排背棘鳄鱼骨板甲壳 → 攻城重甲战神骨板穹顶胸甲 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '鳄腹链甲·液压腰',
      mappingTitle: '低趴贴地鳄鱼腹甲与侧肋重装甲 → 密封重型液压腰腹核心 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '死亡翻滚·巨颚拳',
      mappingTitle: '1.8米锯齿利牙巨鳄上下咬合巨颚 → 右臂巨鳄吞噬咬合重拳与肩堡 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '锯棘鳄尾·重锤斧',
      mappingTitle: '2.8米双脊锯齿舵状巨鳄尾 → 左手重型鳄尾棘刺破城战锤 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '重装鳄足·破阵胫',
      mappingTitle: '外展低重心强力四足鳄爪重组 → 宽体液压减震攻城重胫 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '鳄脊战盔·潜视瞳',
      mappingTitle: '鳄鱼潜望眉骨装甲翻转锁扣 → 裂渊巨鳄重装霸主头雕 (280件)',
    },
  ],
  b_stag: [
    {
      id: 'windshield_matrix',
      shortLabel: '冰晶鹿胸·圣骑士',
      mappingTitle: '昂扬修长白银鹿颈与深阔胸廓 → 霜冠圣骑银蓝高领胸甲核心 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '霜纹腰铠·披风',
      mappingTitle: '流线鹿背雪白装甲与银蓝裙甲 → 圣骑士密封腰甲与战裙 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '十二叉角·冰晶翼',
      mappingTitle: '2.3米十二叉分枝冰晶神鹿角 → 圣骑双肩霜角翼冠与寒冰长弓 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '极光长枪·鹿角矛',
      mappingTitle: '背脊寒冰结晶导轨抽离重组 → 右手持握极光冰晶骑士骑枪 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '跃林鹿蹄·骑士胫',
      mappingTitle: '修长高速跃林偶蹄机械鹿腿 → 修长白银圣骑高筒战靴 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '霜冠鹿盔·冰蓝瞳',
      mappingTitle: '鹿首金银额冠升起合拢 → 霜冠神鹿圣骑士皇冠头雕 (280件)',
    },
  ],
  b_kangaroo: [
    {
      id: 'windshield_matrix',
      shortLabel: '动能腹囊·涡轮胸',
      mappingTitle: '挺拔袋鼠躯干与储能动能腹囊 → 疾拳战神流线护胸反应炉 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '弹跳核心·液压腹',
      mappingTitle: '高爆发腹部弹性储能活塞簇 → 拳击战神紧凑防震腰腹甲 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '重炮拳套·拳击臂',
      mappingTitle: '敏捷前爪与肩部动能蓄压筒 → 双手超大液压重击拳击巨套 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '三足巨尾·喷射柱',
      mappingTitle: '粗壮2.2米配重支撑巨尾 → 背后可落地反作用力推进尾柱 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '双簧飞踢·弹跳胫',
      mappingTitle: '超强Z字反曲双弹簧弹跳后腿 → 液压助推重踢拳击战胫 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '双长耳盔·格斗目',
      mappingTitle: '一对灵敏长袋鼠耳化作V字战翎 → 疾拳袋鼠格斗冠军头雕 (280件)',
    },
  ],
  b_chameleon: [
    {
      id: 'windshield_matrix',
      shortLabel: '弓背棱胸·光学芯',
      mappingTitle: '高拱侧扁变色龙光学折射躯干 → 幻影狙击手折光隐身胸甲 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '拟态鳞腹·棱镜腰',
      mappingTitle: '多向变色鳞片肋甲与背锯棘 → 紧凑潜行折光密封腰腹 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '2.5米舌鞭·光束狙',
      mappingTitle: '弹性弹射激光捕捉舌与钳足 → 右手高速激光舌鞭与肩部光学瞄具 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '螺旋卷尾·狙击盾',
      mappingTitle: '紧密盘卷的对数螺旋攀援尾 → 左臂螺旋能量护盾与激光尾缆 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '对指钳足·潜行胫',
      mappingTitle: '四足对指抓握攀枝钳爪重组 → 静音减震潜行狙击战胫 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '高冠炮塔目·狙击盔',
      mappingTitle: '高耸三角形头盔冠与360°独立炮塔双目 → 幻影变色龙双炮塔狙击头雕 (280件)',
    },
  ],
};

export function evaluateWildFiveWholeRigTrajectoryInPlace(
  charId: CybertronCharacterId,
  progress01: number,
  out: ClassicWholeRigTrajectoryState
): ClassicWholeRigTrajectoryState {
  const p = clamp01(progress01);
  out.active = false;
  out.pivotY = 0;
  out.pivotZ = 0;
  out.liftY = 0;
  out.lateralShiftX = 0;
  out.forwardSurgeZ = 0;
  out.pitchRad = 0;
  out.rollRad = 0;
  out.yawRad = 0;
  out.slamImpactWindow = false;
  out.vortexIntensity01 = 0;

  if (!isWildFiveAnimalCharacter(charId) || p <= 0.002 || p >= 0.998) {
    return out;
  }

  const s = Math.sin(Math.PI * p);
  const bell = s * s;
  const s2 = Math.sin(Math.PI * 2 * p) * bell;
  out.active = true;

  switch (charId) {
    case 'b_cheetah':
      out.pivotY = 1.48 + p * 1.25;
      out.liftY = bell * 0.56;
      out.forwardSurgeZ = s2 * 0.24;
      out.pitchRad = -s2 * 0.16;
      out.yawRad = s * bell * 0.14;
      out.slamImpactWindow = p >= 0.88 && p <= 0.95;
      out.vortexIntensity01 = bell * 0.55;
      return out;
    case 'b_crocodile':
      out.pivotY = 1.25 + p * 1.45;
      out.liftY = bell * 0.96;
      out.forwardSurgeZ = s2 * 0.32;
      out.rollRad = s2 * 0.58; // Death-roll twist into upright juggernaut!
      out.pitchRad = -bell * 0.22;
      out.slamImpactWindow = p >= 0.84 && p <= 0.94;
      out.vortexIntensity01 = bell * 0.72;
      return out;
    case 'b_stag':
      out.pivotY = 1.82 + p * 1.12;
      out.liftY = bell * 1.84;
      out.forwardSurgeZ = s2 * 0.36;
      out.pitchRad = -s2 * 0.20;
      out.yawRad = s * bell * 0.34;
      out.slamImpactWindow = p >= 0.86 && p <= 0.94;
      out.vortexIntensity01 = bell * 0.88;
      return out;
    case 'b_kangaroo':
      return out; // grounded retained hardware, no timed vault during morph
    case 'b_chameleon':
      out.pivotY = 1.55 + p * 1.25;
      out.liftY = bell * 1.36;
      out.lateralShiftX = s2 * 0.26;
      out.yawRad = s * bell * 0.64;
      out.rollRad = s2 * 0.18;
      out.vortexIntensity01 = bell * 0.85;
      return out;
  }
}

export interface WildFivePartLiveScratch {
  pos: [number, number, number];
  rot: [number, number, number];
}

export function applyWildFivePartLiveDynamicsInPlace(
  charId: CybertronCharacterId,
  spec: PartKinematicsSpec,
  _progress01: number,
  truckBlend: number,
  mechaBlend: number,
  elapsedSec: number,
  io: WildFivePartLiveScratch
): void {
  if (!isWildFiveAnimalCharacter(charId)) return;
  const nm = spec.name;

  if (charId === 'b_cheetah') {
    const ramp = Math.min(1, Math.max(0, elapsedSec * 3.0));
    if (ramp <= 1e-4) return;
    if (nm.startsWith('CheetahWhipTail_')) {
      const segU = (spec.id % 28) / 27;
      const whip = Math.sin(elapsedSec * 4.4 - segU * 2.8) * (0.12 * truckBlend + 0.05 * mechaBlend) * segU * ramp;
      io.pos[0] += whip;
      io.pos[1] += Math.cos(elapsedSec * 4.4 - segU * 2.4) * 0.04 * segU * truckBlend * ramp;
      io.rot[1] += whip * 0.65;
    } else if (nm.startsWith('CheetahSprintSpine_')) {
      const flex = Math.sin(elapsedSec * 5.2) * 0.028 * truckBlend * ramp;
      io.pos[1] += flex;
      io.rot[0] += flex * 0.45;
    } else if (nm.startsWith('FuturistWindRibbon_')) {
      const wave = Math.sin(elapsedSec * 4.8 + spec.id * 0.37) * 0.018 * ramp;
      io.pos[1] += wave;
      io.rot[2] += wave * 0.5;
    }
    return;
  }

  if (charId === 'b_crocodile') {
    if (nm.startsWith('CrocSnapJaw_')) {
      const snap = Math.pow(Math.max(0, Math.sin(elapsedSec * 2.3)), 3) * 0.16;
      io.pos[1] -= snap * (0.85 * truckBlend + 0.55 * mechaBlend);
      io.rot[0] += snap * 1.65;
    } else if (nm.startsWith('CrocRudderTail_')) {
      const segU = (spec.id % 48) / 47;
      const scull = Math.sin(elapsedSec * 3.4 - segU * 2.9) * 0.24 * segU * truckBlend;
      io.pos[0] += scull;
      io.rot[1] += scull * 0.85;
    }
    return;
  }

  if (charId === 'b_stag') {
    if (nm.startsWith('StagAntlerBranch_')) {
      const shimmer = Math.sin(elapsedSec * 2.6 + spec.id * 0.09) * 0.024;
      io.pos[1] += shimmer * (0.65 * truckBlend + 1.0 * mechaBlend);
      io.rot[2] += shimmer * 0.5;
    } else if (nm.startsWith('StagNeckCrest_')) {
      const nod = Math.sin(elapsedSec * 1.8) * 0.05 * truckBlend;
      io.pos[2] += nod;
      io.rot[0] += nod * 0.6;
    }
    return;
  }

  if (charId === 'b_kangaroo') return; // native joints supply the visible gait

  if (charId === 'b_chameleon') {
    if (nm.startsWith('ChameleonTurretEye_')) {
      const side = io.pos[0] >= 0 ? 1 : -1;
      const scanA = Math.sin(elapsedSec * 1.9 + (side > 0 ? 0 : 2.3)) * 0.34;
      const scanB = Math.cos(elapsedSec * 1.35 + (side > 0 ? 1.1 : 0)) * 0.24;
      io.rot[1] += scanA;
      io.rot[0] += scanB;
    } else if (nm.startsWith('ChameleonTongueWhip_')) {
      const flick = Math.pow(Math.max(0, Math.sin(elapsedSec * 2.8)), 4) * 0.32;
      io.pos[2] += flick * (0.9 * truckBlend + 0.55 * mechaBlend);
    } else if (nm.startsWith('ChameleonSpiralTail_')) {
      const curl = Math.sin(elapsedSec * 2.4 + spec.id * 0.12) * 0.045;
      io.pos[1] += curl * truckBlend;
      io.rot[0] += curl * 0.8;
    }
  }
}

export function formatWildFiveTransformPhaseReadout(
  charId: CybertronCharacterId,
  p: number
): string | null {
  if (!isWildFiveAnimalCharacter(charId)) return null;
  if (charId === 'b_cheetah') {
    if (p <= 0.005) return '凝固极速态 · 6.2 米液态镀铬镂空肋骨猎豹与二十余道风洞流线带';
    if (p < 0.50) return '波丘尼流线拔升 · 液态镀铬肌束与风洞流带沿脊柱向上重构';
    if (p < 0.995) return '疾速刺客定型 · 镂空肋骨胸膛锁合 · 后掠肩臂风刃与扇尾展开';
    return '雷影猎豹 · 凝固极速 · 波丘尼未来主义纯金属疾速雕塑形态';
  }
  if (charId === 'b_crocodile') {
    if (p <= 0.005) return '裂渊巨鳄潜行态 · 1.8 米锯齿巨颚与双排骨板重甲贴地推进';
    if (p < 0.50) return '死亡翻滚拔升 · 巨鳄上颚移位锁定右臂重拳 · 骨板收拢成重胸甲';
    if (p < 0.995) return '攻城重锤锁定 · 锯齿巨尾化作破城棘锤 · 四足重甲锁死攻城胫';
    return '裂渊巨鳄霸主 · 右臂噬渊巨颚拳与鳄尾重锤 2,480 件实心守恒';
  }
  if (charId === 'b_stag') {
    if (p <= 0.005) return '霜冠神鹿奔跃态 · 2.3 米十二叉冰晶鹿角与修长偶蹄林间疾跃';
    if (p < 0.50) return '寒霜升华变形 · 十二叉巨角展开化作肩翼冰冠 · 鹿颈收拢为圣骑胸甲';
    if (p < 0.995) return '极光骑枪咬合 · 背脊结晶导轨延展成圣枪 · 霜冠头雕锁定';
    return '霜冠神鹿圣骑 · 十二叉冰晶角翼与极光骑枪 2,480 件实心守恒';
  }
  if (charId === 'b_kangaroo') {
    if (p <= 0.005) return '短前肢、长后足；尾端参加慢速换步';
    if (p < 0.50) return '肩座同轴移位 · 长尾始终扣住髋座';
    if (p < 0.995) return '足跟导架立起 · 耳叶顺颈落在两侧';
    return '两靴承位不同 · 原指掌与配重尾保持连接';
  }
  if (p <= 0.005) return '幻影变色龙潜行态 · 360° 独立炮塔双目与螺旋卷尾隐匿行进';
  if (p < 0.50) return '棱镜折射变形 · 高拱折光脊甲重组狙击胸甲 · 螺旋卷尾展开化护盾';
  if (p < 0.995) return '激光舌鞭锁定 · 独立炮塔双目化作狙击复眼头雕 · 瞄具校准完成';
  return '幻影变色龙狙击手 · 激光舌鞭、螺旋能量盾与炮塔双目 2,480 件实心守恒';
}

/** Shared helper for sealing humanoid mecha torso/abdomen/legs/arms cleanly with zero waist gap. */
function computeHeroicMechaTorsoPoint(
  idx: number,
  total: number,
  side: -1 | 1,
  yMin: number,
  yMax: number,
  widthScale: number,
  depthScale: number
): [number, number, number] {
  const u = idx / Math.max(1, total - 1);
  const phi = ((idx % 9) / 8) * Math.PI;
  const rBase = (0.34 + (u > 0.45 ? (u - 0.45) * 0.62 : (0.45 - u) * 0.28)) * widthScale;
  const mx = side * Math.max(0.06, Math.sin(phi) * rBase);
  const my = yMin + u * (yMax - yMin);
  const mz = Math.cos(phi) * (rBase * 0.68 * depthScale);
  return [mx, my, mz];
}

/** Shared helper for 3-segment digitigrade / anatomical land animal legs in Form 1. */
function evalQuadrupedLegPoint(
  side: -1 | 1,
  isFront: boolean,
  u: number,
  cfg: {
    hipX: number;
    hipY: number;
    frontZ: number;
    rearZ: number;
    kneeBiasZ: number;
    footSpreadX: number;
  }
): { pos: [number, number, number]; rot: [number, number, number] } {
  const zBase = isFront ? cfg.frontZ : cfg.rearZ;
  const kneeZ = isFront ? zBase - cfg.kneeBiasZ * 0.45 : zBase - cfg.kneeBiasZ;
  const ankleZ = isFront ? zBase + 0.14 : zBase - cfg.kneeBiasZ * 1.15;
  const footZ = isFront ? zBase + 0.24 : zBase + 0.08;

  let y = cfg.hipY;
  let z = zBase;
  let pitch = 0;
  if (u < 0.36) {
    const t = u / 0.36;
    y = cfg.hipY - t * (cfg.hipY * 0.42);
    z = zBase + (kneeZ - zBase) * t;
    pitch = isFront ? -0.22 : 0.36;
  } else if (u < 0.76) {
    const t = (u - 0.36) / 0.40;
    y = cfg.hipY * 0.58 - t * (cfg.hipY * 0.44);
    z = kneeZ + (ankleZ - kneeZ) * t;
    pitch = isFront ? 0.18 : -0.42;
  } else {
    const t = (u - 0.76) / 0.24;
    y = Math.max(0.14, cfg.hipY * 0.14 * (1 - t) + 0.14 * t);
    z = ankleZ + (footZ - ankleZ) * t;
    pitch = 0.28;
  }
  const x = side * (cfg.hipX + u * cfg.footSpreadX);
  return { pos: [x, y, z], rot: [pitch, 0, side * -0.06] };
}

// ============================================================================
// 1. b_cheetah — 🐆 雷影猎豹 · Blitz-Cheetah (Ultra-Sleek Sprinter <-> Twin-Tonfa Assassin)
// ============================================================================
function buildCheetah2480(): FullForgePartBlueprint[] {
  const col = createCollector();

  // GROUP 1: windshield_matrix (360) — Sleek arched cheetah chest + tear-marked cheetah head -> Mecha speedster chest
  col.padGroupToQuota('windshield_matrix', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isHead = i < 120;
    const u = isHead ? i / 119 : (i - 120) / Math.max(1, needed - 121);
    const phi = ((i % 10) / 9) * Math.PI;
    const tx = isHead
      ? side * Math.sin(phi) * (0.26 * (1 - u * 0.42))
      : side * Math.sin(phi) * (0.36 + Math.sin(u * Math.PI) * 0.14);
    const ty = isHead
      ? 1.54 + Math.cos(phi) * 0.20 - u * 0.10
      : 1.32 + Math.cos(phi) * 0.30 + Math.sin(u * Math.PI) * 0.14;
    const tz = isHead ? 1.88 + u * 0.74 : 0.45 + u * 1.42;

    const [mx, my, mz] = computeHeroicMechaTorsoPoint(i, needed, side, 3.68, 4.96, 0.94, 0.92);
    const isSpot = i % 7 === 0;
    const isEye = isHead && i >= 22 && i < 28;
    return {
      name: isHead ? `CheetahHeadChest_${i}` : `CheetahSprintSpine_${i}`,
      isExteriorArmor: i % 3 !== 2,
      geoKind: isEye
        ? 'opticVisorStrip'
        : isSpot
          ? 'armorRivetBolt'
          : i % 4 === 0
            ? 'armorPlatePauldron'
            : 'armorPlateTapered',
      matKey: isEye
        ? 'opticCyan'
        : isSpot
          ? 'carbonStealth'
          : i % 5 === 0
            ? 'hydraulicBrass'
            : 'bumblebeeYellow',
      baseScale: isEye ? [0.48, 0.36, 0.44] : [0.46, 0.44, 0.50],
      truckPos: [tx, ty, tz],
      truckRot: [isHead ? 0.14 : -0.06, side * 0.08, 0],
      mechaPos: [mx, my, mz + (isHead ? 0.24 : 0)],
      mechaRot: [0.06, side * -0.10, 0],
      window: [0.16, 0.74],
      hingeArc: [side * 0.18, 0.24, 0.16],
      beastAnim: {
        gait: 'feline_prowl',
        role: isHead ? 'head' : 'spine_seg',
        side,
        limbIndex: 0,
        segU: u,
        pivot: [0, 1.42, 1.35],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 2: grille_abdomen (420) — Flexible arched lumbar spine & black-spotted flank -> Sealed agile waist & pelvis
  col.padGroupToQuota('grille_abdomen', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const u = i / Math.max(1, needed - 1);
    const phi = ((i % 12) / 11) * Math.PI;
    const r = 0.28 + Math.sin(u * Math.PI) * 0.10;
    const tx = side * Math.sin(phi) * r;
    const ty = 1.28 + Math.sin(u * Math.PI) * 0.22 + Math.cos(phi) * (r * 0.78);
    const tz = -1.42 + u * 1.92;
    const [mx, my, mz] = computeHeroicMechaTorsoPoint(i, needed, side, 2.66, 3.74, 0.78, 0.85);
    return {
      name: `CheetahSprintSpine_Waist_${i}`,
      isExteriorArmor: i % 2 === 0,
      geoKind: i % 5 === 0 ? 'hydraulicInnerRod' : i % 3 === 0 ? 'chromeLouverBar' : 'armorPlateTapered',
      matKey: i % 6 === 0 ? 'carbonStealth' : i % 4 === 0 ? 'darkGunmetal' : 'bumblebeeYellow',
      baseScale: [0.42, 0.40, 0.46],
      truckPos: [tx, ty, tz],
      truckRot: [0.04, 0, side * 0.12],
      mechaPos: [mx, my, mz],
      mechaRot: [0.02, 0, 0],
      window: [0.18, 0.78],
      hingeArc: [side * 0.16, 0.22, -0.10],
      beastAnim: {
        gait: 'feline_prowl',
        role: 'spine_seg',
        side,
        limbIndex: 1,
        segU: u,
        pivot: [0, 1.36, -0.45],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 3: smokestack_shoulders (480) — Aerodynamic shoulder intakes & front scapulae -> Speedster shoulder wings & twin plasma tonfa blades
  col.padGroupToQuota('smokestack_shoulders', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const half = Math.max(1, Math.floor(needed / 2));
    const u = idx / Math.max(1, half - 1);
    const isBlade = idx >= 150;
    const bU = isBlade ? (idx - 150) / Math.max(1, half - 151) : u / 0.62;

    const tx = side * (0.44 + Math.sin(u * Math.PI) * 0.24);
    const ty = 1.46 + (idx % 5) * 0.08 - u * 0.26;
    const tz = 1.28 - u * 1.15;

    let mx = 0;
    let my = 0;
    let mz = 0;
    let bind: PartKinematicsSpec['limbBinding'] = side < 0 ? 'arm_l' : 'arm_r';
    if (isBlade) {
      // Swept high-speed twin forearm plasma tonfa blades
      mx = side * (1.22 + bU * 0.18);
      my = 3.24 - bU * 0.32;
      mz = 0.28 + (bU - 0.35) * 1.45;
      bind = side < 0 ? 'forearm_l' : 'forearm_r';
    } else if (idx < 70) {
      // Swept aerodynamic shoulder turbo-vents
      const sU = idx / 69;
      mx = side * (0.86 + sU * 0.46);
      my = 4.74 + sU * 0.34;
      mz = -0.10 - sU * 0.42;
      bind = side < 0 ? 'arm_l' : 'arm_r';
    } else {
      // Sculpted upper & lower arms
      const aU = (idx - 70) / 79;
      const a = (idx % 6) * ((Math.PI * 2) / 6);
      mx = side * (0.88 + aU * 0.32) + Math.cos(a) * 0.11;
      my = 4.66 - aU * 1.42;
      mz = 0.04 + aU * 0.36 + Math.sin(a) * 0.11;
      bind = aU < 0.5 ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r';
    }

    return {
      name: isBlade ? `CheetahTonfaBlade_${i}` : `CheetahTurboShoulder_${i}`,
      isExteriorArmor: true,
      geoKind: isBlade
        ? idx % 4 === 0
          ? 'energonBlade'
          : 'armorWingFin'
        : idx % 5 === 0
          ? 'planetaryGear'
          : 'armorPlatePauldron',
      matKey: isBlade
        ? idx % 4 === 0
          ? 'opticCyan'
          : 'silverClearcoat'
        : idx % 6 === 0
          ? 'carbonStealth'
          : 'bumblebeeYellow',
      baseScale: isBlade ? [0.42, 0.54, 0.56] : [0.44, 0.46, 0.48],
      truckPos: [tx, ty, tz],
      truckRot: [-0.24, side * 0.20, side * -0.16],
      mechaPos: [mx, my, mz],
      mechaRot: isBlade ? [Math.PI * 0.44, side * 0.10, side * -0.14] : [0.08, 0, side * -0.18],
      window: [0.30, 0.88],
      hingeArc: [side * 0.28, 0.24, 0.18],
      spinRole: isBlade && idx === 150 && side > 0 ? 'sword_blade' : isBlade && idx === 150 && side < 0 ? 'cannon_barrel' : undefined,
      limbBinding: bind,
    };
  });

  // GROUP 4: six_wheels (360) — 2.6m long counterbalance whip tail -> Sweeping back speedster booster whip
  col.padGroupToQuota('six_wheels', (i, needed) => {
    const u = i / Math.max(1, needed - 1);
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const rad = 0.15 * (1 - u * 0.52);
    const ang = (i % 8) * ((Math.PI * 2) / 8);
    const tx = Math.cos(ang) * rad;
    const ty = 1.38 - Math.sin(u * Math.PI * 0.78) * 0.48 + Math.sin(ang) * rad;
    const tz = -1.42 - u * 2.55;

    // In Mecha mode, splits into twin aerodynamic back speed-fins + sweeping plasma tail
    const isBackFin = i < 160;
    const fU = isBackFin ? i / 159 : (i - 160) / Math.max(1, needed - 161);
    const mx = isBackFin
      ? side * (0.42 + fU * 1.18)
      : Math.sin(fU * Math.PI * 1.4) * 0.36;
    const my = isBackFin
      ? 4.32 + fU * 0.96
      : 2.94 - fU * 1.35;
    const mz = isBackFin
      ? -0.44 - fU * 0.92
      : -0.48 - fU * 1.55;

    return {
      name: `CheetahWhipTail_${i}`,
      isExteriorArmor: true,
      geoKind: isBackFin ? 'armorWingFin' : i % 4 === 0 ? 'hydraulicOuterBarrel' : 'armorPlateTapered',
      matKey: u > 0.82 ? 'carbonStealth' : i % 6 === 0 ? 'darkGunmetal' : 'bumblebeeYellow',
      baseScale: isBackFin ? [0.38, 0.56, 0.44] : [0.36, 0.36, 0.44],
      truckPos: [tx, Math.max(0.28, ty), tz],
      truckRot: [0.22, 0, ang],
      mechaPos: [mx, my, mz],
      mechaRot: isBackFin ? [-0.42, side * 0.34, side * -0.28] : [0.38, 0, 0],
      window: [0.36, 0.92],
      hingeArc: [side * 0.22, 0.24, -0.24],
      beastAnim: {
        gait: 'feline_prowl',
        role: 'tail',
        side,
        limbIndex: 0,
        segU: u,
        pivot: [0, 1.36, -1.42],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 5: chassis_legs_wings (580) — 4 spring-loaded 3-segment digitigrade sprinting legs -> Sleek speedster legs
  col.padGroupToQuota('chassis_legs_wings', (i, needed) => {
    const legIdx = i % 4; // 0:FL, 1:FR, 2:RL, 3:RR
    const side = (legIdx % 2 === 0 ? -1 : 1) as -1 | 1;
    const isFront = legIdx < 2;
    const localIdx = Math.floor(i / 4);
    const localCount = Math.ceil(needed / 4);
    const u = localIdx / Math.max(1, localCount - 1);

    const altLeg = evalQuadrupedLegPoint(side, isFront, u, {
      hipX: 0.46,
      hipY: 1.38,
      frontZ: 1.24,
      rearZ: -1.18,
      kneeBiasZ: 0.46,
      footSpreadX: 0.14,
    });
    const ang = (localIdx % 6) * ((Math.PI * 2) / 6);
    const isShin = u >= 0.48;
    const mU = isShin ? (u - 0.48) / 0.52 : u / 0.48;
    const mx = side * (0.48 + (isShin ? 0.08 : 0)) + Math.cos(ang) * 0.13;
    const my = isShin ? 1.54 - mU * 1.40 : 2.74 - mU * 1.20;
    const mz = (isFront ? 0.06 : -0.06) + Math.sin(ang) * 0.14 + (isShin && mU > 0.85 ? 0.22 : 0);

    return {
      name: `CheetahSpringLeg_${legIdx}_${localIdx}`,
      isExteriorArmor: localIdx % 2 === 0,
      geoKind:
        u > 0.86
          ? 'clawToeSegment'
          : isShin
            ? 'armorPlateShin'
            : localIdx % 7 === 0
              ? 'hydraulicOuterBarrel'
              : 'armorPlatePauldron',
      matKey:
        u > 0.86
          ? 'silverClearcoat'
          : localIdx % 6 === 0
            ? 'carbonStealth'
            : localIdx % 4 === 0
              ? 'darkGunmetal'
              : 'bumblebeeYellow',
      baseScale: [0.44, 0.50, 0.46],
      truckPos: [altLeg.pos[0] + Math.cos(ang) * 0.08, altLeg.pos[1], altLeg.pos[2] + Math.sin(ang) * 0.08],
      truckRot: altLeg.rot,
      mechaPos: [mx, Math.max(0.14, my), mz],
      mechaRot: [isShin ? 0.08 : -0.10, 0, side * -0.04],
      window: [0.12, 0.72],
      hingeArc: [side * 0.18, 0.16, isFront ? 0.14 : -0.14],
      beastAnim: {
        gait: 'feline_prowl',
        role: isFront ? 'foreleg' : 'hindleg',
        side,
        limbIndex: legIdx,
        segU: u,
        pivot: [side * 0.46, 1.38, isFront ? 1.24 : -1.18],
      },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Tear-mark speedster cheetah helmet & ears
  col.padGroupToQuota('commander_head_weapons', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const u = i / Math.max(1, needed - 1);
    const isEar = i >= 180;
    const eU = isEar ? (i - 180) / Math.max(1, needed - 181) : 0;
    const headY = 5.38;
    return {
      name: i === 0 ? 'CheetahSpeedHelm_0' : isEar ? `CheetahAeroEar_${i}` : `CheetahSpeedHelm_${i}`,
      isExteriorArmor: true,
      geoKind:
        i === 0
          ? 'helmetDome'
          : i === 2
            ? 'opticVisorStrip'
            : isEar
              ? 'cybertronianEarFin'
              : i % 3 === 0
                ? 'helmetCrest'
                : 'battlemaskPlate',
      matKey:
        i === 2
          ? 'opticCyan'
          : i % 5 === 0
            ? 'carbonStealth'
            : i % 3 === 0
              ? 'silverClearcoat'
              : 'bumblebeeYellow',
      baseScale: i === 0 ? [1.04, 1.02, 1.06] : isEar ? [0.36, 0.62, 0.44] : [0.40, 0.40, 0.42],
      truckPos: [side * (0.14 + u * 0.12), 1.66 + (i % 4) * 0.05, 1.96 + (u - 0.5) * 0.42],
      truckRot: [0.10, side * 0.14, 0],
      mechaPos:
        i === 0
          ? [0, headY, 0.12]
          : i === 2
            ? [0, headY + 0.02, 0.36]
            : isEar
              ? [side * (0.20 + eU * 0.24), headY + 0.16 + eU * 0.38, 0.04 - eU * 0.34]
              : [side * (0.08 + (i % 4) * 0.055), headY - 0.14 + (i % 5) * 0.075, 0.10 + ((i % 3) - 1) * 0.10],
      mechaRot: isEar ? [-0.46, side * 0.24, side * -0.26] : [0.04, side * -0.12, 0],
      window: [0.76, 0.99],
      hingeArc: [side * 0.10, 0.20, 0.10],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 2. b_crocodile — 🐊 裂渊巨鳄 · Dread-Croc (6.2m Armored Croc <-> Jaw-Gauntlet Siege Juggernaut)
// ============================================================================
function buildCrocodile2480(): FullForgePartBlueprint[] {
  const col = createCollector();

  // GROUP 1: windshield_matrix (360) — Heavy double-ridge dorsal osteoderm armor -> Fortress chest
  col.padGroupToQuota('windshield_matrix', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const u = i / Math.max(1, needed - 1);
    const phi = ((i % 10) / 9) * Math.PI;
    const isScute = i % 5 === 0;
    const tx = side * (isScute ? .20 + .12*(Math.floor(i/5)%3)/2 : Math.sin(phi) * .66);
    const ty = isScute ? 1.10 + Math.sin(u*Math.PI)*.18 + (Math.floor(i/5)%3)*.028 : 0.72 + Math.cos(phi) * 0.32;
    const tz = -0.35 + u * 2.15;
    const [mx, my, mz] = computeHeroicMechaTorsoPoint(i, needed, side, 3.56, 4.98, 1.24, 1.12);
    // The central collar seats the helmet; right lateral tiers form the literal gauntlet insertion.
    const neckSeat=Math.max(0,Math.min(1,(my-4.24)/.62))*Math.max(0,1-Math.abs(mx)/.64);
    const armSeat=side>0?Math.max(0,1-Math.abs(my-3.84)/.53)*Math.max(0,Math.min(1,(mx-.30)/.57)):0;
    return {
      name: isScute ? `CrocDorsalScute_${i}` : `CrocArmorTorso_${i}`,
      isExteriorArmor: true,
      geoKind: isScute ? 'pointedKneeSpire' : i % 3 === 0 ? 'armorPlatePauldron' : 'armorPlateTapered',
      matKey: isScute ? 'crocOliveSteel' : i % 4 === 0 ? 'darkGunmetal' : 'crocSiltEnamel',
      baseScale: isScute ? [0.46, 0.56, 0.52] : [0.54, 0.46, 0.56],
      truckPos: [tx, ty, tz],
      truckRot: [isScute ? -0.25 : 0.04, 0, side * 0.12],
      mechaPos: [mx+.12*armSeat,my+.30*neckSeat,mz+.20*armSeat],
      mechaRot: [0.06, side * -0.10, 0],
      window: [0.16, 0.76],
      hingeArc: [side * 0.20, 0.24, 0.12],
      beastAnim: {
        gait: 'feline_prowl',
        role: 'spine_seg',
        side,
        limbIndex: 0,
        segU: u,
        pivot: [0, 0.78, 0.65],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 2: grille_abdomen (420) — Wide armored belly & lateral ribs -> Sealed siege waist & hip fortress
  col.padGroupToQuota('grille_abdomen', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const u = i / Math.max(1, needed - 1);
    const row = i % 8;
    const tx = side * (0.14 + (row / 7) * 0.56);
    const ty = 0.46 + Math.sin((row / 7) * Math.PI) * 0.34;
    const tz = -1.25 + u * 2.65;
    const [mx, my, mz] = computeHeroicMechaTorsoPoint(i, needed, side, 2.48, 3.64, 1.08, 1.04);
    return {
      name: `CrocBellyScale_${i}`,
      isExteriorArmor: i % 2 === 0,
      geoKind: i % 4 === 0 ? 'hydraulicOuterBarrel' : 'chromeLouverBar',
      matKey: i % 5 === 0 ? 'hydraulicBrass' : i % 3 === 0 ? 'darkGunmetal' : 'crocSiltEnamel',
      baseScale: [0.48, 0.42, 0.50],
      truckPos: [tx, ty, tz],
      truckRot: [0, 0, side * 0.08],
      mechaPos: [mx, my, mz],
      mechaRot: [0, 0, 0],
      window: [0.18, 0.78],
      hingeArc: [side * 0.18, 0.22, -0.08],
      beastAnim: {
        gait: 'feline_prowl',
        role: 'spine_seg',
        side,
        limbIndex: 1,
        segU: u,
        pivot: [0, 0.62, 0.0],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 3: smokestack_shoulders (480) — 1.8m interlocking serrated croc jaws -> Right-arm snapping croc-jaw gauntlet + Left armored shoulder/arm
  col.padGroupToQuota('smokestack_shoulders', (i, needed) => {
    const isRightJaw = i < 280;
    const side = (isRightJaw ? 1 : -1) as -1 | 1;
    if (isRightJaw) {
      const isLowerJaw = i >= 140;
      const jIdx = i % 140;
      const u = jIdx / 139;
      const toothSide = jIdx % 2 === 0 ? -1 : 1;
      const isTooth = jIdx % 5 === 0;
      const jawWidth = 0.44 * (1 - u * 0.48);
      const tx = toothSide * (isTooth ? jawWidth : jawWidth * 0.72);
      const ty = isLowerJaw ? (isTooth ? 0.72 : 0.54) : isTooth ? 0.78 : 0.96 - u * 0.08;
      const tz = 1.82 + u * 1.65;

      // Mecha right forearm becomes the massive snapping Crocodile Jaw Gauntlet!
      const mx = 1.24 + toothSide * (isTooth ? jawWidth * 0.85 : jawWidth * 0.62);
      const my = 3.22 + (isLowerJaw ? -0.18 : 0.22) - u * 0.18;
      const mz = 0.34 + u * 1.48;
      const root=Math.max(0,1-jIdx/50)**1.4;

      return {
        name: isLowerJaw ? `CrocSnapJaw_${i}` : `CrocUpperJaw_${i}`,
        isExteriorArmor: true,
        geoKind: isTooth ? 'pointedKneeSpire' : jIdx % 4 === 0 ? 'armorPlatePauldron' : 'armorPlateTapered',
        matKey: isTooth ? 'silverClearcoat' : jIdx%8<2 ? 'crocOliveSteel' : jIdx%8===2 ? 'darkGunmetal' : 'crocSiltEnamel',
        baseScale: isTooth ? [0.28, 0.46, 0.28] : [0.46, 0.42, 0.52],
        truckPos: [tx, ty, tz],
        truckRot: [isTooth ? (isLowerJaw ? 0 : Math.PI) : 0.05, 0, 0],
        mechaPos: [mx-.20*root,my+.30*root,mz-.36*root],
        mechaRot: [isTooth ? (isLowerJaw ? 0 : Math.PI) : 0.18, 0, 0],
        window: [0.30, 0.90],
        hingeArc: [0.32, 0.26, 0.20],
        spinRole: i === 0 ? 'sword_blade' : undefined,
        beastAnim: {
          gait: 'feline_prowl',
          role: 'head',
          side: toothSide,
          limbIndex: 0,
          segU: u,
          pivot: [0, 0.76, 1.82],
        },
        limbBinding: u < 0.25 ? 'arm_r' : 'forearm_r',
      };
    }

    // Left massive armored shoulder & forearm
    const lIdx = i - 280;
    const lU = lIdx / Math.max(1, needed - 281);
    const a = (lIdx % 6) * ((Math.PI * 2) / 6);
    const tx = -0.58 - (lIdx % 4) * 0.08;
    const ty = 0.88 + (lIdx % 5) * 0.07;
    const tz = 1.45 - lU * 1.25;
    const mx = -1.04 - lU * 0.24 + Math.cos(a) * 0.16;
    const my = 4.78 - lU * 1.66;
    const mz = 0.08 + lU * 0.56 + Math.sin(a) * 0.16;
    return {
      name: `CrocSiegeShoulderL_${i}`,
      isExteriorArmor: true,
      geoKind: lIdx % 5 === 0 ? 'planetaryGear' : 'armorPlatePauldron',
      matKey: lIdx % 4 === 0 ? 'hydraulicBrass' : lIdx % 3 === 0 ? 'darkGunmetal' : 'crocSiltEnamel',
      baseScale: [0.48, 0.50, 0.50],
      truckPos: [tx, ty, tz],
      truckRot: [0, -0.18, 0.18],
      mechaPos: [mx, my, mz],
      mechaRot: [0.12, 0, 0.16],
      window: [0.28, 0.88],
      hingeArc: [-0.28, 0.22, 0.14],
      spinRole: lIdx === 0 ? 'cannon_barrel' : undefined,
      limbBinding: lU < 0.5 ? 'arm_l' : 'forearm_l',
    };
  });

  // GROUP 4: six_wheels (360) — 2.8m serrated rudder tail -> Left-hand heavy croc-tail war mace
  col.padGroupToQuota('six_wheels', (i, needed) => {
    const u = i / Math.max(1, needed - 1);
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isCrest = i % 6 === 0;
    const wTail = 0.44 * (1 - u * 0.72);
    // Paired staggered dorsal steps and two inset flank seams, not one flat gold strip.
    const keel=1-Math.max(0,(u-.53)/.47);
    const row=Math.floor(i/2)%3;
    const tx = isCrest ? side*wTail*(.29+.21*(Math.floor(i/6)%2)) : side*wTail*(.80+.10*row);
    const ty = isCrest ? .93-u*.28+(Math.floor(i/6)%2)*.07*keel : .58+Math.sin(u*Math.PI)*.12+(row-1)*.048*keel;
    const tz = -1.20 - u * 2.85;

    // Left-hand heavy spiked tail war-mace
    const mx = -1.32 + Math.cos((i % 8) * 0.785) * (u > 0.65 ? 0.28 : 0.11);
    const my = 2.86 + (u - 0.3) * 1.95;
    const mz = 0.82 + u * 0.72 + Math.sin((i % 8) * 0.785) * (u > 0.65 ? 0.28 : 0.11);
    return {
      name: `CrocRudderTail_${i}`,
      isExteriorArmor: true,
      geoKind: isCrest ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey: isCrest ? 'crocOliveSteel' : row===0 ? 'darkGunmetal' : 'crocSiltEnamel',
      baseScale: isCrest ? [0.36, 0.56, 0.42] : [0.42, 0.44, 0.48],
      truckPos: [tx, ty, tz],
      truckRot: [0.06, 0, side * 0.14],
      mechaPos: [mx, my, mz],
      mechaRot: [0.32, 0, 0.12],
      window: [0.34, 0.94],
      hingeArc: [-0.24, 0.26, -0.20],
      beastAnim: {
        gait: 'feline_prowl',
        role: 'tail',
        side,
        limbIndex: 0,
        segU: u,
        pivot: [0, 0.62, -1.20],
      },
      limbBinding: 'forearm_l',
    };
  });

  // GROUP 5: chassis_legs_wings (580) — Splayed armored crocodile legs -> Heavy fortress mecha legs
  col.padGroupToQuota('chassis_legs_wings', (i, needed) => {
    const legIdx = i % 4;
    const side = (legIdx % 2 === 0 ? -1 : 1) as -1 | 1;
    const isFront = legIdx < 2;
    const localIdx = Math.floor(i / 4);
    const localCount = Math.ceil(needed / 4);
    const u = localIdx / Math.max(1, localCount - 1);
    const ang = (localIdx % 6) * ((Math.PI * 2) / 6);

    // Low splayed crocodilian posture
    const tx = side * (0.64 + u * 0.56) + Math.cos(ang) * 0.08;
    const ty = Math.max(0.14, 0.72 * (1 - u * 0.80));
    const tz = (isFront ? 1.12 : -0.84) + u * 0.24 + Math.sin(ang) * 0.08;

    const isShin = u >= 0.46;
    const mU = isShin ? (u - 0.46) / 0.54 : u / 0.46;
    const mx = side * (0.62 + (isShin ? 0.08 : 0)) + Math.cos(ang) * 0.20;
    const my = isShin ? 1.46 - mU * 1.32 : 2.60 - mU * 1.14;
    const mz = (isFront ? 0.08 : -0.08) + Math.sin(ang) * 0.20 + (isShin && mU > 0.84 ? 0.26 : 0);

    return {
      name: `CrocFortressLeg_${legIdx}_${localIdx}`,
      isExteriorArmor: localIdx % 2 === 0,
      geoKind: u > 0.86 ? 'clawToeSegment' : isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: u > .86 ? (localIdx%6<2?'copperActuator':'silverClearcoat') : localIdx % 4 === 0 ? 'darkGunmetal' : 'crocSiltEnamel',
      baseScale: [0.50, 0.52, 0.52],
      truckPos: [tx, ty, tz],
      truckRot: [0.18, 0, side * -0.45],
      mechaPos: [mx, Math.max(0.14, my), mz],
      mechaRot: [0.06, 0, 0],
      window: [0.14, 0.74],
      hingeArc: [side * 0.22, 0.16, isFront ? 0.12 : -0.12],
      beastAnim: {
        gait: 'feline_prowl',
        role: isFront ? 'foreleg' : 'hindleg',
        side,
        limbIndex: legIdx,
        segU: u,
        pivot: [side * 0.64, 0.72, isFront ? 1.12 : -0.84],
      },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Armored croc brow crest helmet
  col.padGroupToQuota('commander_head_weapons', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const u = i / Math.max(1, needed - 1);
    const headY = 5.36;
    if(i>=2&&i<=5){
      const optic=i<4;
      return {
        name:`CrocDreadHelm_${i}`,isExteriorArmor:!optic,
        geoKind:optic?'opticVisorStrip':'helmetDome',matKey:optic?'energonOrange':'carbonStealth',
        baseScale:optic?[.55,.90,.84]:[.44,.39,.46],
        truckPos:[side*(optic?.399:.339),optic?1.282:1.203,optic?1.894:1.827],
        truckRot:[.04,side*.51,side*.08],
        mechaPos:[side*(optic?.159:.155),headY+(optic?.073:.022),optic?.598:.448],
        mechaRot:[.03,side*.21,side*.05],
        window:[.76,.99],hingeArc:[side*.12,.22,.10],
        limbBinding:'head',
      };
    }
    return {
      name: i === 0 ? 'CrocDreadHelm_0' : `CrocDreadHelm_${i}`,
      isExteriorArmor: true,
      geoKind: i === 0 ? 'helmetDome' : i % 3 === 0 ? 'helmetCrest' : 'battlemaskPlate',
      matKey: i === 0 ? 'crocOliveSteel' : i % 4 === 0 ? 'crocOliveSteel' : i % 3 === 0 ? 'darkGunmetal' : 'crocSiltEnamel',
      baseScale: i === 0 ? [1.08, 1.04, 1.10] : [0.42, 0.42, 0.44],
      truckPos: [side * (0.16 + u * 0.16), 1.06 + (i % 3) * 0.05, 1.72 + (u - 0.5) * 0.38],
      truckRot: [0.05, 0, 0],
      mechaPos:
        i === 0
          ? [0, headY, 0.14]
          : [side * (0.10 + (i % 4) * 0.055), headY - 0.14 + (i % 5) * 0.08, 0.12 + ((i % 3) - 1) * 0.10],
      mechaRot: [0.04, side * -0.14, 0],
      window: [0.76, 0.99],
      hingeArc: [side * 0.12, 0.22, 0.10],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 3. b_stag — 🦌 霜冠神鹿 · Frost-Stag (12-Point Ice Antler Stag <-> Frost Paladin Lancer)
// ============================================================================
function buildStag2480(): FullForgePartBlueprint[] {
  const col = createCollector();

  // GROUP 1: windshield_matrix (360) — Tall noble silver-sapphire neck & stag chest -> Paladin chest
  col.padGroupToQuota('windshield_matrix', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isNeck = i < 160;
    const u = isNeck ? i / 159 : (i - 160) / Math.max(1, needed - 161);
    const phi = ((i % 10) / 9) * Math.PI;
    const tx = isNeck
      ? side * Math.sin(phi) * (0.24 * (1 - u * 0.25))
      : side * Math.sin(phi) * 0.46;
    const ty = isNeck
      ? 1.76 + u * 1.48
      : 1.56 + Math.cos(phi) * 0.34;
    const tz = isNeck
      ? 1.12 + u * 0.62 + Math.cos(phi) * 0.18
      : 0.10 + u * 1.15;
    const [mx, my, mz] = computeHeroicMechaTorsoPoint(i, needed, side, 3.68, 5.02, 1.02, 0.96);
    return {
      name: isNeck ? `StagNeckCrest_${i}` : `StagFrostChest_${i}`,
      isExteriorArmor: true,
      geoKind: i % 4 === 0 ? 'armorPlatePauldron' : 'armorPlateTapered',
      matKey: i % 5 === 0 ? 'royalBlueClearcoat' : i % 4 === 0 ? 'brushedTitanium' : 'silverClearcoat',
      baseScale: [0.46, 0.46, 0.48],
      truckPos: [tx, ty, tz],
      truckRot: [isNeck ? -0.32 : 0.04, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.04, side * -0.10, 0],
      window: [0.16, 0.76],
      hingeArc: [side * 0.18, 0.22, 0.14],
      beastAnim: {
        gait: 'feline_prowl',
        role: isNeck ? 'head' : 'spine_seg',
        side,
        limbIndex: 0,
        segU: u,
        pivot: [0, 1.76, 1.12],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 2: grille_abdomen (420) — Graceful stag barrel torso -> Sealed paladin waist & tassets
  col.padGroupToQuota('grille_abdomen', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const u = i / Math.max(1, needed - 1);
    const phi = ((i % 10) / 9) * Math.PI;
    const r = 0.38 + Math.sin(u * Math.PI) * 0.08;
    const tx = side * Math.sin(phi) * r;
    const ty = 1.54 + Math.cos(phi) * (r * 0.85);
    const tz = -1.24 + u * 1.65;
    const [mx, my, mz] = computeHeroicMechaTorsoPoint(i, needed, side, 2.66, 3.74, 0.86, 0.88);
    return {
      name: `StagWaistTasset_${i}`,
      isExteriorArmor: i % 2 === 0,
      geoKind: i % 4 === 0 ? 'chromeLouverBar' : 'armorPlateTapered',
      matKey: i % 4 === 0 ? 'royalBlueClearcoat' : i % 3 === 0 ? 'darkGunmetal' : 'silverClearcoat',
      baseScale: [0.44, 0.42, 0.46],
      truckPos: [tx, ty, tz],
      truckRot: [0, 0, side * 0.08],
      mechaPos: [mx, my, mz],
      mechaRot: [0, 0, 0],
      window: [0.18, 0.78],
      hingeArc: [side * 0.16, 0.20, -0.10],
      beastAnim: {
        gait: 'feline_prowl',
        role: 'spine_seg',
        side,
        limbIndex: 1,
        segU: u,
        pivot: [0, 1.54, -0.40],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 3: smokestack_shoulders (480) — Monumental 12-point branching ice-crystal antlers (2.3m span!) -> Shoulder antler wings & armored arms
  col.padGroupToQuota('smokestack_shoulders', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const half = Math.max(1, Math.floor(needed / 2));
    const isAntler = idx < 160;

    if (isAntler) {
      // 6 distinct branching tines per side (12 points total!) springing from stag skull [0, 3.30, 1.72]
      const tineIdx = idx % 6;
      const tU = Math.floor(idx / 6) / 26;
      const mainSweepX = side * (0.14 + tU * 1.12);
      const mainSweepY = 3.32 + Math.sin(tU * Math.PI * 0.72) * 1.24;
      const mainSweepZ = 1.72 - tU * 0.78;
      // Branch tine projection off main beam
      const branchU = Math.max(0, (tU - tineIdx * 0.12) / 0.55);
      const tineUp = tineIdx === 0 ? 0.0 : branchU * (0.34 + (tineIdx % 3) * 0.18);
      const tineFwd = tineIdx === 0 ? 0.0 : branchU * (tineIdx % 2 === 0 ? 0.36 : -0.18);

      const tx = mainSweepX + (tineIdx % 2 === 0 ? side * branchU * 0.18 : 0);
      const ty = mainSweepY + tineUp;
      const tz = mainSweepZ + tineFwd;

      // Mecha shoulder frost-antler angelic wing crown!
      const mx = side * (0.72 + tU * 1.38);
      const my = 4.62 + Math.sin(tU * Math.PI * 0.78) * 1.16 + tineUp * 0.55;
      const mz = -0.34 - tU * 0.72 + tineFwd * 0.25;

      return {
        name: `StagAntlerBranch_${i}`,
        isExteriorArmor: true,
        geoKind: tU > 0.75 ? 'pointedKneeSpire' : 'cybertronianEarFin',
        matKey: tU > 0.84 && tineIdx % 2 === 0 ? 'opticCyan' : idx % 3 === 0 ? 'hydraulicBrass' : 'silverClearcoat',
        baseScale: [0.36, 0.58, 0.36],
        truckPos: [tx, ty, tz],
        truckRot: [-0.28 + tineIdx * 0.08, side * 0.24, side * -0.44],
        mechaPos: [mx, my, mz],
        mechaRot: [-0.36, side * 0.28, side * -0.48],
        window: [0.34, 0.94],
        hingeArc: [side * 0.30, 0.28, -0.16],
        beastAnim: {
          gait: 'feline_prowl',
          role: 'head',
          side,
          limbIndex: 0,
          segU: tU,
          pivot: [0, 3.22, 1.70],
        },
        limbBinding: 'torso',
      };
    }

    // Paladin arms formed from stag shoulder plates
    const aIdx = idx - 160;
    const aU = aIdx / Math.max(1, half - 161);
    const a = (aIdx % 6) * ((Math.PI * 2) / 6);
    const tx = side * (0.48 + (aIdx % 3) * 0.06);
    const ty = 1.66 - aU * 0.42;
    const tz = 0.86 - aU * 0.64;
    const mx = side * (0.94 + aU * 0.30) + Math.cos(a) * 0.12;
    const my = 4.72 - aU * 1.54;
    const mz = 0.06 + aU * 0.42 + Math.sin(a) * 0.12;
    return {
      name: `StagPaladinArm_${i}`,
      isExteriorArmor: true,
      geoKind: aIdx % 5 === 0 ? 'planetaryGear' : 'armorPlatePauldron',
      matKey: aIdx % 4 === 0 ? 'royalBlueClearcoat' : 'silverClearcoat',
      baseScale: [0.44, 0.46, 0.46],
      truckPos: [tx, ty, tz],
      truckRot: [0, 0, side * -0.10],
      mechaPos: [mx, my, mz],
      mechaRot: [0.08, 0, side * -0.16],
      window: [0.28, 0.88],
      hingeArc: [side * 0.24, 0.20, 0.14],
      limbBinding: aU < 0.5 ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 4: six_wheels (360) — Dorsal crystal rail & short stag tail -> Right-hand Aurora Frost Lance + Left Frost Buckler
  col.padGroupToQuota('six_wheels', (i, needed) => {
    const isLance = i < 240;
    if (isLance) {
      const u = i / 239;
      const rad = u > 0.72 ? 0.18 * (1 - (u - 0.72) / 0.28) : 0.09;
      const ang = (i % 6) * ((Math.PI * 2) / 6);
      const tx = Math.cos(ang) * 0.14;
      const ty = 1.88 + Math.sin(ang) * 0.08;
      const tz = -1.24 + u * 2.25;

      const mx = 1.28 + Math.cos(ang) * rad;
      const my = 3.22 + (u - 0.36) * 2.65;
      const mz = 0.56 + u * 1.48 + Math.sin(ang) * rad;
      return {
        name: `StagAuroraLance_${i}`,
        isExteriorArmor: true,
        geoKind: u > 0.72 ? 'energonBlade' : i % 6 === 0 ? 'ocularIrisRing' : 'hydraulicInnerRod',
        matKey: u > 0.78 && i % 3 === 0 ? 'opticCyan' : i % 3 === 0 ? 'hydraulicBrass' : 'silverClearcoat',
        baseScale: u > 0.72 ? [0.44, 0.68, 0.44] : [0.34, 0.52, 0.34],
        truckPos: [tx, ty, tz],
        truckRot: [Math.PI * 0.5, 0, 0],
        mechaPos: [mx, my, mz],
        mechaRot: [0.56, 0, -0.06],
        window: [0.38, 0.96],
        hingeArc: [0.28, 0.24, 0.22],
        spinRole: i === 200 ? 'sword_blade' : undefined,
        limbBinding: 'forearm_r',
      };
    }

    // Left-arm frost crest buckler + stag tail
    const sIdx = i - 240;
    const sU = sIdx / Math.max(1, needed - 241);
    const phi = sU * Math.PI * 2;
    const rShield = 0.22 + (sIdx % 5) * 0.11;
    return {
      name: `StagFrostShield_${i}`,
      isExteriorArmor: true,
      geoKind: 'armorWingFin',
      matKey: sIdx % 4 === 0 ? 'royalBlueClearcoat' : 'silverClearcoat',
      baseScale: [0.42, 0.48, 0.40],
      truckPos: [Math.cos(phi) * 0.16, 1.62 + Math.sin(phi) * 0.12, -1.32 - sU * 0.32],
      truckRot: [0.42, 0, 0],
      mechaPos: [-1.32, 3.34 + Math.sin(phi) * rShield, 0.64 + Math.cos(phi) * rShield * 0.72],
      mechaRot: [0, -0.45, phi * 0.25],
      window: [0.36, 0.94],
      hingeArc: [-0.26, 0.22, 0.14],
      spinRole: sIdx === 0 ? 'cannon_barrel' : undefined,
      limbBinding: 'forearm_l',
    };
  });

  // GROUP 5: chassis_legs_wings (580) — Tall slender bounding hoofed stag legs -> Regal paladin greaves
  col.padGroupToQuota('chassis_legs_wings', (i, needed) => {
    const legIdx = i % 4;
    const side = (legIdx % 2 === 0 ? -1 : 1) as -1 | 1;
    const isFront = legIdx < 2;
    const localIdx = Math.floor(i / 4);
    const localCount = Math.ceil(needed / 4);
    const u = localIdx / Math.max(1, localCount - 1);
    const ang = (localIdx % 6) * ((Math.PI * 2) / 6);

    const altLeg = evalQuadrupedLegPoint(side, isFront, u, {
      hipX: 0.42,
      hipY: 1.62,
      frontZ: 0.96,
      rearZ: -1.04,
      kneeBiasZ: 0.36,
      footSpreadX: 0.08,
    });
    const isShin = u >= 0.46;
    const mU = isShin ? (u - 0.46) / 0.54 : u / 0.46;
    const mx = side * (0.48 + (isShin ? 0.06 : 0)) + Math.cos(ang) * 0.14;
    const my = isShin ? 1.56 - mU * 1.42 : 2.74 - mU * 1.18;
    const mz = (isFront ? 0.06 : -0.06) + Math.sin(ang) * 0.14 + (isShin && mU > 0.86 ? 0.20 : 0);

    return {
      name: `StagHoofLeg_${legIdx}_${localIdx}`,
      isExteriorArmor: localIdx % 2 === 0,
      geoKind: u > 0.88 ? 'clawToeSegment' : isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: u > 0.88 ? 'darkGunmetal' : localIdx % 5 === 0 ? 'royalBlueClearcoat' : 'silverClearcoat',
      baseScale: [0.42, 0.50, 0.42],
      truckPos: [altLeg.pos[0] + Math.cos(ang) * 0.06, altLeg.pos[1], altLeg.pos[2] + Math.sin(ang) * 0.06],
      truckRot: altLeg.rot,
      mechaPos: [mx, Math.max(0.14, my), mz],
      mechaRot: [0.04, 0, 0],
      window: [0.12, 0.72],
      hingeArc: [side * 0.18, 0.16, isFront ? 0.12 : -0.12],
      beastAnim: {
        gait: 'feline_prowl',
        role: isFront ? 'foreleg' : 'hindleg',
        side,
        limbIndex: legIdx,
        segU: u,
        pivot: [side * 0.42, 1.62, isFront ? 0.96 : -1.04],
      },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Noble stag snout & crowned paladin helmet
  col.padGroupToQuota('commander_head_weapons', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const u = i / Math.max(1, needed - 1);
    const headY = 5.44;
    return {
      name: i === 0 ? 'StagAntlerCrownHelm_0' : `StagAntlerCrownHelm_${i}`,
      isExteriorArmor: true,
      geoKind: i === 0 ? 'helmetDome' : i === 2 ? 'opticVisorStrip' : i % 3 === 0 ? 'helmetCrest' : 'battlemaskPlate',
      matKey: i === 2 ? 'opticCyan' : i % 4 === 0 ? 'hydraulicBrass' : i % 3 === 0 ? 'royalBlueClearcoat' : 'silverClearcoat',
      baseScale: i === 0 ? [1.04, 1.04, 1.06] : [0.40, 0.42, 0.42],
      truckPos: [side * (0.12 + (i % 3) * 0.04), 3.16 - u * 0.18 + (i % 3) * 0.05, 1.72 + u * 0.68],
      truckRot: [0.18, side * 0.08, 0],
      mechaPos:
        i === 0
          ? [0, headY, 0.12]
          : i === 2
            ? [0, headY + 0.02, 0.36]
            : [side * (0.08 + (i % 4) * 0.055), headY - 0.14 + (i % 5) * 0.08, 0.10 + ((i % 3) - 1) * 0.10],
      mechaRot: [0.04, side * -0.12, 0],
      window: [0.76, 0.99],
      hingeArc: [side * 0.10, 0.22, 0.10],
      beastAnim: {
        gait: 'feline_prowl',
        role: 'head',
        side,
        limbIndex: 0,
        segU: u,
        pivot: [0, 3.12, 1.66],
      },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 4. b_kangaroo — 🦘 疾拳袋鼠 · Striker-Roo (Spring-Bound Marsupial <-> Kickboxing Mecha)
// ============================================================================
function buildKangaroo2480(): FullForgePartBlueprint[] {
  const col = createCollector();

  // GROUP 1: windshield_matrix (360) — Forward-leaning marsupial chest & kinetic pouch -> Boxer chest
  col.padGroupToQuota('windshield_matrix', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const u = i / Math.max(1, needed - 1);
    const phi = ((i % 10) / 9) * Math.PI;
    const r = 0.44 - u * 0.12;
    const tx = side * Math.sin(phi) * r;
    const ty = 1.68 + u * 1.44;
    const tz = 0.12 + u * 0.72 + Math.cos(phi) * (r * 0.76);
    const [mx, my, mz] = computeHeroicMechaTorsoPoint(i, needed, side, 3.66, 4.98, 1.06, 0.98);
    return {
      name: `RooKineticChest_${i}`,
      isExteriorArmor: true,
      geoKind: i % 4 === 0 ? 'armorPlatePauldron' : 'armorPlateTapered',
      matKey: i % 5 === 0 ? 'silverClearcoat' : i % 4 === 0 ? 'hydraulicBrass' : 'crimsonClearcoat',
      baseScale: [0.46, 0.46, 0.48],
      truckPos: [tx, ty, tz],
      truckRot: [0.34, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.06, side * -0.10, 0],
      window: [0.16, 0.76],
      hingeArc: [side * 0.18, 0.22, 0.14],
      beastAnim: {
        gait: 'lagomorph_bound',
        role: 'spine_seg',
        side,
        limbIndex: 0,
        segU: u,
        pivot: [0, 1.70, 0.10],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 2: grille_abdomen (420) — Kinetic pouch & lower abdominal shock pistons -> Sealed boxer waist
  col.padGroupToQuota('grille_abdomen', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const u = i / Math.max(1, needed - 1);
    const phi = ((i % 10) / 9) * Math.PI;
    const r = 0.48 - u * 0.08;
    const tx = side * Math.sin(phi) * r;
    const ty = 1.18 + u * 0.68;
    const tz = -0.12 + u * 0.34 + Math.cos(phi) * (r * 0.88);
    const [mx, my, mz] = computeHeroicMechaTorsoPoint(i, needed, side, 2.62, 3.72, 0.88, 0.92);
    return {
      name: `RooPouchAbdomen_${i}`,
      isExteriorArmor: i % 2 === 0,
      geoKind: i % 4 === 0 ? 'hydraulicOuterBarrel' : 'chromeLouverBar',
      matKey: i % 4 === 0 ? 'darkGunmetal' : i % 3 === 0 ? 'hydraulicBrass' : 'silverClearcoat',
      baseScale: [0.44, 0.42, 0.46],
      truckPos: [tx, ty, tz],
      truckRot: [0.22, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0, 0, 0],
      window: [0.18, 0.78],
      hingeArc: [side * 0.16, 0.20, -0.08],
      beastAnim: {
        gait: 'lagomorph_bound',
        role: 'spine_seg',
        side,
        limbIndex: 1,
        segU: u,
        pivot: [0, 1.38, 0.0],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 3: smokestack_shoulders (480) — Agile boxing marsupial forelimbs -> Oversized hydraulic kinetic boxing gauntlets!
  col.padGroupToQuota('smokestack_shoulders', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const half = Math.max(1, Math.floor(needed / 2));
    const u = idx / Math.max(1, half - 1);
    const isGlove = u >= 0.48;
    const gU = isGlove ? (u - 0.48) / 0.52 : u / 0.48;
    const a = (idx % 8) * ((Math.PI * 2) / 8);

    // Form 1: Raised boxing-guard paws in front of kangaroo chest
    const tx = side * (0.42 + u * 0.14) + Math.cos(a) * (isGlove ? 0.14 : 0.09);
    const ty = 2.58 - u * 0.48 + Math.sin(a) * (isGlove ? 0.14 : 0.09);
    const tz = 0.62 + u * 0.76;

    // Form 2: Massive crimson-gold boxing gauntlets held in high guard!
    const gloveR = isGlove ? 0.30 * Math.sin(Math.min(1, gU * 0.85 + 0.15) * Math.PI) + 0.14 : 0.13;
    const mx = side * (0.96 + (isGlove ? 0.18 : gU * 0.24)) + Math.cos(a) * gloveR;
    const my = isGlove ? 3.48 + Math.sin(a) * gloveR : 4.74 - gU * 1.18;
    const mz = isGlove ? 0.76 + gU * 0.68 : 0.08 + gU * 0.62 + Math.sin(a) * 0.12;

    return {
      name: isGlove ? `RooBoxerGlove_${i}` : `RooBoxerArm_${i}`,
      isExteriorArmor: true,
      geoKind: isGlove ? 'armorPlatePauldron' : idx % 4 === 0 ? 'hydraulicOuterBarrel' : 'armorPlateTapered',
      matKey: isGlove
        ? idx % 5 === 0
          ? 'energonOrange'
          : idx % 3 === 0
            ? 'hydraulicBrass'
            : 'crimsonClearcoat'
        : 'silverClearcoat',
      baseScale: isGlove ? [0.54, 0.52, 0.54] : [0.44, 0.46, 0.46],
      truckPos: [tx, ty, tz],
      truckRot: [0.35, side * -0.18, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.22, side * -0.16, 0],
      window: [0.28, 0.88],
      hingeArc: [side * 0.26, 0.22, 0.24],
      spinRole: isGlove && idx === 140 ? (side > 0 ? 'sword_blade' : 'cannon_barrel') : undefined,
      limbBinding: isGlove ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4: six_wheels (360) — Heavy 2.2m muscular counterbalance tripod tail -> Back stabilizer thruster tail
  col.padGroupToQuota('six_wheels', (i, needed) => {
    const u = i / Math.max(1, needed - 1);
    const rad = 0.28 * (1 - u * 0.62);
    const ang = (i % 8) * ((Math.PI * 2) / 8);
    const tx = Math.cos(ang) * rad;
    const ty = Math.max(0.20, 1.24 - Math.sin(u * Math.PI * 0.58) * 0.96 + Math.sin(ang) * rad);
    const tz = -0.36 - u * 2.24;

    // Form 2: Angled back counterweight thruster pillar
    const mx = Math.cos(ang) * (rad * 0.88);
    const my = 2.74 - u * 1.48 + Math.sin(ang) * (rad * 0.72);
    const mz = -0.44 - u * 1.62;
    return {
      name: `RooTripodTail_${i}`,
      isExteriorArmor: true,
      geoKind: i % 5 === 0 ? 'hydraulicOuterBarrel' : 'armorPlateTapered',
      matKey: i % 4 === 0 ? 'hydraulicBrass' : i % 3 === 0 ? 'darkGunmetal' : 'crimsonClearcoat',
      baseScale: [0.46, 0.44, 0.50],
      truckPos: [tx, ty, tz],
      truckRot: [0.42, 0, ang],
      mechaPos: [mx, my, mz],
      mechaRot: [0.56, 0, ang],
      window: [0.32, 0.90],
      hingeArc: [0, 0.20, -0.26],
      beastAnim: {
        gait: 'lagomorph_bound',
        role: 'tail',
        side: 0,
        limbIndex: 0,
        segU: u,
        pivot: [0, 1.24, -0.36],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 5: chassis_legs_wings (580) — Massive Z-jointed twin spring-bounding kangaroo hind legs -> Piston kickboxer legs
  col.padGroupToQuota('chassis_legs_wings', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const localIdx = Math.floor(i / 2);
    const half = Math.max(1, Math.floor(needed / 2));
    const u = localIdx / Math.max(1, half - 1);
    const ang = (localIdx % 8) * ((Math.PI * 2) / 8);

    // Classic Z-shaped powerful kangaroo leg + elongated spring foot
    let ty = 1.48;
    let tz = 0.0;
    let r = 0.22;
    if (u < 0.34) {
      const t = u / 0.34;
      ty = 1.48 - t * 0.56;
      tz = -0.08 + t * 0.58;
      r = 0.24;
    } else if (u < 0.72) {
      const t = (u - 0.34) / 0.38;
      ty = 0.92 - t * 0.72;
      tz = 0.50 - t * 0.86;
      r = 0.16;
    } else {
      const t = (u - 0.72) / 0.28;
      ty = 0.20;
      tz = -0.36 + t * 1.18;
      r = 0.14;
    }
    const tx = side * 0.54 + Math.cos(ang) * r;

    const isShin = u >= 0.44;
    const mU = isShin ? (u - 0.44) / 0.56 : u / 0.44;
    const mx = side * (0.52 + (isShin ? 0.08 : 0)) + Math.cos(ang) * 0.17;
    const my = isShin ? 1.54 - mU * 1.40 : 2.70 - mU * 1.16;
    const mz = Math.sin(ang) * 0.17 + (isShin && mU > 0.84 ? 0.26 : 0);

    return {
      name: `RooSpringLeg_${side < 0 ? 'L' : 'R'}_${localIdx}`,
      isExteriorArmor: localIdx % 2 === 0,
      geoKind:
        u > 0.82
          ? 'clawToeSegment'
          : localIdx % 6 === 0
            ? 'hydraulicInnerRod'
            : isShin
              ? 'armorPlateShin'
              : 'armorPlatePauldron',
      matKey:
        localIdx % 6 === 0
          ? 'hydraulicBrass'
          : localIdx % 4 === 0
            ? 'darkGunmetal'
            : localIdx % 3 === 0
              ? 'silverClearcoat'
              : 'crimsonClearcoat',
      baseScale: [0.46, 0.52, 0.48],
      truckPos: [tx, Math.max(0.14, ty + Math.sin(ang) * 0.08), tz],
      truckRot: [u < 0.34 ? -0.45 : u < 0.72 ? 0.65 : 0.05, 0, 0],
      mechaPos: [mx, Math.max(0.14, my), mz],
      mechaRot: [isShin ? 0.08 : -0.10, 0, 0],
      window: [0.12, 0.74],
      hingeArc: [side * 0.18, 0.20, 0.12],
      beastAnim: {
        gait: 'lagomorph_bound',
        role: 'hindleg',
        side,
        limbIndex: side < 0 ? 0 : 1,
        segU: u,
        pivot: [side * 0.54, 1.48, -0.08],
      },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6: commander_head_weapons (280) — Tall alert kangaroo ears & fighter helmet
  col.padGroupToQuota('commander_head_weapons', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isEar = i >= 160;
    const eU = isEar ? (i - 160) / Math.max(1, needed - 161) : i / 159;
    const headY = 5.40;
    return {
      name: i === 0 ? 'RooStrikerHelm_0' : isEar ? `RooEarFin_${i}` : `RooStrikerHelm_${i}`,
      isExteriorArmor: true,
      geoKind: i === 0 ? 'helmetDome' : i === 2 ? 'opticVisorStrip' : isEar ? 'cybertronianEarFin' : 'battlemaskPlate',
      matKey: i === 2 ? 'opticCyan' : isEar && eU > 0.6 ? 'hydraulicBrass' : i % 3 === 0 ? 'silverClearcoat' : 'crimsonClearcoat',
      baseScale: i === 0 ? [1.04, 1.04, 1.06] : isEar ? [0.34, 0.72, 0.38] : [0.40, 0.40, 0.42],
      truckPos: isEar
        ? [side * (0.16 + eU * 0.22), 3.42 + eU * 0.78, 0.88 - eU * 0.22]
        : [side * (0.10 + (i % 3) * 0.04), 3.16 + (i % 4) * 0.05, 0.86 + eU * 0.54],
      truckRot: isEar ? [-0.24, side * 0.16, side * -0.18] : [0.14, 0, 0],
      mechaPos:
        i === 0
          ? [0, headY, 0.12]
          : i === 2
            ? [0, headY + 0.02, 0.36]
            : isEar
              ? [side * (0.18 + eU * 0.36), headY + 0.20 + eU * 0.74, 0.06 - eU * 0.24]
              : [side * (0.08 + (i % 4) * 0.055), headY - 0.14 + (i % 5) * 0.08, 0.10 + ((i % 3) - 1) * 0.10],
      mechaRot: isEar ? [-0.30, side * 0.20, side * -0.24] : [0.04, side * -0.12, 0],
      window: [0.76, 0.99],
      hingeArc: [side * 0.12, 0.22, 0.10],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 5. b_chameleon — 🦎 幻影变色龙 · Mirage-Chameleon (Spiral Tail & Turret Eyes <-> Stealth Sniper)
// ============================================================================
function buildChameleon2480(): FullForgePartBlueprint[] {
  const col = createCollector();

  // GROUP 1: windshield_matrix (360) — High-arched laterally compressed chameleon ridge & casque -> Prism stealth chest
  col.padGroupToQuota('windshield_matrix', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const u = i / Math.max(1, needed - 1);
    const phi = ((i % 10) / 9) * Math.PI;
    const archY = 1.24 + Math.sin(u * Math.PI) * 0.76;
    const isRidge = i % 6 === 0;
    const tx = isRidge ? 0 : side * Math.sin(phi) * (0.28 + Math.sin(u * Math.PI) * 0.10);
    const ty = isRidge ? archY + 0.44 : archY + Math.cos(phi) * 0.34;
    const tz = -0.82 + u * 2.24;
    const [mx, my, mz] = computeHeroicMechaTorsoPoint(i, needed, side, 3.66, 4.98, 0.98, 0.92);
    return {
      name: `ChameleonArchTorso_${i}`,
      isExteriorArmor: true,
      geoKind: isRidge ? 'pointedKneeSpire' : 'armorPlateTapered',
      matKey: isRidge ? 'opticCyan' : i % 4 === 0 ? 'royalBlueClearcoat' : 'dragonEmerald',
      baseScale: isRidge ? [0.32, 0.48, 0.36] : [0.44, 0.46, 0.48],
      truckPos: [tx, ty, tz],
      truckRot: [isRidge ? -0.18 : 0, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.04, side * -0.10, 0],
      window: [0.16, 0.76],
      hingeArc: [side * 0.18, 0.22, 0.12],
      beastAnim: {
        gait: 'feline_prowl',
        role: 'spine_seg',
        side,
        limbIndex: 0,
        segU: u,
        pivot: [0, 1.38, 0.25],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 2: grille_abdomen (420) — Iridescent camo belly scales -> Compact stealth sniper waist
  col.padGroupToQuota('grille_abdomen', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const u = i / Math.max(1, needed - 1);
    const phi = ((i % 10) / 9) * Math.PI;
    const tx = side * Math.sin(phi) * 0.32;
    const ty = 1.02 + Math.sin(u * Math.PI) * 0.28 + Math.cos(phi) * 0.20;
    const tz = -0.96 + u * 2.08;
    const [mx, my, mz] = computeHeroicMechaTorsoPoint(i, needed, side, 2.64, 3.72, 0.82, 0.86);
    return {
      name: `ChameleonCamoWaist_${i}`,
      isExteriorArmor: i % 2 === 0,
      geoKind: i % 4 === 0 ? 'chromeLouverBar' : 'armorPlateTapered',
      matKey: i % 5 === 0 ? 'bumblebeeYellow' : i % 3 === 0 ? 'darkGunmetal' : 'dragonEmerald',
      baseScale: [0.42, 0.40, 0.44],
      truckPos: [tx, ty, tz],
      truckRot: [0, 0, side * 0.08],
      mechaPos: [mx, my, mz],
      mechaRot: [0, 0, 0],
      window: [0.18, 0.78],
      hingeArc: [side * 0.16, 0.20, -0.08],
      beastAnim: {
        gait: 'feline_prowl',
        role: 'spine_seg',
        side,
        limbIndex: 1,
        segU: u,
        pivot: [0, 1.18, 0.0],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 3: smokestack_shoulders (480) — 2.5m ballistic energy tongue whip + shoulder stealth optics -> Right tongue-whip sniper rifle + arms
  col.padGroupToQuota('smokestack_shoulders', (i, needed) => {
    const isTongue = i < 200;
    if (isTongue) {
      const u = i / 199;
      const rad = u > 0.86 ? 0.14 : 0.07;
      const ang = (i % 6) * ((Math.PI * 2) / 6);
      // Form 1: Elastic energy tongue extending forward from chameleon mouth [0, 1.54, 1.92]
      const tx = Math.cos(ang) * rad;
      const ty = 1.54 + Math.sin(u * Math.PI * 2) * 0.06 + Math.sin(ang) * rad;
      const tz = 1.88 + u * 1.92;

      // Form 2: Right-arm ballistic laser tongue-whip & sniper barrel
      const mx = 1.24 + Math.cos(ang) * rad;
      const my = 3.42 + Math.sin(ang) * rad;
      const mz = 0.46 + u * 2.15;
      return {
        name: `ChameleonTongueWhip_${i}`,
        isExteriorArmor: false,
        geoKind: u > 0.86 ? 'matrixCoreCrystal' : i % 4 === 0 ? 'ocularIrisRing' : 'hydraulicInnerRod',
        matKey: u > 0.82 ? 'crimsonOptic' : i % 3 === 0 ? 'energonOrange' : 'silverClearcoat',
        baseScale: u > 0.86 ? [0.46, 0.46, 0.56] : [0.32, 0.32, 0.48],
        truckPos: [tx, ty, tz],
        truckRot: [Math.PI * 0.5, 0, ang],
        mechaPos: [mx, my, mz],
        mechaRot: [Math.PI * 0.5, 0, ang],
        window: [0.34, 0.94],
        hingeArc: [0.24, 0.18, 0.24],
        spinRole: i === 180 ? 'sword_blade' : i === 20 ? 'cannon_barrel' : undefined,
        limbBinding: 'forearm_r',
      };
    }

    const aIdx = i - 200;
    const side = (aIdx % 2 === 0 ? -1 : 1) as -1 | 1;
    const u = Math.floor(aIdx / 2) / Math.max(1, Math.floor((needed - 200) / 2) - 1);
    const a = (aIdx % 6) * ((Math.PI * 2) / 6);
    const tx = side * (0.38 + u * 0.16);
    const ty = 1.48 - u * 0.36;
    const tz = 1.08 - u * 0.72;
    const mx = side * (0.90 + u * 0.30) + Math.cos(a) * 0.11;
    const my = 4.68 - u * 1.42;
    const mz = 0.06 + u * 0.44 + Math.sin(a) * 0.11;
    return {
      name: `ChameleonStealthArm_${i}`,
      isExteriorArmor: true,
      geoKind: aIdx % 5 === 0 ? 'planetaryGear' : 'armorPlatePauldron',
      matKey: aIdx % 4 === 0 ? 'royalBlueClearcoat' : 'dragonEmerald',
      baseScale: [0.44, 0.46, 0.46],
      truckPos: [tx, ty, tz],
      truckRot: [0, 0, side * -0.10],
      mechaPos: [mx, my, mz],
      mechaRot: [0.08, 0, side * -0.14],
      window: [0.28, 0.88],
      hingeArc: [side * 0.22, 0.20, 0.14],
      limbBinding: u < 0.5 ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 4: six_wheels (360) — Iconic tightly coiled logarithmic spiral prehensile tail! -> Left-arm spiral optic buckler
  col.padGroupToQuota('six_wheels', (i, needed) => {
    const u = i / Math.max(1, needed - 1);
    const theta = u * Math.PI * 4.4; // Over 2.2 full coiled turns!
    const spiralR = 0.72 * (1 - u * 0.74);
    const tubeR = 0.16 * (1 - u * 0.56);
    const ang = (i % 6) * ((Math.PI * 2) / 6);

    const tx = Math.cos(ang) * tubeR;
    const ty = 1.16 - Math.cos(theta) * spiralR + Math.sin(ang) * tubeR;
    const tz = -1.68 - Math.sin(theta) * spiralR;

    // Form 2: Left-arm luminous spiral energy buckler shield!
    const mx = -1.28 + Math.cos(ang) * 0.08;
    const my = 3.36 + Math.cos(theta) * (spiralR * 0.92);
    const mz = 0.58 + Math.sin(theta) * (spiralR * 0.92);
    return {
      name: `ChameleonSpiralTail_${i}`,
      isExteriorArmor: true,
      geoKind: i % 5 === 0 ? 'ocularIrisRing' : 'armorPlateTapered',
      matKey: u > 0.76 && i % 3 === 0 ? 'bumblebeeYellow' : i % 4 === 0 ? 'royalBlueClearcoat' : 'dragonEmerald',
      baseScale: [0.38, 0.38, 0.42],
      truckPos: [tx, Math.max(0.24, ty), tz],
      truckRot: [theta, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [theta, -0.32, 0],
      window: [0.36, 0.94],
      hingeArc: [-0.26, 0.24, -0.22],
      beastAnim: {
        gait: 'feline_prowl',
        role: 'tail',
        side: 0,
        limbIndex: 0,
        segU: u,
        pivot: [0, 1.16, -0.96],
      },
      limbBinding: 'forearm_l',
    };
  });

  // GROUP 5: chassis_legs_wings (580) — Zygodactyl clamping chameleon feet -> Silent stealth sniper legs
  col.padGroupToQuota('chassis_legs_wings', (i, needed) => {
    const legIdx = i % 4;
    const side = (legIdx % 2 === 0 ? -1 : 1) as -1 | 1;
    const isFront = legIdx < 2;
    const localIdx = Math.floor(i / 4);
    const localCount = Math.ceil(needed / 4);
    const u = localIdx / Math.max(1, localCount - 1);
    const ang = (localIdx % 6) * ((Math.PI * 2) / 6);

    const altLeg = evalQuadrupedLegPoint(side, isFront, u, {
      hipX: 0.44,
      hipY: 1.14,
      frontZ: 0.88,
      rearZ: -0.76,
      kneeBiasZ: 0.30,
      footSpreadX: 0.18,
    });
    const isShin = u >= 0.46;
    const mU = isShin ? (u - 0.46) / 0.54 : u / 0.46;
    const mx = side * (0.48 + (isShin ? 0.06 : 0)) + Math.cos(ang) * 0.14;
    const my = isShin ? 1.54 - mU * 1.40 : 2.72 - mU * 1.18;
    const mz = (isFront ? 0.06 : -0.06) + Math.sin(ang) * 0.14 + (isShin && mU > 0.85 ? 0.22 : 0);

    return {
      name: `ChameleonClampLeg_${legIdx}_${localIdx}`,
      isExteriorArmor: localIdx % 2 === 0,
      geoKind: u > 0.84 ? 'clawToeSegment' : isShin ? 'armorPlateShin' : 'armorPlatePauldron',
      matKey: u > 0.84 ? 'bumblebeeYellow' : localIdx % 4 === 0 ? 'darkGunmetal' : 'dragonEmerald',
      baseScale: [0.44, 0.48, 0.44],
      truckPos: [altLeg.pos[0] + Math.cos(ang) * 0.07, altLeg.pos[1], altLeg.pos[2] + Math.sin(ang) * 0.07],
      truckRot: altLeg.rot,
      mechaPos: [mx, Math.max(0.14, my), mz],
      mechaRot: [0.06, 0, 0],
      window: [0.12, 0.72],
      hingeArc: [side * 0.18, 0.16, isFront ? 0.12 : -0.12],
      beastAnim: {
        gait: 'feline_prowl',
        role: isFront ? 'foreleg' : 'hindleg',
        side,
        limbIndex: legIdx,
        segU: u,
        pivot: [side * 0.44, 1.14, isFront ? 0.88 : -0.76],
      },
      limbBinding: isShin ? (side < 0 ? 'shin_l' : 'shin_r') : side < 0 ? 'leg_l' : 'leg_r',
    };
  });

  // GROUP 6: commander_head_weapons (280) — High triangular casque crown + 360° dual turret eyes!
  col.padGroupToQuota('commander_head_weapons', (i, needed) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const isTurretEye = i >= 140 && i < 220;
    const isCasque = i >= 220;
    const cU = isCasque ? (i - 220) / Math.max(1, needed - 221) : 0;
    const eAng = ((i - 140) / 80) * Math.PI * 6;
    const headY = 5.40;
    return {
      name:
        i === 0
          ? 'ChameleonTurretHelm_0'
          : isTurretEye
            ? `ChameleonTurretEye_${i}`
            : `ChameleonCasqueCrown_${i}`,
      isExteriorArmor: true,
      geoKind:
        i === 0
          ? 'helmetDome'
          : isTurretEye
            ? i % 4 === 0
              ? 'ocularIrisRing'
              : 'matrixTurbineRing'
            : isCasque
              ? 'helmetCrest'
              : 'battlemaskPlate',
      matKey:
        isTurretEye && i % 5 === 0
          ? 'opticCyan'
          : isCasque
            ? 'bumblebeeYellow'
            : i % 3 === 0
              ? 'royalBlueClearcoat'
              : 'dragonEmerald',
      baseScale: i === 0 ? [1.04, 1.04, 1.06] : isTurretEye ? [0.46, 0.46, 0.46] : [0.42, 0.50, 0.44],
      truckPos: isTurretEye
        ? [side * 0.34, 1.66 + Math.sin(eAng) * 0.08, 1.56 + Math.cos(eAng) * 0.08]
        : isCasque
          ? [0, 1.82 + cU * 0.68, 1.24 - cU * 0.36]
          : [side * (0.12 + (i % 3) * 0.05), 1.58 + (i % 4) * 0.05, 1.48 + ((i % 5) - 2) * 0.12],
      truckRot: isCasque ? [-0.46, 0, 0] : [0, side * 0.35, 0],
      mechaPos:
        i === 0
          ? [0, headY, 0.12]
          : isTurretEye
            ? [side * 0.24, headY + 0.04 + Math.sin(eAng) * 0.05, 0.30 + Math.cos(eAng) * 0.05]
            : isCasque
              ? [0, headY + 0.24 + cU * 0.56, 0.04 - cU * 0.38]
              : [side * (0.08 + (i % 4) * 0.055), headY - 0.14 + (i % 5) * 0.08, 0.10 + ((i % 3) - 1) * 0.10],
      mechaRot: isCasque ? [-0.48, 0, 0] : [0.04, side * -0.14, 0],
      window: [0.76, 0.99],
      hingeArc: [side * 0.12, 0.22, 0.10],
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

export function buildWildFiveAnimal2480Blueprints(
  id: WildFiveAnimalId
): FullForgePartBlueprint[] {
  switch (id) {
    case 'b_cheetah':
      return buildFuturistCheetahBlueprints();
    case 'b_crocodile':
      return buildCrocodile2480();
    case 'b_stag':
      return buildStag2480();
    case 'b_kangaroo':
      return buildKangaroo2480().map(mountRoo);
    case 'b_chameleon':
      return buildChameleon2480();
  }
}
