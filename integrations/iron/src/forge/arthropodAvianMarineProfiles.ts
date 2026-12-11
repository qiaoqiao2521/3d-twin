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

export type ArthropodAvianMarineId =
  | 'b_scorpion'
  | 'b_centipede'
  | 'b_cobra'
  | 'b_bat'
  | 'b_owl'
  | 'cyber_falcon'
  | 'b_crane'
  | 'b_whale';

export const ARTHROPOD_AVIAN_MARINE_IDS: readonly ArthropodAvianMarineId[] = [
  'b_scorpion',
  'b_centipede',
  'b_cobra',
  'b_bat',
  'b_owl',
  'cyber_falcon',
  'b_crane',
  'b_whale',
] as const;

export function isArthropodAvianMarineCharacter(
  charId: CybertronCharacterId
): charId is ArthropodAvianMarineId {
  return (
    charId === 'b_scorpion' ||
    charId === 'b_centipede' ||
    charId === 'b_cobra' ||
    charId === 'b_bat' ||
    charId === 'b_owl' ||
    charId === 'cyber_falcon' ||
    charId === 'b_crane' ||
    charId === 'b_whale'
  );
}

/**
 * Bespoke 6 Isomorphic Conservation X-Ray Labels for all 8 Arthropod / Avian / Marine Characters.
 * Every `shortLabel` and left-to-right button order matches the specification verbatim
 * and maps 1:1 to that character's 2,480-part anti-humanoid sub-assembly group.
 */
export const ARTHROPOD_8_SIGNATURE_GROUPS: Record<
  ArthropodAvianMarineId,
  SignatureGroupMeta[]
> = {
  b_scorpion: [
    {
      id: 'smokestack_shoulders',
      shortLabel: '液压双螯·锯齿粉碎巨钳',
      mappingTitle:
        '荒漠巨蝎威慑开合的一对锯齿液压重螯 → 绝不还原人手、直接化作双臂高速旋转锯齿液压粉碎巨钳 (480件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '倒卷毒尾·过顶电浆狙击针',
      mappingTitle:
        '高悬背部的九节剧毒尾刺拉满弓弦向上反折 → 越过头顶悬停在脑袋正上方直指前方的过顶电浆狙击毒针 (420件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '八条步足·肋部外露排刺',
      mappingTitle:
        '贴地横移潜行的八条蛛形纲细步足向内收拢 → 扣死在机甲腰肋两侧化作凶煞外露排刺装甲 (360件)',
    },
    {
      id: 'windshield_matrix',
      shortLabel: '扁平背甲·重型防弹胸板',
      mappingTitle:
        '荒漠毒蝎宽阔扁平头胸背甲立起扣合 → 宽肩低伏佝偻魔神的重型倾斜防弹胸板 (360件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '复眼口器·凶煞魔神战盔',
      mappingTitle:
        '闪烁凶光的复眼阵列与撕裂螯肢口器 → 前探压低的凶煞魔神战盔与双钳电浆锚点 (280件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '腹底节板·低伏重装战腿',
      mappingTitle:
        '厚重腹底书肺节板纵劈下折 → 超低重心宽跨步锚定地面的低伏重装战腿 (580件)',
    },
  ],

  b_centipede: [
    {
      id: 'grille_abdomen',
      shortLabel: '多节虫躯·S形外露战脊',
      mappingTitle:
        '正弦蜿蜒的红黑多节背甲彻底废除方桶肚 → 极度纤细修长、向前危险弓起的S形外露金属战脊 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '密集百足·六臂阿修罗镰刀',
      mappingTitle:
        '两侧波浪律动的密集节肢步足重组扇展 → 左右各三只共六条握持猩红弯刀的阿修罗镰刀战臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '尾端节肢·电磁九节长鞭',
      mappingTitle:
        '尾端曳行毒刺尾足解构串联 → 垂地蜿蜒扫荡的高频赤电九节金属长鞭 (360件)',
    },
    {
      id: 'windshield_matrix',
      shortLabel: '剧毒颚钩·凶神双肩倒刺',
      mappingTitle:
        '巨型毒颚钩爪外翻锁死上肩 → 凶神双肩锋利倒刺护甲与外露赤红炉心 (360件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '触角双须·狂魔长翎头冠',
      mappingTitle:
        '高频探路的修长双触须向后扬起 → 齐天雉翎般的狂魔长翎头冠与主镰锚点 (280件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '逆曲节足·外八字利爪腿',
      mappingTitle:
        '后段强力节肢聚拢反折 → 大跨度外八字抓地的逆曲虫节利爪双腿 (580件)',
    },
  ],

  b_cobra: [
    {
      id: 'chassis_legs_wings',
      shortLabel: '修长蛇躯·无足盘蛇底座',
      mappingTitle:
        '彻底消灭人类双腿！下半身60%修长蛇躯在地面盘绕成三圈随呼吸律动的盘蛇底座托起上半身 (580件)',
    },
    {
      id: 'windshield_matrix',
      shortLabel: '威慑颈兜·法老皇冠肩领',
      mappingTitle:
        '高昂摇晃的宽大眼镜纹威慑颈兜向上翻折立起 → 高耸入云的埃及法老皇冠立领肩甲 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '致命毒牙·双持淬毒刺剑',
      mappingTitle:
        '上颚两枚中空致命长毒牙拔出延伸 → 双手优雅反握的双持幽翠淬毒细刺剑 (480件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '蛇腹鳞片·柔韧锁子腹甲',
      mappingTitle:
        '贴地滑行的宽条鎏金腹鳞层叠收束 → 盘蛇底座中央螺旋升起的柔韧娜迦锁子腹甲 (420件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '分叉蛇信·激光锁定瞄准',
      mappingTitle:
        '高频吞吐的分叉蛇信与颊窝热感应器 → 胸领双联激光锁定瞄准阵列与内圈蛇鳞护板 (360件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '竖瞳蛇皇盔·催眠威压',
      mappingTitle:
        '冷血黄金竖瞳眼镜王蛇头骨 → 释放催眠威压的法老蛇皇高冠头盔与毒电核心 (280件)',
    },
  ],

  b_bat: [
    {
      id: 'chassis_legs_wings',
      shortLabel: '膜质骨翼·哥特伯爵披风',
      mappingTitle:
        '无声扑翼的巨大黑色翼膜半收拢斜裹左肩与身前 → 红黑双色内衬高领恶魔礼服伯爵披风遮蔽半边身躯 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '巨型耳廓·超声波尖耳盔',
      mappingTitle:
        '一对高耸声呐巨型蝙蝠耳廓直立 → 哥特暗夜伯爵超声波尖耳战盔与猩红双瞳 (280件)',
    },
    {
      id: 'windshield_matrix',
      shortLabel: '鼻叶声呐·胸前暗能炉心',
      mappingTitle:
        '精密马蹄形鼻叶声呐阵列内折 → 哥特肋骨礼服胸甲与暗紫声波炉心 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '翼指钩爪·猩红利爪手',
      mappingTitle:
        '修长翼指骨节与拇指倒钩 → 瘦削修长的哥特贵族双臂与右探猩红利爪手 (480件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '倒挂后爪·浮空幽灵战靴',
      mappingTitle:
        '倒挂岩壁的双后爪下垂绷直 → 全程离地0.58米悬空漂浮的哥特尖头幽灵战靴与修长燕尾腰封 (420件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '吸能獠牙·暗紫脉冲球',
      mappingTitle:
        '吸血獠牙与高频声呐环汇聚于右爪掌心前方 → 持续自旋搏动的暗紫超声波脉冲球 (360件)',
    },
  ],

  b_owl: [
    {
      id: 'smokestack_shoulders',
      shortLabel: '静音双翼·合拢燕尾风衣',
      mappingTitle:
        '锯齿边缘苍金白静音宽翼在胸前交叉斜向合拢 → 包裹躯干的装甲燕尾风衣斗篷（出招瞬间向后暴展！）(480件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '集音面盘·270°转首星瞳盔',
      mappingTitle:
        '圆盘形集音面罩与璀璨双金星瞳 → 保留猫头鹰180°~270°诡异机械顿挫转头特技的星瞳刺客盔 (280件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '初级飞羽·浮游羽刃飞镖',
      mappingTitle:
        '十二枚锋利初级合金飞羽脱离翼尖 → 环绕风衣周身蓄势待发的浮游羽刃暗杀飞镖 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '反曲鸟胫·趾行暗杀爪腿',
      mappingTitle:
        '彻底废除直筒柱子腿！还原猛禽反关节趾行细长铁爪胫骨与无声抓地四趾利爪 (580件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '扇形尾羽·后摆推进裙甲',
      mappingTitle:
        '宽阔扇形尾羽收束于纤细腰后下垂 → 燕尾风衣后摆隐秘矢量推进裙甲 (420件)',
    },
    {
      id: 'windshield_matrix',
      shortLabel: '羽冠耳簇·全息夜视仪',
      mappingTitle:
        '竖立威慑的雕鸮羽冠耳簇与龙骨突 → 全息微光夜视瞄准仪与内层轻甲胸骨 (360件)',
    },
  ],

  cyber_falcon: [
    {
      id: 'windshield_matrix',
      shortLabel: '流线鹰首·破风胸甲核心',
      mappingTitle:
        '超音速俯冲的水滴流线型猎鹰首胸下折 → 前倾16°破风空战胸甲与电弧涡轮核心 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '后掠猛禽翼·背后X型刀翼',
      mappingTitle:
        '双段折叠猛禽主翼裂解重组 → 背后呈巨型X字交叉张开并喷射蓝白离子羽流的四片合金刀翼 (480件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '锋利鹰爪·反曲浮空战足',
      mappingTitle:
        '全程离地1.6米纯空战悬浮绝不落地！左腿高提屈膝、右腿修长下探的反曲猛禽浮空战足 (580件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '尾羽舵面·腰部矢量喷口',
      mappingTitle:
        'V字扇展尾羽气动舵面内收锁腰 → 双联全向偏转腰部矢量加力喷口与紧致空战腰腹 (420件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '尖锐鹰喙·空战破风头盔',
      mappingTitle:
        '锋利钩曲合金鹰喙与气动冠羽 → 苍穹截击者破风空战头盔与肩部微距磁轨炮 (280件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '翼缘羽刃·双腕等离子光刀',
      mappingTitle:
        '前缘超音速破风羽刃滑入双前臂 → 双腕反握高频振动的蓝白等离子光刀 (360件)',
    },
  ],

  b_crane: [
    {
      id: 'commander_head_weapons',
      shortLabel: '朱砂丹顶·剑仙赤玉高冠',
      mappingTitle:
        '仙鹤头顶标志性一抹鲜红朱砂肉冠 → 东方武侠剑仙高耸温润的赤玉束发高冠与清冷剑眉盔 (280件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '修长鹤喙·悬空御风飞剑',
      mappingTitle:
        '修长锋利的仙鹤长喙脱鞘飞出 → 受右手剑指御剑术牵引、环绕周身360°凌空盘旋的青锋飞剑 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '洁白宽翼·白金飘逸水袖',
      mappingTitle:
        '舒展如云的雪白宽大鹤翼顺双臂垂落 → 随风飘逸律动的白金镶墨黑长水袖披帛 (480件)',
    },
    {
      id: 'windshield_matrix',
      shortLabel: 'S形鹤颈·纤细束腰内构',
      mappingTitle:
        '优雅修长的S形雪白鹤颈折叠内收 → 九头身极致仙风道骨的纤细高束腰与白金剑仙胸甲 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '竹节长腿·单足鹤立仙履',
      mappingTitle:
        '占全身高度70%的超修长竹节机械鹤腿 → 左足点地独立、右膝高抬的金鸡独立单足剑仙绝世站姿 (580件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '墨黑次羽·燕尾流苏裙甲',
      mappingTitle:
        '鹤翼末端高雅墨黑次级飞羽收拢腰间 → 垂坠飘逸的水墨燕尾流苏剑仙裙甲 (420件)',
    },
  ],

  b_whale: [
    {
      id: 'windshield_matrix',
      shortLabel: '巨鲸上下颌·穹顶重胸肩盾',
      mappingTitle:
        '百吨深海巨鲸硕大无比的上下颌骨向两侧裂开 → 扣死在胸前与双肩的超厚弧形深海抗压穹顶重盾 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '宽大胸鳍·双臂水压重锤',
      mappingTitle:
        '破浪滑翔的宽大流体胸鳍内折锁紧双腕 → 双臂握持的两柄万吨水压深水炸弹重锤 (480件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '水平尾鳍·小腿潜航推进舵',
      mappingTitle:
        '6.4米宽上下优雅摆动的水平巨型鲸尾鳍分拆 → 挂载于粗壮重甲小腿外侧的潜航推进升降舵 (580件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '腹褶沟槽·深海水冷腹甲',
      mappingTitle:
        '闪烁幽蓝生物荧光的巨鲸腹部纵褶沟槽 → 反浩克泰坦级深海高压水冷散热腹甲 (420件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '背部喷水孔·过肩深水鱼雷',
      mappingTitle:
        '喷涌水柱的背部呼吸喷水孔与脊背装甲 → 架设于双肩后上方的双联装重型超空泡深水鱼雷发射管 (360件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '声呐隆额·深潜探照圆盔',
      mappingTitle:
        '巨鲸回声定位声呐隆额内缩入厚重肩盾之间 → 经典黄铜深海潜水钟圆顶探照头盔 (280件)',
    },
  ],
};

/**
 * Evaluates each Arthropod / Avian / Marine character's bespoke whole-rig transformation
 * trajectory (`0.000 -> 1.000`) with strict C^2 zero-endpoint clamping (`sin(pi * p)^2`) so
 * `p = 0` and `p = 1` have ZERO discontinuity!
 */
export function evaluateArthropodWholeRigTrajectoryInPlace(
  charId: CybertronCharacterId,
  progress: number,
  out: ClassicWholeRigTrajectoryState
): void {
  const p = clamp01(progress);
  if (!isArthropodAvianMarineCharacter(charId) || p <= 0.001 || p >= 0.999) {
    out.active = false;
    out.liftY = 0;
    out.forwardSurgeZ = 0;
    out.lateralShiftX = 0;
    out.pitchRad = 0;
    out.yawRad = 0;
    out.rollRad = 0;
    out.pivotY = 2.0;
    out.pivotZ = 0.0;
    out.slamImpactWindow = false;
    return;
  }

  const sEnv = Math.sin(Math.PI * p);
  const c2Env = sEnv * sEnv;
  out.active = true;
  out.lateralShiftX = 0;
  out.yawRad = 0;
  out.rollRad = 0;
  out.pivotY = 2.2;
  out.pivotZ = 0.0;
  out.slamImpactWindow = false;

  switch (charId) {
    case 'b_scorpion': {
      // Twin pincers slam floor to prop torso up -> 8 legs fold into ribs -> segmented stinger snaps over skull!
      const pincerPush = Math.sin(Math.PI * smoothstep(0.06, 0.56, p));
      const stingerSnap = Math.sin(Math.PI * smoothstep(0.55, 0.94, p));
      out.liftY = (0.95 * pincerPush - 0.18 * stingerSnap) * c2Env;
      out.forwardSurgeZ = 0.45 * pincerPush * c2Env;
      out.pitchRad = (-0.36 * pincerPush + 0.22 * stingerSnap) * c2Env;
      out.pivotY = 1.65;
      out.slamImpactWindow = p > 0.14 && p < 0.26;
      break;
    }

    case 'b_centipede': {
      // Head & tail rear up twisting in a mid-air Möbius coil -> spine snaps into sharp S-curve & fans 6 scythe arms!
      const coilU = smoothstep(0.10, 0.88, p);
      out.liftY = 2.85 * Math.sin(Math.PI * coilU) * c2Env;
      out.forwardSurgeZ = 0.65 * Math.sin(Math.PI * 2 * coilU) * c2Env;
      out.pitchRad = Math.sin(Math.PI * 2 * coilU) * 0.72 * c2Env;
      out.yawRad = Math.sin(Math.PI * coilU) * Math.PI * 2.0 * c2Env;
      out.rollRad = Math.sin(Math.PI * 2 * coilU) * 0.65 * c2Env;
      out.pivotY = 2.45;
      out.slamImpactWindow = p > 0.85 && p < 0.93;
      break;
    }

    case 'b_cobra': {
      // King cobra slithers into 3 concentric rings -> upper body spirals skyward like an uncoiling spring!
      const spiralU = smoothstep(0.08, 0.92, p);
      out.liftY = 0.68 * Math.sin(Math.PI * spiralU) * c2Env;
      out.lateralShiftX = Math.sin(spiralU * Math.PI * 3.0) * 0.55 * c2Env;
      out.forwardSurgeZ = Math.cos(spiralU * Math.PI * 2.0) * 0.38 * c2Env;
      out.yawRad = Math.sin(Math.PI * spiralU) * 1.35 * c2Env;
      out.pitchRad = -0.18 * Math.sin(Math.PI * spiralU) * c2Env;
      out.pivotY = 1.45;
      break;
    }

    case 'b_bat': {
      // Ultrasonic mist -> inverted 180° mid-air flip -> Gothic Count cape sweeps around levitating body!
      const flipU = smoothstep(0.12, 0.86, p);
      out.liftY = 3.15 * Math.sin(Math.PI * flipU) * c2Env;
      out.forwardSurgeZ = -0.55 * Math.sin(Math.PI * flipU) * c2Env;
      out.pitchRad = Math.sin(Math.PI * flipU) * Math.PI * c2Env;
      out.rollRad = Math.sin(Math.PI * 2 * flipU) * 0.48 * c2Env;
      out.pivotY = 2.95;
      break;
    }

    case 'b_owl': {
      // Silent wingbeat ascent -> wings wrap inward into a high-speed spinning metallic feather cocoon -> silent touchdown!
      const cocoonU = smoothstep(0.10, 0.88, p);
      out.liftY = 2.95 * Math.sin(Math.PI * cocoonU) * c2Env;
      out.yawRad = smoothstep(0.18, 0.82, p) * Math.PI * 2.0 * c2Env;
      out.pitchRad = -0.24 * Math.sin(Math.PI * cocoonU) * c2Env;
      out.pivotY = 2.65;
      break;
    }

    case 'cyber_falcon': {
      // Climbs to high altitude -> folds into vertical supersonic dive cone -> violently flares X-wing blades at y=1.6m hover!
      const climb = Math.sin(Math.PI * smoothstep(0.04, 0.48, p));
      const diveBrake = Math.sin(Math.PI * smoothstep(0.46, 0.92, p));
      out.liftY = (4.65 * climb - 0.85 * diveBrake) * c2Env;
      out.forwardSurgeZ = (1.35 * diveBrake - 0.65 * climb) * c2Env;
      out.pitchRad = (0.95 * climb - 1.15 * diveBrake) * c2Env;
      out.rollRad = Math.sin(Math.PI * 2 * p) * 0.42 * c2Env;
      out.pivotY = 3.45;
      out.slamImpactWindow = p > 0.74 && p < 0.84;
      break;
    }

    case 'b_crane': {
      // One-foot water tap -> origami-like graceful ascending spiral along single-leg axis -> flying sword orbits!
      const graceU = smoothstep(0.08, 0.92, p);
      out.liftY = 2.35 * Math.sin(Math.PI * graceU) * c2Env;
      out.yawRad = Math.sin(Math.PI * graceU) * Math.PI * 2.0 * c2Env;
      out.pitchRad = -0.16 * Math.sin(Math.PI * graceU) * c2Env;
      out.pivotY = 2.75;
      break;
    }

    case 'b_whale': {
      // Breaching Slam (`跃水破浪泰坦砸地`): breaches high in a majestic whale-song arc -> hundred-ton boots slam down!
      const breachU = smoothstep(0.06, 0.86, p);
      const arc = Math.sin(Math.PI * breachU);
      out.liftY = 4.45 * arc * c2Env;
      out.forwardSurgeZ = 1.15 * Math.sin(Math.PI * 0.5 * breachU) * c2Env;
      out.pitchRad = (0.68 * Math.cos(Math.PI * breachU)) * c2Env;
      out.pivotY = 2.65;
      out.slamImpactWindow = p > 0.82 && p < 0.92;
      break;
    }
  }
}

/**
 * Zero-GC in-place live anatomical & mecha micro-dynamics for all 8 Arthropod / Avian / Marine characters!
 * Implements:
 * 1. Scorpion: high-speed rotating serrated crusher pincers + overhead stinger micro-tracking.
 * 2. Centipede: continuous S-spine breathing wave + 6 Asura scythe arms fanning + 9-section electro-whip lashing.
 * 3. Cobra: continuous 3-ring coiled serpentine base slithering/breathing wave + Pharaoh hood sway + dual rapiers.
 * 4. Bat: continuous levitation bob (`y >= +0.55m`), Gothic Count wing-cloak breathing, & spinning dark-violet pulse orb.
 * 5. Owl: periodic crisp 180°~270° mechanical head snap-rotation (`顿挫转头`), front-crossed swallowtail coat wings
 *         that flare wide open when attacking/firing, & 12 hovering feather-darts!
 * 6. Cyber Falcon: pure airborne hover (`y >= +1.58m`) + X-wing ion blade shimmer.
 * 7. Red-Crowned Crane: one-legged balance poise + flowing water-sleeve wave + 360° telekinetic orbiting Flying Sword!
 * 8. Deep-Sea Whale: sweeping diving-bell sonar searchlight + pulsing bioluminescent ventral pleats.
 */
export function applyArthropodPartLiveDynamicsInPlace(
  charId: CybertronCharacterId,
  spec: PartKinematicsSpec,
  progress: number,
  truckBlend: number,
  mechaBlend: number,
  elapsedSec: number,
  wheelSpinRad: number,
  steerAngleRad: number,
  coatFlareBoost01: number,
  out: ClassicPartLiveScratch
): void {
  if (!isArthropodAvianMarineCharacter(charId)) return;
  void progress;
  void wheelSpinRad;
  void steerAngleRad;

  const nm = spec.name;

  switch (charId) {
    case 'b_scorpion': {
      if (mechaBlend > 0.01) {
        if (nm.startsWith('ScorpRotatingCrusherJaw_')) {
          const sideSign = spec.mechaPos[0] < 0 ? -1 : 1;
          const pinch = Math.sin(elapsedSec * 6.8 + sideSign) * 0.22 * mechaBlend;
          out.rot[1] += sideSign * pinch;
          out.rot[2] += elapsedSec * 5.5 * sideSign * mechaBlend;
        } else if (nm.startsWith('ScorpOverheadTail_') || nm.startsWith('ScorpPlasmaStinger_')) {
          const u = (spec.id % 24) / 24;
          const sway = Math.sin(elapsedSec * 2.8 - u * 1.4) * 0.08 * mechaBlend;
          out.pos[0] += sway * (0.4 + u * 0.8);
          out.pos[1] += Math.sin(elapsedSec * 3.6) * 0.06 * u * mechaBlend;
          if (nm.startsWith('ScorpPlasmaStinger_')) {
            out.pos[2] += Math.max(0, Math.sin(elapsedSec * 4.5)) * 0.16 * mechaBlend;
          }
        } else if (nm.startsWith('ScorpRibSpikeLeg_')) {
          const twitch = Math.sin(elapsedSec * 5.2 + spec.id * 0.7) * 0.08 * mechaBlend;
          out.rot[2] += Math.sign(spec.mechaPos[0] || 1) * twitch;
        }
      }
      break;
    }

    case 'b_centipede': {
      if (mechaBlend > 0.01) {
        if (nm.startsWith('CentiSSpine_')) {
          const spineH = clamp01((spec.mechaPos[1] - 2.0) / 2.9);
          const sWave = Math.sin(elapsedSec * 3.4 - spineH * 3.2) * 0.075 * mechaBlend;
          out.pos[2] += sWave;
          out.pos[0] += Math.cos(elapsedSec * 2.4 + spineH * 2.5) * 0.035 * mechaBlend;
        } else if (nm.startsWith('CentiAsuraArm_')) {
          const tier = nm.includes('_T0_') ? 0 : nm.includes('_T1_') ? 1 : 2;
          const sideSign = spec.mechaPos[0] < 0 ? -1 : 1;
          const fanWave =
            Math.sin(elapsedSec * 3.2 + tier * 1.15 + (sideSign < 0 ? 0 : 0.8)) *
            (0.11 + coatFlareBoost01 * 0.28) *
            mechaBlend;
          out.pos[1] += fanWave * 0.22;
          out.pos[2] += Math.abs(fanWave) * 0.26;
          out.rot[2] -= sideSign * fanWave;
        } else if (nm.startsWith('CentiElectroWhip_')) {
          const uWhip = clamp01((spec.mechaPos[2] + 0.2) / 1.8);
          const lash =
            Math.sin(elapsedSec * 6.5 - uWhip * 4.6) *
            (0.16 + coatFlareBoost01 * 0.45) *
            uWhip *
            mechaBlend;
          out.pos[0] += lash;
          out.pos[1] = Math.max(0.14, out.pos[1] + Math.cos(elapsedSec * 6.5 - uWhip * 3.8) * 0.09 * uWhip * mechaBlend);
        }
      }
      break;
    }

    case 'b_cobra': {
      if (mechaBlend > 0.01) {
        if (nm.startsWith('CobraCoilBase_') || nm.startsWith('CobraCoilScale_')) {
          // 3 concentric floor rings undulating in a continuous hypnotic serpentine wave!
          const ang = Math.atan2(spec.mechaPos[2], spec.mechaPos[0]);
          const r = Math.hypot(spec.mechaPos[0], spec.mechaPos[2]);
          const radialPulse = Math.sin(elapsedSec * 2.6 - ang * 2.0 + r * 2.2) * 0.065 * mechaBlend;
          if (r > 0.12) {
            out.pos[0] += (spec.mechaPos[0] / r) * radialPulse;
            out.pos[2] += (spec.mechaPos[2] / r) * radialPulse;
          }
          out.pos[1] = Math.max(
            0.12,
            out.pos[1] + Math.cos(elapsedSec * 2.6 - ang * 2.0) * 0.035 * mechaBlend
          );
        } else if (nm.startsWith('CobraPharaohHood_')) {
          const sideSign = Math.sign(spec.mechaPos[0]) || 1;
          const hoodBreath = (0.5 + 0.5 * Math.sin(elapsedSec * 2.4)) * (0.06 + coatFlareBoost01 * 0.22) * mechaBlend;
          out.pos[0] += sideSign * hoodBreath;
          out.rot[1] -= sideSign * hoodBreath * 0.8;
        } else if (nm.startsWith('CobraVenomRapier_')) {
          const sideSign = spec.mechaPos[0] < 0 ? -1 : 1;
          const poise = Math.sin(elapsedSec * 3.6 + sideSign) * 0.08 * mechaBlend;
          out.pos[2] += Math.abs(poise) * 0.24;
          out.rot[0] += poise;
        }
      } else if (truckBlend > 0.01 && nm.startsWith('CobraPharaohHood_')) {
        // Reared King Cobra hood hypnotic sway in beast mode!
        const sway = Math.sin(elapsedSec * 2.5) * 0.18 * truckBlend;
        out.pos[0] += sway;
        out.rot[2] -= sway * 0.45;
      }
      break;
    }

    case 'b_bat': {
      if (mechaBlend > 0.01) {
        // Entire Vampire Count rig levitates smoothly in mid-air (`minY >= 0.55m`)!
        const hoverBob = Math.sin(elapsedSec * 2.3) * 0.14 * mechaBlend;
        out.pos[1] += hoverBob;

        if (nm.startsWith('BatGothicCloak_')) {
          const isFrontWrap = spec.mechaPos[2] > 0.25;
          if (isFrontWrap && coatFlareBoost01 > 0.02) {
            // Sweep vampire cloak dramatically open when unleashing sonic/claw skills!
            const flare = coatFlareBoost01 * mechaBlend;
            out.pos[0] -= 1.05 * flare;
            out.pos[2] -= 0.78 * flare;
            out.rot[1] += 1.05 * flare;
          } else {
            const billow = Math.sin(elapsedSec * 2.8 + spec.mechaPos[1] * 1.4) * 0.045 * mechaBlend;
            out.pos[2] += billow;
          }
        } else if (nm.startsWith('BatUltrasonicOrb_')) {
          // Spinning dark-violet ultrasonic energy sphere cradled before right crimson claw!
          const pulse = 1.0 + Math.sin(elapsedSec * 8.0) * 0.08;
          const dx = out.pos[0] - 1.08;
          const dy = out.pos[1] - (4.16 + hoverBob);
          const dz = out.pos[2] - 1.48;
          const c = Math.cos(elapsedSec * 4.8);
          const s = Math.sin(elapsedSec * 4.8);
          out.pos[0] = 1.08 + (dx * c - dz * s) * pulse;
          out.pos[1] = 4.16 + hoverBob + dy * pulse;
          out.pos[2] = 1.48 + (dx * s + dz * c) * pulse;
          out.rot[1] += elapsedSec * 5.2 * mechaBlend;
        }
      }
      break;
    }

    case 'b_owl': {
      // Signature eerie crisp 180°~270° mechanical snap-turn (`顿挫转头`) in BOTH Owl & Assassin Mecha modes!
      if (nm.startsWith('OwlRotatingHead_')) {
        const cycle = elapsedSec % 5.6;
        let snapYaw = 0;
        if (cycle > 3.6 && cycle < 5.2) {
          const uIn = smoothstep(3.6, 3.82, cycle);
          const uOut = 1.0 - smoothstep(4.85, 5.15, cycle);
          // Stepped 3-detent crisp mechanical servo snap up to 225° (3.92 rad -> -2.35 rad)!
          const raw = uIn * uOut;
          const quant = Math.round(raw * 4) / 4;
          snapYaw = (0.35 * raw + 0.65 * quant) * 3.65; // ~210° crisp nocturnal owl head snap!
        }
        const pivotY = truckBlend * 2.38 + mechaBlend * 5.08;
        const pivotZ = truckBlend * 1.12 + mechaBlend * 0.12;
        const rx0 = out.pos[0];
        const rz0 = out.pos[2] - pivotZ;
        const cs = Math.cos(snapYaw);
        const sn = Math.sin(snapYaw);
        out.pos[0] = rx0 * cs + rz0 * sn;
        out.pos[2] = pivotZ - rx0 * sn + rz0 * cs;
        out.pos[1] = pivotY + (out.pos[1] - pivotY);
        out.rot[1] += snapYaw;
      }

      if (mechaBlend > 0.01) {
        if (nm.startsWith('OwlCloakWing_')) {
          const sideSign = nm.startsWith('OwlCloakWing_L') ? -1 : 1;
          if (coatFlareBoost01 > 0.02) {
            // Swallowtail trenchcoat wings snap wide open backward to launch feather-darts!
            const f = coatFlareBoost01 * mechaBlend;
            out.pos[0] += sideSign * 1.48 * f;
            out.pos[1] += 0.42 * f;
            out.pos[2] -= 0.92 * f;
            out.rot[1] -= sideSign * 1.28 * f;
            out.rot[2] -= sideSign * 0.45 * f;
          } else {
            const breathe = Math.sin(elapsedSec * 2.1) * 0.022 * mechaBlend;
            out.pos[2] += breathe;
          }
        } else if (nm.startsWith('OwlFloatingFeatherDart_')) {
          const dartIdx = spec.id % 12;
          const baseAng = (dartIdx / 12) * Math.PI * 2 + elapsedSec * (1.35 + coatFlareBoost01 * 4.5);
          const orbitR = 1.28 + (dartIdx % 2) * 0.24 + coatFlareBoost01 * 0.95;
          const hoverY = 3.55 + Math.sin(elapsedSec * 3.1 + dartIdx) * 0.36 + (dartIdx % 3) * 0.32;
          out.pos[0] = Math.cos(baseAng) * orbitR * mechaBlend + out.pos[0] * (1 - mechaBlend);
          out.pos[1] = hoverY * mechaBlend + out.pos[1] * (1 - mechaBlend);
          out.pos[2] =
            (Math.sin(baseAng) * 0.65 + coatFlareBoost01 * 1.45) * mechaBlend +
            out.pos[2] * (1 - mechaBlend);
          out.rot[1] = -baseAng + Math.PI * 0.5;
        }
      }
      break;
    }

    case 'cyber_falcon': {
      if (mechaBlend > 0.01) {
        // 100% Airborne Interceptor Hover (`minY >= 1.58m`)!
        const hoverY = Math.sin(elapsedSec * 2.9) * 0.18 * mechaBlend;
        out.pos[1] += hoverY;
        if (nm.startsWith('FalconXWingBlade_')) {
          const sideSign = spec.mechaPos[0] < 0 ? -1 : 1;
          const isUpper = spec.mechaPos[1] > 4.4;
          const vib =
            (Math.sin(elapsedSec * 18.0 + spec.id) * 0.015 + coatFlareBoost01 * 0.28) * mechaBlend;
          out.pos[0] += sideSign * vib;
          out.pos[1] += (isUpper ? 1 : -1) * vib * 0.85;
        } else if (nm.startsWith('FalconWristPlasmaBlade_')) {
          out.pos[2] += coatFlareBoost01 * 0.32 * mechaBlend;
        }
      }
      break;
    }

    case 'b_crane': {
      if (mechaBlend > 0.01) {
        if (nm.startsWith('CraneWaterSleeve_')) {
          // Flowing platinum-and-ink Wuxia water-sleeves rippling gracefully in the wind!
          const uSleeve = clamp01((4.7 - spec.mechaPos[1]) / 2.4);
          const wave =
            Math.sin(elapsedSec * 2.8 - uSleeve * 3.4) *
            (0.14 + coatFlareBoost01 * 0.35) *
            uSleeve *
            mechaBlend;
          out.pos[0] += wave;
          out.pos[2] += Math.cos(elapsedSec * 2.4 - uSleeve * 2.8) * 0.10 * uSleeve * mechaBlend;
          out.rot[2] += wave * 0.65;
        } else if (nm.startsWith('CraneFlyingSword_')) {
          // Telekinetic Cyan-Jade Flying Sword (`悬空御风飞剑`) orbiting 360° around the Immortal!
          const uBlade = (spec.mechaPos[2] - 0.95) * 0.98; // longitudinal offset [-0.81..+0.81m] along sword axis!
          const lateralOff = spec.mechaPos[0] - 1.58; // preserves cross-guard flare perpendicular to blade!
          const orbitSpeed = 1.85 + coatFlareBoost01 * 4.2;
          const theta = elapsedSec * orbitSpeed;
          const orbitR = 1.68 + coatFlareBoost01 * 0.85;
          const cx = Math.cos(theta) * orbitR;
          const cz = Math.sin(theta) * orbitR + 0.18;
          const cy = 3.76 + Math.sin(elapsedSec * 2.6) * 0.42 + Math.cos(theta * 2.0) * 0.18;
          // Tangent `(tx, tz)` and radial normal `(nx, nz)` so the whole 96-part Jian flies tip-first as one sleek blade!
          const tx = -Math.sin(theta);
          const tz = Math.cos(theta);
          const nx = Math.cos(theta);
          const nz = Math.sin(theta);
          out.pos[0] = (cx + tx * uBlade + nx * lateralOff) * mechaBlend + out.pos[0] * (1 - mechaBlend);
          out.pos[1] = (cy + uBlade * 0.10) * mechaBlend + out.pos[1] * (1 - mechaBlend);
          out.pos[2] = (cz + tz * uBlade + nz * lateralOff) * mechaBlend + out.pos[2] * (1 - mechaBlend);
          // Under Three.js 'XYZ' Euler: Rz(-pi/2) maps local +Y tip -> +X, then Ry(atan2(-tz, tx)) yaws +X -> (tx, 0, tz)!
          out.rot[0] = 0.16 * Math.sin(theta * 2.0);
          out.rot[1] = Math.atan2(-tz, tx);
          out.rot[2] = -Math.PI * 0.47;
        }
      } else if (truckBlend > 0.01 && nm.startsWith('CraneStandingRightLeg_')) {
        // Subtle serene crane breathing in wading mode
        out.pos[1] += Math.sin(elapsedSec * 1.8) * 0.02 * truckBlend;
      }
      break;
    }

    case 'b_whale': {
      if (mechaBlend > 0.01) {
        if (nm.startsWith('WhaleDivingBellHelm_') || nm.startsWith('WhaleSonarSearchlight_')) {
          const sonarSweep = Math.sin(elapsedSec * 1.45) * 0.28 * mechaBlend;
          out.rot[1] += sonarSweep;
        } else if (nm.startsWith('WhaleJawDomeShield_')) {
          const sideSign = Math.sign(spec.mechaPos[0]) || 1;
          const brace = coatFlareBoost01 * 0.22 * mechaBlend;
          out.pos[0] -= sideSign * brace * 0.35;
          out.pos[2] += brace;
        } else if (nm.startsWith('WhaleFlukeDivePlane_')) {
          const finTrim = Math.sin(elapsedSec * 2.0) * 0.09 * mechaBlend;
          out.rot[0] += finTrim;
        }
      } else if (truckBlend > 0.01 && nm.startsWith('WhaleBlowholeSpout_')) {
        const spout = Math.abs(Math.sin(elapsedSec * 1.8)) * 0.045 * truckBlend;
        out.pos[1] += spout;
      }
      break;
    }
  }
}

export function formatArthropodTransformPhaseReadout(
  charId: CybertronCharacterId,
  progress: number
): string | null {
  if (!isArthropodAvianMarineCharacter(charId)) return null;
  const p = clamp01(progress);

  const TABLE: Record<ArthropodAvianMarineId, [string, string, string, string]> = {
    b_scorpion: [
      '沙漠毒蝎巡猎态 · 锯齿液压巨螯威慑开合 + 八足横移 + 九节毒尾高悬',
      '双螯砸地撑起阶段 · 液压重钳猛扣地面撑起背甲 · 八条步足向肋部内折锁死',
      '毒尾拉弓过顶阶段 · 九节剧毒长尾如拉满弓弦越过头顶爆闪紫电',
      '低伏重钳狂战魔神态 · 双臂旋转锯齿粉碎巨钳 + 过顶电浆狙击毒针锁定',
    ],
    b_centipede: [
      '千足赤甲蜿蜒态 · 18节红黑背甲正弦游走 + 密集百足波浪律动',
      '首尾腾空莫比乌斯盘绕 · 虫躯凌空扭转废除方桶肚 · 露出纤细金属S形战脊',
      '百足重组六臂扇展 · 密集步足化作左右各三只阿修罗镰刀臂 + 尾节化九节长鞭',
      'S形外露战脊六臂阿修罗态 · 六臂猩红弯刀扇展 + 垂地高频电磁九节鞭锁定',
    ],
    b_cobra: [
      '眼镜王蛇昂首威慑态 · 前身离地高昂 + 眼镜纹宽颈兜摇晃 + 分叉蛇信喷电',
      '无足三圈盘蛇筑底 · 下半身60%蛇躯在地面盘成三圈呼吸蛇阵 · 绝不生出人腿',
      '盘心螺旋升起开冠 · 上半身如弹簧自蛇阵中心升起 · 颈兜立起法老皇冠肩领',
      '盘蛇底座娜迦蛇皇态 · 无足三圈盘蛇托举 + 法老皇冠领 + 双持毒牙刺剑锁定',
    ],
    b_bat: [
      '暗夜巨蝠静音扑翼态 · 7.4米黑红骨翼无声滑翔 + 超声波巨耳鼻叶声呐扫描',
      '暗紫声波迷雾倒挂翻转 · 释放超声波环在半空完成180°倒挂优雅翻转',
      '骨翼半拢化伯爵礼服 · 宽大蝠翼斜裹左肩与身前化作红黑内衬恶魔高领披风',
      '离地浮空哥特吸血鬼伯爵态 · 披风半掩身躯 + 猩红利爪托举暗紫脉冲球锁定',
    ],
    b_owl: [
      '机械夜枭静音巡狩态 · 锯齿消音飞羽滑翔 + 集音圆盘双金瞳270°诡异转首',
      '旋风金属羽茧升空 · 静音振翼拔高 · 双翼向内合拢化作高速旋转苍金羽茧',
      '燕尾风衣破茧无声落爪 · 双翼在胸前交叉斜叠成风衣 + 反曲猛禽铁爪落地',
      '拢翼风衣星瞳刺客态 · 燕尾风衣裹身 + 十二浮游羽镖 + 270°顿挫转首锁定',
    ],
    cyber_falcon: [
      '赛博猎鹰高空盘旋态 · 水滴流线机身收拢双翼进入超音速音爆俯冲',
      '垂直音爆俯冲破云 · 拉出洁白马赫音爆锥极速下坠 · 鹰首折入破风胸甲',
      '离地1.6米X翼暴展急刹 · 背后四片合金刀翼呈X字猛烈张开喷射蓝白离子羽流',
      '纯空战X翼截击机甲态 · 全程1.6米浮空不落地 + 背后X型刀翼 + 双腕光刀锁定',
    ],
    b_crane: [
      '丹顶仙鹤涉水独立态 · 朱砂丹顶 + 优雅S形雪白长颈 + 修长竹节单足立水',
      '单足点水折纸旋升 · 洁白双翼舒展沿单腿轴线如仙家折纸般轻盈螺旋上升',
      '水袖垂落鹤喙化剑 · S形鹤颈化九头身细腰 + 朱顶化赤玉高冠 + 长喙脱鞘化飞剑',
      '单足鹤立东方剑仙态 · 70%竹节长腿金鸡独立 + 白金水袖 + 悬空御风飞剑锁定',
    ],
    b_whale: [
      '百吨深海巨鲸巡游态 · 流线深蓝巨躯摆动6.4米水平尾鳍 + 腹褶发光 + 背孔喷水',
      '跃水破浪鲸歌腾空 · 伴随深海空灵鲸歌高高跃出水面划出百吨抛物巨弧',
      '巨颌裂盾胸鳍化锤 · 最高点上下鲸颌裂开扣死胸肩穹顶重盾 · 胸鳍化水压重锤',
      '深海无畏潜水钟泰坦态 · 穹顶重胸肩盾 + 探照潜水钟圆盔 + 双臂深水重锤锁定',
    ],
  };

  const phases = TABLE[charId];
  if (p < 0.14) return phases[0];
  if (p < 0.52) return phases[1];
  if (p < 0.90) return phases[2];
  return phases[3];
}
