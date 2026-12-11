# iron 源码工作空间

iron 已成为 3D 孪生同一个 React 应用内的工作空间，由根 Vite 配置、根锁文件、同一站点构建和切换。
不需要 iron 的域名、4188 端口、iframe、postMessage、`VITE_IRON_URL` 或另一个 React root。
根目录使用 `npm ci`（以 `package-lock.json` 为准），然后运行原有 `npm run dev` / `npm run build`。默认仍是现实工程，原有仓储、汽车、机器人、工厂入口未改。

| 入口 | 同站查询参数 | 内容 |
|---|---|---|
| Forge 角色与变形 | `?mode=iron`（仍兼容 `?workspace=iron`） | 原 Forge 蓝图、角色选单、动作、变形、CAE 演示、Transformium GLB 两形态和本机 GLB 导入 |
| 装配检查 | `?mode=iron&ironView=inspect` | 直接调用 Forge 视口的角色、镜头、进度、部件选中、隔离和暂停，不经过消息桥 |
| 古生物外观 | `?mode=iron&ironView=paleo` | 仿生/机械对照、已有本地网格及引用资料 |
| 钢锁剖视 | `?mode=iron&ironView=cutaway` | 原钢锁分件、机体爆炸图与视角控制 |

## 源码边界

- `integrations/iron/SOURCE.json` 说明迁入的原提交。原编辑源码和测试在 `integrations/iron/src`、`integrations/iron/shared/paleo`；静态模型、参考和解码器在 `public/iron`，避免覆盖宿主资产。
- 现有 twin 的 React 18 是唯一 React 运行时。为保留已验证工程资产的 Three.js r170 API，iron workspace 通过同一 npm 锁文件使用其源版 r187，并只在对应路由加载。没有跨版本传递 Three 对象。
- `src/shared/inspection/sceneInspection.ts` 是共用结构约定；iron 直接使用它，原 vendor 副本、嵌入协议、旧站点修订锁和连接设置不再使用。原项目的来源文档和版权归属保留。
- 视口跟随路由卸载，释放动画循环、监听器和渲染资源。iron 样式、视口状态限定在本工作空间。
- iron 为虚构角色和示意动画，结构树来自程序蓝图，不是制造 BOM 或真实硬件证据。长度单位未定义，不补假定值。现有角色数量、技能和物理演示不代表都逐个审看或实测。
- 工程、汽车、仓储等已有工具自己的服务部署方式保持不变。上述无 iframe/第二进程仅指 iron 工作空间，不改变原第三方示例架构。

## 验证

`npm run lint`；`npm run test:iron`；按下面的 Iron Chrome 真机验证脚本在生产预览运行。

```bash
# 终端一：构建后，在本机回环启动预览
npm run preview -- --host 127.0.0.1 --port 5319
# 终端二：已有 Playwright/Chromium，或将 PLAYWRIGHT_CORE 设为本机的 index.mjs
IRON_TEST_URL=http://127.0.0.1:5319/ IRON_QA_DIR=.cache/iron-browser-proof node scripts/verify-iron-browser.mjs
```

Chrome 验证脚本从真实模型入口执行变形、独立部件检查、资源卸载、古生物与剖视，并返回既有工程入口。可通过 `CHROME_BIN` 选择 Chrome，不抓取或上传文件。

如旧硬件预构建在系统 Python 3.14 上找不到固定的 CAD 轮子，请沿用已验证的 3.12 隔离环境，并通过 `HARDWARE_PYTHON=/path/to/python` 指定；不要放宽既有硬件版本锁。

Forge 和 Transformium 默认没有声音；点「开启音效」才创建音频设备。闲置和停在变形中点时不会播放底噪，
仅在动作时有音效；关闭或切换引擎会断开音频输出。Chrome 回归脚本为 `scripts/verify-iron-audio.mjs`，
使用同一生产预览，可通过 `IRON_TEST_URL` 指定端口。测试不依赖浏览器的自动播放拦截。
