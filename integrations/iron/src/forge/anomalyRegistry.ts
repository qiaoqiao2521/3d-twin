/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { CybertronCharacterId } from './forgeCharacters';
import { isEldritchCthulhuCharacter } from './eldritchCthulhuBlueprints';
import { isUnindexedParadoxCharacter } from './unindexedParadoxBlueprints';
import { isXenoAnomalyCharacter } from './xenoAnomalyBlueprints';
import { isNightmareHorrorCharacter } from './nightmareHorrorBlueprints';

export type AnomalyRegistryTabId = 'animals' | 'horror' | 'cthulhu' | 'paradox';

export interface AnomalyRegistryEntry {
  /** Exact procedural blueprint & character identifier for instant retrieval */
  proceduralId: CybertronCharacterId;
  /** Monospaced archive serial code */
  archiveCode: string;
  /** Group bucket inside the Anomaly Registry */
  group: AnomalyRegistryTabId;
  /** Chinese + English display title */
  name: string;
  /** Short evocative badge title */
  shortTitle: string;
  /** Accent hex color for subtle border/dot indication */
  accentHex: string;
  /** Optional taxonomy / domain-specific classification tags (prominently used for animal & horror entries) */
  classificationTags?: readonly string[];
  /** Staging category: dead-still chamber vs dynamic biomechanical motion */
  stagingMode?: 'static_anomaly' | 'dynamic_beast';
  /** Concise anti-logical / non-Euclidean / anatomical trait description */
  antiLogicalTrait: string;
  /** Signature static eerie idle motion cadence or biomechanical gait cadence */
  uncannyIdleCadence: string;
  /** Form 1 -> Form 2 structural inversion tag */
  formInversion: string;
}

/**
 * Returns true for the 21 static non-humanoid eldritch, paradox, alien-singularity, and nightmare horror
 * entities that should be showcased in a dead-still containment chamber (zero highway cruise, zero speed lines,
 * zero whole-body locomotion bounce) so their eerie, uncanny internal idle choreography stands out.
 *
 * Vehicles, underwater marine beasts, aerial flyers, snakes, and legged animals remain strictly FALSE
 * so they retain their dynamic world-motion staging.
 */
export function isStaticAnomalyCharacter(charId: string): boolean {
  return (
    isEldritchCthulhuCharacter(charId) ||
    isUnindexedParadoxCharacter(charId) ||
    isXenoAnomalyCharacter(charId) ||
    isNightmareHorrorCharacter(charId)
  );
}

/**
 * The 5 most recently generated Cthulhu-style eldritch characters, complete with
 * procedural IDs, anti-logical trait descriptions, and eerie static idle signatures.
 */
export const CTHULHU_ANOMALY_REGISTRY: readonly AnomalyRegistryEntry[] = [
  {
    proceduralId: 'c_cthulhu',
    archiveCode: 'ARC-CTH-01',
    group: 'cthulhu',
    name: '拉莱耶之主 · 克苏鲁圣像',
    shortTitle: 'Cthulhu · R’lyeh Idol',
    accentHex: '#10b981',
    antiLogicalTrait:
      '非欧几里得沉渊角度重构：石碑切面在视觉上同时呈现凸起与凹陷，十二条面须以互质无理数频率独立蠕动，拒绝任何双足对称重心逻辑。',
    uncannyIdleCadence: '巨躯静滞 · 深海双拍心悸抽搐 · 蝠翼僵停微颤 · 符环阶跃顿转',
    formInversion: '倾斜拉莱耶石碑 ⟷ 六瞳蝠翼盘蛇古神',
  },
  {
    proceduralId: 'c_yog_sothoth',
    archiveCode: 'ARC-CTH-02',
    group: 'cthulhu',
    name: '万物归一 · 犹格索托斯',
    shortTitle: 'Yog-Sothoth · All-in-One',
    accentHex: '#a855f7',
    antiLogicalTrait:
      '十三枚虹彩全知球体彼此无机械连接却共享同一空间坐标，打破体积互斥常识；三重歪斜黄铜星盘以黄金比例反相进动，永不回到同一相位。',
    uncannyIdleCadence: '整体冻结 · 十三球定格相移跳变 · 瞳孔扫视抽动 · 星盘顿停反旋',
    formInversion: '银之匙虚空星门 ⟷ 十三全视球体星盘阵',
  },
  {
    proceduralId: 'c_hastur',
    archiveCode: 'ARC-CTH-03',
    group: 'cthulhu',
    name: '黄衣之王 · 哈斯塔圣帷',
    shortTitle: 'Hastur · King in Yellow',
    accentHex: '#eab308',
    antiLogicalTrait:
      '无面兜帽内部是绝对零反射空腔，无足无躯干却悬空静止；十四条残破黄绸在绝对无风的死寂空气中自下而上逆重力缓慢翻卷。',
    uncannyIdleCadence: '兜帽死寂悬停 · 碎袍逆风慢涌 · 黄印十二刻度逆向顿跳 · 暗须突刺',
    formInversion: '卡尔克萨遗匣祭坛 ⟷ 无面金冠黄印圣帷',
  },
  {
    proceduralId: 'c_azathoth',
    archiveCode: 'ARC-CTH-04',
    group: 'cthulhu',
    name: '盲目痴愚 · 阿撒托斯核',
    shortTitle: 'Azathoth · Nuclear Chaos',
    accentHex: '#ef4444',
    antiLogicalTrait:
      '宇宙中心无方向、无上下、无前后之分；四张裂齿巨口以错拍非周期频率交替开合咀嚼虚空，六名无形外神吹笛手在死寂原点外沿诡异卡顿环绕。',
    uncannyIdleCadence: '原点失重凝固 · 异律核爆双搏 · 四巨口错拍咬合 · 吹笛手顿步环游',
    formInversion: '黑洞视界裂茧 ⟷ 沸腾四口混沌核与六乐手',
  },
  {
    proceduralId: 'c_nyarlathotep',
    archiveCode: 'ARC-CTH-05',
    group: 'cthulhu',
    name: '血舌伏行 · 奈亚拉托提普',
    shortTitle: 'Nyarlathotep · Bloody Tongue',
    accentHex: '#dc2626',
    antiLogicalTrait:
      '彻底剥离头颅结构，以 4.2 米锯齿猩红巨舌直接取代中枢头部，裂胸独目与 120° 反关节三足形成反生物力学捕食静姿，兼具法老祭坛与畸变昆虫的双重违和感。',
    uncannyIdleCadence: '三足螳螂式死寂驻立 · 裂胸独目突跳扫视 · 4.2米血舌慢蓄骤甩',
    formInversion: '黑法老浮空金字塔棺 ⟷ 三足无首血舌伏行体',
  },
];

/**
 * Secondary tab entries for the 5 Zero-Index Unindexed Paradox anomalies (`p_*`),
 * kept cleanly retrievable right beside the primary Cthulhu Eldritch list.
 */
export const PARADOX_ANOMALY_REGISTRY: readonly AnomalyRegistryEntry[] = [
  {
    proceduralId: 'p_insideout',
    archiveCode: 'ARC-ZRO-01',
    group: 'paradox',
    name: '零号档案 · 内翻空腔体',
    shortTitle: 'Inside-Out Void Cavity',
    accentHex: '#22d3ee',
    antiLogicalTrait:
      '实体并非外甲本身，而是被 18 层 MRI 错位断层掏空出来的负空间空腔；幽灵内骨悬于空气间隙中与外甲零接触。',
    uncannyIdleCadence: '垂直冻结 · 十八切片反相停顿滑移 · 负骨逆心悸 · 卡尺夹停测绘',
    formInversion: '十八层岩层方碑 ⟷ MRI负空间错位空腔体',
  },
  {
    proceduralId: 'p_escher_stair',
    archiveCode: 'ARC-ZRO-02',
    group: 'paradox',
    name: '零号档案 · 重力折梯笼',
    shortTitle: 'Escher 4-Gravity Cage',
    accentHex: '#fbbf24',
    antiLogicalTrait:
      '地板、右墙、倒置穹顶与左墙同时各自拥有独立重力轴，24 枚黄铜铅垂在同一空间内朝上下左右四个互相矛盾的方向同步摆动。',
    uncannyIdleCadence: '阶梯体绝对凝固 · 幽灵隐形脚步环墙波传 · 24铅垂四向节拍器摆',
    formInversion: '二维建筑蓝图方盘 ⟷ 四向重力闭环彭罗斯折梯',
  },
  {
    proceduralId: 'p_chronos_echo',
    archiveCode: 'ARC-ZRO-03',
    group: 'paradox',
    name: '零号档案 · 五重时滞体',
    shortTitle: 'Chronos 5-Echo Helix',
    accentHex: '#34d399',
    antiLogicalTrait:
      '同一异物的 t-2s 至 t+2s 五个时空截面同时具现并由黄金因果弦串联，后一残影以 0.5 秒延迟机械复刻前一残影的抽搐动作。',
    uncannyIdleCadence: '螺旋定格 · 0.5s因果迟滞跳帧传导 · 破碎表盘进三退一故障顿转',
    formInversion: '零秒垂直日晷刃盘 ⟷ 过去至未来五重时空残影',
  },
  {
    proceduralId: 'p_liquid_chime',
    archiveCode: 'ARC-ZRO-04',
    group: 'paradox',
    name: '零号档案 · 反重力液铃',
    shortTitle: 'Anti-Gravity Chladni Chime',
    accentHex: '#38bdf8',
    antiLogicalTrait:
      '彻底取消中心实体躯干，由四层中空三维克拉尼声波驻波壳构成，十二列液态水银珠违背重力静默向天空持续逆坠。',
    uncannyIdleCadence: '无心悬空静滞 · 驻波节线共振僵停 · 新月铃链式颤鸣 · 水银珠逆升',
    formInversion: '倒U形黑铬巨音叉 ⟷ 无躯干驻波壳与逆坠液滴',
  },
  {
    proceduralId: 'p_paper_tesseract',
    archiveCode: 'ARC-ZRO-05',
    group: 'paradox',
    name: '零号档案 · 剪纸错维体',
    shortTitle: 'Cross-Cap Origami Fold',
    accentHex: '#f43f5e',
    antiLogicalTrait:
      '十二组二维折纸扇在三维空间沿正交平面干净互相穿透自相交，八枚离体四维罗盘顶针悬停体外同步校准不存在的第四维北方。',
    uncannyIdleCadence: '零重力死寂悬立 · 折纸扇穿体折停呼吸 · 八顶针同步骤转凝视',
    formInversion: '单尖角违重力纸牌堆 ⟷ 自穿透交叉帽超折纸花',
  },
];

/**
 * The 5 most recently generated animal-based biomechanical characters (`b_cheetah`, `b_crocodile`,
 * `b_stag`, `b_kangaroo`, `b_chameleon`), complete with unique procedural IDs and animal-specific
 * classification tags (taxonomy, locomotion guild, ecological niche).
 */
export const RECENT_ANIMAL_ANOMALY_REGISTRY: readonly AnomalyRegistryEntry[] = [
  {
    proceduralId: 'b_cheetah',
    archiveCode: 'BIO-WLD-01',
    group: 'animals',
    name: '雷影猎豹 · 凝固极速',
    shortTitle: 'Boccioni Futurist · Liquid-Chrome Cheetah',
    accentHex: '#dce2e8',
    stagingMode: 'dynamic_beast',
    classificationTags: ['波丘尼未来主义', '液态镀铬风洞雕塑', '零发光纯金属美术馆体'],
    antiLogicalTrait:
      '6.2 米液态抛光铬银与拉丝钛灰交织的镂空肋骨风洞雕塑，将猎豹高速收缩腾跃的空气动力学流线凝固为二十余道扭转金属风带；变身沿波丘尼《空间中连续的独特形体》塑形，重构为前倾冲刺的纯金属疾速刺客雕塑。',
    uncannyIdleCadence: '凝固极速 · 镂空肌腱呼吸律动 · 液态金属尾鞭与风洞流线尾迹微颤',
    formInversion: '6.2米液态镀铬风洞极速猎豹雕塑 ⟷ 波丘尼未来主义疾速刺客雕塑',
  },
  {
    proceduralId: 'b_crocodile',
    archiveCode: 'BIO-WLD-02',
    group: 'animals',
    name: '裂渊巨鳄 · Dread-Croc',
    shortTitle: 'Crocodylia · Apex Reptile',
    accentHex: '#10b981',
    stagingMode: 'dynamic_beast',
    classificationTags: ['爬行纲 · 鳄目', '两栖重甲伏击', '死亡翻滚巨颚'],
    antiLogicalTrait:
      '6.2 米低趴重甲双排骨板脊椎配 36 枚锯齿交错液压巨颚，宽大扁尾在低重心潜行时提供强力横向推进；变身右臂整颗鳄首化作噬渊咬合巨拳。',
    uncannyIdleCadence: '动态低伏步态 · 贴地波浪蛇行潜伏 · 巨颚开合与重尾横扫',
    formInversion: '6.2米双脊锯齿重鳄 ⟷ 噬渊巨颚拳破城重锤',
  },
  {
    proceduralId: 'b_stag',
    archiveCode: 'BIO-WLD-03',
    group: 'animals',
    name: '霜冠神鹿 · Frost-Stag',
    shortTitle: 'Cervidae · Antler Sovereign',
    accentHex: '#38bdf8',
    stagingMode: 'dynamic_beast',
    classificationTags: ['哺乳纲 · 鹿科', '偶蹄霜冠圣兽', '林间腾跃 · 19.2m/s'],
    antiLogicalTrait:
      '2.3 米宽十二叉冰晶分枝鹿角自带极光冷光折射，修长偶蹄四肢以高步频跃林腾空；变形后十二叉鹿角展开为圣骑士冠翼与冰晶长枪。',
    uncannyIdleCadence: '动态腾跃步态 · 修长偶蹄轻盈驰骋 · 十二叉冰晶角冠共鸣',
    formInversion: '2.3米十二叉霜冠神鹿 ⟷ 极光角翼冰晶圣骑',
  },
  {
    proceduralId: 'b_kangaroo',
    archiveCode: 'BIO-WLD-04',
    group: 'animals',
    name: '疾拳袋鼠 · Striker-Roo',
    shortTitle: 'Macropodidae · Boxer Marsupial',
    accentHex: '#ef4444',
    stagingMode: 'dynamic_beast',
    classificationTags: ['哺乳纲 · 袋鼠科', '有袋跳跃格斗', '三足尾撑连击'],
    antiLogicalTrait:
      'Z 字形双簧储能后腿配合粗壮配重尾构成经典“三足尾撑”生物力学三角，可在滞空瞬间以液压重拳连击并蓄力弹簧飞踢。',
    uncannyIdleCadence: '动态弹跳步态 · 双簧后腿高频蓄力腾跃 · 重尾反作用撑地直拳',
    formInversion: 'Z字双簧格斗袋鼠 ⟷ 液压重炮拳击战神',
  },
  {
    proceduralId: 'b_chameleon',
    archiveCode: 'BIO-WLD-05',
    group: 'animals',
    name: '幻影变色龙 · Mirage-Chameleon',
    shortTitle: 'Chamaeleonidae · Optic Stealth',
    accentHex: '#2dd4bf',
    stagingMode: 'dynamic_beast',
    classificationTags: ['爬行纲 · 避役科', '树栖折光潜行', '360°炮塔双目'],
    antiLogicalTrait:
      '高耸盔冠配左右完全独立旋转的 360° 炮塔双目、对指钳足与对数螺旋卷尾；隐藏式 2.5 米激光弹射舌鞭可在静止瞄准后零帧突袭。',
    uncannyIdleCadence: '动态树栖潜行 · 炮塔双目异步独立扫视 · 螺旋卷尾蓄能弹舌',
    formInversion: '360°炮塔目螺旋尾变色龙 ⟷ 激光舌鞭折光狙击手',
  },
];

/**
 * The 5 brand-new Nightmare Horror entities (`h_spider_bridge`, `h_ribcage_maw`,
 * `h_thousand_stare`, `h_puppet_marionette`, `h_grave_centipede`) staged in the pitch-dark
 * still observation chamber with unmistakable horror silhouettes and jarring dread choreography.
 */
export const HORROR_ANOMALY_REGISTRY: readonly AnomalyRegistryEntry[] = [
  {
    proceduralId: 'h_spider_bridge',
    archiveCode: 'ARC-HOR-01',
    group: 'horror',
    name: '倒折蜘蛛女 · Inverted Bridge-Walker',
    shortTitle: 'Exorcist Bridge · 180° Skull',
    accentHex: '#dc2626',
    stagingMode: 'static_anomaly',
    classificationTags: ['极恐禁区 · 躯体扭曲', '180°倒吊死盯', '32Hz抽帧断颈'],
    antiLogicalTrait:
      '腰椎违背人体解剖向后反折成死寂蛛桥，头骨 180° 倒吊直盯观众并露出脱臼裂颌，满头漆黑长发瀑布般拖曳在地；第二形态胸腔纵向撕裂成锯齿血口。',
    uncannyIdleCadence: '暗渊死寂凝固 · 32Hz VHS抽帧断颈颤抖 · 下颌骤脱臼尖啸 · 蛛肢异步抽搐',
    formInversion: '反折下腰倒爬蛛女 ⟷ 5.1米裂胸噬口断颈怨灵',
  },
  {
    proceduralId: 'h_ribcage_maw',
    archiveCode: 'ARC-HOR-02',
    group: 'horror',
    name: '裂胸骨笼 · Hollow Rib-Maw',
    shortTitle: 'Bone Bear-Trap · 6 Grasping Hands',
    accentHex: '#b91c1c',
    stagingMode: 'static_anomaly',
    classificationTags: ['极恐禁区 · 骨骸捕兽夹', '六手破肋抓出', '倒吊血筋头骨'],
    antiLogicalTrait:
      '28 根惨白人肋张开成垂直巨型骨笼，中央悬吊搏动血心与血筋倒吊的尖啸头骨，六只枯骨人手从肋缝间拼命向外抠抓；展开 140° 露出 36 只充血瞪眼。',
    uncannyIdleCadence: '肋笼吱呀慢张 · 窒息死停微颤 · 捕兽夹暴合咬噬 · 六枯手绝望异步乱抓',
    formInversion: '六手破肋垂直骨笼 ⟷ 140°三十六瞳骨颚捕兽夹',
  },
  {
    proceduralId: 'h_thousand_stare',
    archiveCode: 'ARC-HOR-03',
    group: 'horror',
    name: '百目裂脸 · Weeping Eye-Cluster',
    shortTitle: '32-Eye Porcelain Mask · Blood Tears',
    accentHex: '#991b1b',
    stagingMode: 'static_anomaly',
    classificationTags: ['极恐禁区 · 密集凝视', '裂瓷24齿怪笑', '逆重力血泪'],
    antiLogicalTrait:
      '3.4 米悬空惨白裂纹瓷面具碎裂为四瓣，32 只大小不一的血丝大眼挤爆眼眶与额头，裂至耳根的 24 颗细密白齿恒定怪笑，漆黑血泪违背重力倒流上爬。',
    uncannyIdleCadence: '32瞳昆虫乱跳后骤然齐锁观众 · 碎瓷裂隙无声扩宽 · 血泪逆爬眼眶',
    formInversion: '32瞳裂纹白瓷笑面 ⟷ 四瓣尸花48瞳凝视日冕',
  },
  {
    proceduralId: 'h_puppet_marionette',
    archiveCode: 'ARC-HOR-04',
    group: 'horror',
    name: '断颈提线偶 · Broken-Neck Marionette',
    shortTitle: 'Gallows Cross · 14 Blood Strings',
    accentHex: '#e11d48',
    stagingMode: 'static_anomaly',
    classificationTags: ['极恐禁区 · 诡异偶妖', '85°折颈悬空', '无形操偶猛拽'],
    antiLogicalTrait:
      '5.2 米锈铁绞刑十字架凭空悬停，14 根血色提线绷紧吊起离地 18 厘米的枯瘦裂瓷人偶；头颅呈 85° 折断垂挂却死死瞪视前方，双臂化为长剪刀针爪。',
    uncannyIdleCadence: '绞架棘轮咔哒歪斜 · 无形操偶师骤然猛拽四肢 · 28Hz附身断颈痉挛',
    formInversion: '锈铁绞刑架悬吊断颈偶 ⟷ 碎刃飞舞180°扭头扑杀偶妖',
  },
  {
    proceduralId: 'h_grave_centipede',
    archiveCode: 'ARC-HOR-05',
    group: 'horror',
    name: '人骨百足 · Ossuary Spine-Crawler',
    shortTitle: '32 Human Hands · Splitting Skull',
    accentHex: '#be123c',
    stagingMode: 'static_anomaly',
    classificationTags: ['极恐禁区 · 万人冢骨虫', '32只人手百足', '四裂滴血头骨'],
    antiLogicalTrait:
      '5.5 米拱背人骨脊椎百足舍弃虫足，两侧密布 16 对共 32 只惨白枯骨人手疯狂抓挠；前端一颗四瓣裂开的哭嚎人头骨垂出猩红血舌，人立后化作 5.2 米骨塔。',
    uncannyIdleCadence: '32只人手狂乱波浪抓挠 · 骤然1.1秒死寂凝固齐指观众 · 四裂下颌哒哒打颤',
    formInversion: '32人手拱背骨脊百足 ⟷ 5.2米人骨神塔暗黑手环',
  },
];

export function getAnomalyRegistryByTab(tab: AnomalyRegistryTabId): readonly AnomalyRegistryEntry[] {
  switch (tab) {
    case 'animals':
      return RECENT_ANIMAL_ANOMALY_REGISTRY;
    case 'horror':
      return HORROR_ANOMALY_REGISTRY;
    case 'paradox':
      return PARADOX_ANOMALY_REGISTRY;
    case 'cthulhu':
    default:
      return CTHULHU_ANOMALY_REGISTRY;
  }
}

export function filterAnomalyRegistry(
  entries: readonly AnomalyRegistryEntry[],
  query: string
): AnomalyRegistryEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [...entries];
  return entries.filter(
    (item) =>
      item.proceduralId.toLowerCase().includes(q) ||
      item.archiveCode.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q) ||
      item.shortTitle.toLowerCase().includes(q) ||
      item.antiLogicalTrait.toLowerCase().includes(q) ||
      item.uncannyIdleCadence.toLowerCase().includes(q) ||
      (item.classificationTags?.some((tag) => tag.toLowerCase().includes(q)) ?? false)
  );
}

// ============================================================================
// Pure Zero-GC Uncanny Idle Cadence Waveforms (诡异待机律动波形函数)
// ============================================================================

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep01(x: number): number {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
}

/**
 * Uncanny Double-Beat Cardiac Shudder ("lub-dub ... dead silence ... lub-dub"):
 * Returns a value in [0, 1] with sharp organic double contractions separated by eerie stillness.
 */
export function uncannyHeartbeat(elapsedSec: number, periodSec = 2.6, phaseOffset = 0): number {
  const cyc = (((elapsedSec + phaseOffset) / periodSec) % 1 + 1) % 1;
  const beat1 = Math.exp(-Math.pow((cyc - 0.14) / 0.042, 2));
  const beat2 = Math.exp(-Math.pow((cyc - 0.27) / 0.055, 2)) * 0.72;
  return beat1 + beat2;
}

/**
 * Uncanny Stepped Detent Rotation (occult clockwork / spider-like pause-then-snap):
 * Advances smoothly in crisp stepped notches with long motionless dead-holds between snaps.
 */
export function uncannyDetentAngle(
  elapsedSec: number,
  stepIntervalSec = 1.65,
  stepAngleRad = Math.PI / 6,
  glitchReverseEvery = 0
): number {
  const raw = elapsedSec / stepIntervalSec;
  const idx = Math.floor(raw);
  const frac = raw - idx;
  // Hold dead-still for 74% of each beat, then snap crisply during [0.74, 0.94]
  const snap = smoothstep01((frac - 0.74) / 0.2);
  let effectiveIdx = idx;
  let stepSign = 1;
  if (glitchReverseEvery > 1) {
    const cycleNum = Math.floor(idx / glitchReverseEvery);
    const inCycle = ((idx % glitchReverseEvery) + glitchReverseEvery) % glitchReverseEvery;
    // Each cycle advances (N-2) net steps because the final tick glitches backward 1 notch!
    effectiveIdx = cycleNum * (glitchReverseEvery - 2) + Math.min(inCycle, glitchReverseEvery - 1);
    if (inCycle === glitchReverseEvery - 1) {
      stepSign = -1;
    }
  }
  return (effectiveIdx + snap * stepSign) * stepAngleRad;
}

/**
 * Uncanny Predator Saccade Gaze / Twitch:
 * Holds dead-frozen on a target angle, then snaps abruptly to a new irrational angle like an watching eye.
 */
export function uncannySaccade(elapsedSec: number, holdSec = 1.9, seed = 1.0): number {
  const raw = elapsedSec / holdSec;
  const step = Math.floor(raw);
  const frac = raw - step;
  const a0 = Math.sin(step * 12.9898 + seed * 78.233);
  const a1 = Math.sin((step + 1) * 12.9898 + seed * 78.233);
  // 84% dead stillness, 16% razor-fast eye saccade snap!
  const blend = smoothstep01((frac - 0.84) / 0.14);
  return a0 + (a1 - a0) * blend;
}

/**
 * Uncanny Hold-Breath Fold / Shear Wave:
 * Slowly opens/shears, freezes uncomfortably at peak tension, then snaps subtly inward.
 */
export function uncannyTenseBreath(elapsedSec: number, periodSec = 3.8, phaseOffset = 0): number {
  const cyc = (((elapsedSec + phaseOffset) / periodSec) % 1 + 1) % 1;
  if (cyc < 0.36) {
    // Slow creeping expansion
    return smoothstep01(cyc / 0.36);
  }
  if (cyc < 0.62) {
    // Unsettling dead-still hold at peak tension with micro-tremor
    return 1.0 + Math.sin(elapsedSec * 29.0 + phaseOffset * 5.0) * 0.025;
  }
  if (cyc < 0.78) {
    // Abrupt crisp recoil snap
    return 1.0 - smoothstep01((cyc - 0.62) / 0.16);
  }
  // Dead still rest before next cycle
  return 0.0;
}

// ============================================================================
// EngineeringLabDrawer 'Anomaly Behavior' Selectable Static-Idle Rhythm Modes
// ============================================================================

export type AnomalyBehaviorMode =
  | 'signature_default'
  | 'heartbeat_tremor'
  | 'translucent_phase_shift'
  | 'gravity_offset_rhythm';

export interface AnomalyBehaviorOption {
  id: AnomalyBehaviorMode;
  label: string;
  enLabel: string;
  badge: string;
  desc: string;
}

export const ANOMALY_BEHAVIOR_OPTIONS: readonly AnomalyBehaviorOption[] = [
  {
    id: 'signature_default',
    label: '原生诡异律动',
    enLabel: 'Signature Uncanny Idle',
    badge: 'DEFAULT',
    desc: '保持该异常实体专属的反逻辑待机编舞（双拍心悸、棘轮顿停或逆风翻涌）。',
  },
  {
    id: 'heartbeat_tremor',
    label: '心跳频率震颤',
    enLabel: 'Heartbeat Frequency Tremor',
    badge: 'PULSE',
    desc: '以非对称双拍深海心悸频率驱动全身微幅径向脉动与高频神经震颤，间歇死寂凝固。',
  },
  {
    id: 'translucent_phase_shift',
    label: '半透明相位偏移',
    enLabel: 'Translucent Phase Shift',
    badge: 'PHASE',
    desc: '外甲与内核集群交替进入半透明幽灵折射态，并沿空间轴产生跨维度重影错位偏移。',
  },
  {
    id: 'gravity_offset_rhythm',
    label: '重力错位律动',
    enLabel: 'Gravity Offset Rhythm',
    badge: 'ANTI-G',
    desc: '上下左右解剖层沿互相矛盾的重力轴缓慢错位悬浮，在失重顶点冻僵后骤然顿落。',
  },
];

export interface AnomalyPartTransformScratch {
  pos: [number, number, number];
  rot: [number, number, number];
}

/**
 * Determines whether a GPU InstancedMesh batch should temporarily swap into the translucent
 * ghost refraction material during `translucent_phase_shift` mode on a static anomaly.
 */
export function shouldAnomalyBatchUseGhostMaterial(
  charId: string,
  mode: AnomalyBehaviorMode,
  batchIndex: number,
  isExteriorArmor: boolean,
  elapsedSec: number
): boolean {
  if (!isStaticAnomalyCharacter(charId) || mode !== 'translucent_phase_shift') {
    return false;
  }
  const phaseCycle = Math.floor(elapsedSec * 1.15);
  const wave = Math.sin(elapsedSec * 2.1 + batchIndex * 0.92);
  if (isExteriorArmor) {
    // Exterior shells spend ~68% of the cycle phased semi-transparent so inner uncanny cores show through
    return wave > -0.35 || (batchIndex + phaseCycle) % 3 !== 0;
  }
  // Inner strata periodically flicker translucent out-of-phase
  return (batchIndex + phaseCycle) % 4 === 0 && wave > 0.35;
}

/**
 * Zero-GC per-part animation overlay driven by `forgeHandleRef.current.setAnomalyBehaviorMode(...)`.
 * Strictly applies only to static non-humanoid anomalies (`isStaticAnomalyCharacter(charId) === true`)
 * while leaving vehicles, animals, marine beasts, and flyers untouched.
 */
export function applyAnomalyBehaviorOverlayInPlace(
  charId: string,
  mode: AnomalyBehaviorMode,
  intensity: number,
  partId: number,
  elapsedSec: number,
  io: AnomalyPartTransformScratch
): void {
  if (mode === 'signature_default' || !isStaticAnomalyCharacter(charId)) {
    return;
  }
  const gain = Math.max(0.2, Math.min(1.8, intensity));

  if (mode === 'heartbeat_tremor') {
    // Lub-dub double cardiac shockwave + high-frequency nervous shudder during systolic peak
    const beat = uncannyHeartbeat(elapsedSec, 1.85, (partId % 5) * 0.03);
    const shudder = Math.sin(elapsedSec * 48.0 + partId * 1.73) * beat;
    const dx = io.pos[0];
    const dy = io.pos[1] - 2.65;
    const dz = io.pos[2];
    const dist = Math.hypot(dx, dy, dz) || 1.0;
    const radialPulse = (beat * 0.14 + shudder * 0.045) * gain;
    io.pos[0] += (dx / dist) * radialPulse;
    io.pos[1] += (dy / dist) * radialPulse * 0.85;
    io.pos[2] += (dz / dist) * radialPulse;
    io.rot[0] += shudder * 0.095 * gain;
    io.rot[2] += Math.cos(elapsedSec * 44.0 + partId * 2.11) * beat * 0.085 * gain;
    return;
  }

  if (mode === 'translucent_phase_shift') {
    // Dimensional afterimage strata slip laterally & in depth with saccadic jump-holds
    const stratum = partId % 3;
    const stratumSign = stratum === 0 ? -1 : stratum === 1 ? 1 : 0;
    const slip = uncannySaccade(elapsedSec, 1.45, 1.0 + stratum * 2.7);
    const drift = uncannyTenseBreath(elapsedSec, 2.9, stratum * 0.85);
    const offsetX = (stratumSign * 0.24 * drift + slip * 0.16) * gain;
    const offsetZ = ((stratum === 2 ? 0.26 : -0.14) * drift + Math.sin(elapsedSec * 3.4 + stratum * 2.1) * 0.07) * gain;
    io.pos[0] += offsetX;
    io.pos[2] += offsetZ;
    io.rot[1] += slip * 0.12 * gain;
    return;
  }

  if (mode === 'gravity_offset_rhythm') {
    // Contradictory multi-axis gravity strata: upper & lower tiers drift apart, freeze at apex, then detent-drop
    const isUpper = io.pos[1] >= 2.65;
    const sideSign = io.pos[0] >= 0 ? 1 : -1;
    const tierPhase = (isUpper ? 0.0 : 1.35) + (sideSign > 0 ? 0.35 : 0.0);
    const antiG = uncannyTenseBreath(elapsedSec, 3.25, tierPhase);
    const detentShear = uncannyDetentAngle(elapsedSec + tierPhase * 0.4, 2.1, 0.09, 4);
    const verticalShift = (isUpper ? 0.36 * antiG : -0.18 * antiG) * gain;
    const lateralShear = sideSign * (0.14 * antiG) * gain;
    io.pos[0] += lateralShear;
    io.pos[1] = Math.max(0.24, io.pos[1] + verticalShift);
    io.rot[2] += sideSign * (0.13 * antiG + Math.sin(detentShear) * 0.06) * gain;
    io.rot[0] += (isUpper ? -0.07 : 0.07) * antiG * gain;
  }
}

