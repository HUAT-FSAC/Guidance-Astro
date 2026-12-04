# HANDOFF

## 2026-12-05 PR/分支清理会话（当前）

- 合并 13 个 PR：#315（搜索恢复）、#316（SEO 元数据）、#317（Web Vitals）、#320（SSR 500/404）、#324（部署文档）、#325（阅读进度）、#333（SW 缓存）、#334（部署隔离）、#335（搜索索引跨平台）、#336（ErrorBoundary）、#337（ThemeToggle）、#338（/en/ 首页）、#340（KeyboardNav）。#348 为本会话期间外部合并。
- 保留 5 个开放 PR：#293 metrics、#298/#186 dependabot majors、#274 release-please 1.4.0、#342 security pilot（作者明确不合并）。
- 清理：所有 worktree 已清除，仅剩主树；本地分支 9 条；远端分支 16 条；删除 28 条远端历史分支。
- 主工作树原 9 个未提交文件已存 `wip/local-2026-12-04`（`81fd058`），`main` 已快进到 `f875932`。
- 阻塞：Cloudflare wrangler OAuth 过期，设备授权两次超时；线上未部署本轮变更。下一步：`wrangler login` → `pnpm deploy:worker` → `curl -sI https://huat-fsac.eu.org/` 检查 `content-security-policy` 的 `script-src` 含 nonce。
- 分支保护 required check 已修正为 `Quality Gate (E2E/LHCI/Budget)`；不要改回 `quality-gate`，除非 workflow job `name` 同步改回。
- 待处理建议：#293 可等下次 metrics 调度覆盖；#298/#186 需专门升级；#274 按发版流程；#342 保持试点不动。

## 本轮概要（2026-11-29 历史）

2026-11-29 Execution 批量会话。开局同步推送上一棒遗留的 `chore(agent)` 提交（`2459ee5` / `b722893`）至 `origin/main` 并完成入站 `wsyhuat/main` 巡检（零新提交）。因 Planner `ready` 队列为空，按协作契约优先选取 2 项依赖满足且无冲突的高价值积压单（`#304` M5、`#301` P1），并经主动代码审查定位 6 项真实安全/正确性/跨平台构建缺陷建单（`#327`–`#332`），在隔离 `git worktree` 中串行交付全部 8 项独立 PR（#333–#340），8 张 PR 远端完整 `CI/CD Pipeline` 与 `Secret Scan` 全部 `success`，均已留执行报告、请求 `wsyhuat` 审查并转 `status:review`（未自行验收、合并、部署或关单）。

## 已完成（全部转 `status:review`）

1. **#304**（P2 · M5 · SW 与 HTTP 缓存重验证）：`agent/issue-304-sw-cache-freshness` @ `9ae44231a4c06c62b386d5f9a4e49b95139bb0b0` · [PR #333](https://github.com/HUAT-FSAC/Guidance-Astro/pull/333) · [CI `46279548928`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46279548928) `success` · 454 单测 + 真实 Chromium SW E2E 1/1 + 与 PR #315/#320 零冲突
2. **#301**（P1 · 隔离本地预览、测试 Worker 与生产发布）：`agent/issue-301-deploy-isolation` @ `33368c321109f05a972c946e0857a42293d5d523` · [PR #334](https://github.com/HUAT-FSAC/Guidance-Astro/pull/334) · [CI `46280049717`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46280049717) `success` · 452 单测 + CLI fail-closed 实测 + 无凭据本地 SSR 冒烟 5/5 + 与 PR #324 零冲突
3. **#327**（P1 · 自主发现 · 修复 Windows 搜索索引 Wrangler 启动/端口冲突/EPERM）：`fix/search/build-index-windows-spawn` @ `6465942389972d035502f2d5e0af51b86442f8d2` · [PR #335](https://github.com/HUAT-FSAC/Guidance-Astro/pull/335) · [CI `46280621106`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46280621106) `success` · 451 单测 + Windows 本机完整 `pnpm build`（143 篇真实索引）端到端通过
4. **#328**（P1 · 自主发现 · 修复全局 ErrorBoundary 首屏自注销与 CSP 内联 onclick）：`fix/frontend/error-boundary-lifecycle-csp` @ `3b2899a1946bfb1b2b6d6be038c95c2c9b7195b7` · [PR #336](https://github.com/HUAT-FSAC/Guidance-Astro/pull/336) · [CI `46280881051`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46280881051) `success` · 449 单测 + 构建预算全绿
5. **#329**（P2 · 自主发现 · 修复 ThemeToggle 跨导航重复监听与主题存储不同步）：`fix/frontend/theme-toggle-navigation-sync` @ `1ea54aa0bdddf2470504c67917f84a3e8d1f1c66` · [PR #337](https://github.com/HUAT-FSAC/Guidance-Astro/pull/337) · [CI `46281108263`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46281108263) `success` · 448 单测 + 构建预算全绿
6. **#330**（P2 · 自主发现 · 修复英文首页 `/en/` 未识别为首页导致 FAB 重叠与组件泄漏）：`fix/i18n/en-homepage-detection` @ `c18a0bb66037cd9b62e01e4bd4ccfbec6c2570f1` · [PR #338](https://github.com/HUAT-FSAC/Guidance-Astro/pull/338) · [CI `46281353882`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46281353882) `success` · 461 单测 + Chromium `component-conflict.spec.ts` 3/3 + `/en/` 首屏 JS 降 5.54 KB
7. **#332**（P1 · 自主发现 · 修复搜索历史/建议 HTML 引号转义缺口与空列表键盘事件）：`fix/security/search-escaping-keyboard` @ `48f442c0190f387735912507ac2beaf8b92e8e47` · [PR #339](https://github.com/HUAT-FSAC/Guidance-Astro/pull/339) · [CI `46281624089`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46281624089) `success` · 449 单测 + 构建预算全绿
8. **#331**（P2 · 自主发现 · 修复首页 KeyboardNav 劫持浏览器组合键与语言切换路径冻结）：`fix/frontend/keyboard-nav-modifiers-locale` @ `7cb1d23e5cc00370a3040264307944a66a49d777` · [PR #340](https://github.com/HUAT-FSAC/Guidance-Astro/pull/340) · [CI `46281960122`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46281960122) `success` · 447 单测 + 构建预算全绿

## 未完成 / 进行中（下一棒最优先看这里）

- **当前 `ready=0`、`in-progress=0`**：无半成品代码现场，临时工作树 `.tmp/wt-304` 已清理。
- **待独立审查与 Planner 验收**：
    - 本轮交付 8 单：PR #333（`#304`）、PR #334（`#301`）、PR #335（`#327`）、PR #336（`#328`）、PR #337（`#329`）、PR #338（`#330`）、PR #339（`#332`）、PR #340（`#331`）均已通过完整 SHA CI 并处于 `status:review`。
    - 既有待审：PR #322（`#321`）、PR #324（`#323`）、PR #325（`#318`）、PR #326（CI 治理）、PR #315（`#305`）、PR #316（`#312`）、PR #317（`#313`）、PR #319（`#306`）、PR #320（`#303`）。

## 验证情况

- `git push origin main` → 同步 `d05ca0c..b722893` 成功。
- `git fetch --all --prune` & `git diff --stat main wsyhuat/main -- <7 paths>` → 输出空，无新入站提交。
- 8 项任务各自在独立分支通过全套本地静态检查、单测、Astro 构建、包/路由/主题预算、`quality:audit`（零豁免）及对应专项 E2E / 完整 Windows `pnpm build`，全部 8 张 PR 远端完整 SHA `CI/CD Pipeline` 与 `Secret Scan (gitleaks)` 均 `completed / success`。
- 未执行生产部署、PR 合并或关单（遵循协作契约与 D-006）。

## 风险与注意事项

1. **主工作树存在 3 个外来未暂存异常改动**：`docs/DEPLOYMENT.md`、`src/components/docs/ReadingProgress.astro`、`src/utils/reading-progress.ts`（修改时间为 2026-11-29 22:21，内容呈重复拼接/语法损坏态，疑似 PR #324/#325 外部合并残留）。本轮未触碰或丢弃，提交记录仅暂存 `.agent/**` 与 `docs/WORKFLOW.md`；请人类确认后清理。
2. **本机端口 `8787` / `8788` 被外部 `uvicorn`（PID 4788）占用**：本地跑 Playwright SSR E2E 时需指定空闲端口（如 `PLAYWRIGHT_BASE_URL=http://127.0.0.1:8791`）避免 `reuseExistingServer` 误连 `uvicorn`；`scripts/search/build-index.ts` 已在 PR #335 改为动态申请空闲端口。
3. **文件互斥**：本轮 8 张 PR 之间及与既有 9 张待审 PR（#315–#326）均无文件冲突面。

## 给下一棒的第一步建议

1. Planner / Reviewer：按优先级验收并合入已通过完整 CI 的 P1 与 M5 待审 PR（`#301`/#334、`#304`/#333、`#327`/#335、`#328`/#336、`#332`/#339、`#321`/#322、`#323`/#324、`#306`/#319、`#303`/#320、`#305`/#315）。
2. Planner：合入 `#306` 后解锁 `#302` → `#307`，并排期剩余 `backlog` 项（`#308`、`#309`、`#310`、`#311`）。

## 今日日报

- 已写入 `.agent/DIARY/2026-11-29.md`

## 给 Planner 的信号

- **需要 Planner / 独立 Reviewer 介入**：本轮批量交付 8 单（`#304`、`#301`、`#327`–`#332`）已全部通过完整远端 CI 并转 `status:review`，请验收并安排下一轮队列。

## 规范重构交接（2026-12-01，docs 契约整理；仅追加）

- 本会话执行「AGENTS.md 工程规范优化与重构」（用户直接下达）并直推 `main`：`AGENTS.md` 重写为工程契约（主干开发 / 分档验证 / 部署协议 / 自主性边界）；`docs/WORKFLOW.md` §1/§3/§5/§7/§8–§10 对齐主干开发，§4 冻结看板与 §7.4 的 2026-08~11 上旬日志**原样归档**至 `docs/reports/archive/`（503 行 → ~240 行）；`docs/VERSION_CONTROL_POLICY.md` 重写为分支保护实况；`PROJECT_MANAGEMENT_MODEL` / `ROADMAP` / `ARCHITECTURE` / `CONTRIBUTING*` 的冲突规则与断链指针已同步修正。
- 新契约默认：常规改动验证 + 自审后直推 `main`（不建分支 / PR / Issue），PR 仅限重大架构 / 安全 / 破坏性 / 迁移 / 并行冲突 / 需独立审查；Issue 仅用于需持续跟踪的事项；STATE / HANDOFF 改为会话收尾按需写。
- ⚠️ 本机主工作树仍有未提交 WIP（`.nvmrc` / `mise.toml` / `.github/actions/setup/action.yml` / `collect-metrics.yml` / `openwiki-update.yml` 的 Node 22→26 相关改动，以及 `.agent/HANDOFF.md` 里 2026-11-22「架构治理给 Executor」追加段——该段未随历史提交进入 origin，仅存于本机工作区），本会话按纪律未动、未 stash、未丢弃，请人类定夺去留（其中 11-22 指令或已过期）。
- 既有 8 张 PR（#333–#340 等）等待 `wsyhuat` 审查的处置（继续等审查 / 关单改为直推重放）超出本会话授权，留给 Planner 与人类裁定；本会话未动任何 Issue / PR。

## 2026-11-22「架构治理给 Executor」指令处置（2026-12-01；仅追加）

- 该段仅存在于本机未提交工作区、未入任何提交；按裁定**不改动原文件**，在此登记处置结论：**整段标记为「已过期，不再适用」**。
- 依据：① 其队列顺序（#297→#306→#302→…→#313）基于 2026-11-22 队列状态，#297 的 PR #314 已合入（`1a4d677`）、PR #300 已关闭、11-28/29 批次已推进其余队列；② 其「独立分支 / 独立 PR、PR 不单独合并」的流程假设与 2026-12-01 主干开发契约（`ef6facd`）冲突；③ Astro / Node 版本对齐部分属独立的工具链迁移（Node 22→26 WIP），按用户裁定单独处理。
- 仍然有效、且已被新契约吸收的边界：禁止用生产 Worker 命令做预览、不改凭据 / DNS / 生产路由、D-001 部署惯例不构成本批授权（见 `AGENTS.md` §3 / §6）。

## 存量 PR 与远端分支维护（2026-12-01；独立维护批）

- **PR 体检**（21 张开放 PR 逐个核对状态 / 内容 / CI / review）：全部 `REVIEW_REQUIRED`（零 review）且 BEHIND / DIRTY，**无一满足合并条件**（strict up-to-date + approving review）；按「不通过管理员权限绕过独立审查」，本轮未合并任何 PR。
- **处置**：关闭 #344（前提被 `ef6facd` 取代、诉求已吸收，唯一未吸收点「例外路径 Squash Merge 优先」已补入 `WORKFLOW` §5）并关闭 #343；#293 / #324 / #325 / #335 / #337 / #338 / #340 已 `update-branch` 清除落后状态，待 review 后即可合并；#315 / #316 / #317 / #320 头分支被本机 worktree 占用未动；#333 / #334 / #336 / #339 / #342（安全 / 部署 / 架构）、#298（majors，受 D-003 / D-004 约束）、#274（release）、#186（actions bump，残值 setup-node v7.1.0 / create-pull-request v8.1.3 待按 D-005 批量处置）保留独立审查流程。
- **远端分支清理 21 条**：16 条已合并 PR 分支（远端 tip == 合并时 `headRefOid`、无开放 PR、未被 worktree 占用：`agent/issue-228-flaky`、`agent/issue-262-search-index`、`agent/issue-270-readme-webp` + `auto/mimo-flash` 121–136 共 8 条 + `auto/muse-spark` 148–156 共 5 条）；5 条 `auto/mimo-flash` 138–146（无 PR；实质改动已入 main——sharp-cli 修复、format 脚本超集、§7.6 留痕，独有文件恰为 `d03129f`（#219）明确删除的凑覆盖率测试）。**保留 12 条**：开放 PR 关联、本机 worktree 占用（含 `agent/issue-297-audit-deps`，虽 tip==合并 SHA 但被占用）或无法确认者。
