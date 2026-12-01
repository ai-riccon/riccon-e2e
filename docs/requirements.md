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

## 非目标

- 不引入第三方运行时依赖；
- 不提供 HTTP 服务或持久化。
