# HUAT FSAC 开发流程锚定文档

> **流程 SSOT（按需读取）**
> 本文件是人类与 AI Agent 开发**流程**的唯一权威。日常任务读 `AGENTS.md`（工程契约）即可开工；涉及协作协议、质量门禁、发版节奏时按需读本文件对应章节，不必整篇通读。

**最后更新：** 2026-12-01 | **维护人：** 单人全栈（你）| **状态：** 生效中
**关联文档：** `AGENTS.md`（Agent 入口） / `docs/PROJECT_MANAGEMENT_MODEL.md`（看板与发布模型） / `docs/DEPLOYMENT.md`

---

## 1. 锚定规则（所有 Agent 必须遵守）

1. **按需先读：** 日常任务读 `AGENTS.md` 即可开工；涉及协作/门禁/发版/分支决策时再读本文件对应章节与相关 ADR，不整篇通读、不强制读历史记录。
2. **载体分工（SSOT 从属关系）：** 本文件是**流程**的唯一权威（§1 锚定规则、§5 分支规范、§6 质量门禁、§7 协作协议、§11 发版节奏）。除此之外各载体各有唯一职责，**不得在同一载体内另立第二套说法**：
    - **GitHub Issues** = 需持续跟踪的任务、依赖、验收标准与执行结果的**唯一接口**；常规小改动不建 Issue（见 `§5`），需要跟踪的任务只能建 Issue，**不写进本文件 `§4`**。
    - **`.agent/PLAN.md`** = 路线图唯一写入点；**`.agent/DECISIONS.md`** = 长期决策唯一写入点（均归 Planning Agent）。
    - **本文件 `§4`** = **历史看板归档指针**：T-001..T-038 已整体归档至 `docs/reports/archive/WORKFLOW-board-T001-T038.md`，只读。
    - **本文件 `§7.4 协作日志`** 与 **`.agent/STATE.md` / `.agent/HANDOFF.md`** = 接力记录（追加式，只增不减）。
      冲突时的优先级：**真实代码与配置 > 已落盘的 `DECISIONS.md`（D-\*）> Issue 正文与最新评论 > `PLAN.md` > 归档的历史看板/协作日志。**
3. **主干开发：** 常规改动直接提交并推送 `main`（细则见 `§5`），按完整逻辑变更组织提交、集中推送；PR 仅用于 `§5` 列出的例外场景。
4. **门禁不绕：** 推送 `main` 前必须通过 `§6` 中与改动范围对应的验证并完成自审；不得为了简化流程而绕过质量门禁、分支保护或安全约束。
5. **多 Agent 互斥：** 同一任务同一时间只允许一个 Agent 认领（见 `§7`）。
6. **入站远程巡检（inbound）：** 「同步远程」不等于「追平 `origin`」。**每一轮开工必须逐 remote 列出「对方有、我没有」的提交**，输出非空则**必须**登记为以下三者之一（写进 `.agent/STATE.md` 或建/更新 Issue），**不允许无声略过**：

    ```bash
    git fetch --all --prune
    for r in $(git remote); do
        [ "$r" = origin ] && continue
        echo "== inbound $r/main =="; git log --oneline "HEAD..$r/main" 2>/dev/null
    done
    ```

    外部工作的进入路径：**一律「建 Issue → 按 Issue 移植/重放」（例：`git cherry-pick -x <sha>` 保留原作者）**，**禁止直接 `merge` 外部分支** —— 协作方 fork 通常落后主干，直接 merge 会带回已删除的文件与旧路径（实证：`wsyhuat` fork 仍含已删的 `src/utils/toast.ts` 与 `contributing.md` 旧位置）。**本条只写在本节**，其它章节只引用不复制。

    ⚠️ **已知局限（第 38 轮实测写入，避免后人重复踩坑）**：上面的 SHA 差集**会对已移植的工作持续误报**。原因：本仓用 squash 合入（如 `f98be0d` → `6a80906`），原提交永远不是 `HEAD` 的祖先；而 `git cherry` 的 patch-id 也因 squash 改变了 diff 上下文而**不匹配**（两条手段均实测报 `+`）。所以登记时**必须写下吸收后的 commit SHA**（形如「`f98be0d` → 已 squash 为 `6a80906`」），并用**内容级终判**确认无残留差异：

    ```bash
    # 对该 remote 声称改动的文件做内容级比对（输出为空 = 已吸收）
    git diff --stat main <remote>/main -- <被改路径...>
    ```

    反方向若显示 remote 缺少 main 已有的内容（如 `toast.ts` 在 fork 侧仍存在），那是**对落后**而不是分叉，不得因此反向引入。

7. **发版时机不请示：** Release PR 何时合并按 `§11` 的三档执行（patch 即时 / minor 随 Milestone / **major 必须等人类**）；发版后按 `§11.2` 做四方一致性 + 祖先判定核验。

> 违反以上任一条，视为无效产出，需回滚重做。

---

## 2. 项目快照（给 Agent 的上下文压缩）

| 维度         | 事实                                                                                                                                                                                                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **项目**     | HUAT FSAC Guidance-Astro — 基于 `Astro 7.x + Starlight 0.41.x + TypeScript 6.x` 的文档站（**精确版本以 `package.json` / `pnpm-lock.yaml` 为准，此处不写补丁号** —— 写死必然随发版过期，见 #182）                                                                                           |
| **线上**     | `https://huat-fsac.eu.org` 由 **Cloudflare Worker SSR** 提供（`wrangler.json:1`），`*.pages.dev` 404 为预期                                                                                                                                                                                |
| **部署**     | **Agent 本地部署**（2026-09-19 起）：`push main` → Agent 执行 `pnpm deploy:worker`（`pnpm build && wrangler deploy --config dist/server/wrangler.json`，wrangler OAuth）+ `curl` 验 CSP nonce。CI 已移除 `deploy` job（缺 `CLOUDFLARE_API_TOKEN` Secret，恢复方法见 `docs/DEPLOYMENT.md`） |
| **技术栈**   | `Astro / Starlight / Cloudflare Workers / pnpm 11 / Node（`.nvmrc` 为准）/ Vitest / Playwright / ESLint+Prettier+Husky`                                                                                                                                                                    |
| **内容源**   | `src/content/docs/**`（MDX）、`src/data/seasons/*.json`、`src/data/sponsors.json`                                                                                                                                                                                                          |
| **当前状态** | `docs/TODOLIST.md` P0-P4 20项已在 2026-08-25 标记完成；**开放项以 `gh issue list --state open` 为准**（旧写法「仅 #101 开放」每次发版都会过期，故改为指向 SSOT）；CI 含 `lint / typecheck / test / build / quality-gate`                                                                   |
| **约束**     | 单人开发（35h/周假设），无硬性截止时间（迭代制），无额外预算                                                                                                                                                                                                                               |

---

## 3. 工作流（5 阶段，适配单人与多 Agent）

```
[1] 需求澄清 → [2] 设计定稿 → [3] 开发实现 → [4] 联调测试 → [5] 预发布与上线
```

| 阶段                | 准入条件                       | 产出                                                                       | 退出条件（DoD）                                                                                                                                                                                                                               |
| ------------------- | ------------------------------ | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **1. 需求澄清**     | 需求已明确（Issue 或直接描述） | 范围清单 + 验收标准（写在 Issue 正文或需求描述里）                         | 模糊点≤0，非 Must 已标记 Should/Could                                                                                                                                                                                                         |
| **2. 设计定稿**     | 需求已冻结                     | UI 走查截图 / 技术方案（≤1页）                                             | Issue 标签切 `status:in-progress`（有 Issue 时）                                                                                                                                                                                              |
| **3. 开发实现**     | 设计已确认                     | 改动 + 单元测试（分支仅 `§5` 例外场景）                                    | `pnpm lint && pnpm build` 无错误                                                                                                                                                                                                              |
| **4. 联调测试**     | 改动已完成待验                 | Vitest + Playwright 报告（自审记录）                                       | `§6 门禁` 全绿，自审通过（例外走 PR 时需 Review）                                                                                                                                                                                             |
| **5. 预发布与上线** | 测试通过                       | 预发验证 + `pnpm deploy:worker`（Agent 自动执行，无需用户指令） + 线上验收 | `curl -sI https://huat-fsac.eu.org/` 的 CSP 头内含每请求新生成的 `'nonce-…'`（判据 `grep -qiE "content-security-policy:.*nonce-"`；字面串 `content-security-policy: nonce-` 永不匹配 —— 见 #171）且 `cache-control` 符合 `docs/DEPLOYMENT.md` |

> 单人串行时，同一时间只做一个阶段；多 Agent 时，**阶段3可并行**（要求任务无文件重叠），阶段4/5必须串行。

---

## 4. 历史任务看板（已归档）

> T-001..T-038 冻结看板（含状态定义与备注）已原样归档至 [`docs/reports/archive/WORKFLOW-board-T001-T038.md`](./reports/archive/WORKFLOW-board-T001-T038.md)，只读。**新任务一律建 GitHub Issue**（见 `§1.2`），本节不再承接任何新行。

---

## 5. 分支与提交规范（主干开发）

- **默认主干直推：** 常规改动（修复、文档、小功能）完成 `§6` 适用验证并自审后，直接提交并推送 `main`，不建分支、不建 PR、不建 Issue。维护者与获其授权的 Agent 同权。
- **提交信息：** Conventional Commits（commitlint 强制），`feat: ...` / `fix: ...` / `chore: ...` / `docs: ...`；按完整逻辑变更组织提交，集中推送，不机械拆分、不频繁推送。
- **PR 例外（才开分支 + PR + 独立审查）：** 重大架构变更、安全关键修改、破坏性变更（`BREAKING CHANGE`）、复杂迁移、与并行任务冲突、需要独立审查的改动。此时分支命名 `type/area/desc`（如 `feat/worker/auto-deploy`），PR 标题简述、正文含 `Ref: <Issue>`（有 Issue 时）+ 改动摘要 + 验证证据（`lint/typecheck/test/build` 日志粘贴）。
- **PR 例外路径默认 Squash Merge**：与仓内历史一致（保留独立审计与回滚点，不改写共享历史；源自 #343 的未吸收点，2026-12-01 补入）。
- **禁止：** force-push 或改写已推送历史；无验证证据的推送；一个 PR 混多个不相关变更；绕过质量门禁、分支保护或安全约束（简化流程不得以门禁为代价）。
- **分支保护实况（2026-12）：** PR 路径要求 `Quality Gate (E2E/LHCI/Budget)`（job id `quality-gate`）通过 + 1 个 approving review；`enforce_admins` 关闭，维护者/获授权 Agent 可直推 `main`，直推后仍须盯 CI，红了立即修复或回滚。

---

## 6. 质量门禁（Definition of Done）

单个任务标记 `已完成` 前，必须全部通过：

```bash
pnpm lint              # ESLint 无 error
pnpm format:check      # Prettier 通过
pnpm quality:docs      # 文档链接与仓库契约静态检查通过
pnpm exec tsc --noEmit # TypeScript 类型检查通过
pnpm exec astro check  # Astro 模板与类型检查通过
pnpm test:run          # Vitest 通过
pnpm test:e2e          # Playwright 关键路径通过（若改动涉及 UI/路由）
pnpm build             # Astro 构建通过，产出 dist/server/entry.mjs
pnpm quality:bundle    # 包体积预算通过
pnpm quality:theme     # 主题对比度通过
pnpm quality:audit     # 依赖审计门禁（见下）——取代旧的 `pnpm audit --audit-level=moderate` 直调
```

- **依赖审计门禁（#173）：** `pnpm quality:audit`（实现 `scripts/quality/audit-gate.mjs`，豁免清单 `.config/audit-allowlist.json`）：仅当公告的 **GHSA + 包名** 命中**未过期**豁免条目才放行，其余一律失败，条目到期即失败（强制重新核对上游）。新增豁免前先确认 `npm view <pkg> dist-tags.latest` 无修复版；每条必填 `reason` / `issue` / `expires`（默认豁免窗口 14 天）。

- **供应链回看探针（#180，只读、非 DoD）**：`gh workflow run supply-chain-watch.yml`。它提醒「audit 豁免到期天数 / 上游是否已发补丁 / `@cloudflare/vite-plugin` 锁外新版与其 peer」，**不参与本节点名任何门禁**（真正的红仍由 `pnpm quality:audit` 负责，见上）。
- 图片/样式改动需附加亮色/暗色截图
- 文档改动需 `pnpm build` 无 MDX 警告
- 部署相关改动需附加 `curl -sI https://huat-fsac.eu.org/` 头验证

---

## 7. 多 Agent 协作协议

### 7.1 角色

| 角色             | 职责                             | 认领方式                                                        |
| ---------------- | -------------------------------- | --------------------------------------------------------------- |
| **Driver**       | 认领任务并完成开发实现（阶段3）  | 认领 Issue 并置 `status:in-progress`；无 Issue 的常规改动直接做 |
| **Reviewer**     | 阶段4 代码/文档 Review（或自审） | PR Review（例外场景）；不直接改 Driver 分支                     |
| **Orchestrator** | 解决冲突、合流、更新本文件       | 仅 1 个，多 Agent 时由人类或主 Agent 担任                       |

### 7.2 认领与释放

1. 认领：`gh issue` 认领，且无其他 Agent 占用；无 Issue 的常规改动不走认领流程
2. 锁定：认领后在 `§7.4 协作日志` 追加一行 `认领 #xxx @Agent 时间`
3. 释放：任务完成或阻塞超 24h 未更新，其他 Agent 可接管（需在日志注明）

### 7.3 文件互斥

- 同一任务周期内，两个 Agent 不得同时修改同一文件；需拆任务或串行。
- 高冲突文件：`astro.config.mjs`、`src/middleware.ts`、`src/styles/**`、`wrangler.json`

### 7.4 协作日志（追加式，只增不减；新记录一律追加到本节表格末尾，不得追加到文件末尾）

> 截至 2026-11-06 写入的历史行（2026-08 ~ 2026-11 上旬）已原样归档至 [`docs/reports/archive/WORKFLOW-collab-log-2026.md`](./reports/archive/WORKFLOW-collab-log-2026.md)；下表自 2026-11-06 起继续追加。**只记值得接力的事件**（认领/交接/阻塞/决策/回滚/事故）；例行完成的普通任务不必留行。

| 时间       | Agent                        | 动作                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | 备注                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| ---------- | ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2026-11-06 | executor-round-117           | 第117轮执行会话串行推进今日3队列：①#295因上游10-30新出glob/minimatch安全通告致PR274 Audit Dependencies门禁红线拦截转blocked（报告6688407297，零代码修改，新建auto-discovered #297）；②#292只读定位完成转in-review（报告6688629454，7条内联脚本逐条定位sha256/组件映射，证实ReadingProgress受损，评估4修法方向，零代码修改）；③#296只读对照报告完成转in-review（报告6688733164，dry-run exit0，明确双口径P95均为632s>360s持续超标实证，定义3条触发条件，零代码修改）                                                                                                                                                                                                                                                                                                                                           | git diff src为空，零生产代码变更；本地check-duration-budget.mjs --dry-run exit0、pnpm quality:audit实测exit1复现门禁拦截；Playwright实测原生Chromium证实CSP SPA导航拦截7条及ReadingProgress失效；TASKS.md镜像同步；STATE/HANDOFF整体重写；创建DIARY/2026-11-06.md；无部署（发版未合入）；收尾无未提交代码。                                                                                                                                                                                                                                                                     |
| 2026-11-17 | executor-round-118           | 第118轮执行会话：真实Issue巡检ready=0/in-progress=0（#295 blocked、#292/#296 review、#297与#299未分诊、#101/#280 blocked、#197 needs-info），按2.1.3安静收尾，不领取任务、不改Issue状态、零代码/零部署                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | 只读复核：audit-gate exit1且由2条变3条（新增astro GHSA-r3h5-4585-7x3w，patched≥7.4.7）；registry实测上游修复版glob14.0.6/rimraf6.1.4、minimatch11.0.9/@eslint/config-array0.23.6/eslint10.15.0、astro7.4.7(PR300)；main Pipeline42245424825 failure、PR300仅Audit Dependencies fail；生产单请求CSP nonce-xevWu1bMWsh8Xk10By5BLg与HTML27script一致、private；fetch0/pull --rebase128（外来4文件WIP）、HEAD=origin/main=b04c3e6；inbound两条为已知误报、fork workflow差异属对落后；无全量门禁/部署（零代码变更）。                                                                |
| 2026-11-27 | executor（补记于2026-11-28） | 领取并推进 #321（移除 Lighthouse CI 非必要凭据依赖），推送独立分支 `fix/ci/lighthouse-credential-isolation`（`40c75da` / `31df8ae`）并开 Draft PR #322                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | 本行按 Planner 2026-11-28 要求补记：两文件 +20/-4 移除 PR 与 push 两条 LHCI 路径的 `LHCI_GITHUB_APP_TOKEN` 注入并新增 `check-lhci-credentials.mjs`；当日 CI `45962698009` 因新脚本 Prettier 格式检查退出 1 未过，记录见 Issue #321 评论 `7213083848`。                                                                                                                                                                                                                                                                                                                          |
| 2026-11-28 | antigravity-executor         | 串行清空今日队列（恢复 #321 + 完成 #323 + 完成 #318）：①#321 原分支 `fix/ci/lighthouse-credential-isolation` 修复 Prettier 格式（`0e4b252`），PR #322 转 Ready 并请求独立审查，CI `46161199434` 全绿，留报告 `7241720557` 转 `status:review`；②#323 分支 `agent/issue-323-deployment-preview` 修正 `docs/DEPLOYMENT.md` 分支预览与回滚指引（`6551cea`，PR #324），本机 `127.0.0.1:8787` 实测 200 且同请求头/体 26 个 script nonce 一致，CI `46161623509` 全绿，留报告 `7241774464` 转 `status:review`；③#318 分支 `agent/issue-318-reading-progress` 抽离 `src/utils/reading-progress.ts` 复用 `setupComponentLifecycle` 产出外部同源模块并补齐跨文档/离场 scroll 监听清理与单测/E2E（`a18c485`，PR #325），CI `46162544219` 全绿，留报告转 `status:review`                                                   | 验证：lint / format:check / tsc / test:run（449 passed / 42 files）/ quality:audit（0 豁免）/ quality:bundle / quality:theme / quality:routes / Playwright Chromium SSR E2E（10 passed）全部 exit 0；PR #322↔#319、PR #325↔#317/#320 均通过 `git merge-tree` 零冲突校验；inbound `wsyhuat/main` 仍仅已登记的 `f98be0d`/`d89b87e`；今日队列归零（`ready=0`、`in-progress=0`），回写 `TASKS.md` / `STATE.md` / `HANDOFF.md` / `DIARY/2026-11-28.md`。                                                                                                                             |
| 2026-11-29 | antigravity-executor         | 批量自主执行 8 项任务并全部转 `status:review`（2 项无阻塞积压单 + 6 项主动代码审查缺陷建单与修复，零文件重叠且零冲突）：①#304 SW/HTTP 缓存重验证（`9ae4423`，PR #333，CI `46279548928`）；②#301 隔离测试 Worker fail-closed 守卫（`33368c3`，PR #334，CI `46280049717`）；③#327 Windows 搜索索引跨平台启动/动态端口/防 EPERM（`6465942`，PR #335，CI `46280621106`）；④#328 ErrorBoundary 跨 SPA 生命周期与移除内联 onclick（`3b2899a`，PR #336，CI `46280881051`）；⑤#329 ThemeToggle 去重监听与双存储同步（`1ea54aa`，PR #337，CI `46281108263`）；⑥#330 `/en/` 首页识别消除 FAB 重叠与组件泄漏（`c18a0bb`，PR #338，CI `46281353882`）；⑦#332 搜索引号转义与空列表键盘事件（`48f442c`，PR #339，CI `46281624089`）；⑧#331 KeyboardNav 忽略组合键与动态推导语言前缀（`7cb1d23`，PR #340，CI `46281960122`） | 开局先推送前棒遗留 `b722893` 至 `origin/main` 并复核 inbound `wsyhuat/main` 7 路径 diff 空；全部 8 张 PR 本地门禁（lint/format/tsc/test:run/astro build/bundle/theme/routes/audit）及专项 E2E（#304 Chromium SW 1/1、#301 SSR smoke 5/5、#330 component-conflict 3/3、#327 Windows 完整 `pnpm build` 143 篇索引）全绿，远端完整 SHA `CI/CD Pipeline` 与 `Secret Scan` 8/8 `success`；均已留执行报告并请求 `wsyhuat` 审查，未自行验收/合并/部署/关单；主工作树 3 个 22:21 外来未暂存异常文件保留未动；已更新 `STATE.md`/`HANDOFF.md`/`ENV.md`/`TASKS.md`/`DIARY/2026-11-29.md`。 |
| 2026-12-01 | docs-spec-refactor           | 重构 Agent 工程契约：`AGENTS.md` 重写为主干开发契约；`WORKFLOW` §1/§3/§5/§7/§8–§10 对齐主干开发，§4 冻结看板与 §7.4 的 2026-08~11 上旬日志原样归档至 `docs/reports/archive/`；`VERSION_CONTROL_POLICY` 重写为分支保护实况；`PROJECT_MANAGEMENT_MODEL`/`ROADMAP`/`ARCHITECTURE`/`CONTRIBUTING*` 冲突同步修正                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | 验证 `pnpm format:check` ✅ + 全量 diff 自审；未动业务代码/CI/分支保护/部署；本机既有 WIP（Node 22→26 五件套等）保留未动；详见 `.agent/HANDOFF.md` 2026-12-01 段                                                                                                                                                                                                                                                                                                                                                                                                                |
| 2026-12-01 | docs-spec-refactor（维护批） | 存量 PR 体检与远端分支清理：21 张开放 PR 逐个取证，无一满足合并条件（零 review + BEHIND/DIRTY），7 张低风险 PR `update-branch` 推进现有流程、#344/#343 按「前提失效 / 已被主干吸收」关闭（证据见关闭评论）、安全/架构/majors/release/actions PR 保留独立审查；删除 21 条已验证远端历史分支（16 条 tip==合并 `headRefOid`、5 条独有内容系 `d03129f`（#219）已删除的凑覆盖率测试），保留 12 条                                                                                                                                                                                                                                                                                                                                                                                                                  | 未合并任何 PR（不绕过 approving review）；「架构治理（2026-11-22）」指令登记为已过期（原文件属未提交 WIP 未动）；Squash Merge 优先已补入 §5（源自 #343）                                                                                                                                                                                                                                                                                                                                                                                                                        |

Agent 交接时，在 Issue 评论（有 Issue 时）或本节追加：

```
Handoff: #xxx 已完成开发（分支 feat/xxx 或直推 main），待验收
- 改动：...
- 验证：pnpm build ✅ / test ✅
- 风险：...
- 下一步：Reviewer 请重点看 src/middleware.ts:12
```

### 7.6 决策留痕（T-003 动态 og:image 延期）

- **决策**：保留全站静态 `og:image`（现引 `public/og-image.jpg`，`astro.config.mjs:204`），延期动态按页生成，见 `docs/adr/002-og-image-deferral.md:7`
- **原因**：当前社交分享以固定品牌图已可用（`TODOLIST.md:218`），动态需 `satori+sharp` 增加构建/运行时成本，`pnpm build` 需保持 7s 级
- **触发**：分享点击率阈值 / 日 PV >5k / 品牌模板就绪 任一即重议
- **验证**：静态图 `curl -s https://huat-fsac.eu.org/og-image.jpg | file -` 为 JPEG（1200×630），`pnpm build` 无 MDX 警告

---

## 8. 更新规则

- **谁更新：** 改动流程/门禁/发版规则的 Agent 负责回写本文件对应章节
- **何时更新：** 规则变化时更新对应章节；值得接力的事件追加 `§7.4`（状态回写节奏见 `AGENTS.md`）
- **如何更新：** 小步编辑本文件，与对应改动同批提交即可
- **归档：** 过期历史记录移至 `docs/reports/archive/` 并在原位置保留指针（见 `§4`、`§7.4` 的做法）

---

## 9. 快速开始（给人类）

1. 常规改动：直接把需求告诉 AI Agent；需持续跟踪的写成 GitHub Issue（来源可参考 `docs/TODOLIST.md`）
2. Agent 按 `AGENTS.md` 工程契约开发、验证并直推 `main`；例外场景才走分支 + PR + 独立审查
3. 收尾检查 `§6 门禁` 对应项，全绿即完成；版本发布按 `§11`

---

## 10.（已废弃：复制即用 Prompt）

> 旧 Prompt 模板已废弃：任务以 Issue 或需求描述直接驱动，Agent 以 `AGENTS.md` 为工程契约。章节号保留以免外部断链。

---

## 11. 发版节奏（Release Cadence）

> 本节的规则**只写在这里**（唯一权威位）。`docs/DEPLOYMENT.md` 与 `docs/PROJECT_MANAGEMENT_MODEL.md` 只放指向本节的链接，不复制正文 —— 复制就会产生第二套说法，正是 M1 里 #166/#171/#181 反复在收拾的那类口径漂移。
> 政策来源 `.agent/DECISIONS.md` **D-012**（Planner 裁定，可回退：删本节即回到"每次问人"）。

### 11.1 三档合并时机（Agent 可自主执行，不必每次请示）

| 档位      | 判定条件                                                    | 何时合并 rp 的 Release PR                                     |
| --------- | ----------------------------------------------------------- | ------------------------------------------------------------- |
| **patch** | Release PR 只含 `fix:` / `fix(deps):` / `perf:` / `revert:` | **CI 全绿后即合并**（配合 D-002 免 review），不等 Milestone   |
| **minor** | Release PR 含 `feat:`（不含 `BREAKING CHANGE`）             | **随当前 Milestone 收尾时合并**，避免同一里程碑内反复抬小版本 |
| **major** | 含 `BREAKING CHANGE` 或 `feat!:` / `fix!:`                  | ⛔ **一律停下等人类**，不得自动或自主合并、不得手工改版本号   |

补充约束：

- 一次 patch 发版后若紧接着又来 patch，允许连发；但**同一天内不重复发同一档**（避免版本噪音）。
- 不追溯补发中间版本，不为"看起来有版本"而制造空发版。
- rp 未自动更新 Release PR **不是故障**：`chore(deps)` / `docs:` / `test:` 不是 rp 的 changelog 可见类型，它会正确地保持原状（#167 实测）。

#### Release PR 的 CI 验收（#197，方案 C）

继续使用现有凭据配置，不新增 Secret，不修改 workflow。自动创建 Release PR
不代表当前 head 已经完成 PR 级 CI；方案 C 仍需要维护者处理缺失检查。

- 先核对 Release PR 的完整 head SHA、分支状态、检查结果与审查状态。
- 若已有运行，核对其 head SHA 和实际结果；若运行等待人工批准，由有权限的
  维护者检查来源并按 GitHub 正常审批流程处理。
- 若缺失 PR 级检查且分支落后于 main，由维护者通过正常的更新分支操作触发
  检查；更新后重新获取 head SHA。同基且无法更新时，记录异常，由维护者
  按 #197 已记录的人工触发方案处理，不修改版本文件或生产配置。
- 只有当前 head 的全部必需检查和适用独立审批满足后，才进入 §11.1 发版流程；
  失败或缺失的检查不是通过。本节不授权合并、发版或生产部署。
- 保留 CI 链接及完整 head SHA；实际版本的四方一致性与祖先检查仍按 §11.2。

此方案是零新增凭据的人工验收规程，不宣称 Release PR 已可自动触发 PR 级 CI。
只有发版频率形成持续瓶颈时，才另行评估 GitHub App 方案和最小权限。

### 11.2 发版后必须做的核验（两步，缺一不可）

1. **四方一致性**：tag、GitHub Release、`package.json` 的 `version`、`CHANGELOG.md` 的对应小节，四处版本号必须一致。
2. **包含关系用祖先判定，不用 CHANGELOG 文本**：

```bash
git fetch -q --tags origin
gh release list --limit 1                       # 期望：新版本 = Latest
node -p "require('./package.json').version"     # 期望：新版本
grep -m1 "^## \[<新版本>\]" CHANGELOG.md         # 期望：命中
for c in <本里程碑的全部合入 commit>; do
    git merge-base --is-ancestor "$c" v<新版本> && echo "$c ✅ in tag" || echo "$c ❌ MISSING"
done
```

⚠️ **禁止**把「CHANGELOG 里能否 grep 到某个 commit」当作"该变更是否已发布"的判据：`chore(deps)`、`docs:` 这类提交 rp 根本不写进 CHANGELOG，用这条判据会**永远得出错误结论**（#167 的实际教训）。祖先判定才是可判定的。

### 11.3 是否需要重新部署

发版本身通常**不需要**部署，但必须验证而非假设：`gh pr diff <release PR> --name-only` 若只含 `CHANGELOG.md` + `package.json`，且 `package.json` 的 version 无构建期消费点（`astro.config.mjs` / `src/**` grep 无命中）、`wrangler.json` 无 `version` 字段 ⇒ 无需部署。**注意产物里搜到的旧版本号可能是第三方依赖的路径注释**（#167 实测命中的是 `node_modules/.pnpm/util-deprecate@1.0.2`），不要据此误判为需要部署。
