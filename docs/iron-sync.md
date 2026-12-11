# iron 内部源码与共享检查契约

iron 已在本仓库按源代码维护。改动三维形体、动作、材质和物理时编辑 `integrations/iron`，与孪生共用根 Vite 构建及锁文件。
旧 iframe 连接方式已撤下，不再同步消息协议或从独立 iron 服务取角色和检查状态。

宿主和 iron 使用同一个 `src/shared/inspection/sceneInspection.ts`。其中区分程序装配、关节、虚拟与实际、单位和证据。
根仓已有检查契约 CI 保留：生成兼容产物供其他消费者，native iron 本身无需获知远端产物，直接编译本仓共享源码。

原始导入快照、路径和修订记录在 [SOURCE.json](../integrations/iron/SOURCE.json)；验证和入口见 [iron 工作空间说明](iron-workspace.md)。
