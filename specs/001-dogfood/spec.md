# Feature Specification: slugify 工具函数与测试

**Feature Branch**: `001-dogfood`

**Created**: 2026-12-01

**Status**: Draft

**Input**: User description: "dogfood：新增 slugify 工具函数与测试（幂等号 product-wide-e2e-P4C-20261201）。在 src/index.js 新增并导出 slugify(text)，并新增覆盖大小写归一、空白与符号折叠、连续符号、空串/边界及类型契约的测试；既有 greet/add 行为保持不变。"

## Clarifications

### Session 2026-12-01

- Q: 当输入是 number、boolean、object 或 array 等非字符串值时，slugify 应该抛出 `TypeError` 还是先做字符串强转？ → A: 采纳严格类型契约：`null`/`undefined` 返回空串；`typeof text !== 'string'` 的其他输入一律抛 `TypeError('slugify() expects a string')`，与 `add()` 的非有限数 `TypeError` 风格一致；测试新增 `assert.throws(() => slugify(123), TypeError)`。
- Q: 遇到中文、带重音字母或 emoji 时，是否需要在折叠前做 Unicode NFKD 归一、去重音或拼音转写？ → A: 采纳严格文字规则：不做 NFKD 归一、不做拼音/音译；任何非 `[a-z0-9]` 字符（含中文、`é`、emoji）视为分隔符并最终去除首尾 `-`。固化语义：`'Héllo 世界'` → `'h-llo'`、`'中文'` → `''`、纯空白 → `''`，并写入 JSDoc 与测试，避免后续误判为 bug。
- Q: 折叠与边界的验收应锁定哪组具体输入输出基线，新增用例是追加到既有测试文件还是允许顺带重构既有用例？ → A: 采纳固定验收基线：`'Hello, World!'` → `'hello-world'`；`'  Foo---Bar__baz  '` → `'foo-bar-baz'`；`'a--b'` → `'a-b'`；`'---'` 与 `'   '` → `''`；`'ABC 123'` → `'abc-123'`。新增用例追加到 `test/index.test.js`（保持既有 4 个用例原样不动），覆盖大小写归一、空白与符号折叠、连续符号、空串/边界与类型契约。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 从任意文本生成 slug（Priority: P1）

调用方把标题或名称交给 slugify，得到可直接用于 URL 或文件名的稳定小写标识：去除首尾空白，把非字母数字字符的连续段折叠为单个连字符，并裁掉首尾连字符。

**Why this priority**: 这是本需求的核心价值；没有它，特性没有任何可用产出。

**Independent Test**: 以固定基线文本调用 slugify 并逐一比对输出即可独立验证，不依赖其他用户故事。

**Acceptance Scenarios**:

1. **Given** 文本 `Hello, World!`，**When** 调用 slugify，**Then** 返回 `hello-world`。
2. **Given** 文本 `  Foo---Bar__baz  `，**When** 调用 slugify，**Then** 返回 `foo-bar-baz`。
3. **Given** 文本 `ABC 123`，**When** 调用 slugify，**Then** 返回 `abc-123`。

---

### User Story 2 - 明确的空值与类型契约（Priority: P2）

调用方传入缺失值或错误类型时行为可预测：空值得到空串，错误类型立即以明确错误失败，而不是产生难以排查的输出。

**Why this priority**: 该契约决定 API 稳定性与测试断言；若缺失，实现与测试会各自解释。

**Independent Test**: 分别以 `null` / `undefined` / 空串 / number / boolean / object / array 调用，检查返回值或抛出的错误。

**Acceptance Scenarios**:

1. **Given** 输入为 `null`、`undefined` 或空串，**When** 调用 slugify，**Then** 返回 `''`。
2. **Given** 输入为 `123`、`true`、`{}` 或 `[]`，**When** 调用 slugify，**Then** 抛出 `TypeError`，消息为 `slugify() expects a string`。

---

### User Story 3 - 既有能力零回归（Priority: P3）

既有调用方继续以原方式使用 greet 与 add，升级后行为与导出不变。

**Why this priority**: 新增能力不得以破坏既有契约为代价，这是交付底线。

**Independent Test**: 重跑既有 4 个用例，并检查模块导出集合仍包含原有两个函数。

**Acceptance Scenarios**:

1. **Given** 既有 greet/add 调用方式，**When** 升级后调用，**Then** 返回值与错误行为与升级前一致。
2. **Given** 既有 4 个测试用例（未修改），**When** 运行测试套件，**Then** 全部通过。

### Edge Cases

- 输入全部由符号组成（`---`、`!!!`、`___`）→ `''`。
- 输入纯空白（空格/制表/换行）→ `''`。
- 连续符号：`a--b`、`a___b`、`a - b` → `a-b`。
- 首尾符号：`--abc--` → `abc`。
- 含中文/重音字母/emoji：`Héllo 世界` → `h-llo`；`中文` → `''`；`a😀b` → `a-b`。
- 数字与字母混合：`ABC 123` → `abc-123`；纯数字 `123`（字符串）→ `123`。
- 已是合法 slug 的输入（`already-a-slug`）保持不变。
- 非字符串 `123`/`true`/`{}`/`[]` → 抛 `TypeError`；`null`/`undefined` → `''`。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001（对应 `docs/requirements.md` FR-001）**: 库 MUST 继续导出 `greet(name)` 与 `add(a, b)`，既有行为（空白名回退 `Hello, world!`、非有限数抛 `TypeError`）MUST 保持不变。
- **FR-002（对应 FR-002）**: 构建检查（语法校验）MUST 以退出码 0 通过。
- **FR-003（对应 FR-003）**: 测试套件 MUST 全部通过，并保留既有 4 个 greet/add 用例原样。
- **FR-004（对应 FR-004，本特性新增）**: 库 MUST 新增并导出 `slugify(text)`，实现以下可观察契约：
  - **FR-004a 归一规则**: 字符串输入 MUST 依次执行：转小写 → 去除首尾空白 → 将非 `[a-z0-9]` 字符的连续段折叠为单个 `-` → 去除结果首尾 `-`。
  - **FR-004b 空值与类型契约**: `null`/`undefined`/空串 MUST 返回 `''`；其他任何非字符串输入（number/boolean/object/array/symbol/bigint/function 等）MUST 抛出 `TypeError`，消息为 `slugify() expects a string`。
  - **FR-004c Unicode 口径**: MUST NOT 做 Unicode NFKD 归一、去重音或拼音/音译；任何非 `[a-z0-9]` 字符（含中文、`é`、emoji）MUST 视为分隔符（`Héllo 世界` → `h-llo`，`中文` → `''`）。
  - **FR-004d 非回归**: 新增能力 MUST NOT 改变 `greet`/`add` 的导出集合语义或行为。
  - **FR-004e 测试覆盖**: `test/index.test.js` MUST 追加至少 4 个 slugify 用例，覆盖大小写归一、空白与符号折叠、连续符号、空串/边界，以及非字符串类型契约与固定基线映射；既有用例 MUST 保持原样。
  - **FR-004f 文档固化**: 实现处 JSDoc MUST 写明 FR-004a~FR-004c 的语义（含空值、类型与 Unicode 口径），避免后续被误判为缺陷。
- **FR-005（文档一致性）**: `docs/requirements.md` MUST 记录 FR-004（slugify）及变更记录（日期/特性/原因），且与本质规格无矛盾。

### 验收基线（固定映射）

| 输入 | 期望输出 |
|------|----------|
| `Hello, World!` | `hello-world` |
| `  Foo---Bar__baz  ` | `foo-bar-baz` |
| `a--b` | `a-b` |
| `---` | `''` |
| `   ` | `''` |
| `ABC 123` | `abc-123` |
| `Héllo 世界` | `h-llo` |
| `中文` | `''` |
| `null` / `undefined` / `''` | `''` |
| `123`（number） | 抛出 `TypeError` |

### Key Entities

- **输入文本**: 调用方提供的待转换值；可能为空值、字符串或错误类型。
- **Slug**: 由输入文本派生、仅含小写字母/数字与单连字符的稳定标识；无有效字符时表示为空串。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 固定验收基线 10 项 100% 成立（按上表逐项比对）。
- **SC-002**: 类型契约 100% 成立：3 种空值输入返回 `''`，4 类非字符串输入均抛 `TypeError`。
- **SC-003**: 既有 greet/add 行为零回归：既有 4 个用例全部通过，且既有导出仍可用。
- **SC-004**: 新增 slugify 测试用例 ≥ 4 个，且四个规定类别（大小写归一、空白与符号折叠、连续符号、空串/边界）各至少 1 条。
- **SC-005**: 构建检查与测试套件均以退出码 0 结束，测试通过数等于执行总数（无失败）。
- **SC-006**: `docs/requirements.md` 含 FR-004 与变更记录，且其语义与本质规格逐条一致（0 处矛盾）。

验证命令（信息性，仓库既有约定）：`npm run build`（等价 `node --check src/index.js`）与 `npm test`（`node --test`）。

### FR → SC Mapping

| 需求 | 验收 |
|------|------|
| FR-001 | SC-003 |
| FR-002 | SC-005 |
| FR-003 | SC-003, SC-005 |
| FR-004a, FR-004c | SC-001 |
| FR-004b | SC-002 |
| FR-004d | SC-003 |
| FR-004e | SC-004, SC-005 |
| FR-004f | SC-001, SC-002 |
| FR-005 | SC-006 |

## Out of Scope（非目标）

- 不引入第三方运行时依赖。
- 不提供 Unicode 归一、去音标或拼音转写能力。
- 不重构既有 greet/add 实现及既有用例。
- 不修改 `docs/architecture.md` 与 `docs/adr/`（架构同步属 plan 节点职责）。

## Assumptions

- slugify 为同步纯函数：无 IO、无状态、无配置项。
- 运行形态沿用仓库现状（CommonJS 单文件模块、`node --test` 测试），不改变工具链。
- 非 ASCII 语义以 Clarifications Q2 为准；中文/emoji 得到空串或分隔符是「预期行为」，不是缺陷。
- `docs/architecture.md` 的数据流段落仅示例性列举 greet/add；新增同形态纯函数不构成架构变更，故本节点不改动该文档。
- 需求中的幂等号 `product-wide-e2e-P4C-20261201` 仅用于追溯，不影响功能语义。
