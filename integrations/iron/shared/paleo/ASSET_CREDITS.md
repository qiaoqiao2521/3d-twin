# 古生物精细模型：来源与许可 / Paleo model credits

核验日期：2026-11-25。以下署名适用于本目录 `assets/` 中的四个 GLB 模型。原作版权保留给各自作者，模型依照 **Creative Commons Attribution 4.0 International（CC BY 4.0）** 使用。

许可原文：https://creativecommons.org/licenses/by/4.0/ 。原作的 Sketchfab 官方 API 均明确标记 CC Attribution，并在 `license.requirements` 中允许署名后的商业使用。游戏中应展示作者、原作链接、许可链接及改动说明；本项目与模型作者之间不构成背书关系。

## 原作与来源

| 本地文件 | 原作 | 原作者 | 原作及官方许可元数据 |
|---|---|---|---|
| `assets/tyrannosaurus.glb` | Tyrant King - Tyrannosaurus | [Marcel Schanz](https://sketchfab.com/mschanz) | [原作](https://sketchfab.com/3d-models/tyrant-king-tyrannosaurus-6465a297fa784598adc49f6e0042d449) · [官方元数据](https://api.sketchfab.com/v3/models/6465a297fa784598adc49f6e0042d449) |
| `assets/dilophosaurus.glb` | Dilophosaurus | [Marcel Schanz](https://sketchfab.com/mschanz) | [原作](https://sketchfab.com/3d-models/dilophosaurus-d09b3aa874db4e1cbf29a14797ca351f) · [官方元数据](https://api.sketchfab.com/v3/models/d09b3aa874db4e1cbf29a14797ca351f) |
| `assets/stegosaurus.glb` | Stegosaurus | [PAndras](https://sketchfab.com/PusztaiAndras) | [原作](https://sketchfab.com/3d-models/stegosaurus-b2545ed6031e49939b823b1c8435989e) · [官方元数据](https://api.sketchfab.com/v3/models/b2545ed6031e49939b823b1c8435989e) |
| `assets/brachiosaurus.glb` | Brachiosaurus realistic | [Nazar Striletskyj](https://sketchfab.com/Nazarstr) | [原作](https://sketchfab.com/3d-models/brachiosaurus-realistic-0846c18d1b0e4fdfba4e9c528ae5ecac) · [官方元数据](https://api.sketchfab.com/v3/models/0846c18d1b0e4fdfba4e9c528ae5ecac) |

## 准备版本与二次加工致谢

这四个文件来自 **Paleo Sphere / SubashRandika** 发布的准备版本：

- 项目：https://github.com/SubashRandika/paleo-sphere
- 模型准备与来源记录：https://github.com/SubashRandika/paleo-sphere/blob/main/docs/lookdev/species-models.md
- 霸王龙骨骼与待机动画记录：https://github.com/SubashRandika/paleo-sphere/blob/main/docs/lookdev/tyrannosaurus-rex-rig.md
- 每个物种的 `presentation.attribution` 独立记录作者、原作、CC BY 4.0 和准备时的改动，具体文件见下表。

| 文件 | Paleo Sphere 的原有加工 | 模型专属署名文件 |
|---|---|---|
| `tyrannosaurus.glb` | 参考全长 12 m；转换材质到 metallic-roughness；重编码纹理与压缩几何；添加骨骼与 12 秒 Idle 动画 | [tyrannosaurus-rex.ts](https://github.com/SubashRandika/paleo-sphere/blob/main/src/content/species/tyrannosaurus-rex.ts) |
| `dilophosaurus.glb` | 调整朝向、参考全长 7 m；转换材质并设置非金属表面；重编码纹理与压缩几何；添加骨骼与 12 秒 Idle 动画 | [dilophosaurus-wetherilli.ts](https://github.com/SubashRandika/paleo-sphere/blob/main/src/content/species/dilophosaurus-wetherilli.ts) |
| `stegosaurus.glb` | 参考全长 9 m；设置非金属表面；重编码纹理与压缩几何；添加骨骼与 12 秒 Idle 动画 | [stegosaurus-stenops.ts](https://github.com/SubashRandika/paleo-sphere/blob/main/src/content/species/stegosaurus-stenops.ts) |
| `brachiosaurus.glb` | 沿脊柱参考长度约 22 m；合并 64 个部件并将约 200 万面简化为 117,990 三角面；设置非金属材质；重编码纹理与压缩几何；添加骨骼与 12 秒 Idle 动画 | [brachiosaurus-altithorax.ts](https://github.com/SubashRandika/paleo-sphere/blob/main/src/content/species/brachiosaurus-altithorax.ts) |

Paleo Sphere 的项目代码没有在这里获得新的许可；此处保留的是其模型专属署名与模型加工来源。项目原有代码许可与这些第三方模型的 CC BY 4.0 许可分别适用。

## Iron / Earth 的接入改动

本次保存的四个 GLB 二进制与上述准备版本逐字节相同，校验值见下一节。运行时由 Iron / Earth 加载，在场景中定位、按宿主比例缩放、校准地面接触、配置光照与非金属表面反射，并播放原有待机动画。移动时叠加的双关节肢体目标与步态是本项目的合成动画；原文件仅包含 Idle，没有提供 Walk、Run 或 Bite 动画。

配色、鳞片细节、完整软组织和运动节奏属于艺术复原。霸王龙原作的张口造型缺少完整唇部软组织，不能支持“闭口时牙齿始终外露”的断言。腕龙模型的头颈轮廓参考近亲长颈巨龙（Giraffatitan），原作紫色配色也属于艺术设计。其余具体证据与不确定性见 `SOURCES.md`、`species.ts` 和应用内模型说明。

## 校验清单

SHA-256 用于核对本地发布文件；Git blob SHA 指向检查时的上游文件内容。文件大小以字节计。

| 文件 | 字节 | SHA-256 |
|---|---:|---|
| `assets/tyrannosaurus.glb` | 4,130,816 | `2466628770eb0d2faf755106f924fab954e8b878956f3d28705f2917a24a43af` |
| `assets/dilophosaurus.glb` | 5,130,000 | `e637dc61b16da53b0ae1f8652a11310c914917b96cb043a0fc7cfdfd6a979a11` |
| `assets/stegosaurus.glb` | 1,859,732 | `70106d610043640251911df3ddc899c5821007a2144c1a86095c93989b0aa902` |
| `assets/brachiosaurus.glb` | 1,781,988 | `2e35cfa82e8ffdb294847bc91631d6eb309d5281815778be9c4c1854aa482c2a` |

| 文件 | MD5 | 上游 Git blob SHA |
|---|---|---|
| `tyrannosaurus.glb` | `5ce31c6b740e617da106815c0aeb70c5` | `ea2fde62e6c23eaccc3925276469cf5de31852b1` |
| `dilophosaurus.glb` | `dcdb426c97159e562da0d7b82d1a5f8e` | `4d5efa96cabae9c65f16620bb325881bd361ebff` |
| `stegosaurus.glb` | `751c872aa3d7022e43e5dd5c8bb095a6` | `c5e763b7bb1118cfb7b43a5bd12bfc80c2eaaa85` |
| `brachiosaurus.glb` | `3794e999a6e84ca14baa72da27e82ebc` | `1d764e7cb86d0a945c45f8d95a1868239f15b8e9` |

## 可复制的界面署名

### Tyrant King - Tyrannosaurus

“Tyrant King - Tyrannosaurus” — Marcel Schanz，CC BY 4.0。Paleo Sphere / SubashRandika 准备、定标、绑定骨骼并添加待机动画；Iron / Earth 进行场景接入、材质与地面校准，并添加合成移动动画。

[原作](https://sketchfab.com/3d-models/tyrant-king-tyrannosaurus-6465a297fa784598adc49f6e0042d449) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [加工来源](https://github.com/SubashRandika/paleo-sphere)

### Dilophosaurus

“Dilophosaurus” — Marcel Schanz，CC BY 4.0。Paleo Sphere / SubashRandika 准备、定标、绑定骨骼并添加待机动画；Iron / Earth 进行场景接入、材质与地面校准，并添加合成移动动画。

[原作](https://sketchfab.com/3d-models/dilophosaurus-d09b3aa874db4e1cbf29a14797ca351f) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [加工来源](https://github.com/SubashRandika/paleo-sphere)

### Stegosaurus

“Stegosaurus” — PAndras，CC BY 4.0。Paleo Sphere / SubashRandika 准备、定标、绑定骨骼并添加待机动画；Iron / Earth 进行场景接入、材质与地面校准，并添加合成移动动画。

[原作](https://sketchfab.com/3d-models/stegosaurus-b2545ed6031e49939b823b1c8435989e) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [加工来源](https://github.com/SubashRandika/paleo-sphere)

### Brachiosaurus realistic

“Brachiosaurus realistic” — Nazar Striletskyj，CC BY 4.0。Paleo Sphere / SubashRandika 准备、定标、绑定骨骼并添加待机动画；Iron / Earth 进行场景接入、材质与地面校准，并添加合成移动动画。

[原作](https://sketchfab.com/3d-models/brachiosaurus-realistic-0846c18d1b0e4fdfba4e9c528ae5ecac) · [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) · [加工来源](https://github.com/SubashRandika/paleo-sphere)

