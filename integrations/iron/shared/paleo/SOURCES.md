# Iron / Earth 史前生物参考

通用清单核查日期：2026-11-25；三种原住民近景证据复核：2026-11-26。运行数据与可点击来源见 [species.ts](./species.ts)，十项形态卡见 [anatomy.ts](./anatomy.ts)，标本、体区、代码决策及未知项见 [三种原住民近景来源索引](./NATIVE_SOURCES.md)。

此模块统一两个项目使用的生物身份、时代、参考尺寸和复原依据。Iron 保留机械角色与游戏技能；Earth 保留生态观察与探索。共享生物身份不意味着两端原有机械结构、行为模拟或画面已经成为科学复原。

## 数据边界

- `id` 是跨项目稳定身份；`ironCharacterId` 是游戏角色映射。`tyrannosaurus → grimlock`，另外十个 Iron 角色使用 `j_<id>`。Earth 原有三种不冒充现成 Iron 战斗角色。
- `family` 只表示用于造型的体型组，不是正式分类学上的“科”。例如 `theropod` 与 `hadrosaur` 并非同一级分类。
- `ageMa` 为距今百万年，顺序是 `[较早, 较晚]`。相同端点代表约略参考时点。范围多来自机构目录，不宣称是每个指定物种最新、完备的首末出现年代。
- `lengthMeters` 是代表性全长，不是每个个体的测量值或游戏碰撞尺寸。无齿翼龙仅填写有可靠机构来源的 `wingspanMeters=6`，`lengthMeters=null`，不得把翼展标为体长。
- 即使年代区间有交集，也不能单凭这一点宣称两种生物同域共存。地区、层位与具体标本都需要核对。
- `fossil` 表示具体的化石或骨骼记录；`inferred` 表示研究或比较复原；`debated` 表示存在实质分歧或证据不足；`artistic` 表示项目演绎。没有来源的艺术设置保留空 `sourceIds`，不制造论文背书。
- 颜色、完整肌肉与未保存软组织、声音、状态机行为都不是已知实测数据。来源有局部皮肤证据，也不能据此把完整程序模型标为标本扫描或完全复原。

## 本轮必须保留的形态差异

| 生物参考 | 依据与约束 |
| --- | --- |
| 霸王龙 | Bell 2017 记录局部微鳞；不把全身大鳄鱼甲片当默认事实。Cullen 2023 支持闭口牙列覆盖，但这是推断，不是直接保存的唇部化石。 |
| 异特龙 | 三指前肢与眼上角状轮廓，不直接使用霸王龙小双指手。群猎不是同骨床即可证实的行为。 |
| 甲龙 | 宽体低肢、骨甲与尾槌；全身骨甲精确排布仍不完整。 |
| 腕龙 | 前肢较长，前躯较高；完整复原常结合 Giraffatitan，二者不能当成同一种。 |
| 双脊龙 | 两道头冠与掌心朝内的前手；喷毒、展开颈褶没有化石依据。机械技能可存在，但不能转为生物事实。 |
| 副栉龙 | 鸭嘴、向后长冠、鳞片皮肤；声学推断不等于已知真实叫声。 |
| 无齿翼龙 | 翼龙而非恐龙，无齿喙与膜翼；不能套成羽毛鸟翼。 |
| 棘龙 | 长吻、高背棘、较短后肢、深尾；水下追猎能力仍争论。默认近水观察是设计决定，不是定论。 |
| 剑龙 | 两行交错竖板与尾刺；不能和甲龙背饰/尾槌混为模板。背板用途存在多种解释。 |
| 三角龙 | 角、颈盾与喙；生前角质鞘与骨芯有区别，不把完整鳞片分布、群居模式当已知。 |
| 迅猛龙 | 前臂羽茎瘤是羽毛的直接依据；完整体羽分布需要近亲推断，配色与羽毛图案未知。 |
| 埃德蒙顿龙 | 保留 E. annectens 身份；Sereno 2026（2025 在线）支持颈躯干肉质嵴、髋至尾尖的单中线互嵌薄饰、后三趾蹄。前掌紧凑包覆有依据，精确甲鞘归属仍需复核；经重新分类的 UALVP 53722 头冠不移植为本种直证。 |
| 似鸵龙 | 保留 S. altus 的小头、长颈、三指长前肢与受限前臂旋转。体羽和前臂羽缘仅按 Ornithomimus 近缘推断，不默认尾扇。较晚 Struthiomimus sp. 记录不能转成同种；哨兵、报警和嗅觉倍率属于岛屿模拟。 |
| 阿尔伯塔龙 | 保留 A. sarcophagus 的较低修长头颅、眼前短骨脊、长下后肢与短双指手。Bell 2017 的腹部细鳞为局部直证，全身覆盖和 Cullen 2023 唇鳞方案为推断；群体狩猎与嗅觉倍率不是实测结果。 |

## 原三种近景：十项形态卡的来源与适用范围

`anatomy.ts` 保留稳定特征 ID、取景部位与现有机械角色对照。`confidence` 限定卡片主要形态依据；`appearance` 中的软组织补全仍须按文字标明推断，`mechanicalConcept` 始终是 Iron 的设计类比。每个 `sourceIds` 都必须在同物种 `sourceLinks` 中解析为可点击来源，不能只在全局表登记。

| 特征 ID / 要呈现的结构 | 原始依据 | 适用范围与复原边界 |
| --- | --- | --- |
| `edmont-bill` / 长吻宽喙 | Campione & Evans 2011；头冠边界另见 Sharpe et al. 2026 | E. annectens 成年长低吻区有骨骼依据，喙鞘和颊部肉厚需复原；UALVP 53722 已排除出 E. regalis 与 E. annectens，不能默认移植软头冠。 |
| `edmont-feet` / 三趾蹄与包覆前掌 | Sereno et al. 2026（2025 在线）；Drumheller et al. 2022 | 后足 II–IV 各有平底楔形蹄与足垫；NDGS 2000 右前掌支持紧凑承重端，但活体肉厚及甲鞘的精确跨指范围未定。 |
| `edmont-midline` / 颈背软嵴与尾饰 | Sereno et al. 2026（2025 在线） | 颈躯干嵴向髋尾转成单中线互嵌薄饰，不是左右双排骨板。多处细鳞约 1–4 mm，肋部有皮褶；黏土模板保存外形，不是仍存原皮肤。 |
| `struth-head` / 小头、无齿喙与眼眶 | NHM；Cuff & Rayfield 2015，Fig. 3 | 文中把 RTMP 1990.026.0001 归为 S. altus；CT 去变形的眼眶增高是研究复原，不是生前真值或眼球软组织直证，也不单独证明同域共存。 |
| `struth-hands` / 三指长前肢 | Nicholls & Russell 1985 | 第一指偏开、II/III 相邻有骨骼依据；尺桡骨和腕部活动约束支持掌心相对复原，不能复刻人手自由翻掌或据此确证食谱。 |
| `struth-feathers` / 体羽与前臂羽缘 | Zelenitsky et al. 2012；van der Reest et al. 2016 | 直接证据来自 Ornithomimus。用于 S. altus 统一标 `inferred`；不默认尾扇，完整羽区、长度、密度和颜色没有本种直证。 |
| `albert-head` / 低颅与眼前骨饰 | Australian Museum；Currie 2003；口缘方案另见 Cullen et al. 2023 | 泪骨短角状脊有骨形记录及发育差异。闭口唇鳞覆盖齿列是比较与组织学推断，不是本种唇部化石，软组织厚度未知。 |
| `albert-hands` / 短前肢双指 | Australian Museum | 短小两指手有骨骼依据；关节静止姿态和生前功能不能由机械角色折叠方式证明。 |
| `albert-feet` / 长下腿与三趾支撑 | Australian Museum；Royal Tyrrell Museum | 后肢骨骼比例与三枚主前趾支持双足轮廓；具体步态、趾张角与游戏速度仍是复原。 |
| `albert-skin` / 腹侧细鳞 | Bell et al. 2017，TMP 1994.186.0001 | 腹部底鳞约 1.4–2.5 mm，特征鳞约 7 mm 宽、2.5 mm 高；只有局部直证，全身细鳞分布为推断，不能铺成全身骨甲。 |

读取范围：Sereno 使用作者公开的正文及补充材料；Drumheller、Sharpe、Campione 和 Bell 使用原论文全文；Nicholls 使用学会原文 PDF；Cuff 使用作者所在大学托管的正式全文，核对方法、Fig. 3 和 Table 1；Currie 使用期刊官方全文 PDF。Zelenitsky 与 Cullen 使用 PubMed 论文摘要；van der Reest 使用期刊摘要与作者机构说明（期刊年 2016、在线 2015），出版社全文返回 403，未声称逐图核对。各来源的具体部位和未知项见 [详细索引](./NATIVE_SOURCES.md)。

## Earth 原有三种的时代问题

原图鉴把 `Edmontosaurus annectens` 放在约 70 Ma，并与 `Albertosaurus sarcophagus`、`Struthiomimus altus` 共同演示，不能因此声称还原了同一古生态群落。

Campione & Evans 2011 将 E. regalis 与 E. annectens 区分为不同种及不同时间记录。Eberth & Kamo 2020 将马蹄峡谷组的 E. regalis–P. canadensis 群落带校准为约 73.1–71.5 Ma，而著名 Albertosaurus 骨床约为 70.1 Ma。直接把代码中的 annectens 改成 regalis，也不能自动证明 70 Ma 的共存关系。

最小修复是保留已选物种的稳定 ID 与名称，纠正各自年代，明确场景是“晚白垩世跨时空生态演绎”。若以后制作严格的层位复原，应另选明确的地区、时间片和标本集合。

本次没有采用 NHM `albertosaurus` 目录页的年代：该页在核查时列出 `libratus`、1914 与 76–74 Ma，混入旧的 Gorgosaurus 分类，不能用于 A. sarcophagus。此处采用皇家泰瑞尔博物馆与地层研究，并把尺寸来源单独列出。

## 运行数据来源索引

| sourceId | 来源与适用范围 |
| --- | --- |
| nhm-tyrannosaurus | [NHM · Tyrannosaurus](https://www.nhm.ac.uk/discover/dino-directory/tyrannosaurus.html)：时代、地域、参考体长。 |
| nhm-allosaurus | [NHM · Allosaurus](https://www.nhm.ac.uk/discover/dino-directory/Allosaurus.html)：三指、眼上角状结构、体型、时代与群猎不确定性。 |
| nhm-ankylosaurus | [NHM · Ankylosaurus](https://www.nhm.ac.uk/discover/dino-directory/ankylosaurus.html)：骨甲、尾槌与复原缺口。 |
| nhm-brachiosaurus | [NHM · Brachiosaurus](https://www.nhm.ac.uk/discover/dino-directory/Brachiosaurus.html)：前后肢比例、近亲补全与时代。 |
| nhm-dilophosaurus | [NHM · Dilophosaurus](https://www.nhm.ac.uk/discover/dino-directory/dilophosaurus.html)：双冠、参考时代、电影颈褶与喷毒。 |
| nhm-parasaurolophus | [NHM · Parasaurolophus](https://www.nhm.ac.uk/discover/dino-directory/parasaurolophus.html)：头冠、皮肤、两足/四足与时代。 |
| amnh-pteranodon | [AMNH · Pteranodon longiceps](https://www.amnh.org/explore/news-blogs/pteranodon-longiceps)：约 85 Ma、翼展约 6 米、无齿喙。 |
| nhm-pterosaurs | [NHM · Pterosaurs](https://www.nhm.ac.uk/discover/the-truth-about-pterosaurs.html)：翼龙与恐龙的分类区别、膜翼与无齿翼龙。 |
| nhm-spinosaurus | [NHM · Spinosaurus](https://www.nhm.ac.uk/discover/dino-directory/spinosaurus.html)：参考尺寸、短后肢、深尾与生活方式不确定性。 |
| nhm-stegosaurus | [NHM · Stegosaurus](https://www.nhm.ac.uk/discover/dino-directory/stegosaurus.html)：两列交错骨板、尾刺及用途未定。 |
| nhm-triceratops | [NHM · Triceratops](https://www.nhm.ac.uk/discover/dino-directory/triceratops.html)：鳞片、角鞘、颈盾与时代。 |
| nhm-velociraptor | [NHM · Velociraptor](https://www.nhm.ac.uk/discover/dino-directory/velociraptor.html)：参考尺寸、地域、时代；不采用电影体型。 |
| nhm-struthiomimus | [NHM · Struthiomimus](https://www.nhm.ac.uk/discover/dino-directory/struthiomimus.html)：无齿喙、参考尺寸与年代；不沿用该旧目录中的无羽外观为定论。 |
| bell-2017-skin | [Bell et al. 2017](https://pmc.ncbi.nlm.nih.gov/articles/PMC5493735/)，DOI 10.1098/rsbl.2017.0092：暴龙科局部皮肤证据，各属鳞片不同。 |
| cullen-2023-lips | [Cullen et al. 2023](https://doi.org/10.1126/science.abo7877)：牙齿组织学和现生类比支持口外组织覆盖。 |
| senter-2019-forelimbs | [Senter & Sullivan 2019](https://palaeo-electronica.org/content/2019/2559-dilophosaurus-forelimbs)，DOI 10.26879/900：双脊龙前肢活动范围，不能把全部角度外推到其他物种。 |
| turner-2007-feathers | [Turner et al. 2007](https://pubmed.ncbi.nlm.nih.gov/17885130/)，DOI 10.1126/science.1145076：迅猛龙羽茎瘤。 |
| fabbri-2022-diving | [Fabbri et al. 2022](https://www.nature.com/articles/s41586-022-04528-0)，DOI 10.1038/s41586-022-04528-0：以骨密度等支持棘龙类潜水觅食。 |
| myhrvold-2024-diving | [Myhrvold et al. 2024](https://pmc.ncbi.nlm.nih.gov/articles/PMC10917332/)，DOI 10.1371/journal.pone.0298957：质疑骨密度与分类统计推断的可靠性。 |
| campione-2011-edmontosaurs | [Campione & Evans 2011](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0025186)：E. annectens / E. regalis 身份与时代区分；原文使用当时的界线年代，UI 使用圆整近似而不照抄旧 65.5 Ma 界线。 |
| uchicago-2025-mummies | [UChicago 研究团队 2025](https://biologicalsciences.uchicago.edu/news/dinosaur-mummies)：保留为机构解读与体型量级背景；具体部位改引 Sereno 原论文。报道的超过 40 英尺不等于逐个标本的精确全长。 |
| sereno-2026-mummies | [Sereno et al. 2026](https://doi.org/10.1126/science.adw3536)，2025-10-23 在线，DOI 10.1126/science.adw3536：E. annectens 颈躯干肉质嵴、单中线尾饰与后三趾蹄；文内暂加的头冠不是本种直证。 |
| sharpe-2026-edmontosaurin | [Sharpe et al. 2026](https://doi.org/10.1002/ar.70098)，2025-11-29 在线，DOI 10.1002/ar.70098：UALVP 53722 被排除出 E. regalis / E. annectens，称 Red Willow Edmontosaurin；头冠归属修订。 |
| drumheller-2022-mummy | [Drumheller et al. 2022](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0275240)，DOI 10.1371/journal.pone.0275240：NDGS 2000 右前掌表皮、甲与 CT；脱水瘪缩的外形不能直接代表活体肉厚。 |
| smithsonian-struthiomimus | [Smithsonian 标本记录](https://www.si.edu/es/object/struthiomimus-sp%3Anmnhpaleobiology_3451241)：马蹄峡谷组材料记录为 Struthiomimus sp.，不擅自补成 S. altus。 |
| nicholls-1985-struthiomimus-arms | [Nicholls & Russell 1985 · Palaeontology 28(4):643–677](https://palass.org/publications/palaeontology-journal/archive/28/4/article_pp643-677)：本种肩带、三指前肢与第一指偏向；活动和钩夹用途是功能解释。未发现官方 DOI，以学会永久页及其官方 PDF 定位。 |
| cuff-2015-ornithomimosaur-skulls | [Cuff & Rayfield 2015](https://pmc.ncbi.nlm.nih.gov/articles/PMC4512775/)，DOI [10.7717/peerj.1093](https://doi.org/10.7717/peerj.1093)：似鸟龙类头骨 CT 去变形和肌肉重建，Fig. 3 对应文中 S. altus 标本；复原眼眶不能等同直接保存的眼球/眼睑。 |
| zelenitsky-2012-ornithomimus-feathers | [Zelenitsky et al. 2012 · PubMed](https://pubmed.ncbi.nlm.nih.gov/23112330/)，DOI [10.1126/science.1225376](https://doi.org/10.1126/science.1225376)：Ornithomimus 的丝状体羽及成年前肢翼状结构；用于似鸵龙时是近亲推断。 |
| van-der-reest-2016-ornithomimus | [van der Reest, Wolfe & Currie 2016（在线 2015）](https://doi.org/10.1016/j.cretres.2015.10.004)，Cretaceous Research 58:108–117：[期刊摘要/预览](https://www.sciencedirect.com/science/article/pii/S0195667115300847) 描述 Ornithomimus UALVP 52531 的羽区与局部裸露区；不当作 S. altus 的完整羽区图。 |
| tyrrell-2019-albertosaurus | [Royal Tyrrell Museum 2019](https://www.tyrrellmuseum.com/sites/default/files/media/RTMP_LearningLounge_FactSheet2019.pdf)：A. sarcophagus 的 72.5–68 Ma 机构参考范围。 |
| australian-albertosaurus | [Australian Museum](https://australian.museum/learn/dinosaurs/fact-sheets/albertosaurus-sarcophagus/)：参考体长与骨骼比例。文中群猎表述属于解释，未提升为数据中的确证。 |
| currie-2003-tyrannosaur-skulls | [Currie 2003 · Acta Palaeontologica Polonica 48(2):191–226](https://www.app.pan.pl/article/item/app48-191.html)，[官方全文](https://www.app.pan.pl/archive/published/app48/app48-191.pdf)：本种泪骨角状脊和后眼骨形态及其发育差异；这里只用于形态，不用旧文覆盖其他类群较新的分类研究。未见官方 DOI，以期刊永久页定位。 |
| eberth-2020-horseshoe | [Eberth & Kamo 2020](https://doi.org/10.1139/cjes-2019-0019)：马蹄峡谷组高精度年代与群落带；单一骨床 70.1 Ma 不等于整种存续范围。 |

## 动态与配色的补充研究

[Bishop et al. 2021](https://pubmed.ncbi.nlm.nih.gov/34550734/)，DOI 10.1126/sciadv.abi7348，模拟了腔骨龙尾部侧摆参与角动量调节。尾巴不应只作为静止配重，但具体运动相位外推到其他恐龙时仍属于动画复原。

[van Bijlert et al. 2021](https://repository.naturalis.nl/pub/802229/)，DOI 10.1098/rsos.201441，估计霸王龙偏好步行速度约 1.28 m/s。它不是实测最高速度，不应作为游戏全体恐龙的统一速度。

[Smithwick et al. 2017](https://research-information.bris.ac.uk/en/publications/countershading-and-stripes-in-the-theropod-dinosaur-sinosauropter/)，DOI 10.1016/j.cub.2017.09.032，研究中华龙鸟的反荫与带纹。此种的色彩证据不能转移成霸王龙或其他物种的已知配色。

## 复核与验收

数据引用只声明依据，不声明当前网格已经实现所有特征。构建或数据检查通过也不代表视觉通过。模型仍需逐种检查轮廓、近景、闭嘴/张嘴、走路/转弯、接地和切换状态；Iron 战斗与变形继续使用现有角色验收规范。

这些链接用于研究引用与溯源；文献图片或第三方模型若另行使用，必须单独核实授权与标注，不能由本来源清单推导出素材复用许可。
