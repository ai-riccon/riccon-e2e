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

调用方 `require('./src')` → `greet/add` 纯函数 → 返回值。无 IO、无状态。
