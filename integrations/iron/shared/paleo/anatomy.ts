import type { PaleoEvidenceConfidence, PaleoSpeciesId } from './species';
import { isNativePaleoSpeciesId, type NativePaleoSpeciesId } from './fieldRecords';

export type PaleoCameraFocus = 'whole' | 'head' | 'body' | 'feet' | 'tail';
export interface NativeAnatomyFeature {
  id: string;
  label: string;
  anatomy: string;
  confidence: PaleoEvidenceConfidence;
  sourceIds: readonly string[];
  appearance: string;
  mechanicalConcept: string;
  cameraFocus: Exclude<PaleoCameraFocus, 'whole'>;
}
export interface NativeAnatomyProfile {
  speciesId: NativePaleoSpeciesId;
  summary: string;
  mechanicalAnalogy: { speciesId: PaleoSpeciesId; characterId: string; label: string; note: string };
  features: readonly NativeAnatomyFeature[];
}

/** Fossil claims and authored mechanical analogies stay in separate fields. No new species mapping. */
export const NATIVE_ANATOMY: Record<NativePaleoSpeciesId, NativeAnatomyProfile> = {
  edmontosaurus: {
    speciesId: 'edmontosaurus',
    summary: '先看宽喙与承重足，再看连续颈背嵴和尾部尖饰；细鳞服务近景，轮廓解释身份。',
    mechanicalAnalogy: {
      speciesId: 'parasaurolophus', characterId: 'j_parasaurolophus', label: '副栉龙机械角色',
      note: '以另一种鸭嘴龙角色对照支撑与分段结构。副栉龙的管状头冠不属于埃德蒙顿龙，机械音波功能是游戏设计。',
    },
    features: [
      { id: 'edmont-bill', label: '宽喙与颌部', cameraFocus: 'head', confidence: 'fossil',
        anatomy: '本种头骨比较支持长吻与宽阔吻端；完整喙鞘厚度和颊部软组织仍需复原。',
        sourceIds: ['campione-2011-edmontosaurs', 'sharpe-2026-edmontosaurin'],
        appearance: '宽喙与后方颌部保持厚度。软冠标本 UALVP 53722 已排除出本种，不默认添加鸡冠；这不等于证明所有个体无冠。',
        mechanicalConcept: '在副栉龙机械角色中查看喙颌组件怎样收拢；部件折叠展示的是机械设计。' },
      { id: 'edmont-feet', label: '三趾蹄与足垫', cameraFocus: 'feet', confidence: 'fossil',
        anatomy: '本种后足 II–IV 各有楔形平底蹄和足垫；NDGS 2000 右前掌皮肤与 CT 支持紧凑的包覆承重端。',
        sourceIds: ['sereno-2026-mummies', 'drumheller-2022-mummy'],
        appearance: '后三蹄与足垫分开，前掌紧凑并保留小第五指。活体肉厚需推断，前掌甲鞘精确跨指范围仍有解释分歧。',
        mechanicalConcept: '对照副栉龙角色的承重足底和支撑关节，观察兽形与机甲形态的支撑位置。' },
      { id: 'edmont-midline', label: '颈背软嵴与尾饰', cameraFocus: 'tail', confidence: 'fossil',
        anatomy: 'Sereno 2026（2025 在线）记载本种颈躯肉质嵴及髋尾单中线薄饰，前后互嵌；外形由黏土模板保存。',
        sourceIds: ['sereno-2026-mummies'],
        appearance: '连续中线贴合颈背，尾饰保持薄、低并向末端递减；不做左右双排骨板。完整肉厚、运动和配色仍需复原。',
        mechanicalConcept: '对照机械尾段的收束与分节。生物软嵴不等于金属护甲，也不直接证明散热功能。' },
    ],
  },
  struthiomimus: {
    speciesId: 'struthiomimus',
    summary: '小头长颈、长前臂和修长下腿建立轮廓；羽被采用近亲证据支持的复原方案。',
    mechanicalAnalogy: {
      speciesId: 'velociraptor', characterId: 'j_velociraptor', label: '迅猛龙机械角色',
      note: '仅类比轻型双足结构与长尾分段。似鸵龙没有迅猛龙的抬起镰爪，食性、足部与头形也不能互相套用。',
    },
    features: [
      { id: 'struth-head', label: '小头、无齿喙与长颈', cameraFocus: 'head', confidence: 'fossil',
        anatomy: '骨骼支持小型无齿头骨；CT 去变形研究提出更高的眼眶区，但恢复形状仍是研究推断。',
        sourceIds: ['nhm-struthiomimus', 'cuff-2015-ornithomimosaur-skulls'],
        appearance: '眼周保持体积，小喙与柔和颈曲线相接；喙鞘范围、眼球与眼睑厚度属于复原。',
        mechanicalConcept: '查看迅猛龙机械头颈的独立分段；只比较结构组织，不把两种动物的头形视为相同。' },
      { id: 'struth-hands', label: '长前臂与三指', cameraFocus: 'body', confidence: 'fossil',
        anatomy: '本种前肢骨骼支持长手臂与三指，第一指偏开而第二、三指相邻；关节活动范围和用途属于功能解释。',
        sourceIds: ['nicholls-1985-struthiomimus-arms'],
        appearance: '三指保持可辨轮廓；尺桡骨与腕部约束支持屈肘、掌心相对的复原，避免人手式自由翻掌。',
        mechanicalConcept: '对照迅猛龙机械前臂和指端如何折叠；机械手的活动范围不是古生物关节测量。' },
      { id: 'struth-feathers', label: '体羽与前臂羽缘', cameraFocus: 'body', confidence: 'inferred',
        anatomy: '直接羽毛材料来自近亲 Ornithomimus。将体羽和适度前臂羽缘用于 S. altus 是亲缘推断。',
        sourceIds: ['zelenitsky-2012-ornithomimus-feathers', 'van-der-reest-2016-ornithomimus'],
        appearance: '细体羽和局部羽缘建立柔软表面，下腿保持细瘦；不默认尾扇，配色、密度和具体长度为美术选择。',
        mechanicalConcept: '比较柔软羽缘与机械外壳边缘怎样影响轮廓；不把羽毛解释成装甲或飞行机构。' },
    ],
  },
  albertosaurus: {
    speciesId: 'albertosaurus',
    summary: '较低的头、短双指前肢和修长后肢区别于霸王龙；腹部细鳞只代表已保存的局部皮肤。',
    mechanicalAnalogy: {
      speciesId: 'tyrannosaurus', characterId: 'grimlock', label: '钢锁 · 霸王龙机械角色',
      note: '以另一种暴龙科角色对照头颌、前肢与承重结构。阿尔伯塔龙的头身比例更轻，不能用钢锁外形代替本种复原。',
    },
    features: [
      { id: 'albert-head', label: '低颅与眼前骨饰', cameraFocus: 'head', confidence: 'fossil',
        anatomy: '本种颅骨相对霸王龙更低，眼眶前上方的泪骨存在短的骨性隆脊；形态也受个体发育影响。',
        sourceIds: ['australian-albertosaurus', 'currie-2003-tyrannosaur-skulls', 'cullen-2023-lips'],
        appearance: '保留短的眼前骨饰；闭口唇鳞覆盖齿列采用比较与组织学推断，不是本种唇部直证，具体肉厚未知。',
        mechanicalConcept: '查看钢锁的头颌总成与右臂龙首炮之间的部件转换；炮架和武器属于 Iron 设计。' },
      { id: 'albert-hands', label: '短前肢与双指', cameraFocus: 'body', confidence: 'fossil',
        anatomy: '短前臂末端为两指手，和似鸵龙的长前肢三指轮廓不同。',
        sourceIds: ['australian-albertosaurus'],
        appearance: '保留小型自然屈曲前肢与两枚指端，不添加第三枚功能指。',
        mechanicalConcept: '追踪钢锁的短前爪组件；生物前肢与机甲手臂的功能不同，不能按外形等同。' },
      { id: 'albert-feet', label: '修长下腿与三趾支撑', cameraFocus: 'feet', confidence: 'fossil',
        anatomy: '骨骼比较显示相对修长的胫骨、跖骨与趾骨；三枚主要前趾参与接地。',
        sourceIds: ['australian-albertosaurus', 'tyrrell-2019-albertosaurus'],
        appearance: '踝部离地、趾垫分节，保持兽脚类足部轮廓。步态和趾张角是动画复原。',
        mechanicalConcept: '对照钢锁后腿与机械足爪的承重位置，拖动变形进度观察同一部件的移动。' },
      { id: 'albert-skin', label: '腹侧细鳞', cameraFocus: 'body', confidence: 'fossil',
        anatomy: 'TMP 1994.186.0001 腹部有 1.4–2.5 mm 底鳞及约 7 mm 宽、2.5 mm 高的特征鳞；直接证据仅限局部。',
        sourceIds: ['bell-2017-skin'],
        appearance: '将浅细纹理延伸至未保存体区属于推断；避免整身粗大鳄鱼甲片，不能把全身鳞片布局称为已知。',
        mechanicalConcept: '生物体表与机械分件外壳分别承担不同功能；这里用于观察表面与结构层级。' },
    ],
  },
};

export function getNativeAnatomy(speciesId: string): NativeAnatomyProfile | undefined {
  return isNativePaleoSpeciesId(speciesId) ? NATIVE_ANATOMY[speciesId] : undefined;
}
