# Phase 0 Research: slugify 工具函数与测试

**Feature**: `001-dogfood` | **Date**: 2026-12-01 | **Plan**: [plan.md](./plan.md)

**目的**：消解 Technical Context 中的未知项。澄清阶段（G1，31/31 通过）已锁定类型契约、Unicode 口径与固定验收基线，本阶段不再存在 NEEDS CLARIFICATION；以下记录技术选型、实现策略与文档同步的决策依据。

## R1. 非字符串输入的类型契约

- **Decision**: `null` / `undefined` 返回 `''`；其余 `typeof text !== 'string'`（number、boolean、object、array、symbol、bigint、function）一律抛 `TypeError('slugify() expects a string')`；空串走字符串路径自然得到 `''`。
- **Rationale**: 与既有 `add()` 的「非法输入立即抛 `TypeError`」风格一致（FR-004b）；隐式 `String()` 强转会掩盖调用方错误（`{}` → `'object-object'`），使失败延迟到下游；严格契约让测试断言稳定、API 语义可预测。该选择由澄清 Q1 团队答案确认。
- **Alternatives considered**:
  - `String(text)` 后 slugify（`slugify(123) === '123'`、`slugify(['A b']) === 'a-b'`）：被否，违背团队锁定的严格契约，且数组/对象结果依赖 `toString` 实现，不稳定。
  - 对非字符串静默返回 `''`：被否，会把编程错误伪装成合法空结果，难以排查。
- **Implementation note**: 判定顺序为 `text == null` → `typeof text !== 'string'` → 字符串处理；错误消息必须逐字为 `slugify() expects a string`。

## R2. Unicode 归一与音译策略

- **Decision**: 不做 Unicode NFKD 归一、不去重音、不做拼音/音译；任何不属于 `[a-z0-9]` 的字符（含中文、`é`、emoji、全角字符）都视为分隔符。固化语义：`'Héllo 世界'` → `'h-llo'`，`'中文'` → `''`，`'a😀b'` → `'a-b'`。
- **Rationale**: 澄清 Q2 明确采纳严格文字规则；`toLowerCase()` 已负责大小写归一（含 `İ` 等语言相关映射的 Node 默认行为），额外 NFKD 会引入 `String.prototype.normalize` 依赖与重音剥离的隐性语义，超出需求且难以在无依赖前提下保证跨环境一致。把「中文得到空串」写入 JSDoc 与测试，避免后续被误判为缺陷（FR-004c/FR-004f）。
- **Alternatives considered**:
  - `normalize('NFKD').replace(/\p{Diacritic}/gu, '')`：被否，需求明确非目标；且改变验收基线（`Héllo` 会变 `hello`）。
  - 中文拼音转写：被否，需第三方库/大词表，违反零依赖约束（宪法 V）。
- **Implementation note**: 正则使用 `/[^a-z0-9]+/g`，在 `toLowerCase()` 之后执行；不使用 `\w`（含下划线与 ASCII 差异）或 `\p{L}`（会保留非 ASCII 字母）。

## R3. 归一化算法与边界处理

- **Decision**: 单链实现 `text.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')`；`trim()` 只去首尾空白，内部空白由第二段正则折叠为 `-`；末尾裁剪使用 `^-+|-+$` 以覆盖折叠后可能产生的多连字符边界。
- **Rationale**: 与 FR-004a 的四步顺序逐条对应，可读且可审计；两次正则均为线性扫描，O(n)；无需循环或状态机。`trim()` 先行保证「纯空白 → `''`」，避免先替换再裁剪产生多余中间串。
- **Alternatives considered**:
  - 逐字符状态机：被否，代码量与测试面更大，收益为零。
  - `split` + `filter` + `join`：被否，需先按非字母数字切分且要处理空段，逻辑更绕。
  - 依赖 `slugify` 第三方包：被否，违反零依赖约束。
- **Implementation note**: `^-+|-+$` 中的交替分支保证首尾各自裁剪；不使用 `trim('-')`（会与「先 trim 空白」语义混叠）。

## R4. 测试组织与用例基线

- **Decision**: 在既有 `test/index.test.js` **追加**用例，既有 4 个用例逐字保留、不重构；至少新增 5 个 `test(...)` 块，覆盖：① 大小写归一与固定基线；② 空白/符号折叠；③ 连续符号与首尾符号；④ 空串/纯空白/纯符号边界；⑤ 非字符串类型抛 `TypeError`；⑥ Unicode 口径。使用 `node:test` + `node:assert/strict` 的 `assert.equal` / `assert.throws`。
- **Rationale**: 澄清 Q3 锁定「追加、不动既有用例」，保证 FR-003/SC-003 的零回归可被 diff 证明；用例数 ≥ 4 且四类各至少 1 条（SC-004）；固定映射表（spec 验收基线）直接作为断言数据，避免实现与测试各自解释。
- **Alternatives considered**:
  - 新建 `test/slugify.test.js`：可行但被否，需求要求「追加到 `test/index.test.js`」，且单文件便于核对既有用例未变。
  - 参数化表驱动单用例：被否，单用例失败定位粒度差，且不利于按类别核对 SC-004。
  - 快照测试：被否，纯字符串映射用显式断言更直观、无额外产物。
- **Implementation note**: 类型契约断言至少含 `assert.throws(() => slugify(123), TypeError)`；消息可用 `assert.throws(fn, { name: 'TypeError', message: 'slugify() expects a string' })` 固化。

## R5. 依赖、构建与工具链

- **Decision**: 不新增任何依赖；构建继续用 `npm run build`（`node --check src/index.js`），测试继续用 `npm test`（`node --test`）；不改 `package.json`。
- **Rationale**: 需求非目标与宪法 V/VI；`node --check` 能捕获语法错误，`node --test` 覆盖行为，二者已足够验证单文件纯函数；无构建产物可避免「构建绿 ≠ 运行时绿」的额外风险面（Node 直接执行源文件）。
- **Alternatives considered**:
  - 引入 ESLint/Prettier/TypeScript：被否，超出需求、增加依赖与配置，dogfood 目标是最小真实链路。
  - 引入测试覆盖率工具：被否，SC 未要求覆盖率阈值，新增依赖不划算。

## R6. 单一事实源同步策略

- **Decision**: `docs/requirements.md` 已由上游 specify 写入 FR-004 与变更记录，本节点**只读不改**；`docs/architecture.md` 的「数据流」段落目前写「`greet/add` 纯函数」，实现后若不更新将与事实不符，故本节点做最小事实性回写（改为 `greet/add/slugify`）并新增「变更记录」表（日期/特性/原因）。**不新增 ADR**：本特性无新的架构/技术决策（仍是零依赖、单模块、同形态纯函数），ADR 只记录决策而非事实枚举。
- **Rationale**: 宪法 II 要求事实源变更即时回写并记录；spec「Out of Scope」明示架构同步属 plan 节点职责；spec「Assumptions」所述「本节点不改动该文档」指 clarify 节点。无决策变更时不虚构 ADR，避免决策日志贬值。
- **Alternatives considered**:
  - 不改 `docs/architecture.md`：被否，其数据流枚举将遗漏 `slugify`，形成事实源与实现的不一致。
  - 为「新增一个纯函数」写 ADR-0002：被否，无备选架构被取舍，属事实同步而非决策；若强行立项会稀释 ADR 信号。
- **Conflict check**: 已逐条核对 `docs/requirements.md`、`docs/architecture.md`、ADR-0001，未发现矛盾，无待确认冲突项。

## Open Questions

无。Technical Context 中无 NEEDS CLARIFICATION，全部未知项已由上表决策关闭。
