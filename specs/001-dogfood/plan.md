# Implementation Plan: slugify 工具函数与测试

**Branch**: `001-dogfood` | **Date**: 2026-12-01 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-dogfood/spec.md`

**Note**: 本文件由 `/speckit-plan`（模板 1.4.5）执行生成；上游为 `/speckit-specify` + `/speckit-clarify`（G1 已通过，31/31 机检）。

## Summary

在既有 Node 纯函数库 `src/index.js` 中新增并导出同步纯函数 `slugify(text)`：`toLowerCase()` → `trim()` → 把非 `[a-z0-9]` 的连续字符段折叠为单个 `-` → 去除首尾 `-`；`null`/`undefined` 返回 `''`，其余非字符串抛 `TypeError`。测试追加到既有 `test/index.test.js`（既有 4 用例原样保留），锁定 clarify 确定的 10 项固定验收基线与类型/Unicode 契约。不引入依赖、不新增模块、不改工具链，属同形态纯函数扩展，无架构决策变更。

## Technical Context

**Language/Version**: Node.js >= 20（`package.json` engines），CommonJS（`'use strict'`，`module.exports`）

**Primary Dependencies**: 仅 Node 内置能力（`node:test`、`node:assert/strict`）；运行时第三方依赖 0 个

**Storage**: N/A（无 IO、无状态、无配置）

**Testing**: `node --test`（`node:test` + `node:assert/strict`），入口 `test/index.test.js`

**Target Platform**: 任意可运行 Node >= 20 的 Linux/macOS/Windows；本仓库验证环境为 Linux 沙箱

**Project Type**: library（单包、单模块、无构建产物）

**Performance Goals**: 无量化门槛；实现为单次 `toLowerCase` + 一次正则全局替换 + 截断，O(n) 时间、O(n) 空间

**Constraints**:

- 不引入第三方运行时/开发依赖，不引入 bundler、框架或网络访问（宪法 V / 需求非目标）
- 构建 = `node --check src/index.js`（`npm run build`），测试 = `node --test`（`npm test`）
- 既有导出 `greet`、`add` 的签名、返回值与错误行为保持不变（FR-001 / FR-004d）
- `docs/requirements.md` 属上游 specify 节点产物，本节点只读不改（FR-005 已在上游落盘）

**Scale/Scope**: 模块 < 100 行、1 个源文件、1 个测试文件；新增 1 个导出、≥ 4 个测试用例

## 需求追踪（FR → 设计决策 → 验收证据）

| 需求 | 设计落点 | 验证证据 |
|------|----------|----------|
| FR-001（greet/add 不变） | `contracts/public-api.md` §3/§4；`data-model.md` V6 | quickstart §6 导出集合与行为断言 |
| FR-002（可构建） | Technical Context 构建约束 | quickstart §2 `npm run build` |
| FR-003（可测试、既有 4 用例） | `research.md` R4 测试组织 | quickstart §3 `npm test`，既有用例零改动 |
| FR-004a（归一规则） | `research.md` R3；`data-model.md` E2 | quickstart §4 基线逐项比对 |
| FR-004b（空值/类型契约） | `research.md` R1；`contracts/public-api.md` §2.2/§2.4 | quickstart §5 七类非法输入 |
| FR-004c（Unicode 口径） | `research.md` R2；`contracts/public-api.md` §2.3 | quickstart §4 `Héllo 世界`/`中文` |
| FR-004d（非回归） | `contracts/public-api.md` §1 导出集合不变量 | quickstart §6 |
| FR-004e（测试覆盖 ≥4） | `research.md` R4 用例分类 | `node --test` 通过数/分母 + 用例清单 |
| FR-004f（JSDoc 固化） | `research.md` R1–R3 实现注记 | 实现阶段代码评审 + grep JSDoc |
| FR-005（文档一致性） | `research.md` R6 事实源同步 | quickstart §7 + `docs/requirements.md` 只读哈希 |

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

宪法版本：`/workspace/repo/.specify/memory/constitution.md` v2.0.0（2026-12-01 批准）。

| 原则 | 判定 | 依据与证据 |
|------|------|-----------|
| I. 证据驱动验收（NON-NEGOTIABLE） | PASS | 本节点产出 plan/research/data-model/contracts/quickstart 全部落盘；后续实现必须以 `node --check`、`node --test` 原始输出（通过数/分母）为证，不接受任务勾选或摘要；本次 skill 执行写入 `evidence/skill-run-plan.json`、`evidence/plan-validation.json` |
| II. 单一事实源 | PASS | `docs/requirements.md` 已由上游 specify 记录 FR-004（本节点不修改）；`docs/architecture.md` 的「数据流」当前只列 `greet/add`，本节点按职责做**事实性回写**（追加 `slugify`，不改变形态与决策），并在该文档变更记录标注日期/特性/原因；无新架构决策，故不新增 ADR |
| III. 人工关口与独立审计 | PASS | 本节点终止于 Phase 1 设计，随后进入 G2 checklist 与门②人审；不代行实现、不自我审计、不跳过门 |
| IV. 流程资产不可变版本 | PASS | 不修改 `.qoder/skills/**`、`.specify/**`、智能体规则或宪法；仅消费模板 1.4.5 |
| V. 简单性与边界诚实（YAGNI） | PASS | 无新增依赖/模块/抽象/配置；单函数单正则实现；复杂度追踪无新增偏离；Unicode 能力明确声明为「不支持」，不夸大 |
| VI. 可验证交付与分层测试 | PASS | 变更面为单文件纯函数 + 测试文件，`node --test` 全量套件（L1）即完整覆盖且成本极低，不触发额外分层；测试断言为稳定映射，不硬编码易腐化事实；既有用例不改写（非削弱） |
| VII. 真实环境行为验收（E2E） | PASS（N/A + 理由） | 非 UI 库，无浏览器/服务端运行形态；按宪法以命令证据验收全部 FR/SC（`node --check`、`node --test`、固定基线脚本化比对）；UX 评审记 N/A |
| VIII. 状态与续跑正确性 | PASS | 产物落仓库磁盘（`specs/001-dogfood/`）与 `evidence/`；terminal.json 记录 outcome 与摘要，可仅凭磁盘续跑 |

**Seed 级既有差异（非本特性引入，记录在案不阻断门②）**：

- 宪法 v2.0.0 描述流程产物布局为 `.sdd/`，本 seed 仓以 `docs/`（requirements/architecture/adr）+ `specs/NNN/` 承载事实源与派生快照；属 ADR-0001 设定的最小种子仓既定映射，本特性沿用现状，不迁移布局。
- 宪法「技术栈」条款（Java 21 + Spring Boot + MySQL + React）针对 riccon 产品本体；本 seed 为 Node 无依赖小项目（ADR-0001），不适用，本特性不新增技术栈偏离。

**门禁结论**：Phase 0 前检查通过，无 ERROR；Phase 1 设计后复检见文末「Post-Design Constitution Check」。

## Project Structure

### Documentation (this feature)

```text
specs/001-dogfood/
├── spec.md              # 上游 clarify 产物（输入，不改）
├── plan.md              # 本文件（/speckit-plan 输出）
├── research.md          # Phase 0 输出
├── data-model.md        # Phase 1 输出
├── contracts/
│   └── public-api.md    # Phase 1 输出：模块公开 API 契约
├── quickstart.md        # Phase 1 输出：可运行验证指南
├── checklists/
│   └── requirements.md  # 上游 G1 产物（G2 复用/扩展）
└── tasks.md             # Phase 2 输出（/speckit-tasks 创建，本节点不生成）
```

### Source Code (repository root)

```text
src/
└── index.js             # 既有 greet/add + 新增 slugify（CommonJS 单文件模块）

test/
└── index.test.js        # 既有 4 用例原样保留 + 追加 slugify 用例（≥ 4）

docs/
├── requirements.md      # 事实源（上游 specify 已写 FR-004；本节点只读）
├── architecture.md      # 事实源（本节点回写数据流 + 变更记录）
└── adr/
    └── 0001-dogfood.md  # 既有 ADR；本特性无新决策，不追加

package.json             # 脚本与 engines（不改）
```

**Structure Decision**: 沿用单项目（single project）布局：库代码在 `src/`，测试在 `test/`，无 `models/services/cli` 分层。`slugify` 与 `greet`/`add` 同属无状态纯函数，放在同一 `src/index.js` 并加入既有 `module.exports`；测试追加到既有 `test/index.test.js`，避免为单函数引入新文件或目录。不采用 Option 2/3（web/mobile）结构，不新增 `src/utils/` 等分组——当前规模下属过度设计，违反 YAGNI。

## Complexity Tracking

> **本特性无 Constitution Check 违规项，无需豁免。**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| 无 | — | — |

**复杂度论证（无新增复杂度）**：仅新增 1 个同步纯函数与 1 个导出字段；正则一次全局替换完成折叠，无额外抽象、无依赖、无配置项、无状态。相较「为 slugify 新建 `src/utils/slug.js` + 独立测试文件 + 注册表」等方案，本方案改动面最小且契约等价，故不引入。

## Post-Design Constitution Check

Phase 1 产物（`research.md`、`data-model.md`、`contracts/public-api.md`、`quickstart.md`）生成后复检：

| 原则 | 复检结果 | 说明 |
|------|----------|------|
| I. 证据驱动 | PASS | quickstart 给出可复现命令与期望输出；实现阶段须附原始 stdout/stderr 与通过数/分母 |
| II. 单一事实源 | PASS | 仅回写 `docs/architecture.md` 的数据流事实，`docs/requirements.md` 未改；无 ADR 新增需求 |
| III. 人工关口 | PASS | 设计产物交 G2/门②，未越权实现或裁决 |
| V. YAGNI | PASS | 契约/数据模型均限定在单函数范围，无预留扩展点 |
| VI. 可验证交付 | PASS | 验收基线 10 项可逐项脚本化比对；类型契约 7 类输入可枚举 |
| VII. E2E | PASS（N/A + 理由） | 命令证据覆盖全部 FR/SC |

**复检结论**：PASS，无新增违规，无未决 NEEDS CLARIFICATION，可进入 `/speckit-tasks`。
