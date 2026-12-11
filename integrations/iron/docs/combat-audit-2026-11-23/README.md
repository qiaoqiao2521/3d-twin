# 真实源网格离屏灰模审看

- 源版本：`97efcb41952622b60b974146b5cd56812ca924b6`。
- 数据：调用 `createCybertronForge514Rig(true, 0, id)`，`update(0/1, dyn)` 各两次；轮转、转向、走幅、剑相位、炮后坐、时间等动态覆层为零。展开可见 Mesh / InstancedMesh 的实际 BufferGeometry 与 world/instance 矩阵，导出二进制 PLY。
- 展示：Three.js Y-up 转为 Blender Z-up（x,-z,y），统一灰色材质；Blender 4.3.2、Cycles CPU、24 samples、440×390px。未对源网格增删、光滑、重拓扑、修缝或去穿模。
- 两态图：每个角色的两个端点共同决定相机与正交尺度，同一角色内完全相同。不同角色为适应比例独立取景，不能用这两张合集直接比较角色绝对大小。
- 侏罗纪横比：腕龙、迅猛龙、异特龙、剑龙机甲态四个端点共同决定一组相机/尺度，四张完全相同。
- **这不是游戏 WebGL 截图。** 不含最终材质、后处理、Viewport原生动作、载入时动态支撑/落足修正、相机演出和技能命中。不能用它证明实机穿模已修复、站姿已合格、技能已可玩或全过程变形无穿插。
- `source-classic-pairs.webp`、`source-jurassic-pairs.webp`、`source-jurassic-compare.webp`为带口径说明的审看合图。`framing.json`记录相机。交付保留审看合图，未提交体积较大的中间网格文件。
