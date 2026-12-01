# riccon Constitution

## Core Principles

### I. 证据驱动验收（NON-NEGOTIABLE）

「完成」必须由独立于执行者的证据支撑：落盘产物、真实执行的命令输出、通过数/分母、可追溯文件路径。执行者摘要不是证据；tasks 勾选不是证据；对话声明不是证据。任何「无问题/已收敛/已通过」必须附原始输出或产物链接。具名 speckit 步骤须有执行证据（skill-runs 记录通道与产物），无记录 = 未执行。
依据：FR-13/14、AC-2；愿景「凭什么验收」。

### II. 单一事实源

`.sdd/requirements.md` 与 `.sdd/architecture.md` 是项目唯一事实源，存活在 Git 仓库；`specs/NNN/` 是单特性派生快照，必须引用 `.sdd` 章节、不得与事实源矛盾。需求/架构变更经评审门确认后即时回写并记录变更（日期/特性/原因）。新需求与既有文档矛盾时标记「⚠️ 待确认冲突」上升人审，绝不悄悄改写。架构决策写入 `.sdd/adr/`。
依据：ADR-0002、FR-20/21。

### III. 人工关口与独立审计

关键决策（需求基线、实现前、交付前、SOP 发布、知识合入、宪法修订）必须经人工评审门；AI 提案、人决定；门不超时自动放行。质量门禁 G1（clarify）/G2（checklist）/G3（analyze）为机检门：真实执行、证据落盘、未通过自动阻断。**审计与实现角色隔离**：实现者（spec-builder）不审计自己的产出；converge、终局全量回归、E2E 验收、bug-test 由 spec-auditor 在独立会话执行，结论落盘为唯一凭据。所有审批/打回/发布/用户管理全量审计（谁/何时/凭什么证据），审计记录 append-only、永久保留。
依据：FR-2/25、NFR-3/4、AC-5；愿景「谁负责」。

### IV. 流程资产不可变版本

SOP 定义、角色提示词库与**智能体规则文件**（`~/.qoder-cn/agents/spec-*.md`）不可变版本化：版本头必填，回滚 = 追加新版本；运行创建时冻结 workflowSnapshot；改进提案必须人审后应用，禁止自动写回。规则修订走 R-DOC-04 流程（改 agent 文件＋版本递增＋规则库 README 记录）。协议、宪法、测试标准三者一致性是每次阶段转换的自检项。
依据：FR-17/18、LoopForge 借鉴④⑧。

### V. 简单性与边界诚实（YAGNI）

模块化单体、单机、单团队；不预建多租户/HA/独立知识库；v2 推迟项记录在案防范围漂移。安全边界诚实声明：仅可信内网使用，不承诺公网暴露安全。新增复杂度必须在 plan 中论证，无论证不得引入。
依据：ADR-0003/0004、requirements §1.4 推迟清单。

### VI. 可验证交付与分层测试

每次交付必须附可复现验证证据（对照基线通过数/分母）。测试档位按 `.sdd/testing-standards.md`（L0–L5）：**批次 = L1 全量 + L2 闭包定向；终局 = L3 全量一次 + E2E**；L2 选择集为「变更文件 → 映射测试 ∪ 受影响共享基座/夹具依赖闭包」；横切变更（迁移/安全矩阵/错误包/依赖构建/ArchUnit/共享测试基座/跨模块接口）强制闭包加宽并在终局必查，**不触发中途全量**。一次性失败至少复跑 2 次判定 flake/缺陷。测试不得硬编码易腐化事实；修改既有测试须声明非削弱性质。引擎契约校验/打回/检查点恢复为必测项，恢复能力必须实测。构建绿 ≠ 运行时绿（构建配置/分包/依赖变更须追加无头加载或真实栈检查）。
依据：AC-3/4/6、ADR-0001 后果、NFR-2。

### VII. 真实环境行为验收（E2E）

每个特性的验收必须覆盖**全部 FR 与 SC**：UI 类以真实浏览器操作验证（模拟真实用户）并逐检查点截图；非 UI 类以命令证据验证。验收矩阵、截图与视觉/UX 评审入库 `.sdd/features/NNN/acceptance/`，**禁止 gitignore 验收证据**；真实栈测试禁 mock 被测对象；CRITICAL/HIGH 的 UX 问题阻断门③。无 UI 项目：E2E 与 UX 记「N/A + 理由」，但 FR/SC 功能矩阵不豁免。证据预算：每特性截图 ≤100 张且 ≤20MB，超限须用户批准。

### VIII. 状态与续跑正确性

编排状态存于 `.sdd/state/`：`current.json`（唯一当前态：特性/阶段/门/基线/会话台账/裁决/下一步）+ `state-log.md`（只追加事件归档）+ `skill-runs/<feature>.md`（skill 执行台账，含通道）+ `batches/`（批次报告）。续跑只读当前态与磁盘产物；与磁盘矛盾以磁盘为准。记忆负责流畅，磁盘负责正确。

## 安全与技术约束

- 密钥（模型 key/Git token）MUST AES-GCM 加密存储于 DB，主密钥来自环境变量；按轮注入容器、用后即焚；Git askpass 仅应答 github.com。
- 沙箱 MUST 配置 CPU/内存限额与运行超时；容器内执行器权限预配为受限白名单。
- 技术栈：Java 21 + Spring Boot + MySQL 8 + React/TypeScript + Flyway；模块间显式接口调用，禁止跨模块直读他模块表。
- engine 不得为 spec-driven 增加专用节点类型；methodology 不得绕过 engine 直接调度执行（ADR-0005 边界）。
- 运行日志/产物默认保留 90 天（可配置）；审计记录永久。
- 依据：NFR-1/3/5/6、ADR-0003/0004/0005。

## 开发流程与评审门

- **布局**：流程产物统一 `.sdd/`（requirements/architecture/adr/testing-standards/lessons/templates/state/features/bugs 证据）；spec-kit 产物留原位置（`.specify/`、`specs/NNN/` 的 spec/plan/tasks/research/data-model/contracts/checklists）。`.sdd/` 必须入库。
- **入口 A（需求）**：grilling 澄清 → `.sdd` 事实源更新/宪法草案 → 门① → `/speckit-specify` → G1 `/speckit-clarify` → `/speckit-plan` → G2 `/speckit-checklist`（未勾选项门②前处置）→ 门② → `/speckit-tasks` → G3 `/speckit-analyze`（0 CRITICAL + 0 HIGH，报告落盘 `.sdd/features/NNN/analyze-report.md`）→ 分批实现（spec-builder，批次报告 `.sdd/state/batches/`）→ converge + 终局 L3 全量 + E2E（spec-auditor，交付 HEAD 一次）→ 门③。
- **入口 B（bug）**：assess（spec-lead，只写 assessment.md）→ 门①′ → fix（spec-builder，单一写者＋Deviations）→ test（spec-auditor 独立，复现必须真实执行，verdict 不夸大）→ 门②′。
- **门禁与核验**：三道门（门① 事实源/宪法/拆分；门② spec+plan+checklist 处置；门③ 交付前，材料含 converge-report / l3-evidence / acceptance-matrix / ux-review / analyze-report / 豁免记录）。每批返回后 spec-lead 独立核验（当前 HEAD 重跑本批 L2 闭包选择集；对照基线；横切机械对照）。全部批次完成后委派 spec-auditor 一次执行 converge + 终局 L3 + E2E；3 轮未收敛上升用户。
- **git**：代码工作在分支（NNN-短名 / iterate/NNN-主题 / fix/<slug>）；纯事实源文档变更门①通过后提交 master；按阶段 commit；不 push、不发 PR（远端操作需用户明确指示）；验收证据必须入库。
- **状态**：`.sdd/state/` 双文件与台账（原则 VIII）；阶段转换从磁盘重锚定。
- **依据**：spec-kit agentic SDD 文档、SDD 智能体体系 v2.1.0 规则（R-GAT/R-TST/R-VER/R-BUG/R-STA）、demo 试点复盘（2026-12-01）。

## Governance

- 本宪法优先于其他实践。特性 plan MUST 执行 Constitution Check；冲突作为 CRITICAL 上升用户裁决（记录在案的特性级豁免，或宪法修订），不得无依据标 PASS。
- 修订程序：提案（含 Sync Impact Report）→ 用户批准 → 版本递增（MAJOR：原则移除/重定义/新增原则；MINOR：章节实质扩展；PATCH：措辞澄清）→ 回写本文件（追加版本注释，不删除历史）。
- 合规评审：每道评审门核查宪法合规；协议-宪法-测试标准三方一致性为阶段转换自检项；复杂度必须在 plan 论证。
- 运行时开发指引见 `.sdd/state/` 与 `.sdd` 事实源文档。

**Version**: 2.0.0 | **Ratified**: 2026-11-29 | **Last Amended**: 2026-12-01

<!-- v1.1.0 (MINOR): 新增分层测试条款（docs/testing-standards.md L0–L5 引用 + 构建绿≠运行时绿 + 门③ E2E 三维证据）。Sync Impact：不改既有原则语义；I/VI 证据要求保留；plan-template Constitution Check 无需改动；用户 2026-11-29 批准。 -->
<!-- v1.1.1 (PATCH): 流程执行细则对齐 spec-kit 语义——converge 于 implement 阶段完成后全量一次（不逐批）；批次核验档位按变更影响面定向、横切全量。Sync Impact：原则 I/III/VI 语义不变；testing-standards §3 兼容无需改；产品代码零影响；用户 2026-11-29 批准。 -->
<!-- v1.1.2 (PATCH): 全量执行者与时点收紧——L3 仅在当前 spec 全部 task 完成后由 spec-driver 执行一次；批次（含横切批）不跑 L3，横切以 L2 扩选覆盖；converge 审计角色不执行全量（复核原始输出+定向抽查+逐项义务核查）。Sync Impact：原则 I/VI 证据要求不变（全量保留、审计独立性以复核体现）；testing-standards §0/§2/§3/§4/§7 同步回写；产品代码零影响；用户 2026-11-30 指令批准。 -->
<!-- v2.0.0 (MAJOR): SDD 智能体体系 v2.1.0 迁移——原则 I/III/VI 强化（通道证据、机检门禁、独立审计角色 spec-auditor、三时刻测试契约），新增 VII（E2E 行为验收）与 VIII（状态与续跑正确性）；事实源与流程产物迁移 .sdd/ 布局；安全与技术约束不变。Sync Impact 要点：事实源/流程产物迁 .sdd/；testing-standards 同步重写；plan Constitution Check 自 007 起适用，历史证据不回改；产品代码零影响。用户 2026-12-01 批准。 -->
