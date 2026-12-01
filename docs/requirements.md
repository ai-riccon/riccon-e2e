# 需求（dogfood seed）

> 用途：riccon 产品级验收 AC-1 的真实可读事实源。内容最小但真实，供澄清、规划与交付链路使用。

## FR-001 问候与求和

提供两个纯函数：

- `greet(name)`：返回字符串 `Hello, <name>!`（name 为空白时返回 `Hello, world!`）。
- `add(a, b)`：返回两数之和（非有限数输入抛出 `TypeError`）。

## FR-002 可构建

`npm run build` 必须通过（语法检查 `node --check src/index.js`）。

## FR-003 可测试

`npm test`（`node --test`）必须通过，且至少覆盖：

- `add` 的常规用例与非法输入；
- `greet` 的命名与空名兜底。

## FR-004 slugify 工具函数（2026-12-01 新增）

新增并导出 `slugify(text)`：

- 字符串输入：转小写；去除首尾空白；把非 `[a-z0-9]` 字符的连续段折叠为单个 `-`；去除结果首尾 `-`。
- `null` / `undefined` / 空串：返回空串 `''`。
- 其他非字符串类型（number/boolean/object/array 等）：抛出 `TypeError('slugify() expects a string')`，与 `add()` 的非有限数 `TypeError` 风格一致。
- 不做 Unicode NFKD 归一、不做拼音/音译：中文、带重音字母、emoji 均按分隔符处理（`'Héllo 世界'` → `'h-llo'`，`'中文'` → `''`）。
- 固定验收基线：`'Hello, World!'` → `'hello-world'`；`'  Foo---Bar__baz  '` → `'foo-bar-baz'`；`'a--b'` → `'a-b'`；`'---'` / `'   '` → `''`；`'ABC 123'` → `'abc-123'`。
- 既有 `greet` / `add` 导出与行为保持不变；新增 slugify 用例追加到 `test/index.test.js`，既有 4 个用例原样保留。

## 非目标

- 不引入第三方运行时依赖；
- 不提供 HTTP 服务或持久化；
- 不做 Unicode 归一/去音标/拼音转写，不重构既有 greet/add。

## 变更记录

| 日期 | 特性 | 变更 | 原因 |
|------|------|------|------|
| 2026-12-01 | 001-dogfood | 新增 FR-004 slugify 工具函数与测试要求；补充非目标中的 Unicode 口径 | product-wide-e2e P4-C AC-1 全模板 dogfooding 真实需求（幂等号 product-wide-e2e-P4C-20261201） |
