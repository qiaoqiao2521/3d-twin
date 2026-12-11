# Iron：AdamskAI 灵感行为试点

原始项目：https://github.com/RazielSun/AdamskAI ，MIT，Unreal Engine 5.6–5.8 C++ 插件，v0.5.0 beta，基线源码为 2026-11-12。
本集成仅复用其“状态图文本定义、严格验证、确定性重放”的架构思路。没有移植 Unreal C++ 插件或其 XML/Behavior Tree 引擎，也不声称与 AdamskAI 功能等价。

## 已接入的用户入口

运行 Iron，选择原生 Forge 引擎中的 Optimus，开启“战斗演练”，看到屏幕左下角“行为试验 · Optimus”。
依次点击：
“发现目标” → “受到威胁” → “威胁解除” → “进入攻击范围” → “动作结束” → “丢失目标”。

- 状态：search → track → defend → track → strike → track → search。
- 命令路由：cycleTarget / combatGuard / tacticalSkill 分别调用现有 CybertronForgeHandle 的 cycleCombatTarget / triggerCombatGuard / triggerTacticalSkill。
- 已发出命令≠真实战斗命中；冷却、模型接触和伤害全部仍由已有 Forge 引擎判定。
- 验证回放只重算状态图，不会重新调用任何战斗命令。超出 48 条后轨迹截断，需要先重置再验证完整序列。
- 退出战斗/更换角色后面板卸载，且不会将状态切换写入共享持久数据。

## 验证

npm ci && npm run lint && npm test && npm run build

纯逻辑测试：有限状态编译校验，未知状态、重名事件、未授权命令、不可达状态、非法时序，及有界日志与确定性重放。
浏览器测试：核对组件只在 Optimus 战斗时出现，每个按钮是否转发到原有战斗 Handle，验证角色切换和退出不会遗留指令或重复触发。

本适配是手动事件驱动的最小真实联动，不包含 Unreal XML 热加载、千脑性能、传感器调度或独立 NPC 自治。需实际浏览器验收才能认定交互通过。
