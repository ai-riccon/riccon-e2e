# Public API Contract: `riccon-dogfood-seed` 模块导出

**Feature**: `001-dogfood` | **Date**: 2026-12-01 | **Plan**: [plan.md](../plan.md) | **Data Model**: [data-model.md](../data-model.md)

**契约类型**：CommonJS 库的公开 API（`require('../src/index.js')` 返回的导出集合）。本仓无 HTTP/CLI/事件接口，模块导出即全部外部契约。

## 1. 导出集合

```js
const { greet, add, slugify } = require('./src');
```

| 导出名 | 类型 | 状态 | 契约 |
|--------|------|------|------|
| `greet` | `(name?: string) => string` | 既有（不变） | 见 §3 |
| `add` | `(a: number, b: number) => number` | 既有（不变） | 见 §4 |
| `slugify` | `(text?: string \| null) => string` | **本特性新增** | 见 §2 |

**不变量**：导出集合恰为上述 3 个自有键；新增 `slugify` 不得移除、重命名或改变 `greet`/`add` 的行为（FR-001 / FR-004d）。

## 2. `slugify(text)` — 本特性契约

### 2.1 签名

```ts
function slugify(text?: string | null): string
```

同步、纯函数：无 IO、无状态、无副作用、无配置；同一输入恒返回同一输出。

### 2.2 前置条件与类型分派

| 输入 | 行为 | 输出 |
|------|------|------|
| `undefined` / 省略参数 | 短路返回 | `''` |
| `null` | 短路返回 | `''` |
| `''` | 字符串路径 | `''` |
| `string`（非空） | 归一化 | `Slug`（见 §2.3） |
| number / boolean / object / array / symbol / bigint / function | 抛出 | `TypeError`（见 §2.4） |

### 2.3 归一化语义（后置条件）

按序执行，不可交换：

1. 转小写；
2. 去除首尾空白（空格/制表/换行等 `String.prototype.trim` 语义）；
3. 非 `[a-z0-9]` 字符的**连续段**折叠为单个 `-`；
4. 去除结果首尾 `-`。

**后置条件（对任意返回的 `slug`）**：

- `typeof slug === 'string'`
- `/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug === ''`
- `slugify(slug) === slug`（幂等）

**Unicode 口径**：不做 NFKD 归一、不去重音、不做拼音/音译；中文、`é`、emoji、全角字符均视为分隔符（FR-004c）。

### 2.4 错误契约

| 条件 | 错误 | 消息 |
|------|------|------|
| 非空值且 `typeof text !== 'string'` | `TypeError` | `slugify() expects a string` |

- 同步抛出，不返回部分结果；
- 消息逐字固定（区分大小写与括号），供调用方与测试断言；
- `null`/`undefined` **不**抛错（属空值契约，而非非法类型）。

### 2.5 固定验收基线（契约示例，同时作为测试断言）

| 输入 | 输出 | 覆盖点 |
|------|------|--------|
| `'Hello, World!'` | `'hello-world'` | 大小写 + 标点折叠 |
| `'  Foo---Bar__baz  '` | `'foo-bar-baz'` | 首尾空白 + 连续符号 |
| `'a--b'` | `'a-b'` | 连续符号折叠 |
| `'---'` | `''` | 纯符号边界 |
| `'   '` | `''` | 纯空白边界 |
| `'ABC 123'` | `'abc-123'` | 字母数字混合 |
| `'Héllo 世界'` | `'h-llo'` | 非 ASCII 分隔 |
| `'中文'` | `''` | 全非 ASCII |
| `null` / `undefined` / `''` | `''` | 空值 |
| `123`（number） | 抛 `TypeError` | 类型契约 |

## 3. `greet(name)` — 既有契约（不回归）

```ts
function greet(name?: string): string
```

- 字符串：`Hello, ${name.trim()}!`；`trim()` 后为空则回退 `world`。
- 非字符串/省略：按空白处理，返回 `'Hello, world!'`。
- 不抛错。

## 4. `add(a, b)` — 既有契约（不回归）

```ts
function add(a: number, b: number): number
```

- 两参数均为有限数：返回和（`a + b`）。
- 任一非有限数（含 `NaN`/`Infinity`/非 number）：抛 `TypeError('add() expects finite numbers')`。

## 5. 契约验证

对应可运行验证步骤见 [quickstart.md](../quickstart.md)；类型与校验规则见 [data-model.md](../data-model.md)。实现阶段的测试须至少覆盖 §2.5 全部 10 项与 §1 的导出集合断言。
