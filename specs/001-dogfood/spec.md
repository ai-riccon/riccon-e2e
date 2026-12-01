# 特性规格：001-dogfood

- 状态：stub（由 dogfood 运行补全）
- 依赖事实源：`docs/requirements.md`、`docs/architecture.md`、`docs/adr/0001-dogfood.md`

## 概述

在 seed 仓内实现并验证「问候与求和」纯函数库（FR-001），保持可构建（FR-002）与可测试（FR-003）。

## 功能需求（摘录）

- FR-001 `greet(name)` 与 `add(a, b)` 行为见 `docs/requirements.md`。
- FR-002 `npm run build` 通过。
- FR-003 `npm test` 通过。

## 验收场景（最小）

1. `add(2, 3) === 5`；`add('2', 3)` 抛出 `TypeError`。
2. `greet('riccon') === 'Hello, riccon!'`；`greet('') === 'Hello, world!'`。
3. `npm run build && npm test` 均以退出码 0 结束。
