# Specification Analysis Report — `001-dogfood`（slugify 工具函数与测试）

**分析技能**: `speckit-analyze` 1.4.5（G3 机检门）
**分析日期**: 2026-12-01
**Feature**: `specs/001-dogfood`
**宪法**: `.specify/memory/constitution.md` v2.0.0（2026-12-01 批准）
**性质**: 严格只读分析；本报告不改动 `docs/`、`spec.md`、`plan.md`、`tasks.md` 或任何实现文件。

## 0. 执行上下文（协议步骤 1–2）

- 已完整读取 `.qoder/skills/speckit-analyze/SKILL.md`（280 行）。
- 已检查 `.specify/extensions.yml`：`hooks: {}`，无 `before_analyze` / `after_analyze` 条目，按协议静默跳过，未伪造钩子执行。
- 已从仓库根真实运行：

  ```text
  pwsh -NoProfile -File .specify/scripts/powershell/check-prerequisites.ps1 -Json -RequireSpec -RequireTasks -IncludeTasks
  ```

  退出码 `0`，stdout：

  ```json
  {"FEATURE_DIR":"/workspace/repo/specs/001-dogfood","AVAILABLE_DOCS":["research.md","data-model.md","contracts/","quickstart.md","tasks.md"]}
  ```

  证据：`/workspace/output/evidence/analyze-check-prerequisites.json`。
- 已在分析时点重跑基线（只读）：`npm run build` 退出码 `0`；`npm test` 为 `tests 4 / pass 4 / fail 0`（既有 4 用例），与 tasks T001 的基线假设一致。

**已加载产物**：`spec.md`、`plan.md`、`tasks.md`、`data-model.md`、`contracts/public-api.md`、`quickstart.md`、`research.md`、`checklists/requirements.md`、`docs/requirements.md`、`docs/architecture.md`、`docs/adr/0001-dogfood.md`、宪法 v2.0.0。

## 1. 发现清单（14 项）

| ID | Category | Severity | Location(s) | Summary | Recommendation |
|----|----------|----------|-------------|---------|----------------|
| C1 | Constitution | **CRITICAL** | 宪法 II（「单一事实源」）与「布局」段；`spec.md:90`（FR-005）；`plan.md:62,72`；本报告路径 | 宪法 II 明文规定 `.sdd/requirements.md` / `.sdd/architecture.md` 为唯一事实源，G3 报告应落 `.sdd/features/NNN/analyze-report.md`。本特性的事实源、派生规格与报告全部位于 `docs/` + `specs/001-dogfood/`，FR-005 还将 `docs/requirements.md` 写成 MUST。`plan.md` 以「ADR-0001 设定的最小种子仓既定映射」标 PASS，但 ADR-0001 未点名 `docs/` 是 `.sdd` 的替代路径，产物中也无门②签发的特性级豁免记录。按技能协议，宪法冲突自动定级 CRITICAL，不得靠重新解释消解。 | 由门②/门③以书面形式记录**特性级豁免**（引用 ADR-0001 + seed 布局，含 analyze 报告路径），或走宪法修订（v2.0.0 修订程序）。本分析节点只报告，不修改 `docs/`、规格或宪法。 |
| C2 | Constitution | MEDIUM | 宪法 VII；`plan.md:67`；`tasks.md:119`（T013）；`.sdd/features/001-dogfood/acceptance/` 不存在 | 宪法 VII 要求每个特性覆盖全部 FR/SC 并把验收矩阵入库 `.sdd/features/NNN/acceptance/`，非 UI 项目也不豁免 FR/SC 功能矩阵。plan 仅声明「命令证据覆盖全部 FR/SC」，tasks 只把 quickstart 输出写入 `/workspace/output/evidence/`，未定义验收矩阵产物或入库路径。 | 在 implement/verify 节点增加 `specs/001-dogfood/acceptance/acceptance-matrix.md`（或在与 C1 同一份豁免中说明证据替代位置），逐 FR/SC 链接命令证据与通过数/分母。 |
| F1 | Inconsistency | MEDIUM | `spec.md:116`（SC-001）、`spec.md:92-105`；`quickstart.md:67,130`；`tasks.md:119`（T013） | SC-001 称「固定验收基线 10 项」，基线表有 10 行，但第 104 行把 `null` / `undefined` / `''` 合并为一行；quickstart §4 与 T013 按 **11 条**执行。行为语义等价，但分母口径 10 ≠ 11，门禁核对「100%」时会得到不同分母。 | 由 spec 所有者将 SC-001 改为「10 组 / 11 条可执行用例」，或统一按 11 条表述；同时修正 quickstart §8 C3 的引用说明。 |
| F2 | Inconsistency | MEDIUM | `data-model.md:47-52`（E3 SlugifyError）；`spec.md:107-110`（Key Entities） | data-model 定义实体 E3 `SlugifyError`（`name`/`message` 固定），spec 的 Key Entities 只有「输入文本」与「Slug」，没有错误实体。检测规则 F：数据实体在 data-model 有、在 spec 无。 | 在 spec Key Entities 补「SlugifyError（`name='TypeError'`、`message` 逐字固定）」，或在 data-model 注记 E3 为 FR-004b 的派生视图而非独立实体。 |
| F3 | Inconsistency | MEDIUM | `tasks.md:101-103`（T009）、`tasks.md:142-145`；Phase 依赖 US1→US2→US3 | T009 要求先运行并确认「导出集合/幂等断言在缺失时能失败（红）」，但 T009 位于 T004/T007 之后，此时 `slugify` 已实现并导出，断言必然一次通过，不可能产出红证据；这与任务自身的 TDD 要求及宪法 I 的证据要求冲突。 | 将 T009 明确为「验证（预期一次通过）」，或把导出集合断言前移到 T003 红阶段；禁止事后伪造红输出。 |
| F6 | Inconsistency | MEDIUM | `spec.md:89`（FR-004f）、`spec.md:136`；`tasks.md:118`（T012） | FR-004f 要求 JSDoc 固化 FR-004a~c，但其 FR→SC 映射指向 SC-001/SC-002（行为与类型断言），这两个 SC 不度量 JSDoc；唯一核查是 T012 的人工 `grep` + 比对，没有可机械判定的通过标准。 | 新增一个可机器判定的 SC（如「JSDoc 同时含四步归一、空值/类型、Unicode 口径说明」），或把 FR-004f 映射到 T012 并为其定义明确检查点与证据格式。 |
| U1 | Underspecification | MEDIUM | `spec.md:90,121`（FR-005 / SC-006）；`tasks.md:117`（T011） | SC-006 要求 `docs/requirements.md` 含 FR-004 与变更记录，且「语义与本质规格逐条一致（0 处矛盾）」；T011 只 `grep "FR-004"` 与 `grep "slugify"`，既不校验变更记录字段（日期/特性/原因），也不做语义逐条比对。该 SC 无完整覆盖任务。 | 扩展 T011：校验变更记录表头与数据行，并对 FR-004 条目与 spec FR-004a~c 生成逐条对照清单落盘；或新增独立验收任务。 |
| A1 | Ambiguity | LOW | `spec.md:117`（SC-002）；`quickstart.md` §5；`tasks.md:105`（T006）；FR-004b | SC-002 只要求「4 类非字符串均抛 `TypeError`」，而 FR-004b 要求**所有**非字符串类型；quickstart §5 与 T006 实际验证 7 类。子集口径不会造成失败，但度量分母弱于需求文本。 | 将 SC-002 改为「7 类非字符串（number/boolean/object/array/symbol/bigint/function）+ 3 类空值」，与 quickstart §5、T006 对齐。 |
| A2 | Ambiguity | LOW | `spec.md:151`（Assumptions）；`docs/architecture.md:20-27` | spec Assumptions 仍称 architecture 数据流「仅示例性列举 greet/add」，但 plan 已回写为 `greet/add/slugify` 并新增变更记录；该陈述相对当前工作树已过时，易被误读为文档未同步。 | 改写为「specify 时仅列 greet/add；架构同步由 plan 节点完成」，或删除该句。 |
| D1 | Duplication | LOW | `spec.md:88`（FR-004e）；`plan.md` Summary；`research.md:37`（R4）；`quickstart.md:132`（C6） | 新增用例数目标存在两种陈述：「≥4」（FR-004e / plan / quickstart）与「≥5」（research R4）。两者不冲突（5 也满足 ≥4），但属重复且不一致的计数表述。 | 统一为「≥4（计划 5–6 个 `test(...)` 块）」，research R4 改为「至少 4，计划 5」。 |
| F4 | Inconsistency | LOW | `quickstart.md:136`（§8）；`plan.md` 流程段；`tasks.md` Phase 6（T013） | quickstart §8 写「全部满足方可进入 G2 checklist 与门②」，但 quickstart 由 T013 在 implement/polish 阶段执行，时点在门②与 G3 之后，流程顺序表述冲突。 | 改为「方可进入 verify/converge 与门③」。 |
| F5 | Inconsistency | LOW | `plan.md:125-137`（Post-Design Constitution Check）、`plan.md:61-68` | Pre-design Constitution Check 覆盖 I–VIII；Post-Design 复检只列 I/II/III/V/VI/VII，缺 IV、VIII 且未注明「未受设计影响」。 | 补 IV/VIII 两行复检结论，或明确注明二者不随 Phase 1 设计变化。 |
| G1 | Coverage | LOW | `tasks.md:45`（T002）、`tasks.md:195-212`（追踪矩阵） | T002（基线指纹）未出现在任何 FR/SC 追踪行；属支撑性任务，但检测规则 E 要求任务可映射到需求/故事。 | 在追踪矩阵增加 `T002 → FR-003 / SC-003（基线证据）`。 |
| G2 | Coverage | LOW | `spec.md:73`；`tasks.md:103`（T009）、`tasks.md:118`（T012） | Edge case「已是合法 slug 的输入（`already-a-slug`）保持不变」未被任何任务显式断言；T009 只对 `'Hello, World!'` 做幂等断言（性质间接覆盖，但非该字面值）。 | 在 T003 或 T009 增加 `assert.equal(slugify('already-a-slug'), 'already-a-slug')`。 |

## 2. Coverage Summary

### 2.1 Functional Requirements

| Requirement Key | Has Task? | Task IDs | Notes |
|-----------------|-----------|----------|-------|
| FR-001（greet/add 不变） | Yes | T004, T009, T010 | 导出集合、既有行为与 diff 证据齐备 |
| FR-002（可构建） | Yes | T001, T005, T010, T013 | 基线构建已实测退出码 0 |
| FR-003（测试全绿、既有 4 用例原样） | Yes | T001, T005, T010, T013 | 基线实测 4/4 pass |
| FR-004a（归一规则） | Yes | T003, T004, T005, T013 | 固定基线与 quickstart §4 覆盖 |
| FR-004b（空值/类型契约） | Yes | T006, T007, T008, T013 | 3 类空值 + 7 类非法类型 |
| FR-004c（Unicode 口径） | Yes | T003, T004, T012 | `Héllo 世界` / `中文` / `a😀b` |
| FR-004d（非回归） | Yes | T004, T009, T010 | 导出集合恰为 `add,greet,slugify` |
| FR-004e（测试覆盖 ≥4） | Yes | T003, T006, T009, T013 | 四类各至少 1 条 |
| FR-004f（JSDoc 固化） | Yes（部分） | T004, T007, T012 | 有任务，但 SC 映射不度量 JSDoc（见 F6） |
| FR-005（文档一致性） | Yes（部分） | T011 | 仅 grep，未校验变更记录与语义一致性（见 U1） |

| Success Criterion | Has Task? | Task IDs | Notes |
|-------------------|-----------|----------|-------|
| SC-001 | Yes | T003, T004, T013 | 计数口径 10 vs 11（见 F1） |
| SC-002 | Yes | T006, T007, T008, T013 | 度量分母 4 vs 7 类（见 A1） |
| SC-003 | Yes | T009, T010 | 既有 4 用例 + 导出集合 |
| SC-004 | Yes | T003, T006, T009 | ≥4 用例、四类各 ≥1 |
| SC-005 | Yes | T001, T005, T008, T010, T013 | 构建/测试退出码与通过数 |
| SC-006 | Yes（部分） | T011 | 变更记录/语义一致性未验证（见 U1） |

**覆盖率**：FR 11/11 = 100%；SC 6/6 = 100%（其中 FR-004f、FR-005 的验收深度不足，已单独记为 F6/U1，不改变覆盖率分母语义）。

## 3. Constrained-Field Coverage

| Field (`Entity.field`) | Canonical Location | Implementing Task IDs | Coverage / Consistency Notes |
|------------------------|--------------------|-----------------------|------------------------------|
| `InputText.value` | `data-model.md` E1（L11-19） | T004, T007 | 任务显式引用 `InputText.value` 的三分类与判定顺序；与 spec FR-004b 一致 |
| `Slug.value` | `data-model.md` E2（L30-40） | T004, T009 | T004 引用后置约束（`[a-z0-9-]`、无首尾/连续 `-`）；T009 覆盖幂等 |
| `SlugifyError.name` | `data-model.md` E3（L47-52） | T006, T007 | 固定 `TypeError`，任务断言 `{ name: 'TypeError' }` |
| `SlugifyError.message` | `data-model.md` E3（L47-52） | T006, T007 | 逐字 `slugify() expects a string`，任务逐字断言 |

未发现「任务陈述的字段约束与 data-model 相矛盾」的情形；四个约束字段均有显式 `Entity.field` 引用与实现任务。

## 4. Constitution Alignment Issues

1. **C1（CRITICAL）**：事实源路径与 G3 报告路径违背宪法 II 的字面规定（`.sdd/` vs `docs/` + `specs/`）。plan 已记录 seed 级差异并以 ADR-0001 为依据标 PASS，但 ADR-0001 未明确映射路径，且无门②签发的特性级豁免记录；按宪法 Governance「不得无依据标 PASS」，本分析不能复核为 PASS。**该问题为 seed 仓既有布局问题，非本特性代码引入，但本特性 FR-005 使其显式化。**
2. **C2（MEDIUM）**：宪法 VII 要求的 FR/SC 验收矩阵入库产物缺失；当前仅有 quickstart 命令输出，且落在 `/workspace/output/evidence/`（非仓库内验收目录）。
3. 其余原则（I/III/IV/V/VI/VIII）未发现新的冲突：任务先行红/绿证据、门禁顺序、零依赖、YAGNI、可验证交付均有对应设计（F3 的红证据可行性问题与 I 相关，已单列）。

## 5. Unmapped Tasks

- **T002**（Phase 2 基线指纹）：未出现在 FR/SC 追踪矩阵。属支撑性任务，建议补映射到 FR-003 / SC-003（见 G1）。
- 其余 T001、T003–T013 均可映射到至少一个 FR/SC（见 §2）。

## 6. Metrics

- Total Functional Requirements: **11**（FR-001/002/003/005 + FR-004a–f）
- Total Success Criteria: **6**（SC-001–SC-006）
- Total Tasks: **13**（T001–T013）
- Requirement Coverage: **11/11 = 100%**
- Success-Criteria Coverage: **6/6 = 100%**（2 项验收深度不足，见 F6/U1）
- Findings: **14**（CRITICAL 1 / HIGH 0 / MEDIUM 6 / LOW 7）
- Ambiguity Count: **2**（A1, A2）
- Duplication Count: **1**（D1）
- Critical Issues Count: **1**（C1）

> 说明：本次分析未发现 HIGH 级问题。G3 门禁要求「0 CRITICAL + 0 HIGH」，当前 **C1 未闭环前不满足**，需由门②/门③裁决（特性级豁免或宪法修订），不得由 analyze 节点自行消解。

## 7. Next Actions

1. **C1（阻塞 G3）**：门②/门③就 `.sdd` → `docs/` 的 seed 级映射签发书面特性级豁免（含 analyze 报告路径），或启动宪法修订；在此之前不得宣称宪法合规。
2. **规格修订（由 spec 所有者执行，analyze 只读）**：F1（SC-001 计数）、F2（Key Entities 补错误实体）、F6（FR-004f 的 SC 映射）、A1（SC-002 分母）、A2（Assumptions 过时表述）。
3. **任务修订（由 tasks 所有者执行）**：F3（T009 改为验证或前移红断言）、U1（T011 补变更记录/语义核对）、G1（T002 映射）、G2（补 `already-a-slug` 断言）、D1（统一用例数目标）、F4/F5（流程措辞与复检表）。
4. **C2**：在 implement/verify 产物中补 FR/SC 验收矩阵并明确入库路径（或纳入 C1 豁免说明）。
5. 修复后重跑 `/speckit-analyze`，目标 0 CRITICAL / 0 HIGH，再进入 `/speckit-implement`。
6. 本报告不自动应用任何修改；如需，可在门②/门③批准后由对应 owner 执行编辑。

## 8. Remediation Offer

是否需要我为 Top 5 问题（C1、F1、F3、U1、F6）给出**具体修订 diff 建议**（仅建议，不自动应用）？按协议，任何后续编辑须由用户/门明确批准后执行。

## 9. Evidence Index

- 前置检查：`/workspace/output/evidence/analyze-check-prerequisites.json`（退出码 0）
- 基线构建：`/workspace/output/evidence/analyze-baseline-build.out` / `.exit`（退出码 0）
- 基线测试：`/workspace/output/evidence/analyze-baseline-test.out` / `.exit`（4/4 pass，退出码 0）
- 技能执行台账：`/workspace/output/evidence/skill-run-analyze.json`
- 机器可读发现摘要：`/workspace/output/evidence/analyze-findings.json`

---

**分析结论**：三件核心产物（spec/plan/tasks）在**行为语义**上高度一致，FR/SC 覆盖率 100%，无 HIGH 级缺陷；但存在 1 项未闭环的宪法布局冲突（C1）及 6 项 MEDIUM 一致性问题（计数口径、错误实体缺失、红证据不可行、JSDoc/文档验收深度不足）。按 G3 门禁，C1 处置前不得判定通过。
