# riccon dogfood seed

产品级验收 **AC-1 Dogfooding** 专用种子仓（一次性/可弃）。riccon 平台将针对本仓发起一次
真实 spec-driven 运行：读取 `.specify` 事实源与 `.qoder/skills` 模板 → 产出变更 →
推送 `riccon/run-<id>` 分支 → 开 PR。

## 结构

- `docs/`：需求、架构与 ADR（最小真实内容，供文档索引与运行上下文使用）
- `.specify/`：spec-kit 脚本（PowerShell + python3）、模板、记忆与扩展配置
- `.qoder/skills/speckit-*`：spec-driven 工作流技能模板
- `specs/001-dogfood/`：首个特性的规格占位（spec stub）
- `src/`、`test/`：可构建、可测试的最小 Node 项目

## 本地命令

```bash
node --check src/index.js   # build
node --test                 # test（test/*.test.js）
```

## 约束

- 本仓不含任何凭据或密钥；平台凭据仅存在于 riccon 加密存储。
