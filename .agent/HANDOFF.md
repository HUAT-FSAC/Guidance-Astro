# HANDOFF

## 本轮概要

2026-11-28 Execution 会话。按 Planner 今日队列顺序串行完成 1 项恢复任务与 2 项 `ready` 任务：

1. **恢复 `#321`（P1 · 移除 Lighthouse CI 非必要凭据依赖）**：在原分支 `fix/ci/lighthouse-credential-isolation` 修复 `scripts/quality/check-lhci-credentials.mjs` 的 Prettier 格式问题，推送新 SHA `0e4b252ba8a92e1564cd80b8c009c864a724ed5b`，远端完整 CI `46161199434` 全绿；将 PR #322 由 Draft 转为 Ready for review 并请求 `wsyhuat` 审查；验证与 PR #319 的 `git merge-tree` 零冲突；留 1.7 执行报告并转 `status:review`（部分完成：待独立审查与 Owner 仓库级凭据处置结论登记）。
2. **完成 `#323`（P1 · 修正部署指南中的分支预览指引）**：在独立分支 `agent/issue-323-deployment-preview` 更新 `docs/DEPLOYMENT.md`，将分支预览收紧为本机 `pnpm build` + `pnpm preview:ssr`（`http://127.0.0.1:8787/`），明确区分本机预览、待 `#301` 隔离与单独授权的远程测试发布、以及仅限 `main` 的生产部署，并清理 `Preview Deployments`、`Pages fallback`、`Rollback` 与 `Troubleshooting` 中把生产配置或 `workers.dev` 当作预览的描述；本机 loopback `127.0.0.1:8787` 实测 HTTP 200 且同请求头/体 26 个 script nonce 一致；提交 `6551ceacdec027aec07d7ecf03098e34077af621`、创建 PR #324，远端完整 CI `46161623509` 全绿；留 1.7 执行报告并转 `status:review`。
3. **完成 `#318`（P2 · 恢复客户端导航后的文档阅读进度）**：在独立分支 `agent/issue-318-reading-progress` 新增 `src/utils/reading-progress.ts` 并更新 `src/components/docs/ReadingProgress.astro` 复用 `setupComponentLifecycle`，使构建产物输出外部同源模块 `/_astro/ReadingProgress.astro_astro_type_script_index_0_lang.BHL8iXYe.js`（受既有 `script-src 'self'` 放行，不触发跨页内联脚本 nonce 拦截），并在 `astro:after-preparation`、`astro:before-swap` 与离开文档页时彻底清理 `window` `scroll` 监听与未决 `requestAnimationFrame`；新增单元测试 `tests/unit/reading-progress.test.ts`（4 项）与本地生产形态 Chromium SSR E2E 测试 `tests/e2e/docs-features.spec.ts`；提交 `a18c4857b724100c2ade555e38ef2e68dd447161`、创建 PR #325，远端完整 CI `46162544219` 全绿；留 1.7 执行报告并转 `status:review`。

## 已完成

- **#321**：原分支格式门禁修复 + PR #322 转 Ready 并请求独立审查 · `0e4b252ba8a92e1564cd80b8c009c864a724ed5b` @ `fix/ci/lighthouse-credential-isolation` · 本地门禁与远端 [CI `46161199434`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46161199434) 全绿 · [执行报告](https://github.com/HUAT-FSAC/Guidance-Astro/issues/321#issuecomment-7241720557)
- **#323**：`docs/DEPLOYMENT.md` 分支预览与回滚指引修正 · `6551ceacdec027aec07d7ecf03098e34077af621` @ `agent/issue-323-deployment-preview`（[PR #324](https://github.com/HUAT-FSAC/Guidance-Astro/pull/324)）· 本机 `127.0.0.1:8787` 200/CSP nonce 一致 + 远端 [CI `46161623509`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46161623509) 全绿 · [执行报告](https://github.com/HUAT-FSAC/Guidance-Astro/issues/323#issuecomment-7241774464)
- **#318**：恢复客户端导航后的文档阅读进度与离场监听清理 · `a18c4857b724100c2ade555e38ef2e68dd447161` @ `agent/issue-318-reading-progress`（[PR #325](https://github.com/HUAT-FSAC/Guidance-Astro/pull/325)）· 449 项单测 + Chromium SSR E2E 10 项 + 远端 [CI `46162544219`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46162544219) 全绿 · Issue #318 执行报告已回写

## 未完成 / 进行中（下一棒最优先看这里）

- **今日队列已清空**：当前 `ready=0`、`in-progress=0`，无半成品代码现场。
- **待独立审查与 Planner 验收**：
    - 本轮交付三单：[#321 / PR #322](https://github.com/HUAT-FSAC/Guidance-Astro/pull/322)（另待 Owner 仓库级凭据处置记录）、[#323 / PR #324](https://github.com/HUAT-FSAC/Guidance-Astro/pull/324)、[#318 / PR #325](https://github.com/HUAT-FSAC/Guidance-Astro/pull/325) 均处于 `status:review`。
    - 既有五单：[#305 / PR #315](https://github.com/HUAT-FSAC/Guidance-Astro/pull/315)、[#312 / PR #316](https://github.com/HUAT-FSAC/Guidance-Astro/pull/316)、[#313 / PR #317](https://github.com/HUAT-FSAC/Guidance-Astro/pull/317)、[#306 / PR #319](https://github.com/HUAT-FSAC/Guidance-Astro/pull/319)、[#303 / PR #320](https://github.com/HUAT-FSAC/Guidance-Astro/pull/320) 均已通过完整 SHA CI，继续等待 `wsyhuat` 独立审查。

## 验证情况

- `git fetch --all --prune` & `git pull --rebase` → 退出码 `0`（主工作树已快进同步至 `origin/main@d05ca0c`）
- `git log main..wsyhuat/main --oneline` → 退出码 `0` · 仍仅 `f98be0d`（已吸收于 `6a80906`）与 `d89b87e`（fork 历史合流残留），无新入站提交
- `#321`（分支 `fix/ci/lighthouse-credential-isolation`@`0e4b252`）：
    - `pnpm exec prettier --check scripts/quality/check-lhci-credentials.mjs` → 修复前退出码 `1`，`--write` 后退出码 `0`
    - `node scripts/quality/check-lhci-credentials.mjs` → 退出码 `0`
    - `pnpm lint` / `pnpm format:check` / `pnpm exec tsc --noEmit` / `pnpm quality:audit` → 均退出码 `0`
    - `git merge-tree --write-tree 0e4b252 origin/agent/issue-306-astro-check` → 退出码 `0`（与 PR #319 零冲突）
    - 远端 CI：[CI/CD Pipeline `46161199434`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46161199434) `success`、[Secret Scan `46161199410`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46161199410) `success`
- `#323`（分支 `agent/issue-323-deployment-preview`@`6551cea`）：
    - `pnpm lint` / `pnpm format:check` / `pnpm exec tsc --noEmit` / `pnpm test:run`（445/41）/ `pnpm quality:audit` / `pnpm quality:bundle` / `pnpm quality:theme` / `pnpm quality:routes` → 均退出码 `0`
    - 本机 `pnpm preview:ssr`（`http://127.0.0.1:8787/`）→ 退出码 `0` · HTTP `200`、`cache-control: private, no-cache, must-revalidate`、同请求响应头 `nonce-zGT_taYy8WlkpXOFs-70mg` 与 HTML 内 26 个 `<script nonce>` 完全一致
    - 远端 CI：[CI/CD Pipeline `46161623509`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46161623509) `success`、[Secret Scan `46161623451`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46161623451) `success`
- `#318`（分支 `agent/issue-318-reading-progress`@`a18c485`）：
    - `pnpm test:run tests/unit/reading-progress.test.ts` → 退出码 `0`（4/4）；全量 `pnpm test:run` → 退出码 `0`（449 passed / 42 files）
    - `pnpm lint` / `pnpm format:check` / `pnpm exec tsc --noEmit` / `pnpm exec astro build` / `pnpm quality:bundle` / `pnpm quality:theme` / `pnpm quality:routes` / `pnpm quality:audit` → 均退出码 `0`（构建产出 `dist/client/_astro/ReadingProgress.astro_astro_type_script_index_0_lang.BHL8iXYe.js` 1681 B）
    - `pnpm exec playwright test tests/e2e/docs-features.spec.ts tests/e2e/component-conflict.spec.ts tests/e2e/smoke.spec.ts --config=.config/playwright.config.ts` → 退出码 `0`（10 passed）
    - `git merge-tree --write-tree a18c485 origin/agent/issue-313-web-vitals` 与 `origin/agent/issue-303-ssr-errors` → 均退出码 `0`（与 PR #317、PR #320 零冲突）
    - 远端 CI：[CI/CD Pipeline `46162544219`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46162544219) `success`、[Secret Scan `46162544253`](https://github.com/HUAT-FSAC/Guidance-Astro/actions/runs/46162544253) `success`
- 未执行的项目及原因：生产 Worker 部署（`pnpm deploy:worker`）——本轮三项任务均在独立 PR 分支交付待审，`main` 无影响线上 SSR 产物的代码合并，且 `#321`、`#323`、`#318` 均明确规定不在本单内执行生产部署。

## 风险与注意事项

1. **分支合并顺序协调**：PR #319（`#306`）与 PR #322（`#321`）均修改 `.github/workflows/ci-cd.yml` 不同区域；本轮已用 `git merge-tree` 验证二者零冲突，独立审查通过后可按序合入。PR #325（`#318`）与 PR #317（`#313`）、PR #320（`#303`）亦已通过 `git merge-tree` 零冲突核验。
2. **Windows 本机 `build-index.ts` 子进程限制**：Windows 下 `node scripts/search/build-index.ts` 直接 `spawn('...\\node_modules\\.bin\\wrangler')` 会因缺少 `.cmd`/shell 报 `ENOENT`；远端 Linux CI 的 `Build` job 已全量覆盖并通过，切勿在非相关任务中扩围改动 `scripts/search/build-index.ts`。
3. **`.agent/LOCK`**：不存在。
4. **收尾 `chore(agent)` 推送状态**：三条任务分支（`0e4b252`、`6551cea`、`a18c485`）、三张 PR（#322、#324、#325）及三份 Issue 执行报告与 `status:review` 标签均已成功推送并写入 GitHub；收尾 `chore(agent)` 提交 `2459ee5` 在 `git push origin main` 及重试一次时遇到当前代理出口 IP 被 `github.com` Git HTTP 端点返回 `403 Forbidden (Access to this site has been restricted)`，按契约 §1.9 记录原因并保留在本地 `main`，下一棒开局 `git push origin main` 即可同步。

## 给下一棒的第一步建议

1. Planner：核验本轮转为 `status:review` 的 `#321`（PR #322，`0e4b252`）、`#323`（PR #324，`6551cea`）、`#318`（PR #325，`a18c485`）以及五张待审 PR 的独立审查进展。
2. Planner：补充下一轮 `ready` 队列（如 `#301` 测试 Worker 隔离实现或 `#308` 移动首页 LCP 复测）。

## 今日日报

- 已写入 `.agent/DIARY/2026-11-28.md`（含 11 月 27 日 `#321` 历史执行补记）

## 给 Planner 的信号

- **需要 Planner 介入**：今日 `ready` 与 `in-progress` 队列已全部清空并转为 `status:review`（`#321`、`#323`、`#318`），请 Planner 验收并补充下一轮 `ready` 任务队列。
