# 架构（dogfood seed）

## 形态

单包 Node 项目（无第三方依赖）：

```
src/index.js        纯函数实现（CommonJS 导出）
test/index.test.js  node:test 用例
```

## 关键决策

- 运行时仅用 Node 内置能力；构建 = `node --check`（语法校验）；测试 = `node --test`。
- 不引入 bundler/框架，保证在沙箱内零网络依赖即可构建与测试。
- 与 spec-kit 集成通过 `.specify/scripts/powershell`（PowerShell 7 + python3）与
  `.qoder/skills/speckit-*` 模板完成；不改动脚本行为。

## 数据流

调用方 `require('./src')` → `greet/add/slugify` 纯函数 → 返回值。无 IO、无状态。

## 变更记录

| 日期 | 特性 | 变更 | 原因 |
|------|------|------|------|
| 2026-12-01 | 001-dogfood | 「数据流」补入 `slugify`（同形态纯函数导出）；形态与关键决策不变 | FR-004 新增 slugify 工具函数，保持事实源与实现一致（幂等号 product-wide-e2e-P4C-20261201） |

本变更为同形态纯函数扩展，无新的架构/技术决策，故不新增 ADR。
