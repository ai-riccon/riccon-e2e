# Phase 1 Data Model: slugify 工具函数与测试

**Feature**: `001-dogfood` | **Date**: 2026-12-01 | **Plan**: [plan.md](./plan.md) | **Spec**: [spec.md](./spec.md)

**范围说明**：本特性无持久化、无数据库、无状态机；「数据模型」仅描述函数的输入/输出值域与校验规则，是 API 契约的类型层面表达。实体与规格 `Key Entities` 一一对应。

## 实体

### E1. InputText（输入文本）

| 属性 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `value` | `string \| null \| undefined \| unknown` | 运行时任意值 | 调用方传入的唯一参数 `text` |

**值域分类**（互斥且完备，判定顺序自上而下）：

| 分类 | 运行时条件 | 处理 | 结果 |
|------|-----------|------|------|
| 空值 | `text == null`（`null` 或 `undefined`） | 短路 | `''` |
| 字符串 | `typeof text === 'string'` | 归一化（见 E2 规则） | `Slug` |
| 非法类型 | 其他（number/boolean/object/array/symbol/bigint/function） | 抛出 | `TypeError('slugify() expects a string')` |

**不变量**：

- 参数个数缺失等价于 `undefined`，返回 `''`（与 `greet()` 的省略参数风格一致）。
- 判定必须使用 `typeof`/`== null`，不得依赖真值判断（`0`、`false`、`''` 语义不同：`''` 合法、`0`/`false` 非法）。

### E2. Slug（输出标识）

| 属性 | 类型 | 约束 | 说明 |
|------|------|------|------|
| `value` | `string` | 仅含 `[a-z0-9-]`；不以 `-` 开头或结尾；不含连续 `-`；可为 `''` | 由 `InputText` 派生的稳定标识 |

**派生规则**（FR-004a，严格按序执行）：

1. `toLowerCase()`：大小写归一（`ABC` → `abc`）。
2. `trim()`：去除首尾空白（含空格、制表、换行）。
3. 将匹配 `/[^a-z0-9]+/g` 的**连续段**替换为单个 `-`。
4. 裁剪结果首尾的 `-`（`^-+|-+$` → `''`）。

**不变量**：

- 输出永不为 `null`/`undefined`；无有效字符时为 `''`。
- 幂等：对已是合法 slug 的输出再次 slugify 结果不变（`slugify(slugify(x)) === slugify(x)`）。
- 输出中 `-` 只作为分隔符，不连续、不居首尾。

### E3. SlugifyError（错误）

| 属性 | 类型 | 约束 |
|------|------|------|
| `name` | `'TypeError'` | 固定 |
| `message` | `'slugify() expects a string'` | 逐字固定（FR-004b） |
| 触发条件 | 非空值且 `typeof text !== 'string'` | 同步抛出，不返回 |

## 关系

```text
InputText --(类型分派)--> ''            （空值）
InputText --(归一化 4 步)--> Slug        （字符串）
InputText --(校验失败)-----> SlugifyError（其他类型）
```

- 无实体间持久化关系；`Slug` 与 `InputText` 为 1:1 值映射（可能多对一，如 `'Hello, World!'` 与 `'hello world'` 同得 `hello-world`）。
- 与既有实体无耦合：`greet`、`add` 不受影响（FR-004d）。

## 校验规则汇总

| 编号 | 规则 | 来源 |
|------|------|------|
| V1 | `null`/`undefined` → `''` | FR-004b |
| V2 | 非字符串且非空值 → `TypeError`，消息逐字匹配 | FR-004b |
| V3 | 大小写归一后仅保留 `[a-z0-9]`，其余折叠为单 `-` | FR-004a |
| V4 | 输出裁剪首尾 `-`；全无效字符 → `''` | FR-004a |
| V5 | 不做 NFKD/去重音/拼音；非 ASCII 视为分隔符 | FR-004c |
| V6 | `greet`/`add` 导出与行为不变 | FR-001 / FR-004d |

## 状态转换

N/A。`slugify` 为无状态同步纯函数，同一输入恒定输出，无生命周期与副作用。
