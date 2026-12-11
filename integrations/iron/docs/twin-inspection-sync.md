# 孪生检查能力的定向更新

iron 仍是独立应用。数字孪生只接纳它的入口；iron 的虚拟角色来源、造型、动作、运行时和发布方式仍由本仓维护。

## 来源与边界

共享检查契约来自 `qiaoqiao2521/digital-twin-and-robotics-baseline` 的 `src/shared/inspection/sceneInspection.ts`。本仓唯一允许自动修改的文件是：

- `src/vendor/twin-inspection/sceneInspection.ts`
- `src/vendor/twin-inspection/UPSTREAM.lock.json`

锁文件记录确切来源提交、源路径、目标路径、SHA-256 与验证来源。共享目录内不放本地适配或角色实现；它们应放在该目录外。不要手改镜像文件；若发现本地改动、删除、额外文件、符号链接或锁文件路径冲突，同步会停止并保留现场。

视觉装配树不等于机械关节树；程序几何不等于没有几何数据；模型文件不证明存在真实设备。契约明确区分这些信息。虚拟角色的实体证据必须为 `none`，未知长度单位为 `unknown`，缺失测量为 `null`。关节检验只针对显式声明的关节和限位，不从显示名称推测映射，不代表实体制造验收。

## 自动运行

`.github/workflows/sync-twin-inspection.yml` 在相关源码或工作流推到 `main` 时，立即以只读权限验证已提交的锁文件、完整 Node 测试、类型检查和构建。这条 `push` 路径不拉取上游、不同步文件、不提交，首次安装也能产生真实 CI 运行记录。

同一工作流每六小时执行定向同步，也支持手动运行和可选 `twin-inspection-ready` 唤醒。只有定期/手动/唤醒路径有本仓写权限。它读取公开上游，不把本仓写 token 传给上游，也不需要跨仓 secret。

它检查当前孪生 `main` 是否有成功运行，并核对确切工作流路径 `.github/workflows/inspection-contract.yml`、分支和完整提交 SHA，再下载唯一白名单模块。候选更新进入本仓后，依次执行共享契约测试、`bun run lint`、完整 Node 测试与 `bun run build`。完整测试由 Python 递归枚举 `src` 下全部 `*.test.ts`，使用 `node --import tsx --test --test-concurrency=2`，保留项目原有 tsx/Node runner 语义；不会套用 Bun test 默认五秒超时或删去长时间几何测试。失败恢复旧模块和旧锁文件；通过才提交白名单文件并普通快进推送到 `main`。并发更新时停止，不强推、不重写其他工作，不建立 PR 或持久分支，不触发部署。

相同模块内容不反复提交，即使上游其他文件又有新提交。此时仍先核对本地锁文件与模块字节，确认一致后才跳过重复构建和测试。锁文件保留实际已接收版本的来源，不把没改变的内容伪装成新功能。

## 本地操作

Node 24、Bun 1.4.5、Python 3 是验证环境。保留现有锁文件安装：

```bash
bun install --frozen-lockfile --ignore-scripts
python3 -m unittest discover -s scripts -p 'test_sync_twin_inspection.py' -v
python3 scripts/sync_twin_inspection.py --check
python3 scripts/sync_twin_inspection.py --verify-only
python3 scripts/sync_twin_inspection.py
```

首次接入由维护者在上游已提交后建立准确锁文件；只允许认领字节完全一致的现有镜像：

```bash
python3 scripts/sync_twin_inspection.py --source-dir /path/to/digital-twin-and-robotics-baseline --bootstrap
```

`--check` 只检查现有锁与文件哈希；`--verify-only` 再执行所有本地验收命令，不访问上游、不写入共享源码或锁。同步更新时才使用不带这两个选项的命令。

本地源文件必须与该 checkout 的 HEAD 完全一致，且先运行上游契约测试。脚本本身从不提交或推送。若要回退，恢复本仓上一版模块与锁文件这一对文件，并运行上述检查和构建；需暂停该工作流或先修复上游，避免之后的定时更新重新接收同一问题版本。
