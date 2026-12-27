# 3D Twin

在浏览器里直接打开可交互的三维设备与场景：机器人机库、智慧仓储、汽车与 V8 拆装、工厂演示，以及十项真实硬件设备的结构与关节运动。模型来自公开 CAD、URDF 和原始工程文件，可以旋转、拆解、查看原件并演示运动学。

## 快速开始

需要 Node.js 24、npm、Git 和 Python 3.11+。`npm run install:hardware` 会准备固定版本的 CAD 工具链并下载原始工程，首次运行耗时和磁盘占用明显高于普通网页项目，后续复用本地缓存。

```sh
npm ci
npm run install:hardware
npm run dev
```

打开 `http://localhost:5197/?workspace=hardware` 进入硬件目录。

| 场景 | 入口 | 内容 |
| --- | --- | --- |
| 机器人机库 | `?mode=hangar` | 已有机器人档案、URDF / MJCF 模型与关节 |
| 智慧仓储 | `?mode=warehouse` | 原版 Smart Warehouse 场景与独立 AGV 演示 |
| 汽车整车与 V8 | `?mode=automotive` | 整车拆解与 5.7L V8 运动、剖面 |
| 仓储与工厂演示 | `?workspace=open-demos` | Warehouse Journey、WareTwin、RFTwin |
| 虚拟角色 IRON | `?mode=iron` | 可变形机械角色与装配检查 |

## 十项硬件设备

都从「机器人与真实设备」进入。地址后加 `&view=files` 直达原件目录，加 `&view=about` 查看来源与能力。

| 设备 | 地址参数 | 包含内容 |
| --- | --- | --- |
| ODRI | `asset=odri` | 执行器设计、独立 CAD 网页、单腿与 Solo 装配 |
| SO-101 | `asset=so101` | 整机 STEP、四套 URDF 关节模型与 MJCF |
| Thor | `asset=thor` | FreeCAD / STEP / STL、ROS 2 描述与衍生展示 |
| PAROL6 | `asset=parol6` | 官方 URDF / MJCF、末端工具、BOM 与装配资料 |
| OLSK Small CNC | `asset=olsk-small-cnc` | 原版装配应用、整机 CAD、BOM 与电气图 |
| OLSK Large CNC | `asset=olsk-large-cnc` | 原版装配应用、整机 CAD、Fusion 分卷与气路图 |
| Voron 2.4 | `asset=voron-2.4` | 整机 STEP 转换展示、Fusion、STL 与安装手册 |
| Jubilee | `asset=jubilee` | 整机 STEP 转换展示、SolidWorks、BOM 与换刀结构 |
| OPC UA 输送与供料 | `asset=opcua-conveyor` | 输送机与机械臂 CAD、原 Python 服务源码 |
| 安川 MA2010 + D500B | `asset=motoman-weld` | 原厂 ROS 模型、六轴与两轴展示、示例组合工位 |

`asset` 需与前缀一起使用，例如 `http://localhost:5197/?workspace=hardware&asset=odri`。

## 边界说明

页面展示的是结构与运动学：CAD 衍生网格、URDF 关节变换和原版装配应用，不连接真实 PLC 或设备，也不替代真机测控、碰撞或动力学验收。安川组合工位为运动学示例。

## 开发与测试

```sh
npm run lint
npm run test:hardware
npm run test:warehouse
npm run build
```

更多文档：[硬件接入说明](docs/hardware-integration.md) · [硬件验收记录](docs/hardware-acceptance.md) · [智慧仓储](docs/smart-warehouse.md) · [IRON 工作空间](docs/iron-workspace.md)
