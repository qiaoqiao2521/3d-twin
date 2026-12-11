# IRON 87角色造型与技能源码清点

审查版本：`97efcb41952622b60b974146b5cd56812ca924b6`。这是87角色源码清点，不是87角色实机验收，也不是最终技能定稿。两态与移动文字来自角色注册表；另收集下列6个角色的真实端点网格离屏灰模，覆盖范围明确分开。

## 核心统计

- 角色 **87**；注册 R/T 技能 **174**。
- **31**角色的R/T优先进入独立动作模块；另 **3** 角色（剑龙、章鱼、帝王蟹）依形态/模式走独立关节动作但借共享施放管线。
- 剩余 **17** 角色已有专属竞技场规则，演出仍使用共享求值；另 **36** 角色仍落通用范围伤害兜底。
- 注册表的 **16** 种 archetype 在求值器中合并成 **7** 个主要 switch 执行组。共享底层求值本身不是缺陷；在主体节奏、发力链和战斗结果没有其他差异时，才构成同质化。
- [角色表](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L146)；[注册表](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L103)；[R/T分派](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/components/CybertronForgeViewport.tsx#L6097)；[共用求值](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3924)；[无专属kit的伤害兜底](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/components/CybertronForgeViewport.tsx#L8279)。

## 阅读说明

“注册 R/T”是技能设定表，不能代替现行分派：独立动作角色常已绕过其中的大特效版本。“现行入口”记录源码分派/标签，具备前置条件不代表随时能放出。下列87条“规划假设”是依现有特征提出的战斗方向，不是已实现，也不是87套技能已经定稿。普通攻击、位移、防守及终结技须继续逐入口核对，不能凭两格技能登记宣称整角完成。

共用风险在此统一说明：独立动作角色需复核整身发力、攻击尺度、终结层级及R/T与O分工，注册名与实路由也要对齐；17个“专属结算＋共享演出”角色应保留有效玩法，把差异落实成可读动作；36个“共享演出＋泛用伤害”角色优先解除统一范围伤害兜底。没有额外角色证据的条目不重复写风险结论。

### 通用动作求值的七组

| 执行组 | 合并的注册 archetype |
| --- | --- |
| 旋斩 | cleave_whirlwind / blade_wheel_storm / asura_six_arm_lash |
| 拳击 | boxer_bob_uppercut |
| 升空俯冲 | aerial_strafe_dive / coiled_dragon_ascent |
| 跃起重砸 | seismic_titan_crush |
| 架势射击/张口/尾刺 | orbital_kneel_snipe / jaw_plasma_roar / pincer_stinger_overstrike |
| 突进 | shield_ram_drill / ninja_blink_cross / web_grapple_pounce |
| 站姿运能 | taichi_qi_burst / naga_hypnotic_fangs / immortal_flying_sword |

## 已收集的造型图

本次灰模来自同一源码版本的实际装配网格，不是概念图。每角色两态使用同一相机、尺度与灯光；不同角色的两态合集各自适配取景，四个恐龙的机甲横比则严格共用同一尺度。图中不包含游戏最终材质、Viewport原生动作与落足修正；不能用端点图证明技能、站姿或全过程变形通过实机验收。详见 [生成口径与相机](combat-audit-2026-11-23/README.md)。

![擎天柱与蜘蛛的源网格两态灰模](combat-audit-2026-11-23/source-classic-pairs.webp)

![腕龙、迅猛龙、异特龙、剑龙的源网格两态灰模](combat-audit-2026-11-23/source-jurassic-pairs.webp)

![四个侏罗纪机甲端点同尺度横比](combat-audit-2026-11-23/source-jurassic-compare.webp)

这6个样本的两态轮廓有明显差别，不能认定所有角色都是换皮。腕龙、迅猛龙、异特龙的躯干及肢体可见大量环片叠层，机械结构主次与武器识读需要进一步打磨；剑龙背轮、蜘蛛八足到背矛的方向较清楚。这些是该取景下的灰模观察，不推断其他81角的视觉完成度。

## 逐角色清点

### 经典主战（7）

#### 擎天柱 · Optimus · `optimus`

- 造型登记：重装气囊长头卡车态 → 统帅倒三角剑盾英雄态。移动登记：六轮独立差速重卡巡航。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L155)。
- 注册 R：破空残影·大张一刀闪（`ninja_blink_cross`）；注册 T：星核开胸·破晓神剑裁决（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L105)。
- 现行入口（独立动作）：R：进身挡线；T：右剑开路；O：交臂接棒。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/optimusRoadActions.ts)。
- 规划假设：剑盾统帅：盾压与大幅实剑斩清晰分工；T做胸核启封到重剑裁决，保留重卡冲撞。

#### 大黄蜂 · Bumblebee · `bumblebee`

- 造型登记：低趴宽体氮气超跑态 → 轻量级拳击手摇闪态。移动登记：主动尾翼氮气漂移超跑。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L156)。
- 注册 R：氮气摇闪·蜂刺升龙闪（`boxer_bob_uppercut`）；注册 T：大黄蜂·蜂巢超载电光乱舞（`aerial_strafe_dive`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L147)。
- 现行入口（独立动作）：R：试探换首；T：后手交叉拳；O：起身上勾。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/bumblebeeScoutActions.ts)。
- 规划假设：轻型拳击突击：闪身反拳、短针压制；T以连续拳击和变车回旋收束，区别擎天柱重斩。

#### 飞行太保 · Superion · `superion`

- 造型登记：可变后掠翼超音速战机 → 离地1.5米抱胸浮空统领。移动登记：矢量紫蓝马赫环巡航。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L157)。
- 注册 R：超音速双剑掠袭（`ninja_blink_cross`）；注册 T：苍穹万弹制空齐射（`aerial_strafe_dive`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L189)。
- 现行入口（独立动作）：R：并机锁航迹；T：压高交会；O：交汇让层。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/superionVectorFlight.ts)。
- 规划假设：制空截击：锁定空路与高速机动；T用战机穿云俯冲和交叉炮火，飞行是招式本体。

#### 大力神 · Devastator · `devastator`

- 造型登记：超宽钢履带重工集群态 → 1.8倍宽前倾重锤巨神态。移动登记：钢履带震动挖吊推进。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L158)。
- 注册 R：液压五齿挖斗·裂地风暴抓（`seismic_titan_crush`）；注册 T：狂派重工·涡流吞噬与过肩巨炮湮灭（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L233)。
- 现行入口（独立动作）：R：驻载蓄压；T：实斗压实；O：滚筒压铠。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/devastatorHydraulics.ts)。
- 规划假设：重工攻城：履带扎稳、破甲牵引；T让挖斗、破碎锤或涡旋组成一次明显的攻城爆发。

#### 机械毒蛛 · Arachnid · `spider`

- 造型登记：八足黑金激光蛛丝态 → 踮足高跟八蛛矛妖姬态。移动登记：八足四拍交替潜行步态。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L159)。
- 注册 R：激光蛛丝毒匕袭（`web_grapple_pounce`）；注册 T：八蛛矛魅影天罗杀（`asura_six_arm_lash`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L277)。
- 现行入口（独立动作）：R：两点布丝；T：近口穿刺；O：绞盘改线。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/spiderSilkStance.ts)。
- 规划假设：蛛网控场：八足行走和侧移、立体布网、蛛矛穿刺；T收网束敌并八矛合击。

#### 霸王龙 · Grimlock · `grimlock`

- 造型登记：咆哮电弧机械霸王龙 → 右龙首巨炮非对称霸主。移动登记：双足震地摆尾重踏步态。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L160)。
- 注册 R：钢锁·龙尾旋钳熔岩裂斩（`cleave_whirlwind`）；注册 T：钢锁·右臂暴龙巨首熔核咆哮炮（`jaw_plasma_roar`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L319)。
- 现行入口（独立动作）：R：昂颅邀火；T：实颚／尾钳重击；O：双臂合压。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/grimlockCommandStance.ts)。
- 规划假设：近战压迫：巨颚撕咬、尾部横扫、龙首炮；T将咬合、烈焰与龙首重炮连成终结。

#### 飞天巨龙 · SkyDragon · `skydragon`

- 造型登记：百节金鳞东方神龙态 → 盘龙护体凌空武神态。移动登记：百节正弦云浪踏电游动。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L161)。
- 注册 R：苍穹裂空·双戟御剑风雷引（`coiled_dragon_ascent`）；注册 T：九霄真龙·太极万剑天雷吐息（`coiled_dragon_ascent`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L363)。
- 现行入口（独立动作）：R：展脊读云；T：逐节回鳞；O：合脊回潮。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/skyDragonActions.ts)。
- 规划假设：长躯游龙：盘绕改变攻击线路、龙息贯穿；T让整条龙体参与盘天俯冲与雷霆落点。

### 侏罗纪（10）

#### 苍穹巨颈 · 腕龙 · `j_brachiosaurus`

- 造型登记：前高后低四柱腕龙态 → 单膝驻锄 · 双轨测距机甲。移动登记：四柱有序交替，重心前承。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L163)。
- 注册 R：十字鹰眼测距点射（`orbital_kneel_snipe`）；注册 T：超视距苍穹轨道天罚（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L408)。
- 现行入口（独立动作）：R：落足定线；T：拱颈压线／驻膝定轨；O：双段复测。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/brachiosaurusActions.ts)。
- 规划假设：定点远程炮台：长颈测距、驻膝架炮；T双轨贯穿，保持炮口与后坐的巨大尺度。

#### 裂地剑脊 · 剑龙 · `j_stegosaurus`

- 造型登记：错列骨板·低肩四尾刺 → 双手太刀·十四铰接护轮剑豪。移动登记：对角移步，后弧与换肩两轨。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L164)。
- 注册 R：拔刀斩·一闪赤雷（`ninja_blink_cross`）；注册 T：十四骨板光轮万剑阵（`blade_wheel_storm`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L452)。
- 现行入口（分形态独立动作）：R：抱鞘换肩；T：换肩双引刃；O：骨板三锁。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/stegoForgeActions.ts)。人形 R/T 独立抱鞘/双引刃；兽形 R/T 使用专属尾部轨迹，仍借共享施放管线。
- 规划假设：后弧剑阵：兽态尾刺守后、人形太刀与背板剑阵；T围敌合剑，区别普通地震圈。

#### 铁壁三戟 · 三角龙 · `j_triceratops`

- 造型登记：刨地喷蒸汽三巨角冲锋态 → 40°侧倾·左塔盾右螺旋钻重卫。移动登记：压低三巨角重装冲锋步态。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L165)。
- 注册 R：头盾铁壁野蛮冲撞（`shield_ram_drill`）；注册 T：三戟超频螺旋破城钻（`shield_ram_drill`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L493)。
- 现行入口（独立动作）：R：低鼻拨路；T：择眉截门；O：承盾交钻。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/triceratopsForgeActions.ts)。
- 规划假设：正面破阵：兽态三角冲锋、人形塔盾压进和钻破；T以盾压、锁钻、贯穿形成强终结。

#### 疾风镰爪 · 迅猛龙 · `j_velociraptor`

- 造型登记：低颅长尾 · 抬二趾地行 → 前压反腕 · 双镰机甲。移动登记：外侧两趾承重，内镰收起。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L166)。
- 注册 R：Z字残影双反刃割喉（`ninja_blink_cross`）；注册 T：镰刀趾空翻影杀乱舞（`ninja_blink_cross`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L535)。
- 现行入口（独立动作）：R：错足记线；T：负重镰落／反腕回刃；O：凸刃交换。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/velociraptorActions.ts)。
- 规划假设：高速切入：趾镰与反腕双刃、侧后连续斩；T短快多向处决，特色移动应保留。

#### 怒涛巨帆 · 棘龙 · `j_spinosaurus`

- 造型登记：长吻棘帆 · 深尾两足 → 折帆岸铰 · 双手实体长柄。移动登记：承力舟步 · 换岸与浅深位。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L167)。
- 注册 R：六米分水戟怒涛横扫（`cleave_whirlwind`）；注册 T：死神火翼海皇裂渊斩（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L576)。
- 现行入口（独立动作）：R：张帆定铰；T：弯尾回潮／折柄回压；O：双闸翻潮。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/spinosaurusActions.ts)。
- 规划假设：长兵扫线：帆刃展开、长柄大弧与水线切割；T帆翼蓄能后纵向裂地长斩。

#### 重锤堡垒 · 甲龙 · `j_ankylosaurus`

- 造型登记：低鼻四足 · 接合背甲与双瓣尾槌 → 左楔盾右实槌 · 双足承架。移动登记：落梁蓄压 · 换承向。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L168)。
- 注册 R：擦地流星骨锤横扫（`seismic_titan_crush`）；注册 T：玄武重壳缩地陨星砸（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L617)。
- 现行入口（独立动作）：R：跺脚蓄压；T：回摆骨槌／承架重锤；O：连架双落。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/ankylosaurusActions.ts)。
- 规划假设：防守重击：甲壳挡击与实体尾槌蓄能；T把蓄压转成大幅重槌和冲击传播。

#### 赤霄剑冠 · 无齿翼龙 · `j_pteranodon`

- 造型登记：长指翼膜·后掠骨冠无齿喙 → 右肩叠翼·左弓导弦滑翔。移动登记：跑道起落、滑翔换速与单翼侧滑。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L169)。
- 注册 R：展／收膜配平（`aerial_strafe_dive`）；注册 T：斜降穿锋／弓上流矢（`aerial_strafe_dive`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L659)。
- 现行入口（独立动作）：R：切换翼展/弓翼宽窄；T：斜降穿锋／弓上流矢；O：双段落差。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/pteranodonActions.ts)。R只是切换翼展/导弦状态，T为短斜降/流矢，满能终结另在O。
- 规划假设：滑翔狙击：翼膜控速、人形展开弓翼；T高空拉弓到贯空落矢，R不只开关模式。

#### 幽毒双冠 · 双冠龙 · `j_dilophosaurus`

- 造型登记：双薄冠·颈后机械折片 → 右半面屏·左低扇。移动登记：趾足错阶·双时窗接拍。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L170)。
- 注册 R：亮扇引拍（`blade_wheel_storm`）；注册 T：接拍切扇（`jaw_plasma_roar`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L701)。
- 现行入口（独立动作）：R：亮扇引拍；T：应答分支：先拍同侧夹扇／后拍反侧翻扇；O：双门换手。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/dilophosaurusActions.ts)。T按R后的时间窗口选择snap/cross，并非独立的大型终结技。
- 规划假设：双扇控节奏：折扇遮挡、毒雾或扇刃逼位；T双扇合围，避免只追很窄的应答窗口。

#### 音波号角 · 副栉龙 · `j_parasaurolophus`

- 造型登记：四足宽喙·弯冠导管 → 双靴缓冲·右号管左握架。移动登记：四足换步／双靴承架·开瓣与束瓣。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L171)。
- 注册 R：听管对拍（`orbital_kneel_snipe`）；注册 T：首波应答（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L745)。
- 现行入口（独立动作）：R：听管对拍；T：首波应答；O：换管对位。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/parasaurolophusActions.ts)。
- 规划假设：声波破盾：冠管共振、宽窄声束可选；T定点多级音爆，角冠和胸腔清晰发力。

#### 血角狂猎 · 异特龙 · `j_allosaurus`

- 造型登记：短眉角·宽后颅异特龙 → 低左扣件·右前缘分置架。移动登记：双足短逼近、收口贴壳后反剪。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L172)。
- 注册 R：合口贴壳（`cleave_whirlwind`）；注册 T：贴壳反剪（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L789)。
- 现行入口（独立动作）：R：上颚／扣件合口；T：贴壳反剪；O：收口再反切。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/allosaurusActions.ts)。T的answer入口实际选counter，须看当前扣合机会；最新变形也有分段轨迹，不能归为旧纯插值。
- 规划假设：凶猛拆甲：扣件抓取/颚夹结合双侧刃剪；T保留反剪特色并扩大完整动作叙事。

### 猛兽军团（13）

#### 霜刃巨牙 · 剑齿虎 · `b_sabertooth`

- 造型登记：半米双长剑齿潜行古虎态 → 二天一流弧光双弯刀剑圣。移动登记：压低双肩无声潜行扑杀。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L174)。
- 注册 R：二天一流冰弧十字斩（`ninja_blink_cross`）；注册 T：霜牙绝影双刀乱舞（`blade_wheel_storm`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L832)。
- 现行入口（专属结算＋共享演出）：R：低伏探牙；T：长短霜牙错斩。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L213)。
- 规划假设：双刀交错：长牙转双弯刀，左右交替形成连击；T双刃剪杀，区别迅猛龙突进。

#### 烈焰黑纹 · 猛虎 · `b_tiger`

- 造型登记：圆耳白颊·前掌收爪 → 双靴承地·导轨腕爪。移动登记：贴地换掌·实足移重。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L175)。
- 注册 R：走步移重（`boxer_bob_uppercut`）；注册 T：虎爪借步（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L874)。
- 现行入口（独立动作）：R：走步移重；T：虎爪借步；O：双肩回爪。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/tigerProwlActions.ts)。
- 规划假设：伏低扑杀：前掌、肩背、尾平衡参与大幅扑击；T撕裂连爪，普通攻击可短距接近。

#### 金刚银背 · 机械大猩猩 · `b_chimp`

- 造型登记：低肩长臂·银灰鞍背机械大猩猩 → 过膝承臂·银背重装。移动登记：中指指节受力·对侧脚换承。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L176)。
- 注册 R：扣环交承（`seismic_titan_crush`）；注册 T：对撑回拳（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L914)。
- 现行入口（独立动作）：R：扣环交承；T：对撑回拳；O：两肩换承。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/chimpForgeActions.ts)。
- 规划假设：抓投破阵：长臂格挡、抓举、砸地；T抓取大投掷或双臂重砸，强化重量差。

#### 疾电银牙 · 机械战犬 · `b_wolfdog`

- 造型登记：360°雷达耳背载弹巢军犬 → 单膝跪射·左犬首右导弹特战。移动登记：雷达耳扫描+高速急停侧滑。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L177)。
- 注册 R：侧滑跪射电磁犬首炮（`orbital_kneel_snipe`）；注册 T：雷达全锁蜂群导弹雨（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L954)。
- 现行入口（专属结算＋共享演出）：R：急停雷达扫描；T：犬首校准齐射。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L233)。
- 规划假设：侦察火力：雷达标记和背载弹巢分工；T多目标导弹追猎，避免改为近身通用拳斩。

#### 破城重角 · 重装犀牛 · `b_rhino`

- 造型登记：螺旋犀角喷白雾重装巨犀 → 腰持双六管加特林·钻胸重堡。移动登记：重叠钢甲螺旋角冲锋急刹。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L178)。
- 注册 R：双腰六管加特林火风暴（`orbital_kneel_snipe`）；注册 T：螺旋犀角重装破城冲锋（`shield_ram_drill`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L998)。
- 现行入口（独立动作）：R：犀角挑翼；T：压角贯进；O：驻靴钻进。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/rhinoForgeActions.ts)。
- 规划假设：装甲突破：角挑与盾甲抗冲，人形加特林扫射；T明确选择冲阵或驻堡火力高潮。

#### 玄白宗师 · 铁甲熊猫 · `b_panda`

- 造型登记：圆耳黑眼圈·单掌扣竹四足熊 → 宽斗笠·双掌接竹圆腹宗师。移动登记：四足换步／双靴贴地。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L179)。
- 注册 R：太极云手推山掌（`taichi_qi_burst`）；注册 T：乾坤翠竹阴阳镇世诀（`taichi_qi_burst`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1040)。
- 现行入口（独立动作）：R：借势接竹；T：翻竹回拨；O：两梢轮换。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/pandaForgeActions.ts)。
- 规划假设：借力杖术：竹杖格挡、旋身拨击、持续连打；T完整太极杖阵，站定也要全身发力。

#### 月影长耳 · 机械战兔 · `b_rabbit`

- 造型登记：灵敏长耳Z字闪电弹跳兔 → 1.8米V字兔耳刃·单足飞踢姬。移动登记：长耳微抖+双后腿高频蹬跃。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L180)。
- 注册 R：月影弹簧闪电连环踢（`ninja_blink_cross`）；注册 T：广寒双耳刃骑士陨星踢（`aerial_strafe_dive`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1082)。
- 现行入口（专属结算＋共享演出）：R：长耳侧闪；T：月影落点踢。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L221)。
- 规划假设：跳跃刺客：后腿蹬跃、空中飞踢和落点选择；T垂直连踢，不能禁掉角色核心跳跃。

#### 烈日狮王 · 烈焰雄狮 · `b_lion`

- 造型登记：360°烈日金鬃潜行雄狮态 → 狮首锁胸·烈阳圣剑狮王圣骑。移动登记：三段趾行扑猎+金鬃怒吼。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L181)。
- 注册 R：烈日金鬃·王者十字裂斩（`cleave_whirlwind`）；注册 T：狮王圣剑·黄金日冕咆哮灭（`jaw_plasma_roar`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1467)。
- 现行入口（专属结算＋共享演出）：R：烈鬃引燃；T：胸狮日冕束。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L217)。
- 规划假设：正面威压：鬃圈储能、咆哮击退和爪击；T狮首日冕爆发，区别猛虎背袭。

#### 冰震巨柱 · 重装猛犸象 · `b_elephant`

- 造型登记：多节长鼻弯弧象牙重装猛犸态 → 双耳塔盾·象牙长戟重装泰坦。移动登记：四柱重踏+柔性长鼻扫视。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L182)。
- 注册 R：低鼻挂送（`shield_ram_drill`）；注册 T：塔门截线（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1511)。
- 现行入口（独立动作）：R：低鼻挂送；T：塔门截线；O：双盾楔门。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/elephantForgeActions.ts)。
- 规划假设：重型控场：象牙掀翻、长鼻卷扫和重踏；T前方宽扇冲击，鼻牙须是画面主体。

#### 雷影猎豹 · Blitz-Cheetah · `b_cheetah`

- 造型登记：5.6米弓脊黑斑极速冲刺猎豹态 → 双电光拐刃·矢量推进尾鞭刺客。移动登记：三段弹簧极速冲刺+长尾配重。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L183)。
- 注册 R：音速电拐·Z字残影千斩（`cleave_whirlwind`）；注册 T：雷影瞬闪·双刃过载超音速突刺（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3420)。
- 现行入口（专属结算＋共享演出）：R：弹簧折线掠袭；T：雷影窄道穿截。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L237)。
- 规划假设：高速截击：疾跑侧移、预判拦截；T追猎连转，保留必要奔跑。

#### 裂渊巨鳄 · Dread-Croc · `b_crocodile`

- 造型登记：6.2米双脊骨板锯齿巨颚重鳄态 → 右臂噬渊巨颚拳·鳄尾破城重锤。移动登记：低重心贴地潜行+死亡翻滚巨颚。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L184)。
- 注册 R：死亡翻滚·巨鳄吞噬锁咬（`jaw_plasma_roar`）；注册 T：裂渊重锤·锯尾震地核咬冲击（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3464)。
- 现行入口（独立动作）：R：伏颚咬口；T：错足拖摔；O：交钳锁巷。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/crocodileForgeActions.ts)。
- 规划假设：贴地擒抱：长颚锁定、躯干翻滚；T完整死亡翻滚，不能只剩轻微压掌。

#### 霜冠神鹿 · Frost-Stag · `b_stag`

- 造型登记：2.3米十二叉冰晶分枝鹿角神鹿态 → 十二叉角翼冠·极光冰晶圣骑士。移动登记：修长偶蹄跃林疾奔+冰晶角冠共鸣。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L185)。
- 注册 R：霜冠突刺·极光骑枪三连贯（`cleave_whirlwind`）；注册 T：凛冬圣裁·十二角冠极光冰原炮（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3508)。
- 现行入口（专属结算＋共享演出）：R：角冠刻霜；T：十二角冠极光。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L225)。
- 规划假设：折射标记：鹿角分叉光路与步迹；T分叉棱光收束，区别其他光炮。

#### 疾拳袋鼠 · Striker-Roo · `b_kangaroo`

- 造型登记：短前掌、粗强尾与双后足回弹袋鼠态 → 一靴留地·另一侧液压跟轨回弹。移动登记：慢步前掌与尾架换承；快步双足齐跳。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L186)。
- 注册 R：双簧终结（`boxer_bob_uppercut`）；注册 T：回弹兼容（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3552)。
- 现行入口（独立动作）：R：双簧触底；就绪后再按R改为回弹验击（T兼容）；T：回弹验击；O：双向簧序。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/kangarooImpulse.ts)。
- 规划假设：蹬跃拳脚：尾部支撑、后腿弹射；T完整腾空连踢与回落，特色跳跃应放大。

### 虫蛇飞禽（14）

#### 荒漠狂钳 · 巨型毒蝎 · `b_scorpion`

- 造型登记：锯齿液压巨螯八足毒蝎态 → 低伏双巨钳·过顶毒针魔神。移动登记：巨螯威慑+八足贴地横移。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L188)。
- 注册 R：双螯锯齿液压粉碎夹（`pincer_stinger_overstrike`）；注册 T：过顶毒尾紫电狙击贯杀（`pincer_stinger_overstrike`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1124)。
- 现行入口（独立动作）：R：弧针触探；T：倒弧钉落；O：尾架回弹。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/scorpionForgeActions.ts)。
- 规划假设：夹持处决：双螯固定目标、尾针远上落击；T尾针强穿刺及毒能爆发。

#### 赤甲百足 · 千足蜈蚣 · `b_centipede`

- 造型登记：多节赤黑毒颚百足狂虫态 → S形外露战脊·六臂阿修罗。移动登记：多节S蜿蜒+百足波浪推进。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L189)。
- 注册 R：电磁九节长鞭横扫（`asura_six_arm_lash`）；注册 T：六臂阿修罗猩红镰狱（`asura_six_arm_lash`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1168)。
- 现行入口（专属结算＋共享演出）：R：九节画脊；T：赤甲三节合鞭。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L197)。
- 规划假设：分节围猎：长身体包围、连续足刃扫过；T环缚绞杀，保留多节移动。

#### 幽翠皇冠 · 眼镜王蛇 · `b_cobra`

- 造型登记：立身展开颈兜眼镜王蛇态 → 无足三圈盘蛇·法老蛇皇。移动登记：无足S滑行+颈兜威慑吐信。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L190)。
- 注册 R：双持毒牙淬毒幻影刺（`naga_hypnotic_fangs`）；注册 T：法老蛇皇催眠噬魂吐息（`naga_hypnotic_fangs`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1210)。
- 现行入口（专属结算＋共享演出）：R：展兜架势；T：蛇息撞首分流。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L201)。
- 规划假设：蛇形压制：张颈威慑、双牙近打和曲线毒流；T缠绕后毒核吐息。

#### 声波夜魔 · 暗夜巨蝠 · `b_bat`

- 造型登记：巨耳声呐膜质骨翼巨蝠态 → 离地浮空·哥特伯爵披风态。移动登记：雷达耳定位+倒挂俯冲滑翔。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L191)。
- 注册 R：猩红鬼爪暗紫脉冲弹（`aerial_strafe_dive`）；注册 T：血月伯爵超声波湮灭夜曲（`aerial_strafe_dive`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1254)。
- 现行入口（独立动作）：R：掠过倒钩；T：膜腕反推；O：合幕断续。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/batForgeActions.ts)。
- 规划假设：声呐伏击：耳部锁位、膜翼俯冲与遮蔽；T无声靠近到膜翼合拢重击。

#### 苍金星瞳 · 机械夜枭 · `b_owl`

- 造型登记：集音圆盘270°转首夜枭态 → 拢翼燕尾风衣·270°转首刺客。移动登记：锯齿飞羽静音滑翔+270°转首。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L192)。
- 注册 R：燕尾风衣暴展羽镖雨（`blade_wheel_storm`）；注册 T：苍金星瞳无声暗杀绝阵（`blade_wheel_storm`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1298)。
- 现行入口（专属结算＋共享演出）：R：转首辨声；T：静羽掠击。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L173)。
- 规划假设：弱点刺杀：转首听位、静音突袭；T精确单体处决，区别蝙蝠范围压制。

#### 赛博猎鹰 · CyberFalcon · `cyber_falcon`

- 造型登记：后掠合金飞羽超音速猎鹰态 → 离地1.6米·背后X翼空战态。移动登记：收拢双翼超音速俯冲掠袭。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L193)。
- 注册 R：X翼加力双腕光刀掠斩（`aerial_strafe_dive`）；注册 T：苍穹音爆俯冲X字天翔斩（`aerial_strafe_dive`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1340)。
- 现行入口（独立动作）：R：垂爪掠取；T：双翼分流切；O：测绘尾流。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/falconForgeActions.ts)。
- 规划假设：高速俯冲：收翼加速、展翼急刹和翼刃交剪；T长距离可读俯冲终结。

#### 凌云朱顶 · 丹顶仙鹤 · `b_crane`

- 造型登记：朱砂丹顶竹节长腿仙鹤态 → 70%竹节长腿·单足御剑仙。移动登记：金鸡独立+宽翼凌云仙步。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L194)。
- 注册 R：白金水袖御风飞剑刺（`immortal_flying_sword`）；注册 T：丹顶剑仙万剑归宗诀（`immortal_flying_sword`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1382)。
- 现行入口（专属结算＋共享演出）：R：鹤立定剑印；T：御风落剑。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L205)。
- 规划假设：长腿御剑：单足转势、剑羽远程布点；T飞剑下雨与鹤翼回收。

#### 百眼圣辉 · 琉璃孔雀 · `b_peacock`

- 造型登记：180°翠金百眼开屏琉璃孔雀态 → 百眼圣辉光轮·折叠羽扇仙君。移动登记：孔雀开屏+修长涉水仙步。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L195)。
- 注册 R：翠金开屏·孔雀折扇旋风舞（`blade_wheel_storm`）；注册 T：百眼圣辉·琉璃千羽万剑阵（`immortal_flying_sword`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1593)。
- 现行入口（专属结算＋共享演出）：R：百眼开屏折光；T：三瓣回辉。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L177)。
- 规划假设：反射炮阵：开屏分区蓄能、羽扇返射；T百眼齐放，不能只加一个通用爆圈。

#### 翠刃螳螂 · Mantis-Blade · `i_mantis`

- 造型登记：锯齿捕食镰刀叶脉翠绿螳螂态 → 双持翡翠斩镰·疾风忍者刺客。移动登记：拟叶晃动伏击+三脚潜行突袭。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L196)。
- 注册 R：翡翠斩镰·瞬影十字断（`ninja_blink_cross`）；注册 T：螳螂剑圣·翡翠千镰风暴阵（`blade_wheel_storm`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2074)。
- 现行入口（专属结算＋共享演出）：R：叶影双镰划痕；T：翠刃交锋合镰。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L185)。
- 规划假设：蓄势一击：拟叶隐蔽、镰臂高速闭合；T明确单体断斩，区别双刀多连击。

#### 独角仙皇 · Hercules-Beetle · `i_beetle`

- 造型登记：2.4米黄金双角绿金鞘翅巨甲虫 → 双鞘穹顶肩盾·独角将军重堡。移动登记：六足棘刺重甲推土+巨角挑击。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L197)。
- 注册 R：黄金独角·破城顶挑冲锋（`shield_ram_drill`）；注册 T：独角仙皇·玄金鞘盾裂地震（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2116)。
- 现行入口（专属结算＋共享演出）：R：黄金独角顶挑；T：玄金双鞘震道。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L189)。
- 规划假设：角力破防：双角上挑、鞘翅盾承压；T巨角托举摔落或甲壳冲阵。

#### 苍翼蜻蜓 · Mach-Dragonfly · `i_dragonfly`

- 造型登记：6.8米四片脉络纱翼长尾巨蜻蜓 → 背部四翼X阵·高空拦截女武神。移动登记：前后翼反相高频悬停+音速掠空。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L198)。
- 注册 R：苍翼X阵·超音速针枪掠袭（`aerial_strafe_dive`）；注册 T：苍穹复眼·音爆四翼轨道炮（`aerial_strafe_dive`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2158)。
- 现行入口（独立动作）：R：复眼量交点；T：六足迎截；O：渐深卡针。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/dragonflyForgeActions.ts)。
- 规划假设：悬停拦截：四翼急停急转、空中点杀；T多次折返拦截，特色飞行应充分使用。

#### 雷霆虎头蜂 · Hornet-Stinger · `i_hornet`

- 造型登记：黑黄警示条纹弯腹毒针虎头蜂 → 后掠高频蜂翼·浮空毒刺枪骑。移动登记：超频振翅高空悬停+毒刺俯冲。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L199)。
- 注册 R：雷霆蜂刺·高频毒针连射（`aerial_strafe_dive`）；注册 T：虎头蜂王·黄金雷暴蜂群刺（`aerial_strafe_dive`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2202)。
- 现行入口（专属结算＋共享演出）：R：蜂刺定向针；T：低掠追针。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L193)。
- 规划假设：突刺毒伤：腹针锁定、快速进出；T串刺追杀，区别蜻蜓悬停控制。

#### 幻彩闪蝶 · Morpho-Phantom · `i_butterfly`

- 造型登记：6.6米四瓣蓝紫琉璃巨闪蝶态 → 琉璃曼陀罗蝶翼·幻彩空穹女皇。移动登记：巨翼舒缓深扇+高空气流浮翔。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L200)。
- 注册 R：蓝闪鳞粉·幻彩蝶翼风刃（`immortal_flying_sword`）；注册 T：幻彩蝶皇·星穹琉璃曼陀罗（`immortal_flying_sword`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2246)。
- 现行入口（专属结算＋共享演出）：R：琉璃翼粉定阵；T：四瓣曼陀罗落辉。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L161)。
- 规划假设：区域幻术：翼粉布置、范围引爆与遮蔽；T大翼展开形成多区连锁。

#### 幻影变色龙 · Mirage-Chameleon · `b_chameleon`

- 造型登记：高冠360°独立炮塔目螺旋卷尾变色龙 → 激光弹射舌鞭·螺旋盾折光狙击手。移动登记：对指钳足潜行+炮塔双目独立扫视。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L201)。
- 注册 R：双目窥势（`asura_six_arm_lash`）；注册 T：弹舌截瞬（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3574)。
- 现行入口（独立动作）：R：双目窥势；T：弹舌截瞬；O：双镜折角。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/chameleonForgeActions.ts)。
- 规划假设：隐匿狙击：独立双目、舌鞭牵引和折光；T隐身锁定后长舌/狙击连击。

### 深海海洋（12）

#### 沧溟巨鲲 · 深海巨鲸 · `b_whale`

- 造型登记：喷水气柱水平尾鳍深海巨鲸态 → 穹顶重胸盾·潜水钟重锤泰坦。移动登记：水平尾鳍上下拍水+深潜声呐。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L204)。
- 注册 R：双臂深水重锤震海击（`seismic_titan_crush`）；注册 T：沧溟巨鲲跃水海啸灭（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1424)。
- 现行入口（专属结算＋共享演出）：R：环扫声呐；T：回声潮推。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L293)。
- 规划假设：大范围震荡：鲸尾、喷水与声呐；T巨躯翻涌海啸或强声波，保持鲸体尺度。

#### 噬渊狂齿 · 深渊巨齿鲨 · `b_shark`

- 造型登记：流线鱼雷背鳍锯齿巨鲨态 → 右臂鲨颚咬合拳·背鳍锯刃狂战。移动登记：新月尾鳍推进+噬渊巡航。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L205)。
- 注册 R：右臂鲨颚·破浪锯齿狂噬冲（`ninja_blink_cross`）；注册 T：噬渊巨齿·血海狂鲨旋涡绞（`coiled_dragon_ascent`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1551)。
- 现行入口（独立动作）：R：鲨齿留痕；T：潜回剪颚；O：双鳃逆流闸。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/sharkForgeActions.ts)。
- 规划假设：单体猎杀：尾鳍推进、追踪咬合；T高速回旋吞咬，水下追逐是身份。

#### 深渊触皇 · 巨型章鱼 · `m_octopus`

- 造型登记：低伏外套膜 · 八腕探抓 → 无腿斜腕海皇 · 蓄压壳。移动登记：斜对腕撑底 / 虹吸巡游。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L206)。
- 注册 R：八腕高压·幽蓝涡流鞭狱（`asura_six_arm_lash`）；注册 T：深渊触皇·克苏鲁海渊大漩涡（`coiled_dragon_ascent`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1636)。
- 现行入口（分形态独立动作）：R：探腕牵引／斜腕渡流；T：回腕抱合／斜臂接手；O：双虹吸转流。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/octopusForgeActions.ts)。海底演练 R/T 使用独立触腕/钳部动作与结算；借共享施放管线，非普通模板直接播放。
- 规划假设：多腕控制：触腕抓取、虹吸位移与区域束缚；T八腕封锁合击，保留无腿轮廓。

#### 沧穹魔鬼 · 巨型蝠鲼 · `m_mantaray`

- 造型登记：7.6米菱形胸鳍滑翔魔鬼鱼态 → 沧穹水翼巨翅·浮空女武神。移动登记：宽大胸鳍波浪滑翔+尾鞭稳定。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L207)。
- 注册 R：沧穹水翼·超空泡音速掠斩（`aerial_strafe_dive`）；注册 T：沧穹女武神·深海流星水翼穿刺（`aerial_strafe_dive`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1680)。
- 现行入口（专属结算＋共享演出）：R：空泡水翼留痕；T：双翼交汇穿流。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L165)。
- 规划假设：水翼扫掠：双鳍滑翔建立涡流路径；T折返水翼交叉斩，区别猎鹰直线俯冲。

#### 霸海铁螯 · 深海帝王蟹 · `m_crab`

- 造型登记：宽甲六足 · 左剪导向、右螯换手 → 四足堡垒 · 双侧成缝、护盾蓄压。移动登记：分组侧移与制动；承重后才能出螯。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L208)。
- 注册 R：霸海铁螯·液压双钳裂地夹（`pincer_stinger_overstrike`）；注册 T：深海帝王·万钧高压沸渊震（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1724)。
- 现行入口（分形态独立动作）：R：铁螯蓄压；T：裂渊高压合缝；O：多足拒马。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/crabForgeActions.ts)。海底演练 R/T 使用独立触腕/钳部动作与结算；借共享施放管线，非普通模板直接播放。
- 规划假设：侧向堡垒：蟹行与左右螯不对称夹击；T大螯破盾合钳，保留侧向行动。

#### 龙宫海马 · 翠麟海龙 · `m_seahorse`

- 造型登记：直立S颈螺旋卷尾翠麟海马态 → 翠叶背鳍披风·珊瑚螺旋枪骑。移动登记：高频扇动背鳍悬游+螺旋尾平衡。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L209)。
- 注册 R：翠麟枪骑·螺旋水柱连环突（`shield_ram_drill`）；注册 T：龙宫海龙·翠羽万泉御枪阵（`immortal_flying_sword`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1766)。
- 现行入口（共享演出＋泛用伤害）：R：翠麟枪骑·螺旋水柱连环突；T：龙宫海龙·翠羽万泉御枪阵。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：定向枪骑：卷尾定位和珊瑚枪蓄射；T螺旋水枪钻透直线目标。

#### 幽渊灯魔 · 深海鮟鱇 · `m_anglerfish`

- 造型登记：荧光钓竿诱饵针牙巨颚鮟鱇态 → 过顶提灯信标·吞渊巨颚狂战。移动登记：摇曳荧光诱饵潜伏+巨颚突袭。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L210)。
- 注册 R：幽渊提灯·暗流针牙噬渊斩（`ninja_blink_cross`）；注册 T：深渊灯魔·极昼诱光灭世吞（`jaw_plasma_roar`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1810)。
- 现行入口（共享演出＋泛用伤害）：R：幽渊提灯·暗流针牙噬渊斩；T：深渊灯魔·极昼诱光灭世吞。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：诱饵吞噬：提灯诱引、巨颚拦截；T灯灭到巨口爆发，强调伏击节奏。

#### 深渊水母 · Abyssal-Medusa · `m_jellyfish`

- 造型登记：分瓣脉缩伞盖、口腕与长丝 → 海渊神谕·无腿裙架和交袖。移动登记：伞盖脉动收缩浮潜+光带飘曳。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L211)。
- 注册 R：荧光水母·百丝雷网涟漪舞（`asura_six_arm_lash`）；注册 T：海渊神谕·极光水母星穹爆（`aerial_strafe_dive`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1854)。
- 现行入口（独立动作）：R：腹环读流；T：双帘裁流；O：双阶送返。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/jellyfishForgeActions.ts)。
- 规划假设：持续区域控制：伞盖脉冲、长丝雷网；T广域伞盖放电与触丝收束。

#### 螺旋鹦鹉螺 · Nautilus-Prime · `m_nautilus`

- 造型登记：对数螺旋珍珠母气室触丝螺态 → 双肩螺旋螺壳涡轮盾·百夫长。移动登记：气室压载俯仰喷流+九十触丝波。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L212)。
- 注册 R：黄金螺盾·对数螺旋钻突刺（`shield_ram_drill`）；注册 T：深海压载·斐波那契巨螺炮（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1898)。
- 现行入口（共享演出＋泛用伤害）：R：黄金螺盾·对数螺旋钻突刺；T：深海压载·斐波那契巨螺炮。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：壳体防反：气室压载、螺壳旋盾；T旋涡炮或壳体冲击，造型需读出螺旋。

#### 深海虎鲸 · Leviathan-Orca · `m_orca`

- 造型登记：黑曜白斑1.55米高背鳍虎鲸态 → 镰刀背鳍破浪巨刃·黑白统帅。移动登记：新月尾叶高速纵跃+水翼压弯。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L213)。
- 注册 R：虎鲸破浪·镰刀背鳍斩浪击（`cleave_whirlwind`）；注册 T：极地虎鲸·断海冰潮掠食斩（`aerial_strafe_dive`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1942)。
- 现行入口（共享演出＋泛用伤害）：R：虎鲸破浪·镰刀背鳍斩浪击；T：极地虎鲸·断海冰潮掠食斩。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：高速重刃：背鳍刀与破浪回转；T连跃斩击，区别巨鲸的缓慢范围震荡。

#### 深渊大王乌贼 · Kraken-Squid · `m_squid`

- 造型登记：7.4米鱼雷胴体菱翼捕食锤态 → 双持深渊鱼叉长枪·枪骑猎手。移动登记：高压鱼雷喷流+双捕食触腕鞭击。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L214)。
- 注册 R：鱼雷喷流·双鱼叉破渊突袭（`ninja_blink_cross`）；注册 T：大王乌贼·赤渊十腕绞杀阵（`blade_wheel_storm`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L1986)。
- 现行入口（共享演出＋泛用伤害）：R：鱼雷喷流·双鱼叉破渊突袭；T：大王乌贼·赤渊十腕绞杀阵。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：远距擒杀：双捕食触腕伸出抓取、鱼叉追击；T拉回并贯穿，区别章鱼八腕控场。

#### 深海电鳗皇 · Voltaic-Eel · `m_eel`

- 造型登记：7.2米贯脊荧光背鳍高压电鳗态 → 无腿双层盘蛇尾座·雷蛇电皇。移动登记：多波段鳗形蜿蜒潜游+丝带鳍波。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L215)。
- 注册 R：深渊雷蛇·十万伏特电弧鞭（`coiled_dragon_ascent`）；注册 T：电鳗雷皇·渊海特斯拉灭世域（`jaw_plasma_roar`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2030)。
- 现行入口（共享演出＋泛用伤害）：R：深渊雷蛇·十万伏特电弧鞭；T：电鳗雷皇·渊海特斯拉灭世域。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：曲线电域：蛇形游动铺电链；T盘尾蓄电后放出持续电场。

### 山海神兽（5）

#### 焚天朱雀 · Vermilion Bird · `sh_zhuque`

- 造型登记：南方赤鸟 · 五翎悬翼态 → 赤甲翎将 · 背翼承架与左腕灯剑。移动登记：双翼交替下拍与真翎回势。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L218)。
- 注册 R：振翎入拍（`aerial_strafe_dive`）；注册 T：回翎过界（`aerial_strafe_dive`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2291)。
- 现行入口（独立动作）：R：振翎入拍；T：回翎过界；O：南宫双返。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/zhuqueActions.ts)。
- 规划假设：火羽循环：振翅发出火羽、羽刃回收；T浴火展翼后整屏可读的凤羽落击。

#### 镇岳玄武 · Black-Tortoise · `sh_xuanwu`

- 造型登记：八卦青铜穹顶龟甲盘蛇神兽态 → 双盾统帅·玄武蛇矛擎天身形。移动登记：重装龟柱震地迈步+灵蛇护顶。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L219)。
- 注册 R：镇岳玄盾·蛇矛破阵（`shield_ram_drill`）；注册 T：北冥玄武·玄冥镇岳大阵（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2317)。
- 现行入口（共享演出＋泛用伤害）：R：镇岳玄盾·蛇矛破阵；T：北冥玄武·玄冥镇岳大阵。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：巨盾阵地：龟甲覆盖与蛇矛牵制；T玄武结界承压再反震。

#### 苍穹青龙 · Azure-Dragon · `sh_qinglong`

- 造型登记：11.2米鹿角长须腾云东方青龙态 → 龙鳞仙带·青龙偃月刀统帅身形。移动登记：3D游龙连贯波涌+长须云尾舒展。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L220)。
- 注册 R：苍穹御电·青龙偃月斩（`coiled_dragon_ascent`）；注册 T：东海青龙·九霄雷龙降世（`coiled_dragon_ascent`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2361)。
- 现行入口（共享演出＋泛用伤害）：R：苍穹御电·青龙偃月斩；T：东海青龙·九霄雷龙降世。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：长兵雷击：长躯盘游、人形偃月大刀；T游龙带刀雷斩，区别SkyDragon纯龙息。

#### 庚金白虎 · White-Tiger · `sh_baihu`

- 造型登记：银钛黑纹三段趾行庚金白虎态 → 风翼统帅·庚金虎啸擎天身形。移动登记：疾风伏击潜行扑杀+钢尾鞭扫。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L221)。
- 注册 R：庚金裂空·白虎瞬影斩（`ninja_blink_cross`）；注册 T：西极白虎·庚金杀伐风暴（`cleave_whirlwind`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2405)。
- 现行入口（共享演出＋泛用伤害）：R：庚金裂空·白虎瞬影斩；T：西极白虎·庚金杀伐风暴。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：风刃猎杀：虎爪近战、风翼补位；T风刃围杀，区别普通虎的贴身撕咬。

#### 八岐大蛇 · Yamata-Orochi · `sh_yamata`

- 造型登记：八首十六赤瞳盘踞黑曜巨蛇态 → 八岐魔环·天丛云剑擎天身形。移动登记：八首协同蛇行威慑+毒雾压阵。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L222)。
- 注册 R：八岐蛇环·天丛云裂斩（`cleave_whirlwind`）；注册 T：八岐大蛇·八首猩红灭世炮（`jaw_plasma_roar`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2449)。
- 现行入口（共享演出＋泛用伤害）：R：八岐蛇环·天丛云裂斩；T：八岐大蛇·八首猩红灭世炮。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：多头多线：八首独立吐息和夹击；T八道攻击汇合，身体多头必须参与动作。

### 奇械传奇（5）

#### 冥界胡狼 · Cyber-Anubis · `v_anubis`

- 造型登记：黑曜鎏金烈阳胡狼狮身神兽态 → 法老双耳·黄金安卡巨环冥神。移动登记：法老神兽无声潜行+太阳轮浮空。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L225)。
- 注册 R：冥界天平·安卡旋戟斩（`cleave_whirlwind`）；注册 T：太阳神裁决·冥界金字塔光柱（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2493)。
- 现行入口（共享演出＋泛用伤害）：R：冥界天平·安卡旋戟斩；T：太阳神裁决·冥界金字塔光柱。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：审判控制：安卡环拘束、胡狼追踪；T天秤/太阳轮裁决，主作用为束缚后爆发。

#### 炽天使 · Chrono-Valkyrie · `v_valkyrie`

- 造型登记：六翼星环浑天仪天马神机态 → 六翼女武神·三层旋转星轨圣枪。移动登记：高空六翼神圣滑翔+浑天仪自转。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L226)。
- 注册 R：浑天星轨·六翼螺旋突刺（`aerial_strafe_dive`）；注册 T：炽天圣光·星环审判长枪（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2537)。
- 现行入口（共享演出＋泛用伤害）：R：浑天星轨·六翼螺旋突刺；T：炽天圣光·星环审判长枪。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：六翼炮枪：独立翼组控位、星轨蓄射；T六翼环阵贯穿，避免普通起飞通用射线。

#### 蒸汽巨擘 · Steam-Goliath · `v_locomotive`

- 造型登记：维多利亚赤铜锅炉重装蒸汽列车 → 双高烟囱·旋转黄铜飞轮打桩重坦。移动登记：六组耦合黄铜巨轮重轨蒸汽推进。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L227)。
- 注册 R：高压蒸汽·赤铜打桩重砸（`seismic_titan_crush`）；注册 T：满压锅炉·铁道熔炉超载炮（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2581)。
- 现行入口（共享演出＋泛用伤害）：R：高压蒸汽·赤铜打桩重砸；T：满压锅炉·铁道熔炉超载炮。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：重轨冲锋：车轮加压、打桩重锤；T蒸汽过载冲阵，移动长短围绕制动取舍。

#### 绯红鬼武 · Oni-Shogun · `v_samurai`

- 造型登记：赤备鎏金大铠战马铁骑态 → 黄金大月牙兜·双靠背战旗村正太刀。移动登记：战国铁骑重蹄疾驰+双战旗猎猎。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L228)。
- 注册 R：赤备一闪·村正三段居合（`cleave_whirlwind`）；注册 T：天魔鬼武·绯红月牙百斩阵（`cleave_whirlwind`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2625)。
- 现行入口（共享演出＋泛用伤害）：R：赤备一闪·村正三段居合；T：天魔鬼武·绯红月牙百斩阵。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：居合决斗：刀鞘蓄势、一步拔刀；T静止到一瞬斩断，区别所有角色跑跳旋转。

#### 地狱三头犬 · Hell-Cerberus · `v_cerberus`

- 造型登记：炼狱三首黑曜熔岩铁链恶犬态 → 双犬首肩铠·炼狱铁链双叉巨剑。移动登记：三首协同咆哮扑猎+熔岩棘尾横扫。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L229)。
- 注册 R：炼狱锁链·双叉熔岩裂斩（`cleave_whirlwind`）；注册 T：地狱三首·熔核狱炎吐息炮（`jaw_plasma_roar`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2669)。
- 现行入口（共享演出＋泛用伤害）：R：炼狱锁链·双叉熔岩裂斩；T：地狱三首·熔核狱炎吐息炮。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：多首撕咬：三首分向威胁、铁链牵回；T三首烈焰合击。

### 异星奇点（6）

#### 四维奇点 · 布鲁顿体 · `x_bullton`

- 造型登记：红蓝双极多孔异次元浮空陨石态 → 5米四维超立方体·18门波动号角奇点。移动登记：静滞观测 · 18门号角脉冲伸缩+引力环顿转。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L232)。
- 注册 R：四维折跃·布鲁顿空间错乱波（`taichi_qi_burst`）；注册 T：超立方奇点·四维因果崩塌域（`coiled_dragon_ascent`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2714)。
- 现行入口（共享演出＋泛用伤害）：R：四维折跃·布鲁顿空间错乱波；T：超立方奇点·四维因果崩塌域。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：空间扰动：孔道发射与位置重排；T明确空间压缩区，保留非人形静滞身份。

#### 棱镜使徒 · 雷米尔圣晶 · `x_prismax`

- 造型登记：绝对镜面正八面体悬空高维圣晶态 → 八瓣分形折纸星莲·三螺旋粒子炮阵。移动登记：静滞观测 · 几何顿停开合+三螺旋急旋。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L233)。
- 注册 R：八瓣折纸·高能几何棱镜切（`immortal_flying_sword`）；注册 T：雷米尔圣晶·超荷加粒子贯穿炮（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2758)。
- 现行入口（共享演出＋泛用伤害）：R：八瓣折纸·高能几何棱镜切；T：雷米尔圣晶·超荷加粒子贯穿炮。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：折射几何炮：面片转向建立射线；T多面折射聚焦，避免套人形手臂挥动。

#### 无限拟态 · 艾芙圣器 · `x_if_chimera`

- 造型登记：无垢瓷白鎏金调音环沉睡圣卵态 → 24管圣殿管风琴·天穹竖琴共鸣神龛。移动登记：静滞观测 · 24音管共鸣波+竖琴微颤。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L234)。
- 注册 R：十四弦共鸣·大教堂管风琴震波（`taichi_qi_burst`）；注册 T：艾芙第四形态·无限因果回响交响（`immortal_flying_sword`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2802)。
- 现行入口（共享演出＋泛用伤害）：R：十四弦共鸣·大教堂管风琴震波；T：艾芙第四形态·无限因果回响交响。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：共振反制：音管接收与反放攻击；T全管齐鸣，建立清晰声音阶段。

#### 逆重力菌伞 · 深空水母树 · `x_mycelium`

- 造型登记：深空拖曳十须发光孢子彗星囊态 → 朝天吸星白骨根·倒悬孢子灯笼巨伞。移动登记：静滞观测 · 菌伞双拍心悸搏动+逆根蠕动。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L235)。
- 注册 R：逆重天根·深空荧光孢子潮（`asura_six_arm_lash`）；注册 T：反重力水母树·星穹倒悬生态域（`aerial_strafe_dive`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2846)。
- 现行入口（共享演出＋泛用伤害）：R：逆重天根·深空荧光孢子潮；T：反重力水母树·星穹倒悬生态域。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：孢子控制：根须牵制、孢子区扩张；T孢子连爆，以伞盖和根须运动为主。

#### 莫比乌斯环兽 · 克莱因引擎 · `x_mobius`

- 造型登记：单面8字扭曲磁浮莫比乌斯轨道态 → 三轴正交戴森星环·捕获恒星奇点笼。移动登记：静滞观测 · 三轴无理数进动+浮塔脉动。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L236)。
- 注册 R：克莱因拓扑·三轴戴森引力剪（`blade_wheel_storm`）；注册 T：戴森奇点笼·微型恒星超新星泄流（`coiled_dragon_ascent`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2890)。
- 现行入口（共享演出＋泛用伤害）：R：克莱因拓扑·三轴戴森引力剪；T：戴森奇点笼·微型恒星超新星泄流。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：环轨射击：三轴转环改变射路；T闭合轨道囚笼，不能只换一条光束颜色。

#### 邪神螺穹 · 加坦杰厄古神 · `x_gatanozoa`

- 造型登记：古青铜对数螺旋巨螺装甲移动堡垒 → 直立巨螺穹顶·八触手+倒悬逆生邪神首。移动登记：静滞观测 · 巨螺凝固+倒首突跳凝视+八须蠕动。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L237)。
- 注册 R：邪神倒首·八腕黑雾镰钳绞（`pincer_stinger_overstrike`）；注册 T：加坦杰厄·倒悬邪眸贯通黑光（`jaw_plasma_roar`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2934)。
- 现行入口（共享演出＋泛用伤害）：R：邪神倒首·八腕黑雾镰钳绞；T：加坦杰厄·倒悬邪眸贯通黑光。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：暗潮堡垒：壳体抗压、触须多向压制；T螺穹张开释放暗潮。

### 克苏鲁古神（5）

#### 拉莱耶之主 · 克苏鲁圣像 · `c_cthulhu`

- 造型登记：非欧倾斜拉莱耶翠玉沉渊石碑·休眠石须态 → 8.2米破败蝠龙巨翼·六瞳章鱼首·十二须盘蛇身。移动登记：静滞观测 · 深海双拍心悸+十二须无理数蠕动。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L240)。
- 注册 R：拉莱耶噩梦·十二须深渊绞杀（`pincer_stinger_overstrike`）；注册 T：群星归位·拉莱耶非欧狂潮（`jaw_plasma_roar`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L2979)。
- 现行入口（共享演出＋泛用伤害）：R：拉莱耶噩梦·十二须深渊绞杀；T：群星归位·拉莱耶非欧狂潮。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：压迫控场：龙翼、触须和沉渊领域；T巨翼张开与触须合围，非人形关节主导。

#### 万物归一 · 犹格索托斯 · `c_yog_sothoth`

- 造型登记：银之钥古铜高维星门·虚空漩涡圣拱态 → 十三连体虹彩全知球体·三环黄铜星盘突触阵。移动登记：静滞观测 · 十三球定格跳变+星盘顿停反旋。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L241)。
- 注册 R：银之钥启·三轴星盘时空裂隙（`taichi_qi_burst`）；注册 T：万物归一·门之钥全知湮灭（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3023)。
- 现行入口（共享演出＋泛用伤害）：R：银之钥启·三轴星盘时空裂隙；T：万物归一·门之钥全知湮灭。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：门户炮阵：球体与门环组成多向攻击；T门户齐开形成可避让的空间裁决。

#### 黄衣之王 · 哈斯塔圣帷 · `c_hastur`

- 造型登记：卡尔克萨苍白遗匣·三臂悬浮黄印祭坛态 → 无面黑渊兜帽·九尖金冠·十四飘带黄袍与6.6米黄印光轮。移动登记：静滞观测 · 兜帽死寂+碎袍逆风翻涌+黄印顿跳。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L242)。
- 注册 R：苍白碎帛·卡尔克萨黄袍绞帷（`asura_six_arm_lash`）；注册 T：黄印显现·不可名状苍星降临（`coiled_dragon_ascent`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3067)。
- 现行入口（共享演出＋泛用伤害）：R：苍白碎帛·卡尔克萨黄袍绞帷；T：黄印显现·不可名状苍星降临。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：披风遮蔽：飘带束缚与黄印持续作用；T光轮落印，保持恐怖停顿节奏。

#### 盲目痴愚 · 阿撒托斯核 · `c_azathoth`

- 造型登记：黑曜猩红宇宙原初裂茧·六柱白骨笛阵态 → 沸腾核能混沌球核·四张獠牙巨口·十六触须与六外神乐手。移动登记：静滞观测 · 异律核爆双搏+四口错拍咬合+笛手顿步。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L243)。
- 注册 R：外神骨笛·盲目混沌十六须狂潮（`blade_wheel_storm`）；注册 T：原初核爆·盲目痴愚宇宙苏醒（`jaw_plasma_roar`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3111)。
- 现行入口（共享演出＋泛用伤害）：R：外神骨笛·盲目混沌十六须狂潮；T：原初核爆·盲目痴愚宇宙苏醒。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：混沌核心：口器脉冲、核球蓄势；T一次强核震，不套普通砸地。

#### 血舌伏行 · 奈亚拉托提普 · `c_nyarlathotep`

- 造型登记：黑法老黑曜鎏金浮空金字塔石棺态 → 无首4.2米锯齿猩红血舌·三足120°异形长肢·裂胸独目。移动登记：静滞观测 · 三足死寂驻立+裂胸独目扫视+血舌骤甩。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L244)。
- 注册 R：血舌鞭笞·三足伏行黑法老镰斩（`naga_hypnotic_fangs`）；注册 T：伏行混沌·千面无首裂胸猩红吼（`jaw_plasma_roar`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3155)。
- 现行入口（共享演出＋泛用伤害）：R：血舌鞭笞·三足伏行黑法老镰斩；T：伏行混沌·千面无首裂胸猩红吼。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：异肢突袭：三足改变支点、血舌长距离抽击；T异肢封锁后的舌矛穿刺。

### 反常识异物（5）

#### 零号档案 · 内翻空腔体 · `p_insideout`

- 造型登记：十八层紧压黑曜象牙岩层棱柱·幽蓝垂直裂隙态 → MRI错位剪切负体积模具·空气空腔悬空无接触内骨。移动登记：静滞观测 · 十八切片反相停顿滑移+负骨逆心悸。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L247)。
- 注册 R：负体积剪切·十八断层空腔碾压（`taichi_qi_burst`）；注册 T：内外翻转·零号空腔虚无坍缩（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3200)。
- 现行入口（共享演出＋泛用伤害）：R：负体积剪切·十八断层空腔碾压；T：内外翻转·零号空腔虚无坍缩。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：切片空间：层片错位压缩区域；T内翻挤压，用切片动作取代人形拳脚。

#### 零号档案 · 重力折梯笼 · `p_escher_stair`

- 造型登记：悬空倾斜二维建筑折痕菱形蓝图板态 → 四向正交重力彭罗斯闭环楼梯·二十四矛盾重力钟摆。移动登记：静滞观测 · 阶梯凝固+隐形脚步环传+24铅垂四向摆。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L248)。
- 注册 R：四向倒悬·彭罗斯矛盾重力摆荡（`blade_wheel_storm`）；注册 T：无尽阶梯·非欧重力闭环审判（`coiled_dragon_ascent`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3244)。
- 现行入口（共享演出＋泛用伤害）：R：四向倒悬·彭罗斯矛盾重力摆荡；T：无尽阶梯·非欧重力闭环审判。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：重力路径：阶梯引导和重力错向；T封闭环路触发重力崩塌。

#### 零号档案 · 五重时滞体 · `p_chronos_echo`

- 造型登记：零秒折叠垂直日晷指针·五时层同心圆盘态 → 过去两秒至未来两秒五重残影并存·黄金因果弦螺旋。移动登记：静滞观测 · 0.5s因果迟滞跳帧+断盘进三退一。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L249)。
- 注册 R：因果提前·五重时滞序贯合击（`ninja_blink_cross`）；注册 T：时间折叠·零秒因果弦贯穿（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3288)。
- 现行入口（共享演出＋泛用伤害）：R：因果提前·五重时滞序贯合击；T：时间折叠·零秒因果弦贯穿。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：时间连击：前后时间层延迟命中；T多时刻同点收束，不能仅改残影颜色。

#### 零号档案 · 反重力液铃 · `p_liquid_chime`

- 造型登记：倒置U形黑铬巨型音叉·隙间悬空水银球态 → 无躯干中空四层克拉尼驻波壳·十八新月铃与逆坠液滴。移动登记：静滞观测 · 克拉尼驻波僵停颤振+水银珠逆升。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L250)。
- 注册 R：克拉尼谐振·十八新月逆坠音浪（`asura_six_arm_lash`）；注册 T：天空倒雨·反重力液铃天穹交响（`jaw_plasma_roar`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3332)。
- 现行入口（共享演出＋泛用伤害）：R：克拉尼谐振·十八新月逆坠音浪；T：天空倒雨·反重力液铃天穹交响。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：驻波领域：液滴与音叉产生不同驻波区；T共振破裂，保持悬浮静态。

#### 零号档案 · 剪纸错维体 · `p_paper_tesseract`

- 造型登记：单尖角违重力平衡十二层绯红象牙折纸牌堆态 → 十二翼手风琴交叉帽自穿折纸花·八枚离体超维顶针。移动登记：静滞观测 · 折纸扇穿体折停呼吸+八顶针同步骤转。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L251)。
- 注册 R：交叉帽折刃·三轴自穿剪纸风暴（`cleave_whirlwind`）；注册 T：零厚降维·克莱因剪纸终局展开（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3376)。
- 现行入口（共享演出＋泛用伤害）：R：交叉帽折刃·三轴自穿剪纸风暴；T：零厚降维·克莱因剪纸终局展开。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：折纸切割：翼片折叠改变攻击平面；T展开错维切面，明确几何攻击边界。

### 恐怖禁区（5）

#### 倒折蜘蛛女 · Inverted Bridge-Walker · `h_spider_bridge`

- 造型登记：腰椎反折下腰倒爬·180°倒吊裂颌凝视黑发垂地态 → 5.1米枯瘦裂胸噬口女鬼·90°断颈死盯与拖地血爪。移动登记：静滞观测 · 32Hz抽帧断颈颤抖+下颌骤脱臼尖啸。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L254)。
- 注册 R：断颈倒爬·反关节鬼爪撕袭（`web_grapple_pounce`）；注册 T：裂胸噬口·午夜怨灵脱臼尖啸（`jaw_plasma_roar`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3615)。
- 现行入口（共享演出＋泛用伤害）：R：断颈倒爬·反关节鬼爪撕袭；T：裂胸噬口·午夜怨灵脱臼尖啸。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：反折突袭：倒爬机动、长肢突然抓击；T从反折到伸展的可读恐怖袭击。

#### 裂胸骨笼 · Hollow Rib-Maw · `h_ribcage_maw`

- 造型登记：28根惨白人肋巨笼·六只枯手破骨抓出+血筋倒吊头骨 → 140°暴裂捕兽夹骨颚·内藏36只血丝凝视瞳群。移动登记：静滞观测 · 肋笼慢张窒息死停+捕兽夹暴合咬噬。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L255)。
- 注册 R：六手破肋·枯爪锁喉拖拽（`asura_six_arm_lash`）；注册 T：骨笼捕兽夹·三十六瞳血颌暴噬（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3659)。
- 现行入口（共享演出＋泛用伤害）：R：六手破肋·枯爪锁喉拖拽；T：骨笼捕兽夹·三十六瞳血颌暴噬。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：骨笼吞夹：肋笼展开拦截、捕兽夹巨口合拢；T双层骨笼夹杀。

#### 百目裂脸 · Weeping Eye-Cluster · `h_thousand_stare`

- 造型登记：3.4米裂纹惨白瓷面具·32只充血大眼挤裂眼眶+裂耳24齿怪笑 → 四瓣尸花碎裂绽放·48瞳放射凝视日冕与逆重力血泪。移动登记：静滞观测 · 32瞳昆虫抽跳后同时死锁观众+血泪逆爬。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L256)。
- 注册 R：百目同锁·裂瓷血泪凝视颤（`naga_hypnotic_fangs`）；注册 T：尸花四裂·四十八瞳猩红日冕（`orbital_kneel_snipe`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3703)。
- 现行入口（共享演出＋泛用伤害）：R：百目同锁·裂瓷血泪凝视颤；T：尸花四裂·四十八瞳猩红日冕。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：视线压制：眼群分区凝视、裂脸展开；T多瞳汇聚后爆发，保留停顿与突变。

#### 断颈提线偶 · Broken-Neck Marionette · `h_puppet_marionette`

- 造型登记：5.2米锈铁绞刑十字架·14根血丝悬吊85°折颈裂瓷人偶 → 碎裂飞刃绞架·180°扭头扑杀与剪刀针爪偶妖。移动登记：静滞观测 · 无形操偶师猛拽抽动+28Hz附身颈痉挛。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L257)。
- 注册 R：血丝猛拽·剪刀针爪偶妖连斩（`cleave_whirlwind`）；注册 T：绞刑十字碎·百线断颈处决剧（`blade_wheel_storm`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3749)。
- 现行入口（共享演出＋泛用伤害）：R：血丝猛拽·剪刀针爪偶妖连斩；T：绞刑十字碎·百线断颈处决剧。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：丝线操控：提线改变攻击方向、剪针近打；T绞架展开多线捕杀。

#### 人骨百足 · Ossuary Spine-Crawler · `h_grave_centipede`

- 造型登记：5.5米拱背人骨脊椎百足·32只惨白人手抓挠前行+四裂滴血头骨 → 5.2米直立人骨神塔·32只人手暗黑光环齐指观众。移动登记：静滞观测 · 32手波浪狂抓后1.1s死寂凝固齐指观众。[源码](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/forgeCharacters.ts#L258)。
- 注册 R：三十二手狂抓·骨脊浪潮绞袭（`asura_six_arm_lash`）；注册 T：万人冢骨塔·三十二指齐临死寂狱（`seismic_titan_crush`）。[注册行](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/forge/characterSignatureSkills.ts#L3793)。
- 现行入口（共享演出＋泛用伤害）：R：三十二手狂抓·骨脊浪潮绞袭；T：万人冢骨塔·三十二指齐临死寂狱。[模块/规则](https://github.com/qiaoqiao2521/iron/blob/97efcb41952622b60b974146b5cd56812ca924b6/src/engine/signatureTargeting.ts#L319)。
- 规划假设：多手围困：手浪爬行与分节延伸；T骨塔展开多向抓取，区别机械蜈蚣刀刃绞杀。

## 本轮未宣称完成的事项

未逐角色在实机验证所有输入、相机、触屏或命中；未把注册描述当成实网格截图；未以零件数/包围盒差异证明视觉差异；未把新异特龙的分段变形误算成旧纯插值。以上建议需要先完成擎天柱与蜘蛛样板，再按同机位动作对照逐角推进。
