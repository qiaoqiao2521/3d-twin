# 赛博坦项目索引

角色开发入口：[AGENTS.md](../AGENTS.md)。当前整改以 [战斗、变形与演出规范](character-transform-and-skill-standard.md) 为准；历史批次的“通过”只代表其当时覆盖的项目，不自动通过新版标准。

- [2026-11-23 战斗审查与任务顺序](combat-redesign-audit-2026-11-23.md)：实际技能分派、擎天柱与蜘蛛问题、角色方案、任务验收。
- [87 角色造型与技能清单](character-roster-audit-2026-11-23.md)：登记与现役区分、同质化分类、六角真实源网格灰模。


| 入口 | 用途 |
| --- | --- |
| [Iron × Earth 恐龙仿生外观](paleo-appearance.md) · [生物资料依据](../shared/paleo/SOURCES.md) | 当前角色可选仿生漫游、同物种外观检视和机械对照；共用生物源码，保留机械变形与战斗判定。 |
| [Cutaway 上游](https://github.com/Nyxera0x/cutaway) · [制作与验收清单](https://github.com/Nyxera0x/cutaway/blob/main/docs/CHECKLIST.md) · [实际网格和局部锚点](https://github.com/Nyxera0x/cutaway/blob/main/sims/piranha-shared/piranha.js#L150-L159) | 模型精细度、分件设计与同机位验收参考。它不是图像转 3D 服务。不并入演示网格、贴图、配色或依赖。 |
| [钢锁：双形态实作与逐招登记](grimlock-cutaway-pilot.md) · [拆件审看用法](grimlock-cutaway-review.md) | 历史实作样板，按记录范围核验；不自动满足新版战斗规范。复用方法，不照抄角色轮廓或动作。 |
| [角色改动与技能登记](signature-rollout.md) · [装配检查](assembly-fit-review/README.md) | 查本次改了什么、对应动作与部件、实际证据及未验项。 |

[**角色制作规范：战斗、变形与演出**](character-transform-and-skill-standard.md) · 角色画像、总成编排、逐招验收与交接。

## 造型精细度

在无特效全身的正常机位先认出角色与两种形态，再在同光照的头部、关节和装配近景核对三层细节：大轮廓和比例，承重结构、甲片与关节，最后才是紧固件、倒角、材质与有理由的磨损。近景要读出装甲厚度、转轴和真实接头，不用重复碎块、贴图噪声或后期辉光代替结构。正常版、灰模和拆解须来自同一套实际游戏网格；参考图与生成概念图只能指导造型，不算成品证据。

## 变身守恒验收

- **守恒的是部件，不是关节拓扑或固定件数。** 重建版本可以按设计增删零件；对同一个发布版本，变身前后冻结同一套主要实体部件。每件保留稳定 ID、局部几何和物理尺寸，并标明两态的组装位置以及变形中的去向。关节允许换父级、位置、轴向和连接顺序；外壳变胸甲、武装折回躯干都可以。
- **不接受视觉替换冒充守恒。** 不能用等总数、不同模型交叉淡入、生成替身、隐藏实例或缩到零来证明。装甲折进结构导致的自然遮挡允许；游戏特效以及有意设计的离体道具单独登记，不计为主体机械件，也不能用它们替代主体连接。
- **检查两个端点和全过程。** 对照两态清单和实网格，正、反向变形逐段看挂接交接、支撑、缝隙及非设计悬空/穿模；在最高风险的中间帧定位真实相邻件，不能只凭包围盒或两张终点截图判通过。保留同机位端点、中间关键帧、近景拆件回装和异常回执，并在角色登记中记录测试覆盖与未验项。


## 当前战斗样板

- [擎天柱与蜘蛛：实现及本机验收](optimus-spider-combat-implementation.md)
- [两角专属变形检查与边界](optimus-spider-transform-review.md)

## Earth 原住民观察与形态研究

[恐龙外观与本轮边界](paleo-appearance.md) → [共享研究出处](../shared/paleo/SOURCES.md) → [逐特征形态解释](../shared/paleo/anatomy.ts) → [实际机械部件映射](../src/paleo/nativeStructure.ts)。Earth 记录进入 Iron 收件箱并连接部件检视；三种原住民近景与交互待验项随文档保留。
