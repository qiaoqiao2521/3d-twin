/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CybertronCharacterId } from './forgeCharacters';
import {
  type PartKinematicsSpec,
  type SignatureGroupMeta,
  clamp01,
  rotateVec3AroundAxis,
  smoothstep,
} from './forgeKinematics';
import type { ClassicWholeRigTrajectoryState } from './classicSevenProfiles';

export type JurassicTenCharacterId =
  | 'j_brachiosaurus'
  | 'j_stegosaurus'
  | 'j_triceratops'
  | 'j_velociraptor'
  | 'j_spinosaurus'
  | 'j_ankylosaurus'
  | 'j_pteranodon'
  | 'j_dilophosaurus'
  | 'j_parasaurolophus'
  | 'j_allosaurus';

export const JURASSIC_TEN_IDS: readonly JurassicTenCharacterId[] = [
  'j_brachiosaurus',
  'j_stegosaurus',
  'j_triceratops',
  'j_velociraptor',
  'j_spinosaurus',
  'j_ankylosaurus',
  'j_pteranodon',
  'j_dilophosaurus',
  'j_parasaurolophus',
  'j_allosaurus',
] as const;

export function isJurassicTenCharacter(
  charId: CybertronCharacterId
): charId is JurassicTenCharacterId {
  return (
    charId === 'j_brachiosaurus' ||
    charId === 'j_stegosaurus' ||
    charId === 'j_triceratops' ||
    charId === 'j_velociraptor' ||
    charId === 'j_spinosaurus' ||
    charId === 'j_ankylosaurus' ||
    charId === 'j_pteranodon' ||
    charId === 'j_dilophosaurus' ||
    charId === 'j_parasaurolophus' ||
    charId === 'j_allosaurus'
  );
}

/**
 * Bespoke 6 Isomorphic Conservation X-Ray Labels for all 10 Jurassic Dinosaur Characters.
 * Every button shortLabel and left-to-right order matches the user specification verbatim
 * and maps 1:1 to that dinosaur's 2,480-part conserved sub-assembly group.
 */
export const JURASSIC_10_SIGNATURE_GROUPS: Record<JurassicTenCharacterId, SignatureGroupMeta[]> = {
  j_brachiosaurus: [
    {
      id: 'windshield_matrix',
      shortLabel: '超长龙颈·轨道狙击炮',
      mappingTitle: '12米天鹅式超长机械龙颈绝不藏匿 → 笔直折叠架在右肩上的超视距电磁轨道狙击巨炮 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '前柱化臂·托炮架',
      mappingTitle: '前高后低擎天前肢立柱 → 双手稳稳托扶右肩轨道巨炮的重型液压托炮架双臂 (480件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '巨躯立堡·重胸甲',
      mappingTitle: '庞大蜥脚类胸腹腔翻转直立 → 重装防空炮塔身躯与高能电容胸甲 (420件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '后柱折膝·跪射姿',
      mappingTitle: '粗壮后肢屈膝锁死 → 右膝重重跪地锚定、左腿大弓步支撑的单膝跪射下盘 (580件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '龙尾抵地·止退犁',
      mappingTitle: '修长平衡龙尾向后下翻刺入地面 → 抵消电磁轨道炮恐怖后坐力的液压止退驻锄犁 (360件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '潜望测距盔·鹰眼',
      mappingTitle: '超视距火控潜望狙击头雕 + 右眼降下精密十字激光测距仪 (280件)',
    },
  ],

  j_stegosaurus: [
    {
      id: 'grille_abdomen',
      shortLabel: '菱形背板·浮游剑阵',
      mappingTitle: '背部14片硕大五边形散热骨板全部脱钩 → 在机甲背后半空排成缓缓旋转的赛博光轮浮游飞剑阵 (420件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '四刺龙尾·狼牙太刀',
      mappingTitle: '末端四根致命骨刺龙尾抽长定型 → 双手于左腰侧反握蓄力的重型四刺狼牙大太刀 (360件)',
    },
    {
      id: 'windshield_matrix',
      shortLabel: '低伏龙首·护心镜',
      mappingTitle: '低伏窄长剑龙头骨向内收拢扣合 → 东洋武士胴丸胸甲与赤金护心镜核心 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '粗壮四足·武士胫甲',
      mappingTitle: '粗壮四足层叠收束 → 极度压低重心的居合拔刀半蹲草摺裙甲与武士笼手胫甲 (580件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '脊槽导轨·光轮环',
      mappingTitle: '背脊双排骨板插槽导轨展开 → 背后磁悬浮光轮环发生器与左腰反握拔刀双臂 (480件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '斗笠剑鬼盔·居合',
      mappingTitle: '压低帽檐的赛博浪人斗笠剑鬼头雕 + 左腰太刀居合充能鞘轨 (280件)',
    },
  ],

  j_triceratops: [
    {
      id: 'windshield_matrix',
      shortLabel: '巨型颈盾·左臂塔盾',
      mappingTitle: '整块宽大三角龙头骨颈盾拆下横移扣死左前臂 → 遮挡大半身躯的三刺绝对防御重型塔盾 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '双眉长角·螺旋钻枪',
      mappingTitle: '双眉锋利长角拧合重组 → 右手平端从盾牌缺口直刺前方的高转速破城螺旋钻枪与顶盾双臂 (480件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '鼻角上翻·独角重盔',
      mappingTitle: '前吻短鼻角上翻锁定 → 斯巴达方阵高冠独角重卫头盔与盾隙锁定光学镜 (280件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '厚重肩胛·冲锋胸铠',
      mappingTitle: '野蛮冲顶的厚重角龙肩胛与肋腔 → 侧倾40°沉肩顶盾前压的冲锋重铠胸腹 (420件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '柱状四肢·重装战靴',
      mappingTitle: '刨地蓄力的四根粗壮柱状腿 → 前后大跨步死死钉住地面的斯巴达重装战靴 (580件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '断尾化锤·后腰挂',
      mappingTitle: '粗短有力的角龙断尾折叠横挂 → 后腰配重破甲流星战锤与盾牌液压撑杆 (360件)',
    },
  ],

  j_velociraptor: [
    {
      id: 'six_wheels',
      shortLabel: '镰刀后趾·反手双腕刃',
      mappingTitle: '后足第二趾巨大弧形镰刀杀戮爪翻转放大 → 双手反握斜背身后的高频振动弧形双腕刃 (360件)',
    },
    {
      id: 'windshield_matrix',
      shortLabel: '迅捷龙首·咬合胸甲',
      mappingTitle: '机警微抖窥探的流线窄长龙首收紧咬合 → 俯身前倾55°几乎贴地的暗影刺客胸甲 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '平衡细尾·背挂手里剑',
      mappingTitle: '高速折线弹跳的硬直平衡细尾折叠交叉 → 后背斜挂的巨型十字风魔手里剑与精瘦蜂腰 (420件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '反曲弹簧腿·疾风靴',
      mappingTitle: '高敏驰龙反曲后肢 → 左腿大跨步前弓、右腿向后蹬直的瞬步冲刺疾风战靴 (580件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '羽状背棘·忍者飘带',
      mappingTitle: '前肢刀羽与背棘向脑后流线扬起 → 随疾风摆动的赛博金属忍者飘带与反手双臂 (480件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '狭长猎杀目镜·潜行',
      mappingTitle: '贴地冲刺流线暗影忍者面罩头雕 + 狭长猩红猎杀光学目镜 (280件)',
    },
  ],

  j_spinosaurus: [
    {
      id: 'grille_abdomen',
      shortLabel: '半月棘帆·双肩死神火翼',
      mappingTitle: '背部耸立的巨大半月形等离子散热棘帆一分为二 → 双肩后上方燃烧橙蓝火光的巨型死神镰刀翼 (420件)',
    },
    {
      id: 'windshield_matrix',
      shortLabel: '鳄形长吻·战戟前锋',
      mappingTitle: '开合撕咬的修长鳄鱼窄吻抽长锁定 → 6米双头分水战戟前端高速旋转的螺旋破浪戟锋 (360件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '桨状扁尾·战戟长柄',
      mappingTitle: '如船橹摆动的宽扁两栖桨尾与长吻首尾相接 → 斜扛于右肩头的6米超长分水战戟长柄与尾刃 (360件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '两栖胸腔·水冷胸炉',
      mappingTitle: '两栖霸主深厚胸腔与强壮后肢 → 狂暴高大的海皇水冷等离子胸炉与重踏战腿 (580件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '利爪前肢·倒刺护腕',
      mappingTitle: '撕裂鱼群的巨型钩爪前肢 → 布满逆向鲨齿倒刺的护腕与霸气扛戟双臂 (480件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '棘冠海皇头雕·狂暴',
      mappingTitle: '三叉棘冠深渊狂皇头雕 + 战戟高压蒸汽涡流环 (280件)',
    },
  ],

  j_ankylosaurus: [
    {
      id: 'grille_abdomen',
      shortLabel: '多边刺甲·玄武背壳',
      mappingTitle: '浑身带刺多边形重装骨甲板完整翻扣后背与肩头 → 高宽比1:1矮壮重坦的玄武铁龟背壳盾 (420件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '巨型尾锤·锁链流星锤',
      mappingTitle: '尾部硕大实心骨质重锤脱出 → 砸在身侧地面高速旋转冒火花的巨型带刺流星骨锤 (360件)',
    },
    {
      id: 'windshield_matrix',
      shortLabel: '尾椎骨节·柔性铁链',
      mappingTitle: '尾椎装甲骨节逐节抽拉解锁 → 双手紧握拖拽地面流星重锤的垂坠柔性重装铁链 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '坦克腹底·防爆胸板',
      mappingTitle: '紧贴地面的重装坦克腹甲与前肢 → 超宽厚实防爆反应装甲胸板与拖拽铁链的粗壮双臂 (480件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '矮壮四足·铆地重靴',
      mappingTitle: '四根敦实承重短柱足 → 扎稳马步如重锤铆入地面的矮人破坏神重靴 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '防爆圆桶盔·霸体',
      mappingTitle: '深嵌玄武龟壳领圈内的矮人防爆圆桶重盔 + 霸体熔炉核心 (280件)',
    },
  ],

  j_pteranodon: [
    {
      id: 'windshield_matrix',
      shortLabel: '尖喙头冠·复合激光大弓',
      mappingTitle: '超长破风尖喙与脑后平衡头冠脱开上下对称展开 → 左手平伸持握并绷紧蓝色激光弦的复合巨弓 (360件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '超宽翼膜·单肩猎人披风',
      mappingTitle: '8.4米滑翔翼膜不对称折叠垂落右肩 → 随高空风流飘动的单侧潇洒猎人披风与满月拉弓双臂 (480件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '翼指骨节·浮游箭羽舱',
      mappingTitle: '修长翼指骨节解构悬停 → 悬浮于身侧待命齐射的光束浮游箭羽舱与瞄准光矢 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '轻质龙骨·空战胸甲',
      mappingTitle: '中空轻质飞行龙骨收束 → 侧身扭腰75°凌空悬停的纤细游侠空战胸甲 (420件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '抓握后爪·浮空钩足',
      mappingTitle: '高空抓握后爪向下舒展 → 双足全程离地1.5米高空悬停的逆向空战钩足 (580件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '破风流线尖盔·锁敌',
      mappingTitle: '斜向锁敌的破风流线长冠游侠头雕 + 右手满弦等离子箭簇 (280件)',
    },
  ],

  j_dilophosaurus: [
    {
      id: 'windshield_matrix',
      shortLabel: '折叠颈伞·双持奇门铁扇',
      mappingTitle: '颈部两侧绚丽圆形折叠颈伞拆下入掌 → 右手半掩面庞、左手斜指前方的双持锯齿钢铁毒扇 (360件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '双月头冠·鬼面妖盔',
      mappingTitle: '头顶醒目半月双冠保留锁定 → 歪头16°邪魅窥视的诡道妖术师鬼面头盔 (280件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '毒腺喉囊·荧光生化炉',
      mappingTitle: '喷吐腐蚀电浆的膨胀毒腺喉囊 → 胸口泛动荧光绿波纹的生化电浆反应炉 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '灵巧前爪·暗器袖箭',
      mappingTitle: '灵巧奇袭前爪化作护臂机匣 → 暗藏毒针袖箭的双腕与一遮一指奇门舞扇双臂 (480件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '弹跳后肢·鬼步曲腿',
      mappingTitle: '敏捷弹跳双足 → 侧身半蹲蓄势幻影鬼步的修长反曲妖术腿甲 (580件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '斑斓长尾·毒雾喷管',
      mappingTitle: '斑斓细长龙尾盘折后腰 → 持续散逸荧光绿电浆烟幕的双侧弯曲毒雾排气管 (360件)',
    },
  ],

  j_parasaurolophus: [
    {
      id: 'windshield_matrix',
      shortLabel: '管状头冠·次声波号角炮',
      mappingTitle: '优美超长弯曲管状共鸣鼻冠与颈腔滑落展开 → 双手胸腹前斜托的重型号角状次声波扩音巨炮 (360件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '共鸣腔体·低音炮胸甲',
      mappingTitle: '胸腔声学气囊翻转重组 → 微后仰12°平衡重心的双联装重低音共振振膜胸甲 (420件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '扁平吻部·分音护肩',
      mappingTitle: '鸭嘴状扁平吻部左右外翻 → 高频分音阵列护肩与双手稳稳托炮的修长炮手双臂 (480件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '强健后腿·减震驻立腿',
      mappingTitle: '昂首阔步的鸟脚类强健后腿 → 带液压声学阻尼器的前后开立减震驻射长腿 (580件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '宽扁龙尾·声学稳定翼',
      mappingTitle: '宽扁平衡龙尾向斜后方分叉舒展 → 音叉状双联装声学调谐稳定背翼 (360件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '调音律动头盔·声呐',
      mappingTitle: '律动频谱声呐目镜炮手头雕 + 炮口前方持续扩散的空气折射同心声波环 (280件)',
    },
  ],

  j_allosaurus: [
    {
      id: 'windshield_matrix',
      shortLabel: '怒张龙首·吞天兽面胸',
      mappingTitle: '战斧般大角度张口猛劈的整颗异特龙头颅直接扣在胸口正中 → 张口咆哮咬合的兽面吞天胸甲 (360件)',
    },
    {
      id: 'six_wheels',
      shortLabel: '背脊尾刃·双持链锯战斧',
      mappingTitle: '锯齿背脊与尾刃从中裂开飞入双掌 → 呈十字交叉向外狂野劈开的高速旋转双持链锯战斧 (360件)',
    },
    {
      id: 'commander_head_weapons',
      shortLabel: '眼上双角·恶鬼角盔',
      mappingTitle: '眼眶上方一对尖锐赤红眉角拔起 → 狂暴前压咆哮的赤角恶鬼狂战士头雕 (280件)',
    },
    {
      id: 'smokestack_shoulders',
      shortLabel: '三指前爪·撕裂肩刺',
      mappingTitle: '凶狠抓挠的三指巨型利爪外翻上肩 → 狰狞撕裂肩刺重甲与交叉挥斧的狂暴双臂 (480件)',
    },
    {
      id: 'chassis_legs_wings',
      shortLabel: '肌肉后肢·狂奔战腿',
      mappingTitle: '爆发力极强的掠食者肌肉后肢 → 双腿大步外跨、重心狂野前压的狂战士冲锋战腿 (580件)',
    },
    {
      id: 'grille_abdomen',
      shortLabel: '背部排气管·狂化喷口',
      mappingTitle: '肋腔散热脊管向上翻折 → 背部持续喷吐赤红热浪的八联装狂化增压排气管与重装腹肌 (420件)',
    },
  ],
};

/**
 * Evaluates the bespoke whole-body dinosaur transformation stunt trajectory (`p \in (0, 1)`)
 * for all 10 Jurassic characters. Guarantees exact zero residual offset at `p = 0` and `p = 1`
 * (`C^2` boundary continuity) and road clearance (`minWorldY >= 0`).
 */
export function evaluateJurassicWholeRigTrajectoryInPlace(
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

  if (!isJurassicTenCharacter(charId) || p <= 0.002 || p >= 0.998) {
    return out;
  }

  out.active = true;

  switch (charId) {
    case 'j_brachiosaurus': {
      // Hindlegs bend & drop right knee into asphalt locking recoil spade -> torso rotates upright -> long neck slides onto shoulder rail!
      const riseEnv = Math.sin(Math.PI * clamp01((p - 0.08) / 0.68));
      const kneelLock = p > 0.68 && p < 0.92 ? Math.sin(((p - 0.68) / 0.24) * Math.PI) : 0;
      out.pivotY = 1.85 + p * 0.85;
      out.liftY = Math.max(0, 0.78 * riseEnv - 0.14 * kneelLock);
      out.forwardSurgeZ = -0.45 * riseEnv; // Braces backward against recoil spade
      out.pitchRad = -0.32 * riseEnv + 0.08 * kneelLock;
      out.slamImpactWindow = p >= 0.70 && p <= 0.79;
      return out;
    }

    case 'j_stegosaurus': {
      // Tucked forward somersault vault (+360° pitch flip!) -> 14 dorsal plates fan into floating halo -> katana draw lock!
      const rollU = clamp01((p - 0.05) / 0.62);
      const rollSin = Math.sin(Math.PI * rollU);
      const spin = smoothstep(0.05, 0.95, rollU);
      out.pivotY = 1.55 + p * 0.95;
      out.liftY = rollU > 0 && rollU < 1 ? 3.25 * Math.pow(rollSin, 0.86) : 0;
      out.forwardSurgeZ = 0.75 * Math.sin(Math.PI * p);
      out.pitchRad = rollU > 0 && rollU < 1 ? spin * Math.PI * 2 : 0;
      out.vortexIntensity01 = Math.sin(Math.PI * clamp01((p - 0.35) / 0.55));
      return out;
    }

    case 'j_triceratops': {
      // Full-speed bull-charge forward surge -> hard emergency skid brake blasting shockwave -> rear leg heavy phalanx stomp!
      const chargeSurge = Math.sin(Math.PI * clamp01(p / 0.42));
      const brakePitch = Math.sin(Math.PI * clamp01((p - 0.18) / 0.36));
      const stompHop = Math.sin(Math.PI * clamp01((p - 0.42) / 0.44));
      out.pivotY = 1.52 + p * 1.05;
      out.forwardSurgeZ = 1.18 * chargeSurge * (1 - smoothstep(0.32, 0.88, p));
      out.liftY = 0.92 * stompHop;
      out.pitchRad = 0.24 * brakePitch - 0.28 * stompHop;
      out.slamImpactWindow = (p >= 0.24 && p <= 0.32) || (p >= 0.78 && p <= 0.85);
      return out;
    }

    case 'j_velociraptor': {
      // High-speed dash -> single-claw push-off into 360° Aerial Side-Cartwheel -> low-crouch shinobi slide landing!
      const cartU = clamp01((p - 0.08) / 0.68);
      const cartSin = Math.sin(Math.PI * cartU);
      const cartSpin = smoothstep(0.06, 0.94, cartU);
      out.pivotY = 1.48 + p * 0.82;
      out.lateralShiftX = 0.76 * Math.sin(Math.PI * clamp01(p / 0.82)) * (1 - smoothstep(0.68, 0.96, p));
      out.liftY = cartU > 0 && cartU < 1 ? 2.95 * Math.pow(cartSin, 0.85) : 0;
      out.rollRad = cartU > 0 && cartU < 1 ? cartSpin * Math.PI * 2 : 0;
      out.pitchRad = 0.26 * cartSin;
      return out;
    }

    case 'j_spinosaurus': {
      // Rears head roaring skyward -> dorsal sail splits blasting steam -> 6m halberd butt slams the ground!
      const rearEnv = Math.sin(Math.PI * clamp01((p - 0.06) / 0.64));
      out.pivotY = 1.82 + p * 1.15;
      out.liftY = 1.15 * rearEnv;
      out.pitchRad = -0.48 * rearEnv;
      out.vortexIntensity01 = rearEnv;
      out.slamImpactWindow = p >= 0.78 && p <= 0.86;
      return out;
    }

    case 'j_ankylosaurus': {
      // Tucks into spiked shell -> high-speed 720° gyroscopic top-spin launch -> heavy meteor-mace ground slam!
      const spinU = clamp01((p - 0.06) / 0.68);
      const spinSin = Math.sin(Math.PI * spinU);
      const topSpin = smoothstep(0.04, 0.96, spinU);
      out.pivotY = 1.25 + p * 0.75;
      out.liftY = spinU > 0 && spinU < 1 ? 2.45 * Math.pow(spinSin, 0.84) : 0;
      out.yawRad = spinU > 0 && spinU < 1 ? topSpin * Math.PI * 4 : 0; // 720° top-spin!
      out.pitchRad = -0.18 * spinSin;
      out.vortexIntensity01 = spinSin;
      out.slamImpactWindow = p >= 0.76 && p <= 0.85;
      return out;
    }

    case 'j_pteranodon': {
      // High-altitude dive swoop + 360° folded-wing barrel roll -> snaps open compound laser bow in mid-air hover!
      const diveU = clamp01((p - 0.05) / 0.74);
      const diveSin = Math.sin(Math.PI * diveU);
      const roll = smoothstep(0.08, 0.92, diveU);
      out.pivotY = 2.15 + p * 1.05;
      out.liftY = 1.85 * diveSin;
      out.forwardSurgeZ = 0.85 * Math.sin(Math.PI * p);
      out.rollRad = diveU > 0 && diveU < 1 ? roll * Math.PI * 2 : 0;
      out.pitchRad = 0.42 * Math.sin(diveU * Math.PI * 2) * diveSin;
      return out;
    }

    case 'j_dilophosaurus': {
      // Frill snaps open spraying green plasma smoke -> agile corkscrew back-twist flip in smoke -> twin fans snap open!
      const flipU = clamp01((p - 0.10) / 0.72);
      const flipSin = Math.sin(Math.PI * flipU);
      const twist = smoothstep(0.06, 0.94, flipU);
      out.pivotY = 1.55 + p * 0.95;
      out.lateralShiftX = -0.58 * flipSin;
      out.liftY = flipU > 0 && flipU < 1 ? 2.35 * flipSin : 0;
      out.yawRad = flipU > 0 && flipU < 1 ? twist * Math.PI * 2 : 0;
      out.rollRad = -0.35 * Math.sin(twist * Math.PI * 2) * flipSin;
      out.vortexIntensity01 = Math.sin(Math.PI * clamp01(p / 0.48));
      return out;
    }

    case 'j_parasaurolophus': {
      // Rears head blasting concentric sonic shockwave -> graceful recoil back-leap standing upright -> horn cannon cradle!
      const leapU = clamp01((p - 0.08) / 0.68);
      const leapSin = Math.sin(Math.PI * leapU);
      out.pivotY = 1.75 + p * 1.05;
      out.liftY = 1.95 * leapSin;
      out.forwardSurgeZ = -0.92 * Math.sin(Math.PI * p); // Acoustic recoil back-leap!
      out.pitchRad = -0.34 * leapSin;
      out.vortexIntensity01 = Math.sin(Math.PI * clamp01(p / 0.45));
      return out;
    }

    case 'j_allosaurus': {
      // Ferocious predator pounce forward leap -> skull slams down onto chest core -> wide dual-chainsaw berserker stomp!
      const pounceU = clamp01((p - 0.06) / 0.68);
      const pounceSin = Math.sin(Math.PI * pounceU);
      out.pivotY = 1.68 + p * 0.95;
      out.liftY = 2.25 * Math.pow(pounceSin, 0.85);
      out.forwardSurgeZ = 1.05 * Math.sin(Math.PI * clamp01(p / 0.85)) * (1 - smoothstep(0.70, 0.98, p));
      out.pitchRad = 0.36 * Math.sin(pounceU * Math.PI * 2) * pounceSin;
      out.slamImpactWindow = p >= 0.72 && p <= 0.81;
      return out;
    }
  }
}

export interface JurassicLivePoseIO {
  pos: [number, number, number];
  rot: [number, number, number];
}

/**
 * Zero-GC per-part live paleontological habit & bespoke mecha class micro-dynamics
 * for all 10 Jurassic characters. Mutates `io` in place with zero heap allocations.
 */
export function applyJurassicPartLiveDynamicsInPlace(
  charId: CybertronCharacterId,
  spec: PartKinematicsSpec,
  p: number,
  altBlend: number,
  mechaBlend: number,
  elapsedSec: number,
  _wheelSpinRad: number,
  _steerAngleRad: number,
  io: JurassicLivePoseIO
): void {
  if (!isJurassicTenCharacter(charId)) return;
  const name = spec.name;

  switch (charId) {
    // -------------------------------------------------------------------------
    // 1. BRACHIOSAURUS (12m Cloud-Scanning Swan Neck <-> Kneeling Over-Shoulder Railgun)
    // -------------------------------------------------------------------------
    case 'j_brachiosaurus': {
      if (altBlend > 0.01 && name.startsWith('BrachioNeckRail_')) {
        // 12m swan neck slowly & gracefully scanning the clouds left/right!
        const uNeck = clamp01((spec.truckPos[1] - 2.15) / 2.95);
        const scanYaw = Math.sin(elapsedSec * 0.72) * 0.38 * uNeck * altBlend;
        const scanBob = Math.cos(elapsedSec * 1.15) * 0.16 * uNeck * altBlend;
        io.pos[0] += scanYaw * 1.15 * uNeck;
        io.pos[1] += scanBob;
        io.rot[1] += scanYaw;
      }
      if (mechaBlend > 0.01) {
        if (name.startsWith('BrachioNeckRail_')) {
          // Sequential electromagnetic railgun capacitor recoil/charge ripple along barrel!
          const zNorm = clamp01((io.pos[2] + 1.8) / 5.4);
          const pulse = Math.max(0, Math.sin(elapsedSec * 6.5 - zNorm * 7.5));
          io.pos[1] += pulse * 0.022 * mechaBlend;
          io.pos[2] -= Math.pow(Math.max(0, Math.sin(elapsedSec * 1.4)), 8.0) * 0.14 * mechaBlend;
        } else if (name.startsWith('BrachioRangefinder_')) {
          // Precision right-eye cross-hair rangefinder micro-locking scan
          io.rot[2] += Math.sin(elapsedSec * 3.2) * 0.18 * mechaBlend;
        }
      }
      return;
    }

    // -------------------------------------------------------------------------
    // 2. STEGOSAURUS (Breathing Dorsal Plates & Sweeping Thagomizer <-> 14-Blade Orbiting Halo Samurai)
    // -------------------------------------------------------------------------
    case 'j_stegosaurus': {
      if (altBlend > 0.01) {
        if (name.startsWith('StegoHaloBlade_')) {
          // Alternating respiratory radiator expansion of the 2 dorsal rows
          const sideSign = spec.truckPos[0] < 0 ? -1 : 1;
          const resp = Math.sin(elapsedSec * 3.4 + sideSign * 1.2 + spec.id * 0.25) * 0.055 * altBlend;
          io.pos[1] += Math.abs(resp);
          io.rot[2] += sideSign * resp * 1.4;
        } else if (name.startsWith('StegoGreatTachi_')) {
          // Menacing wide side-to-side horizontal sweep of the 4-spiked Thagomizer tail!
          const uTail = clamp01((-spec.truckPos[2] - 1.15) / 2.6);
          const whip = Math.sin(elapsedSec * 2.8 - uTail * 1.1) * 0.58 * uTail * altBlend;
          io.pos[0] += whip;
          io.rot[1] += whip * 0.52;
        }
      }
      if (mechaBlend > 0.01 && name.startsWith('StegoHaloBlade_')) {
        // 14 pentagonal blades slowly orbiting in a cyber sword-halo behind back (`x-y` plane around `[0, 4.18, -0.78]`)!
        const cx = 0.0;
        const cy = 4.18;
        const cz = -0.78;
        const spinTheta = elapsedSec * 0.62 * mechaBlend;
        const rotated = rotateVec3AroundAxis(
          io.pos[0] - cx,
          io.pos[1] - cy,
          io.pos[2] - cz,
          0,
          0,
          1,
          spinTheta
        );
        const hoverPulse = Math.sin(elapsedSec * 3.0 + spec.id * 0.4) * 0.06 * mechaBlend;
        io.pos[0] = cx + rotated[0] * (1.0 + hoverPulse * 0.4);
        io.pos[1] = cy + rotated[1] * (1.0 + hoverPulse * 0.4);
        io.pos[2] = cz + rotated[2] + hoverPulse;
        io.rot[2] += spinTheta;
      }
      return;
    }

    // -------------------------------------------------------------------------
    // 3. TRICERATOPS (Hoof-Pawing Bull Charge <-> 40° Spartan Tower-Shield & Spinning Spiral Drill)
    // -------------------------------------------------------------------------
    case 'j_triceratops': {
      if (altBlend > 0.01) {
        if (name.startsWith('TriceraForeHoof_') && spec.truckPos[0] > 0) {
          // Aggressive right-forehoof ground-pawing scrape!
          const pawPhase = (elapsedSec * 1.8) % 1.0;
          const scrape = pawPhase < 0.45 ? Math.sin((pawPhase / 0.45) * Math.PI) : 0;
          io.pos[1] += scrape * 0.18 * altBlend;
          io.pos[2] += Math.cos(pawPhase * Math.PI * 2) * 0.22 * scrape * altBlend;
        } else if (spec.group === 'windshield_matrix') {
          // Lowered 3-horn head menacing charge bob
          const nod = Math.sin(elapsedSec * 3.6) * 0.06 * altBlend;
          io.pos[1] -= Math.abs(nod);
          io.rot[0] += nod * 1.4;
        }
      }
      if (mechaBlend > 0.01 && name.startsWith('TriceraSpiralDrill_')) {
        // High-RPM spinning siege drill-lance around its forward thrust axis (`[+0.68, 3.86, z]`)!
        const dCx = 0.68;
        const dCy = 3.86;
        const spin = elapsedSec * 15.5 * mechaBlend;
        const dx = io.pos[0] - dCx;
        const dy = io.pos[1] - dCy;
        const c = Math.cos(spin);
        const s = Math.sin(spin);
        io.pos[0] = dCx + dx * c - dy * s;
        io.pos[1] = dCy + dx * s + dy * c;
        io.pos[2] += Math.sin(elapsedSec * 28.0) * 0.025 * mechaBlend;
        io.rot[2] += spin;
      }
      return;
    }

    // -------------------------------------------------------------------------
    // 4. VELOCIRAPTOR (Twitching Head & Tapping Sickle Claw <-> 55° Crouch Shinobi Reverse-Scythes)
    // -------------------------------------------------------------------------
    case 'j_velociraptor': {
      if (altBlend > 0.01) {
        if (name.startsWith('RaptorHeadChest_')) {
          // Avian predator rapid micro-jitter head peek!
          const jitter = Math.sin(elapsedSec * 13.5) * Math.pow(Math.max(0, Math.sin(elapsedSec * 2.1)), 3.0);
          io.pos[0] += jitter * 0.09 * altBlend;
          io.rot[1] += jitter * 0.26 * altBlend;
        } else if (name.startsWith('RaptorReverseBlade_')) {
          // Iconic curved 2nd-toe sickle claw tapping the floor crisply!
          const tap = Math.pow(Math.max(0, Math.sin(elapsedSec * 5.2 + (spec.truckPos[0] > 0 ? 0 : 1.6))), 4.0);
          io.pos[1] += tap * 0.19 * altBlend;
          io.rot[0] -= tap * 0.55 * altBlend;
        }
      }
      if (mechaBlend > 0.01) {
        if (name.startsWith('RaptorReverseBlade_')) {
          // High-frequency ultrasonic blade hum on reverse-grip wrist-scythes
          io.pos[1] += Math.sin(elapsedSec * 42.0 + spec.id) * 0.012 * mechaBlend;
        } else if (name.startsWith('RaptorNinjaScarf_')) {
          // Streaming cybernetic shinobi scarf billowing in slipstream!
          const distBack = Math.max(0, -io.pos[2] - 0.15);
          const wave = Math.sin(elapsedSec * 7.8 - distBack * 3.4) * 0.16 * distBack * mechaBlend;
          io.pos[0] += wave;
          io.pos[1] += Math.cos(elapsedSec * 6.4 - distBack * 2.8) * 0.09 * distBack * mechaBlend;
        } else if (name.startsWith('RaptorBackShuriken_')) {
          io.rot[2] += elapsedSec * 1.8 * mechaBlend;
        }
      }
      return;
    }

    // -------------------------------------------------------------------------
    // 5. SPINOSAURUS (Crocodile Jaw Snap & Sculling Tail <-> Flaming Reaper Sail-Wings & 6m Halberd)
    // -------------------------------------------------------------------------
    case 'j_spinosaurus': {
      if (altBlend > 0.01) {
        if (name.startsWith('SpinoLowerJaw_')) {
          const bite = Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 2.9), 2.2) * 0.34 * altBlend;
          io.pos[1] -= bite * 0.32;
          io.rot[0] += bite;
        } else if (name.startsWith('SpinoPaddleShaft_')) {
          // Sculling amphibious oar-tail wave!
          const uTail = clamp01((-spec.truckPos[2] - 0.8) / 2.8);
          const oar = Math.sin(elapsedSec * 3.4 - uTail * 2.2) * 0.42 * uTail * altBlend;
          io.pos[0] += oar;
          io.rot[1] += oar * 0.55;
        }
      }
      if (mechaBlend > 0.01 && name.startsWith('SpinoReaperFireWing_')) {
        // Twin colossal shoulder Grim-Reaper fire-wings pulsing with plasma heat!
        const sideSign = io.pos[0] < 0 ? -1 : 1;
        const flameFlare = Math.sin(elapsedSec * 4.2 + Math.abs(io.pos[0]) * 1.5) * 0.09 * mechaBlend;
        io.pos[0] += sideSign * flameFlare;
        io.pos[1] += Math.abs(flameFlare) * 1.25;
        io.rot[2] -= sideSign * flameFlare * 0.65;
      }
      return;
    }

    // -------------------------------------------------------------------------
    // 6. ANKYLOSAURUS (Low Spiked Tank & Sweeping Tail-Club <-> 1:1 Xuanwu Tank & Ground Meteor Mace)
    // -------------------------------------------------------------------------
    case 'j_ankylosaurus': {
      if (altBlend > 0.01 && name.startsWith('AnkyloMeteorMace_')) {
        // Heavy low-altitude horizontal bone-club sweep!
        const sweep = Math.sin(elapsedSec * 2.4) * 0.68 * altBlend;
        io.pos[0] += sweep;
        io.rot[1] += sweep * 0.45;
      }
      if (mechaBlend > 0.01) {
        if (name.startsWith('AnkyloMeteorMace_')) {
          // Giant spiked meteor wrecking-ball spinning & grinding sparks on the asphalt around `[+1.86, 0.56, +0.92]`!
          const mCx = 1.86;
          const mCy = 0.56;
          const mCz = 0.92;
          const spin = elapsedSec * 5.8 * mechaBlend;
          const rotated = rotateVec3AroundAxis(
            io.pos[0] - mCx,
            io.pos[1] - mCy,
            io.pos[2] - mCz,
            0.35,
            0.85,
            0.38,
            spin
          );
          io.pos[0] = mCx + rotated[0];
          io.pos[1] = Math.max(0.12, mCy + rotated[1]);
          io.pos[2] = mCz + rotated[2];
          io.rot[0] += spin * 0.6;
          io.rot[1] += spin * 0.8;
        } else if (name.startsWith('AnkyloFlexChain_')) {
          // Heavy iron chain catenary sag tremor under wrecking-ball torque!
          io.pos[1] += Math.sin(elapsedSec * 11.0 + spec.id * 0.5) * 0.028 * mechaBlend;
        }
      }
      return;
    }

    // -------------------------------------------------------------------------
    // 7. PTERANODON (Gliding Thermal Bank <-> Airborne 75° Twisted Hover Sky-Archer + Cloak)
    // -------------------------------------------------------------------------
    case 'j_pteranodon': {
      if (mechaBlend > 0.01) {
        // Whole airborne ranger gently levitates & breathes in mid-air (`minY >= 1.48m`)!
        const hoverY = Math.sin(elapsedSec * 2.15) * 0.14 * mechaBlend;
        io.pos[1] += hoverY;
        if (name.startsWith('PteraHunterCloak_')) {
          // Dashing single-shoulder hunter cloak billowing in high-altitude wind!
          const drop = Math.max(0, 4.85 - io.pos[1]);
          const wind = Math.sin(elapsedSec * 4.6 - drop * 1.9) * 0.14 * (0.3 + drop * 0.35) * mechaBlend;
          io.pos[0] += wind;
          io.pos[2] -= Math.abs(wind) * 0.65;
        } else if (name.startsWith('PteraBowString_')) {
          // Taut blue energy bowstring high-frequency harmonic thrum
          io.pos[0] += Math.sin(elapsedSec * 52.0 + spec.id) * 0.014 * mechaBlend;
        } else if (name.startsWith('PteraFloatingQuiver_')) {
          io.pos[1] += Math.sin(elapsedSec * 3.4 + spec.id * 0.7) * 0.08 * mechaBlend;
        }
      }
      return;
    }

    // -------------------------------------------------------------------------
    // 8. DILOPHOSAURUS (Vibrating Neck Frill <-> Half-Masked Twin Iron Venom Fans Trickster)
    // -------------------------------------------------------------------------
    case 'j_dilophosaurus': {
      if (altBlend > 0.01 && name.startsWith('DilophoIronFan_')) {
        // Sudden rattling vibration of the flared colorful neck frills!
        const rattle = Math.sin(elapsedSec * 26.0 + spec.id) * 0.032 * altBlend;
        io.pos[0] += (spec.truckPos[0] < 0 ? -1 : 1) * Math.abs(rattle) * 1.6;
        io.rot[2] += rattle * 2.2;
      }
      if (mechaBlend > 0.01) {
        if (name.startsWith('DilophoIronFan_R_')) {
          // Right iron fan poised near face gently fluttering slyly
          const flutter = Math.sin(elapsedSec * 3.8) * 0.08 * mechaBlend;
          io.rot[2] += flutter;
          io.pos[1] += flutter * 0.18;
        } else if (name.startsWith('DilophoIronFan_L_')) {
          // Left iron fan pointing forward pulsing venom mist
          const slash = Math.sin(elapsedSec * 4.4 + 1.1) * 0.11 * mechaBlend;
          io.rot[1] += slash;
          io.pos[2] += Math.abs(slash) * 0.24;
        }
      }
      return;
    }

    // -------------------------------------------------------------------------
    // 9. PARASAUROLOPHUS (Resonant Trombone Call <-> Two-Handed Subwoofer Sonic Horn Cannon)
    // -------------------------------------------------------------------------
    case 'j_parasaurolophus': {
      if (altBlend > 0.01 && name.startsWith('ParasaurSonicRing_')) {
        // Visible concentric low-frequency infrasonic rings pulsing around the trombone crest!
        const cyc = (elapsedSec * 1.35 + (spec.id % 4) * 0.25) % 1.0;
        io.pos[1] += cyc * 0.65 * altBlend;
        io.pos[2] += cyc * 0.85 * altBlend;
      }
      if (mechaBlend > 0.01) {
        if (name.startsWith('ParasaurSonicRing_')) {
          // Concentric air-refraction sonic wave rings continuously expanding forward from horn muzzle!
          const ringGroup = spec.id % 3;
          const cyc = (elapsedSec * 1.65 + ringGroup * 0.333) % 1.0;
          const muzzleX = 0.0;
          const muzzleY = 3.68;
          const muzzleZ = 1.92;
          const dx = io.pos[0] - muzzleX;
          const dy = io.pos[1] - muzzleY;
          const expand = 0.55 + cyc * 1.65;
          io.pos[0] = muzzleX + dx * expand;
          io.pos[1] = muzzleY + dy * expand - cyc * 0.12;
          io.pos[2] = muzzleZ + cyc * 1.85;
        } else if (name.startsWith('ParasaurWoofer_')) {
          // Subwoofer chest & horn thump!
          const bass = Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 10.3), 4.0) * 0.065 * mechaBlend;
          io.pos[2] += bass;
        }
      }
      return;
    }

    // -------------------------------------------------------------------------
    // 10. ALLOSAURUS (Hatchet-Jaw Slam <-> Roaring Beast-Face Chest & Twin Spinning Chainsaw Axes)
    // -------------------------------------------------------------------------
    case 'j_allosaurus': {
      if (altBlend > 0.01 && name.startsWith('AlloBeastChestJaw_')) {
        // Upper & lower jaws opening wide like a battleaxe and chopping down!
        const isLower = spec.id % 2 === 1;
        const chop = Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 3.6), 2.4) * 0.42 * altBlend;
        io.pos[1] += (isLower ? -1 : 1) * chop * 0.28;
        io.rot[0] += (isLower ? 1 : -1) * chop;
      }
      if (mechaBlend > 0.01) {
        if (name.startsWith('AlloBeastChestJaw_')) {
          // Chest-mounted roaring Allosaurus skull snapping jaws ferociously!
          const isLower = spec.id % 2 === 1;
          const roar = (0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(elapsedSec * 4.2), 2.0)) * 0.24 * mechaBlend;
          io.pos[1] += (isLower ? -1 : 1) * roar * 0.35;
          io.rot[0] += (isLower ? 1 : -1) * roar;
        } else if (name.startsWith('AlloChainsawTooth_')) {
          // High-RPM revving chainsaw teeth jitter & spin along both crossed battleaxe heads!
          const buzz = Math.sin(elapsedSec * 58.0 + spec.id * 1.7) * 0.036 * mechaBlend;
          io.pos[1] += buzz;
          io.pos[2] += Math.cos(elapsedSec * 58.0 + spec.id * 1.7) * 0.036 * mechaBlend;
          io.rot[0] += elapsedSec * 22.0 * mechaBlend * (spec.id % 2 === 0 ? 1 : -1);
        }
      }
      return;
    }
  }
}

export function formatJurassicTransformPhaseReadout(
  charId: CybertronCharacterId,
  p: number
): string | null {
  if (!isJurassicTenCharacter(charId) || p <= 0.005 || p >= 0.995) {
    return null;
  }

  switch (charId) {
    case 'j_brachiosaurus':
      if (p < 0.34) return '腕龙变身 Phase 1 · 后肢屈膝跪地锁死液压止退驻锄犁';
      if (p < 0.70) return '腕龙变身 Phase 2 · 庞大蜥脚躯干翻转直立为重装防空炮塔';
      return '腕龙变身 Phase 3 · 12米超长龙颈滑入右肩导轨充能 · 降下鹰眼十字测距仪';

    case 'j_stegosaurus':
      if (p < 0.36) return '剑龙变身 Phase 1 · 蜷身腾空 360° 前滚翻弹起解耦背脊插槽';
      if (p < 0.72) return '剑龙变身 Phase 2 · 十四片五边形骨板孔雀开屏悬浮为背后赛博剑轮';
      return '剑龙变身 Phase 3 · 四刺龙尾抽长落入左腰反握 · 斗笠剑豪居合蓄力定格';

    case 'j_triceratops':
      if (p < 0.34) return '三角龙变身 Phase 1 · 野蛮前冲急刹掀翻气浪 · 巨型头骨颈盾脱钩';
      if (p < 0.70) return '三角龙变身 Phase 2 · 三刺巨型颈盾横移扣死左前臂化作绝对防御塔盾';
      return '三角龙变身 Phase 3 · 双眉长角拧合高转速螺旋钻枪 · 40°侧倾斯巴达方阵锁死';

    case 'j_velociraptor':
      if (p < 0.36) return '迅猛龙变身 Phase 1 · 疾跑中单爪撑地腾空 360° 侧空翻 (Aerial Cartwheel)';
      if (p < 0.72) return '迅猛龙变身 Phase 2 · 细长身躯空中高速折纸收紧 · 平衡尾化十字手里剑';
      return '迅猛龙变身 Phase 3 · 后足镰刀爪弹上双腕反握 · 55°贴地暗影忍者冲刺定格';

    case 'j_spinosaurus':
      if (p < 0.34) return '棘龙变身 Phase 1 · 昂首狂暴咆哮 · 背部巨大半月棘帆咔嚓从中裂开';
      if (p < 0.70) return '棘龙变身 Phase 2 · 裂开背帆向双肩扇形扬起化死神火翼 · 喷射高压水蒸气';
      return '棘龙变身 Phase 3 · 修长鳄吻与扁平桨尾首尾咬合成6米分水战戟斜扛肩头';

    case 'j_ankylosaurus':
      if (p < 0.36) return '甲龙变身 Phase 1 · 缩入多边形刺甲原地 720° 高速陀螺自旋弹起';
      if (p < 0.72) return '甲龙变身 Phase 2 · 整张带刺背甲翻扣后背化玄武铁龟壳 · 1:1矮壮重坦成型';
      return '甲龙变身 Phase 3 · 尾椎化柔性锁链甩出巨型流星骨锤重重砸裂前方路面';

    case 'j_pteranodon':
      if (p < 0.36) return '无齿翼龙变身 Phase 1 · 高空俯冲收翼 360° 滚筒翻滚解构轻质龙骨';
      if (p < 0.72) return '无齿翼龙变身 Phase 2 · 超长尖喙与头冠上下对称展开成巨弓并绷紧蓝色激光弦';
      return '无齿翼龙变身 Phase 3 · 翼膜折为单肩猎人披风 · 扭腰75°悬停半空满月拉弓锁敌';

    case 'j_dilophosaurus':
      if (p < 0.34) return '双冠龙变身 Phase 1 · 撑开彩绘颈伞喷吐荧光绿腐蚀电浆烟幕奇袭';
      if (p < 0.70) return '双冠龙变身 Phase 2 · 身体在电浆烟幕中灵巧旋身翻转立起鬼步下盘';
      return '双冠龙变身 Phase 3 · 折叠颈伞一分为二飞旋入双掌开扇 · 半掩鬼面诡道定格';

    case 'j_parasaurolophus':
      if (p < 0.34) return '副栉龙变身 Phase 1 · 昂首共鸣鸣叫震出同心次声波气浪';
      if (p < 0.70) return '副栉龙变身 Phase 2 · 借声波反冲力轻盈后跃直立 · 胸腔化重低音振膜甲';
      return '副栉龙变身 Phase 3 · 脑后长管头冠滑落胸前展开为重型号角状次声波扩音巨炮';

    case 'j_allosaurus':
      if (p < 0.34) return '异特龙变身 Phase 1 · 暴起狂野前扑 · 战斧巨颚张开向下重重咬合';
      if (p < 0.70) return '异特龙变身 Phase 2 · 整颗怒张异特龙头颅死死扣合胸口化吞天兽面胸甲';
      return '异特龙变身 Phase 3 · 锯齿背脊与尾刃裂开飞入双手化轰鸣旋转的十字交叉链锯战斧';
  }
}
