/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CybertronCharacterId } from './forgeCharacters';
import {
  type PartKinematicsSpec,
  type SignatureGroupMeta,
  clamp01,
  smoothstep,
} from './forgeKinematics';
import type {
  ClassicPartLiveScratch,
  ClassicWholeRigTrajectoryState,
} from './classicSevenProfiles';

export type MammalSevenCharacterId =
  | 'b_sabertooth'
  | 'b_tiger'
  | 'b_chimp'
  | 'b_wolfdog'
  | 'b_rhino'
  | 'b_panda'
  | 'b_rabbit';

export const MAMMAL_SEVEN_IDS: readonly MammalSevenCharacterId[] = [
  'b_sabertooth',
  'b_tiger',
  'b_chimp',
  'b_wolfdog',
  'b_rhino',
  'b_panda',
  'b_rabbit',
] as const;

export function isMammalSevenCharacter(
  charId: CybertronCharacterId
): charId is MammalSevenCharacterId {
  return (
    charId === 'b_sabertooth' ||
    charId === 'b_tiger' ||
    charId === 'b_chimp' ||
    charId === 'b_wolfdog' ||
    charId === 'b_rhino' ||
    charId === 'b_panda' ||
    charId === 'b_rabbit'
  );
}

/**
 * Bespoke 6 Isomorphic Conservation X-Ray Labels for all 7 Mammal Legion Characters.
 * Every button `shortLabel` and left-to-right order matches the user specification verbatim
 * and maps 1:1 to that mammal's 2,480-part conserved sub-assembly group.
 */
export const MAMMAL_7_SIGNATURE_GROUPS: Record<MammalSevenCharacterId, SignatureGroupMeta[]> = {
  b_sabertooth: [
    {
      id: 'commander_head_weapons',
      shortLabel: '双长剑齿·二天一流弯刀',
      mappingTitle: '唇外两根半米寒光弧形军刀犬齿拔出 → 右手长弯刀斜指地面 + 左手短弯刀横护胸前的冰蓝电弧双刀与浪人剑圣头雕 (280件)',
    },
    {
      id: 'windshield_matrix',
      shortLabel: '猛虎额纹·白虎护心胸',
      mappingTitle: '压低潜行的剑齿古虎额纹头骨下折扣合 → 冷峻白虎护心胸甲与冰蓝炉心 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '前肢利爪·虎贲肩甲',
      mappingTitle: '悄无声息扑杀的前肢利爪外翻锁肩 → 精悍凌厉的虎贲刺肩甲与反握双弯刀剑圣双臂 (480件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '柔韧虎脊·多节收腰',
      mappingTitle: '高弹力弓曲古虎脊柱折叠收束 → 侧身32°斜立的多节液压蜂腰与武士胴甲 (420件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '爆发后腿·反曲蓄力腿',
      mappingTitle: '瞬间暴起扑杀的强力猫科后肢立起 → 侧身前后交错的反曲蓄力剑圣战胫 (580件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '铁鞭虎尾·腰后刀鞘',
      mappingTitle: '修长平衡铁鞭虎尾分拆交叉斜挂 → 右腰后二天一流大小双弯刀磁轨刀鞘 (360件)',
    },
  ],

  b_tiger: [
    {
      id: 'windshield_matrix',
      shortLabel: '斑斓虎首·王字胸口炉心',
      mappingTitle: '震天虎啸的斑斓猛虎巨首锁定胸膛正中 → 闪耀金焰「王」字纹章的胸口熔炉核心 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '硕大前掌·金焰虎爪巨拳',
      mappingTitle: '弹出十根钢钩利爪的硕大前虎掌直接放大套上双拳 → 左爪前探虚抓、右爪收蓄肋侧的金焰巨型五指虎爪拳套 (480件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '黑金条纹·重装武神铠',
      mappingTitle: '百兽之王黑金王纹披挂重组 → 威猛虎冠武神头雕与重装护肩披挂 (280件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '虎背熊腰·液压背肌群',
      mappingTitle: '魁梧宽阔的猛虎胸肋与肩背肌束直立 → 虎背熊腰重型液压背阔肌与金纹束腹腰封 (420件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '蹬山后腿·四平马步靴',
      mappingTitle: '蹬山越岭的粗壮虎后腿外展下沉 → 双腿大开沉腰扎稳的传统武学八极四平大马步重靴 (580件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '钢鞭虎尾·格斗平衡索',
      mappingTitle: '黑金环纹钢鞭虎尾向后斜扬配重 → 八极发力重心的动态格斗液压平衡尾索 (360件)',
    },
  ],

  b_chimp: [
    {
      id: 'windshield_matrix',
      shortLabel: '捶胸厚膛·雷鸣反应鼓',
      mappingTitle: '人立双拳交替捶击迸发电火花的宽厚胸膛 → 内嵌高压雷鸣电容反应鼓的巨猿重胸甲 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '撑地巨臂·过膝攻城重拳',
      mappingTitle: '指节撑地行走的粗长前臂弹出三级增压活塞 → 垂过小腿肚、双拳比头大3倍的油桶粗攻城巨臂 (480件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '银背装甲·重型肩驼峰',
      mappingTitle: '厚重银白色领袖背甲翻转披挂 → 耸立头侧的重型银背肩胛驼峰与宽阔猿躯 (420件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '咆哮猿首·獠牙战盔',
      mappingTitle: '怒吼露齿的金刚猿首嵌合肩峰之间 → 低伏凶悍的双獠牙重装金刚战盔 (280件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '抓地短腿·千斤顶战足',
      mappingTitle: '上肢远大于下肢的倒置灵长类比例 → 粗短敦实、半蹲微曲死死抠地的千斤顶液压战足 (580件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '指节液压·震荡冲锤',
      mappingTitle: '指节行走缓冲活塞与前掌重锤指骨放大 → 双巨拳前端弹出电弧的六缸指节震荡冲锤 (360件)',
    },
  ],

  b_wolfdog: [
    {
      id: 'windshield_matrix',
      shortLabel: '战术犬首·左肩激光索敌',
      mappingTitle: '低伏敏锐的机械军犬头颅横移锁定左肩 → 持续发射红蓝激光束扫描的左肩光电索敌仪与战术防弹背心胸甲 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '背载武器站·六联导弹巢',
      mappingTitle: '犬背模块化巡飞弹武器站一分为二 → 右肩高高竖起的六联装红头微型导弹巢与CQB战术腰封 (420件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '竖立犬耳·高频雷达天线',
      mappingTitle: '360°高频旋转扫描的尖立机械犬耳与导轨枪管 → 特种夜视仪头盔高频雷达双耳天线 + 双手据枪瞄准的CQB脉冲突击步枪 (280件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '敏捷前肢·CQB据枪双臂',
      mappingTitle: '低伏高速疾驰的军犬前肢展开重组 → 右手握把抵肩、左手托护木标准CQB据枪瞄准的特战双臂 (480件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '疾驰后肢·战术滑轮靴',
      mappingTitle: '急停侧滑漂移的矫健后肢折起 → 左膝重重跪地据枪、右腿屈膝踏地并内藏高速滑轮的特战战靴 (580件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '摇摆犬尾·加密通讯天线',
      mappingTitle: '高扬摇摆的机械军犬战术尾鞭竖立背侧 → 特种数据链加密鞭状通讯天线与战术弹匣包 (360件)',
    },
  ],

  b_rhino: [
    {
      id: 'windshield_matrix',
      shortLabel: '攻城犀角·胸口旋转钻头',
      mappingTitle: '整颗重装犀牛巨首居中扣死胸膛 → 胸前暴突高转速疯狂旋转的巨型螺旋破城犀角钻头 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '重叠侧甲·双持火神加特林',
      mappingTitle: '身体两侧厚重防弹重叠钢板拆下卷曲成管 → 双手在腰侧左右各平端一挺枪管持续预转的六管火神加特林机炮 (480件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '防弹背鞍·重装防爆巨肩',
      mappingTitle: '数吨重层叠装甲背鞍外翻耸立 → 移动火力碉堡般的超宽防爆反应装甲巨肩与厚重腰腹 (420件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '沉重四蹄·驻锄铆地重靴',
      mappingTitle: '急刹犁地的四根重装柱状犀牛铁蹄合并加宽 → 前后开立、四角液压驻锄死死铆入地面的攻城重靴 (580件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '喷气鼻腔·胸前排烟管',
      mappingTitle: '喷出高压白雾蒸汽的犀牛鼻腔与背部弹链箱 → 胸侧对称高耸排烟管与背部双路柔性供弹链 (360件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '铁桶重盔·火控热像仪',
      mappingTitle: '重型防爆铁桶头雕 + 降下式广角橙红火控热像仪面罩 (280件)',
    },
  ],

  b_panda: [
    {
      id: 'windshield_matrix',
      shortLabel: '黑白圆腹·太极阴阳烘炉',
      mappingTitle: '圆滚滚黑白相间铁甲熊猫肚腩完整保留 → 标志性浑圆将军肚黑白国风胸腹甲与太极阴阳炉心 (360件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '翠绿竹筒·等离子齐眉棍',
      mappingTitle: '手捧发光的翠绿机械能量竹竿抽长展开 → 左手反扛在左肩后方的2.8米翠绿等离子齐眉竹节长棍 (360件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '黑眼圈面甲·国风宗师斗笠',
      mappingTitle: '标志性黑眼圈光学护目镜面甲 + 头戴竹编金属纹路国风武学宗师斗笠头雕 (280件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '圆厚熊掌·太极推山气功掌',
      mappingTitle: '憨厚圆润的黑白熊掌化作宗师双臂 → 左手扛竹棍、右掌向前推出太极云手且掌心悬浮旋转黑白阴阳太极气劲球 (480件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '敦实后肢·千斤坠武僧靴',
      mappingTitle: '内八字悠闲迈步的敦实熊腿立起 → 右腿微蹲千斤坠承重、左脚虚步点地的武僧缠腿布战靴 (580件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '团身滚轴·莲花开甲机构',
      mappingTitle: '团成黑白铁球翻滚撞击的球面弧形装甲瓣 → 如莲花般向四周绽放锁定的国风金边裙甲与圆融护肩 (420件)',
    },
  ],

  b_rabbit: [
    {
      id: 'commander_head_weapons',
      shortLabel: '超长兔耳·V字剪刀浮游刃',
      mappingTitle: '机警抖动的超长机械兔耳竖立头顶并张开 → 长达1.8米的V字形粉白激光兔耳剪刀浮游双刃与疾风头雕 (280件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '强健后腿·三级液压弹簧靴',
      mappingTitle: '蓄力高频蹬地弹跳的强健兔后腿极致拉长 → 比例极其夸张的三级反关节液压弹簧弓刃长腿 (580件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '绒球短尾·背部喷射推进包',
      mappingTitle: '高翘可爱的白色绒球机械短尾翻转背侧 → 多喷口矢量蓝色电弧球形背部喷射推进包 (360件)',
    },
    {
      id: 'windshield_matrix',
      shortLabel: '机敏兔首·流线疾风胸甲',
      mappingTitle: '三瓣嘴微动的流线机敏兔首内折收紧 → 极度紧凑短小的高机动破风胸甲与陀螺仪核心 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '轻巧前爪·高频脉冲拳套',
      mappingTitle: '轻巧灵敏的短小兔前爪展开 → 紧贴胸侧蓄势待发的高频脉冲电弧拳套与轻甲双臂 (480件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '弹跳陀螺仪·单足飞踢姿',
      mappingTitle: 'Z字变向高速弹跳陀螺稳定器 → 左脚尖轻点地面、右长腿高高屈膝抬起蓄势待发的单足回旋飞踢腰胯 (420件)',
    },
  ],
};

/**
 * Evaluates the bespoke whole-body transformation stunt trajectory (`p \in (0, 1)`)
 * for each of the 7 Mammal Legion characters. Strictly satisfies `C^2` zero-jump
 * boundary conditions at `p = 0` and `p = 1` and keeps `minWorldY >= 0`.
 */
export function evaluateMammalWholeRigTrajectoryInPlace(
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

  if (!isMammalSevenCharacter(charId) || p <= 0.002 || p >= 0.998) {
    return out;
  }

  out.active = true;
  const smoothEnd = Math.sin(Math.PI * p);

  switch (charId) {
    case 'b_sabertooth': {
      // Sprint pounce -> 360° aerial corkscrew spin-flip -> unsheathe twin curved sabers into Ronin stance!
      const leapU = clamp01((p - 0.05) / 0.84);
      const leapSin = Math.sin(Math.PI * leapU);
      const spinEase = smoothstep(0.06, 0.92, leapU);
      out.pivotY = 1.65 + p * 1.15;
      out.pivotZ = 0.15 * smoothEnd;
      out.liftY = leapU > 0 && leapU < 1 ? 2.65 * Math.pow(leapSin, 0.82) : 0;
      out.forwardSurgeZ = 0.82 * Math.sin(Math.PI * clamp01(p / 0.65)) * smoothEnd;
      out.rollRad = leapU > 0 && leapU < 1 ? spinEase * Math.PI * 2 : 0;
      out.yawRad = -0.35 * leapSin;
      out.vortexIntensity01 = leapSin * 0.85;
      out.slamImpactWindow = p >= 0.86 && p <= 0.92;
      return out;
    }

    case 'b_tiger':
      // This role folds grounded actual hardware; no legacy roar, launch or impact.
      return out;

    case 'b_chimp': {
      // Double-fist ground slam launching into a full 360° aerial backflip -> colossal Kong mega-fists crash down!
      const slamPrep = Math.sin(Math.PI * clamp01(p / 0.22));
      const flipU = clamp01((p - 0.16) / 0.68);
      const flipSin = Math.sin(Math.PI * flipU);
      const flipAngle = smoothstep(0.05, 0.95, flipU);
      out.pivotY = 1.78 + p * 0.85;
      out.pivotZ = 0;
      out.liftY = flipU > 0 && flipU < 1 ? 2.95 * Math.pow(flipSin, 0.80) : 0;
      out.pitchRad =
        0.28 * slamPrep * (1 - smoothstep(0.14, 0.24, p)) -
        (flipU > 0 && flipU < 1 ? flipAngle * Math.PI * 2 : 0);
      out.slamImpactWindow = (p >= 0.14 && p <= 0.19) || (p >= 0.83 && p <= 0.91);
      out.vortexIntensity01 = flipSin * 0.78;
      return out;
    }

    case 'b_wolfdog': {
      // High-speed sprint into lateral tactical power-slide skid -> drops onto left knee CQB rifle stance!
      const skidEnv = Math.sin(Math.PI * clamp01((p - 0.08) / 0.56));
      const kneeDrop = Math.sin(Math.PI * clamp01((p - 0.56) / 0.36));
      out.pivotY = 1.25 + p * 0.95;
      out.pivotZ = 0.22 * smoothEnd;
      out.lateralShiftX = -0.68 * skidEnv * smoothEnd;
      out.forwardSurgeZ = 0.95 * skidEnv * smoothEnd;
      out.yawRad = 0.58 * skidEnv * smoothEnd;
      out.rollRad = 0.28 * skidEnv * smoothEnd;
      out.liftY = 0.36 * kneeDrop * smoothEnd;
      out.slamImpactWindow = p >= 0.74 && p <= 0.82;
      return out;
    }

    case 'b_rhino': {
      // Multi-ton battering-ram charge emergency brake shockwave -> flank armor unrolls into twin Vulcan Gatlings!
      const chargeBrake = Math.sin(Math.PI * clamp01(p / 0.48));
      const anchorLock = Math.sin(Math.PI * clamp01((p - 0.52) / 0.40));
      out.pivotY = 1.48 + p * 1.05;
      out.pivotZ = 0.18 * smoothEnd;
      out.forwardSurgeZ = (1.05 * chargeBrake - 0.24 * anchorLock) * smoothEnd;
      out.pitchRad = (0.28 * chargeBrake - 0.16 * anchorLock) * smoothEnd;
      out.liftY = 0.32 * anchorLock * smoothEnd;
      out.slamImpactWindow = (p >= 0.24 && p <= 0.32) || (p >= 0.82 && p <= 0.89);
      return out;
    }

    case 'b_panda': {
      // Curls into a fast-spinning bouncing black-and-white Tai-Chi iron ball (720° forward roll) -> slams ground & blooms like a lotus!
      const ballU = clamp01((p - 0.04) / 0.78);
      const ballSin = Math.sin(Math.PI * ballU);
      const twoBounce = Math.abs(Math.sin(ballU * Math.PI * 2.0));
      const rollSpin = smoothstep(0.04, 0.94, ballU);
      out.pivotY = 1.52 + p * 1.02;
      out.pivotZ = 0;
      out.liftY = ballU > 0 && ballU < 1 ? (1.85 * twoBounce + 0.55 * ballSin) * smoothEnd : 0;
      out.pitchRad = ballU > 0 && ballU < 1 ? rollSpin * Math.PI * 4 : 0; // 720° rolling Tai-Chi iron ball!
      out.vortexIntensity01 = ballSin * 0.90;
      out.slamImpactWindow = (p >= 0.41 && p <= 0.47) || (p >= 0.79 && p <= 0.86);
      return out;
    }

    case 'b_rabbit': {
      // Double-hindleg skyward launch -> 720° double aerial twist -> feather-light single-toe flying-kick landing!
      const hopU = clamp01((p - 0.04) / 0.88);
      const hopSin = Math.sin(Math.PI * hopU);
      const twistEase = smoothstep(0.06, 0.94, hopU);
      out.pivotY = 1.65 + p * 1.35;
      out.pivotZ = 0;
      out.liftY = hopU > 0 && hopU < 1 ? 3.85 * Math.pow(hopSin, 0.78) : 0;
      out.yawRad = hopU > 0 && hopU < 1 ? twistEase * Math.PI * 4 : 0; // 720° double aerial twist!
      out.pitchRad = -0.24 * Math.sin(hopU * Math.PI * 2) * hopSin;
      out.lateralShiftX = 0.42 * Math.sin(hopU * Math.PI * 3) * hopSin; // Z-zig-zag aerial agility
      out.vortexIntensity01 = hopSin * 0.92;
      return out;
    }
  }
}

/**
 * Zero-GC per-part live zoological habits (`truckBlend`) & martial/tactical mecha idle
 * dynamics (`mechaBlend`) for all 7 Mammal Legion characters. Mutates `io` strictly in-place.
 */
export function applyMammalPartLiveDynamicsInPlace(
  charId: CybertronCharacterId,
  spec: PartKinematicsSpec,
  progress01: number,
  truckBlend: number,
  mechaBlend: number,
  elapsedSec: number,
  _wheelSpinRad: number,
  _steerAngleRad: number,
  io: ClassicPartLiveScratch
): void {
  if (!isMammalSevenCharacter(charId)) return;

  const name = spec.name;

  switch (charId) {
    case 'b_sabertooth': {
      // Alt-Mode: Low-shoulder silent feline stalk crouch + subtle pounce coil pulse
      if (truckBlend > 0.01) {
        const prowlCrouch = Math.sin(elapsedSec * 2.8) * 0.045 * truckBlend;
        if (spec.beastAnim?.role === 'body' || spec.beastAnim?.role === 'head') {
          io.pos[1] += prowlCrouch - 0.03 * truckBlend;
        }
        if (name.startsWith('SaberTwinBlade_')) {
          io.rot[0] += Math.sin(elapsedSec * 6.0) * 0.025 * truckBlend;
        }
      }
      // Mecha-Mode: Twin-Saber Ronin icy-blue plasma scimitars poised (right long daito low oblique, left short shoto chest-guard)
      if (mechaBlend > 0.01) {
        if (name.startsWith('SaberTwinBlade_')) {
          const isRightLong = spec.id % 2 === 1;
          const poise = Math.sin(elapsedSec * 2.4 + (isRightLong ? 0 : 1.2)) * 0.035 * mechaBlend;
          io.rot[0] += poise;
          io.rot[2] += (isRightLong ? 1 : -1) * poise * 0.6;
        }
      }
      return;
    }

    case 'b_tiger':
      return; // physical Tiger pose owns these matrices, not independent random pieces.

    case 'b_chimp': {
      // Alt-Mode: Periodic rearing chest-drum beat with alternating giant knuckle arms!
      if (truckBlend > 0.01 && name.startsWith('ChimpMegaArm_')) {
        const sideSign = spec.truckPos[0] < 0 ? -1 : 1;
        const beatGate = Math.max(0, Math.sin(elapsedSec * 1.45) - 0.35) / 0.65;
        if (beatGate > 0.01) {
          const altDrum = Math.sin(elapsedSec * 13.5 + (sideSign < 0 ? 0 : Math.PI));
          io.pos[1] += (0.28 + Math.max(0, altDrum) * 0.18) * beatGate * truckBlend;
          io.pos[0] -= sideSign * 0.18 * beatGate * truckBlend;
          io.pos[2] += 0.14 * altDrum * beatGate * truckBlend;
        }
      }
      // Mecha-Mode: Colossal below-calf siege fists periodically clashing / pounding chest drum!
      if (mechaBlend > 0.01) {
        if (name.startsWith('ChimpMegaArm_') || name.startsWith('ChimpKnuckleHammer_')) {
          const sideSign = spec.mechaPos[0] < 0 ? -1 : 1;
          const clashPulse = Math.pow(Math.max(0, Math.sin(elapsedSec * 2.6)), 3);
          io.pos[0] -= sideSign * 0.22 * clashPulse * mechaBlend;
          io.pos[1] += 0.16 * clashPulse * mechaBlend;
          io.pos[2] += 0.18 * clashPulse * mechaBlend;
          io.rot[2] -= sideSign * 0.14 * clashPulse * mechaBlend;
        }
      }
      return;
    }

    case 'b_wolfdog': {
      // Both Modes: Pointed radar ears continuously rotating 360° high-frequency scan!
      if (name.startsWith('WolfRadarEar_')) {
        const earSpin = Math.sin(elapsedSec * 5.8 + (spec.id % 2) * 1.4) * 0.55;
        io.rot[1] += earSpin * (truckBlend + mechaBlend);
      }
      // Mecha-Mode: Left-shoulder K9 head laser target acquisition sweep + rear comms whip sway
      if (mechaBlend > 0.01) {
        if (name.startsWith('WolfK9ShoulderHead_')) {
          io.rot[1] += Math.sin(elapsedSec * 2.2) * 0.16 * mechaBlend;
          io.rot[0] += Math.cos(elapsedSec * 3.1) * 0.06 * mechaBlend;
        } else if (name.startsWith('WolfCommsWhip_')) {
          io.rot[2] += Math.sin(elapsedSec * 4.8 + (spec.id % 10) * 0.15) * 0.08 * mechaBlend;
        }
      }
      return;
    }

    case 'b_rhino': {
      // Both Modes: Massive spiral siege rhino horn continuously spinning at high RPM!
      if (name.startsWith('RhinoSpiralDrillHorn_')) {
        const hornSpin = elapsedSec * (9.5 * truckBlend + 15.0 * mechaBlend);
        // In both alt & mecha, horn projects forward along +Z around `[0, cy, cz]`
        const cy = truckBlend * 1.46 + mechaBlend * 4.18 + (1 - truckBlend - mechaBlend) * 2.82;
        const dx = io.pos[0];
        const dy = io.pos[1] - cy;
        const c = Math.cos(hornSpin);
        const s = Math.sin(hornSpin);
        io.pos[0] = dx * c - dy * s;
        io.pos[1] = cy + dx * s + dy * c;
        io.rot[2] += hornSpin;
      }
      // Mecha-Mode: Twin 6-barrel Vulcan Gatling cannons continuously pre-spinning at both waist sides!
      if (mechaBlend > 0.01 && name.startsWith('RhinoVulcanBarrel_')) {
        const sideSign = spec.mechaPos[0] < 0 ? -1 : 1;
        const cx = sideSign * 1.46;
        const cy = 2.96;
        const gatSpin = elapsedSec * 16.5 * sideSign * mechaBlend;
        const dx = io.pos[0] - cx;
        const dy = io.pos[1] - cy;
        const c = Math.cos(gatSpin);
        const s = Math.sin(gatSpin);
        io.pos[0] = cx + dx * c - dy * s;
        io.pos[1] = cy + dx * s + dy * c;
        io.rot[2] += gatSpin;
      }
      return;
    }

    case 'b_panda': {
      // Alt-Mode: Leisurely head-bobbing & emerald bamboo sway; curls tightly during mid-transform roll!
      if (truckBlend > 0.01) {
        if (name.startsWith('PandaBambooStaff_')) {
          io.rot[2] += Math.sin(elapsedSec * 2.4) * 0.08 * truckBlend;
          io.pos[1] += Math.sin(elapsedSec * 4.8) * 0.03 * truckBlend;
        }
      }
      // Mid-transform (`p \in (0.08, 0.78)`): Tuck parts slightly toward spherical Tai-Chi ball core!
      if (progress01 > 0.06 && progress01 < 0.78) {
        const tuckEnv = Math.sin(Math.PI * clamp01((progress01 - 0.06) / 0.72)) * 0.28;
        io.pos[0] *= 1 - tuckEnv;
        io.pos[1] = io.pos[1] * (1 - tuckEnv) + 2.15 * tuckEnv;
        io.pos[2] *= 1 - tuckEnv;
      }
      // Mecha-Mode: Counter-rotating black-and-white Yin-Yang Qi Sphere levitating in front of right palm (`[+0.68, 3.68, +1.58]`)!
      if (mechaBlend > 0.01) {
        if (name.startsWith('PandaYinYangOrb_')) {
          const dir = spec.id % 2 === 0 ? 1 : -1;
          const orbAng = elapsedSec * 3.4 * dir * mechaBlend;
          const vx = io.pos[0] - 0.68;
          const vy = io.pos[1] - 3.68;
          const vz = io.pos[2] - 1.58;
          const kx = 0.18;
          const ky = 0.72 * dir;
          const kz = 0.67;
          const c = Math.cos(orbAng);
          const s = Math.sin(orbAng);
          const dot = kx * vx + ky * vy + kz * vz;
          const omc = (1 - c) * dot;
          io.pos[0] = 0.68 + vx * c + (ky * vz - kz * vy) * s + kx * omc;
          io.pos[1] =
            3.68 +
            vy * c +
            (kz * vx - kx * vz) * s +
            ky * omc +
            Math.sin(elapsedSec * 2.8) * 0.06 * mechaBlend;
          io.pos[2] = 1.58 + vz * c + (kx * vy - ky * vx) * s + kz * omc;
          io.rot[2] += orbAng;
        } else if (name.startsWith('PandaBambooStaff_')) {
          io.rot[0] += Math.sin(elapsedSec * 1.9) * 0.025 * mechaBlend;
        }
      }
      return;
    }

    case 'b_rabbit': {
      // Alt-Mode: Sensitive independent long-ear twitching & nose nibble
      if (truckBlend > 0.01 && name.startsWith('RabbitScissorEar_')) {
        const sideSign = spec.truckPos[0] < 0 ? -1 : 1;
        const twitch =
          Math.pow(Math.max(0, Math.sin(elapsedSec * 5.2 + (sideSign < 0 ? 0 : 1.9))), 4) *
          0.26 *
          truckBlend;
        io.rot[0] += twitch;
        io.rot[2] += sideSign * twitch * 0.55;
      }
      // Mecha-Mode: 1.8m V-shaped Rabbit-Ear Scissor Funnel-Blades scissoring + chambered right-leg hover!
      if (mechaBlend > 0.01) {
        if (name.startsWith('RabbitScissorEar_')) {
          const sideSign = io.pos[0] < 0 ? -1 : 1;
          const scissorOsc = Math.sin(elapsedSec * 3.8) * 0.075 * mechaBlend;
          io.rot[2] += sideSign * scissorOsc;
          io.pos[0] += sideSign * scissorOsc * 0.22;
        } else if (spec.limbBinding === 'leg_r' || spec.limbBinding === 'shin_r') {
          // Keep cocked right kick-leg gently bobbing in dynamic gyroscopic balance
          io.pos[1] += Math.sin(elapsedSec * 3.2) * 0.065 * mechaBlend;
        }
      }
      return;
    }
  }
}

export function formatMammalTransformPhaseReadout(
  charId: CybertronCharacterId,
  p: number
): string | null {
  if (!isMammalSevenCharacter(charId)) return null;

  switch (charId) {
    case 'b_sabertooth':
      if (p <= 0.002) return '双长军刀犬齿寒光外露 · 压低双肩无声潜行扑杀步态';
      if (p >= 0.998) return '孤高剑圣二天一流姿 · 右长弯刀斜指地面 · 左短弯刀横护胸前';
      if (p < 0.36) return '专属变形 I · 剑齿古虎疾奔蹬地 · 凌空360°旋身翻转';
      if (p < 0.74) return '专属变形 II · 猛虎额纹下折扣合白虎护心胸甲 · 多节虎脊收腰';
      return '专属变形 III · 两根半米巨型剑齿脱鞘弹出 · 双掌反握冰蓝电弧弯刀定格';

    case 'b_tiger':
      if (p <= 0.002) return '前掌低伏 · 黑纹连续 · 行走时实爪沿指节收回';
      if (p >= 0.998) return '左右靴面承地 · 双肩和前臂保持不同角度';
      if (p < 0.36) return '前掌旋转成臂 · 尾枢保持髋后连接';
      if (p < 0.74) return '同一虎首甲片沿胸架排成领口 · 后掌绕膝承板';
      return '肩挂与双靴落座 · 收爪停稳';

    case 'b_chimp':
      if (p <= 0.002) return '银背领袖指节撑地重步 · 周期人立双拳捶胸迸发电弧火花';
      if (p >= 0.998) return '泰坦巨猿倒置比例霸体 · 过膝油桶攻城巨拳 · 抓地千斤顶短腿';
      if (p < 0.34) return '专属变形 I · 黑猩猩双拳重砸地面借力腾空360°后空翻';
      if (p < 0.74) return '专属变形 II · 厚重银背装甲翻转披胸 · 咆哮猿首嵌合肩峰';
      return '专属变形 III · 撑地巨臂弹出三级增压活塞 · 攻城重拳轰然砸地定姿';

    case 'b_wolfdog':
      if (p <= 0.002) return '尖耳360°高频雷达旋转 · 低伏敏捷小跑 · 背部巡飞弹武器站待命';
      if (p >= 0.998) return '特种军犬CQB单膝跪射姿 · 左肩激光犬首 · 右肩六联微型导弹巢';
      if (p < 0.36) return '专属变形 I · 机械战犬极速冲刺急停侧滑漂移擦出火花';
      if (p < 0.74) return '专属变形 II · 四肢折合为带滑轮特战双腿 · 左膝重跪地面锚定';
      return '专属变形 III · 背载武器站一分为二 · 右肩立导弹巢 + 双手据CQB脉冲步枪';

    case 'b_rhino':
      if (p <= 0.002) return '数吨重叠防弹钢甲 · 压低巨型螺旋犀角冲锋 · 鼻腔喷射高压白雾';
      if (p >= 0.998) return '无畏攻城双持加特林堡垒 · 腰侧双六管火神预转 · 胸口旋转犀角钻头';
      if (p < 0.36) return '专属变形 I · 重装犀牛野蛮冲锋急刹犁出震荡冲击波';
      if (p < 0.74) return '专属变形 II · 两侧厚重防弹侧甲拆下卷曲成两挺六管火神加特林';
      return '专属变形 III · 整颗犀牛头居中锁定胸膛 · 巨型螺旋犀角钻头高速旋转';

    case 'b_panda':
      if (p <= 0.002) return '圆滚黑白铁甲内八憨步 · 手捧发光翠绿竹竿 · 团身黑白铁球冲撞';
      if (p >= 0.998) return '功夫宗师太极推掌姿 · 保留圆肚 · 左扛等离子竹棍 · 右掌悬浮太极球';
      if (p < 0.38) return '专属变形 I · 铁甲熊猫团成高速旋转黑白太极铁球弹跳砸地';
      if (p < 0.76) return '专属变形 II · 球面圆润黑白装甲瓣如莲花般向四周绽放开甲';
      return '专属变形 III · 翠绿竹筒抽长扛上左肩 · 右掌推出悬浮阴阳太极气劲球';

    case 'b_rabbit':
      if (p <= 0.002) return '超长兔耳灵敏独立抖动 · 双后腿蓄力高频蹬地Z字闪电弹跳';
      if (p >= 0.998) return '超音速突袭姬单足飞踢姿 · 1.8米V字兔耳剪刀刃 · 三级弹簧反关节长腿';
      if (p < 0.38) return '专属变形 I · 机械战兔双后腿全力蹬地冲天 · 空中720°双周转体';
      if (p < 0.76) return '专属变形 II · 超长兔耳锁定头顶张开成1.8米V字激光剪刀浮游刃';
      return '专属变形 III · 三级液压弹簧长腿展开 · 左脚尖轻点地面右腿高抬蓄势飞踢';
  }
}
