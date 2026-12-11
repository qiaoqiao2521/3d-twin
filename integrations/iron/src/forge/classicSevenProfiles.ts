/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CybertronCharacterId } from './forgeCharacters';
import {
  SIGNATURE_GROUPS,
  type PartKinematicsSpec,
  type SignatureGroupMeta,
  clamp01,
  rotateVec3AroundAxis,
  smoothstep,
} from './forgeKinematics';
import {
  JURASSIC_10_SIGNATURE_GROUPS,
  isJurassicTenCharacter,
} from './jurassicTenProfiles';
import {
  MAMMAL_7_SIGNATURE_GROUPS,
  isMammalSevenCharacter,
} from './mammalSevenProfiles';
import {
  ARTHROPOD_8_SIGNATURE_GROUPS,
  isArthropodAvianMarineCharacter,
} from './arthropodAvianMarineProfiles';
import {
  ICONIC_FOUR_SIGNATURE_GROUPS,
  isIconicFourAnimalCharacter,
} from './iconicFourAnimalsBlueprints';
import {
  DEEP_SEA_FIVE_SIGNATURE_GROUPS,
  isDeepSeaFiveCharacter,
} from './deepSeaFiveBlueprints';
import {
  ABYSSAL_PACK_FIVE_SIGNATURE_GROUPS,
  isAbyssalPackFiveCharacter,
} from './deepSeaAbyssalPack';
import {
  INSECT_FIVE_SIGNATURE_GROUPS,
  isInsectFiveCharacter,
} from './insectFiveBlueprints';
import {
  SHANHAIJING_MYTHIC_SIGNATURE_GROUPS,
} from './shanhaijingMythicProfiles';
import { isShanhaijingMythicCharacter } from './shanhaijingMythicBlueprints';
import { VANGUARD_LEGEND_SIGNATURE_GROUPS } from './vanguardLegendProfiles';
import { isVanguardLegendCharacter } from './vanguardLegendBlueprints';
import { XENO_ANOMALY_SIGNATURE_GROUPS } from './xenoAnomalyProfiles';
import { isXenoAnomalyCharacter } from './xenoAnomalyBlueprints';
import { ELDRITCH_CTHULHU_SIGNATURE_GROUPS } from './eldritchCthulhuProfiles';
import { isEldritchCthulhuCharacter } from './eldritchCthulhuBlueprints';
import { UNINDEXED_PARADOX_SIGNATURE_GROUPS } from './unindexedParadoxProfiles';
import { isUnindexedParadoxCharacter } from './unindexedParadoxBlueprints';
import {
  WILD_FIVE_SIGNATURE_GROUPS,
  isWildFiveAnimalCharacter,
} from './wildFiveAnimalsBlueprints';
import {
  NIGHTMARE_HORROR_SIGNATURE_GROUPS,
  isNightmareHorrorCharacter,
} from './nightmareHorrorBlueprints';

export type ClassicSevenCharacterId =
  | 'optimus'
  | 'bumblebee'
  | 'superion'
  | 'devastator'
  | 'spider'
  | 'grimlock'
  | 'skydragon';

export const CLASSIC_SEVEN_IDS: readonly ClassicSevenCharacterId[] = [
  'optimus',
  'bumblebee',
  'superion',
  'devastator',
  'spider',
  'grimlock',
  'skydragon',
] as const;

export function isClassicSevenCharacter(
  charId: CybertronCharacterId
): charId is ClassicSevenCharacterId {
  return (
    charId === 'optimus' ||
    charId === 'bumblebee' ||
    charId === 'superion' ||
    charId === 'devastator' ||
    charId === 'spider' ||
    charId === 'grimlock' ||
    charId === 'skydragon'
  );
}

/**
 * Bespoke 6 Isomorphic Conservation X-Ray Labels for all 7 Classic Main-Battle Characters.
 * Every label matches the user specification character-for-character and maps 1:1 to that
 * character's conserved sub-assembly group.
 */
export const CLASSIC_7_SIGNATURE_GROUPS: Record<ClassicSevenCharacterId, SignatureGroupMeta[]> = {
  optimus: [
    {
      id: 'windshield_matrix',
      shortLabel: '车窗成胸·星核',
      mappingTitle: '铰链遮阳眉 + 防弹双胸窗 → 统帅倒三角胸甲与反向旋转领导模块星核 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '格栅成腹·护腰',
      mappingTitle: '18竖条镀铬进气格栅 + 长头机盖 → 收紧蜂腰液压腹肌群与护腰装甲 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '烟囱立肩·五指',
      mappingTitle: '双侧镀铬高烟囱 + 长头翼子板 → 14°斜扬重装双肩与左臂曲肘护腰铁拳 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '前轮收胯·碟刹',
      mappingTitle: '前转向轮 + 通风碟刹卡钳沿摆臂旋转 → 收纳进髋胯两侧护甲内腔 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '后桥劈腿·双轮',
      mappingTitle: '后车架纵劈立起 + 180°腰部回旋 + 并装双胎 → 12°外撇稳踏重甲双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '统帅头雕·热能剑',
      mappingTitle: '横向闭合银色战斗面罩头雕 + 右手斜提4米炙热双刃能量重剑 (280件)',
    },
  ],

  bumblebee: [
    {
      id: 'windshield_matrix',
      shortLabel: '车头折胸·蜂核',
      mappingTitle: '超低趴宽体轿跑车头下折收紧 → 流线蜂巢胸甲与脉冲蜂核 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '车门斜展·蜂翼',
      mappingTitle: '双扇无框超跑车门向背后45°斜上弹开 → 高频微颤蜜蜂双翼与灵巧腰腹 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '前轮贴肩·拳套',
      mappingTitle: '宽体前轮外翻贴合双肩 + 轻量级拳击抱架双臂护于下颌两侧 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '尾翼裂刃·护胫',
      mappingTitle: '随速偏转主动升降尾翼与扩散器裂解 → 弹性半蹲小腿裂刃护胫 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '后轮收踝·滑轮',
      mappingTitle: '后宽胎收入脚踝化作战术滑轮马刺 + 前后摇闪步法弹簧双腿 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '蜂瞳面罩·手炮',
      mappingTitle: '落下式六边形蜂巢光学战斗面罩头雕 + 紧凑型腕部蛰刺手炮 (280件)',
    },
  ],

  superion: [
    {
      id: 'windshield_matrix',
      shortLabel: '机首折胸·座舱',
      mappingTitle: '超音速尖锥雷达罩与金膜座舱向后反折 → 空战统领核心胸甲 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '进气道立肩·导弹出舱',
      mappingTitle: '双侧矩形超音速进气道竖立双肩 → 多联装微露红头空空导弹巢 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '主翼逆展·飞翼',
      mappingTitle: '可变后掠三角主翼背后倒V字霸气扇展 + 胸前交叉环抱双臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '垂尾化刃·双剑',
      mappingTitle: '双外倾垂直尾翼解构重组 → 背部倒V副翼与双腕超音速空战剑刃 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '尾喷化靴·浮空',
      mappingTitle: '收缩矢量尾喷口化作离地1.5米悬浮战靴 · 一腿微屈提膝一腿修长绷直 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '飞行目镜·机炮',
      mappingTitle: '高空统领飞行护目镜头雕 + 机腹多管旋转航炮吊舱 (280件)',
    },
  ],

  devastator: [
    {
      id: 'windshield_matrix',
      shortLabel: '推土铲扣胸·重甲',
      mappingTitle: '黑黄警示斜纹巨型推土铲横向扣死 → 1.8倍宽前倾巨神兵重型胸甲 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '履带立柱·巨腿',
      mappingTitle: '超宽钢制工程履带垂直折叠砸地 → 石柱般超宽深蹲承重巨腿 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '挖斗化爪·右臂',
      mappingTitle: '巨型液压挖掘机大臂与锯齿铲斗 → 超长下垂几乎擦地的右臂撕裂巨爪 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '吊臂折炮·过肩',
      mappingTitle: '重型桁架起重机吊臂向前折叠锁死 → 狂派攻城过肩重型轨道巨炮 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '滚筒化锤·左腕',
      mappingTitle: '左臂高举持续旋转的水泥搅拌滚筒重锤 + 自卸重卡宽体骨盆基座 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '红目重工盔·震地',
      mappingTitle: '车顶旋转黄色工程爆闪灯 + 驼背前探猩红目镜重工头盔与震地核心 (280件)',
    },
  ],

  spider: [
    {
      id: 'windshield_matrix',
      shortLabel: '蛛腹裂甲·蜂腰',
      mappingTitle: '微搏动圆润黑金蛛腹裂开包裹 → 紧身暗影胸甲与极致沙漏蜂腰 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '八足扇展·背矛',
      mappingTitle: '8条纤细锋利潜行步足向后背聚拢 → 随呼吸开合的放射状八蛛矛背翼 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '螯肢化刃·双匕',
      mappingTitle: '剧毒金螯肢化作双短匕 · 一手妖娆轻抚唇边、一手斜伸剧毒利爪 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '八目阵列·妖盔',
      mappingTitle: '闪烁8颗猩红复眼头胸甲 → 魅影妖姬皇冠头雕与复眼光学阵列 (360件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '纺器化锚·钩爪',
      mappingTitle: '尾部喷射激光蛛丝纺绩器 → 腕部倒挂回旋钩爪锚与毒液脉冲器 (280件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '踮足毒刺·高跟',
      mappingTitle: '反关节修长机械美腿 + 高高踮起半悬浮优雅站姿的毒刺细高跟 (580件)',
    },
  ],

  grimlock: [
    {
      id: 'windshield_matrix',
      shortLabel: '暴龙巨首·右臂炮',
      mappingTitle: '整颗咆哮机械霸王龙巨首沿滑轨移至右臂 → 上下颚开合蓄力的右臂重型等离子巨炮 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '龙尾劈展·左钳剑',
      mappingTitle: '粗长平衡摆动龙尾螺旋劈开收纳左腕 → 高速旋转的左臂钳刃剑盾 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '龙背棘甲·胸腹',
      mappingTitle: '脊柱90°垂直立起 + 锯齿背板向两侧裂开 → 侧身霸主鎏金胸腹重甲 (480件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '强健后肢·反曲腿',
      mappingTitle: '震地双足重踏暴龙后肢 → 肌肉感爆棚的反关节兽足霸主双腿 (580件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '肋架外翻·肩盾',
      mappingTitle: '机械恐龙粗壮肋骨护架与微动小前爪外翻 → 非对称宽大龙肋肩盾 (360件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '皇冠暴君盔·热息',
      mappingTitle: '金色皇冠机器恐龙暴君头雕 + 口内电弧热息等离子核心 (280件)',
    },
  ],

  skydragon: [
    {
      id: 'windshield_matrix',
      shortLabel: '龙首盘肩·吐息炮',
      mappingTitle: '东方神龙威严龙头落定盘踞右肩之上 → 持续喷吐电弧云息的游龙肩炮 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '龙脊环身·护体龙',
      mappingTitle: '百节金鳞神龙躯干与长尾 → 呈活体S型螺旋环绕悬浮在机甲周身护体 (420件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '龙爪化铠·四肢',
      mappingTitle: '踏电弧虚空抓握四龙爪盘绕收紧 → 双足凌空虚踏不沾地的修长金甲武神四肢 (580件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '龙须化冠·战神盔',
      mappingTitle: '随风飘逸金属长龙须向上聚拢 → 凌空飞仙长翎金冠战神头雕 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '龙角分刃·雷霆戟',
      mappingTitle: '分叉神龙金角裂解延展 → 双手分持的双柄方天雷霆长戟与云肩甲 (480件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '龙珠悬心·反应炉',
      mappingTitle: '龙口所衔旋转雷霆龙珠移驻胸前 → 悬浮发光的天枢龙珠反应炉核心 (280件)',
    },
  ],
};

export function getCharacterSignatureGroups(
  charId: CybertronCharacterId
): SignatureGroupMeta[] {
  if (isClassicSevenCharacter(charId)) {
    return CLASSIC_7_SIGNATURE_GROUPS[charId];
  }
  if (isJurassicTenCharacter(charId)) {
    return JURASSIC_10_SIGNATURE_GROUPS[charId];
  }
  if (isMammalSevenCharacter(charId)) {
    return MAMMAL_7_SIGNATURE_GROUPS[charId];
  }
  if (isArthropodAvianMarineCharacter(charId)) {
    return ARTHROPOD_8_SIGNATURE_GROUPS[charId];
  }
  if (isIconicFourAnimalCharacter(charId)) {
    return ICONIC_FOUR_SIGNATURE_GROUPS[charId];
  }
  if (isDeepSeaFiveCharacter(charId)) {
    return DEEP_SEA_FIVE_SIGNATURE_GROUPS[charId];
  }
  if (isAbyssalPackFiveCharacter(charId)) {
    return ABYSSAL_PACK_FIVE_SIGNATURE_GROUPS[charId];
  }
  if (isInsectFiveCharacter(charId)) {
    return INSECT_FIVE_SIGNATURE_GROUPS[charId];
  }
  if (isShanhaijingMythicCharacter(charId)) {
    return SHANHAIJING_MYTHIC_SIGNATURE_GROUPS[charId];
  }
  if (isVanguardLegendCharacter(charId)) {
    return VANGUARD_LEGEND_SIGNATURE_GROUPS[charId];
  }
  if (isXenoAnomalyCharacter(charId)) {
    return XENO_ANOMALY_SIGNATURE_GROUPS[charId];
  }
  if (isEldritchCthulhuCharacter(charId)) {
    return ELDRITCH_CTHULHU_SIGNATURE_GROUPS[charId];
  }
  if (isUnindexedParadoxCharacter(charId)) {
    return UNINDEXED_PARADOX_SIGNATURE_GROUPS[charId];
  }
  if (isWildFiveAnimalCharacter(charId)) {
    return WILD_FIVE_SIGNATURE_GROUPS[charId];
  }
  if (isNightmareHorrorCharacter(charId)) {
    return NIGHTMARE_HORROR_SIGNATURE_GROUPS[charId];
  }
  return SIGNATURE_GROUPS;
}

export interface ClassicWholeRigTrajectoryState {
  active: boolean;
  pivotY: number;
  pivotZ: number;
  liftY: number;
  lateralShiftX: number;
  forwardSurgeZ: number;
  pitchRad: number;
  rollRad: number;
  yawRad: number;
  slamImpactWindow: boolean;
  vortexIntensity01: number;
}

export const DEFAULT_CLASSIC_TRAJECTORY_STATE: ClassicWholeRigTrajectoryState = {
  active: false,
  pivotY: 0,
  pivotZ: 0,
  liftY: 0,
  lateralShiftX: 0,
  forwardSurgeZ: 0,
  pitchRad: 0,
  rollRad: 0,
  yawRad: 0,
  slamImpactWindow: false,
  vortexIntensity01: 0,
};

/**
 * Evaluates the bespoke whole-body transformation stunt trajectory (`p \in (0, 1)`)
 * for each of the 7 Classic characters. Guarantees exact zero residual offset at `p = 0`
 * and `p = 1` (`C^2` smooth boundary) and road clearance (`minWorldY >= 0`).
 */
export function evaluateClassicWholeRigTrajectoryInPlace(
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

  if (!isClassicSevenCharacter(charId) || p <= 0.002 || p >= 0.998) {
    return out;
  }

  const endEnvelope = Math.sin(Math.PI * p);
  const smoothEnd = endEnvelope * endEnvelope;
  out.active = true;

  switch (charId) {
    case 'optimus': {
      // High-speed forward sprint launch -> 360° tucked front somersault ([0.04..0.64]) -> heavy heroic touchdown!
      const flipU = clamp01((p - 0.04) / 0.60);
      const flipEnv = Math.sin(Math.PI * flipU);
      const tuck = smoothstep(0.05, 0.95, flipU);
      out.pivotY = 1.65 + p * 1.35;
      out.pivotZ = -0.15 * (1 - p);
      out.liftY = flipU > 0 && flipU < 1 ? 4.35 * Math.pow(flipEnv, 0.85) : 0;
      out.forwardSurgeZ = 0.95 * Math.sin(Math.PI * clamp01(p / 0.72)) * (1 - smoothstep(0.72, 0.98, p));
      out.pitchRad = flipU > 0 && flipU < 1 ? tuck * Math.PI * 2 : 0;
      out.slamImpactWindow = p >= 0.61 && p <= 0.69;
      return out;
    }

    case 'bumblebee': {
      // Drift lateral slide + single-hand ground-tap dip -> explosive Thomas flare corkscrew spin-jump!
      const driftEnv = Math.sin(Math.PI * clamp01(p / 0.34));
      const jumpU = clamp01((p - 0.16) / 0.72);
      const jumpSin = Math.sin(Math.PI * jumpU);
      const flareSpin = smoothstep(0.06, 0.94, jumpU);
      out.pivotY = 1.25 + p * 1.10;
      out.pivotZ = 0.08 * (1 - p);
      out.lateralShiftX = -0.82 * driftEnv * (1 - smoothstep(0.30, 0.85, p));
      out.liftY = jumpU > 0 && jumpU < 1 ? 2.85 * Math.pow(jumpSin, 0.88) : 0;
      // Thomas flare tilted axis: Simultaneous 360° yaw spin + banked roll flare!
      out.yawRad = jumpU > 0 && jumpU < 1 ? flareSpin * Math.PI * 2 : 0;
      out.rollRad =
        0.34 * driftEnv * (1 - jumpSin) +
        (jumpU > 0 && jumpU < 1 ? Math.sin(flareSpin * Math.PI * 2) * 0.52 * jumpSin : 0);
      out.pitchRad = jumpU > 0 && jumpU < 1 ? -0.32 * jumpSin : 0;
      return out;
    }

    case 'superion': {
      // High-speed supersonic pull-up into +78° vertical Pugachev's Cobra mid-air hover -> airborne levitation!
      const cobraBell = Math.sin(Math.PI * clamp01((p - 0.05) / 0.68));
      const cobraEnv = cobraBell * cobraBell;
      out.pivotY = 2.15 + p * 1.45;
      out.pivotZ = 0;
      out.liftY = 1.65 * cobraEnv;
      out.forwardSurgeZ = -0.65 * cobraEnv; // Aerodynamic air-brake deceleration during Cobra pitch-up!
      out.pitchRad = -1.32 * cobraEnv; // Nose pitches skyward (+75 deg) in mid-air hover
      out.vortexIntensity01 = cobraEnv;
      return out;
    }

    case 'devastator': {
      // Heavy multi-directional hydraulic hoist -> brutal multi-ton vertical combiner ground-slam!
      const hoistEnv = Math.sin(Math.PI * clamp01((p - 0.10) / 0.64));
      const slamDip =
        p > 0.72 && p < 0.94 ? Math.sin(((p - 0.72) / 0.22) * Math.PI) : 0;
      out.pivotY = 1.6 + p * 1.2;
      out.liftY = Math.max(0, 1.48 * Math.pow(hoistEnv, 0.82) - 0.18 * slamDip);
      out.pitchRad = -0.18 * hoistEnv + 0.14 * slamDip;
      out.slamImpactWindow = p >= 0.73 && p <= 0.82;
      return out;
    }

    case 'spider': {
      // Fires skyward laser-silk -> leaps high & flips 180° upside-down inverted spin -> upright tiptoe landing!
      const webU = clamp01((p - 0.06) / 0.84);
      const webSin = Math.sin(Math.PI * webU);
      // Smoothly rolls to PI (180° inverted upside-down!) across mid-transform, then flips back to 2*PI (0) for landing
      const invertSpin = smoothstep(0.08, 0.92, webU);
      out.pivotY = 1.45 + p * 1.25;
      out.pivotZ = 0;
      out.liftY = webU > 0 && webU < 1 ? 3.65 * Math.pow(webSin, 0.80) : 0;
      out.rollRad = webU > 0 && webU < 1 ? invertSpin * Math.PI * 2 : 0;
      out.yawRad = webU > 0 && webU < 1 ? smoothstep(0.12, 0.88, webU) * Math.PI * 2 : 0;
      out.vortexIntensity01 = webSin;
      return out;
    }

    case 'grimlock': {
      // T-Rex rears head roaring skyward -> 90° vertical spinal stand-up + right-shoulder skull rail momentum!
      const rearEnv = Math.sin(Math.PI * clamp01(p / 0.48));
      const railRecoil = Math.sin(Math.PI * clamp01((p - 0.42) / 0.46));
      out.pivotY = 1.75 + p * 1.15;
      out.pivotZ = -0.25 * (1 - p);
      out.liftY = 0.65 * smoothEnd;
      out.pitchRad = -0.58 * rearEnv * (1 - smoothstep(0.45, 0.85, p));
      out.yawRad = -0.24 * railRecoil * railRecoil;
      out.slamImpactWindow = p >= 0.78 && p <= 0.86;
      return out;
    }

    case 'skydragon': {
      // Divine Eastern dragon spirals skyward in a 720° golden energy vortex -> coils into floating war-god!
      const coilU = clamp01((p - 0.03) / 0.92);
      const coilSin = Math.sin(Math.PI * coilU);
      const spinHelix = smoothstep(0.04, 0.96, coilU);
      out.pivotY = 2.05 + p * 1.35;
      out.pivotZ = 0;
      out.liftY = 2.95 * Math.pow(coilSin, 0.85);
      out.yawRad = coilU > 0 && coilU < 1 ? spinHelix * Math.PI * 4 : 0; // 720° ascending dragon vortex!
      out.pitchRad = -0.28 * Math.sin(coilU * Math.PI * 2) * coilSin;
      out.vortexIntensity01 = coilSin;
      return out;
    }
  }
}

export interface ClassicPartLiveScratch {
  pos: [number, number, number];
  rot: [number, number, number];
}

/**
 * Zero-GC per-part live micro-dynamics for the 7 Classic characters in both Alt-Mode (`truckBlend`)
 * and Mecha-Mode (`mechaBlend`). Mutates `io.pos` and `io.rot` strictly in-place.
 */
export function applyClassicPartLiveDynamicsInPlace(
  charId: CybertronCharacterId,
  spec: PartKinematicsSpec,
  progress01: number,
  truckBlend: number,
  mechaBlend: number,
  elapsedSec: number,
  wheelSpinRad: number,
  steerAngleRad: number,
  io: ClassicPartLiveScratch
): void {
  if (!isClassicSevenCharacter(charId)) return;

  const name = spec.name;

  switch (charId) {
    case 'optimus': {
      // Alt-Mode: Heavy tractor air-bag suspension cab breathing & 6-wheel differential steering spin
      if (truckBlend > 0.01) {
        if (spec.spinRole === 'wheel') {
          const sideSign = spec.truckPos[0] < 0 ? -1 : 1;
          // Outer wheel spins faster, inner wheel spins slower during turns (true differential!)
          io.rot[0] += sideSign * steerAngleRad * wheelSpinRad * 0.18 * truckBlend;
        } else if (spec.truckPos[1] > 0.72) {
          const airBagBob =
            (Math.sin(elapsedSec * 2.6) * 0.026 + Math.sin(elapsedSec * 7.4) * 0.006) *
            truckBlend;
          const steerRoll = -steerAngleRad * 0.14 * truckBlend;
          io.pos[1] += airBagBob;
          io.rot[2] += steerRoll;
        }
      }
      // Mecha-Mode: Subtle heat-pulse shimmer along the 4m right-hand Energon Greatsword & guarded left fist poise
      if (mechaBlend > 0.01 && spec.limbBinding === 'forearm_r') {
        io.rot[0] += Math.sin(elapsedSec * 1.8) * 0.025 * mechaBlend;
      }
      return;
    }

    case 'bumblebee': {
      // Alt-Mode: Active speed-deflecting rear spoiler + aggressive drift body roll on steering
      if (truckBlend > 0.01) {
        const speedProxy = clamp01(Math.abs(wheelSpinRad) * 0.05 + 0.65);
        if (name.startsWith('BeeActiveSpoiler_')) {
          io.pos[1] += 0.11 * speedProxy * truckBlend;
          io.rot[0] -= (0.24 * speedProxy + Math.sin(elapsedSec * 4.5) * 0.04) * truckBlend;
        }
        if (spec.spinRole !== 'wheel') {
          // Drift chassis roll & ultra-low downforce squat
          io.rot[2] += steerAngleRad * 0.26 * truckBlend;
          io.pos[1] += Math.sin(elapsedSec * 14.0) * 0.005 * truckBlend;
        }
      }
      // Mecha-Mode: Agile Lightweight Boxer Weaving Stance (rhythmic fore-aft/lateral bob & weave + 45° bee-wing flutter!)
      if (mechaBlend > 0.01) {
        const weaveT = elapsedSec * 4.4;
        const weaveX = Math.sin(weaveT) * 0.11 * mechaBlend;
        const bounceY = -Math.abs(Math.cos(weaveT)) * 0.085 * mechaBlend;
        const rockZ = Math.cos(weaveT) * 0.075 * mechaBlend;
        const bind = spec.limbBinding;

        if (name.startsWith('BeeDoorWing_')) {
          const sideSign = io.pos[0] < 0 ? -1 : 1;
          const flutter = Math.sin(elapsedSec * 38.0 + (sideSign > 0 ? 0.4 : 0)) * 0.085 * mechaBlend;
          io.rot[2] += sideSign * flutter;
          io.rot[1] += sideSign * flutter * 0.55;
        }

        if (bind === 'torso' || bind === 'head' || bind === 'arm_l' || bind === 'forearm_l' || bind === 'arm_r' || bind === 'forearm_r') {
          io.pos[0] += weaveX;
          io.pos[1] += bounceY;
          io.pos[2] += rockZ;
          io.rot[2] -= weaveX * 0.65;
        } else if (bind === 'leg_l' || bind === 'leg_r') {
          io.pos[0] += weaveX * 0.45;
          io.pos[1] += bounceY * 0.55;
        }

        // Rhythmic orthodox boxing guard micro-jabs around the jaw
        if (bind === 'forearm_l' || bind === 'arm_l') {
          const jabFeint = Math.max(0, Math.sin(weaveT * 1.5)) * 0.08 * mechaBlend;
          io.pos[2] += jabFeint;
          io.pos[1] += jabFeint * 0.25;
        } else if (bind === 'forearm_r' || bind === 'arm_r') {
          const guardPulse = Math.max(0, -Math.sin(weaveT * 1.5)) * 0.055 * mechaBlend;
          io.pos[2] += guardPulse;
        }
      }
      return;
    }

    case 'superion': {
      // Alt-Mode: Variable-sweep delta wings + contracting vector afterburner nozzles
      if (truckBlend > 0.01) {
        const sweepWave = (0.5 + 0.5 * Math.sin(elapsedSec * 1.6)) * truckBlend;
        if (name.startsWith('SuperionSweepWing_')) {
          const sideSign = spec.truckPos[0] < 0 ? -1 : 1;
          const pivotX = sideSign * 0.68;
          const pivotZ = 0.45;
          const sweepAng = sideSign * 0.28 * sweepWave;
          const [rx, , rz] = rotateVec3AroundAxis(
            io.pos[0] - pivotX,
            0,
            io.pos[2] - pivotZ,
            0,
            1,
            0,
            sweepAng
          );
          io.pos[0] = pivotX + rx;
          io.pos[2] = pivotZ + rz;
          io.rot[1] += sweepAng;
        } else if (name.startsWith('SuperionVectorNozzle_')) {
          const sideSign = spec.truckPos[0] < 0 ? -1 : 1;
          const cx = sideSign * 0.48;
          const cy = 1.68;
          const contract = 1.0 - 0.14 * (0.5 + 0.5 * Math.sin(elapsedSec * 9.5)) * truckBlend;
          io.pos[0] = cx + (io.pos[0] - cx) * contract;
          io.pos[1] = cy + (io.pos[1] - cy) * contract;
        }
      }
      // Mecha-Mode: Continuous 1.5m+ high-altitude levitation bob (NEVER touches ground!)
      if (mechaBlend > 0.01) {
        const hoverFloat = Math.sin(elapsedSec * 1.75) * 0.11 * mechaBlend;
        io.pos[1] += hoverFloat;
        if (name.startsWith('SuperionSweepWing_')) {
          const sideSign = io.pos[0] < 0 ? -1 : 1;
          io.rot[2] += sideSign * Math.sin(elapsedSec * 1.75) * 0.035 * mechaBlend;
        }
      }
      return;
    }

    case 'devastator': {
      // Alt-Mode: Heavy track vibration + alternating hydraulic excavator digging & crane boom swing + rotating rooftop beacon
      if (truckBlend > 0.01) {
        const rumbleY = Math.sin(elapsedSec * 34.0 + spec.id * 0.7) * 0.012 * truckBlend;
        io.pos[1] = Math.max(0.04, io.pos[1] + rumbleY);

        if (name.startsWith('DevExcavatorArm_')) {
          const digAng = Math.sin(elapsedSec * 2.4) * 0.28 * truckBlend;
          const [dx, dy, dz] = rotateVec3AroundAxis(
            io.pos[0] - 0.72,
            io.pos[1] - 1.45,
            io.pos[2] - 0.15,
            1,
            0,
            0,
            digAng
          );
          io.pos[0] = 0.72 + dx;
          io.pos[1] = Math.max(0.18, 1.45 + dy);
          io.pos[2] = 0.15 + dz;
          io.rot[0] += digAng;
        } else if (name.startsWith('DevCraneBoom_') || name === 'DevCraneSiegeCannonBarrel') {
          // Out-of-phase alternating crane swing!
          const luffAng = Math.cos(elapsedSec * 2.4) * 0.22 * truckBlend;
          const [dx, dy, dz] = rotateVec3AroundAxis(
            io.pos[0] + 0.72,
            io.pos[1] - 1.52,
            io.pos[2] + 0.25,
            1,
            0.35,
            0,
            luffAng
          );
          io.pos[0] = -0.72 + dx;
          io.pos[1] = Math.max(0.25, 1.52 + dy);
          io.pos[2] = -0.25 + dz;
          io.rot[0] += luffAng;
        } else if (name.startsWith('DevAmberBeacon_') || name.startsWith('DevastatorStrobeBeacon_')) {
          io.rot[1] += elapsedSec * 9.5 * truckBlend;
        }
      }

      // Mecha-Mode: Rotating left-arm Mixmaster concrete drum warhammer + menacing right-arm excavator claw flex
      if (mechaBlend > 0.01) {
        if (name.startsWith('DevMixerDrum_')) {
          // Spin drum barrel around left-hand warhammer axis (-1.92, 4.58, 0.72)
          const spin = elapsedSec * 3.6 * mechaBlend;
          const [dx, dy, dz] = rotateVec3AroundAxis(
            io.pos[0] - -1.92,
            io.pos[1] - 4.58,
            io.pos[2] - 0.72,
            0,
            0,
            1,
            spin
          );
          io.pos[0] = -1.92 + dx;
          io.pos[1] = 4.58 + dy;
          io.pos[2] = 0.72 + dz;
          io.rot[2] += spin;
        } else if (name.startsWith('DevBucketClaw_') || name.startsWith('DevRipperClaw_')) {
          const clawScrape = Math.sin(elapsedSec * 2.1) * 0.06 * mechaBlend;
          io.pos[2] += clawScrape;
          io.rot[0] += clawScrape * 1.8;
        }
      }
      return;
    }

    case 'spider': {
      // Alt-Mode: Subtle organic-mechanical pulsing of obsidian-gold abdomen + 8 compound eye flicker
      if (truckBlend > 0.01 && name.startsWith('SpiderAbdomenShell_')) {
        const pulse = 1.0 + Math.sin(elapsedSec * 3.6) * 0.048 * truckBlend;
        io.pos[0] *= pulse;
        io.pos[1] = 1.08 + (io.pos[1] - 1.08) * pulse;
      }
      // Mecha-Mode: Tiptoe semi-hover poise + 8 radial dorsal spider-spears rhythmically fanning open & shut!
      if (mechaBlend > 0.01) {
        const poiseHover = Math.sin(elapsedSec * 2.1) * 0.055 * mechaBlend;
        io.pos[1] += poiseHover;
        if (name.startsWith('SpiderDorsalSpear_')) {
          const sideSign = io.pos[0] < 0 ? -1 : 1;
          const fanBreath = Math.sin(elapsedSec * 1.85) * 0.11 * mechaBlend;
          const [dx, dy, dz] = rotateVec3AroundAxis(
            io.pos[0] - sideSign * 0.24,
            io.pos[1] - 4.15,
            io.pos[2] - -0.36,
            0,
            0,
            1,
            -sideSign * fanBreath
          );
          io.pos[0] = sideSign * 0.24 + dx;
          io.pos[1] = 4.15 + dy;
          io.pos[2] = -0.36 + dz;
          io.rot[2] -= sideSign * fanBreath;
        }
      }
      return;
    }

    case 'grimlock': {
      // Alt-Mode: Twitching tiny T-Rex foreclaws + ground-tremor roar jaw snap
      if (truckBlend > 0.01 && name.startsWith('RexTinyForeclaw_')) {
        io.rot[0] += Math.sin(elapsedSec * 7.5 + spec.id) * 0.18 * truckBlend;
      }
      // Mecha-Mode: Asymmetric Right-Arm T-Rex Skull Cannon jaws roaring open/shut + Left-Arm Tail Pincer rotating!
      if (mechaBlend > 0.01) {
        if (name.startsWith('RexLowerJawCannon_')) {
          const roarOpen = (0.20 + 0.80 * Math.abs(Math.sin(elapsedSec * 2.4))) * 0.26 * mechaBlend;
          io.pos[1] -= roarOpen * 0.55;
          io.rot[0] += roarOpen;
        } else if (name.startsWith('RexUpperSkullCannon_')) {
          const roarLift = (0.20 + 0.80 * Math.abs(Math.sin(elapsedSec * 2.4))) * 0.09 * mechaBlend;
          io.pos[1] += roarLift * 0.35;
          io.rot[0] -= roarLift * 0.5;
        } else if (name.startsWith('RexTailPincerBlade_')) {
          const sideBlade = spec.id % 2 === 0 ? -1 : 1;
          const pincerSnap = Math.sin(elapsedSec * 4.8) * 0.16 * sideBlade * mechaBlend;
          io.rot[1] += pincerSnap;
          io.pos[0] += pincerSnap * 0.12;
        }
      }
      return;
    }

    case 'skydragon': {
      // Alt-Mode: 100-segment Eastern divine dragon 3D sinusoidal cloud-wave (lateral X + vertical Y crest!)
      if (truckBlend > 0.01) {
        const zNorm = clamp01((3.2 - spec.truckPos[2]) / 6.8); // 0 at dragon snout -> 1 at tail tip
        const wavePhase = elapsedSec * 4.2 - zNorm * Math.PI * 3.2;
        const vertWave = Math.sin(wavePhase) * (0.16 + zNorm * 0.28) * truckBlend;
        const latWave = Math.cos(wavePhase * 0.85) * (0.10 + zNorm * 0.26) * truckBlend;
        io.pos[1] += vertWave;
        io.pos[0] += latWave;
        io.rot[0] += Math.cos(wavePhase) * 0.18 * truckBlend;
        io.rot[1] -= Math.sin(wavePhase * 0.85) * 0.20 * truckBlend;

        if (name.startsWith('DragonWhisker_')) {
          io.pos[0] += Math.sin(elapsedSec * 6.2 + spec.id * 0.4) * 0.08 * truckBlend;
          io.pos[1] += Math.cos(elapsedSec * 5.4 + spec.id * 0.3) * 0.06 * truckBlend;
        } else if (name.startsWith('DragonThunderPearl_')) {
          io.rot[1] += elapsedSec * 4.5 * truckBlend;
          io.rot[2] -= elapsedSec * 3.2 * truckBlend;
        }
      }

      // Mecha-Mode: Airborne Celestial Levitation + Living S-Coiled Dragon Spine undulating around body + Spinning Chest Pearl!
      if (mechaBlend > 0.01) {
        const xianFloat = Math.sin(elapsedSec * 1.9) * 0.10 * mechaBlend;
        io.pos[1] += xianFloat;

        if (name.startsWith('DragonLivingCoilSeg_')) {
          const segPhase = elapsedSec * 2.8 - (spec.id % 120) * 0.08;
          const coilOrbit = elapsedSec * 0.55 * mechaBlend;
          const [ox, , oz] = rotateVec3AroundAxis(io.pos[0], 0, io.pos[2], 0, 1, 0, Math.sin(coilOrbit) * 0.18);
          io.pos[0] = ox + Math.cos(segPhase) * 0.065 * mechaBlend;
          io.pos[2] = oz + Math.sin(segPhase) * 0.065 * mechaBlend;
          io.pos[1] += Math.sin(segPhase * 1.2) * 0.075 * mechaBlend;
        } else if (name.startsWith('DragonShoulderHeadJaw_')) {
          const breathOpen = (0.25 + 0.75 * Math.abs(Math.sin(elapsedSec * 2.2))) * 0.18 * mechaBlend;
          io.pos[1] -= breathOpen * 0.35;
          io.rot[0] += breathOpen;
        } else if (name.startsWith('DragonThunderPearl_')) {
          io.rot[1] += elapsedSec * 4.2 * mechaBlend;
          io.rot[2] -= elapsedSec * 3.1 * mechaBlend;
        }
      }
      return;
    }
  }
}

export function formatClassicTransformPhaseReadout(
  charId: CybertronCharacterId,
  p: number
): string | null {
  if (!isClassicSevenCharacter(charId)) return null;

  switch (charId) {
    case 'optimus':
      if (p <= 0.002) return '重卡气囊悬架巡航 · 双烟囱火星与六轮差速滚动 (2,480件守恒)';
      if (p >= 0.998) return '统帅倒三角英雄站姿 · 右提4米热能剑 · 左拳曲肘护腰';
      if (p < 0.35) return '专属变形 I · 极速前冲腾空 360° 团身前空翻解锁外甲';
      if (p < 0.72) return '专属变形 II · 后车架纵劈双腿 + 标志性腰部 180° 机械回旋';
      return '专属变形 III · 长头劈双臂烟囱立肩 · 银色战斗面罩横向咔嚓合拢';

    case 'bumblebee':
      if (p <= 0.002) return '超低趴宽体肌肉超跑 · 主动升降尾翼与蓝色氮气回火';
      if (p >= 0.998) return '轻量级拳击手摇闪架势 · 双拳护颌抱架 · 45°蜂翼高频微颤';
      if (p < 0.36) return '专属变形 I · 侧滑漂移单手拍地 · 托马斯全旋腾空跳起';
      if (p < 0.74) return '专属变形 II · 宽体车头下折蜂巢胸甲 · 双门45°斜弹展翼';
      return '专属变形 III · 后轮收踝化滑轮 · 落下六边形蜂巢光学战斗面罩';

    case 'superion':
      if (p <= 0.002) return '可变后掠翼超音速巡航 · 矢量紫蓝马赫环与翼尖涡流线';
      if (p >= 0.998) return '离地1.5米高空抱胸悬浮姿 · 提膝绷足 · 背后倒V巨翼展开';
      if (p < 0.38) return '专属变形 I · 超音速拉升垂直眼镜蛇机动悬停';
      if (p < 0.75) return '专属变形 II · 机首反折座舱胸甲 · 进气道竖立双肩微露导弹';
      return '专属变形 III · 矢量尾喷化悬浮战靴 · 双臂环抱胸前高空统领定姿';

    case 'devastator':
      if (p <= 0.002) return '超宽钢履带震动推进 · 挖斗与吊臂交替做工 · 工程爆闪灯旋转';
      if (p >= 0.998) return '1.8倍宽前倾重锤霸体 · 右拖锯齿挖斗爪 · 左举旋转滚筒重锤';
      if (p < 0.38) return '专属变形 I · 多向重型液压抬升 · 黑黄警示装甲解锁';
      if (p < 0.78) return '专属变形 II · 宽体履带垂直折柱重砸地面震起气浪';
      return '专属变形 III · 推土铲横向扣死胸甲 · 起重吊臂折叠锁定过肩重炮';

    case 'spider':
      if (p <= 0.002) return '八足四拍交替潜行步态 · 黑金蛛腹微搏动 · 尾部激光蛛丝';
      if (p >= 0.998) return '魅影妖姬踮足高跟半悬浮 · 轻抚唇边+斜伸毒爪 · 八蛛矛开合';
      if (p < 0.38) return '专属变形 I · 尾部朝天喷射激光蛛丝 · 借力腾空倒挂旋转180°';
      if (p < 0.76) return '专属变形 II · 黑金蛛腹裂开包裹成极致沙漏蜂腰胸甲';
      return '专属变形 III · 8根修长蛛矛放射弹开 · 翻转优雅踮起毒刺高跟落地';

    case 'grimlock':
      if (p <= 0.002) return '双足震地重踏步态 · 巨首咆哮电弧闪动 · 粗长龙尾摆动平衡';
      if (p >= 0.998) return '非对称霸主侧身姿 · 整颗暴龙巨首化右臂炮 · 龙尾劈展左钳剑';
      if (p < 0.36) return '专属变形 I · 机械霸王龙昂首朝天怒吼 · 背棘装甲解锁';
      if (p < 0.76) return '专属变形 II · 脊柱90°垂直立起 · 整颗龙首沿右肩滑轨移驻右臂';
      return '专属变形 III · 粗长龙尾螺旋劈展左腕钳剑 · 皇冠暴君盔霸气锁定';

    case 'skydragon':
      if (p <= 0.002) return '百节金鳞神龙三维正弦云浪游动 · 龙须飘逸 · 口衔雷霆龙珠';
      if (p >= 0.998) return '凌空飞仙武神姿 · 龙首盘右肩 · 活体S龙脊环身 · 双执雷霆战戟';
      if (p < 0.38) return '专属变形 I · 东方神龙腾空盘旋卷起720°金色能量风暴';
      if (p < 0.76) return '专属变形 II · 百节修长龙躯层层盘绕收紧化作凌空金甲四肢';
      return '专属变形 III · 威严龙首落定右肩 · 龙角分双戟 · 雷霆龙珠悬心归位';
  }
}
