# Tasks: slugify 工具函数与测试

**Feature**: `001-dogfood` | **Date**: 2026-12-01 | **Plan**: [plan.md](./plan.md) | **Spec**: [spec.md](./spec.md)

**Input**: Design documents from `/specs/001-dogfood/`

**Prerequisites**: plan.md（技术栈与结构）、spec.md（US1 P1 / US2 P2 / US3 P3）、research.md（R1–R6 决策）、data-model.md（E1–E3、V1–V6）、contracts/public-api.md（导出集合与 slugify 契约）、quickstart.md（验证命令）

**Tests**: 规格明确要求新增测试（FR-004e：`test/index.test.js` 追加 ≥ 4 个 slugify 用例，既有 4 用例原样保留），故本任务表包含测试任务；按本流程约定采用测试先行，遵循「先写测试 → 确认失败（红）→ 实现 → 转绿」的 TDD 顺序。

**执行说明**: 本文件是后续 implement 节点的执行配方；tasks 节点只生成/更新本文件与 `/workspace/output/` 证据，不执行 T001–T013 中的构建、测试或代码修改。

**Organization**: 按 spec.md 的用户故事分组；同一故事内的任务可独立验证该故事的验收场景。注意：三个故事最终都落在同一对文件（`src/index.js`、`test/index.test.js`）上，因此**跨故事不并行**（见「依赖与执行顺序」）。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 仅当任务写入不同文件且不依赖未完成任务时可并行
- **[Story]**: 所属用户故事（US1 / US2 / US3）；Setup、Foundational、Polish 阶段不带故事标签
- 每个任务都给出确切文件路径或证据落盘路径

## Path Conventions

- **Single project**（plan.md Structure Decision）：源码 `src/index.js`，测试 `test/index.test.js`，规格 `specs/001-dogfood/`
- 运行目录固定为仓库根 `/workspace/repo`
- 本节点（tasks）只写 `specs/001-dogfood/tasks.md` 与 `/workspace/output/` 证据；**不修改** `docs/`、`src/`、`test/` 与其它 specs 正文（实现属后续 implement 节点）

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: 确认工具链与执行前基线，避免后续把既有失败误判为本次引入。

- [x] T001 确认执行环境与脚本：在 `/workspace/repo` 核对 `package.json` 的 `build`=`node --check src/index.js`、`test`=`node --test`、`engines.node >= 20`；运行 `npm run build` 与 `npm test`，把退出码与原始输出（应为 4/4 通过）写入 `/workspace/output/evidence/tasks-baseline-build.out`、`tasks-baseline-build.exit`、`tasks-baseline-test.out`、`tasks-baseline-test.exit`

**Checkpoint**: 基线构建退出码 0、既有测试 4/4 通过，可开始后续任务。

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: 冻结既有实现与测试的基线指纹，作为「仅追加、零回归」的 diff 证据；US1–US3 的实现与验收均以此为准。

**⚠️ CRITICAL**: 本阶段完成前，任何故事任务的「零回归」结论无效。

- [x] T002 对 `src/index.js` 与 `test/index.test.js` 计算 sha256 并保存到 `/workspace/output/evidence/tasks-baseline.sha256`，同时留存 `test/index.test.js` 的既有 4 个用例清单（用例名 + 行号）到 `/workspace/output/evidence/tasks-baseline-tests.txt`

**Checkpoint**: 基线指纹与既有用例清单落盘；后续可用 `git diff` + sha256 证明既有用例未被改写。

---

## Phase 3: User Story 1 - 从任意文本生成 slug (Priority: P1) 🎯 MVP

**Goal**: 字符串输入经「转小写 → 去首尾空白 → 非 `[a-z0-9]` 连续段折叠为 `-` → 去首尾 `-`」得到稳定 slug，并覆盖 clarify 锁定的固定基线与 Unicode 口径。

**Independent Test**: 以 spec.md「验收基线（固定映射）」中的字符串输入逐一调用 `slugify` 并比对输出（`Hello, World!` → `hello-world`、`  Foo---Bar__baz  ` → `foo-bar-baz`、`a--b` → `a-b`、`ABC 123` → `abc-123`、`Héllo 世界` → `h-llo`、`中文` → `''`、`---` → `''`），不依赖 US2/US3 即可验证。

### Tests for User Story 1 ⚠️

> **NOTE: 先写测试并确认其失败（红），再进入实现。**

- [x] T003 [US1] 在 `test/index.test.js` 末尾追加 US1 固定基线用例（至少 4 个 `test(...)` 块，断言使用 `assert.equal`）：大小写归一与标点折叠、首尾空白与连续符号折叠、连续符号/首尾符号、纯符号与 Unicode 口径（`Héllo 世界` → `h-llo`、`中文` → `''`、`a😀b` → `a-b`）；既有 4 个用例逐字不动；随后运行 `npm test` 确认新增用例失败、既有 4 用例仍通过，原始输出存 `/workspace/output/evidence/us1-tests-red.out`

### Implementation for User Story 1

- [x] T004 [US1] 在 `src/index.js` 新增并导出 `slugify(text)` 的字符串归一链路：`toLowerCase()` → `trim()` → `replace(/[^a-z0-9]+/g, '-')` → `replace(/^-+|-+$/g, '')`；按 `data-model.md` `Slug.value` 的后置约束（仅 `[a-z0-9-]`、不以 `-` 开头/结尾、无连续 `-`、可为 `''`）与 `data-model.md` `InputText.value` 的字符串分支实现；JSDoc 写明 FR-004a 四步顺序与 FR-004c Unicode 口径（不做 NFKD/去重音/拼音）；把 `slugify` 加入 `module.exports`（`{ greet, add, slugify }`），既有 `greet`/`add` 实现不改
- [x] T005 [US1] 运行 `node --check src/index.js` 与 `npm test`，确认 T003 用例全部转绿、既有 4 用例仍通过；将构建/测试原始输出与 `pass/tests` 计数存 `/workspace/output/evidence/us1-tests-green.out`，失败则回到 T004 修复

**Checkpoint**: US1 可独立演示：固定基线字符串映射全部成立，`npm run build` 与 `npm test` 退出码 0。

---

## Phase 4: User Story 2 - 明确的空值与类型契约 (Priority: P2)

**Goal**: `null`/`undefined`/`''` 返回 `''`；其余非字符串立即抛 `TypeError('slugify() expects a string')`，错误类型与消息逐字固定。

**Independent Test**: 分别以 `null`、`undefined`、`''`、`123`、`true`、`{}`、`[]`、`Symbol()`、`10n`、函数调用 `slugify`，断言返回值或抛出的 `TypeError.name`/`message`，不依赖 US3。

### Tests for User Story 2 ⚠️

> **NOTE: 先写测试并确认其失败（红），再进入实现。**

- [x] T006 [US2] 在 `test/index.test.js` 追加 US2 用例：`null`/`undefined`/`''` → `''`；`123`、`true`、`{}`、`[]`、`Symbol('x')`、`10n`、`() => {}` 均 `assert.throws(fn, { name: 'TypeError', message: 'slugify() expects a string' })`；覆盖 `data-model.md` `SlugifyError.name` 与 `SlugifyError.message` 的固定值；既有用例不动；运行 `npm test` 确认 US2 新增用例失败（红），输出存 `/workspace/output/evidence/us2-tests-red.out`

### Implementation for User Story 2

- [x] T007 [US2] 在 `src/index.js` 的 `slugify` 入口增加类型分派守卫，严格按 `data-model.md` `InputText.value` 值域分类顺序：`text == null` → 返回 `''`；`typeof text !== 'string'` → 抛 `TypeError('slugify() expects a string')`（消息逐字，满足 `data-model.md` `SlugifyError.name`/`SlugifyError.message`）；不得使用真值判断（`0`/`false` 必须抛错，`''` 必须走字符串路径）；同步补全 JSDoc 的空值与类型说明（FR-004b/FR-004f）
- [x] T008 [US2] 运行 `npm test`，确认 T006 用例转绿且 US1/既有用例不回归；输出与计数存 `/workspace/output/evidence/us2-tests-green.out`；另以 `node -e` 抽查 `slugify(0)`、`slugify(false)` 抛 `TypeError`，输出存 `/workspace/output/evidence/us2-falsy-probe.out`

**Checkpoint**: US1 + US2 契约完整：3 类空值返回 `''`、7 类非字符串抛指定 `TypeError`，固定基线仍全部成立。

---

## Phase 5: User Story 3 - 既有能力零回归 (Priority: P3)

**Goal**: 导出集合恰为 `add,greet,slugify`，`greet`/`add` 行为不变，既有 4 个用例逐字未改，且 slugify 幂等。

**Independent Test**: 断言 `Object.keys(require('../src/index.js')).sort()` 为 `['add','greet','slugify']`；重跑既有 4 用例；`git diff -- test/index.test.js` 仅显示追加；`slugify(slugify(x)) === slugify(x)`。

### Tests for User Story 3 ⚠️

> **NOTE: 先写断言并运行，确认导出集合/幂等断言在缺失时能失败（红）；本故事用例只追加，不改既有用例。**

- [ ] T009 [US3] 在 `test/index.test.js` 追加 US3 用例：导出集合断言（`Object.keys` 排序后等于 `add,greet,slugify`）、`greet`/`add` 既有行为断言（`Hello, riccon!`、空白回退 `Hello, world!`、`add(2,3)===5`、非有限数抛 `TypeError`）、幂等断言（`slugify(slugify('Hello, World!')) === 'hello-world'`）；运行 `npm test` 存 `/workspace/output/evidence/us3-tests.out`

### Implementation for User Story 3

- [ ] T010 [US3] 执行非回归核验：`git diff -- test/index.test.js` 与基线 sha256/用例清单比对，确认既有 4 用例逐字未改、改动仅为追加；运行 `npm run build && npm test` 记录 `# pass`/`# tests`；将 diff、导出集合输出、通过数存 `/workspace/output/evidence/us3-nonregression.out` 与 `us3-test-diff.patch`；若既有用例被改动则判定失败并回退

**Checkpoint**: 三个故事均独立可验证；导出集合与既有行为零回归有 diff 与命令证据。

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: 契约文档一致性、JSDoc 固化与 quickstart 全链路验证（只读核查，不修改 `docs/`）。

- [ ] T011 [P] 只读核对事实源一致性：`grep -n "FR-004" docs/requirements.md` 与 `grep -n "slugify" docs/architecture.md`，确认 FR-004 与数据流已记录；**本节点禁止修改 `docs/`**，发现不一致只记录到返回摘要与 `/workspace/output/evidence/tasks-doc-check.txt`，不擅自回写
- [ ] T012 [P] 按 `data-model.md` V1–V6 逐条核对 `src/index.js` 的 JSDoc 与实现（空值/类型/Unicode/归一/非回归），确认 FR-004f；命令 `grep -n "slugify" src/index.js` 与人工比对结果存 `/workspace/output/evidence/tasks-jsdoc-check.txt`；发现不符回到 T004/T007，不在本任务直接改代码
- [ ] T013 按 `quickstart.md` §2–§6 依次执行构建、测试、固定基线 11 项、7 类类型契约、导出集合/幂等/非回归命令，保存原始 stdout/stderr 与退出码到 `/workspace/output/evidence/quickstart-build.out`、`quickstart-test.out`、`quickstart-baseline.out`、`quickstart-types.out`、`quickstart-exports.out`；期望 11/11、7/7、exports=`add,greet,slugify`、全部退出码 0，任一失败按阻塞处理

**Checkpoint**: 全部 FR/SC 均有可复现命令证据，可进入 `/speckit-analyze`（G3）。

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: 无依赖，可立即开始
- **Foundational (Phase 2)**: 依赖 T001 的基线输出；完成后才可对任何故事下「零回归」结论
- **User Stories (Phase 3–5)**: 均依赖 Phase 1–2 完成；故事间因**共享同一文件**而必须串行（US1 → US2 → US3）
- **Polish (Phase 6)**: 依赖 US1–US3 全部完成

### User Story Dependencies

- **US1 (P1)**: 依赖 Foundational；不依赖 US2/US3
- **US2 (P2)**: 逻辑上可独立测试类型契约，但实现与测试都落在 `src/index.js` / `test/index.test.js`，故须在 US1 之后进行以避免同文件冲突
- **US3 (P3)**: 依赖 US1（`slugify` 已导出）与 US2（契约完整）后的最终形态

### Within Each User Story

- 测试任务（T003/T006/T009）必须先写并确认失败，再进入实现
- US1：T003（红）→ T004（实现）→ T005（绿）
- US2：T006（红）→ T007（实现）→ T008（绿）
- US3：T009（断言）→ T010（非回归核验）
- 每个故事在自己的 Checkpoint 处停下并独立验证，通过后再进入下一优先级

### Parallel Opportunities

- Setup/Foundational 各只有 1 个任务，无并行空间
- US1/US2/US3 内部任务存在「测试 → 实现 → 验证」的串行依赖，且同写一个文件，**不标记 [P]**
- 唯一并行点：T011 与 T012 读取不同文件、互不依赖，可同时执行
- 若强行并行多个故事，会因 `test/index.test.js` 与 `src/index.js` 同文件写入产生冲突，禁止

---

## Parallel Example

```bash
# Phase 6 可并行执行（只读核查，不同目标文件）：
Task: "T011 只读核对 docs/requirements.md 的 FR-004 与 docs/architecture.md 的 slugify 记录"
Task: "T012 按 data-model.md V1–V6 核对 src/index.js 的 JSDoc 与实现"
```

各用户故事内部无并行任务（同一文件串行），故不提供故事级并行示例。

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. 完成 Phase 1：基线构建/测试
2. 完成 Phase 2：冻结实现与测试指纹
3. 完成 Phase 3：US1 字符串归一
4. **STOP and VALIDATE**：按 spec 固定基线字符串逐项比对，构建与测试退出码 0
5. 可作为最小演示增量；但**对外交付前必须叠加 US2**，否则 SC-002 类型契约不成立

### Incremental Delivery

1. Setup + Foundational → 基线可信
2. US1 → 固定基线字符串全绿（MVP 演示）
3. US2 → 空值/类型契约补齐，API 可交付
4. US3 → 导出集合/既有行为/幂等有 diff 证据，零回归确认
5. Polish → quickstart 全链路 + 文档只读核对，进入 G3

### Parallel Team Strategy

本特性为单文件扩展，**不建议多人并行**：US1/US2 会同时改 `src/index.js` 与 `test/index.test.js`。若必须分工，仅可让一人串行实现，另一人只做 Phase 6 的只读核查（T011/T012）。

---

## 追踪矩阵（FR/SC → 任务）

| 需求 | 任务 | 验收证据 |
|------|------|----------|
| FR-001 / FR-004d（greet/add 不变） | T004、T009、T010 | `us3-nonregression.out`、`us3-test-diff.patch` |
| FR-002（可构建） | T001、T005、T010、T013 | `tasks-baseline-build.*`、`quickstart-build.out` |
| FR-003（测试全绿、既有 4 用例原样） | T001、T005、T010、T013 | `quickstart-test.out`、`us3-test-diff.patch` |
| FR-004a（归一规则） | T003、T004 | `us1-tests-green.out`、`quickstart-baseline.out` |
| FR-004b（空值/类型契约） | T006、T007、T008 | `us2-tests-green.out`、`quickstart-types.out` |
| FR-004c（Unicode 口径） | T003、T004 | `us1-tests-green.out` |
| FR-004e（测试覆盖 ≥4） | T003、T006、T009 | `npm test` 用例清单与通过数 |
| FR-004f（JSDoc 固化） | T004、T007、T012 | `tasks-jsdoc-check.txt` |
| FR-005（文档一致性，只读） | T011 | `tasks-doc-check.txt` |
| SC-001/SC-002 | T003–T008、T013 | 11/11 基线、7/7 类型契约 |
| SC-003 | T009、T010 | 导出集合 + 既有 4 用例 diff |
| SC-004 | T003、T006、T009 | 新增 ≥4 用例且四类各 ≥1 |
| SC-005 | T001、T005、T008、T010、T013 | 构建/测试退出码与通过数 |
| SC-006 | T011 | `grep` 输出 |

## 数据模型约束落点（data-model.md → 任务）

| 约束字段/规则 | 落点任务 |
|---------------|----------|
| `data-model.md` `InputText.value`（空值/字符串/非法类型三分类） | T004、T007 |
| `data-model.md` `Slug.value`（仅 `[a-z0-9-]`、无首尾/连续 `-`、可空、幂等） | T004、T009 |
| `data-model.md` `SlugifyError.name`（固定 `TypeError`） | T006、T007 |
| `data-model.md` `SlugifyError.message`（逐字 `slugify() expects a string`） | T006、T007 |
| V1/V2（空值与类型） | T006、T007 |
| V3/V4（折叠与裁剪） | T003、T004 |
| V5（Unicode 不做归一） | T003、T004、T012 |
| V6（greet/add 不变） | T009、T010 |

## Notes

- [P] 任务 = 不同文件、无依赖；本特性受单文件约束，故事内不并行
- 测试先行的「红」证据与「绿」证据都必须落盘，禁止只勾选任务
- 本节点不实现代码、不改 `docs/`、不改其它 specs 正文；发现规格问题记录到返回摘要
- 每个 Checkpoint 都可停下独立验证；失败按阻塞处理并保留原始输出
- 避免：模糊任务、同文件并行、跳过红/绿证据、以任务勾选替代命令输出
