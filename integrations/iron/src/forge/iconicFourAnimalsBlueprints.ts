/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { ForgeMaterialKey } from './forgeGeometriesAndMaterials';
import type { ForgeGeoKind, FullForgePartBlueprint } from './forgeAssembly514';
import type { BeastGaitFamily } from './beastLocomotion';
import { createCollector, type CybertronCharacterId } from './forgeCharacters';
import { clamp01, type PartKinematicsSpec, type SignatureGroupMeta } from './forgeKinematics';
import type { ClassicWholeRigTrajectoryState } from './classicSevenProfiles';

export type IconicFourAnimalId = 'b_lion' | 'b_elephant' | 'b_shark' | 'b_peacock';

export const ICONIC_FOUR_ANIMAL_IDS: readonly IconicFourAnimalId[] = [
  'b_lion',
  'b_elephant',
  'b_shark',
  'b_peacock',
] as const;

export function isIconicFourAnimalCharacter(
  id: CybertronCharacterId
): id is IconicFourAnimalId {
  return (
    id === 'b_lion' ||
    id === 'b_elephant' ||
    id === 'b_shark' ||
    id === 'b_peacock'
  );
}

export const ICONIC_FOUR_SIGNATURE_GROUPS: Record<IconicFourAnimalId, SignatureGroupMeta[]> = {
  b_lion: [
    {
      id: 'windshield_matrix',
      shortLabel: '狮心咆哮·胸首',
      mappingTitle: '雄狮深阔胸腔与整颗咆哮狮首居中锁扣 → 狮王圣骑胸口立体咆哮狮首核心 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '烈日金鬃·肩披',
      mappingTitle: '360°赤金烈焰鬃毛与狮尾流苏展开 → 圣骑双肩烈阳皇冠披风与束腰甲 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '狮王重拳·肩铠',
      mappingTitle: '雄狮前肩胛肌群翻转扣合 → 圣骑狮爪护手与重装肩铠摆臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '烈阳誓约·圣剑',
      mappingTitle: '背脊金甲抽离延展 → 双手握持烈阳王者圣剑 Excalibur 宽刃 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '趾行狮爪·王胫',
      mappingTitle: '四足三段式趾行扑猎狮腿重组 → 狮面护膝与重装圣骑战靴 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '狮王皇冠·圣盔',
      mappingTitle: '雄狮颈甲升起展开五芒金冠 → 烈焰狮王圣骑士统帅头雕 (280件)',
    },
  ],
  b_elephant: [
    {
      id: 'windshield_matrix',
      shortLabel: '猛犸炉心·穹胸',
      mappingTitle: '重装猛犸高耸肩峰与厚重肋甲 → 堡垒泰坦熔炉穹顶胸甲 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '蒲扇耳翼·塔盾',
      mappingTitle: '两侧宽大六角散热象耳折叠扣合 → 双臂挂载重装攻城巨型塔盾 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '多节长鼻·肩炮',
      mappingTitle: '二十节柔性卷曲机械象鼻移位 → 右肩盘旋超低温冰震重炮与重臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '弯弧象牙·双戟',
      mappingTitle: '一对上扬白瓷合金巨型猛犸象牙 → 双手分持新月象牙破城长戟 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '重装巨柱·堡垒腿',
      mappingTitle: '四根承重百吨柱状象腿锁死 → 超宽液压减震攻城巨柱战腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '重锤颅甲·猛犸盔',
      mappingTitle: '猛犸圆顶额骨装甲翻转 → 重装象牙面罩泰坦战盔 (280件)',
    },
  ],
  b_shark: [
    {
      id: 'windshield_matrix',
      shortLabel: '深渊鲨鳃·流线胸',
      mappingTitle: '巨齿鲨流线鱼雷躯干与五道涡轮鳃裂 → 深渊狂战V字鲨鳃胸甲 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '胸尾潜翼·推进鳍',
      mappingTitle: '宽展胸鳍水翼与新月形垂直尾鳍 → 背部双联深海矢量推进翼 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '噬渊鲨颚·咬合拳',
      mappingTitle: '满布锯齿利牙的巨齿鲨上下巨颚 → 整颗鲨鱼头咬合拳套锁定右前臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '背鳍巨锯·裂海刀',
      mappingTitle: '高耸镰刀状主背鳍拔出展开 → 左手反握深渊背鳍链锯斩舰大刀 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '反曲潜航·涡轮胫',
      mappingTitle: '强健尾柄肌群与腹鳍分叉 → 深海潜航涡轮反曲推进战胫 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '洛伦兹吻·狂鲨盔',
      mappingTitle: '锥形电磁感应鲨吻收拢升起 → 锤冠深渊狂鲨骑士头雕 (280件)',
    },
  ],
  b_peacock: [
    {
      id: 'windshield_matrix',
      shortLabel: '孔雀胆翠·琉璃胸',
      mappingTitle: 'S形修长宝蓝孔雀颈与翠羽胸膛 → 琉璃仙君修身宝蓝翠金胸甲 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '百眼开屏·圣辉轮',
      mappingTitle: '180°壮丽展开的翠金百眼尾屏 → 悬于机甲背后的180°孔雀圣辉光轮 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '翠羽流袖·抚扇臂',
      mappingTitle: '收拢覆羽与初级飞羽舒展 → 垂落飘逸的翠金仙君羽袖双臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '折叠羽扇·孔雀翎',
      mappingTitle: '尾屏主羽轴凝聚成器 → 右掌宽幅折叠激光羽扇与十二枚浮游孔雀翎 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '修长仙胫·鹤步爪',
      mappingTitle: '高挑涉水孔雀跗跖长腿 → 黄金比例修长琉璃仙君长腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '羽冠凤首·仙君盔',
      mappingTitle: '精致扇形金翠羽冠孔雀首 → 凤羽高冠琉璃仙君头雕 (280件)',
    },
  ],
};

export function evaluateIconicAnimalWholeRigTrajectoryInPlace(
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

  if (!isIconicFourAnimalCharacter(charId) || p <= 0.002 || p >= 0.998) {
    return out;
  }

  const s = Math.sin(Math.PI * p);
  const bell = s * s;
  const s2 = Math.sin(Math.PI * 2 * p) * bell;
  out.active = true;

  switch (charId) {
    case 'b_lion':
      out.pivotY = 1.65 + p * 1.15;
      out.liftY = bell * 1.55;
      out.forwardSurgeZ = s2 * 0.42;
      out.pitchRad = -s2 * 0.28;
      out.yawRad = s * bell * 0.22;
      out.slamImpactWindow = p >= 0.86 && p <= 0.94;
      out.vortexIntensity01 = bell * 0.75;
      return out;
    case 'b_elephant':
      out.pivotY = 1.85 + p * 0.95;
      out.liftY = bell * 0.78;
      out.forwardSurgeZ = -s2 * 0.24;
      out.pitchRad = -bell * 0.24;
      out.slamImpactWindow = p >= 0.85 && p <= 0.95;
      out.vortexIntensity01 = bell * 0.6;
      return out;
    case 'b_shark':
      out.pivotY = 1.75 + p * 1.10;
      out.liftY = bell * 1.72;
      out.lateralShiftX = s2 * 0.28;
      out.forwardSurgeZ = s2 * 0.38;
      out.pitchRad = -s2 * 0.32;
      out.rollRad = s2 * 0.44;
      out.vortexIntensity01 = bell * 0.85;
      return out;
    case 'b_peacock':
      out.pivotY = 1.75 + p * 1.25;
      out.liftY = bell * 1.42;
      out.yawRad = s * bell * 0.56;
      out.pitchRad = s2 * 0.14;
      out.vortexIntensity01 = bell * 0.9;
      return out;
  }
}

export interface IconicPartLiveScratch {
  pos: [number, number, number];
  rot: [number, number, number];
}

export function applyIconicAnimalPartLiveDynamicsInPlace(
  charId: CybertronCharacterId,
  spec: PartKinematicsSpec,
  _progress01: number,
  truckBlend: number,
  mechaBlend: number,
  elapsedSec: number,
  io: IconicPartLiveScratch
): void {
  if (!isIconicFourAnimalCharacter(charId)) return;
  const nm = spec.name;

  if (charId === 'b_lion') {
    if (nm.startsWith('LionRoarJaw_')) {
      const roar = Math.max(0, Math.sin(elapsedSec * 2.4)) * 0.10;
      io.pos[1] -= roar * (0.4 * truckBlend + 0.85 * mechaBlend);
      io.rot[0] += roar * 1.5;
    } else if (nm.startsWith('LionSolarMane_')) {
      const shimmer = Math.sin(elapsedSec * 3.6 + spec.id * 0.15) * 0.03;
      io.pos[1] += shimmer;
      io.rot[2] += shimmer * 0.7;
    }
  } else if (charId === 'b_elephant') {
    if (nm.startsWith('ElephantTrunkSeg_')) {
      const segU = (spec.id % 20) / 20;
      const sway = Math.sin(elapsedSec * 2.1 - segU * 2.2) * 0.14 * segU;
      io.pos[0] += sway * truckBlend;
      io.pos[1] += Math.cos(elapsedSec * 2.1 - segU * 1.8) * 0.06 * segU;
      io.rot[1] += sway * 0.8;
    } else if (nm.startsWith('ElephantEarShield_')) {
      const side = io.pos[0] >= 0 ? 1 : -1;
      const flap = Math.max(0, Math.sin(elapsedSec * 1.9)) * 0.16 * truckBlend;
      io.rot[1] -= side * flap;
    }
  } else if (charId === 'b_shark') {
    if (nm.startsWith('SharkBiteJaw_')) {
      const snap = Math.pow(Math.max(0, Math.sin(elapsedSec * 3.1)), 2) * 0.12;
      // Rotate the entire alt jaw arc around its shared horizontal hinge. The two
      // rear tips stay attached, unlike a vertical drop of every tooth and plate.
      if (truckBlend > 0) {
        const pivot = spec.beastAnim?.pivot;
        if (pivot) {
          const hingeY = pivot[1] + truckBlend * (io.pos[1] - spec.truckPos[1]);
          const dy = io.pos[1] - hingeY;
          const dz = io.pos[2] - pivot[2];
          const angle = snap * 2.15 * truckBlend;
          const c = Math.cos(angle);
          const sn = Math.sin(angle);
          io.pos[1] = hingeY + c * dy - sn * dz;
          io.pos[2] = pivot[2] + sn * dy + c * dz;
          io.rot[0] += angle;
        }
      }
      io.pos[1] -= snap * 0.6 * mechaBlend;
      io.rot[0] += snap * 1.4 * mechaBlend;
    } else if (nm.startsWith('SharkCaudalFin_')) {
      const sweep = Math.sin(elapsedSec * 4.2) * 0.22 * truckBlend;
      io.pos[0] += sweep;
      io.rot[1] += sweep * 0.75;
    }
  } else if (charId === 'b_peacock') {
    if (nm.startsWith('PeacockOcellusPlume_')) {
      const rustle = Math.sin(elapsedSec * 4.4 + spec.id * 0.11) * 0.025;
      io.pos[2] += rustle;
      io.rot[0] += rustle * 1.1;
    } else if (nm.startsWith('PeacockOrbitQuill_')) {
      const orbit = elapsedSec * 1.35 + (spec.id % 12) * ((Math.PI * 2) / 12);
      io.pos[0] += Math.cos(orbit) * 0.08 * mechaBlend;
      io.pos[1] += Math.sin(orbit) * 0.08 * mechaBlend;
    }
  }
}

export function formatIconicAnimalTransformPhaseReadout(
  charId: CybertronCharacterId,
  p: number
): string | null {
  if (!isIconicFourAnimalCharacter(charId)) return null;
  if (charId === 'b_lion') {
    if (p <= 0.005) return '烈焰雄狮兽态 · 360° 烈日金鬃与三段趾行扑猎步态待命';
    if (p < 0.50) return '狮王腾跃变形 · 咆哮狮首居中锁扣胸膛 · 金鬃展开化作圣骑肩披';
    if (p < 0.995) return '圣剑合拢咬合 · 双手握持烈阳誓约巨剑 · 狮王皇冠升起锁定';
    return '烈焰狮王圣骑 · 胸口咆哮狮首与双手圣剑 2,480 件实心守恒';
  }
  if (charId === 'b_elephant') {
    if (p <= 0.005) return '重装猛犸兽态 · 多节柔性长鼻、弯弧象牙与四柱重踏步态待命';
    if (p < 0.50) return '堡垒拔起变形 · 蒲扇散热大耳折叠为双臂塔盾 · 长鼻盘旋右肩';
    if (p < 0.995) return '重锤咬合锁定 · 双象牙化作双月长戟 · 冰震肩炮充能就绪';
    return '猛犸重盾泰坦 · 双塔盾、双象牙长戟与长鼻肩炮 2,480 件实心守恒';
  }
  if (charId === 'b_shark') {
    if (p <= 0.005) return '深渊巨齿鲨态 · 流线潜航躯干、高耸背鳍与锯齿巨颚巡航';
    if (p < 0.50) return '破浪跃升变形 · 整颗噬渊鲨颚移位锁定右臂 · 尾鳍分叉化推进翼';
    if (p < 0.995) return '狂鲨装甲扣合 · 背鳍抽离化作左手裂海锯齿大刀 · 涡轮胫甲展开';
    return '深渊狂鲨战神 · 右臂巨型鲨颚咬合拳与背鳍锯刃 2,480 件实心守恒';
  }
  if (p <= 0.005) return '琉璃孔雀仙态 · 180° 百眼翠羽开屏与修长涉水步态待命';
  if (p < 0.50) return '百羽回旋变形 · S形修长鹤颈收拢化琉璃胸甲 · 尾屏升起悬于背后';
  if (p < 0.995) return '仙君羽扇展开 · 十二枚孔雀翎浮游环绕 · 折叠激光羽扇扣入右掌';
  return '琉璃孔雀仙君 · 180° 百眼圣辉光轮与折叠羽扇 2,480 件实心守恒';
}

// ============================================================================
// 1. BLAZING LION (`b_lion` — Solar-Mane Stalking Lion <-> Sovereign Chest-Lion Paladin)
// ============================================================================
function buildLion2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'feline_prowl';

  // GROUP 1 (`windshield_matrix`, 360): Deep Feline Ribcage + Roaring 3D Lion Head LOCKED ON MECHA CHEST!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    if (idx < 110) {
      const u = idx / 109;
      const v = (idx % 10) / 9;
      const profile = u < 0.45 ? 1.08 : 0.72 + (1 - u) * 0.45;
      return {
        name: `LionFelineRibCore_${i}`,
        isExteriorArmor: idx % 2 === 0,
        geoKind: i === 0 ? 'matrixCoreCrystal' : idx % 3 === 0 ? 'armorPlateWide' : 'solidInnerHull',
        matKey: i < 4 ? 'energonOrange' : idx % 3 === 0 ? 'bumblebeeYellow' : idx % 4 === 0 ? 'crimsonClearcoat' : 'darkGunmetal',
        baseScale: [0.40, 0.36, 0.44],
        truckPos: [side * (0.14 + v * 0.58) * profile, 1.24 + (u < 0.45 ? 0.18 : 0.06) + Math.sin(v * Math.PI) * 0.34, 1.48 - u * 3.12],
        truckRot: [0.06, side * 0.12, -side * 0.14],
        mechaPos: [side * (0.16 + v * 0.64) * (u > 0.68 ? 0.65 : 1.0), 4.72 - u * 2.08, (idx % 2 === 0 ? 0.36 : -0.34) * (1 - v * 0.28)],
        mechaRot: [-0.12, side * 0.22, 0],
        window: [0.18, 0.80],
        hingeArc: [side * 0.16, 0.18, 0.14],
        spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
        beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.42, 0.10] },
        limbBinding: 'torso',
      };
    }

    // Roaring 3D Lion Head (140 parts) at front neck in beast mode -> Locked dead-center on Sovereign Mecha Chest `[0, 4.06, 0.68]`!
    const hIdx = idx - 110; // 0..69
    const isJaw = hIdx < 24;
    const isFang = hIdx >= 24 && hIdx < 34;
    const isEye = hIdx >= 34 && hIdx < 38;
    const hu = hIdx / 69;

    const lx = side * (isFang ? 0.14 + (hIdx % 3) * 0.05 : 0.12 + Math.sin(hu * Math.PI) * 0.32);
    const ly = isJaw ? -0.24 - (hIdx / 24) * 0.10 : isFang ? -0.14 : 0.06 + (hu - 0.5) * 0.38;
    const lz = isJaw || isFang ? 0.36 + (1 - hu) * 0.18 : 0.16 + Math.cos(hu * Math.PI * 0.6) * 0.26;

    return {
      name: isJaw ? `LionRoarJaw_${i}` : `LionChestHeadSculpt_${i}`,
      isExteriorArmor: !isEye,
      geoKind: isFang ? 'pointedKneeSpire' : isEye ? 'ocularIrisRing' : 'armorPlateTapered',
      matKey: isEye ? 'opticCyan' : isFang ? 'ivoryWhiteClearcoat' : hIdx % 2 === 0 ? 'hydraulicBrass' : 'bumblebeeYellow',
      baseScale: [0.32, 0.32, 0.36],
      truckPos: [lx * 1.12, 1.88 + ly * 1.12, 2.08 + lz * 1.12],
      truckRot: [isJaw ? 0.22 : 0, side * 0.16, 0],
      mechaPos: [lx * 1.05, 4.06 + ly * 1.05, 0.68 + lz * 1.05],
      mechaRot: [isJaw ? 0.26 : 0, side * 0.16, 0],
      window: [0.24, 0.88],
      hingeArc: [0, 0.24, 0.18],
      beastAnim: { gait, role: isJaw ? 'jaw' : 'head', side, limbIndex: 0, segU: hu, pivot: [0, 1.88, 1.95] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): 340 `LionSolarMane_*` (360° Golden-Crimson Mane) + 80 Tufted Lion Tail
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    if (i < 340) {
      const idx = Math.floor(i / 2); // 0..169
      const ring = Math.floor(idx / 34); // 0..4
      const ray = idx % 34;
      const ang = (ray / 33) * Math.PI * 1.08 - Math.PI * 0.04;
      const rMane = 0.62 + ring * 0.16;

      return {
        name: `LionSolarMane_${i}`,
        isExteriorArmor: true,
        geoKind: 'armorWingFin',
        matKey: ring % 2 === 0 ? 'hydraulicBrass' : ray === 17 && ring === 0 ? 'energonOrange' : 'crimsonFlameCoat',
        baseScale: [0.32, 0.42, 0.38],
        truckPos: [side * Math.sin(ang) * rMane, 1.88 + Math.cos(ang) * rMane, 1.72 - ring * 0.24],
        truckRot: [-0.28, side * 0.34, -side * ang * 0.65],
        mechaPos: [
          side * (0.48 + Math.sin(ang) * (0.65 + ring * 0.22)),
          4.18 + Math.cos(ang) * (0.62 + ring * 0.18),
          0.24 - ring * 0.22,
        ],
        mechaRot: [-0.22, side * 0.36, -side * ang * 0.58],
        window: [0.22, 0.88],
        hingeArc: [side * 0.26, 0.22, -0.16],
        beastAnim: { gait, role: 'neck', side, limbIndex: 0, segU: ring / 4, pivot: [0, 1.88, 1.72] },
        limbBinding: 'torso',
      };
    }

    const tIdx = i - 340; // 0..79
    const u = tIdx / 79;
    const isTuft = u > 0.78;
    return {
      name: `LionTuftedTail_${tIdx}`,
      isExteriorArmor: isTuft,
      geoKind: isTuft ? 'armorWingFin' : 'planetaryGear',
      matKey: isTuft ? 'crimsonClearcoat' : tIdx % 2 === 0 ? 'bumblebeeYellow' : 'darkGunmetal',
      baseScale: [0.30, 0.30, 0.34],
      truckPos: [Math.sin(u * 2.0) * 0.12, 1.38 + Math.sin(u * Math.PI * 1.2) * 0.56, -1.68 - u * 1.65],
      truckRot: [0.42 - u * 0.85, 0, 0],
      mechaPos: [side * (0.28 + u * 0.42), 2.78 - u * 0.58, -0.46 - (1 - u) * 0.18],
      mechaRot: [0.32, side * 0.24, 0],
      window: [0.24, 0.84],
      hingeArc: [side * 0.16, 0.16, -0.18],
      beastAnim: { gait, role: 'tail', side: 0, limbIndex: 0, segU: u, pivot: [0, 1.38, -1.68] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): Muscular Scapula Drive -> Sovereign Paladin Vambraces
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const ringAng = (idx % 8) * (Math.PI * 0.25);
    const isFore = idx >= 116;

    return {
      name: `LionPaladinArm_${sTag}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx < 56 ? 'armorPlatePauldron' : idx % 3 === 0 ? 'armorPlateFender' : 'hydraulicOuterBarrel',
      matKey: idx % 3 === 0 ? 'bumblebeeYellow' : idx % 5 === 0 ? 'crimsonClearcoat' : 'hydraulicBrass',
      baseScale: [0.38, 0.38, 0.42],
      truckPos: [side * (0.62 + Math.cos(ringAng) * 0.16), 1.48 - u * 0.48, 1.24 - u * 0.46],
      truckRot: [0.18, 0, 0],
      mechaPos: [
        side * (1.30 - (isFore ? (u - 0.5) * 0.36 : 0) + Math.cos(ringAng) * 0.20),
        4.48 - u * 1.34 + Math.sin(ringAng) * 0.16,
        0.12 + (isFore ? (u - 0.48) * 1.10 : 0),
      ],
      mechaRot: [isFore ? -0.78 : -0.22, -side * 0.24, 0],
      window: [0.26, 0.86],
      hingeArc: [side * 0.22, 0.18, 0.16],
      beastAnim: { gait, role: 'foreleg', side, limbIndex: 0, segU: u * 0.5, pivot: [side * 0.62, 1.52, 1.18] },
      limbBinding: isFore ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `LionSolarSword_*` — Two-Handed Sovereign Solar Excalibur Greatsword (anti-whiteout!)
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const u = i / 359;
    const isHiltOrCrossguard = i < 92;

    let mx = 0.98 + side * 0.08;
    let my = 2.82 + (i / 40) * 0.68;
    let mz = 0.86;
    if (i >= 40 && i < 92) {
      const cu = (i - 40) / 51;
      mx = 0.98 + side * (0.10 + cu * 0.52);
      my = 3.54 + cu * 0.18;
      mz = 0.88 + cu * 0.08;
    } else if (i >= 92) {
      const bu = (i - 92) / 267;
      mx = 0.98 + side * ((1 - bu * 0.78) * 0.20);
      my = 3.62 + bu * 2.52;
      mz = 0.92 + bu * 0.66;
    }

    const isSolarCore = i >= 92 && i % 22 === 0; // Anti-whiteout pinpoint amber core!
    return {
      name: `LionSolarSword_${i}`,
      isExteriorArmor: isHiltOrCrossguard,
      geoKind: isHiltOrCrossguard ? 'armorWingFin' : 'energonBlade',
      matKey: isSolarCore ? 'energonOrange' : isHiltOrCrossguard ? 'hydraulicBrass' : i % 3 === 0 ? 'crimsonClearcoat' : 'mirrorChrome',
      baseScale: [0.30, 0.38, 0.36],
      truckPos: [side * 0.14 * (1 - u * 0.5), 1.72 + Math.sin(u * Math.PI) * 0.14, 1.38 - u * 3.02],
      truckRot: [0, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.26, 0, 0],
      window: [0.32, 0.94],
      hingeArc: [0.22, 0.24, 0.18],
      spinRole: i === 92 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.72, 0.10] },
      limbBinding: 'forearm_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 4 Digitigrade Feline Stalking Legs -> Regal Lion-Paw Paladin Greaves (zero wheels!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..289
    const isFrontBeastLeg = idx < 145;
    const localIdx = isFrontBeastLeg ? idx : idx - 145; // 0..144
    const u = localIdx / 144;
    const ringAng = (localIdx % 8) * (Math.PI * 0.25);
    const isPaw = localIdx >= 113;
    const zBase = isFrontBeastLeg ? 1.18 : -1.28;
    const bShaftU = isPaw ? 1 : localIdx / 112;
    const bendZ = bShaftU < 0.45 ? -bShaftU * 0.32 : -0.14 + (bShaftU - 0.45) * 0.42;

    const mIsPaw = idx >= 242;
    const mIsAnkleCuff = idx >= 242 && idx < 258;
    const mShaftU = mIsPaw ? 1 : idx / 241;
    return {
      name: `LionDigitigradeLeg_${sTag}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: mIsAnkleCuff ? 'armorPlateBoot' : mIsPaw || isPaw ? 'clawToeSegment' : idx % 3 === 0 ? 'armorPlateShin' : 'hydraulicOuterBarrel',
      matKey: mIsPaw ? 'hydraulicBrass' : idx % 3 === 0 ? 'bumblebeeYellow' : idx % 5 === 0 ? 'crimsonClearcoat' : 'darkGunmetal',
      baseScale: [0.38, 0.40, 0.42],
      truckPos: [
        side * (0.58 + (isPaw ? ((localIdx % 4) - 1.5) * 0.06 : Math.cos(ringAng) * 0.16)),
        isPaw ? 0.18 + (localIdx % 2) * 0.04 : 1.38 - bShaftU * 1.16,
        zBase + bendZ + (isPaw ? 0.18 + (localIdx % 2) * 0.08 : Math.sin(ringAng) * 0.16),
      ],
      truckRot: [isPaw ? 0.08 : bShaftU < 0.45 ? 0.28 : -0.26, 0, 0],
      mechaPos: [
        side * 0.74 + (mIsAnkleCuff ? Math.cos(ringAng) * 0.22 : mIsPaw ? ((idx % 4) - 1.5) * 0.09 : Math.cos(ringAng) * 0.24),
        mIsAnkleCuff ? 0.26 + ((idx - 242) / 15) * 0.16 : mIsPaw ? 0.18 + (idx % 2) * 0.05 : 2.64 - mShaftU * 2.38,
        mIsAnkleCuff ? 0.04 + Math.sin(ringAng) * 0.20 : mIsPaw ? 0.24 + ((idx % 3) * 0.11) : Math.sin(ringAng) * 0.24,
      ],
      mechaRot: [mIsPaw ? 0.10 : -0.12, 0, 0],
      window: [0.20, 0.82],
      hingeArc: [side * 0.18, 0.16, -0.14],
      beastAnim: { gait, role: isFrontBeastLeg ? 'foreleg' : 'hindleg', side, limbIndex: 0, segU: u, pivot: [side * 0.58, 1.42, zBase] },
      limbBinding: isFrontBeastLeg ? (side < 0 ? 'leg_l' : 'leg_r') : side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): Sovereign Leo-Paladin Crowned Helm (`[0, 5.18, 0.10]`)
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const u = idx / 139;
    const isCrownSpire = idx >= 92;
    const isVisor = idx < 4;

    return {
      name: `LionSovereignCrownHelm_${i}`,
      isExteriorArmor: !isVisor,
      geoKind: isCrownSpire ? 'helmetCrest' : isVisor ? 'opticVisorStrip' : 'helmetDome',
      matKey: isVisor ? 'opticCyan' : isCrownSpire ? 'hydraulicBrass' : idx % 3 === 0 ? 'crimsonClearcoat' : 'ivoryWhiteClearcoat',
      baseScale: [0.32, 0.36, 0.34],
      truckPos: [side * 0.26, 1.72, 1.56 - u * 0.48],
      truckRot: [0, 0, 0],
      mechaPos: [
        side * (isCrownSpire ? 0.10 + (u - 0.66) * 0.92 : 0.14 + Math.sin(u * Math.PI) * 0.24),
        isCrownSpire ? 5.42 + (1 - Math.abs(u - 0.82) * 3) * 0.48 : 4.92 + u * 0.52,
        isVisor ? 0.40 : 0.10 + Math.cos(u * Math.PI) * 0.24,
      ],
      mechaRot: [isCrownSpire ? -0.22 : 0, side * 0.22, -side * (isCrownSpire ? 0.28 : 0)],
      window: [0.58, 0.99],
      hingeArc: [side * 0.14, 0.22, 0.10],
      beastAnim: { gait, role: 'neck', side, limbIndex: 0, segU: u, pivot: [0, 1.72, 1.56] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 2. HEAVY MAMMOTH ELEPHANT (`b_elephant` — Trunk & Tusks <-> Tower-Shield Juggernaut)
// ============================================================================
function buildElephant2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'sauropod_quad';

  // GROUP 1 (`windshield_matrix`, 360): Vaulted Mammoth Ribcage -> Blast-Furnace Bastion Torso
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const row = Math.floor(idx / 12); // 0..14
    const cIdx = idx % 12;
    const u = row / 14;
    const v = cIdx / 11;
    const hump = (1 - u * 0.32) * Math.sin(0.25 + v * Math.PI * 0.85);

    return {
      name: `ElephantBastionHull_${i}`,
      isExteriorArmor: cIdx < 9,
      geoKind: i === 0 ? 'matrixCoreCrystal' : cIdx % 3 === 0 ? 'solidInnerHull' : 'armorPlateWide',
      matKey: i < 4 ? 'opticCyan' : (row + cIdx) % 3 === 0 ? 'brushedTitanium' : cIdx % 4 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
      baseScale: [0.44, 0.40, 0.48],
      truckPos: [side * (0.18 + v * 0.94), 1.42 + hump * 1.38, 1.65 - u * 3.55],
      truckRot: [0.12, side * 0.08, -side * 0.14],
      mechaPos: [
        side * (0.18 + v * 0.86) * (u > 0.72 ? 0.76 : 1.0),
        4.86 - u * 2.18,
        (cIdx < 7 ? 0.54 : -0.44) * (1 - v * 0.28),
      ],
      mechaRot: [-0.08, side * 0.18, 0],
      window: [0.18, 0.80],
      hingeArc: [side * 0.18, 0.18, 0.14],
      spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 2.05, 0.0] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `ElephantEarShield_*` — Wide Flapping Radiator Ears -> Twin Tower Riot Shields!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..209
    const row = Math.floor(idx / 14); // 0..14
    const cIdx = idx % 14; // 0..13
    const u = cIdx / 13;
    const v = row / 14;
    const earProfile = Math.sin(0.2 + v * 2.75);

    return {
      name: `ElephantEarShield_${sTag}_${idx}`,
      isExteriorArmor: true,
      geoKind: cIdx === 0 || cIdx === 13 ? 'chassisRailBeam' : row % 3 === 0 ? 'corrugatedRadiatorCore' : 'armorPlateWide',
      matKey: row === 7 && cIdx === 7 ? 'opticCyan' : cIdx === 0 || cIdx === 13 ? 'hydraulicBrass' : row % 3 === 0 ? 'silverClearcoat' : 'brushedTitanium',
      baseScale: [0.36, 0.38, 0.42],
      truckPos: [side * (0.86 + u * 1.28 * earProfile), 1.48 + (1 - v) * 1.42, 1.78 - u * 0.48 - v * 0.18],
      truckRot: [0, -side * 0.36, 0],
      mechaPos: [side * (1.72 + (u - 0.5) * 0.18), 4.26 - v * 2.18, 0.18 + (u - 0.5) * 1.16],
      mechaRot: [0, side * 0.24, 0],
      window: [0.24, 0.88],
      hingeArc: [side * 0.32, 0.22, 0.16],
      beastAnim: { gait, role: 'ear', side, limbIndex: 0, segU: u, pivot: [side * 0.86, 2.25, 1.78] },
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): 240 Articulated Prehensile Trunk (`ElephantTrunkSeg_*`) + 240 Heavy Siege Arms
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    if (i < 240) {
      const ring = Math.floor(i / 12); // 20 articulated trunk rings!
      const seg = i % 12;
      const ang = (seg / 12) * Math.PI * 2;
      const u = ring / 19;
      const rTrunk = 0.28 * (1 - u * 0.45);

      return {
        name: `ElephantTrunkSeg_${ring}_${seg}`,
        isExteriorArmor: seg % 2 === 0,
        geoKind: ring === 19 ? 'smokestackMuzzleTip' : seg % 2 === 0 ? 'matrixTurbineRing' : 'hydraulicOuterBarrel',
        matKey: ring === 19 && seg % 4 === 0 ? 'opticCyan' : ring % 3 === 0 ? 'brushedTitanium' : 'darkGunmetal',
        baseScale: [0.32, 0.32, 0.36],
        truckPos: [
          Math.cos(ang) * rTrunk,
          2.05 - Math.sin(u * Math.PI * 0.78) * 1.48 + (u > 0.75 ? (u - 0.75) * 1.35 : 0) + Math.sin(ang) * rTrunk,
          2.38 + u * 1.28 + Math.sin(u * Math.PI) * 0.24,
        ],
        truckRot: [Math.PI * 0.5 - u * 0.6, 0, ang],
        mechaPos: [
          0.88 + Math.cos(ang) * (rTrunk * 1.08),
          5.02 + Math.sin(u * Math.PI * 0.5) * 0.34 + Math.sin(ang) * (rTrunk * 1.08),
          -0.36 + u * 1.85,
        ],
        mechaRot: [Math.PI * 0.5, 0, ang],
        window: [0.30, 0.92],
        hingeArc: [0.24, 0.28, 0.18],
        spinRole: i === 0 ? 'cannon_barrel' : undefined,
        beastAnim: { gait, role: 'neck', side: 0, limbIndex: 0, segU: u, pivot: [0, 2.05, 2.38] },
        limbBinding: 'torso',
      };
    }

    const aIdx = i - 240; // 0..239
    const side = (aIdx % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(aIdx / 2); // 0..119
    const u = idx / 119;
    const ringAng = (idx % 8) * (Math.PI * 0.25);
    const isFore = idx >= 58;

    return {
      name: `ElephantSiegeArm_${sTag}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: idx < 36 ? 'armorPlatePauldron' : idx % 2 === 0 ? 'solidInnerHull' : 'hydraulicOuterBarrel',
      matKey: idx % 3 === 0 ? 'brushedTitanium' : idx % 5 === 0 ? 'hydraulicBrass' : 'darkGunmetal',
      baseScale: [0.40, 0.40, 0.42],
      truckPos: [side * 0.72, 1.82 - u * 0.36, 1.35 - u * 0.52],
      truckRot: [0, 0, 0],
      mechaPos: [
        side * (1.36 + Math.cos(ringAng) * 0.22),
        4.56 - u * 1.42 + Math.sin(ringAng) * 0.18,
        0.14 + (isFore ? (u - 0.5) * 0.92 : 0),
      ],
      mechaRot: [isFore ? -0.64 : -0.14, 0, 0],
      window: [0.26, 0.86],
      hingeArc: [side * 0.22, 0.18, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [side * 0.72, 1.82, 1.15] },
      limbBinding: isFore ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): `ElephantIvoryTusk_*` — Sweeping Upcurved Ivory Tusks -> Twin Crescent Tusk Halberds!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const isShaft = idx < 76;
    const ringAng = (idx % 6) * (Math.PI / 3);
    const tuskR = 0.20 * (1 - u * 0.65);

    let mx = side * 1.34;
    let my = 2.15 + u * 3.45;
    let mz = 0.72 + u * 0.45;
    if (!isShaft) {
      const bu = (idx - 76) / 103;
      mx = side * (1.34 + Math.sin(bu * Math.PI) * 0.42);
      my = 4.35 + bu * 1.45;
      mz = 0.96 + Math.sin(bu * Math.PI) * 0.58;
    }

    return {
      name: `ElephantIvoryTusk_${sTag}_${idx}`,
      isExteriorArmor: !isShaft,
      geoKind: isShaft ? 'smokestackPipe' : 'energonBlade',
      matKey: !isShaft && idx === 179 ? 'opticCyan' : isShaft ? (idx % 3 === 0 ? 'hydraulicBrass' : 'darkGunmetal') : 'ivoryWhiteClearcoat',
      baseScale: [0.32, 0.38, 0.36],
      truckPos: [
        side * (0.48 + u * 0.42) + Math.cos(ringAng) * tuskR,
        1.72 - Math.sin(u * Math.PI * 0.65) * 0.58 + Math.pow(u, 2.2) * 1.48 + Math.sin(ringAng) * tuskR,
        2.24 + u * 1.98,
      ],
      truckRot: [-0.45 + u * 1.15, side * 0.18, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [0.22, 0, 0],
      window: [0.32, 0.94],
      hingeArc: [side * 0.26, 0.22, 0.18],
      spinRole: idx === 76 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, 2.10, 2.15] },
      limbBinding: side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): 4 Columnar Graviportal Pillar Legs -> Siege Bastion Greaves (zero wheels!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..289
    const isFrontPillar = idx < 145;
    const local = isFrontPillar ? idx : idx - 145; // 0..144
    const tier = Math.floor(local / 12); // 0..12
    const seg = local % 12;
    const ang = (seg / 12) * Math.PI * 2;
    const u = Math.min(1, tier / 11);

    const rPillar = tier >= 10 ? 0.44 : 0.36 - u * 0.04;
    const zBase = isFrontPillar ? 1.24 : -1.32;
    const mU = idx / 289;
    const rMecha = mU > 0.85 ? 0.46 : 0.38;

    return {
      name: `ElephantPillarLeg_${sTag}_${idx}`,
      isExteriorArmor: seg % 2 === 0,
      geoKind: tier >= 10 ? 'armorPlateBoot' : seg % 2 === 0 ? 'armorPlateShin' : 'hydraulicOuterBarrel',
      matKey: tier >= 10 && seg < 5 ? 'ivoryWhiteClearcoat' : seg % 4 === 0 ? 'brushedTitanium' : 'darkGunmetal',
      baseScale: [0.44, 0.42, 0.44],
      truckPos: [side * 0.84 + Math.cos(ang) * rPillar, 0.18 + (1 - u) * 1.48, zBase + Math.sin(ang) * rPillar],
      truckRot: [0, ang, 0],
      mechaPos: [side * 0.88 + Math.cos(ang) * rMecha, 0.18 + (1 - mU) * 2.52, Math.sin(ang) * rMecha],
      mechaRot: [0, ang, 0],
      window: [0.18, 0.80],
      hingeArc: [side * 0.18, 0.16, -0.12],
      beastAnim: { gait, role: isFrontPillar ? 'foreleg' : 'hindleg', side, limbIndex: 0, segU: u, pivot: [side * 0.84, 1.66, zBase] },
      limbBinding: isFrontPillar ? (side < 0 ? 'leg_l' : 'leg_r') : side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): Domed Mammoth Cranium -> Heavy Juggernaut Siege Helm
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const u = idx / 139;
    const isVisor = idx < 4;

    return {
      name: `ElephantJuggernautHelm_${i}`,
      isExteriorArmor: !isVisor,
      geoKind: isVisor ? 'opticVisorStrip' : idx % 2 === 0 ? 'helmetDome' : 'battlemaskPlate',
      matKey: isVisor ? 'opticCyan' : idx % 5 === 0 ? 'hydraulicBrass' : idx % 2 === 0 ? 'brushedTitanium' : 'darkGunmetal',
      baseScale: [0.36, 0.36, 0.38],
      truckPos: [side * (0.18 + Math.sin(u * Math.PI) * 0.42), 2.28 + Math.cos(u * Math.PI * 0.6) * 0.58, 2.05 + (1 - u) * 0.38],
      truckRot: [0.14, side * 0.14, 0],
      mechaPos: [
        side * (0.16 + Math.sin(u * Math.PI) * 0.28),
        5.04 + u * 0.58,
        isVisor ? 0.42 : 0.12 + Math.cos(u * Math.PI) * 0.26,
      ],
      mechaRot: [0, side * 0.18, 0],
      window: [0.58, 0.99],
      hingeArc: [side * 0.14, 0.22, 0.12],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, 2.28, 2.05] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 3. ABYSSAL MEGALODON SHARK (`b_shark` — Hydro-Torpedo Shark <-> Shark-Jaw Berserker)
// ============================================================================
function buildShark2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'cetacean_swim';

  // GROUP 1 (`windshield_matrix`, 360): Fusiform Megalodon Hull & Gill Slits -> Abyssal Gill-Vent Berserker Chest
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const row = Math.floor(idx / 12); // 0..14
    const cIdx = idx % 12;
    const u = row / 14;
    const v = cIdx / 11;
    const radius = Math.sin(0.18 + u * 2.75) * 0.86;
    const ang = v * Math.PI;
    const isGillSlit = row >= 2 && row <= 5 && cIdx >= 4 && cIdx <= 7;
    const isCountershadeBelly = v > 0.68;

    return {
      name: `SharkAbyssalGillHull_${i}`,
      isExteriorArmor: !isGillSlit,
      geoKind: i === 0 ? 'matrixCoreCrystal' : isGillSlit ? 'chromeLouverBar' : 'armorPlateWide',
      matKey:
        i < 4
          ? 'opticCyan'
          : isCountershadeBelly
            ? 'ivoryWhiteClearcoat'
            : row % 3 === 0
              ? 'oceanicCobalt'
              : 'darkGunmetal',
      baseScale: [0.40, 0.36, 0.46],
      truckPos: [side * Math.sin(ang) * radius, 1.62 + Math.cos(ang) * (radius * 0.78), 2.35 - u * 4.55],
      truckRot: [0, side * 0.14, -side * (ang - Math.PI * 0.5) * 0.5],
      mechaPos: [
        side * (0.16 + v * 0.72) * (u > 0.68 ? 0.66 : 1.0),
        4.78 - u * 2.12,
        (cIdx < 7 ? 0.46 : -0.36) * (1 - v * 0.28),
      ],
      mechaRot: [-0.14, side * 0.24, -side * 0.12],
      window: [0.18, 0.80],
      hingeArc: [side * 0.16, 0.18, 0.14],
      spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.62, 0.10] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): Swept Pectoral Hydroplanes (`240`) + Vertical Crescent Caudal Tail (`180`)
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    if (i < 240) {
      const idx = Math.floor(i / 2); // 0..119
      const u = (idx % 24) / 23;
      const v = Math.floor(idx / 24) / 4;
      return {
        name: `SharkPectoralHydroWing_${i}`,
        isExteriorArmor: true,
        geoKind: 'armorWingFin',
        matKey: v > 0.7 ? 'ivoryWhiteClearcoat' : idx % 3 === 0 ? 'oceanicCobalt' : 'brushedTitanium',
        baseScale: [0.38, 0.28, 0.46],
        truckPos: [side * (0.72 + u * 2.15), 1.24 - u * 0.34, 0.95 - u * 1.18 - v * 0.46],
        truckRot: [0.08, -side * 0.42, -side * 0.18],
        mechaPos: [side * (0.46 + u * 1.48), 4.24 + u * 0.72 - v * 0.42, -0.46 - u * 0.36],
        mechaRot: [0.22, -side * 0.34, -side * 0.48],
        window: [0.22, 0.88],
        hingeArc: [side * 0.28, 0.22, -0.18],
        beastAnim: { gait, role: 'flipper', side, limbIndex: 0, segU: u, pivot: [side * 0.72, 1.24, 0.85] },
        limbBinding: 'torso',
      };
    }

    const cIdx = i - 240; // 0..179
    const idx = Math.floor(cIdx / 2); // 0..89
    const isUpperLobe = idx < 52;
    const lu = isUpperLobe ? idx / 51 : (idx - 52) / 37;
    return {
      name: `SharkCaudalFin_${cIdx}`,
      isExteriorArmor: true,
      geoKind: 'armorWingFin',
      matKey: lu > 0.85 ? 'silverClearcoat' : isUpperLobe ? 'oceanicCobalt' : 'brushedTitanium',
      baseScale: [0.32, 0.40, 0.42],
      truckPos: [side * 0.08 * (1 - lu * 0.6), isUpperLobe ? 1.56 + lu * 1.52 : 1.48 - lu * 0.96, -2.25 - lu * (isUpperLobe ? 1.58 : 1.08)],
      truckRot: [isUpperLobe ? -0.52 : 0.48, 0, 0],
      mechaPos: [side * (0.36 + lu * 0.78), 3.28 - lu * 1.25, -0.58 - lu * 0.44],
      mechaRot: [0.34, side * 0.28, -side * 0.32],
      window: [0.24, 0.86],
      hingeArc: [side * 0.20, 0.20, -0.22],
      beastAnim: { gait, role: 'fluke', side: 0, limbIndex: 0, segU: lu, pivot: [0, 1.54, -2.25] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480):
  // - 280 Giant Serrated Megalodon Jaws (`SharkBiteJaw_*` at snout -> Right-Arm Giant Shark-Jaw Crusher Gauntlet!)
  // - 200 Left Clawed Berserker Arm & Right Shoulder
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    if (i < 280) {
      const isLowerJaw = i < 140;
      const idx = isLowerJaw ? i : i - 140; // 0..139
      const u = idx / 139;
      const archAng = (u - 0.5) * Math.PI * 0.92;
      const isTooth = idx % 3 === 0;
      const openArc = Math.sin(Math.PI * u);
      // Both ends meet the maxilla at the same seat. Only the front arc drops,
      // leaving an anatomically open mouth between two connected jaw arches.
      const rJaw = isLowerJaw ? 0.62 - openArc * 0.08 : 0.62;
      const jawHingeZ = 2.18 + Math.cos(Math.PI * 0.46) * 0.92;

      return {
        name: isLowerJaw ? `SharkBiteJaw_${i}` : `SharkUpperMaxilla_${i}`,
        isExteriorArmor: !isTooth,
        geoKind: isTooth ? 'pointedKneeSpire' : 'armorPlateTapered',
        matKey: isTooth ? 'ivoryWhiteClearcoat' : idx % 4 === 0 ? 'crimsonClearcoat' : 'oceanicCobalt',
        baseScale: [0.30, 0.34, 0.36],
        truckPos: [
          Math.sin(archAng) * rJaw,
          isLowerJaw ? 1.56 - openArc * (isTooth ? 0.24 : 0.34) : 1.56 - (isTooth ? 0.12 : 0),
          2.18 + Math.cos(archAng) * 0.92,
        ],
        truckRot: [isLowerJaw ? 0.18 : -0.12, archAng * 0.5, 0],
        mechaPos: [
          1.36 + Math.sin(archAng) * 0.42,
          3.08 + (isLowerJaw ? -0.26 + (isTooth ? 0.08 : 0) : 0.26 - (isTooth ? 0.08 : 0)),
          0.62 + Math.cos(archAng) * 0.78,
        ],
        mechaRot: [isLowerJaw ? 0.22 : -0.18, archAng * 0.45, 0],
        window: [0.30, 0.92],
        hingeArc: [0.28, 0.22, 0.20],
        beastAnim: { gait, role: 'head', side: 0, limbIndex: 0, segU: u, pivot: [0, 1.56, jawHingeZ] },
        limbBinding: 'forearm_r',
      };
    }

    const aIdx = i - 280; // 0..199
    const isLeft = aIdx < 130;
    const side = (isLeft ? -1 : 1) as -1 | 1;
    const u = isLeft ? aIdx / 129 : (aIdx - 130) / 69;
    const ringAng = (aIdx % 8) * (Math.PI * 0.25);
    const bind = isLeft ? (aIdx >= 65 ? 'forearm_l' : 'arm_l') : 'arm_r';

    return {
      name: `SharkBerserkerArm_${aIdx}`,
      isExteriorArmor: aIdx % 2 === 0,
      geoKind: aIdx % 3 === 0 ? 'armorPlatePauldron' : 'hydraulicOuterBarrel',
      matKey: aIdx % 3 === 0 ? 'oceanicCobalt' : 'darkGunmetal',
      baseScale: [0.38, 0.38, 0.40],
      truckPos: [side * 0.56, 1.56, 1.15 - u * 0.75],
      truckRot: [0, 0, 0],
      mechaPos: [
        side * (1.28 + Math.cos(ringAng) * 0.20),
        4.52 - u * (isLeft ? 1.38 : 0.78) + Math.sin(ringAng) * 0.18,
        0.10 + (isLeft && aIdx >= 65 ? (u - 0.5) * 0.96 : 0),
      ],
      mechaRot: [isLeft && aIdx >= 65 ? -0.72 : -0.18, 0, 0],
      window: [0.26, 0.86],
      hingeArc: [side * 0.22, 0.18, 0.14],
      beastAnim: { gait, role: 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.56, 0.85] },
      limbBinding: bind,
    };
  });

  // GROUP 4 (`six_wheels`, 360): `SharkSawCleaver_*` — Towering Dorsal Fin -> Left-Hand Serrated Dorsal Saw-Cleaver!
  col.padGroupToQuota('six_wheels', (i) => {
    const u = i / 359;
    const isSawTooth = i >= 80 && i % 4 === 0;
    const isPinpointHydro = i >= 80 && i % 28 === 0;
    const finSweep = Math.pow(u, 1.35);

    return {
      name: `SharkSawCleaver_${i}`,
      isExteriorArmor: !isSawTooth,
      geoKind: isSawTooth ? 'pointedKneeSpire' : 'energonBlade',
      matKey: isPinpointHydro ? 'opticCyan' : isSawTooth ? 'mirrorChrome' : i % 3 === 0 ? 'oceanicCobalt' : 'brushedTitanium',
      baseScale: [0.30, 0.40, 0.42],
      truckPos: [(i % 2 === 0 ? -1 : 1) * 0.08 * (1 - u * 0.65), 2.22 + (1 - Math.abs(u - 0.45) * 1.4) * 1.42, 0.65 - finSweep * 1.85],
      truckRot: [-0.38, 0, 0],
      mechaPos: [-1.28 + (isSawTooth ? -0.14 : i % 2 === 0 ? -0.05 : 0.05), 2.86 + u * 1.85, 0.66 + u * 1.95],
      mechaRot: [0.36, 0, 0],
      window: [0.32, 0.94],
      hingeArc: [-0.26, 0.22, 0.18],
      spinRole: i === 80 ? 'sword_blade' : undefined,
      beastAnim: { gait, role: 'body', side: 0, limbIndex: 0, segU: u, pivot: [0, 2.22, 0.10] },
      limbBinding: 'forearm_l',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): Caudal Peduncle & Pelvic Fins -> Deep-Sea Diver Thruster Greaves (zero wheels!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const ringAng = (idx % 8) * (Math.PI * 0.25);
    const isFoot = idx >= 240;
    const isAnkleSeal = idx >= 240 && idx < 256;
    const mShaftU = isFoot ? 1 : idx / 239;
    const pedR = 0.48 * (1 - u * 0.55);

    return {
      name: `SharkAbyssalGreave_${sTag}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isAnkleSeal ? 'armorPlateBoot' : isFoot ? 'armorPlateBoot' : idx % 3 === 0 ? 'armorWingFin' : 'armorPlateShin',
      matKey: isAnkleSeal ? 'brushedTitanium' : idx % 3 === 0 ? 'oceanicCobalt' : idx % 5 === 0 ? 'ivoryWhiteClearcoat' : 'darkGunmetal',
      baseScale: [0.38, 0.40, 0.42],
      truckPos: [side * Math.abs(Math.cos(ringAng)) * pedR, 1.54 + Math.sin(ringAng) * pedR, -0.95 - u * 1.45],
      truckRot: [0, 0, 0],
      mechaPos: [
        side * 0.74 + (isAnkleSeal ? Math.cos(ringAng) * 0.22 : isFoot ? ((idx % 3) - 1) * 0.10 : Math.cos(ringAng) * 0.24),
        isAnkleSeal ? 0.26 + ((idx - 240) / 15) * 0.16 : isFoot ? 0.18 + (idx % 2) * 0.05 : 2.66 - mShaftU * 2.40,
        isAnkleSeal ? 0.04 + Math.sin(ringAng) * 0.20 : isFoot ? 0.24 + ((idx % 3) * 0.11) : Math.sin(ringAng) * 0.24,
      ],
      mechaRot: [isFoot ? 0.12 : -0.14, 0, 0],
      window: [0.20, 0.82],
      hingeArc: [side * 0.18, 0.16, -0.14],
      beastAnim: { gait, role: 'fluke', side, limbIndex: 0, segU: u * 0.6, pivot: [0, 1.54, -0.95] },
      limbBinding: idx < 136 ? (side < 0 ? 'leg_l' : 'leg_r') : side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): Conical Lorenzini Snout -> Hammer-Crested Abyssal Shark-Knight Helm
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const u = idx / 139;
    const isCrestFin = idx >= 98;
    const isEye = idx < 4;

    return {
      name: `SharkAbyssalHelm_${i}`,
      isExteriorArmor: !isEye,
      geoKind: isCrestFin ? 'helmetCrest' : isEye ? 'opticVisorStrip' : 'armorPlateTapered',
      matKey: isEye ? 'energonOrange' : isCrestFin ? 'silverClearcoat' : idx % 2 === 0 ? 'oceanicCobalt' : 'brushedTitanium',
      baseScale: [0.34, 0.36, 0.40],
      truckPos: [side * (1 - u * 0.82) * 0.56, 1.78 + (1 - u) * 0.28, 2.35 + u * 1.12],
      truckRot: [0.08, side * 0.24, 0],
      mechaPos: [
        isCrestFin ? 0 : side * (0.14 + Math.sin(u * Math.PI) * 0.26),
        isCrestFin ? 5.42 + (u - 0.7) * 1.35 : 4.96 + u * 0.52,
        isEye ? 0.40 : 0.10 + Math.cos(u * Math.PI) * 0.26,
      ],
      mechaRot: [isCrestFin ? -0.32 : 0, side * 0.22, 0],
      window: [0.58, 0.99],
      hingeArc: [side * 0.14, 0.22, 0.12],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, 1.78, 2.35] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

// ============================================================================
// 4. GLAZED PEACOCK (`b_peacock` — 180° Ocellus Tail Fan <-> Imperial Fan-Funnel Sage)
// ============================================================================
function buildPeacock2480(): FullForgePartBlueprint[] {
  const col = createCollector();
  const gait: BeastGaitFamily = 'crane_wade';

  // GROUP 1 (`windshield_matrix`, 360): S-Curved Royal Cobalt-Emerald Neck & Breast -> Imperial Porcelain-Emerald Cuirass
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const isNeck = idx < 64;
    const v = (idx % 10) / 9;

    const tx = isNeck
      ? side * (0.12 + (1 - idx / 63) * 0.08)
      : side * (0.12 + v * 0.52) * Math.sin(0.25 + ((idx - 64) / 115) * 2.5);
    const ty = isNeck
      ? 1.68 + (idx / 63) * 1.28
      : 1.24 + Math.cos((v - 0.5) * Math.PI) * 0.46;
    const tz = isNeck
      ? 0.86 + Math.sin((idx / 63) * Math.PI * 1.35) * 0.36
      : 0.92 - ((idx - 64) / 115) * 1.72;

    return {
      name: `PeacockEmeraldCuirass_${i}`,
      isExteriorArmor: true,
      geoKind: i === 0 ? 'matrixCoreCrystal' : idx % 2 === 0 ? 'armorPlateWide' : 'armorPlateTapered',
      matKey:
        i < 4
          ? 'opticCyan'
          : isNeck
            ? idx % 2 === 0
              ? 'oceanicCobalt'
              : 'hydraulicBrass'
            : idx % 3 === 0
              ? 'dragonEmerald'
              : idx % 5 === 0
                ? 'ivoryWhiteClearcoat'
                : 'oceanicCobalt',
      baseScale: [0.34, 0.32, 0.36],
      truckPos: [tx, ty, tz],
      truckRot: [isNeck ? -0.18 : 0.12, side * 0.18, 0],
      mechaPos: [
        side * (0.12 + v * 0.56) * (u > 0.68 ? 0.58 : 1.0),
        4.78 - u * 1.92,
        (idx % 2 === 0 ? 0.38 : -0.30) * (1 - v * 0.3),
      ],
      mechaRot: [-0.12, side * 0.22, 0],
      window: [0.18, 0.80],
      hingeArc: [side * 0.14, 0.18, 0.12],
      spinRole: i === 0 ? 'matrix_ring_outer' : undefined,
      beastAnim: { gait, role: isNeck ? 'neck' : 'body', side, limbIndex: 0, segU: u, pivot: [0, 1.56, 0.86] },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420): `PeacockOcellusPlume_*` — 180° Fanned Peacock Eye-Feather Train <-> 180° Imperial Halo!
  // Anti-whiteout: Emerald plumes + Oceanic Cobalt + Brass concentric ocelli + ONLY 21 tiny pinpoint cyan irises!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const pIdx = Math.floor(i / 20); // 0..20 (21 radiating plumes!)
    const k = i % 20;
    const ku = k / 19;
    const fanAng = ((pIdx - 10) / 10) * (Math.PI * 0.48);
    const isPinpointIris = k === 19;
    const isOcellusRing = k >= 15 && k <= 18;

    const beastSpan = 0.55 + ku * 2.55;
    const mechaSpan = 0.62 + ku * 2.38;

    return {
      name: `PeacockOcellusPlume_${pIdx}_${k}`,
      isExteriorArmor: true,
      geoKind: isPinpointIris ? 'ocularIrisRing' : isOcellusRing ? 'armorPlatePauldron' : 'armorWingFin',
      matKey: isPinpointIris
        ? 'opticCyan'
        : k >= 17
          ? 'oceanicCobalt'
          : k >= 15
            ? 'hydraulicBrass'
            : k % 3 === 0
              ? 'jungleAmber'
              : 'dragonEmerald',
      baseScale: [0.28, 0.36, 0.30],
      truckPos: [Math.sin(fanAng) * beastSpan, 1.38 + Math.cos(fanAng) * beastSpan, -0.78 - ku * 0.42 + Math.abs(Math.sin(fanAng)) * 0.22],
      truckRot: [0.16, 0, -fanAng],
      mechaPos: [Math.sin(fanAng) * mechaSpan, 3.68 + Math.cos(fanAng) * mechaSpan * 0.92, -0.64 - (1 - ku) * 0.16],
      mechaRot: [0.10, 0, -fanAng],
      window: [0.22, 0.90],
      hingeArc: [Math.sin(fanAng) * 0.28, 0.24, -0.18],
      beastAnim: { gait, role: 'tail', side: 0, limbIndex: 0, segU: ku, pivot: [0, 1.38, -0.78] },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480): Folded Primary Wings -> Flowing Feather-Sleeve Sage Arms
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const isSleevePlume = idx >= 150;

    return {
      name: `PeacockFeatherSleeveArm_${sTag}_${idx}`,
      isExteriorArmor: true,
      geoKind: isSleevePlume ? 'armorWingFin' : 'armorPlateTapered',
      matKey: idx % 4 === 0 ? 'ivoryWhiteClearcoat' : idx % 3 === 0 ? 'dragonEmerald' : 'hydraulicBrass',
      baseScale: [0.32, 0.36, 0.38],
      truckPos: [side * (0.54 + (idx % 4) * 0.06), 1.38 - u * 0.28, 0.42 - u * 1.18],
      truckRot: [0.12, side * 0.14, 0],
      mechaPos: [
        side * (1.08 + u * 0.24),
        4.54 - u * (isSleevePlume ? 1.72 : 1.24),
        0.14 + (idx >= 112 ? (u - 0.46) * 0.86 : 0),
      ],
      mechaRot: [idx >= 112 ? -0.68 : -0.16, -side * 0.18, 0],
      window: [0.26, 0.86],
      hingeArc: [side * 0.22, 0.18, 0.14],
      beastAnim: { gait, role: 'wing', side, limbIndex: 0, segU: u, pivot: [side * 0.54, 1.38, 0.42] },
      limbBinding: idx >= 112 ? (side < 0 ? 'forearm_l' : 'forearm_r') : side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360): 216 Right-Hand Folding War-Fan (`PeacockWarFan_*`) + 144 Orbiting Ocellus Quills (`PeacockOrbitQuill_*`)
  col.padGroupToQuota('six_wheels', (i) => {
    if (i < 216) {
      const r = Math.floor(i / 12); // 18 fan ribs!
      const k = i % 12;
      const ku = k / 11;
      const ribAng = ((r - 8.5) / 8.5) * (Math.PI * 0.46);
      const fanR = 0.14 + ku * 0.96;

      return {
        name: `PeacockWarFan_${r}_${k}`,
        isExteriorArmor: true,
        geoKind: k < 3 ? 'chassisRailBeam' : 'armorWingFin',
        matKey: k === 11 && r % 3 === 0 ? 'opticCyan' : k >= 9 ? 'hydraulicBrass' : r % 2 === 0 ? 'dragonEmerald' : 'ivoryWhiteClearcoat',
        baseScale: [0.26, 0.34, 0.30],
        truckPos: [((r - 8.5) / 8.5) * 0.56, 1.18 + ku * 0.22, -0.58 - ku * 1.12],
        truckRot: [0, 0, -ribAng * 0.4],
        mechaPos: [
          1.22 + Math.sin(ribAng) * fanR * 0.35,
          3.34 + Math.cos(ribAng) * fanR,
          0.86 + Math.sin(ribAng) * fanR * 0.92,
        ],
        mechaRot: [ribAng, 0.32, 0],
        window: [0.32, 0.94],
        hingeArc: [0.22, 0.22, 0.18],
        spinRole: i === 0 ? 'sword_blade' : undefined,
        beastAnim: { gait, role: 'tail', side: 0, limbIndex: 0, segU: ku, pivot: [0, 1.18, -0.58] },
        limbBinding: 'forearm_r',
      };
    }

    const oIdx = i - 216; // 0..143
    const q = Math.floor(oIdx / 12); // 12 orbiting quills!
    const k = oIdx % 12;
    const ku = k / 11;
    const qAng = (q / 12) * Math.PI * 2;
    return {
      name: `PeacockOrbitQuill_${q}_${k}`,
      isExteriorArmor: false,
      geoKind: 'armorWingFin',
      matKey: k === 11 ? 'opticCyan' : k >= 8 ? 'hydraulicBrass' : k % 2 === 0 ? 'oceanicCobalt' : 'dragonEmerald',
      baseScale: [0.24, 0.32, 0.26],
      truckPos: [((q - 5.5) / 5.5) * 0.85, 1.28 + ku * 0.32, -0.92 - ku * 1.35],
      truckRot: [0.24, 0, 0],
      mechaPos: [Math.cos(qAng) * (1.58 + ku * 0.42), 3.72 + Math.sin(qAng) * (1.58 + ku * 0.42), -0.32],
      mechaRot: [0, 0, qAng - Math.PI * 0.5],
      window: [0.34, 0.96],
      hingeArc: [0, 0.24, -0.20],
      beastAnim: { gait, role: 'tail', side: 0, limbIndex: 0, segU: ku, pivot: [0, 1.28, -0.92] },
      limbBinding: 'torso',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580): Slender High-Stepping Avian Tarsus -> 68%-Ratio Imperial Dancer-Sage Greaves (zero wheels!)
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const sTag = side < 0 ? 'L' : 'R';
    const idx = Math.floor(i / 2); // 0..289
    const u = idx / 289;
    const ringAng = (idx % 8) * (Math.PI * 0.25);
    const isTalon = idx >= 242;
    const isAnkleRing = idx >= 242 && idx < 258;
    const shaftU = isTalon ? 1 : idx / 241;

    return {
      name: `PeacockImperialGreave_${sTag}_${idx}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isAnkleRing ? 'armorPlateBoot' : isTalon ? 'clawToeSegment' : idx % 3 === 0 ? 'armorPlateShin' : 'chassisRailBeam',
      matKey: isTalon || idx % 6 === 0 ? 'hydraulicBrass' : idx % 3 === 0 ? 'ivoryWhiteClearcoat' : 'oceanicCobalt',
      baseScale: [0.32, 0.38, 0.34],
      truckPos: [
        side * (0.38 + (isAnkleRing ? Math.cos(ringAng) * 0.10 : isTalon ? ((idx % 4) - 1.5) * 0.07 : Math.cos(ringAng) * 0.10)),
        isAnkleRing ? 0.20 + ((idx - 242) / 15) * 0.10 : isTalon ? 0.16 : 1.24 - shaftU * 1.02,
        isAnkleRing ? -0.05 + Math.sin(ringAng) * 0.10 : isTalon ? 0.14 + (idx % 2 === 0 ? 0.24 : -0.18) : -0.05 + Math.sin(ringAng) * 0.10,
      ],
      truckRot: [0, 0, 0],
      mechaPos: [
        side * 0.58 + (isAnkleRing ? Math.cos(ringAng) * 0.16 : isTalon ? ((idx % 3) - 1) * 0.08 : Math.cos(ringAng) * 0.18),
        isAnkleRing ? 0.24 + ((idx - 242) / 15) * 0.14 : isTalon ? 0.18 + (idx % 2) * 0.04 : 2.84 - shaftU * 2.58,
        isAnkleRing ? 0.02 + Math.sin(ringAng) * 0.16 : isTalon ? 0.22 + (idx % 2 === 0 ? 0.20 : -0.14) : Math.sin(ringAng) * 0.18,
      ],
      mechaRot: [0, 0, 0],
      window: [0.18, 0.80],
      hingeArc: [side * 0.14, 0.16, -0.12],
      beastAnim: { gait, role: 'leg', side, limbIndex: 0, segU: u, pivot: [side * 0.38, 1.24, -0.05] },
      limbBinding: idx < 136 ? (side < 0 ? 'leg_l' : 'leg_r') : side < 0 ? 'shin_l' : 'shin_r',
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280): Fan-Shaped Spatulate Peacock Crown Aigrette -> Imperial Crowned Sage Helm
  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..139
    const u = idx / 139;
    const isAigretteCrest = idx >= 76;
    const isBeak = idx < 10;
    const crestAng = ((idx - 76) / 63) * (Math.PI * 0.42);

    return {
      name: `PeacockCrownAigretteHelm_${i}`,
      isExteriorArmor: true,
      geoKind: isAigretteCrest ? 'cybertronianEarFin' : isBeak ? 'pointedKneeSpire' : 'helmetDome',
      matKey: idx >= 137 ? 'opticCyan' : isAigretteCrest || isBeak ? 'hydraulicBrass' : idx % 2 === 0 ? 'oceanicCobalt' : 'ivoryWhiteClearcoat',
      baseScale: [0.30, 0.34, 0.32],
      truckPos: [
        isAigretteCrest ? side * Math.sin(crestAng) * 0.42 : side * (isBeak ? 0.04 : 0.12 + Math.sin(u * Math.PI) * 0.16),
        isAigretteCrest ? 3.12 + Math.cos(crestAng) * 0.48 : 2.98 + (isBeak ? -0.04 : u * 0.18),
        isAigretteCrest ? 0.82 - crestAng * 0.18 : 0.92 + (isBeak ? 0.28 : 0),
      ],
      truckRot: [0, side * 0.14, -side * (isAigretteCrest ? crestAng : 0)],
      mechaPos: [
        isAigretteCrest ? side * Math.sin(crestAng) * 0.48 : side * (0.12 + Math.sin(u * Math.PI) * 0.20),
        isAigretteCrest ? 5.38 + Math.cos(crestAng) * 0.56 : 4.94 + u * 0.48,
        0.10 + (isBeak ? 0.28 : 0),
      ],
      mechaRot: [0, side * 0.16, -side * (isAigretteCrest ? crestAng : 0)],
      window: [0.58, 0.99],
      hingeArc: [side * 0.14, 0.22, 0.10],
      beastAnim: { gait, role: 'head', side, limbIndex: 0, segU: u, pivot: [0, 2.98, 0.92] },
      limbBinding: 'head',
    };
  });

  return col.finalize();
}

export function buildIconicFourAnimal2480Blueprints(id: IconicFourAnimalId): FullForgePartBlueprint[] {
  switch (id) {
    case 'b_lion':
      return buildLion2480();
    case 'b_elephant':
      return buildElephant2480();
    case 'b_shark':
      return buildShark2480();
    case 'b_peacock':
      return buildPeacock2480();
  }
}
