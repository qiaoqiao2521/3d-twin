# Earth / Iron 三种原住民近景来源索引

## 可视化材质追加的证据边界

2026-11-26 用户要求优先改善实际近景观感。新增背腹色差、非规则斑纹、局部色素变化、角质生长纹、虹膜颜色、羽丝光泽及展示灯光均是艺术设计，既不是已知的本种活体配色，也不来自化石扫描。程序鳞片、皮褶和羽被仍受下文所列物种/体区依据约束；为屏幕可读性设置的纹理频率、粗糙度或局部色差，不作为新的古生物测量数据。

表面实现集中在 `nativeSurface.ts` 与 `materials.ts`：宏观颜色保留在模型顶点，毫米级细鳞和浅褶写入可导出的法线/粗糙度/颜色贴图，虹膜、喙爪、牙齿和羽丝分别处理。似鸵龙主/次褶 0.25 / 0.05 mm，另外两种 0.55 / 0.08 mm；这些高度、眼睑软组织过渡和体羽铺排均是艺术参数，没有新增本种配色或皱褶尺寸的化石证据。

核查日期：2026-11-26。维护入口是 [species.ts](./species.ts)、[anatomy.ts](./anatomy.ts) 和 [creature.ts](./creature.ts)；两仓共享目录仍按既有同步脚本维护。这里记录科学依据与实现取舍，不把有来源的复原自动标成真实扫描或视觉验收通过。

## 身份、尺度与证据协议

| 稳定 ID | 保留的物种 | 保留的展示年代 / 全长 |
| --- | --- | --- |
| `edmontosaurus` | *Edmontosaurus annectens* | 68–66 Ma / 12.8 m |
| `struthiomimus` | *Struthiomimus altus* | 76–74 Ma / 4 m |
| `albertosaurus` | *Albertosaurus sarcophagus* | 72.5–68 Ma / 10 m |

这些数值沿用原项目，并非每个个体或下述标本的实测值。尤其 12.8 m 保留为展示参考；机构报道的“超过 40 英尺”不能证明每具标本恰为 42 英尺。共同出场继续标为跨时空生态演绎，不改食性、驱动、群体状态或运动数值。

运行数据的 `confidence` 沿用现有四值，避免另造不兼容协议：

| 研究含义 | 现有字段 | 记录要求 |
| --- | --- | --- |
| direct：直接标本 / 骨骼依据 | `fossil` | 限定物种、标本及体区，局部不能代表全身。 |
| 比较解剖、近缘或未保存区域的复原 | `inferred` | 指出推断来源，不把近缘属改写成目标种直证。 |
| 有不同解释或尚待复核的归属 | `debated` | 保留分歧范围，不将保守默认值写成缺失特征的证明。 |
| 配色、花纹、未测量肉厚、细节夸张和生态动画 | `artistic` | 不用论文为艺术参数背书。 |

## 埃德蒙顿龙：体表、前掌、后足与头冠分开处理

### `sereno-2026-mummies`

Paul C. Sereno、Evan T. Saitta、Daniel Vidal 等，*Duck-billed dinosaur fleshy midline and hooves reveal terrestrial clay-template “mummification”*，Science 391:eadw3536，正式刊期 2026，2025-10-23 在线。DOI：[10.1126/science.adw3536](https://doi.org/10.1126/science.adw3536)；[作者公开的全文及补充材料](https://d3qi0qp55mx5f5.cloudfront.net/paulsereno/i/content/26-SCI-DinoMummies-Sereno_etal.pdf?mtime=1779808660)。

- 标本 / 部位：E. annectens 的 UCRC PV31、UCRC PV30，结合 AMNH FARB 5060 等；颈躯干嵴、髋尾薄饰、后三趾角质鞘，见正文 Fig.2–4。
- 代码决策：颈躯干连续肉质嵴；髋上起一条正中薄饰，单枚后端容纳下一枚前端，前后互嵌而非左右双排。后足 II–IV 各有宽钝平底鞘和足垫，III 较大，不能合成马蹄。
- 尺度边界：标本前尾薄饰约 5 cm 高，向尾尖减小；中躯干嵴早成年等比估计约 28 cm。这些量不直接锁定当前 12.8 m 个体。程序取样和高度仍需画面复核。
- 未知项：肉厚、颜色和全身未保存体区；Fig.3E 暂加的头后冠是近缘借用，不是 annectens 直证。外形由黏土模板保存，不代表原有机组织仍在。

### `drumheller-2022-mummy`

Stephanie K. Drumheller、Clint A. Boyd、Becky M. S. Barnes、Mindy L. Householder，*Biostratinomic alterations of an Edmontosaurus “mummy” reveal a pathway for soft tissue preservation without invoking “exceptional conditions”*，PLOS ONE 17(10):e0275240，2022。DOI / [全文：10.1371/journal.pone.0275240](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0275240)。

- 标本 / 部位：NDGS 2000（Dakota）的右前掌皮肤、甲与 CT，Fig.3E/F、Fig.4B；原文标为 Edmontosaurus sp.，Sereno 的比较表归入 E. annectens。
- 代码决策：II–IV 指紧凑包覆成承重端，保留小 V 指；主甲宽钝，不做张开的兽脚类锐爪。
- 未知项：皮肤已脱水贴骨，活体肉厚需推断；前掌甲鞘的具体跨指范围仍需复核。Sereno 正文对 II/III 连接和补充材料对 III/IV 包覆的表述有差异，当前不把精确融合模式写成定论。

### `sharpe-2026-edmontosaurin`

Henry S. Sharpe、Phil R. Bell、Ian Baylatry、Robin Sissons、Corwin Sullivan，*Re-evaluation of a soft crested Edmontosaurin, with implications for hadrosaurid life appearance and diversity*，The Anatomical Record 309(10):2636–2655，2026；2025-11-29 在线。DOI / [全文：10.1002/ar.70098](https://anatomypubs.onlinelibrary.wiley.com/doi/10.1002/ar.70098)。

- 标本 / 部位：UALVP 53722 的头骨和软冠。新暴露的眶后区特征使作者排除 E. regalis 与 E. annectens 的归属，称其为 Red Willow Edmontosaurin。
- 代码决策：不默认添加鸡冠；旧 [Bell 等 2014，10.1016/j.cub.2013.11.008](https://doi.org/10.1016/j.cub.2013.11.008) 的物种归属不能继续作为 E. annectens 头冠依据。
- 未知项：这不证明所有埃德蒙顿龙都无软冠，只表示现有标本不能支持默认移植。也不应把旧标本的局部皮肤样式直接覆盖全身。

### `campione-2011-edmontosaurs`

Nicolás E. Campione、David C. Evans，*Cranial Growth and Variation in Edmontosaurs (Dinosauria: Hadrosauridae): Implications for Latest Cretaceous Megaherbivore Diversity in North America*，PLOS ONE 6(9):e25186，2011。DOI / [全文：10.1371/journal.pone.0025186](https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0025186)。

头颅系列与诊断用于区分两个种和生长变化，尤其 E. annectens 成年较长低的吻区；不将 E. regalis 的短高吻或旧软冠复原混入。模型保留宽扁喙和颊部体积，骨孔不能照刻为活体凹洞。论文不提供全部软组织形态或完整配色。

## 似鸵龙：直接前肢证据与近缘羽毛证据分开

### `cuff-2015-ornithomimosaur-skulls`

Andrew R. Cuff、Emily J. Rayfield，*Retrodeformation and muscular reconstruction of ornithomimosaurian dinosaur crania*，PeerJ 3:e1093，2015。DOI：[10.7717/peerj.1093](https://doi.org/10.7717/peerj.1093)；[作者所在大学托管的正式全文](https://research-information.bris.ac.uk/ws/portalfiles/portal/52396453/Cuff_Rayfield_2015_ornithomimosaur_muscles.pdf)。

文中以 S. altus 记录 RTMP 1990.026.0001，使用 CT 与近亲比较进行去变形；Fig.3 和 Table 1 展示眼眶高度从压缩状态的 35 mm 恢复为 54 mm。代码用它约束头部和眼眶体积，标 `inferred`；这些数值属于该标本的研究复原，不锁定当前 4 m 展示个体。插值平滑没有增加扫描真实分辨率，完整喙鞘、眼球和眼睑仍需推断，不能把本程序模型称作该标本的扫描导入。

### `nicholls-1985-struthiomimus-arms`

Elizabeth L. Nicholls、Anthony P. Russell，*Structure and function of the pectoral girdle and forelimb of Struthiomimus altus (Theropoda: Ornithomimidae)*，Palaeontology 28(4):643–677，1985。原刊页面未列 DOI；[学会原文 PDF](https://palass.org/sites/default/files/media/publications/palaeontology/volume_28/vol28_part4_pp643-677.pdf)。

UCMZ(VP)1980.1 等材料支持三指手，I 指偏离、II/III 相邻，尺桡骨作为整体且腕主要铰链式运动。模型保持三指、屈肘与掌心相对的中性复原，不加人类式前臂自由旋前。活动范围和具体休息姿态来自骨骼与比较解剖推断，化石没有保存动画或捕食动作。

### `zelenitsky-2012-ornithomimus-feathers`

Darla K. Zelenitsky、François Therrien、Gregory M. Erickson 等，*Feathered non-avian dinosaurs from North America provide insight into wing origins*，Science 338(6106):510–514，2012。DOI：[10.1126/science.1225376](https://doi.org/10.1126/science.1225376)；[PubMed 摘要](https://pubmed.ncbi.nlm.nih.gov/23112330/)。

材料为不同生长阶段的 **Ornithomimus**，支持丝状体羽与成年前肢翼状结构。用于 S. altus 的贴体羽被和克制前臂羽束时，统一标 `inferred`。不能标成 Struthiomimus 羽毛直证，不能由“翼状结构”推成会飞，也不能证明本种特定尾扇、羽色或求偶动作。

### `van-der-reest-2016-ornithomimus`

Aaron J. van der Reest、Alexander P. Wolfe、Philip J. Currie，*A densely feathered ornithomimid (Dinosauria: Theropoda) from the Upper Cretaceous Dinosaur Park Formation, Alberta, Canada*，Cretaceous Research 58:108–117，2016。DOI：[10.1016/j.cretres.2015.10.004](https://doi.org/10.1016/j.cretres.2015.10.004)；[作者所在大学的研究说明](https://www.ualberta.ca/en/science/news/2015/october/prehistoric-plumage-patterns.html)。

Ornithomimus UALVP 52531 保存羽毛和皮肤，支持体尾羽被与下肢裸露分区。代码只据此推断 S. altus 的羽被过渡，保持胫跖部修长，不默认增加装饰尾扇。精确羽区、长度和密度仍未知。本次能读取出版社摘要与作者机构说明，出版社全文返回 403；不声称逐图核对全文。

## 阿尔伯塔龙：头颅、局部细鳞与口缘假说分开

### `currie-2003-tyrannosaur-skulls`

Philip J. Currie，*Cranial anatomy of tyrannosaurid dinosaurs from the Late Cretaceous of Alberta, Canada*，Acta Palaeontologica Polonica 48(2):191–226，2003。原刊页面未列 DOI；[论文页](https://www.app.pan.pl/article/item/app48-191.html) / [全文](https://app.pan.pl/archive/published/app48/app48-191.pdf)。

头颅比较用于保留 Albertosaurus 自身轮廓及与 Gorgosaurus 的区别；不缩放一个成年 T. rex 头来代替。泪骨与后眼骨描述及 Fig.6–16 支持眼前短角状脊，并记录个体发育差异。短双指手和较长下后肢另由 [Australian Museum](https://australian.museum/learn/dinosaurs/fact-sheets/albertosaurus-sarcophagus/) 解剖说明交叉核对。成年与幼体比例不同；本文其他分类判断不当作 2026 年所有类群的最新共识，完整肉厚仍属复原。

### `bell-2017-skin`

Phil R. Bell、Nicolás E. Campione、W. Scott Persons IV、Philip J. Currie、Peter L. Larson、Darren H. Tanke、Robert T. Bakker，*Tyrannosauroid integument reveals conflicting patterns of gigantism and feather evolution*，Biology Letters 13(6):20170092，2017。DOI：[10.1098/rsbl.2017.0092](https://doi.org/10.1098/rsbl.2017.0092)；[全文](https://pmc.ncbi.nlm.nih.gov/articles/PMC5493735/)。

TMP 1994.186.0001 的 **腹部** 保存 1.4–2.5 mm 基底鳞和约 7 mm 宽、2.5 mm 高的特色锥鳞。代码采用细浅表面起伏，不能放大成鳄鱼式装甲。将该方案延伸到躯干、头颈和尾等未保存体区标 `inferred`；局部样本不能证明每处皮肤均相同，也不能完全排除未保存的羽区。

### `cullen-2023-lips`

Thomas M. Cullen、Derek W. Larson、Mark P. Witton、Diane Scott、Tea Maho、Kirstin S. Brink、David C. Evans、Robert Reisz，*Theropod dinosaur facial reconstruction and the importance of soft tissues in paleobiology*，Science 379:1348–1352，2023。DOI：[10.1126/science.abo7877](https://doi.org/10.1126/science.abo7877)；[PubMed 摘要](https://pubmed.ncbi.nlm.nih.gov/36996202/)。

牙齿组织学和头齿比例比较支持闭口时齿列被口外软组织覆盖。代码采用连续克制口缘，张口后露齿，标 `inferred`；不是 Albertosaurus 唇部化石，也不是可独立撅起的哺乳动物嘴唇。软组织厚度和个体变化未知，不把此方案写成已无争议的定论。

## 实现与验收边界

近、中、远档可以省略微鳞、羽束、眼睑等渲染细节，但仍须共享物种身份、骨架方向及既有生态输入；不能随 LOD 改食性、驱动、动物位置或状态机。色彩、眼色、花纹、湿润度和未经测量的精确网格比例统一属于艺术复原。

本索引说明来源与取舍；几何是否连贯、脚是否接地、口缘是否真正遮住闭合齿列、羽束是否贴体、切换是否穿帮，必须看实际应用路径的渲染。没有本轮真实画面证据的项目保持待验。这里只链接文献，没有复制论文图片、长段正文或第三方网格，也不由研究引用推导素材复用许可。
