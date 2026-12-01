# Quickstart: slugify 工具函数与测试

**Feature**: `001-dogfood` | **Date**: 2026-12-01 | **Plan**: [plan.md](./plan.md) | **契约**: [contracts/public-api.md](./contracts/public-api.md)

本指南用于在实现完成后**独立验证**本特性是否满足 spec 的 FR/SC；不含实现代码与完整测试套件（那些属于 `tasks.md` 与实现阶段）。

## 1. 前置条件

- Node.js >= 20（`package.json` 的 `engines` 约束），仅需 Node 内置能力，无需 `npm install`。
- 工作目录为仓库根 `/workspace/repo`。
- 依赖上游产物：`src/index.js`（含 `slugify`）、`test/index.test.js`（含新增用例）。

## 2. 构建检查（FR-002 / SC-005）

```bash
cd /workspace/repo
npm run build        # 等价 node --check src/index.js
```

**期望**：退出码 `0`，无 stdout 输出（`node --check` 成功时静默）。

## 3. 测试套件（FR-003 / FR-004e / SC-004 / SC-005）

```bash
cd /workspace/repo
npm test             # 等价 node --test
```

**期望**：

- 退出码 `0`；
- `# fail 0`，`# pass` 等于 `# tests`（既有 4 个用例 + 新增 ≥ 4 个 slugify 用例）；
- 既有 4 个用例名称与断言未变（可用 `git diff test/index.test.js` 核对仅有追加）。

## 4. 固定基线逐项验证（SC-001 / SC-002）

在仓库根执行（只读调用，不修改文件）：

```bash
node -e '
const { slugify } = require("./src/index.js");
const cases = [
  ["Hello, World!", "hello-world"],
  ["  Foo---Bar__baz  ", "foo-bar-baz"],
  ["a--b", "a-b"],
  ["---", ""],
  ["   ", ""],
  ["ABC 123", "abc-123"],
  ["Héllo 世界", "h-llo"],
  ["中文", ""],
  [null, ""],
  [undefined, ""],
  ["", ""],
];
let ok = 0;
for (const [input, expected] of cases) {
  const actual = slugify(input);
  const pass = actual === expected;
  console.log((pass ? "PASS" : "FAIL") + " " + JSON.stringify(input) + " -> " + JSON.stringify(actual));
  if (pass) ok++;
}
console.log(`${ok}/${cases.length}`);
process.exit(ok === cases.length ? 0 : 1);
'
```

**期望**：11 行 `PASS`，汇总 `11/11`，退出码 `0`。

## 5. 类型契约（FR-004b / SC-002）

```bash
node -e '
const { slugify } = require("./src/index.js");
for (const bad of [123, true, {}, [], Symbol("x"), 10n, () => {}]) {
  try {
    slugify(bad);
    console.log("FAIL no throw:", String(bad));
    process.exit(1);
  } catch (err) {
    const ok = err instanceof TypeError && err.message === "slugify() expects a string";
    console.log((ok ? "PASS" : "FAIL") + " " + typeof bad + " -> " + err.name + ": " + err.message);
    if (!ok) process.exit(1);
  }
}
'
```

**期望**：7 项全部 `PASS ... TypeError: slugify() expects a string`，退出码 `0`。

## 6. 幂等与非回归（SC-003）

```bash
node -e '
const m = require("./src/index.js");
const keys = Object.keys(m).sort().join(",");
console.log("exports:", keys);
if (keys !== "add,greet,slugify") process.exit(1);
if (m.greet("riccon") !== "Hello, riccon!") process.exit(1);
if (m.greet("   ") !== "Hello, world!") process.exit(1);
if (m.add(2, 3) !== 5) process.exit(1);
let threw = false;
try { m.add("2", 3); } catch (e) { threw = e instanceof TypeError; }
if (!threw) process.exit(1);
const once = m.slugify("Hello, World!");
const twice = m.slugify(once);
console.log("idempotent:", once === twice, once);
if (once !== twice) process.exit(1);
console.log("PASS");
'
```

**期望**：输出 `exports: add,greet,slugify`、`idempotent: true hello-world`、`PASS`，退出码 `0`。

## 7. 文档一致性（FR-005 / SC-006）

```bash
cd /workspace/repo
grep -n "FR-004" docs/requirements.md
grep -n "slugify" docs/architecture.md
```

**期望**：`docs/requirements.md` 含 `FR-004 slugify` 与变更记录；`docs/architecture.md` 数据流列出 `slugify` 并含变更记录。

## 8. 通过判据清单

| 项 | 判据 | 对应 |
|----|------|------|
| C1 | `npm run build` 退出码 0 | FR-002 / SC-005 |
| C2 | `npm test` 退出码 0 且 0 失败 | FR-003 / SC-005 |
| C3 | 基线 11/11 通过 | SC-001 |
| C4 | 7 类非字符串均抛指定 `TypeError`；3 类空值返回 `''` | SC-002 |
| C5 | 导出集合恰为 `add,greet,slugify`；greet/add 行为不变 | FR-001 / FR-004d / SC-003 |
| C6 | 新增 slugify 用例 ≥ 4 且覆盖四类 | FR-004e / SC-004 |
| C7 | 文档含 FR-004 与数据流同步 | FR-005 / SC-006 |

全部满足方可进入 G2 checklist 与门②；任一失败按阻塞处理并记录原始输出。
