# 3D Twin · 浏览器三维数字孪生与开源硬件工作台

不用安装重型商业 CAD、ROS 或桌面仿真软件，直接在浏览器里旋转、剖切、爆炸拆解并驱动**工业级三维数字孪生装备、10 套真实开源硬件整机与 110+ 款机器人运动学基准模型**。所有模型均源自公开 CAD、URDF、MJCF 与原始工程文件，既能在网页端交互检视结构与关节运动，也能一键翻阅对应的 STEP 原件、BOM 清单和电气图纸。

`Three.js r170 + WebGL 混合光追` · `React 18 + TypeScript` · `CAD / URDF / MJCF 运动学检视` · `本地离线可运行`

![3D Twin 智慧仓储数字孪生与 AGV 调度管控大屏](docs/images/01-smart-warehouse-twin.webp)

## 为什么选择 3D Twin

查阅开源机械臂、CNC 机床、3D 打印机或航空航天工程模型时，原始资产通常散落在 SolidWorks、Fusion、FreeCAD、STEP 压缩包以及 ROS URDF 仓库里——换一台没装对应专业软件的电脑，连模型长什么样都打不开。

3D Twin 把多源工程资产统一编译进同一套 Web 三维工作台：

- **点开网页就能拆装和动起来**：支持正交分步爆炸拆解、三轴激光动态剖切、外壳幽灵半透明透视，以及 URDF 关节滑块与末端逆运动学（IK）交互。
- **三维画面与原厂图纸同屏直查**：检视完三维结构后，切到文件视图（`&view=files`）就能直接浏览原始 STEP / Fusion / SolidWorks 工程文件、BOM 物料表与电气气路图，保留完整工程上下文。

## 六大工作空间与核心功能导览

顶部导航栏提供 **6 个主工作空间**（另附实验菜单中的 `动作沙盒` 与 `赤星战区`），覆盖从桌面开源硬件到重型工业装备的完整三维检视场景：

| 工作空间 | 快捷地址参数 | 你可以在里面做什么 |
| --- | --- | --- |
| **机器人与真实设备** | `?workspace=hardware` | 拆解并驱动 **10 套真实开源硬件与工业工位**，同屏查阅原始 CAD、URDF、BOM 与电气/气路图 |
| **现实工程与机库** | `?mode=hangar`（默认首页） | 下钻检视 **毅力号火星车、B737/CFM56 涡扇发动机、悬索大桥**（`L0→L3`），并浏览 **110+ 款开源机器人运动学基准** |
| **IRON · 虚拟角色** | `?workspace=iron` | 检视可变形机械角色，支持结构检查（`inspect`）、剖视（`cutaway`）、觉醒（`awakening`）等多形态切换 |
| **智慧仓储** | `?workspace=warehouse` | 操控立体仓库数字孪生大屏，观察 7 台 AGV 闭环路径调度、月台装卸与 `-18.2°C` 冷链气密仓遥测 |
| **汽车整车 · V8** | `?workspace=automotive` | 按系统爆炸拆解整车总成，并在 5.7L V8 发动机图谱中逐度观察四冲程活塞、曲轴与点火相位 |
| **仓储与工厂场景** | `?workspace=open-demos` | 体验 `Warehouse Journey`、`WareTwin` 与 `RFTwin`（无线射频数字孪生）三套工业与通信场景 |

### 1. 现实工程：`L0→L3` 四级下钻装备与百款机器人机库

![3D Twin L0→L3 四级下钻、爆炸拆解与三轴激光剖切](docs/images/02-mars2020-drilldown.webp)

- **`L0→L3` 四级下钻重型工程数字孪生**：
  - **NASA 毅力号核动力火星车与空中吊车**：从 `L0 空中吊车与整机骨架` 逐级下钻至 `L1 摇臂悬架与六轮`、`L2 采样机械臂与桅杆`、`L3 核电源与内部实验舱`（近 20 万三角面、70 个精细部件）；
  - **波音 B737-800 与 CFM56-7B 涡扇发动机**、**B737 整机站位与大跨度悬索大桥骨架母树**：支持按系统层级逐层剥离外蒙皮与子总成。
- **39 仓 / 110+ 款开源机器人基准机库**：收录宇树 Unitree G1/H1 人形与 Go2/B2 四足、傅利叶 GR-1、ANYmal C、Cassie 双足、履带越障搜救机器人、BlueROV2 / RexROV2 水下作业 ROV 等原装运动学模型，支持逐关节角度拖动、末端 CCD 逆运动学拖拽与实时总线波形观察。

### 2. 机器人与真实设备：10 套开源硬件整机与原件库

从顶部「机器人与真实设备」进入后，任选一台设备即可旋转查看装配关系、驱动关节变换；在地址后追加 `&view=files` 直达原始工程文件目录，追加 `&view=about` 查看上游出处与规格说明（例如 `http://localhost:5197/?workspace=hardware&asset=odri`）：

| 设备名称 | 地址参数 | 收录的三维结构与原始工程资料 |
| --- | --- | --- |
| **ODRI** | `asset=odri` | 开源扭矩控制执行器、独立 CAD 检视页、单腿与 Solo 四足装配体 |
| **SO-101** | `asset=so101` | 6-DOF 桌面机械臂整机 STEP、四套 URDF 关节模型与 MuJoCo MJCF |
| **Thor** | `asset=thor` | 开源六轴机械臂 FreeCAD / STEP / STL 原件、ROS 2 描述与衍生网格 |
| **PAROL6** | `asset=parol6` | 桌面工业六轴机械臂官方 URDF / MJCF、末端夹爪工具、BOM 与装配资料 |
| **OLSK Small CNC** | `asset=olsk-small-cnc` | 小型桌面 CNC 原版装配应用、整机 CAD、BOM 表与电气接线图 |
| **OLSK Large CNC** | `asset=olsk-large-cnc` | 大型 CNC 机床原版装配应用、整机 CAD、Fusion 分卷工程与气路图 |
| **Voron 2.4** | `asset=voron-2.4` | CoreXY 高速 3D 打印机整机 STEP 转换展示、Fusion 原件、STL 与装配手册 |
| **Jubilee** | `asset=jubilee` | 多工具自动换刀打印机整机 STEP 转换展示、SolidWorks 原件、BOM 与换刀机构 |
| **OPC UA 输送与供料** | `asset=opcua-conveyor` | 输送线与供料机械臂 CAD 装配体，附原始 Python OPC UA 服务端源码 |
| **安川 MA2010 + D500B** | `asset=motoman-weld` | 原厂 ROS 工业模型、六轴焊接臂与两轴变位机展示、双机协同运动学示例工位 |

### 3. 汽车整车解剖与 5.7L V8 发动机四冲程图谱

![汽车整车爆炸拆解与 5.7L V8 发动机四冲程图谱](docs/images/03-automotive-v8-atlas.webp)

- **整车结构分系拆解**：按功能系统检索车身、底盘、动力与传动部件，点击单个零件高亮定位，或拖动底部爆炸滑块平滑展开整车结构。
- **5.7L OHV V8 发动机交互图谱**：按 `1-8-4-3-6-5-7-2` 十字曲轴点火顺序动态演示 `做功（POWER）/ 排气（EXHAUST）/ 进气（INTAKE）/ 压缩（COMPRESSION）` 四冲程气门升程曲线，支持无级调节转速（RPM）、`1/20×` 慢动作与 720° 曲轴转角逐度剖析。

### 4. 智慧仓储与专业三维视口工具箱

- **智慧仓储全息管控台**：同屏联动三维透明厂房与吞吐量、AGV 车队状态、立库库容、月台滚筒/冷链重挂泊位及温湿度压差面板；支持「赛博深空」与「日间棚拍」双主题切换，轻点场景内的机械臂、AGV 小车、冷库门或货车即可查看对应传感读数。
- **跨场景视口检视工具箱**：
  - **正交分步爆炸与蓝图胶囊**：内置自动拆装演示、爆炸轨迹引导线、悬浮零件层级树，以及鼠标悬停零件时自动弹出的蓝图尺寸标注胶囊；
  - **三轴激光剖切与幽灵外壳**：支持 `X / Y / Z` 三向动态剖切平面与外壳半透明幽灵透视，看清内部齿轮、轴承与腔体关系；
  - **双档混合光追与棚拍视觉实验室**：集成 `three-gpu-pathtracer` 与棚拍柔光箱（PMREM），在集成显卡或软件 WebGL 环境下自动回落到流畅标准渲染。

## 快速开始

需要 **Node.js 24**、npm、Git 与 **Python 3.11+**。

> [!NOTE]
> `npm run install:hardware` 会自动准备固定版本的本地 CAD 转换工具链并拉取 10 套开源硬件的原始工程包，**首次运行耗时与磁盘占用明显高于普通网页项目**；完成后会复用本地缓存，后续启动无需重复下载。

```sh
npm ci
npm run install:hardware
npm run dev
```

启动后在浏览器打开：

- `http://localhost:5197/` —— 进入**现实工程与开源机器人机库**
- `http://localhost:5197/?workspace=hardware` —— 进入 **10 套真实硬件设备目录**
- `http://localhost:5197/?workspace=warehouse` —— 进入**智慧仓储数字孪生管控平台**
- `http://localhost:5197/?workspace=automotive` —— 进入**汽车整车解剖与 5.7L V8 发动机图谱**

## 项目状态、适用范围与资产许可

- **运行状态与适用范围**：各三维工作空间与离线资产构建脚本持续维护中。页面聚焦于**机械结构拆解、URDF 关节运动学可视化与原始工程文件查阅**，全程在本地浏览器离线运行，不连接真实工业 PLC 或物理设备控制器（安川组合工位为双机运动学协同示例）。
- **开源资产归属与许可**：本仓库集成的开源硬件 CAD、ROS 机器人 URDF / MJCF 基准文件及工业演示场景，均保留各自上游项目的原始开源许可证与作者署名；具体固定版本与上游链接可在各设备的 `&view=about` 页面、`docs/hardware-acceptance.md` 与 `README_总包说明.md` 中查阅。

## 深入文档与开发验证

- 专题文档：[硬件接入说明](docs/hardware-integration.md) · [硬件验收记录](docs/hardware-acceptance.md) · [智慧仓储说明](docs/smart-warehouse.md) · [IRON 角色工作空间](docs/iron-workspace.md) · [工程与机器人基准总包说明](README_总包说明.md)
- 类型检查、分模块测试与构建：

```sh
npm run lint
npm run test:hardware
npm run test:warehouse
npm run test:iron
npm run build
```
