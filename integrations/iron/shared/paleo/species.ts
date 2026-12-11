/**
 * Biological references shared by Iron and Earth.
 * `family` is a rendering/body-plan group, not the taxonomic rank "family".
 * Ages and sizes are approximate reference values, not per-animal measurements.
 * Never use age-range overlap alone as proof that two taxa shared an ecosystem.
 */
export const PALEO_SPECIES_IDS = [
  'tyrannosaurus', 'allosaurus', 'ankylosaurus', 'brachiosaurus',
  'dilophosaurus', 'parasaurolophus', 'pteranodon', 'spinosaurus',
  'stegosaurus', 'triceratops', 'velociraptor',
  'edmontosaurus', 'struthiomimus', 'albertosaurus',
] as const;

export type PaleoSpeciesId = typeof PALEO_SPECIES_IDS[number];
export type PaleoBodyFamily =
  | 'theropod' | 'hadrosaur' | 'ornithomimid' | 'dromaeosaur'
  | 'sauropod' | 'ceratopsian' | 'stegosaur' | 'ankylosaur' | 'pterosaur';
export type PaleoEvidenceConfidence = 'fossil' | 'inferred' | 'artistic' | 'debated';

export interface PaleoSource {
  id: string;
  title: string;
  url: string;
}

export interface PaleoEvidenceNote {
  claim: string;
  confidence: PaleoEvidenceConfidence;
  sourceIds: readonly string[];
}

export interface PaleoSpeciesProfile {
  id: PaleoSpeciesId;
  nameCn: string;
  scientificName: string;
  period: string;
  /** Millions of years ago: [older, younger]. Equal endpoints mean an approximate date. */
  ageMa: readonly [number, number];
  ageNote: string;
  /** Representative total body length; null when only a reliable wingspan is supplied. */
  lengthMeters: number | null;
  wingspanMeters?: number;
  sizeNote: string;
  region: string;
  family: PaleoBodyFamily;
  ironCharacterId?: string;
  reconstructionNote: string;
  evidenceNotes: readonly PaleoEvidenceNote[];
  sourceLinks: readonly PaleoSource[];
}

export const PALEO_SOURCES: Record<string, PaleoSource> = {
  'nhm-tyrannosaurus': {
    id: 'nhm-tyrannosaurus', title: 'Natural History Museum · Tyrannosaurus',
    url: 'https://www.nhm.ac.uk/discover/dino-directory/tyrannosaurus.html',
  },
  'nhm-allosaurus': {
    id: 'nhm-allosaurus', title: 'Natural History Museum · Allosaurus',
    url: 'https://www.nhm.ac.uk/discover/dino-directory/Allosaurus.html',
  },
  'nhm-ankylosaurus': {
    id: 'nhm-ankylosaurus', title: 'Natural History Museum · Ankylosaurus',
    url: 'https://www.nhm.ac.uk/discover/dino-directory/ankylosaurus.html',
  },
  'nhm-brachiosaurus': {
    id: 'nhm-brachiosaurus', title: 'Natural History Museum · Brachiosaurus',
    url: 'https://www.nhm.ac.uk/discover/dino-directory/Brachiosaurus.html',
  },
  'nhm-dilophosaurus': {
    id: 'nhm-dilophosaurus', title: 'Natural History Museum · Dilophosaurus',
    url: 'https://www.nhm.ac.uk/discover/dino-directory/dilophosaurus.html',
  },
  'nhm-parasaurolophus': {
    id: 'nhm-parasaurolophus', title: 'Natural History Museum · Parasaurolophus',
    url: 'https://www.nhm.ac.uk/discover/dino-directory/parasaurolophus.html',
  },
  'amnh-pteranodon': {
    id: 'amnh-pteranodon', title: 'American Museum of Natural History · Pteranodon longiceps',
    url: 'https://www.amnh.org/explore/news-blogs/pteranodon-longiceps',
  },
  'nhm-pterosaurs': {
    id: 'nhm-pterosaurs', title: 'Natural History Museum · The truth about pterosaurs',
    url: 'https://www.nhm.ac.uk/discover/the-truth-about-pterosaurs.html',
  },
  'nhm-spinosaurus': {
    id: 'nhm-spinosaurus', title: 'Natural History Museum · Spinosaurus',
    url: 'https://www.nhm.ac.uk/discover/dino-directory/spinosaurus.html',
  },
  'nhm-stegosaurus': {
    id: 'nhm-stegosaurus', title: 'Natural History Museum · Stegosaurus',
    url: 'https://www.nhm.ac.uk/discover/dino-directory/stegosaurus.html',
  },
  'nhm-triceratops': {
    id: 'nhm-triceratops', title: 'Natural History Museum · Triceratops',
    url: 'https://www.nhm.ac.uk/discover/dino-directory/triceratops.html',
  },
  'nhm-velociraptor': {
    id: 'nhm-velociraptor', title: 'Natural History Museum · Velociraptor',
    url: 'https://www.nhm.ac.uk/discover/dino-directory/velociraptor.html',
  },
  'nhm-struthiomimus': {
    id: 'nhm-struthiomimus', title: 'Natural History Museum · Struthiomimus',
    url: 'https://www.nhm.ac.uk/discover/dino-directory/struthiomimus.html',
  },
  'bell-2017-skin': {
    id: 'bell-2017-skin', title: 'Bell et al. (2017) · Tyrannosauroid integument',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5493735/',
  },
  'cullen-2023-lips': {
    id: 'cullen-2023-lips', title: 'Cullen et al. (2023) · Theropod facial soft tissues',
    url: 'https://doi.org/10.1126/science.abo7877',
  },
  'senter-2019-forelimbs': {
    id: 'senter-2019-forelimbs', title: 'Senter & Sullivan (2019) · Dilophosaurus forelimbs',
    url: 'https://palaeo-electronica.org/content/2019/2559-dilophosaurus-forelimbs',
  },
  'turner-2007-feathers': {
    id: 'turner-2007-feathers', title: 'Turner et al. (2007) · Velociraptor feather quill knobs',
    url: 'https://pubmed.ncbi.nlm.nih.gov/17885130/',
  },
  'fabbri-2022-diving': {
    id: 'fabbri-2022-diving', title: 'Fabbri et al. (2022) · Subaqueous foraging',
    url: 'https://www.nature.com/articles/s41586-022-04528-0',
  },
  'myhrvold-2024-diving': {
    id: 'myhrvold-2024-diving', title: 'Myhrvold et al. (2024) · Caveats on bone compactness',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10917332/',
  },
  'campione-2011-edmontosaurs': {
    id: 'campione-2011-edmontosaurs', title: 'Campione & Evans (2011) · Edmontosaurus species and ages',
    url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0025186',
  },
  'uchicago-2025-mummies': {
    id: 'uchicago-2025-mummies', title: 'University of Chicago (2025) · Edmontosaurus skin, crests and hooves',
    url: 'https://biologicalsciences.uchicago.edu/news/dinosaur-mummies',
  },
  'sereno-2026-mummies': {
    id: 'sereno-2026-mummies', title: 'Sereno et al. (2026; online 2025) · Edmontosaurus fleshy midline and hooves',
    url: 'https://doi.org/10.1126/science.adw3536',
  },
  'sharpe-2026-edmontosaurin': {
    id: 'sharpe-2026-edmontosaurin', title: 'Sharpe et al. (2026; online 2025) · Re-evaluation of a soft crested edmontosaurin',
    url: 'https://doi.org/10.1002/ar.70098',
  },
  'drumheller-2022-mummy': {
    id: 'drumheller-2022-mummy', title: 'Drumheller et al. (2022) · Edmontosaurus mummy skin and manus CT',
    url: 'https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0275240',
  },
  'smithsonian-struthiomimus': {
    id: 'smithsonian-struthiomimus', title: 'Smithsonian · Horseshoe Canyon Struthiomimus sp. specimen',
    url: 'https://www.si.edu/es/object/struthiomimus-sp%3Anmnhpaleobiology_3451241',
  },
  'nicholls-1985-struthiomimus-arms': {
    id: 'nicholls-1985-struthiomimus-arms', title: 'Nicholls & Russell (1985) · Struthiomimus forelimbs',
    url: 'https://palass.org/publications/palaeontology-journal/archive/28/4/article_pp643-677',
  },
  'cuff-2015-ornithomimosaur-skulls': {
    id: 'cuff-2015-ornithomimosaur-skulls', title: 'Cuff & Rayfield (2015) · Ornithomimosaur skull reconstruction',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4512775/',
  },
  'zelenitsky-2012-ornithomimus-feathers': {
    id: 'zelenitsky-2012-ornithomimus-feathers', title: 'Zelenitsky et al. (2012) · Ornithomimus feather evidence',
    url: 'https://pubmed.ncbi.nlm.nih.gov/23112330/',
  },
  'van-der-reest-2016-ornithomimus': {
    id: 'van-der-reest-2016-ornithomimus', title: 'van der Reest et al. (2016; online 2015) · Ornithomimus plumage',
    url: 'https://doi.org/10.1016/j.cretres.2015.10.004',
  },
  'tyrrell-2019-albertosaurus': {
    id: 'tyrrell-2019-albertosaurus', title: 'Royal Tyrrell Museum (2019) · Albertosaurus fact sheet',
    url: 'https://www.tyrrellmuseum.com/sites/default/files/media/RTMP_LearningLounge_FactSheet2019.pdf',
  },
  'australian-albertosaurus': {
    id: 'australian-albertosaurus', title: 'Australian Museum · Albertosaurus sarcophagus',
    url: 'https://australian.museum/learn/dinosaurs/fact-sheets/albertosaurus-sarcophagus/',
  },
  'currie-2003-tyrannosaur-skulls': {
    id: 'currie-2003-tyrannosaur-skulls', title: 'Currie (2003) · Albertosaurus and other tyrannosaurid skulls',
    url: 'https://www.app.pan.pl/article/item/app48-191.html',
  },
  'eberth-2020-horseshoe': {
    id: 'eberth-2020-horseshoe', title: 'Eberth & Kamo (2020) · Horseshoe Canyon chronostratigraphy',
    url: 'https://doi.org/10.1139/cjes-2019-0019',
  },
};

const RECONSTRUCTION_NOTE = '未直接保存的软组织、完整配色、声音和日常行为属于推断或本项目演绎；机械技能与游戏数值不代表古生物事实。';
const ART_DIRECTION: PaleoEvidenceNote = {
  claim: '本项目的颜色、花纹、完整肌肉轮廓、声音与行为动画为美术或交互演绎。',
  confidence: 'artistic', sourceIds: [],
};
const sources = (...ids: string[]): PaleoSource[] => ids.map(id => PALEO_SOURCES[id]);

export const PALEO_SPECIES: Record<PaleoSpeciesId, PaleoSpeciesProfile> = {
  tyrannosaurus: {
    id: 'tyrannosaurus', nameCn: '霸王龙', scientificName: 'Tyrannosaurus rex',
    period: '晚白垩世', ageMa: [68, 66], ageNote: '博物馆采用的约略年代范围。',
    lengthMeters: 12, sizeNote: '参考全长约 12 米，个体和生长阶段有差异。',
    region: '北美', family: 'theropod', ironCharacterId: 'grimlock',
    reconstructionNote: 'Iron 的钢锁是以霸王龙为生物参考的虚构机械角色。' + RECONSTRUCTION_NOTE,
    evidenceNotes: [
      { claim: '大型双足兽脚类，具有粗壮头骨与短前肢。', confidence: 'fossil', sourceIds: ['nhm-tyrannosaurus'] },
      { claim: '已发现颈、髋、尾部微小鳞片印痕；局部证据不等于全身每一部位均已保存。', confidence: 'fossil', sourceIds: ['bell-2017-skin'] },
      { claim: '闭口牙列由唇状鳞片覆盖的复原得到研究支持，仍是比较与组织学推断。', confidence: 'inferred', sourceIds: ['cullen-2023-lips'] },
      ART_DIRECTION,
    ],
    sourceLinks: sources('nhm-tyrannosaurus', 'bell-2017-skin', 'cullen-2023-lips'),
  },
  allosaurus: {
    id: 'allosaurus', nameCn: '异特龙', scientificName: 'Allosaurus fragilis',
    period: '晚侏罗世', ageMa: [152, 145], ageNote: '博物馆目录的约略范围；不与霸王龙混称同代群落。',
    lengthMeters: 9.7, sizeNote: '参考全长约 9.7 米，不是所有个体的固定尺寸。',
    region: '北美', family: 'theropod', ironCharacterId: 'j_allosaurus',
    reconstructionNote: RECONSTRUCTION_NOTE,
    evidenceNotes: [
      { claim: '三指前肢和眼上角状轮廓是可辨识结构，不能套用霸王龙的小双指前肢。', confidence: 'fossil', sourceIds: ['nhm-allosaurus'] },
      { claim: '同地点发现多个个体不直接证明合作群猎；群体追击是本项目行为演绎。', confidence: 'debated', sourceIds: ['nhm-allosaurus'] },
      ART_DIRECTION,
    ],
    sourceLinks: sources('nhm-allosaurus'),
  },
  ankylosaurus: {
    id: 'ankylosaurus', nameCn: '甲龙', scientificName: 'Ankylosaurus magniventris',
    period: '晚白垩世', ageMa: [68, 66], ageNote: '博物馆采用的约略年代范围。',
    lengthMeters: 8, sizeNote: '参考全长约 8 米；没有完整骨架把所有比例锁定。',
    region: '北美', family: 'ankylosaur', ironCharacterId: 'j_ankylosaurus',
    reconstructionNote: RECONSTRUCTION_NOTE,
    evidenceNotes: [
      { claim: '身体骨甲和尾端骨槌有化石依据，应与剑龙背板、尾刺明显区分。', confidence: 'fossil', sourceIds: ['nhm-ankylosaurus'] },
      { claim: '背部骨甲的精确全身排布仍不完整，当前排列属于参考复原。', confidence: 'inferred', sourceIds: ['nhm-ankylosaurus'] },
      ART_DIRECTION,
    ],
    sourceLinks: sources('nhm-ankylosaurus'),
  },
  brachiosaurus: {
    id: 'brachiosaurus', nameCn: '腕龙', scientificName: 'Brachiosaurus altithorax',
    period: '晚侏罗世', ageMa: [152, 145], ageNote: '博物馆采用的约略年代范围。',
    lengthMeters: 22, sizeNote: '参考全长约 22 米；完整轮廓包含近亲类比。',
    region: '北美', family: 'sauropod', ironCharacterId: 'j_brachiosaurus',
    reconstructionNote: RECONSTRUCTION_NOTE,
    evidenceNotes: [
      { claim: '前肢较后肢长，躯干前部较高；不能仅把通用四足模型拉长脖子。', confidence: 'fossil', sourceIds: ['nhm-brachiosaurus'] },
      { claim: '完整复原常参考非洲近亲长颈巨龙，但两者属于不同分类单元。', confidence: 'inferred', sourceIds: ['nhm-brachiosaurus'] },
      ART_DIRECTION,
    ],
    sourceLinks: sources('nhm-brachiosaurus'),
  },
  dilophosaurus: {
    id: 'dilophosaurus', nameCn: '双脊龙', scientificName: 'Dilophosaurus wetherilli',
    period: '早侏罗世', ageMa: [184, 184], ageNote: '约 1.84 亿年前；相同端点表示参考时间点，不是零长度存续期。',
    lengthMeters: 7, sizeNote: '参考全长约 7 米。',
    region: '北美', family: 'theropod', ironCharacterId: 'j_dilophosaurus',
    reconstructionNote: RECONSTRUCTION_NOTE,
    evidenceNotes: [
      { claim: '头顶具有成对头冠，生前角质覆盖与最终轮廓仍需推断。', confidence: 'fossil', sourceIds: ['nhm-dilophosaurus'] },
      { claim: '前肢关节研究支持掌心朝内，不能像人手一样自由旋前朝下。', confidence: 'inferred', sourceIds: ['senter-2019-forelimbs'] },
      { claim: '喷毒与可展开颈褶缺乏化石证据；如出现在机械玩法中，应视为虚构能力。', confidence: 'artistic', sourceIds: ['nhm-dilophosaurus'] },
      ART_DIRECTION,
    ],
    sourceLinks: sources('nhm-dilophosaurus', 'senter-2019-forelimbs'),
  },
  parasaurolophus: {
    id: 'parasaurolophus', nameCn: '副栉龙', scientificName: 'Parasaurolophus walkeri',
    period: '晚白垩世', ageMa: [77, 73], ageNote: '属级博物馆参考范围，不表示每个种在全区间均有记录。',
    lengthMeters: 9, sizeNote: '参考全长约 9 米。',
    region: '北美', family: 'hadrosaur', ironCharacterId: 'j_parasaurolophus',
    reconstructionNote: RECONSTRUCTION_NOTE,
    evidenceNotes: [
      { claim: '鸭嘴、向后的长头冠和鳞片皮肤有化石依据。', confidence: 'fossil', sourceIds: ['nhm-parasaurolophus'] },
      { claim: '可采用四足和双足姿态；具体步态节奏与头冠发声仍属于复原。', confidence: 'inferred', sourceIds: ['nhm-parasaurolophus'] },
      ART_DIRECTION,
    ],
    sourceLinks: sources('nhm-parasaurolophus'),
  },
  pteranodon: {
    id: 'pteranodon', nameCn: '无齿翼龙', scientificName: 'Pteranodon longiceps',
    period: '晚白垩世', ageMa: [85, 85], ageNote: 'AMNH 参考年代约 8500 万年前，不代表完整存续范围。',
    lengthMeters: null, wingspanMeters: 6, sizeNote: '参考翼展可达约 6 米；这是翼展，不能标成体长。',
    region: '北美内陆海', family: 'pterosaur', ironCharacterId: 'j_pteranodon',
    reconstructionNote: RECONSTRUCTION_NOTE,
    evidenceNotes: [
      { claim: '翼龙是恐龙的亲缘类群，并非恐龙，也不是鸟类。', confidence: 'fossil', sourceIds: ['nhm-pterosaurs'] },
      { claim: '无齿长喙、向后头冠与膜翼应形成独立轮廓；不能套成羽毛鸟翼。', confidence: 'fossil', sourceIds: ['amnh-pteranodon', 'nhm-pterosaurs'] },
      ART_DIRECTION,
    ],
    sourceLinks: sources('amnh-pteranodon', 'nhm-pterosaurs'),
  },
  spinosaurus: {
    id: 'spinosaurus', nameCn: '棘龙', scientificName: 'Spinosaurus aegyptiacus',
    period: '晚白垩世', ageMa: [99, 94], ageNote: '采用博物馆目录中埃及棘龙参考年代，不混入其他种。',
    lengthMeters: 14, sizeNote: '参考全长约 14 米，体型比例和完整重建存在不确定性。',
    region: '北非', family: 'theropod', ironCharacterId: 'j_spinosaurus',
    reconstructionNote: RECONSTRUCTION_NOTE,
    evidenceNotes: [
      { claim: '细长吻、背部高棘、较短后肢和较深尾部轮廓有骨骼依据。', confidence: 'fossil', sourceIds: ['nhm-spinosaurus'] },
      { claim: '水下追猎与潜水能力仍有研究分歧；涉水、游泳动画均不能当作已证实行为。', confidence: 'debated', sourceIds: ['fabbri-2022-diving', 'myhrvold-2024-diving'] },
      ART_DIRECTION,
    ],
    sourceLinks: sources('nhm-spinosaurus', 'fabbri-2022-diving', 'myhrvold-2024-diving'),
  },
  stegosaurus: {
    id: 'stegosaurus', nameCn: '剑龙', scientificName: 'Stegosaurus stenops',
    period: '晚侏罗世', ageMa: [152, 145], ageNote: '属级博物馆约略范围。',
    lengthMeters: 9, sizeNote: '属级参考全长约 9 米，不是指定标本的实测长度。',
    region: '北美', family: 'stegosaur', ironCharacterId: 'j_stegosaurus',
    reconstructionNote: RECONSTRUCTION_NOTE,
    evidenceNotes: [
      { claim: '背部为交错竖立的两列皮内骨板，尾端有尖刺而非甲龙式尾槌。', confidence: 'fossil', sourceIds: ['nhm-stegosaurus'] },
      { claim: '背板可能承担展示、识别或其他功能，不能把单一用途写成定论。', confidence: 'debated', sourceIds: ['nhm-stegosaurus'] },
      ART_DIRECTION,
    ],
    sourceLinks: sources('nhm-stegosaurus'),
  },
  triceratops: {
    id: 'triceratops', nameCn: '三角龙', scientificName: 'Triceratops horridus',
    period: '晚白垩世', ageMa: [68, 66], ageNote: '属级博物馆约略范围。',
    lengthMeters: 9, sizeNote: '参考全长约 9 米，角与颈盾随年龄和个体变化。',
    region: '北美', family: 'ceratopsian', ironCharacterId: 'j_triceratops',
    reconstructionNote: RECONSTRUCTION_NOTE,
    evidenceNotes: [
      { claim: '三角、颈盾、喙部骨架与鳞片皮肤有化石依据。', confidence: 'fossil', sourceIds: ['nhm-triceratops'] },
      { claim: '生前角质鞘会改变角的外形，完整角长不能只照抄化石骨芯。', confidence: 'inferred', sourceIds: ['nhm-triceratops'] },
      { claim: '不能由其他角龙群居记录直接推出三角龙的固定群居方式。', confidence: 'debated', sourceIds: ['nhm-triceratops'] },
      ART_DIRECTION,
    ],
    sourceLinks: sources('nhm-triceratops'),
  },
  velociraptor: {
    id: 'velociraptor', nameCn: '迅猛龙', scientificName: 'Velociraptor mongoliensis',
    period: '晚白垩世', ageMa: [74, 70], ageNote: '采用博物馆目录的约略年代范围。',
    lengthMeters: 1.8, sizeNote: '参考全长约 1.8 米；游戏角色缩放不代表生物实长。',
    region: '蒙古', family: 'dromaeosaur', ironCharacterId: 'j_velociraptor',
    reconstructionNote: RECONSTRUCTION_NOTE,
    evidenceNotes: [
      { claim: '前臂羽茎瘤是长羽附着的直接骨骼证据，生物轮廓应包含羽毛。', confidence: 'fossil', sourceIds: ['turner-2007-feathers'] },
      { claim: '全身体羽分布结合近亲推断，颜色与羽毛具体图案未知。', confidence: 'inferred', sourceIds: ['turner-2007-feathers'] },
      ART_DIRECTION,
    ],
    sourceLinks: sources('nhm-velociraptor', 'turner-2007-feathers'),
  },
  edmontosaurus: {
    id: 'edmontosaurus', nameCn: '埃德蒙顿龙', scientificName: 'Edmontosaurus annectens',
    period: '晚白垩世', ageMa: [68, 66], ageNote: '晚马斯特里赫特阶的近似展示范围；不能直接标成约 7000 万年前的同域物种。',
    lengthMeters: 12.8, sizeNote: '沿用项目成年展示参考全长约 12.8 米；不是论文标本的实测全长，也不是全部个体固定尺寸。',
    region: '北美西部', family: 'hadrosaur',
    reconstructionNote: RECONSTRUCTION_NOTE,
    evidenceNotes: [
      { claim: 'E. annectens 与更早的 E. regalis 是不同种，不能为匹配场景年代只改拉丁名。', confidence: 'fossil', sourceIds: ['campione-2011-edmontosaurs'] },
      { claim: 'UCRC PV31 / PV30 与比较标本支持鳞皮、颈躯干连续肉质背嵴及髋部至尾尖的单中线互嵌薄饰；不是左右双排骨甲。', confidence: 'fossil', sourceIds: ['sereno-2026-mummies'] },
      { claim: '多数体鳞约 1–4 毫米，肋部有皮肤褶皱；外形由薄黏土模板保存，不代表原皮肤有机组织仍在。', confidence: 'fossil', sourceIds: ['sereno-2026-mummies'] },
      { claim: 'UCRC PV30 的后足 II–IV 三趾分别有平底楔形角质鞘；足垫与蹄共同承重，不能合成一个马蹄。', confidence: 'fossil', sourceIds: ['sereno-2026-mummies'] },
      { claim: 'NDGS 2000 的右前掌皮肤与 CT 支持紧凑的包覆承重端；化石皮肤已经脱水瘪缩，不能直接照抄为活体肉厚。', confidence: 'fossil', sourceIds: ['drumheller-2022-mummy'] },
      { claim: '前掌甲鞘跨越具体指节的解释仍需复核；当前采用紧凑指套与宽钝主甲的简化，不声称精确融合模式已经确定。', confidence: 'debated', sourceIds: ['drumheller-2022-mummy', 'sereno-2026-mummies'] },
      { claim: '软冠标本 UALVP 53722 已被重新研究排除出 E. regalis 与 E. annectens；当前不把其鸡冠移植为本种已证实特征。', confidence: 'debated', sourceIds: ['sharpe-2026-edmontosaurin'] },
      { claim: 'Earth 将其与约 7000 万年前阿尔伯塔龙并置，是跨时空生态演绎，不是已证实群落。', confidence: 'artistic', sourceIds: ['campione-2011-edmontosaurs', 'eberth-2020-horseshoe'] },
      ART_DIRECTION,
    ],
    sourceLinks: sources('campione-2011-edmontosaurs', 'sereno-2026-mummies', 'drumheller-2022-mummy', 'sharpe-2026-edmontosaurin', 'uchicago-2025-mummies', 'eberth-2020-horseshoe'),
  },
  struthiomimus: {
    id: 'struthiomimus', nameCn: '似鸵龙', scientificName: 'Struthiomimus altus',
    period: '晚白垩世', ageMa: [76, 74], ageNote: '采用博物馆 S. altus 参考范围；更晚马蹄峡谷组材料不能无说明全部归为此种。',
    lengthMeters: 4, sizeNote: '参考全长约 4 米。',
    region: '北美', family: 'ornithomimid',
    reconstructionNote: RECONSTRUCTION_NOTE,
    evidenceNotes: [
      { claim: '小头、无齿喙、长颈和细长后肢有骨骼依据，具体食谱仍不确定。', confidence: 'fossil', sourceIds: ['nhm-struthiomimus'] },
      { claim: '前手为三指，第一指偏离其余两指，第二、三指相邻；不能改成霸王龙式双指或鸟类折叠翼骨。', confidence: 'fossil', sourceIds: ['nicholls-1985-struthiomimus-arms'] },
      { claim: 'Cuff 与 Rayfield 对 RTMP 1990.026.0001 的 CT 去变形恢复了较高眼眶区；这是受骨骼和近亲比较约束的研究复原，不是原始扫描的生前真值。', confidence: 'inferred', sourceIds: ['cuff-2015-ornithomimosaur-skulls'] },
      { claim: '前肢研究支持尺桡骨整体运动、腕以屈伸为主；掌心相对的中性姿态是骨骼约束下的复原，不模拟人手自由旋前。', confidence: 'inferred', sourceIds: ['nicholls-1985-struthiomimus-arms'] },
      { claim: '身体羽被、成年前臂羽束与较裸露的下肢依据近缘 Ornithomimus 推断；这些论文没有直接保存 Struthiomimus 羽毛。', confidence: 'inferred', sourceIds: ['zelenitsky-2012-ornithomimus-feathers', 'van-der-reest-2016-ornithomimus'] },
      { claim: '本种完整羽区与羽形尚不明确；默认不添加装饰性尾扇，具体羽长、密度和颜色仍是复原选择。', confidence: 'inferred', sourceIds: ['zelenitsky-2012-ornithomimus-feathers', 'van-der-reest-2016-ornithomimus'] },
      { claim: '史密森对马蹄峡谷组标本保守记为 Struthiomimus sp.，不能以属名直接证明与场景中种名同一。', confidence: 'debated', sourceIds: ['smithsonian-struthiomimus'] },
      { claim: '哨兵角色、跨物种警报、速度排名和嗅觉倍率均为场景模拟设定。', confidence: 'artistic', sourceIds: [] },
      ART_DIRECTION,
    ],
    sourceLinks: sources('nhm-struthiomimus', 'nicholls-1985-struthiomimus-arms', 'cuff-2015-ornithomimosaur-skulls', 'zelenitsky-2012-ornithomimus-feathers', 'van-der-reest-2016-ornithomimus', 'smithsonian-struthiomimus'),
  },
  albertosaurus: {
    id: 'albertosaurus', nameCn: '阿尔伯塔龙', scientificName: 'Albertosaurus sarcophagus',
    period: '晚白垩世', ageMa: [72.5, 68], ageNote: '采用皇家泰瑞尔博物馆参考范围；马蹄峡谷组著名骨床校准约 70.1 Ma。',
    lengthMeters: 10, sizeNote: '参考成年全长约 10 米，个体及估算方法有差异。',
    region: '加拿大阿尔伯塔', family: 'theropod',
    reconstructionNote: RECONSTRUCTION_NOTE,
    evidenceNotes: [
      { claim: '较低修长的头颅、比例较长的下后肢与双指短前肢应保留；头身轮廓不能直接照搬成年霸王龙。', confidence: 'fossil', sourceIds: ['currie-2003-tyrannosaur-skulls', 'australian-albertosaurus'] },
      { claim: '眼眶前上方的泪骨形成短角状脊，轮廓随个体大小与发育变化；完整皮肤包覆及颜色不是直接保存结果。', confidence: 'fossil', sourceIds: ['currie-2003-tyrannosaur-skulls'] },
      { claim: 'TMP 1994.186.0001 的腹部皮肤保存 1.4–2.5 毫米基底鳞及约 7 毫米宽、2.5 毫米高的特色锥鳞；这是局部腹部证据。', confidence: 'fossil', sourceIds: ['bell-2017-skin'] },
      { claim: '将细鳞延伸到未保存体区属于复原推断，不能把全身纹理当完整皮肤化石；默认不加鳄鱼式大甲片。', confidence: 'inferred', sourceIds: ['bell-2017-skin'] },
      { claim: '闭口时由唇鳞覆盖齿列采用比较解剖与牙齿组织学假说，不是本种唇部化石；具体口缘肉厚仍未确定。', confidence: 'inferred', sourceIds: ['cullen-2023-lips'] },
      { claim: '骨床年代与同时段地层已研究，但同骨床不直接证明固定的合作狩猎策略。', confidence: 'inferred', sourceIds: ['eberth-2020-horseshoe'] },
      ART_DIRECTION,
    ],
    sourceLinks: sources('tyrrell-2019-albertosaurus', 'australian-albertosaurus', 'currie-2003-tyrannosaur-skulls', 'eberth-2020-horseshoe', 'bell-2017-skin', 'cullen-2023-lips'),
  },
};

export function isPaleoSpeciesId(id: unknown): id is PaleoSpeciesId {
  return typeof id === 'string' && Object.prototype.hasOwnProperty.call(PALEO_SPECIES, id);
}

export function getPaleoSpecies(id: string | null | undefined): PaleoSpeciesProfile | undefined {
  return isPaleoSpeciesId(id) ? PALEO_SPECIES[id] : undefined;
}
