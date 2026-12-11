/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as THREE from 'three';
import {
  FORGE_TARGET_PART_COUNT,
  HEROIC_A_STANCE,
  PartKinematicsSpec,
  SignatureGroupId,
} from './forgeKinematics';
import {
  ForgeGeometryKit,
  ForgeMaterialKey,
  createForgeGeometryKit,
  createForgeMaterialLibrary,
  SCULPTED_FACE_UNIT,
} from './forgeGeometriesAndMaterials';
import type { ForgeGeoKind, FullForgePartBlueprint } from './forgeAssembly514';
import { buildRefinedBumblebee2480 } from './remainingFiveRefinedBlueprints';
import { buildForgeFaceDetailPlan } from './forgeFaceDetails';
import { rebuildGrimlockRole } from './grimlockRoleGeometry';
import { rebuildSkyDragonBody } from './skyDragonBody';

export type CybertronCharacterCategory =
  | 'horror'
  | 'paradox'
  | 'eldritch'
  | 'xeno'
  | 'classic'
  | 'vanguard'
  | 'mythic'
  | 'jurassic'
  | 'mammal'
  | 'arthropod_avian_marine'
  | 'marine';

export type CybertronCharacterId =
  | 'optimus'
  | 'bumblebee'
  | 'superion'
  | 'devastator'
  | 'spider'
  | 'grimlock'
  | 'skydragon'
  | 'j_brachiosaurus'
  | 'j_stegosaurus'
  | 'j_triceratops'
  | 'j_velociraptor'
  | 'j_spinosaurus'
  | 'j_ankylosaurus'
  | 'j_pteranodon'
  | 'j_dilophosaurus'
  | 'j_parasaurolophus'
  | 'j_allosaurus'
  | 'b_sabertooth'
  | 'b_tiger'
  | 'b_chimp'
  | 'b_wolfdog'
  | 'b_rhino'
  | 'b_panda'
  | 'b_rabbit'
  | 'b_scorpion'
  | 'b_centipede'
  | 'b_cobra'
  | 'b_bat'
  | 'b_owl'
  | 'cyber_falcon'
  | 'b_crane'
  | 'b_whale'
  | 'b_lion'
  | 'b_elephant'
  | 'b_shark'
  | 'b_peacock'
  | 'm_octopus'
  | 'm_mantaray'
  | 'm_crab'
  | 'm_seahorse'
  | 'm_anglerfish'
  | 'm_jellyfish'
  | 'm_nautilus'
  | 'm_orca'
  | 'm_squid'
  | 'm_eel'
  | 'i_mantis'
  | 'i_beetle'
  | 'i_dragonfly'
  | 'i_hornet'
  | 'i_butterfly'
  | 'sh_zhuque'
  | 'sh_xuanwu'
  | 'sh_qinglong'
  | 'sh_baihu'
  | 'sh_yamata'
  | 'v_anubis'
  | 'v_valkyrie'
  | 'v_locomotive'
  | 'v_samurai'
  | 'v_cerberus'
  | 'x_bullton'
  | 'x_prismax'
  | 'x_if_chimera'
  | 'x_mycelium'
  | 'x_mobius'
  | 'x_gatanozoa'
  | 'c_cthulhu'
  | 'c_yog_sothoth'
  | 'c_hastur'
  | 'c_azathoth'
  | 'c_nyarlathotep'
  | 'p_insideout'
  | 'p_escher_stair'
  | 'p_chronos_echo'
  | 'p_liquid_chime'
  | 'p_paper_tesseract'
  | 'b_cheetah'
  | 'b_crocodile'
  | 'b_stag'
  | 'b_kangaroo'
  | 'b_chameleon'
  | 'h_spider_bridge'
  | 'h_ribcage_maw'
  | 'h_thousand_stare'
  | 'h_puppet_marionette'
  | 'h_grave_centipede';

export interface CybertronCharacterMeta {
  id: CybertronCharacterId;
  category: CybertronCharacterCategory;
  name: string;
  shortLabel: string;
  altLabel: string;
  mechaLabel: string;
  gaitLabel: string;
  accentHex: string;
  altCruiseSpeedMps: number;
}

export const FORGE_CHARACTER_CATEGORIES: { id: CybertronCharacterCategory; label: string }[] = [
  { id: 'horror', label: '🩸 恐怖禁区·噩梦实录 (5)' },
  { id: 'paradox', label: '🌀 零号档案·反常识异物 (5)' },
  { id: 'eldritch', label: '🐙 克苏鲁古神·不可名状 (5)' },
  { id: 'xeno', label: '🛸 异星奇点·反常怪兽 (6)' },
  { id: 'classic', label: '经典主战 (7)' },
  { id: 'vanguard', label: '🌌 奇械传奇 (5)' },
  { id: 'mythic', label: '📜 山海经神兽 (5)' },
  { id: 'jurassic', label: '侏罗纪龙 (10)' },
  { id: 'mammal', label: '猛兽军团 (13)' },
  { id: 'arthropod_avian_marine', label: '🪲 虫蛇飞禽 (14)' },
  { id: 'marine', label: '🌊 深海海洋 (12)' },
];

export const FORGE_CHARACTER_ROSTER: CybertronCharacterMeta[] = [
  { id: 'optimus', category: 'classic', name: '擎天柱 · Optimus', shortLabel: '🚚 擎天柱', altLabel: '重装气囊长头卡车态', mechaLabel: '统帅倒三角剑盾英雄态', gaitLabel: '六轮独立差速重卡巡航', accentHex: '#f59e0b', altCruiseSpeedMps: 16.5 },
  { id: 'bumblebee', category: 'classic', name: '大黄蜂 · Bumblebee', shortLabel: '🏎️ 大黄蜂', altLabel: '低趴宽体氮气超跑态', mechaLabel: '轻量级拳击手摇闪态', gaitLabel: '主动尾翼氮气漂移超跑', accentHex: '#facc15', altCruiseSpeedMps: 21.5 },
  { id: 'superion', category: 'classic', name: '飞行太保 · Superion', shortLabel: '✈️ 飞行太保', altLabel: '可变后掠翼超音速战机', mechaLabel: '离地1.5米抱胸浮空统领', gaitLabel: '矢量紫蓝马赫环巡航', accentHex: '#38bdf8', altCruiseSpeedMps: 26.5 },
  { id: 'devastator', category: 'classic', name: '大力神 · Devastator', shortLabel: '🏗️ 大力神', altLabel: '超宽钢履带重工集群态', mechaLabel: '1.8倍宽前倾重锤巨神态', gaitLabel: '钢履带震动挖吊推进', accentHex: '#78BE20', altCruiseSpeedMps: 14.2 },
  { id: 'spider', category: 'classic', name: '机械毒蛛 · Arachnid', shortLabel: '🕷️ 机械毒蛛', altLabel: '八足黑金激光蛛丝态', mechaLabel: '踮足高跟八蛛矛妖姬态', gaitLabel: '八足四拍交替潜行步态', accentHex: '#c084fc', altCruiseSpeedMps: 12.8 },
  { id: 'grimlock', category: 'classic', name: '霸王龙 · Grimlock', shortLabel: '🦖 霸王龙', altLabel: '咆哮电弧机械霸王龙', mechaLabel: '右龙首巨炮非对称霸主', gaitLabel: '双足震地摆尾重踏步态', accentHex: '#fb923c', altCruiseSpeedMps: 13.8 },
  { id: 'skydragon', category: 'classic', name: '飞天巨龙 · SkyDragon', shortLabel: '🐉 飞天巨龙', altLabel: '百节金鳞东方神龙态', mechaLabel: '盘龙护体凌空武神态', gaitLabel: '百节正弦云浪踏电游动', accentHex: '#2dd4bf', altCruiseSpeedMps: 22.8 },

  { id: 'j_brachiosaurus', category: 'jurassic', name: '苍穹巨颈 · 腕龙', shortLabel: '🦕 腕龙', altLabel: '前高后低四柱腕龙态', mechaLabel: '单膝驻锄 · 双轨测距机甲', gaitLabel: '四柱有序交替，重心前承', accentHex: '#b4c7b6', altCruiseSpeedMps: 10.8 },
  { id: 'j_stegosaurus', category: 'jurassic', name: '裂地剑脊 · 剑龙', shortLabel: '🦖 剑龙', altLabel: '错列骨板·低肩四尾刺', mechaLabel: '双手太刀·十四铰接护轮剑豪', gaitLabel: '对角移步，后弧与换肩两轨', accentHex: '#f97316', altCruiseSpeedMps: 11.5 },
  { id: 'j_triceratops', category: 'jurassic', name: '铁壁三戟 · 三角龙', shortLabel: '🦏 三角龙', altLabel: '刨地喷蒸汽三巨角冲锋态', mechaLabel: '40°侧倾·左塔盾右螺旋钻重卫', gaitLabel: '压低三巨角重装冲锋步态', accentHex: '#38bdf8', altCruiseSpeedMps: 13.2 },
  { id: 'j_velociraptor', category: 'jurassic', name: '疾风镰爪 · 迅猛龙', shortLabel: '🦖 迅猛龙', altLabel: '低颅长尾 · 抬二趾地行', mechaLabel: '前压反腕 · 双镰机甲', gaitLabel: '外侧两趾承重，内镰收起', accentHex: '#95b4a0', altCruiseSpeedMps: 18.5 },
  { id: 'j_spinosaurus', category: 'jurassic', name: '怒涛巨帆 · 棘龙', shortLabel: '🦖 棘龙', altLabel: '长吻棘帆 · 深尾两足', mechaLabel: '折帆岸铰 · 双手实体长柄', gaitLabel: '承力舟步 · 换岸与浅深位', accentHex: '#0ea5e9', altCruiseSpeedMps: 14.0 },
  { id: 'j_ankylosaurus', category: 'jurassic', name: '重锤堡垒 · 甲龙', shortLabel: '🛡️ 甲龙', altLabel: '低鼻四足 · 接合背甲与双瓣尾槌', mechaLabel: '左楔盾右实槌 · 双足承架', gaitLabel: '落梁蓄压 · 换承向', accentHex: '#889283', altCruiseSpeedMps: 3.02 },
  { id: 'j_pteranodon', category: 'jurassic', name: '赤霄剑冠 · 无齿翼龙', shortLabel: '🦅 无齿翼龙', altLabel: '长指翼膜·后掠骨冠无齿喙', mechaLabel: '右肩叠翼·左弓导弦滑翔', gaitLabel: '跑道起落、滑翔换速与单翼侧滑', accentHex: '#f43f5e', altCruiseSpeedMps: 23.0 },
  { id: 'j_dilophosaurus', category: 'jurassic', name: '幽毒双冠 · 双冠龙', shortLabel: '🦎 双冠龙', altLabel: '双薄冠·颈后机械折片', mechaLabel: '右半面屏·左低扇', gaitLabel: '趾足错阶·双时窗接拍', accentHex: '#a855f7', altCruiseSpeedMps: 16.5 },
  { id: 'j_parasaurolophus', category: 'jurassic', name: '音波号角 · 副栉龙', shortLabel: '🦕 副栉龙', altLabel: '四足宽喙·弯冠导管', mechaLabel: '双靴缓冲·右号管左握架', gaitLabel: '四足换步／双靴承架·开瓣与束瓣', accentHex: '#22d3ee', altCruiseSpeedMps: 15.2 },
  { id: 'j_allosaurus', category: 'jurassic', name: '血角狂猎 · 异特龙', shortLabel: '🦖 异特龙', altLabel: '短眉角·宽后颅异特龙', mechaLabel: '低左扣件·右前缘分置架', gaitLabel: '双足短逼近、收口贴壳后反剪', accentHex: '#ef4444', altCruiseSpeedMps: 15.8 },

  { id: 'b_sabertooth', category: 'mammal', name: '霜刃巨牙 · 剑齿虎', shortLabel: '🗡️ 剑齿虎', altLabel: '半米双长剑齿潜行古虎态', mechaLabel: '二天一流弧光双弯刀剑圣', gaitLabel: '压低双肩无声潜行扑杀', accentHex: '#fbbf24', altCruiseSpeedMps: 17.5 },
  { id: 'b_tiger', category: 'mammal', name: '烈焰黑纹 · 猛虎', shortLabel: '🐯 猛虎', altLabel: '圆耳白颊·前掌收爪', mechaLabel: '双靴承地·导轨腕爪', gaitLabel: '贴地换掌·实足移重', accentHex: '#f97316', altCruiseSpeedMps: 18.0 },
  { id: 'b_chimp', category: 'mammal', name: '金刚银背 · 机械大猩猩', shortLabel: '🦍 金刚银背', altLabel: '低肩长臂·银灰鞍背机械大猩猩', mechaLabel: '过膝承臂·银背重装', gaitLabel: '中指指节受力·对侧脚换承', accentHex: '#94a3b8', altCruiseSpeedMps: 13.5 },
  { id: 'b_wolfdog', category: 'mammal', name: '疾电银牙 · 机械战犬', shortLabel: '🐕 机械战犬', altLabel: '360°雷达耳背载弹巢军犬', mechaLabel: '单膝跪射·左犬首右导弹特战', gaitLabel: '雷达耳扫描+高速急停侧滑', accentHex: '#38bdf8', altCruiseSpeedMps: 18.2 },
  { id: 'b_rhino', category: 'mammal', name: '破城重角 · 重装犀牛', shortLabel: '🦏 重装犀牛', altLabel: '螺旋犀角喷白雾重装巨犀', mechaLabel: '腰持双六管加特林·钻胸重堡', gaitLabel: '重叠钢甲螺旋角冲锋急刹', accentHex: '#fb923c', altCruiseSpeedMps: 13.0 },
  { id: 'b_panda', category: 'mammal', name: '玄白宗师 · 铁甲熊猫', shortLabel: '🐼 铁甲熊猫', altLabel: '圆耳黑眼圈·单掌扣竹四足熊', mechaLabel: '宽斗笠·双掌接竹圆腹宗师', gaitLabel: '四足换步／双靴贴地', accentHex: '#e2e8f0', altCruiseSpeedMps: 11.8 },
  { id: 'b_rabbit', category: 'mammal', name: '月影长耳 · 机械战兔', shortLabel: '🐇 机械战兔', altLabel: '灵敏长耳Z字闪电弹跳兔', mechaLabel: '1.8米V字兔耳刃·单足飞踢姬', gaitLabel: '长耳微抖+双后腿高频蹬跃', accentHex: '#f472b6', altCruiseSpeedMps: 17.8 },
  { id: 'b_lion', category: 'mammal', name: '烈日狮王 · 烈焰雄狮', shortLabel: '🦁 烈焰雄狮', altLabel: '360°烈日金鬃潜行雄狮态', mechaLabel: '狮首锁胸·烈阳圣剑狮王圣骑', gaitLabel: '三段趾行扑猎+金鬃怒吼', accentHex: '#f59e0b', altCruiseSpeedMps: 18.4 },
  { id: 'b_elephant', category: 'mammal', name: '冰震巨柱 · 重装猛犸象', shortLabel: '🐘 重装猛犸象', altLabel: '多节长鼻弯弧象牙重装猛犸态', mechaLabel: '双耳塔盾·象牙长戟重装泰坦', gaitLabel: '四柱重踏+柔性长鼻扫视', accentHex: '#38bdf8', altCruiseSpeedMps: 11.2 },
  { id: 'b_cheetah', category: 'mammal', name: '雷影猎豹 · Blitz-Cheetah', shortLabel: '🐆 雷影猎豹', altLabel: '5.6米弓脊黑斑极速冲刺猎豹态', mechaLabel: '双电光拐刃·矢量推进尾鞭刺客', gaitLabel: '三段弹簧极速冲刺+长尾配重', accentHex: '#facc15', altCruiseSpeedMps: 23.6 },
  { id: 'b_crocodile', category: 'mammal', name: '裂渊巨鳄 · Dread-Croc', shortLabel: '🐊 裂渊巨鳄', altLabel: '6.2米双脊骨板锯齿巨颚重鳄态', mechaLabel: '右臂噬渊巨颚拳·鳄尾破城重锤', gaitLabel: '低重心贴地潜行+死亡翻滚巨颚', accentHex: '#10b981', altCruiseSpeedMps: 14.6 },
  { id: 'b_stag', category: 'mammal', name: '霜冠神鹿 · Frost-Stag', shortLabel: '🦌 霜冠神鹿', altLabel: '2.3米十二叉冰晶分枝鹿角神鹿态', mechaLabel: '十二叉角翼冠·极光冰晶圣骑士', gaitLabel: '修长偶蹄跃林疾奔+冰晶角冠共鸣', accentHex: '#38bdf8', altCruiseSpeedMps: 19.2 },
  { id: 'b_kangaroo', category: 'mammal', name: '疾拳袋鼠 · Striker-Roo', shortLabel: '🦘 疾拳袋鼠', altLabel: '短前掌、粗强尾与双后足回弹袋鼠态', mechaLabel: '一靴留地·另一侧液压跟轨回弹', gaitLabel: '慢步前掌与尾架换承；快步双足齐跳', accentHex: '#ef4444', altCruiseSpeedMps: 20.4 },

  { id: 'b_scorpion', category: 'arthropod_avian_marine', name: '荒漠狂钳 · 巨型毒蝎', shortLabel: '🦂 巨型毒蝎', altLabel: '锯齿液压巨螯八足毒蝎态', mechaLabel: '低伏双巨钳·过顶毒针魔神', gaitLabel: '巨螯威慑+八足贴地横移', accentHex: '#eab308', altCruiseSpeedMps: 12.6 },
  { id: 'b_centipede', category: 'arthropod_avian_marine', name: '赤甲百足 · 千足蜈蚣', shortLabel: '🐛 千足蜈蚣', altLabel: '多节赤黑毒颚百足狂虫态', mechaLabel: 'S形外露战脊·六臂阿修罗', gaitLabel: '多节S蜿蜒+百足波浪推进', accentHex: '#ef4444', altCruiseSpeedMps: 14.8 },
  { id: 'b_cobra', category: 'arthropod_avian_marine', name: '幽翠皇冠 · 眼镜王蛇', shortLabel: '🐍 眼镜王蛇', altLabel: '立身展开颈兜眼镜王蛇态', mechaLabel: '无足三圈盘蛇·法老蛇皇', gaitLabel: '无足S滑行+颈兜威慑吐信', accentHex: '#10b981', altCruiseSpeedMps: 15.5 },
  { id: 'b_bat', category: 'arthropod_avian_marine', name: '声波夜魔 · 暗夜巨蝠', shortLabel: '🦇 暗夜巨蝠', altLabel: '巨耳声呐膜质骨翼巨蝠态', mechaLabel: '离地浮空·哥特伯爵披风态', gaitLabel: '雷达耳定位+倒挂俯冲滑翔', accentHex: '#c084fc', altCruiseSpeedMps: 21.5 },
  { id: 'b_owl', category: 'arthropod_avian_marine', name: '苍金星瞳 · 机械夜枭', shortLabel: '🦉 机械夜枭', altLabel: '集音圆盘270°转首夜枭态', mechaLabel: '拢翼燕尾风衣·270°转首刺客', gaitLabel: '锯齿飞羽静音滑翔+270°转首', accentHex: '#f59e0b', altCruiseSpeedMps: 19.5 },
  { id: 'cyber_falcon', category: 'arthropod_avian_marine', name: '赛博猎鹰 · CyberFalcon', shortLabel: '🦅 赛博猎鹰', altLabel: '后掠合金飞羽超音速猎鹰态', mechaLabel: '离地1.6米·背后X翼空战态', gaitLabel: '收拢双翼超音速俯冲掠袭', accentHex: '#22d3ee', altCruiseSpeedMps: 24.5 },
  { id: 'b_crane', category: 'arthropod_avian_marine', name: '凌云朱顶 · 丹顶仙鹤', shortLabel: '🦩 丹顶仙鹤', altLabel: '朱砂丹顶竹节长腿仙鹤态', mechaLabel: '70%竹节长腿·单足御剑仙', gaitLabel: '金鸡独立+宽翼凌云仙步', accentHex: '#f87171', altCruiseSpeedMps: 13.4 },
  { id: 'b_peacock', category: 'arthropod_avian_marine', name: '百眼圣辉 · 琉璃孔雀', shortLabel: '🦚 琉璃孔雀', altLabel: '180°翠金百眼开屏琉璃孔雀态', mechaLabel: '百眼圣辉光轮·折叠羽扇仙君', gaitLabel: '孔雀开屏+修长涉水仙步', accentHex: '#10b981', altCruiseSpeedMps: 14.2 },
  { id: 'i_mantis', category: 'arthropod_avian_marine', name: '翠刃螳螂 · Mantis-Blade', shortLabel: '🪲 翠刃螳螂', altLabel: '锯齿捕食镰刀叶脉翠绿螳螂态', mechaLabel: '双持翡翠斩镰·疾风忍者刺客', gaitLabel: '拟叶晃动伏击+三脚潜行突袭', accentHex: '#10b981', altCruiseSpeedMps: 16.4 },
  { id: 'i_beetle', category: 'arthropod_avian_marine', name: '独角仙皇 · Hercules-Beetle', shortLabel: '🪲 独角仙皇', altLabel: '2.4米黄金双角绿金鞘翅巨甲虫', mechaLabel: '双鞘穹顶肩盾·独角将军重堡', gaitLabel: '六足棘刺重甲推土+巨角挑击', accentHex: '#eab308', altCruiseSpeedMps: 12.2 },
  { id: 'i_dragonfly', category: 'arthropod_avian_marine', name: '苍翼蜻蜓 · Mach-Dragonfly', shortLabel: '🪰 苍翼蜻蜓', altLabel: '6.8米四片脉络纱翼长尾巨蜻蜓', mechaLabel: '背部四翼X阵·高空拦截女武神', gaitLabel: '前后翼反相高频悬停+音速掠空', accentHex: '#38bdf8', altCruiseSpeedMps: 24.8 },
  { id: 'i_hornet', category: 'arthropod_avian_marine', name: '雷霆虎头蜂 · Hornet-Stinger', shortLabel: '🐝 雷霆虎头蜂', altLabel: '黑黄警示条纹弯腹毒针虎头蜂', mechaLabel: '后掠高频蜂翼·浮空毒刺枪骑', gaitLabel: '超频振翅高空悬停+毒刺俯冲', accentHex: '#f59e0b', altCruiseSpeedMps: 23.2 },
  { id: 'i_butterfly', category: 'arthropod_avian_marine', name: '幻彩闪蝶 · Morpho-Phantom', shortLabel: '🦋 幻彩闪蝶', altLabel: '6.6米四瓣蓝紫琉璃巨闪蝶态', mechaLabel: '琉璃曼陀罗蝶翼·幻彩空穹女皇', gaitLabel: '巨翼舒缓深扇+高空气流浮翔', accentHex: '#818cf8', altCruiseSpeedMps: 19.8 },
  { id: 'b_chameleon', category: 'arthropod_avian_marine', name: '幻影变色龙 · Mirage-Chameleon', shortLabel: '🦎 幻影变色龙', altLabel: '高冠360°独立炮塔目螺旋卷尾变色龙', mechaLabel: '激光弹射舌鞭·螺旋盾折光狙击手', gaitLabel: '对指钳足潜行+炮塔双目独立扫视', accentHex: '#2dd4bf', altCruiseSpeedMps: 15.8 },

  // ===================== 5. 🌊 深海海洋 (7) =====================
  { id: 'b_whale', category: 'marine', name: '沧溟巨鲲 · 深海巨鲸', shortLabel: '🐋 深海巨鲸', altLabel: '喷水气柱水平尾鳍深海巨鲸态', mechaLabel: '穹顶重胸盾·潜水钟重锤泰坦', gaitLabel: '水平尾鳍上下拍水+深潜声呐', accentHex: '#38bdf8', altCruiseSpeedMps: 16.0 },
  { id: 'b_shark', category: 'marine', name: '噬渊狂齿 · 深渊巨齿鲨', shortLabel: '🦈 深渊巨齿鲨', altLabel: '流线鱼雷背鳍锯齿巨鲨态', mechaLabel: '右臂鲨颚咬合拳·背鳍锯刃狂战', gaitLabel: '新月尾鳍推进+噬渊巡航', accentHex: '#0ea5e9', altCruiseSpeedMps: 20.5 },
  { id: 'm_octopus', category: 'marine', name: '深渊触皇 · 巨型章鱼', shortLabel: '🐙 巨型章鱼', altLabel: '低伏外套膜 · 八腕探抓', mechaLabel: '无腿斜腕海皇 · 蓄压壳', gaitLabel: '斜对腕撑底 / 虹吸巡游', accentHex: '#a855f7', altCruiseSpeedMps: 17.2 },
  { id: 'm_mantaray', category: 'marine', name: '沧穹魔鬼 · 巨型蝠鲼', shortLabel: '🌊 巨型蝠鲼', altLabel: '7.6米菱形胸鳍滑翔魔鬼鱼态', mechaLabel: '沧穹水翼巨翅·浮空女武神', gaitLabel: '宽大胸鳍波浪滑翔+尾鞭稳定', accentHex: '#22d3ee', altCruiseSpeedMps: 19.6 },
  { id: 'm_crab', category: 'marine', name: '霸海铁螯 · 深海帝王蟹', shortLabel: '🦀 帝王蟹', altLabel: '宽甲六足 · 左剪导向、右螯换手', mechaLabel: '四足堡垒 · 双侧成缝、护盾蓄压', gaitLabel: '分组侧移与制动；承重后才能出螯', accentHex: '#ef4444', altCruiseSpeedMps: 12.4 },
  { id: 'm_seahorse', category: 'marine', name: '龙宫海马 · 翠麟海龙', shortLabel: '🐉 龙宫海马', altLabel: '直立S颈螺旋卷尾翠麟海马态', mechaLabel: '翠叶背鳍披风·珊瑚螺旋枪骑', gaitLabel: '高频扇动背鳍悬游+螺旋尾平衡', accentHex: '#10b981', altCruiseSpeedMps: 14.8 },
  { id: 'm_anglerfish', category: 'marine', name: '幽渊灯魔 · 深海鮟鱇', shortLabel: '🏮 深海鮟鱇', altLabel: '荧光钓竿诱饵针牙巨颚鮟鱇态', mechaLabel: '过顶提灯信标·吞渊巨颚狂战', gaitLabel: '摇曳荧光诱饵潜伏+巨颚突袭', accentHex: '#f59e0b', altCruiseSpeedMps: 15.2 },
  { id: 'm_jellyfish', category: 'marine', name: '深渊水母 · Abyssal-Medusa', shortLabel: '🪼 深渊水母', altLabel: '分瓣脉缩伞盖、口腕与长丝', mechaLabel: '海渊神谕·无腿裙架和交袖', gaitLabel: '伞盖脉动收缩浮潜+光带飘曳', accentHex: '#38bdf8', altCruiseSpeedMps: 15.8 },
  { id: 'm_nautilus', category: 'marine', name: '螺旋鹦鹉螺 · Nautilus-Prime', shortLabel: '🐚 鹦鹉螺', altLabel: '对数螺旋珍珠母气室触丝螺态', mechaLabel: '双肩螺旋螺壳涡轮盾·百夫长', gaitLabel: '气室压载俯仰喷流+九十触丝波', accentHex: '#f59e0b', altCruiseSpeedMps: 16.4 },
  { id: 'm_orca', category: 'marine', name: '深海虎鲸 · Leviathan-Orca', shortLabel: '🐋 深海虎鲸', altLabel: '黑曜白斑1.55米高背鳍虎鲸态', mechaLabel: '镰刀背鳍破浪巨刃·黑白统帅', gaitLabel: '新月尾叶高速纵跃+水翼压弯', accentHex: '#0ea5e9', altCruiseSpeedMps: 21.8 },
  { id: 'm_squid', category: 'marine', name: '深渊大王乌贼 · Kraken-Squid', shortLabel: '🦑 大王乌贼', altLabel: '7.4米鱼雷胴体菱翼捕食锤态', mechaLabel: '双持深渊鱼叉长枪·枪骑猎手', gaitLabel: '高压鱼雷喷流+双捕食触腕鞭击', accentHex: '#f43f5e', altCruiseSpeedMps: 20.6 },
  { id: 'm_eel', category: 'marine', name: '深海电鳗皇 · Voltaic-Eel', shortLabel: '⚡ 深海电鳗', altLabel: '7.2米贯脊荧光背鳍高压电鳗态', mechaLabel: '无腿双层盘蛇尾座·雷蛇电皇', gaitLabel: '多波段鳗形蜿蜒潜游+丝带鳍波', accentHex: '#06b6d4', altCruiseSpeedMps: 18.8 },

  // ===================== 6. 📜 山海经神兽 (5 · 擎天柱统帅骨架严格对齐) =====================
  { id: 'sh_zhuque', category: 'mythic', name: '焚天朱雀 · Vermilion Bird', shortLabel: '🔥 焚天朱雀', altLabel: '南方赤鸟 · 五翎悬翼态', mechaLabel: '赤甲翎将 · 背翼承架与左腕灯剑', gaitLabel: '双翼交替下拍与真翎回势', accentHex: '#f97316', altCruiseSpeedMps: 24.5 },
  { id: 'sh_xuanwu', category: 'mythic', name: '镇岳玄武 · Black-Tortoise', shortLabel: '🐢 镇岳玄武', altLabel: '八卦青铜穹顶龟甲盘蛇神兽态', mechaLabel: '双盾统帅·玄武蛇矛擎天身形', gaitLabel: '重装龟柱震地迈步+灵蛇护顶', accentHex: '#10b981', altCruiseSpeedMps: 12.6 },
  { id: 'sh_qinglong', category: 'mythic', name: '苍穹青龙 · Azure-Dragon', shortLabel: '🐉 苍穹青龙', altLabel: '11.2米鹿角长须腾云东方青龙态', mechaLabel: '龙鳞仙带·青龙偃月刀统帅身形', gaitLabel: '3D游龙连贯波涌+长须云尾舒展', accentHex: '#14b8a6', altCruiseSpeedMps: 23.8 },
  { id: 'sh_baihu', category: 'mythic', name: '庚金白虎 · White-Tiger', shortLabel: '🐅 庚金白虎', altLabel: '银钛黑纹三段趾行庚金白虎态', mechaLabel: '风翼统帅·庚金虎啸擎天身形', gaitLabel: '疾风伏击潜行扑杀+钢尾鞭扫', accentHex: '#38bdf8', altCruiseSpeedMps: 20.2 },
  { id: 'sh_yamata', category: 'mythic', name: '八岐大蛇 · Yamata-Orochi', shortLabel: '🐍 八岐大蛇', altLabel: '八首十六赤瞳盘踞黑曜巨蛇态', mechaLabel: '八岐魔环·天丛云剑擎天身形', gaitLabel: '八首协同蛇行威慑+毒雾压阵', accentHex: '#ef4444', altCruiseSpeedMps: 17.6 },

  // ===================== 7. 🌌 奇械传奇 (5 · 五大文明极致异形剪影) =====================
  { id: 'v_anubis', category: 'vanguard', name: '冥界胡狼 · Cyber-Anubis', shortLabel: '🐺 阿努比斯', altLabel: '黑曜鎏金烈阳胡狼狮身神兽态', mechaLabel: '法老双耳·黄金安卡巨环冥神', gaitLabel: '法老神兽无声潜行+太阳轮浮空', accentHex: '#eab308', altCruiseSpeedMps: 18.6 },
  { id: 'v_valkyrie', category: 'vanguard', name: '炽天使 · Chrono-Valkyrie', shortLabel: '🪽 瓦尔基里', altLabel: '六翼星环浑天仪天马神机态', mechaLabel: '六翼女武神·三层旋转星轨圣枪', gaitLabel: '高空六翼神圣滑翔+浑天仪自转', accentHex: '#38bdf8', altCruiseSpeedMps: 25.4 },
  { id: 'v_locomotive', category: 'vanguard', name: '蒸汽巨擘 · Steam-Goliath', shortLabel: '🚂 蒸汽铁骑', altLabel: '维多利亚赤铜锅炉重装蒸汽列车', mechaLabel: '双高烟囱·旋转黄铜飞轮打桩重坦', gaitLabel: '六组耦合黄铜巨轮重轨蒸汽推进', accentHex: '#f97316', altCruiseSpeedMps: 16.8 },
  { id: 'v_samurai', category: 'vanguard', name: '绯红鬼武 · Oni-Shogun', shortLabel: '⚔️ 鬼武将军', altLabel: '赤备鎏金大铠战马铁骑态', mechaLabel: '黄金大月牙兜·双靠背战旗村正太刀', gaitLabel: '战国铁骑重蹄疾驰+双战旗猎猎', accentHex: '#ef4444', altCruiseSpeedMps: 19.4 },
  { id: 'v_cerberus', category: 'vanguard', name: '地狱三头犬 · Hell-Cerberus', shortLabel: '🔥 三头地狱犬', altLabel: '炼狱三首黑曜熔岩铁链恶犬态', mechaLabel: '双犬首肩铠·炼狱铁链双叉巨剑', gaitLabel: '三首协同咆哮扑猎+熔岩棘尾横扫', accentHex: '#dc2626', altCruiseSpeedMps: 18.8 },

  // ===================== 8. 🛸 异星奇点·反常怪兽 (6 · 严格非人形 · 静态诡异待机) =====================
  { id: 'x_bullton', category: 'xeno', name: '四维奇点 · 布鲁顿体', shortLabel: '🎲 布鲁顿体', altLabel: '红蓝双极多孔异次元浮空陨石态', mechaLabel: '5米四维超立方体·18门波动号角奇点', gaitLabel: '静滞观测 · 18门号角脉冲伸缩+引力环顿转', accentHex: '#f43f5e', altCruiseSpeedMps: 0.0 },
  { id: 'x_prismax', category: 'xeno', name: '棱镜使徒 · 雷米尔圣晶', shortLabel: '💎 棱镜使徒', altLabel: '绝对镜面正八面体悬空高维圣晶态', mechaLabel: '八瓣分形折纸星莲·三螺旋粒子炮阵', gaitLabel: '静滞观测 · 几何顿停开合+三螺旋急旋', accentHex: '#38bdf8', altCruiseSpeedMps: 0.0 },
  { id: 'x_if_chimera', category: 'xeno', name: '无限拟态 · 艾芙圣器', shortLabel: '🎻 艾芙圣器', altLabel: '无垢瓷白鎏金调音环沉睡圣卵态', mechaLabel: '24管圣殿管风琴·天穹竖琴共鸣神龛', gaitLabel: '静滞观测 · 24音管共鸣波+竖琴微颤', accentHex: '#fbbf24', altCruiseSpeedMps: 0.0 },
  { id: 'x_mycelium', category: 'xeno', name: '逆重力菌伞 · 深空水母树', shortLabel: '🍄 逆重力菌伞', altLabel: '深空拖曳十须发光孢子彗星囊态', mechaLabel: '朝天吸星白骨根·倒悬孢子灯笼巨伞', gaitLabel: '静滞观测 · 菌伞双拍心悸搏动+逆根蠕动', accentHex: '#2dd4bf', altCruiseSpeedMps: 0.0 },
  { id: 'x_mobius', category: 'xeno', name: '莫比乌斯环兽 · 克莱因引擎', shortLabel: '♾️ 莫比乌斯', altLabel: '单面8字扭曲磁浮莫比乌斯轨道态', mechaLabel: '三轴正交戴森星环·捕获恒星奇点笼', gaitLabel: '静滞观测 · 三轴无理数进动+浮塔脉动', accentHex: '#a855f7', altCruiseSpeedMps: 0.0 },
  { id: 'x_gatanozoa', category: 'xeno', name: '邪神螺穹 · 加坦杰厄古神', shortLabel: '🐚 邪神螺穹', altLabel: '古青铜对数螺旋巨螺装甲移动堡垒', mechaLabel: '直立巨螺穹顶·八触手+倒悬逆生邪神首', gaitLabel: '静滞观测 · 巨螺凝固+倒首突跳凝视+八须蠕动', accentHex: '#ea580c', altCruiseSpeedMps: 0.0 },

  // ===================== 9. 🐙 克苏鲁古神·不可名状 (5 · 严格非人形 · 静态诡异待机) =====================
  { id: 'c_cthulhu', category: 'eldritch', name: '拉莱耶之主 · 克苏鲁圣像', shortLabel: '🐙 克苏鲁', altLabel: '非欧倾斜拉莱耶翠玉沉渊石碑·休眠石须态', mechaLabel: '8.2米破败蝠龙巨翼·六瞳章鱼首·十二须盘蛇身', gaitLabel: '静滞观测 · 深海双拍心悸+十二须无理数蠕动', accentHex: '#10b981', altCruiseSpeedMps: 0.0 },
  { id: 'c_yog_sothoth', category: 'eldritch', name: '万物归一 · 犹格索托斯', shortLabel: '👁️ 犹格索托斯', altLabel: '银之钥古铜高维星门·虚空漩涡圣拱态', mechaLabel: '十三连体虹彩全知球体·三环黄铜星盘突触阵', gaitLabel: '静滞观测 · 十三球定格跳变+星盘顿停反旋', accentHex: '#a855f7', altCruiseSpeedMps: 0.0 },
  { id: 'c_hastur', category: 'eldritch', name: '黄衣之王 · 哈斯塔圣帷', shortLabel: '👑 黄衣之王', altLabel: '卡尔克萨苍白遗匣·三臂悬浮黄印祭坛态', mechaLabel: '无面黑渊兜帽·九尖金冠·十四飘带黄袍与6.6米黄印光轮', gaitLabel: '静滞观测 · 兜帽死寂+碎袍逆风翻涌+黄印顿跳', accentHex: '#eab308', altCruiseSpeedMps: 0.0 },
  { id: 'c_azathoth', category: 'eldritch', name: '盲目痴愚 · 阿撒托斯核', shortLabel: '🌌 阿撒托斯', altLabel: '黑曜猩红宇宙原初裂茧·六柱白骨笛阵态', mechaLabel: '沸腾核能混沌球核·四张獠牙巨口·十六触须与六外神乐手', gaitLabel: '静滞观测 · 异律核爆双搏+四口错拍咬合+笛手顿步', accentHex: '#ef4444', altCruiseSpeedMps: 0.0 },
  { id: 'c_nyarlathotep', category: 'eldritch', name: '血舌伏行 · 奈亚拉托提普', shortLabel: '🩸 血舌奈亚', altLabel: '黑法老黑曜鎏金浮空金字塔石棺态', mechaLabel: '无首4.2米锯齿猩红血舌·三足120°异形长肢·裂胸独目', gaitLabel: '静滞观测 · 三足死寂驻立+裂胸独目扫视+血舌骤甩', accentHex: '#dc2626', altCruiseSpeedMps: 0.0 },

  // ===================== 10. 🌀 零号档案·反常识异物 (5 · 静态诡异待机) =====================
  { id: 'p_insideout', category: 'paradox', name: '零号档案 · 内翻空腔体', shortLabel: '🪞 内翻空腔', altLabel: '十八层紧压黑曜象牙岩层棱柱·幽蓝垂直裂隙态', mechaLabel: 'MRI错位剪切负体积模具·空气空腔悬空无接触内骨', gaitLabel: '静滞观测 · 十八切片反相停顿滑移+负骨逆心悸', accentHex: '#22d3ee', altCruiseSpeedMps: 0.0 },
  { id: 'p_escher_stair', category: 'paradox', name: '零号档案 · 重力折梯笼', shortLabel: '🪜 重力折梯', altLabel: '悬空倾斜二维建筑折痕菱形蓝图板态', mechaLabel: '四向正交重力彭罗斯闭环楼梯·二十四矛盾重力钟摆', gaitLabel: '静滞观测 · 阶梯凝固+隐形脚步环传+24铅垂四向摆', accentHex: '#fbbf24', altCruiseSpeedMps: 0.0 },
  { id: 'p_chronos_echo', category: 'paradox', name: '零号档案 · 五重时滞体', shortLabel: '⏳ 五重时滞', altLabel: '零秒折叠垂直日晷指针·五时层同心圆盘态', mechaLabel: '过去两秒至未来两秒五重残影并存·黄金因果弦螺旋', gaitLabel: '静滞观测 · 0.5s因果迟滞跳帧+断盘进三退一', accentHex: '#34d399', altCruiseSpeedMps: 0.0 },
  { id: 'p_liquid_chime', category: 'paradox', name: '零号档案 · 反重力液铃', shortLabel: '🎐 反重力液铃', altLabel: '倒置U形黑铬巨型音叉·隙间悬空水银球态', mechaLabel: '无躯干中空四层克拉尼驻波壳·十八新月铃与逆坠液滴', gaitLabel: '静滞观测 · 克拉尼驻波僵停颤振+水银珠逆升', accentHex: '#38bdf8', altCruiseSpeedMps: 0.0 },
  { id: 'p_paper_tesseract', category: 'paradox', name: '零号档案 · 剪纸错维体', shortLabel: '📐 剪纸错维', altLabel: '单尖角违重力平衡十二层绯红象牙折纸牌堆态', mechaLabel: '十二翼手风琴交叉帽自穿折纸花·八枚离体超维顶针', gaitLabel: '静滞观测 · 折纸扇穿体折停呼吸+八顶针同步骤转', accentHex: '#f43f5e', altCruiseSpeedMps: 0.0 },

  // ===================== 11. 🩸 恐怖禁区·噩梦实录 (5 · 暗渊静滞观测 · 极恐律动) =====================
  { id: 'h_spider_bridge', category: 'horror', name: '倒折蜘蛛女 · Inverted Bridge-Walker', shortLabel: '🩸 倒折蜘蛛女', altLabel: '腰椎反折下腰倒爬·180°倒吊裂颌凝视黑发垂地态', mechaLabel: '5.1米枯瘦裂胸噬口女鬼·90°断颈死盯与拖地血爪', gaitLabel: '静滞观测 · 32Hz抽帧断颈颤抖+下颌骤脱臼尖啸', accentHex: '#dc2626', altCruiseSpeedMps: 0.0 },
  { id: 'h_ribcage_maw', category: 'horror', name: '裂胸骨笼 · Hollow Rib-Maw', shortLabel: '💀 裂胸骨笼', altLabel: '28根惨白人肋巨笼·六只枯手破骨抓出+血筋倒吊头骨', mechaLabel: '140°暴裂捕兽夹骨颚·内藏36只血丝凝视瞳群', gaitLabel: '静滞观测 · 肋笼慢张窒息死停+捕兽夹暴合咬噬', accentHex: '#b91c1c', altCruiseSpeedMps: 0.0 },
  { id: 'h_thousand_stare', category: 'horror', name: '百目裂脸 · Weeping Eye-Cluster', shortLabel: '👁️ 百目裂脸', altLabel: '3.4米裂纹惨白瓷面具·32只充血大眼挤裂眼眶+裂耳24齿怪笑', mechaLabel: '四瓣尸花碎裂绽放·48瞳放射凝视日冕与逆重力血泪', gaitLabel: '静滞观测 · 32瞳昆虫抽跳后同时死锁观众+血泪逆爬', accentHex: '#991b1b', altCruiseSpeedMps: 0.0 },
  { id: 'h_puppet_marionette', category: 'horror', name: '断颈提线偶 · Broken-Neck Marionette', shortLabel: '🪡 断颈提线偶', altLabel: '5.2米锈铁绞刑十字架·14根血丝悬吊85°折颈裂瓷人偶', mechaLabel: '碎裂飞刃绞架·180°扭头扑杀与剪刀针爪偶妖', gaitLabel: '静滞观测 · 无形操偶师猛拽抽动+28Hz附身颈痉挛', accentHex: '#e11d48', altCruiseSpeedMps: 0.0 },
  { id: 'h_grave_centipede', category: 'horror', name: '人骨百足 · Ossuary Spine-Crawler', shortLabel: '🦴 人骨百足', altLabel: '5.5米拱背人骨脊椎百足·32只惨白人手抓挠前行+四裂滴血头骨', mechaLabel: '5.2米直立人骨神塔·32只人手暗黑光环齐指观众', gaitLabel: '静滞观测 · 32手波浪狂抓后1.1s死寂凝固齐指观众', accentHex: '#be123c', altCruiseSpeedMps: 0.0 },
];

const GROUP_QUOTAS: Record<SignatureGroupId, number> = {
  windshield_matrix: 360,
  grille_abdomen: 420,
  smokestack_shoulders: 480,
  six_wheels: 360,
  chassis_legs_wings: 580,
  commander_head_weapons: 280,
};

export interface BlueprintCollector {
  add: (spec: Omit<FullForgePartBlueprint, 'id'>) => void;
  countGroup: (group: SignatureGroupId) => number;
  padGroupToQuota: (
    group: SignatureGroupId,
    padGen: (idx: number, needed: number) => Omit<FullForgePartBlueprint, 'id' | 'group'>
  ) => void;
  finalize: () => FullForgePartBlueprint[];
}

export function createCollector(): BlueprintCollector {
  const list: FullForgePartBlueprint[] = [];
  const counts: Record<SignatureGroupId, number> = {
    windshield_matrix: 0,
    grille_abdomen: 0,
    smokestack_shoulders: 0,
    six_wheels: 0,
    chassis_legs_wings: 0,
    commander_head_weapons: 0,
  };

  const add = (spec: Omit<FullForgePartBlueprint, 'id'>) => {
    if (counts[spec.group] >= GROUP_QUOTAS[spec.group]) {
      return;
    }
    // Enforce hard-surface chunky scale floor (>= 0.22 on all axes)
    const bs: [number, number, number] = [
      Math.max(0.22, spec.baseScale[0]),
      Math.max(0.22, spec.baseScale[1]),
      Math.max(0.22, spec.baseScale[2]),
    ];
    list.push({
      ...spec,
      baseScale: bs,
      id: list.length,
    });
    counts[spec.group]++;
  };

  const padGroupToQuota = (
    group: SignatureGroupId,
    padGen: (idx: number, needed: number) => Omit<FullForgePartBlueprint, 'id' | 'group'>
  ) => {
    const needed = GROUP_QUOTAS[group] - counts[group];
    for (let i = 0; i < needed; i++) {
      add({
        ...padGen(i, needed),
        group,
      });
    }
  };

  const finalize = () => {
    if (list.length !== FORGE_TARGET_PART_COUNT) {
      throw new Error(
        `Character blueprint count mismatch: expected ${FORGE_TARGET_PART_COUNT}, got ${list.length}`
      );
    }
    return list;
  };

  return {
    add,
    countGroup: (g) => counts[g],
    padGroupToQuota,
    finalize,
  };
}

/**
 * Shared 280-part Commander Head (80) + Right Melee Weapon (100) + Left Heavy Cannon (100)
 * tailored per character's silhouette, armor palette, and optic color, while preserving exact
 * `spinRole: 'sword_blade'` and `spinRole: 'cannon_barrel'` anchors for live VFX!
 */
export function appendCharacterHeadAndWeapons280(
  col: BlueprintCollector,
  cfg: {
    headY: number;
    altHidePos: [number, number, number];
    helmMat: ForgeMaterialKey;
    accentMat: ForgeMaterialKey;
    opticMat: ForgeMaterialKey;
    bladeMat: ForgeMaterialKey;
    hornStyle: 'hornet' | 'spider' | 'rex_crown' | 'dragon_horns';
    shoulderX: number;
    armY: number;
  }
): void {
  const { headY, altHidePos, helmMat, accentMat, opticMat, bladeMat, hornStyle, shoulderX, armY } =
    cfg;

  // 1. Sculpted Character Head (80 parts)
  col.add({
    name: 'HeroHelmetDome',
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'helmetDome',
    matKey: helmMat,
    baseScale: [1.08, 1.08, 1.08],
    truckPos: [altHidePos[0], altHidePos[1] + 0.12, altHidePos[2]],
    truckRot: [0, 0, 0],
    mechaPos: [0, headY, 0.14],
    mechaRot: [0.04, 0, 0],
    window: [0.84, 0.98],
    hingeArc: [0, 0.22, 0.08],
    limbBinding: 'head',
  });

  col.add({
    name: 'HeroHelmetCrest',
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'helmetCrest',
    matKey: accentMat,
    baseScale: [1.15, 1.25, 1.12],
    truckPos: [altHidePos[0], altHidePos[1] + 0.18, altHidePos[2]],
    truckRot: [0, 0, 0],
    mechaPos: [0, headY + 0.24, 0.16],
    mechaRot: [-0.08, 0, 0],
    window: [0.85, 0.99],
    hingeArc: [0, 0.24, 0.1],
    limbBinding: 'head',
  });

  col.add({
    name: 'HeroOpticVisor',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'opticVisorStrip',
    matKey: opticMat,
    baseScale: [1.18, 1.15, 1.12],
    truckPos: [altHidePos[0], altHidePos[1] + 0.1, altHidePos[2] + 0.12],
    truckRot: [0, 0, 0],
    mechaPos: [0, headY + 0.04, 0.37],
    mechaRot: [0, 0, 0],
    window: [0.86, 1.0],
    hingeArc: [0, 0.18, 0.12],
    limbBinding: 'head',
  });

  for (const side of [-1, 1] as const) {
    const sTag = side < 0 ? 'L' : 'R';
    // Battle-mask cheek plates (sliding inward in Wave 5)
    col.add({
      name: `BattlemaskPlate_${sTag}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind: 'battlemaskPlate',
      matKey: 'silverClearcoat',
      baseScale: [0.76, 0.95, 0.95],
      truckPos: [side * 0.18, altHidePos[1] + 0.06, altHidePos[2] + 0.08],
      truckRot: [0, 0, 0],
      mechaPos: [side * 0.09, headY - 0.09, 0.36],
      mechaRot: [0.05, side * -0.18, 0],
      window: [0.87, 1.0],
      hingeArc: [side * 0.14, 0.1, 0.12],
      limbBinding: 'head',
    });

    // Character-specific Horns / Antennae / Crown Spires (6 per side = 12)
    for (let h = 0; h < 6; h++) {
      const f = h / 5;
      const hornSweepX =
        hornStyle === 'dragon_horns'
          ? side * (0.20 + f * 0.36)
          : hornStyle === 'spider'
            ? side * (0.16 + f * 0.28)
            : hornStyle === 'rex_crown'
              ? side * (0.14 + f * 0.22)
              : side * (0.16 + f * 0.14);
      const hornSweepY =
        headY +
        (hornStyle === 'dragon_horns'
          ? 0.18 + f * 0.44
          : hornStyle === 'hornet'
            ? 0.20 + f * 0.34
            : 0.16 + f * 0.28);
      const hornSweepZ =
        hornStyle === 'dragon_horns' ? 0.14 - f * 0.36 : 0.16 - f * 0.12;

      col.add({
        name: `HeroHeadHorn_${sTag}_${h}`,
        group: 'commander_head_weapons',
        isExteriorArmor: true,
        geoKind: h % 2 === 0 ? 'cybertronianEarFin' : 'pointedKneeSpire',
        matKey: h >= 4 ? opticMat : accentMat,
        baseScale: [0.78, 0.92, 0.82],
        truckPos: [
          side * (0.22 + f * 0.16),
          altHidePos[1] + 0.12 + f * 0.08,
          altHidePos[2] - f * 0.18,
        ],
        truckRot: [-0.35, side * 0.25, side * -0.35],
        mechaPos: [hornSweepX, hornSweepY, hornSweepZ],
        mechaRot: [
          hornStyle === 'dragon_horns' ? -0.52 : -0.18,
          side * 0.28,
          side * -0.32,
        ],
        window: [0.85, 0.99],
        hingeArc: [side * 0.14, 0.2, 0.08],
        limbBinding: 'head',
      });
    }
  }

  // Remaining 63 precision head neck pistons, ocular rings & collar armor -> total 80 head parts
  for (let k = 0; k < 63; k++) {
    const side = k % 2 === 0 ? -1 : 1;
    const ring = Math.floor(k / 2);
    const ang = (ring / 32) * Math.PI * 2;
    col.add({
      name: `HeadCollarDetail_${k}`,
      group: 'commander_head_weapons',
      isExteriorArmor: k % 3 === 0,
      geoKind:
        k % 4 === 0
          ? 'ocularIrisRing'
          : k % 4 === 1
            ? 'hydraulicOuterBarrel'
            : k % 4 === 2
              ? 'planetaryGear'
              : 'armorPlateTapered',
      matKey:
        k % 5 === 0
          ? opticMat
          : k % 3 === 0
            ? helmMat
            : k % 2 === 0
              ? 'darkGunmetal'
              : 'hydraulicBrass',
      baseScale: [0.42, 0.42, 0.42],
      truckPos: [
        altHidePos[0] + Math.cos(ang) * 0.28,
        altHidePos[1] + 0.06 + (k % 5) * 0.04,
        altHidePos[2] + Math.sin(ang) * 0.28,
      ],
      truckRot: [0, ang, 0],
      mechaPos: [
        side * (0.10 + (ring % 4) * 0.055),
        headY - 0.18 + (ring % 5) * 0.075,
        0.08 + Math.cos(ang) * 0.16,
      ],
      mechaRot: [0.12, ang * 0.3, 0],
      window: [0.82, 0.98],
      hingeArc: [side * 0.08, 0.16, 0.08],
      spinRole: k % 8 === 0 ? 'gear' : undefined,
      limbBinding: 'head',
    });
  }

  // 2. Right-Arm Signature Melee War-Blade (100 collinear parts, spinRole: 'sword_blade' on index 0)
  const bladeOrigin: [number, number, number] = [shoulderX + 0.46, armY - 0.92, 0.92];
  col.add({
    name: 'PrimaryEnergonWarBladeCore',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'energonBlade',
    matKey: bladeMat,
    baseScale: [1.18, 1.24, 1.15],
    truckPos: [0.36, altHidePos[1], altHidePos[2] - 0.35],
    truckRot: [Math.PI * 0.5, 0, 0],
    mechaPos: bladeOrigin,
    mechaRot: [Math.PI * 0.42, 0.06, -0.08],
    window: [0.76, 0.96],
    hingeArc: [0.24, 0.18, 0.22],
    spinRole: 'sword_blade',
    limbBinding: 'forearm_r',
  });

  for (let b = 1; b < 100; b++) {
    const u = b / 99;
    const along = -0.58 + u * 1.52;
    const side = b % 2 === 0 ? -1 : 1;
    // Project strictly along blade forward-down axis (rotX = 0.42*PI -> sin=0.968, cos=0.248)
    const bx = bladeOrigin[0] + side * (b < 24 ? 0.09 : 0.045);
    const by = bladeOrigin[1] + along * 0.248;
    const bz = bladeOrigin[2] + along * 0.968;
    col.add({
      name: `MeleeWeaponSubPart_${b}`,
      group: 'commander_head_weapons',
      isExteriorArmor: b < 30,
      geoKind:
        b < 20
          ? 'armorPlateTapered'
          : b % 3 === 0
            ? 'armorWingFin'
            : b % 3 === 1
              ? 'chromeLouverBar'
              : 'hydraulicInnerRod',
      matKey: b < 24 ? accentMat : b % 2 === 0 ? bladeMat : 'brushedTitanium',
      baseScale: [0.44, 0.52, 0.46],
      truckPos: [
        0.32 + side * 0.12,
        altHidePos[1] + (b % 4) * 0.05,
        altHidePos[2] - 0.85 + u * 1.35,
      ],
      truckRot: [Math.PI * 0.5, 0, 0],
      mechaPos: [bx, Math.max(0.35, by), bz],
      mechaRot: [Math.PI * 0.42, 0.06, -0.08],
      window: [0.74, 0.96],
      hingeArc: [0.22, 0.16, 0.20],
      limbBinding: 'forearm_r',
    });
  }

  // 3. Left-Arm Heavy Adjustable Ion Rail-Cannon (100 parts, spinRole: 'cannon_barrel' on index 0)
  const cannonOrigin: [number, number, number] = [-(shoulderX + 0.44), armY - 0.62, 0.98];
  col.add({
    name: 'PrimaryIonRailCannonBarrel',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'ionCannonBarrel',
    matKey: 'brushedTitanium',
    baseScale: [1.22, 1.22, 1.26],
    truckPos: [-0.36, altHidePos[1], altHidePos[2] - 0.35],
    truckRot: [0, 0, 0],
    mechaPos: cannonOrigin,
    mechaRot: [0.20, -0.06, 0],
    window: [0.74, 0.95],
    hingeArc: [-0.24, 0.18, 0.22],
    spinRole: 'cannon_barrel',
    limbBinding: 'forearm_l',
  });

  for (let c = 1; c < 100; c++) {
    const u = c / 99;
    const radAng = (c / 6) * Math.PI * 2;
    const r = c % 4 === 0 ? 0.16 : 0.11;
    const zOff = -0.46 + u * 1.15;
    col.add({
      name: `IonCannonSubPart_${c}`,
      group: 'commander_head_weapons',
      isExteriorArmor: c % 3 === 0,
      geoKind:
        c % 5 === 0
          ? 'matrixTurbineRing'
          : c % 4 === 0
            ? 'armorPlatePauldron'
            : c % 3 === 0
              ? 'hydraulicOuterBarrel'
              : 'smokestackMuzzleTip',
      matKey:
        c % 5 === 0
          ? 'opticCyan'
          : c % 3 === 0
            ? helmMat
            : c % 2 === 0
              ? 'darkGunmetal'
              : accentMat,
      baseScale: [0.46, 0.46, 0.52],
      truckPos: [
        -0.34 + Math.cos(radAng) * 0.14,
        altHidePos[1] + 0.04 + Math.sin(radAng) * 0.10,
        altHidePos[2] - 0.80 + u * 1.25,
      ],
      truckRot: [0, 0, radAng],
      mechaPos: [
        cannonOrigin[0] + Math.cos(radAng) * r,
        cannonOrigin[1] + Math.sin(radAng) * r - zOff * 0.19,
        cannonOrigin[2] + zOff * 0.98,
      ],
      mechaRot: [0.20, -0.06, radAng],
      window: [0.72, 0.95],
      hingeArc: [-0.22, 0.16, 0.2],
      spinRole: c % 9 === 0 ? 'cannon_barrel' : undefined,
      limbBinding: 'forearm_l',
    });
  }
}

/// ============================================================================
// CHARACTER 2: BUMBLEBEE (`bumblebee` — Ultra-Low Widebody Supercar <-> Boxer Weaving Stance)
// ============================================================================
export function buildBumblebee2480Blueprints(): FullForgePartBlueprint[] {
  return buildRefinedBumblebee2480();
}

// ============================================================================
// CHARACTER 3: MECHANICAL SPIDER (`spider` — 8-Legged Arachnid <-> Tiptoe Arachnid Queen)
// ============================================================================
export function buildSpider2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  const legAnchorsZ = [0.98, 0.34, -0.32, -0.98];
  const legSweepYaw = [0.48, 0.16, -0.18, -0.52];

  const evalSpiderLegPoint = (
    side: -1 | 1,
    legPairIdx: number,
    segU: number
  ): { pos: [number, number, number]; rot: [number, number, number]; isJointPod: boolean } => {
    const zBase = legAnchorsZ[legPairIdx];
    const yaw = legSweepYaw[legPairIdx];
    let rOut = 0;
    let yH = 0;
    let pitch = 0;
    // Authentic 4-segment arachnid arch: coxa-trochanter -> high-arched femur -> patella-tibia -> needle tarsus
    if (segU < 0.14) {
      const t = segU / 0.14;
      rOut = 0.56 + t * 0.24;
      yH = 0.88 + t * 0.18;
      pitch = -0.45;
    } else if (segU < 0.46) {
      const t = (segU - 0.14) / 0.32;
      rOut = 0.80 + t * 0.94;
      yH = 1.06 + Math.sin(t * Math.PI * 0.55) * 0.86;
      pitch = -0.74 + t * 0.28;
    } else if (segU < 0.78) {
      const t = (segU - 0.46) / 0.32;
      rOut = 1.74 + t * 0.52;
      yH = 1.90 - t * 0.96;
      pitch = 0.78;
    } else {
      const t = (segU - 0.78) / 0.22;
      rOut = 2.26 + t * 0.22;
      yH = Math.max(0.14, 0.94 - t * 0.80);
      pitch = 1.28;
    }
    const isJointPod =
      Math.abs(segU - 0.14) < 0.035 ||
      Math.abs(segU - 0.46) < 0.035 ||
      Math.abs(segU - 0.78) < 0.035;
    const x = side * rOut * Math.cos(yaw * 0.34);
    const z = zBase + rOut * Math.sin(yaw);
    return {
      pos: [x, yH, z],
      rot: [0, side * yaw, side * -pitch],
      isJointPod,
    };
  };

  // GROUP 1 (`windshield_matrix`, 360 parts): `蛛腹裂甲·蜂腰`
  // Segmented bulbous obsidian-violet opisthosoma with raised crimson Black-Widow hourglass -> Sealed 360° hourglass corset & flared hip-pelvis!
  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    // Beast opisthosoma: teardrop rounded abdomen (`z = -0.18..-2.24m`) with segmented tergite ribs
    const zAbd = -0.18 - u * 2.06;
    const join=(i>=94&&i<=160)||i<12;
    const profileR = Math.sin(Math.PI * Math.pow(u, 0.74)) * 0.96 + 0.16;
    const ringStep = idx % 18;
    const ang = (ringStep / 18) * Math.PI * 2;
    const tergiteRidge = 1.0 + Math.sin(u * Math.PI * 14) * 0.04;
    const isHourglassEmblem =
      Math.abs(u - 0.44) < 0.16 &&
      Math.abs(Math.sin(ang)) > 0.76 &&
      Math.abs(Math.cos(ang)) < (0.14 + Math.abs(u - 0.44) * 1.6);

    // Mecha: Contoured 360° cylindrical Hourglass Corset & Flared Hip Skirt (`y = 2.98..4.62m`)!
    // Narrowest wasp-waist at u = 0.36 (`y = 3.57m`, radius `0.16m`), flaring down to hip cradle (`0.42m`) & up to sculpted bust (`0.48m`)!
    const yMecha = 2.98 + u * 1.64;
    const rCorset =
      u < 0.36
        ? 0.16 + Math.pow((0.36 - u) / 0.36, 1.15) * 0.28 // Flared hip-pelvis cradle sealing hip sockets!
        : 0.16 + Math.pow((u - 0.36) / 0.64, 0.92) * 0.34; // Sculpted gothic corset bust!
    const halfPhi = ((idx % 9) / 8) * Math.PI; // 0 (front) -> PI (back) on each side
    const mx = side * Math.max(0.06, Math.sin(halfPhi) * rCorset);
    const mz = Math.cos(halfPhi) * (rCorset * 0.78) + (u > 0.62 ? 0.06 : 0);

    return {
      name: `SpiderAbdomenShell_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind:
        i === 0
          ? 'matrixCoreCrystal'
          : i === 2 || i === 8
            ? 'matrixTurbineRing'
            : Math.abs(u - 0.36) < 0.05
              ? 'ocularIrisRing'
              : idx % 3 === 0
                ? 'armorPlatePauldron'
                : idx % 3 === 1
                  ? 'armorPlateTapered'
                  : 'solidInnerHull',
      matKey:
        isHourglassEmblem || i === 0
          ? 'crimsonOptic'
          : idx % 4 === 0
            ? 'hydraulicBrass'
            : idx % 2 === 0
              ? 'venomViolet'
              : 'carbonStealth',
      baseScale:
        join ? [0.48,0.48,0.67] : u > 0.24 && u < 0.50
          ? [0.34, 0.38, 0.34]
          : [0.48, 0.44, 0.46],
      truckPos: [
        side * Math.abs(Math.cos(ang)) * profileR * tergiteRidge,
        1.08 + Math.sin(ang) * profileR * 0.68 + (isHourglassEmblem ? 0.04 : 0),
        zAbd+(i<12?.17:0),
      ],
      truckRot: [u * 0.28, side * 0.22, ang * 0.20],
      mechaPos: [mx, yMecha, mz],
      mechaRot: [-0.06, side * -(Math.PI * 0.5 - halfPhi * 0.5), side * (u < 0.36 ? -0.16 : 0.16)],
      window: [0.22, 0.84],
      hingeArc: [side * 0.20, 0.18, 0.16],
      spinRole: i === 2 ? 'matrix_ring_outer' : i === 8 ? 'matrix_ring_inner' : undefined,
      beastAnim: {
        gait: 'arachnid_tetrapod',
        role: 'body',
        side,
        limbIndex: 0,
        segU: u,
        pivot: [0, 1.08, -0.35],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420 parts): `八足扇展·背矛`
  // All 8 arachnid legs (`SpiderDorsalSpear_*`) converge onto dorsal spine hub & fan radially into 8 articulated Gothic Wing-Spears!
  const radialFanAngles = [0.94, 0.38, -0.18, -0.76];
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const legPair = idx % 4; // 0..3 -> All 8 legs!
    const segStep = Math.floor(idx / 4); // 0..52
    const segU = 0.16 + (segStep / 52) * 0.84;
    const sp = evalSpiderLegPoint(side, legPair, segU);

    const fanTheta = radialFanAngles[legPair];
    const uSpear = (segU - 0.16) / 0.84;
    const rSpear = 0.14 + uSpear * 2.34;
    const archCurve = Math.sin(uSpear * Math.PI) * 0.16;
    const spearX = side * (0.20 + Math.cos(fanTheta) * rSpear);
    const spearY = 4.16 + Math.sin(fanTheta) * rSpear + archCurve;
    const spearZ = -0.30 - uSpear * 0.38 - legPair * 0.035;
    const isHubServo = segStep < 3 || sp.isJointPod;
    // The tibia feeds into tapered tarsal links on the existing articulated chain.
    const lastLink = legPair < 2 ? 52 : 51;
    const taper = Math.max(0, (segStep - 43) / (lastLink - 43));
    const terminal = segStep === lastLink;
    const tarsal = segStep >= 45;
    // At rest the final tarsus aims down the actual bone, not sideways like
    // the old stacked spires. A low-contrast joint train leaves one hook legible.
    const toeRot: [number,number,number] = tarsal
      ? [0, side * legSweepYaw[legPair], -side * (1.44 + 1.34 * taper)]
      : sp.rot;

    return {
      name: `SpiderDorsalSpear_${side < 0 ? 'L' : 'R'}_${legPair}_Seg${Math.min(2, Math.floor((segStep / 52) * 3))}_${segStep}`,
      isExteriorArmor: true,
      geoKind:
        tarsal
          ? 'spiderTarsalClaw'
          : segU > 0.80
          ? 'pointedKneeSpire'
          : isHubServo
            ? 'planetaryGear'
            : segStep % 3 === 0
              ? 'armorWingFin'
              : 'hydraulicInnerRod',
      matKey:
        terminal
          ? 'silverClearcoat'
          : tarsal
          ? 'brushedTitanium'
          : segU > 0.86
          ? 'venomViolet'
          : isHubServo || segStep % 3 === 0
            ? 'hydraulicBrass'
            : 'venomViolet',
      baseScale: tarsal
        ? [0.52 - 0.26 * taper, terminal ? 0.51 : 0.40 - 0.09 * taper, 0.43 - 0.21 * taper]
        : segU > 0.80 ? [0.44, 0.94, 0.44] : isHubServo ? [0.38, 0.38, 0.38] : [0.38, 0.68, 0.38],
      truckPos: sp.pos,
      truckRot: toeRot,
      mechaPos: [spearX, Math.max(1.48, spearY), spearZ],
      mechaRot: [0.16, side * -0.22, side * (fanTheta - Math.PI * 0.5)],
      window: [0.24, 0.90],
      hingeArc: [side * 0.30, 0.24, -0.20],
      beastAnim: {
        gait: 'arachnid_tetrapod',
        role: 'leg',
        side,
        limbIndex: legPair,
        limbsPerSide: 4,
        segU,
        pivot: [side * 0.58, 0.88, legAnchorsZ[legPair]],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480 parts): `螯肢化刃·双匕`
  // Curved golden chelicerae & pedipalps -> Sealed shoulder/elbow ball-servos + Left hand poised beside lips & Right 5-claw oblique venom hand!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const u = idx / 239;
    const isShoulderBall = idx < 18;
    const isUpperArm = idx < 96;
    const isElbowBall = idx >= 96 && idx < 112;
    const isHandDagger = idx >= 175;

    // Alt-Mode: Curved golden chelicerae fangs + articulated sensory pedipalps framing spider mouth
    const isPedipalp = idx >= 120;
    const fangU = (idx % 40) / 39;
    const tx = isPedipalp
      ? side * (0.44 + Math.sin(fangU * Math.PI) * 0.24)
      : side * (0.32 - fangU * 0.14 + ((idx % 3) - 1) * 0.04);
    const ty = isPedipalp
      ? 0.92 - fangU * 0.36
      : 0.88 - Math.pow(fangU, 1.3) * 0.48;
    const tz = isPedipalp
      ? 1.28 + fangU * 0.64
      : 1.34 + Math.sin(fangU * Math.PI * 0.65) * 0.52;

    // Mecha-Mode: Sealed Shoulder Socket `[±0.54, 4.52, 0.04]` -> Slender Tapered Arm -> Elbow Ball -> Articulated Venom Claws!
    let mx = 0;
    let my = 0;
    let mz = 0;
    if (side < 0) {
      // Left (-1): Shoulder [-0.54, 4.52, 0.04] -> Elbow [-0.64, 3.98, 0.28] -> Hand & Dagger poised beside lips [-0.16, 4.96, 0.46]!
      if (isShoulderBall) {
        const a = (idx / 18) * Math.PI * 2;
        mx = -0.54 + Math.cos(a) * 0.10;
        my = 4.52 + Math.sin(a) * 0.10;
        mz = 0.04 + ((idx % 3) - 1) * 0.05;
      } else if (isUpperArm) {
        const t = (idx - 18) / 77;
        const rTube = 0.08 * (1 - t * 0.2);
        const a = (idx % 6) * ((Math.PI * 2) / 6);
        mx = -0.54 - t * 0.10 + Math.cos(a) * rTube;
        my = 4.52 - t * 0.54;
        mz = 0.04 + t * 0.24 + Math.sin(a) * rTube;
      } else if (isElbowBall) {
        const a = ((idx - 96) / 16) * Math.PI * 2;
        mx = -0.64 + Math.cos(a) * 0.08;
        my = 3.98 + Math.sin(a) * 0.08;
        mz = 0.28;
      } else {
        const t = (idx - 112) / 127;
        const fingerIdx = isHandDagger ? ((idx - 175) % 5) - 2 : 0;
        mx = -0.64 + t * 0.48 + (isHandDagger ? fingerIdx * 0.032 : ((idx % 4) - 1.5) * 0.03);
        my = 3.98 + t * 0.98 + (isHandDagger ? Math.abs(fingerIdx) * -0.02 : 0);
        mz = 0.28 + t * 0.18;
      }
    } else {
      // Right (+1): Shoulder [+0.54, 4.52, 0.04] -> Elbow [+0.92, 4.14, 0.36] -> Extended 5-claw venom hand [+1.18, 3.86, 0.96]!
      if (isShoulderBall) {
        const a = (idx / 18) * Math.PI * 2;
        mx = 0.54 + Math.cos(a) * 0.10;
        my = 4.52 + Math.sin(a) * 0.10;
        mz = 0.04 + ((idx % 3) - 1) * 0.05;
      } else if (isUpperArm) {
        const t = (idx - 18) / 77;
        const rTube = 0.08 * (1 - t * 0.2);
        const a = (idx % 6) * ((Math.PI * 2) / 6);
        mx = 0.54 + t * 0.38 + Math.cos(a) * rTube;
        my = 4.52 - t * 0.38;
        mz = 0.04 + t * 0.32 + Math.sin(a) * rTube;
      } else if (isElbowBall) {
        const a = ((idx - 96) / 16) * Math.PI * 2;
        mx = 0.92 + Math.cos(a) * 0.08;
        my = 4.14 + Math.sin(a) * 0.08;
        mz = 0.36;
      } else {
        const t = (idx - 112) / 127;
        const clawFinger = isHandDagger ? ((idx - 175) % 5) - 2 : 0;
        mx = 0.92 + t * 0.26 + clawFinger * 0.055;
        my = 4.14 - t * 0.28 + (isHandDagger ? (2 - Math.abs(clawFinger)) * 0.03 : 0);
        mz = 0.36 + t * 0.62;
      }
    }

    const isPrimaryDagger = i === 479;
    const isJointServo = isShoulderBall || isElbowBall;

    return {
      name: isHandDagger ? `SpiderCheliceraVenomDagger_${i}` : `SpiderQueenSlenderArm_${i}`,
      isExteriorArmor: isHandDagger || idx % 2 === 0,
      geoKind: isPrimaryDagger
        ? 'energonBlade'
        : isJointServo
          ? 'planetaryGear'
          : isHandDagger
            ? idx % 2 === 0
              ? 'clawToeSegment'
              : 'pointedKneeSpire'
            : idx % 2 === 0
              ? 'armorPlatePauldron'
              : 'armorPlateShin',
      matKey:
        isPrimaryDagger || (isHandDagger && idx % 3 === 0)
          ? 'crimsonOptic'
          : isJointServo || idx % 3 === 0
            ? 'hydraulicBrass'
            : 'venomViolet',
      baseScale: isPrimaryDagger
        ? [0.76, 0.86, 0.76]
        : isJointServo
          ? [0.38, 0.38, 0.38]
          : [0.38, 0.46, 0.40],
      truckPos: [tx, Math.max(0.24, ty), tz],
      truckRot: [0.78 + fangU * 0.35, side * -0.18, 0],
      mechaPos: [mx, my, mz],
      mechaRot: side < 0 ? [-0.95, 0.35, -0.32] : [0.58, 0.22, -0.28],
      window: [0.26, 0.88],
      hingeArc: [side * 0.22, 0.18, 0.16],
      spinRole: isPrimaryDagger ? 'sword_blade' : undefined,
      beastAnim: {
        gait: 'arachnid_tetrapod',
        role: 'pincer',
        side,
        limbIndex: 0,
        segU: u,
        pivot: [side * 0.30, 0.84, 1.32],
      },
      limbBinding: isUpperArm ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360 parts): `八目阵列·妖盔`
  // 8 crimson arachnid eyes & contoured prosoma carapace -> Gothic Arachnid Queen Tiara Crown & Neck Collar (`headY = 5.18m`)!
  const queenHeadY = 5.18;
  col.add({
    name: 'SpiderProsomaOcularBridge', group: 'six_wheels',
    isExteriorArmor: true, geoKind: 'sculptedHeadShell', matKey: 'venomViolet',
    baseScale: [10.1, 6.20, 8.75],
    truckPos: [0, 1.16, 1.34], truckRot: [0.04, 0, 0],
    mechaPos: [0, queenHeadY, 0.065], mechaRot: [0, 0, 0],
    window: [0.78, 0.98], hingeArc: [0, 0.20, 0.12],
    limbBinding: 'head',
  });
  // Two unequal rows of physical eye apertures in the Beast; the
  // Spider Queen emphasizes two central oculi within her crown.
  const beastOculi = [
    [0.105, 1.265, 1.669, 0.135, 0.113, 0.091],
    [0.267, 1.233, 1.626, 0.104, 0.094, 0.086],
    [0.153, 1.093, 1.675, 0.094, 0.086, 0.079],
    [0.320, 1.100, 1.593, 0.081, 0.078, 0.068],
  ] as const;
  const queenOculi = [
    [0.122, 0.045, 0.438],
    [0.261, 0.103, 0.351],
    [0.173, -0.093, 0.381],
    [0.313, -0.053, 0.296],
  ] as const;
  for (const side of [-1, 1] as const) {
    for (let e = 0; e < 4; e++) {
      const [x, y, z, w, h, d] = beastOculi[e];
      const [rx, ry, rz] = queenOculi[e];
      const tag = (side < 0 ? 'L' : 'R') + '_' + e;
      // Each dark ferrule starts inside the moving shell, with its
      // own lens fitted inside the outer rim rather than on an overlay.
      for (const socket of [true, false]) {
        const dims = socket ? [w + .029, h + .029, d + .105] : [w, h, d];
        col.add({
          name: (socket ? 'SpiderProsomaSocket_' : 'SpiderEightEyeArray_') + tag,
          group: 'six_wheels', isExteriorArmor: socket,
          geoKind: socket ? 'sculptedRoundInsert' : 'sculptedHeadShell',
          matKey: socket ? 'carbonStealth' : 'crimsonOptic',
          baseScale: [dims[0] / SCULPTED_FACE_UNIT, dims[1] / SCULPTED_FACE_UNIT, dims[2] / SCULPTED_FACE_UNIT],
          truckPos: [side * x, y, z - (socket ? .064 : 0)],
          truckRot: [-0.10, side * (e % 2 ? 0.40 : 0.14), 0],
          mechaPos: [side * rx, queenHeadY + ry, rz - (socket ? .072 : 0)],
          mechaRot: [0, side * (e % 2 ? 0.34 : 0.12), side * (e === 0 ? .12 : 0)],
          window: [0.78, 0.98], hingeArc: [side * 0.12, 0.20, 0.12],
          limbBinding: 'head',
        });
      }
    }
  }

  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isCrownHorn = idx < 36;
    const isNeckCollar = idx >= 36 && idx < 64;
    const uHorn = (idx % 36) / 35;
    const prosomaU = (idx % 24) / 23;
    const prosomaR = Math.sin(Math.PI * (0.15 + prosomaU * 0.75)) * 0.58;

    return {
      name: isCrownHorn ? `SpiderQueenCrownSpire_${i}` : `SpiderQueenProsomaHelm_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind:
        i === 0
          ? 'helmetDome'
          : isNeckCollar
            ? 'ocularIrisRing'
            : isCrownHorn
              ? 'pointedKneeSpire'
              : idx % 3 === 0
                ? 'cybertronianEarFin'
                : 'armorPlateTapered',
      matKey:
        isCrownHorn && uHorn > 0.72
          ? 'crimsonOptic'
          : isNeckCollar || idx % 3 === 0
            ? 'hydraulicBrass'
            : idx % 2 === 0
              ? 'venomViolet'
              : 'carbonStealth',
      baseScale: i === 0 ? [0.94, 1.00, 0.94] : isNeckCollar ? [0.34, 0.34, 0.34] : [0.40, 0.50, 0.40],
      truckPos: [
        side * prosomaR * (0.35 + (idx % 3) * 0.28),
        0.92 + Math.cos(((idx % 5) - 2) * 0.4) * 0.24,
        0.18 + prosomaU * 1.24,
      ],
      truckRot: [0.10, side * 0.18, 0],
      mechaPos:
        i === 0
          ? [0, queenHeadY, 0.14]
          : isNeckCollar
            ? [side * 0.11, 4.72 + ((idx - 36) / 28) * 0.28, 0.08]
            : isCrownHorn
              ? [side * (0.10 + uHorn * 0.36), queenHeadY + 0.18 + uHorn * 0.52, 0.14 - uHorn * 0.28]
              : [side * (0.08 + (idx % 4) * 0.055), queenHeadY - 0.14 + (idx % 5) * 0.075, 0.08 + ((idx % 3) - 1) * 0.09],
      mechaRot: isCrownHorn ? [-0.40, side * 0.25, side * -0.30] : [0.04, side * -0.16, 0],
      window: [0.78, 0.98],
      hingeArc: [side * 0.14, 0.22, 0.10],
      beastAnim: {
        gait: 'arachnid_tetrapod',
        role: 'body',
        side,
        limbIndex: 0,
        segU: 0.25,
        pivot: [0, 0.88, 0.48],
      },
      limbBinding: 'head',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580 parts): `踮足毒刺·高跟`
  // Proximal spider leg linkages (`520` `leg` anim parts -> total `940 >= 900`!) -> Sealed hip/knee/hock ball-servos & high-arch tiptoe venom stilettos (`y >= 0.24m`)!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const isProximalLeg = idx < 260; // 520 `role: 'leg'` parts!
    const legPair = idx % 4;
    const segU = 0.04 + (Math.floor(idx / 4) / 64) * 0.74;
    const sp = evalSpiderLegPoint(side, legPair, segU);

    const isStilettoHeel = idx >= 225;
    const isLowerDigitigrade = idx >= 115 && idx < 225;
    const isHipOrKneeServo = idx >= 102 && idx < 126;
    const isHockServo = idx >= 214 && idx < 225;
    const bind = isLowerDigitigrade || isStilettoHeel
      ? side < 0
        ? 'shin_l'
        : 'shin_r'
      : side < 0
        ? 'leg_l'
        : 'leg_r';

    let mx = 0;
    let my = 0;
    let mz = 0;
    if (isStilettoHeel) {
      const uHeel = (idx - 225) / 64;
      const isRearNeedle = idx % 3 === 0;
      mx = side * 0.42 + ((idx % 2) - 0.5) * 0.04;
      my = 0.24 + uHeel * 0.56; // Strictly >= 0.24m semi-hover tiptoe stiletto!
      mz = isRearNeedle ? -0.16 - (1 - uHeel) * 0.04 : 0.18 - uHeel * 0.24;
    } else if (isLowerDigitigrade) {
      const uShin = (idx - 115) / 109; // 0 (reverse hock y=1.18, z=-0.24) -> 1 (knee y=2.18, z=+0.20)
      const rCalf = 0.08 + Math.sin(uShin * Math.PI) * 0.05;
      const a = (idx % 6) * ((Math.PI * 2) / 6);
      mx = side * 0.44 + Math.cos(a) * rCalf;
      my = 0.80 + uShin * 1.38;
      mz = -0.24 + uShin * 0.44 + Math.sin(a) * rCalf;
    } else {
      const uThigh = idx / 114; // 0 (knee y=2.18, z=+0.20) -> 1 (sealed hip ball y=3.12, x=±0.36, z=0.0)
      const rThigh = 0.09 + uThigh * 0.05;
      const a = (idx % 6) * ((Math.PI * 2) / 6);
      mx = side * (0.44 - uThigh * 0.08) + Math.cos(a) * rThigh;
      my = 2.18 + uThigh * 0.94;
      mz = 0.20 * (1 - uThigh) + Math.sin(a) * rThigh;
    }

    const isJointBall = isHipOrKneeServo || isHockServo || sp.isJointPod;

    return {
      name: isStilettoHeel ? `SpiderVenomStilettoHeel_${i}` : `SpiderReverseJointLeg_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isStilettoHeel
        ? 'pointedKneeSpire'
        : isJointBall
          ? 'planetaryGear'
          : isLowerDigitigrade
            ? 'armorPlateShin'
            : 'armorPlatePauldron',
      matKey:
        isStilettoHeel && idx % 3 === 0
          ? 'crimsonOptic'
          : isJointBall || idx % 3 === 0
            ? 'hydraulicBrass'
            : idx % 2 === 0
              ? 'venomViolet'
              : 'carbonStealth',
      baseScale: isStilettoHeel ? [0.34, 0.62, 0.36] : isJointBall ? [0.40, 0.40, 0.40] : [0.42, 0.54, 0.42],
      truckPos: isProximalLeg ? sp.pos : [side * 0.32, 0.76, -0.82 + (idx % 6) * 0.18],
      truckRot: isProximalLeg ? sp.rot : [0, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [isStilettoHeel ? 0.98 : isLowerDigitigrade ? -0.32 : 0.22, 0, side * 0.06],
      window: [0.18, 0.82],
      hingeArc: [side * 0.20, 0.16, -0.14],
      beastAnim: isProximalLeg
        ? {
            gait: 'arachnid_tetrapod',
            role: 'leg',
            side,
            limbIndex: legPair,
            limbsPerSide: 4,
            segU,
            pivot: [side * 0.58, 0.88, legAnchorsZ[legPair]],
          }
        : {
            gait: 'arachnid_tetrapod',
            role: 'body',
            side,
            limbIndex: 0,
            segU: 0.5,
            pivot: [0, 0.88, -0.5],
          },
      limbBinding: bind,
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280 parts): `纺器化锚·钩爪`
  // Multi-nozzle rear silk spinnerets -> Right-wrist 4-prong grappling hook-claw anchor & venom-silk pulse emitter!
  col.add({
    name: 'SpiderSpinneretSilkAnchorCore',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'ionCannonBarrel',
    matKey: 'crimsonOptic',
    baseScale: [0.84, 0.84, 0.94],
    truckPos: [0, 1.04, -2.38],
    truckRot: [Math.PI, 0, 0],
    mechaPos: [1.18, 3.88, 1.04],
    mechaRot: [0.18, 0.16, 0],
    window: [0.70, 0.96],
    hingeArc: [0.24, 0.18, 0.20],
    spinRole: 'cannon_barrel',
    limbBinding: 'forearm_r',
  });

  col.padGroupToQuota('commander_head_weapons', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const prongIdx = i % 4;
    const prongAng = (prongIdx / 4) * Math.PI * 2 + Math.PI * 0.25;
    const radAng = (i / 12) * Math.PI * 2;
    const isHookProng = i < 96;
    const uProng = (i % 24) / 23;
    return {
      name: isHookProng ? `SpiderGrappleHookClaw_${i}` : `SpiderSpinneretNozzle_${i}`,
      isExteriorArmor: isHookProng,
      geoKind: isHookProng
        ? uProng > 0.65
          ? 'pointedKneeSpire'
          : 'clawToeSegment'
        : i % 3 === 0
          ? 'matrixTurbineRing'
          : 'smokestackMuzzleTip',
      matKey: i % 4 === 0 ? 'crimsonOptic' : i % 2 === 0 ? 'hydraulicBrass' : 'venomViolet',
      baseScale: isHookProng ? [0.38, 0.48, 0.44] : [0.40, 0.40, 0.46],
      truckPos: [
        Math.cos(radAng) * (0.18 + (i % 3) * 0.06),
        1.04 + Math.sin(radAng) * 0.16,
        -2.16 - (i % 6) * 0.06,
      ],
      truckRot: [Math.PI * 0.5, 0, radAng],
      mechaPos: isHookProng
        ? [
            1.18 + Math.cos(prongAng) * (0.12 + Math.sin(uProng * Math.PI) * 0.16),
            3.88 + Math.sin(prongAng) * (0.12 + Math.sin(uProng * Math.PI) * 0.16),
            0.82 + uProng * 0.36,
          ]
        : [
            1.16 + Math.cos(radAng) * 0.10,
            3.88 + Math.sin(radAng) * 0.10,
            0.74 + ((i % 8) / 7) * 0.34,
          ],
      mechaRot: [0.22, 0.16, isHookProng ? prongAng : radAng],
      window: [0.72, 0.96],
      hingeArc: [side * 0.20, 0.16, 0.18],
      spinRole: !isHookProng && i % 15 === 0 ? 'cannon_barrel' : undefined,
      beastAnim: {
        gait: 'arachnid_tetrapod',
        role: 'body',
        side,
        limbIndex: 0,
        segU: 0.95,
        pivot: [0, 1.08, -0.35],
      },
      limbBinding: 'forearm_r',
    };
  });

  return col.finalize();
}

// ============================================================================
// CHARACTER 4: GRIMLOCK T-REX (`grimlock` — Mechanical T-Rex <-> Asymmetric Right-Skull-Cannon Tyrant)
// ============================================================================
export function buildGrimlock2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();

  // GROUP 1 (`windshield_matrix`, 360 parts): `暴龙巨首·右臂炮`
  // Anatomical 3D wedge Tyrannosaurus skull, antorbital fenestrae, 24 chrome teeth & glowing plasma throat -> 100% of Right-Arm Skull Plasma Cannon!
  col.add({
    name: 'RexSkullThroatPlasmaMuzzle',
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'ionCannonBarrel',
    matKey: 'energonOrange',
    baseScale: [1.16, 1.16, 1.26],
    truckPos: [0, 2.58, 2.02],
    truckRot: [0, 0, 0],
    mechaPos: [1.66, 3.98, 1.78],
    mechaRot: [0.12, 0.10, 0],
    window: [0.34, 0.88],
    hingeArc: [0.32, 0.20, 0.18],
    spinRole: 'cannon_barrel',
    beastAnim: { gait: 'theropod_biped', role: 'head', side: 1, limbIndex: 0, segU: 0.5, pivot: [0, 2.58, 1.35] },
    limbBinding: 'forearm_r',
  });

  for (const jawSide of [-1, 1] as const) {
    // Glowing crimson T-Rex optics + fierce supraorbital brow horn ridges!
    col.add({
      name: `RexUpperSkullCannon_Eye_${jawSide < 0 ? 'L' : 'R'}`,
      group: 'windshield_matrix',
      isExteriorArmor: false,
      geoKind: 'opticVisorStrip',
      matKey: 'crimsonOptic',
      baseScale: [0.92, 1.16, 1.12],
      truckPos: [jawSide * 0.44, 3.06, 1.88],
      truckRot: [0.16, jawSide * 1.32, 0],
      mechaPos: [1.66 + jawSide * 0.34, 4.32, 1.10],
      mechaRot: [0.14, jawSide * 1.25, 0],
      window: [0.34, 0.88],
      hingeArc: [0.28, 0.18, 0.16],
      beastAnim: { gait: 'theropod_biped', role: 'head', side: jawSide, limbIndex: 0, segU: 0.6, pivot: [0, 2.58, 1.35] },
      limbBinding: 'forearm_r',
    });

    // 24 Gleaming Serrated Chrome Tyrannosaurus Teeth framing the open skull-cannon maw!
    for (let t = 0; t < 12; t++) {
      const isLower = t >= 6;
      const k = t % 6;
      const uTooth = k / 5;
      const toothScale = 1.0 - Math.abs(uTooth - 0.35) * 0.32;
      col.add({
        name: isLower
          ? `RexLowerJawCannon_Fang_${jawSide < 0 ? 'L' : 'R'}_${k}`
          : `RexUpperSkullCannon_Fang_${jawSide < 0 ? 'L' : 'R'}_${k}`,
        group: 'windshield_matrix',
        isExteriorArmor: true,
        geoKind: 'pointedKneeSpire',
        matKey: 'mirrorChrome',
        baseScale: [0.38 * toothScale + 0.08, 0.68 * toothScale + 0.10, 0.38 * toothScale + 0.08],
        truckPos: [
          jawSide * (0.40 - uTooth * 0.14),
          isLower ? 2.36 - uTooth * 0.06 : 2.78 - uTooth * 0.08,
          1.70 + uTooth * 0.94,
        ],
        truckRot: [isLower ? 0.12 : Math.PI - 0.12, 0, jawSide * -0.06],
        mechaPos: [
          1.66 + jawSide * (0.30 - uTooth * 0.08),
          isLower ? 3.70 - uTooth * 0.05 : 4.20 - uTooth * 0.06,
          1.16 + uTooth * 0.78,
        ],
        mechaRot: [isLower ? 0.18 : Math.PI - 0.16, 0, 0],
        window: [0.34, 0.88],
        hingeArc: [0.30, 0.20, 0.16],
        spinRole: isLower ? 'dino_jaw' : undefined,
        beastAnim: {
          gait: 'theropod_biped',
          role: isLower ? 'jaw' : 'head',
          side: jawSide,
          limbIndex: 0,
          segU: 0.4 + uTooth * 0.5,
          pivot: [0, 2.58, 1.35],
        },
        limbBinding: 'forearm_r',
      });
    }
  }

  col.padGroupToQuota('windshield_matrix', (i) => {
    const jawSide = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2);
    const isThroatCoil = idx < 18;
    const isJawHingeServo = idx >= 18 && idx < 30;
    const isLowerJaw = idx >= 30 && idx < 78;
    const f = isLowerJaw ? (idx - 30) / 47 : Math.max(0, (idx - 30) / 135);
    // 3D wedge Tyrannosaurus snout taper (broad temporal rear cranium -> deep box-wedge snout)
    const snoutW = 0.44 * (1 - f * 0.36) + 0.06;
    const craniumArch = Math.sin(f * Math.PI * 0.85) * 0.14;

    return {
      name: isLowerJaw ? `RexLowerJawCannon_${i}` : `RexUpperSkullCannon_${i}`,
      isExteriorArmor: !isThroatCoil && idx % 2 === 0,
      geoKind: isThroatCoil
        ? 'matrixTurbineRing'
        : isJawHingeServo
          ? 'planetaryGear'
          : idx % 4 === 0
            ? 'eyebrowSpoiler'
            : idx % 3 === 0
              ? 'armorPlateWide'
              : 'armorPlatePauldron',
      matKey: isThroatCoil
        ? 'energonOrange'
        : idx % 3 === 0
          ? 'hydraulicBrass'
          : idx % 3 === 1
            ? 'brushedTitanium'
            : 'darkGunmetal',
      baseScale: isThroatCoil ? [0.46, 0.61, 0.53] : isJawHingeServo ? [0.48, 0.48, 0.48] : [0.56, 0.46, 0.60],
      truckPos: isThroatCoil
        ? [0, 2.58, 1.55 + (idx / 17) * 0.68]
        : isJawHingeServo
          ? [jawSide * 0.44, 2.56, 1.38 + ((idx - 18) % 3) * 0.08]
          : isLowerJaw
            ? [jawSide * (snoutW * 0.86), 2.22 - f * 0.08 + ((idx % 2) * 0.06), 1.38 + f * 1.24]
            : [jawSide * snoutW * ((idx % 3 === 0 ? 0.35 : 0.95)), 2.84 + (1 - f) * 0.36 + craniumArch, 1.22 + f * 1.48],
      truckRot: [isThroatCoil ? Math.PI * 0.5 : isLowerJaw ? 0.20 : 0.10, jawSide * 0.12, 0],
      mechaPos: isThroatCoil
        ? [1.66, 3.98, 0.88 + (idx / 17) * 0.88]
        : isJawHingeServo
          ? [1.66 + jawSide * 0.34, 3.96, 0.62]
          : isLowerJaw
            ? [1.66 + jawSide * (0.30 - f * 0.08), 3.60 - f * 0.08, 0.58 + f * 1.28]
            : [1.66 + jawSide * (0.34 - f * 0.08) * (idx % 3 === 0 ? 0.4 : 1.0), 4.18 + (1 - f) * 0.28, 0.42 + f * 1.42],
      mechaRot: [isThroatCoil ? Math.PI * 0.5 : isLowerJaw ? 0.24 : 0.12, 0.12, 0],
      window: [0.32, 0.88],
      hingeArc: [0.34, 0.22, 0.16],
      beastAnim: {
        gait: 'theropod_biped',
        role: isLowerJaw ? 'jaw' : 'head',
        side: jawSide,
        limbIndex: 0,
        segU: 0.2 + f * 0.8,
        pivot: [0, 2.58, 1.35],
      },
      limbBinding: !isThroatCoil && !isLowerJaw && f < 0.26 ? 'arm_r' : 'forearm_r',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420 parts): `龙尾劈展·左钳剑`
  // Thick 3.5m sweeping counterbalance tail (`role: 'tail'`) -> Left-Forearm Twin-Prong Thermal Pincer Greatsword & Buckler!
  col.add({
    name: 'RexTailPincerBlade_PrimaryCore',
    group: 'grille_abdomen',
    isExteriorArmor: false,
    geoKind: 'energonBlade',
    matKey: 'energonOrange',
    baseScale: [1.14, 1.28, 1.12],
    truckPos: [0, 1.20, -3.38],
    truckRot: [Math.PI * 0.5, 0, 0],
    mechaPos: [-1.54, 3.74, 1.54],
    mechaRot: [Math.PI * 0.44, -0.14, 0.08],
    window: [0.28, 0.88],
    hingeArc: [-0.34, 0.22, 0.20],
    spinRole: 'sword_blade',
    beastAnim: { gait: 'theropod_biped', role: 'tail', side: -1, limbIndex: 0, segU: 0.96, pivot: [0, 1.88, -0.72] },
    limbBinding: 'forearm_l',
  });

  col.padGroupToQuota('grille_abdomen', (i) => {
    const bladeSide = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..209
    const u = idx / 209;
    const taper = 1.0 - u * 0.66;
    const cylAng = ((idx % 6) / 6) * Math.PI;
    const isPincerProng = u > 0.44;
    // Reuse the proximal prong collars as the wrist saddle. Loose outer tips
    // are not moved; the existing lower flank tapers back into the screw roots.
    const wristSeat = isPincerProng ? 0.35 * Math.max(0, 1 - Math.abs(u-.45)/.22) : 0;
    const isElbowServo = u >= 0.26 && u <= 0.34;

    return {
      name: isPincerProng ? `RexTailPincerBlade_${i}` : `RexLeftShieldSpiral_${i}`,
      isExteriorArmor: true,
      geoKind:
        u > 0.78
          ? 'pointedKneeSpire'
          : isElbowServo
            ? 'planetaryGear'
            : isPincerProng
              ? 'armorWingFin'
              : 'armorPlateWide',
      matKey:
        u > 0.74
          ? 'energonOrange'
          : isElbowServo || idx % 3 === 0
            ? 'hydraulicBrass'
            : 'brushedTitanium',
      baseScale: isElbowServo ? [0.48, 0.48, 0.48] : [0.62 * taper + 0.24, 0.54 * taper + 0.24, 0.62],
      // Contoured cylindrical-cone theropod tail with subtle S-lift!
      truckPos: [
        bladeSide * Math.sin(cylAng) * (0.46 * taper + 0.06),
        1.88 - u * 0.68 + Math.cos(cylAng) * (0.36 * taper) + Math.sin(u * Math.PI * 1.5) * 0.08,
        -0.72 - u * 2.74,
      ],
      truckRot: [-0.18, 0, bladeSide * 0.14],
      mechaPos: isPincerProng
        ? [
            -1.54 + bladeSide * (0.16 + Math.sin(((u - 0.44) / 0.56) * Math.PI * 0.8) * 0.28),
            3.74 + bladeSide * 0.08 - (u - 0.44) * 0.22 + wristSeat,
            0.78 + (u - 0.44) * 1.72,
          ]
        : [
            -1.26 - (u / 0.44) * 0.30,
            4.46 - (u / 0.44) * 0.66,
            0.08 + (u / 0.44) * 0.64,
          ],
      mechaRot: [0.34, bladeSide * 0.20 - 0.14, bladeSide * 0.28],
      window: [0.24, 0.88],
      hingeArc: [-0.32, 0.22, -0.18],
      beastAnim: {
        gait: 'theropod_biped',
        role: 'tail',
        side: bladeSide,
        limbIndex: 0,
        segU: u,
        pivot: [0, 1.88, -0.72],
      },
      limbBinding: u < 0.30 ? 'arm_l' : 'forearm_l',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480 parts): `龙背棘甲·胸腹`
  // S-curved muscular T-Rex neck & barrel ribcage -> Contoured G1 gilded tyrant chestplate, glowing chest viewport & crimson segmented abs!
  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const isDorsalSpine = idx < 48;
    const u = idx / 239;
    //Beast barrel ribcage + muscular S-neck (`z = -0.68..+1.38m`)
    const hoopAng = ((idx % 8) / 7) * Math.PI;
    const barrelR = 0.58 - u * 0.12;
    const tx = isDorsalSpine ? side * 0.07 : side * Math.sin(hoopAng) * barrelR;
    const ty = isDorsalSpine
      ? 2.78 - (idx / 48) * 0.72
      : 1.88 + u * 0.44 + Math.cos(hoopAng) * (barrelR * 0.82);
    const tz = isDorsalSpine ? 1.24 - (idx / 48) * 2.18 : -0.68 + u * 2.02;

    // Mecha: Contoured 3D G1 Gilded Chest Cuirass + Tapered Crimson Waist (`yaw = -0.20 rad`)
    const tierY = 2.86 + u * 1.92;
    const vTaper = 0.48 + Math.max(0, (tierY - 3.2) / 1.58) * 0.46;
    const chestPhi = ((idx % 8) / 7) * Math.PI;
    const localX = isDorsalSpine ? side * (0.48 + (idx % 3) * 0.14) : side * Math.sin(chestPhi) * vTaper;
    const localZ = isDorsalSpine ? 0.46 : Math.cos(chestPhi) * (vTaper * 0.58);
    const yaw = -0.20;
    const mx = localX * Math.cos(yaw) + localZ * Math.sin(yaw);
    const mz = -localX * Math.sin(yaw) + localZ * Math.cos(yaw);

    return {
      name: isDorsalSpine ? `RexSplitDorsalSpineChest_${i}` : `RexTyrantGildedTorso_${i}`,
      isExteriorArmor: isDorsalSpine || idx % 2 === 0,
      geoKind:
        i === 0
          ? 'matrixTurbineRing'
          : isDorsalSpine
            ? 'pointedKneeSpire'
            : tierY > 3.85 && Math.cos(chestPhi) > 0.65 && idx % 4 === 0
              ? 'windshieldPane'
              : idx % 3 === 0
                ? 'armorPlateWide'
                : 'solidInnerHull',
      matKey:
        i === 0 || (isDorsalSpine && idx % 2 === 0)
          ? 'energonOrange'
          : tierY < 3.45
            ? idx % 2 === 0
              ? 'crimsonClearcoat'
              : 'darkGunmetal'
            : idx % 2 === 0
              ? 'hydraulicBrass'
              : 'darkGunmetal',
      baseScale: isDorsalSpine ? [0.48, 0.78, 0.56] : [0.58, 0.52, 0.56],
      truckPos: [tx, ty, tz],
      truckRot: [-0.32, 0, 0],
      mechaPos: [mx, isDorsalSpine ? 3.38 + (idx / 48) * 1.38 : tierY, mz],
      mechaRot: [0.06, yaw + side * -0.14, isDorsalSpine ? side * 0.42 : 0],
      window: [0.22, 0.82],
      hingeArc: [side * 0.20, 0.18, 0.14],
      spinRole: i === 0 ? 'matrix_ring_outer' : i === 6 ? 'matrix_ring_inner' : undefined,
      beastAnim: {
        gait: 'theropod_biped',
        role: 'body',
        side,
        limbIndex: 0,
        segU: u,
        pivot: [0, 1.95, 0.25],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 4 (`six_wheels`, 360 parts): `肋架外翻·肩盾`
  // T-Rex ribcage & articulated 2-claw tiny forelimbs -> Sealed shoulder ball-servos + asymmetric dragon-rib shoulder pauldrons & skull-cannon bridge!
  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const isTinyClaw = idx < 36;
    const isShoulderBall = idx >= 36 && idx < 64;
    const u = idx / 179;

    const clawSeg = idx / 35;
    const ballAng = ((idx - 36) / 28) * Math.PI * 2;

    return {
      name: isTinyClaw ? `RexTinyForeclaw_${i}` : `RexSplayedRibShoulderShield_${i}`,
      isExteriorArmor: true,
      geoKind: isTinyClaw
        ? idx >= 18
          ? 'clawToeSegment'
          : 'hydraulicOuterBarrel'
        : isShoulderBall
          ? 'planetaryGear'
          : idx % 2 === 0
            ? 'armorPlatePauldron'
            : 'chromeLouverBar',
      matKey: isTinyClaw
        ? idx >= 18
          ? 'mirrorChrome'
          : 'hydraulicBrass'
        : isShoulderBall || idx % 3 === 0
          ? 'hydraulicBrass'
          : idx % 2 === 0
            ? 'brushedTitanium'
            : 'crimsonClearcoat',
      baseScale: isTinyClaw ? [0.42, 0.48, 0.52] : isShoulderBall ? [0.50, 0.50, 0.50] : [0.64, 0.56, 0.60],
      truckPos: isTinyClaw
        ? [side * (0.56 + (idx % 2) * 0.05), 1.76 - clawSeg * 0.38, 1.06 + clawSeg * 0.48]
        : [side * (0.58 + (idx % 3) * 0.12), 1.56 + (idx % 5) * 0.18, -0.36 + u * 1.44],
      truckRot: [isTinyClaw ? 0.72 : -0.22, 0, 0],
      // Sealed shoulder ball-servos bridging torso (`x = ±0.92`) directly into heavy rib pauldrons (`x = ±1.20..±1.68`)!
      mechaPos: isShoulderBall
        ? [
            side * (0.96 + Math.abs(Math.cos(ballAng)) * 0.36),
            4.52 + Math.sin(ballAng) * 0.16,
            (side > 0 ? 0.10 : -0.10) + ((idx % 3) - 1) * 0.08,
          ]
        : [
            side * ((side > 0 ? 1.24 : 1.12) + (idx % 4) * 0.13),
            4.54 + (idx % 5) * 0.13,
            (side > 0 ? 0.14 : -0.12) + ((idx % 3) - 1) * 0.14,
          ],
      mechaRot: [-0.14, -0.20 + side * -0.20, side * 0.34],
      window: [0.26, 0.86],
      hingeArc: [side * 0.28, 0.20, 0.14],
      beastAnim: {
        gait: 'theropod_biped',
        role: 'body',
        side,
        limbIndex: 0,
        segU: 0.35,
        pivot: [0, 1.95, 0.25],
      },
      limbBinding: side < 0 ? 'arm_l' : 'arm_r',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580 parts): `强健后肢·反曲腿`
  // Anatomical 3-segment muscular T-Rex hindlegs -> Sealed hip/knee/hock ball-servos & digitigrade Tyrant Greaves!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const isTalonFoot = idx >= 224;
    const isReverseHockShin = idx >= 104 && idx < 224;
    const isJointBall = (idx >= 88 && idx < 114) || (idx >= 210 && idx < 224);
    const bind = isTalonFoot || isReverseHockShin
      ? side < 0
        ? 'shin_l'
        : 'shin_r'
      : side < 0
        ? 'leg_l'
        : 'leg_r';

    // Beast 3-segment theropod leg: Hip [±0.86, 2.08, -0.18] -> Forward Knee [±0.88, 1.32, +0.26] -> Rear Hock [±0.92, 0.72, -0.38] -> 3-Talon Pes [±0.92, 0.20, +0.28]
    let tx = 0;
    let ty = 0;
    let tz = 0;
    const drumAng = (idx % 8) * ((Math.PI * 2) / 8);
    if (isTalonFoot) {
      const toeIdx = (idx - 224) % 4; // 3 forward talons + 1 medial dewclaw!
      const isDewclaw = toeIdx === 3;
      tx = side * 0.92 + (isDewclaw ? -side * 0.22 : (toeIdx - 1) * 0.22);
      ty = isDewclaw ? 0.42 : 0.20 + (idx % 2) * 0.06;
      tz = isDewclaw ? -0.18 : 0.24 + ((idx - 224) % 3) * 0.16;
    } else if (isReverseHockShin) {
      const uS = (idx - 104) / 119; // 0 (pes/metatarsus) -> 0.45 (rear hock) -> 1 (forward knee)
      if (uS < 0.45) {
        const mU = uS / 0.45;
        tx = side * 0.92 + Math.cos(drumAng) * 0.12;
        ty = 0.26 + mU * 0.48;
        tz = 0.20 - mU * 0.58 + Math.sin(drumAng) * 0.12;
      } else {
        const cU = (uS - 0.45) / 0.55;
        tx = side * (0.92 - cU * 0.04) + Math.cos(drumAng) * 0.16;
        ty = 0.74 + cU * 0.60;
        tz = -0.38 + cU * 0.64 + Math.sin(drumAng) * 0.16;
      }
    } else {
      const uT = idx / 103; // 0 (forward knee) -> 1 (muscular drumstick thigh hip)
      const rThigh = 0.18 + uT * 0.14;
      tx = side * (0.88 - uT * 0.04) + Math.cos(drumAng) * rThigh;
      ty = 1.34 + uT * 0.78;
      tz = 0.26 - uT * 0.44 + Math.sin(drumAng) * rThigh;
    }

    // Mecha digitigrade tyrant legs with sealed hip (`[±0.72, 2.95, 0]`), knee (`[±0.82, 2.04, +0.28]`), & hock (`[±0.86, 1.04, -0.28]`) servos!
    let mx = 0;
    let my = 0;
    let mz = 0;
    if (isTalonFoot) {
      const clawIdx = ((idx - 224) % 3) - 1;
      // Rear toe caps seat against the live hock rather than floating just
      // ahead of metatarsus. Keep the distal three toe fans unchanged.
      const toeSeat=idx<=231?.18*(1-(idx-224)/11):0;
      mx = side * 0.86 + clawIdx * 0.20;
      my = 0.18 + (idx % 2) * 0.08;
      mz = 0.22 + (idx % 3) * 0.14 + side * 0.08-toeSeat;
    } else if (isReverseHockShin) {
      const u = (idx - 104) / 119;
      if (u < 0.38) {
        const mU = u / 0.38;
        mx = side * 0.86 + Math.cos(drumAng) * 0.12;
        my = 0.30 + mU * 0.74;
        mz = 0.20 - mU * 0.48 + side * 0.08;
      } else {
        const sU = (u - 0.38) / 0.62;
        mx = side * (0.86 - sU * 0.04) + Math.cos(drumAng) * 0.15;
        my = 1.04 + sU * 1.00;
        mz = -0.28 + sU * 0.56 + side * 0.08;
      }
    } else {
      const u = idx / 103;
      mx = side * (0.82 - u * 0.10) + Math.cos(drumAng) * 0.16;
      my = 2.04 + u * 0.92 + .18*u**4;
      mz = 0.28 * (1 - u) + side * 0.08 + Math.sin(drumAng) * 0.12;
    }

    const segU = isTalonFoot ? 0.96 : isReverseHockShin ? 0.46 + ((224 - idx) / 120) * 0.42 : 0.44 * (1 - idx / 104);

    return {
      name: isTalonFoot ? `RexDigitigradeTalon_${i}` : `RexReverseJointLeg_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind: isTalonFoot
        ? 'clawToeSegment'
        : isJointBall
          ? 'planetaryGear'
          : isReverseHockShin
            ? 'armorPlateShin'
            : 'armorPlatePauldron',
      matKey:
        idx % 4 === 0
          ? 'crimsonClearcoat'
          : isJointBall || idx % 3 === 0
            ? 'hydraulicBrass'
            : idx % 2 === 0
              ? 'brushedTitanium'
              : 'darkGunmetal',
      baseScale: isTalonFoot ? [0.72, 0.52, 0.88] : isJointBall ? [0.52, 0.52, 0.52] : [0.64, 0.60, 0.64],
      truckPos: [tx, ty, tz],
      truckRot: [isTalonFoot ? Math.PI * 0.45 : isReverseHockShin ? 0.42 : -0.40, 0, 0],
      mechaPos: [mx, my, mz],
      mechaRot: [isTalonFoot ? Math.PI * 0.45 : isReverseHockShin ? -0.38 : 0.28, -0.18, 0],
      window: [0.16, 0.78],
      hingeArc: [side * 0.22, 0.16, -0.14],
      beastAnim: {
        gait: 'theropod_biped',
        role: 'leg',
        side,
        limbIndex: 0,
        segU,
        pivot: [side * 0.88, 2.08, -0.18],
      },
      limbBinding: bind,
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280 parts): `皇冠暴君盔·热息`
  // Golden-crowned Dinobot Tyrant Helmet (`headY = 5.14m`) + sealed neck gorget + braided plasma breath conduits feeding the Right-Arm Skull Cannon!
  const rexHeadY = 5.14;
  col.add({
    name: 'GrimlockTyrantHelmDome',
    group: 'commander_head_weapons',
    isExteriorArmor: true,
    geoKind: 'helmetDome',
    matKey: 'darkGunmetal',
    baseScale: [1.14, 1.14, 1.12],
    truckPos: [0, 1.95, 0.28],
    truckRot: [0, 0, 0],
    mechaPos: [0, rexHeadY, 0.14],
    mechaRot: [0.04, -0.18, 0],
    window: [0.82, 0.98],
    hingeArc: [0, 0.24, 0.10],
    limbBinding: 'head',
  });

  col.add({
    name: 'GrimlockCrimsonTyrantVisor',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'opticVisorStrip',
    matKey: 'crimsonOptic',
    baseScale: [1.24, 1.18, 1.16],
    truckPos: [0, 1.98, 0.36],
    truckRot: [0, 0, 0],
    mechaPos: [0.04, rexHeadY + 0.04, 0.38],
    mechaRot: [0, -0.18, 0],
    window: [0.86, 1.0],
    hingeArc: [0, 0.18, 0.12],
    limbBinding: 'head',
  });

  for (let c = 0; c < 45; c++) {
    const spire = c % 5;
    const k = spire - 2;
    const h = Math.floor(c / 5) / 8;
    col.add({
      name: `GrimlockGoldenKingCrown_${c}`,
      group: 'commander_head_weapons',
      isExteriorArmor: true,
      geoKind: h > 0.65 ? 'pointedKneeSpire' : 'helmetCrest',
      matKey: h > 0.80 ? 'energonOrange' : 'hydraulicBrass',
      baseScale: [0.46, 0.62, 0.46],
      truckPos: [k * 0.09, 2.04 + h * 0.16, 0.25],
      truckRot: [0, 0, 0],
      mechaPos: [k * 0.10, rexHeadY + 0.20 + h * (0.44 - Math.abs(k) * 0.06), 0.18],
      mechaRot: [-0.08, -0.18, k * -0.16],
      window: [0.84, 0.99],
      hingeArc: [k * 0.08, 0.22, 0.08],
      limbBinding: 'head',
    });
  }

  col.padGroupToQuota('commander_head_weapons', (i) => {
    const isHelmBattlemask = i < 76;
    const u = (i - 76) / 159;
    const rad = (i / 8) * Math.PI * 2;
    return {
      name: isHelmBattlemask ? `GrimlockBattlemaskCollar_${i}` : `GrimlockPlasmaBreathCable_${i}`,
      isExteriorArmor: i % 3 === 0,
      geoKind: isHelmBattlemask
        ? i % 3 === 0
          ? 'planetaryGear'
          : 'battlemaskPlate'
        : i % 4 === 0
          ? 'matrixCoreCrystal'
          : 'hydraulicOuterBarrel',
      matKey:
        !isHelmBattlemask && i % 3 === 0
          ? 'energonOrange'
          : i % 2 === 0
            ? 'hydraulicBrass'
            : 'darkGunmetal',
      baseScale: isHelmBattlemask ? [0.44,0.44,0.48] : [0.46,0.49,0.52],
      truckPos: [Math.cos(rad) * 0.26, 2.02 + (i % 4) * 0.06, 0.45 + (i % 8) * 0.16],
      truckRot: [0, 0, rad],
      mechaPos: isHelmBattlemask
        ? [((i % 2 === 0 ? -1 : 1) * (0.10 + (i % 3) * 0.055)), rexHeadY - 0.34 + (i % 6) * 0.08, 0.14 + Math.sin(rad) * 0.14]
        : [0.68 + u * 0.98, 4.52 - Math.sin(u * Math.PI) * 0.26 - u * 0.52, 0.08 + u * 1.44],
      mechaRot: [0.22, -0.18, rad],
      window: [0.76, 0.98],
      hingeArc: [0.18, 0.18, 0.12],
      limbBinding: isHelmBattlemask ? 'head' : 'forearm_r',
    };
  });

  return rebuildGrimlockRole(col.finalize());
}

// ============================================================================
// CHARACTER 5: SKY-DRAGON (`skydragon` — 100-Segment Eastern Golden Divine Dragon <-> Celestial Dragon God)
// ============================================================================
export function buildSkyDragon2480Blueprints(): FullForgePartBlueprint[] {
  const col = createCollector();
  // Airborne Celestial War-God: Feet strictly hover >= 1.28m off the asphalt!
  const godHeadY = 5.72;

  // GROUP 1 (`windshield_matrix`, 360 parts): `龙首盘肩·吐息炮`
  // Sculpted 3D Eastern Divine Dragon Head (upturned snout ridge, glowing cyan eyes, chrome fangs & lower jaw) perched atop Right Shoulder!
  col.add({
    name: 'DragonShoulderBreathMuzzleCore',
    group: 'windshield_matrix',
    isExteriorArmor: false,
    geoKind: 'ionCannonBarrel',
    matKey: 'opticCyan',
    baseScale: [0.96, 0.96, 1.08],
    truckPos: [0, 2.52, 2.86],
    truckRot: [0, 0, 0],
    mechaPos: [1.36, 5.02, 0.92],
    mechaRot: [0.16, 0.14, 0],
    window: [0.32, 0.90],
    hingeArc: [0.28, 0.22, 0.18],
    spinRole: 'cannon_barrel',
    beastAnim: { gait: 'serpentine_slither', role: 'head', side: 1, limbIndex: 0, segU: 0.02, pivot: [0, 2.52, 2.20] },
    limbBinding: 'arm_r',
  });

  col.padGroupToQuota('windshield_matrix', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const u = idx / 179;
    const isDragonFang = idx >= 6 && idx < 22;
    const isLowerJaw = idx >= 22 && idx < 68;
    const fJaw = isLowerJaw ? (idx - 22) / 45 : u;
    const snoutTaper = 1.0 - fJaw * 0.34;

    return {
      name: isLowerJaw || isDragonFang ? `DragonShoulderHeadJaw_${i}` : `DragonShoulderCranium_${i}`,
      isExteriorArmor: !isDragonFang && idx % 2 === 0,
      geoKind:
        idx < 4
          ? 'opticVisorStrip'
          : isDragonFang
            ? 'pointedKneeSpire'
            : idx % 3 === 0
              ? 'armorPlateTapered'
              : idx % 3 === 1
                ? 'eyebrowSpoiler'
                : 'armorPlatePauldron',
      matKey:
        idx < 6
          ? 'opticCyan'
          : isDragonFang
            ? 'mirrorChrome'
            : idx % 2 === 0
              ? 'hydraulicBrass'
              : 'dragonEmerald',
      baseScale: isDragonFang ? [0.32, 0.52, 0.32] : [0.50, 0.44, 0.56],
      truckPos: isDragonFang
        ? [side * 0.22, 2.44 + (idx % 2 === 0 ? 0.12 : -0.10), 2.38 + ((idx - 6) / 15) * 0.72]
        : isLowerJaw
          ? [side * (0.28 * snoutTaper), 2.32 - fJaw * 0.10, 2.00 + fJaw * 1.14]
          : [side * (0.34 * snoutTaper), 2.60 + (1 - u) * 0.34 + Math.sin(u * Math.PI) * 0.10, 1.86 + u * 1.32],
      truckRot: [isDragonFang ? (idx % 2 === 0 ? Math.PI - 0.14 : 0.14) : isLowerJaw ? 0.22 : -0.10, side * 0.12, 0],
      // Perched atop Right Shoulder (`x = +1.08..+1.64, y = 4.78..5.48, z = +0.12..+0.96`) with open roaring maw!
      mechaPos: isDragonFang
        ? [1.36 + side * 0.20, 4.98 + (idx % 2 === 0 ? 0.14 : -0.12), 0.46 + ((idx - 6) / 15) * 0.46]
        : isLowerJaw
          ? [1.36 + side * (0.24 * snoutTaper), 4.82 - fJaw * 0.08, 0.26 + fJaw * 0.68]
          : [1.36 + side * (0.26 * snoutTaper), 5.12 + (1 - u) * 0.34, 0.14 + u * 0.80],
      mechaRot: [isLowerJaw ? 0.24 : 0.08, 0.16, 0],
      window: [0.30, 0.90],
      hingeArc: [0.32, 0.24, 0.16],
      beastAnim: {
        gait: 'serpentine_slither',
        role: isLowerJaw ? 'jaw' : 'head',
        side,
        limbIndex: 0,
        segU: 0.02 + u * 0.06,
        pivot: [0, 2.52, 2.20],
      },
      limbBinding: 'arm_r',
    };
  });

  // GROUP 2 (`grille_abdomen`, 420 parts): `龙脊环身·护体龙`
  // 100-segment Wingless Eastern Golden-Scaled Cylindrical Serpentine Body & Dorsal Mane (`DragonLivingCoilSeg_*`)!
  col.padGroupToQuota('grille_abdomen', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const segIdx = Math.floor(i / 4.2); // 0..99 -> 100-segment divine dragon!
    const u = i / 419;
    const taper = 1.0 - u * 0.52;
    const ringAng = ((i % 4) / 4) * Math.PI;
    const isDorsalMane = i % 4 === 0;

    const zAlt = 1.86 - u * 5.48;
    const yAlt = 2.15 + Math.sin(u * Math.PI * 2.5) * 0.34 + (isDorsalMane ? 0.24 * taper : Math.cos(ringAng) * 0.20 * taper);
    const xAlt = Math.sin(u * Math.PI * 2.0) * 0.30 + (isDorsalMane ? 0 : side * Math.sin(ringAng + 0.4) * 0.24 * taper);

    const coilTheta = 0.35 + u * Math.PI * 3.35;
    const coilRadius = 1.52 + Math.sin(u * Math.PI * 2.0) * 0.26;
    const coilX = Math.cos(coilTheta) * coilRadius + side * 0.07;
    const coilY = 5.08 - u * 3.32 + Math.sin(u * Math.PI * 3.0) * 0.16;
    const coilZ = Math.sin(coilTheta) * coilRadius * 0.86 - 0.12;

    return {
      name: `DragonLivingCoilSeg_${segIdx}_${i}`,
      isExteriorArmor: i % 2 === 0,
      geoKind:
        u > 0.90
          ? 'armorWingFin'
          : isDorsalMane
            ? 'pointedKneeSpire'
            : i % 2 === 0
              ? 'armorPlatePauldron'
              : 'chromeLouverBar',
      matKey:
        u > 0.90 || i % 9 === 0
          ? 'opticCyan'
          : i % 3 === 0
            ? 'dragonEmerald'
            : 'hydraulicBrass',
      baseScale: [0.52 * taper + 0.22, 0.46 * taper + 0.22, 0.56],
      truckPos: [xAlt, yAlt, zAlt],
      truckRot: [Math.cos(u * Math.PI * 2.5) * 0.22, Math.cos(u * Math.PI * 2.0) * 0.24, 0],
      mechaPos: [coilX, coilY, coilZ],
      mechaRot: [0.22, -coilTheta + Math.PI * 0.5, 0.18],
      window: [0.18, 0.92],
      hingeArc: [coilX * 0.18, 0.24, coilZ * 0.18],
      beastAnim: {
        gait: 'serpentine_slither',
        role: 'spine_seg',
        side,
        limbIndex: segIdx,
        segU: 0.08 + u * 0.92,
        pivot: [0, 2.15 + Math.sin(u * Math.PI * 2.5) * 0.34, zAlt],
      },
      limbBinding: 'torso',
    };
  });

  // GROUP 3 (`smokestack_shoulders`, 480 parts): `龙角分刃·雷霆戟`
  // Branched golden dragon antlers -> Sealed cloud-scroll shoulder/elbow ball-servos + Twin Ornate Crescent-Bladed Fangtian Thunder Halberds (`方天画戟`)!
  col.add({
    name: 'DragonRightThunderHalberdCore',
    group: 'smokestack_shoulders',
    isExteriorArmor: false,
    geoKind: 'energonBlade',
    matKey: 'opticCyan',
    baseScale: [1.10, 1.34, 1.08],
    truckPos: [0.38, 3.24, 2.15],
    truckRot: [-0.58, 0.24, -0.22],
    mechaPos: [1.28, 5.26, 0.58],
    mechaRot: [0.12, 0, -0.08],
    window: [0.36, 0.92],
    hingeArc: [0.26, 0.22, 0.18],
    spinRole: 'sword_blade',
    limbBinding: 'forearm_r',
  });

  col.padGroupToQuota('smokestack_shoulders', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..239
    const isShoulderServo = idx < 20;
    const isCloudPauldron = idx >= 20 && idx < 56;
    const isCentralSpearTip = idx >= 210;
    const isCrescentBlade = idx >= 155 && idx < 210;

    // Alt-Mode: Multi-tine branched golden Eastern deer-antlers sweeping backward from dragon crown!
    const branch = idx % 3;
    const uAntler = (idx % 60) / 59;
    const tx = side * (0.22 + uAntler * 0.58 + (branch === 2 ? 0.14 : 0));
    const ty = 2.86 + uAntler * 0.76 + (branch === 1 ? 0.22 * Math.sin(uAntler * Math.PI) : 0);
    const tz = 2.34 - uAntler * 1.18;

    const gripX = side < 0 ? -1.26 : 1.28;
    const gripZ = side < 0 ? 0.48 : 0.58;
    const shaftU = Math.max(0, (idx - 56) / 98);
    const crescentU = (idx - 155) / 54; // Curved crescent moon blade (`月牙刃`)!
    const moonArcX = Math.sin(crescentU * Math.PI) * 0.34;
    const moonArcY = (crescentU - 0.5) * 0.92;

    return {
      name: isCloudPauldron || isShoulderServo
        ? `DragonGoldenCloudPauldron_${i}`
        : isCrescentBlade || isCentralSpearTip
          ? `DragonThunderHalberdCrescent_${i}`
          : `DragonThunderHalberdShaft_${i}`,
      isExteriorArmor: true,
      geoKind: isShoulderServo
        ? 'planetaryGear'
        : isCloudPauldron
          ? 'armorPlatePauldron'
          : isCentralSpearTip
            ? 'pointedKneeSpire'
            : isCrescentBlade
              ? 'cybertronianEarFin'
              : idx % 8 === 0
                ? 'ocularIrisRing'
                : 'hydraulicInnerRod',
      matKey:
        (isCrescentBlade || isCentralSpearTip) && idx % 2 === 0
          ? 'opticCyan'
          : idx % 3 === 0
            ? 'dragonEmerald'
            : 'hydraulicBrass',
      baseScale: isShoulderServo
        ? [0.44, 0.44, 0.44]
        : isCloudPauldron
          ? [0.58, 0.50, 0.56]
          : isCentralSpearTip
            ? [0.46, 0.94, 0.46]
            : isCrescentBlade
              ? [0.52, 0.68, 0.44]
              : [0.32, 0.62, 0.32],
      truckPos: [tx, ty, tz],
      truckRot: [-0.62, side * 0.28, side * -0.24],
      mechaPos: isShoulderServo
        ? [side * 0.78, 4.86 + ((idx % 3) - 1) * 0.06, 0.02]
        : isCloudPauldron
          ? [side * (0.90 + ((idx - 20) % 4) * 0.11), 4.86 + ((idx - 20) % 4) * 0.09, -0.02 + ((idx % 3) - 1) * 0.10]
          : isCentralSpearTip
            ? [gripX, 5.48 + ((idx - 210) / 29) * 0.72, gripZ]
            : isCrescentBlade
              ? [gripX + side * (0.14 + moonArcX), 5.24 + moonArcY, gripZ]
              : [gripX, 2.08 + shaftU * 3.38, gripZ],
      mechaRot: isCloudPauldron
        ? [-0.10, side * -0.20, side * 0.32]
        : [0.12, 0, isCrescentBlade ? side * (-0.52 + (crescentU - 0.5) * 0.85) : side * -0.06],
      window: [0.32, 0.92],
      hingeArc: [side * 0.26, 0.22, 0.16],
      beastAnim: {
        gait: 'serpentine_slither',
        role: 'head',
        side,
        limbIndex: 0,
        segU: 0.04,
        pivot: [0, 2.52, 2.20],
      },
      limbBinding: isCloudPauldron || isShoulderServo
        ? side < 0
          ? 'arm_l'
          : 'arm_r'
        : side < 0
          ? 'forearm_l'
          : 'forearm_r',
    };
  });

  // GROUP 4 (`six_wheels`, 360 parts): `龙须化冠·战神盔`
  // Flowing golden dragon whiskers (`DragonWhisker_*`) -> Celestial War-God Crown Helmet & Twin 1.25m Lu-Bu Pheasant Plumes (`headY = 5.72m`)!
  col.add({
    name: 'DragonWarGodHelmDome',
    group: 'six_wheels',
    isExteriorArmor: true,
    geoKind: 'helmetDome',
    matKey: 'dragonEmerald',
    baseScale: [1.04, 1.08, 1.04],
    truckPos: [0, 2.66, 2.18],
    truckRot: [0, 0, 0],
    mechaPos: [0, godHeadY, 0.12],
    mechaRot: [0.04, 0, 0],
    window: [0.78, 0.98],
    hingeArc: [0, 0.24, 0.10],
    limbBinding: 'head',
  });

  col.padGroupToQuota('six_wheels', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..179
    const isLongPlumeWhisker = idx < 88;
    const isNeckGorget = idx >= 88 && idx < 112;
    const u = (idx % 88) / 87;
    return {
      name: isLongPlumeWhisker ? `DragonWhisker_${i}` : `DragonWarGodCrownHelm_${i}`,
      isExteriorArmor: true,
      geoKind:
        i === 1
          ? 'opticVisorStrip'
          : isNeckGorget
            ? 'ocularIrisRing'
            : isLongPlumeWhisker
              ? 'cybertronianEarFin'
              : idx % 2 === 0
                ? 'helmetCrest'
                : 'battlemaskPlate',
      matKey:
        i === 1 || (isLongPlumeWhisker && u > 0.78)
          ? 'opticCyan'
          : idx % 2 === 0
            ? 'hydraulicBrass'
            : 'dragonEmerald',
      baseScale: i === 1 ? [1.16, 1.12, 1.12] : isLongPlumeWhisker ? [0.34, 0.72, 0.42] : [0.42, 0.44, 0.42],
      truckPos: isLongPlumeWhisker
        ? [
            side * (0.24 + u * 0.82),
            2.46 + Math.sin(u * Math.PI * 1.6) * 0.24,
            3.12 - u * 1.54,
          ]
        : [side * (0.18 + (idx % 3) * 0.08), 2.74 + (idx % 3) * 0.10, 1.55 + (idx % 6) * 0.14],
      truckRot: [0.18, side * 0.38, side * -0.22],
      mechaPos:
        i === 1
          ? [0, godHeadY + 0.04, 0.36]
          : isNeckGorget
            ? [side * 0.14, 5.22 + ((idx - 88) / 23) * 0.32, 0.10]
            : isLongPlumeWhisker
              ? [
                  side * (0.12 + u * 0.74),
                  godHeadY + 0.24 + Math.sin(u * Math.PI * 0.74) * 0.98,
                  0.10 - u * 0.92,
                ]
              : [side * (0.08 + (idx % 4) * 0.055), godHeadY - 0.14 + (idx % 5) * 0.08, 0.12 + ((idx % 3) - 1) * 0.10],
      mechaRot: isLongPlumeWhisker ? [-0.54, side * 0.26, side * -0.28] : [0.04, side * -0.14, 0],
      window: [0.76, 0.98],
      hingeArc: [side * 0.22, 0.24, -0.12],
      beastAnim: {
        gait: 'serpentine_slither',
        role: 'head',
        side,
        limbIndex: 0,
        segU: 0.03,
        pivot: [0, 2.52, 2.20],
      },
      limbBinding: 'head',
    };
  });

  // GROUP 5 (`chassis_legs_wings`, 580 parts): `龙爪化铠·四肢`
  // 4 distinct 5-toed lightning-treading dragon limbs -> Contoured Eastern Mountain-Scale Cuirass (`山文甲`), Sealed Joints & Airborne Levitating Greaves (`minMechaY >= 1.28m`)!
  col.padGroupToQuota('chassis_legs_wings', (i) => {
    const side = (i % 2 === 0 ? -1 : 1) as -1 | 1;
    const idx = Math.floor(i / 2); // 0..289
    const isForeClaw = idx < 145;
    const zClawBase = isForeClaw ? 0.96 : -1.52;
    const yClawBase = 2.15 + Math.sin((isForeClaw ? 0.22 : 0.72) * Math.PI * 2.5) * 0.34;
    const clawLocalIdx = idx % 145;
    const clawU = clawLocalIdx / 144;
    const toeIdx = (clawLocalIdx % 5) - 2; // 5 splayed imperial dragon talons!
    const isTalonTip = clawU > 0.68;
    const tx = side * (0.34 + Math.sin(clawU * Math.PI * 0.75) * 0.46) + (isTalonTip ? toeIdx * 0.055 : 0);
    const ty = yClawBase - 0.12 - clawU * 0.66;
    const tz = zClawBase + (isTalonTip ? 0.22 + Math.abs(toeIdx) * -0.04 : (clawU - 0.3) * 0.24);

    const isTorsoArmor = idx < 84;
    const isArmArmor = idx >= 84 && idx < 144;
    const legIdx = idx - 144; // 0..145
    const isShin = legIdx >= 68;
    const isJointBall =
      (idx >= 84 && idx < 94) ||
      (idx >= 112 && idx < 120) ||
      (legIdx >= 58 && legIdx < 76);

    let mx = 0;
    let my = 0;
    let mz = 0;
    let bind: PartKinematicsSpec['limbBinding'] = 'torso';

    if (isTorsoArmor) {
      // Contoured cylindrical Eastern Mountain-Scale Cuirass (`山文甲`) & Jade-Gold Belt (`y = 3.38..5.08m`)!
      const uT = idx / 83;
      const rTorso = 0.28 + (uT < 0.28 ? (0.28 - uT) * 0.42 : (uT - 0.28) * 0.36);
      const phi = ((idx % 7) / 6) * Math.PI;
      mx = side * Math.max(0.08, Math.sin(phi) * rTorso);
      my = 3.38 + uT * 1.70;
      mz = Math.cos(phi) * (rTorso * 0.68);
      bind = 'torso';
    } else if (isArmArmor) {
      const aU = (idx - 84) / 59; // Sealed shoulder [±0.76, 4.84, 0.02] -> elbow -> forearm halberd grip [±1.26, 3.62, 0.52]
      const rA = 0.10 * (1 - aU * 0.2);
      const a = (idx % 6) * ((Math.PI * 2) / 6);
      mx = side * (0.76 + aU * 0.50) + Math.cos(a) * rA;
      my = 4.84 - aU * 1.22;
      mz = 0.02 + aU * 0.50 + Math.sin(a) * rA;
      bind = aU < 0.48 ? (side < 0 ? 'arm_l' : 'arm_r') : side < 0 ? 'forearm_l' : 'forearm_r';
    } else if (side > 0) {
      // Right leg (+1): Gracefully raised flexed celestial knee (`y = 1.78..3.46m` — strictly airborne!)
      const rL = 0.11;
      const a = (legIdx % 6) * ((Math.PI * 2) / 6);
      if (isShin) {
        const sU = (legIdx - 68) / 77;
        mx = 0.48 + Math.cos(a) * rL;
        my = 1.78 + sU * 1.08;
        mz = 0.14 + sU * 0.30 + Math.sin(a) * rL;
        bind = 'shin_r';
      } else {
        const tU = legIdx / 67;
        mx = 0.48 - tU * 0.10 + Math.cos(a) * (rL + 0.02);
        my = 2.86 + tU * 0.60;
        mz = 0.44 * (1 - tU) + Math.sin(a) * rL;
        bind = 'leg_r';
      }
    } else {
      // Left leg (-1): Extended long floating leg (`y = 1.30..3.46m >= 1.28m` — never touches ground!)
      const rL = 0.11;
      const a = (legIdx % 6) * ((Math.PI * 2) / 6);
      if (isShin) {
        const sU = (legIdx - 68) / 77;
        mx = -0.46 + Math.cos(a) * rL;
        my = 1.30 + sU * 1.14;
        mz = -0.06 + sU * 0.14 + Math.sin(a) * rL;
        bind = 'shin_l';
      } else {
        const tU = legIdx / 67;
        mx = -0.46 + tU * 0.08 + Math.cos(a) * (rL + 0.02);
        my = 2.44 + tU * 1.02;
        mz = 0.08 * (1 - tU) + Math.sin(a) * rL;
        bind = 'leg_l';
      }
    }

    return {
      name: isTorsoArmor || isArmArmor ? `DragonClawGoldenArmor_${i}` : `DragonCelestialFloatGreave_${i}`,
      isExteriorArmor: idx % 2 === 0,
      geoKind:
        isJointBall
          ? 'planetaryGear'
          : isTalonTip && !isTorsoArmor
            ? 'clawToeSegment'
            : isShin
              ? 'armorPlateShin'
              : 'armorPlatePauldron',
      matKey:
        isTalonTip && !isTorsoArmor
          ? 'mirrorChrome'
          : idx % 3 === 0
            ? 'hydraulicBrass'
            : idx % 3 === 1
              ? 'dragonEmerald'
              : 'silverClearcoat',
      baseScale: isJointBall ? [0.42, 0.42, 0.42] : [0.46, 0.52, 0.46],
      truckPos: [tx, ty, tz],
      truckRot: [isTalonTip ? 0.72 : 0.36, 0, side * -0.18],
      mechaPos: [mx, my, mz],
      mechaRot: [side > 0 && !isTorsoArmor && !isArmArmor ? (isShin ? 0.26 : -0.48) : 0.12, 0, 0],
      window: [0.20, 0.84],
      hingeArc: [side * 0.22, 0.18, -0.14],
      beastAnim: {
        gait: 'serpentine_slither',
        role: 'spine_seg',
        side,
        limbIndex: isForeClaw ? 18 : 68,
        segU: isForeClaw ? 0.22 : 0.72,
        pivot: [0, yClawBase, zClawBase],
      },
      limbBinding: bind,
    };
  });

  // GROUP 6 (`commander_head_weapons`, 280 parts): `龙珠悬心·反应炉`
  // Rotating Thunder Dragon Pearl (`DragonThunderPearl_*`) held in dragon mouth (`[0, 2.52, +2.94]`) -> hovers in front of chest (`[0, 4.48, +0.48]`)!
  col.add({
    name: 'DragonThunderPearl_Core',
    group: 'commander_head_weapons',
    isExteriorArmor: false,
    geoKind: 'matrixCoreCrystal',
    matKey: 'matrixCoreCyan',
    baseScale: [1.38, 1.38, 1.38],
    truckPos: [0, 2.52, 2.94],
    truckRot: [0, 0, 0],
    mechaPos: [0, 4.48, 0.48],
    mechaRot: [0, 0, 0],
    window: [0.36, 0.94],
    hingeArc: [0, 0.26, 0.18],
    limbBinding: 'torso',
  });

  col.padGroupToQuota('commander_head_weapons', (i) => {
    const phi = (i / 279) * Math.PI * 12;
    const cosTheta = 1 - (2 * (i + 0.5)) / 279;
    const sinTheta = Math.sqrt(Math.max(0, 1 - cosTheta * cosTheta));
    const isOuterHalo = i >= 180;
    const rAlt = isOuterHalo ? 0.34 : 0.22;
    const rMecha = isOuterHalo ? 0.42 : 0.24;

    return {
      name: `DragonThunderPearl_${i}`,
      isExteriorArmor: isOuterHalo && i % 2 === 0,
      geoKind:
        i === 0 || i === 4
          ? 'matrixTurbineRing'
          : isOuterHalo
            ? 'ocularIrisRing'
            : 'matrixCoreCrystal',
      matKey:
        i % 3 === 0
          ? 'opticCyan'
          : i % 2 === 0
            ? 'hydraulicBrass'
            : 'matrixCoreCyan',
      baseScale: i === 0 || i === 4 ? [1.28, 1.28, 1.28] : [0.34, 0.34, 0.34],
      truckPos: [
        Math.cos(phi) * sinTheta * rAlt,
        2.52 + cosTheta * rAlt,
        2.94 + Math.sin(phi) * sinTheta * rAlt,
      ],
      truckRot: [cosTheta, phi, 0],
      mechaPos: [
        Math.cos(phi) * sinTheta * rMecha,
        4.48 + cosTheta * rMecha,
        0.48 + Math.sin(phi) * sinTheta * (isOuterHalo ? 0.16 : rMecha),
      ],
      mechaRot: [cosTheta, phi, 0],
      window: [0.38, 0.94],
      hingeArc: [0, 0.24, 0.18],
      spinRole: i === 0 ? 'matrix_ring_outer' : i === 4 ? 'matrix_ring_inner' : undefined,
      beastAnim: {
        gait: 'serpentine_slither',
        role: 'head',
        side: i % 2 === 0 ? -1 : 1,
        limbIndex: 0,
        segU: 0.01,
        pivot: [0, 2.52, 2.20],
      },
      limbBinding: 'torso',
    };
  });

  return rebuildSkyDragonBody(col.finalize());
}

/**
 * Builds a zero-404, merged-geometry `THREE.Group` scene (`{ scene, animations: [] }`)
 * from any procedural Cybertron character blueprint in either Alt (`slot === 'A'`) or
 * Mecha (`slot === 'B'`) pose so `glbBaker.ts` can calibrate and bake 48,000 Transformium
 * shards for Bumblebee, Spider, Grimlock T-Rex, and Sky-Dragon in Dual-GLB Cinema mode!
 */
export function buildProceduralCharacterSceneForGlb(
  blueprints: FullForgePartBlueprint[],
  poseMode: 'alt' | 'mecha',
  characterId?: CybertronCharacterId
): { scene: THREE.Group; animations: THREE.AnimationClip[] } {
  const geoKit: ForgeGeometryKit = createForgeGeometryKit();
  const matLib = createForgeMaterialLibrary(4);
  const scene = new THREE.Group();
  scene.name = `Procedural_${poseMode}_Root`;

  // Group parts by (geoKind, matKey) and bake compact merged meshes per material (~12 meshes total!)
  const byMat = new Map<ForgeMaterialKey, THREE.BufferGeometry[]>();
  const m4 = new THREE.Matrix4();
  const pos = new THREE.Vector3();
  const eul = new THREE.Euler();
  const quat = new THREE.Quaternion();
  const scl = new THREE.Vector3();

  // Sample every 2nd rivet/micro-bolt if needed, or bake all exterior + structural parts cleanly
  for (let i = 0; i < blueprints.length; i++) {
    const bp = blueprints[i];
    if (bp.geoKind === 'armorRivetBolt' && i % 3 !== 0) continue;
    const srcGeo = geoKit[bp.geoKind as ForgeGeoKind];
    const cloned = srcGeo.clone();
    const p = poseMode === 'alt' ? bp.truckPos : bp.mechaPos;
    const r = poseMode === 'alt' ? bp.truckRot : bp.mechaRot;
    pos.set(p[0], p[1], p[2]);
    eul.set(r[0], r[1], r[2]);
    quat.setFromEuler(eul);
    scl.set(bp.baseScale[0], bp.baseScale[1], bp.baseScale[2]);
    m4.compose(pos, quat, scl);
    cloned.applyMatrix4(m4);

    let arr = byMat.get(bp.matKey);
    if (!arr) {
      arr = [];
      byMat.set(bp.matKey, arr);
    }
    arr.push(cloned);
  }

  if (characterId) {
    const plan = buildForgeFaceDetailPlan(characterId, blueprints);
    const trim = poseMode === 'alt' ? plan.alt : plan.robot;
    for (const part of trim?.pieces ?? []) {
      const geometry = geoKit[part.geoKind].clone();
      pos.set(...part.position);
      eul.set(...part.rotation);
      quat.setFromEuler(eul);
      scl.set(...part.scale);
      geometry.applyMatrix4(m4.compose(pos, quat, scl));
      let bucket = byMat.get(part.matKey);
      if (!bucket) {
        bucket = [];
        byMat.set(part.matKey, bucket);
      }
      bucket.push(geometry);
    }
  }

  for (const [matKey, geoList] of byMat.entries()) {
    // Merge manually into single non-indexed/indexed BufferGeometry per material
    let totalVerts = 0;
    for (const g of geoList) {
      const nonIdx = g.index ? g.toNonIndexed() : g;
      totalVerts += nonIdx.attributes.position.count;
    }
    const positions = new Float32Array(totalVerts * 3);
    const normals = new Float32Array(totalVerts * 3);
    let cursor = 0;
    for (const g of geoList) {
      const nonIdx = g.index ? g.toNonIndexed() : g;
      const pAttr = nonIdx.attributes.position;
      const nAttr = nonIdx.attributes.normal;
      positions.set(pAttr.array as Float32Array, cursor * 3);
      if (nAttr) {
        normals.set(nAttr.array as Float32Array, cursor * 3);
      }
      cursor += pAttr.count;
      if (nonIdx !== g) nonIdx.dispose();
      g.dispose();
    }

    const merged = new THREE.BufferGeometry();
    merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
    const mat = matLib.base[matKey].clone();
    const mesh = new THREE.Mesh(merged, mat);
    mesh.name = `CharMatMesh_${matKey}`;
    scene.add(mesh);
  }

  geoKit.dispose();
  matLib.dispose();
  return { scene, animations: [] };
}
