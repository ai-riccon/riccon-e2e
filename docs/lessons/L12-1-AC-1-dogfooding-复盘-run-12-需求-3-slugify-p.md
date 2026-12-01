# AC-1 dogfooding 复盘（run #12 / 需求 #3 slugify / product-wide-e2

- 日期：2026-12-01T15:19:17.836856182Z
- 来源运行：http://localhost:8081/projects/1/runs/12（#12）
- 导出人：#1 admin
- 评分：94（EXCELLENT）

## 运行摘要
总时长：3175098 ms ／ 运行时长：3174981 ms
关口打回：0 次
节点返工合计：3
测试结果：build 0 / test 0（通过，全量验证退出码 0）


## 复盘笔记
AC-1 dogfooding 复盘（run #12 / 需求 #3 slugify / product-wide-e2e-P4C-20261201）

## 结果
- 13 节点全模板真实运行：specify→clarify→plan→门②→tasks→analyze→implement→verify→converge→门③；run succeeded，耗时 3175s（52m55s），评分 94（EXCELLENT）。
- 真实模型 opencode-go/deepseek-v4.1-flash 完成全部节点产物；build exit 0、node --test 13/13（既有 4 + 新增 9），代码层 0 发现。
- 交付：分支 riccon/run-12 → PR #3（五段正文）→ 合并 fb6883a → 需求 #3 DELIVERED；门②/门③由 LEAD 真实评审通过（gate3 对 converge CV-01 做了书面豁免裁决）。

## 摩擦与教训
1. F-P4B-01（多 JSON 根日志入库失败 → EXECUTOR_CRASH）在本轮命中 4 次任务（clarify×2、implement×2、converge×1），其中 3 个节点耗尽 maxAttempts 后由人工重试解除；重试时附加「输出极简、勿打印 JSON/大段文件」上下文后全部通过。教训：单条日志落库失败不应导致任务崩溃，日志管线需降级为原文行；真实 CLI 场景应默认把该缺陷视为 P0 稳定性项。
2. 平台契约严格性符合设计但易触发额外重试：模型首次常把仓库文件声明为 artifacts（specify attempt1）或声明 0B 证据文件（tasks attempt1、converge attempt2），导致 CONTRACT_VIOLATION 自动重试；建议任务书/模板进一步显式约束「仅 /workspace/output 下非空文件」。
3. 模板顺序使 gate2 恒缺 tasks-progress.json（tasks 节点在门②之后），门材料每次显示黄色「证据缺失」警示；建议门材料按模板结构标注预期缺失或调整模板顺序说明。
4. converge 报告与追加任务（T014–T016）停留在工作树未提交，delivery 只推送 commit，PR 不含 converge 报告；平台已把报告采集为 run artifact（15609B），但版本化/交付口径需在模板中明确。
5. analyze 的 CV-01（宪法 .sdd 布局 vs 目标仓 docs/+specs/）属目标仓既定布局，门③以书面豁免裁决；人工关口设计与门决策摘要入 PR 正文均按预期工作。

## 建议
- 优先修复 F-P4B-01 日志管线（P0）；其次在模板提示词中固化 artifacts 路径/非空规则，并在 converge 节点明确报告提交策略。

## 证据
- 平台运行：http://localhost:8081/projects/1/runs/12
- 交付 PR：https://github.com/ai-riccon/riccon-e2e/pull/3

## 人审提示
本文件为平台自动生成的草稿；请核对内容、命名与编号后合入。合入后下次运行的 Agent 将读到本文件。
