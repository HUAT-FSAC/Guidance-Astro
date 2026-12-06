# GitHub Projects 管理模型

> 本文档定义 HUAT FSAC 项目管理的标准流程和字段规范

---

> **发版节奏（Release PR 何时合并）与发版后核验**见 [`WORKFLOW.md` §11](./WORKFLOW.md#11-发版节奏release-cadence)。规则只写在 §11，本节不复述。

## 项目看板结构

我们使用 GitHub Projects v2 作为任务跟踪系统，看板 URL:
`https://github.com/orgs/HUAT-FSAC/projects/1`（⚠️ 当前不可验证：`gh` token 缺 `read:project`，匿名访问 404。**任务与进度的权威来源是 GitHub Issues + `.agent/STATE.md`，不是 Projects**）

### 视图配置

1. **Board View (默认)** - 按状态分栏的看板视图
2. **Table View** - 表格视图，便于批量编辑
3. **Roadmap View** - 时间线视图，按里程碑展示

---

## 字段定义

### 标准字段

| 字段名     | 类型          | 可选值                                                  | 说明         |
| ---------- | ------------- | ------------------------------------------------------- | ------------ |
| `Title`    | Text          | -                                                       | 任务标题     |
| `Status`   | Single select | Backlog / Ready / In Progress / Review / Blocked / Done | 任务状态     |
| `Priority` | Single select | P0 / P1 / P2 / P3                                       | 优先级       |
| `Area`     | Single select | Frontend / Backend / Docs / DevOps / Quality / Content  | 领域分类     |
| `Owner`    | Text          | -                                                       | 负责人       |
| `ETA`      | Date          | -                                                       | 预计完成日期 |
| `Risk`     | Single select | Low / Medium / High / Blocker                           | 风险等级     |
| `Sprint`   | Text          | 如: 2026W10                                             | 所属迭代     |

### 标签体系

所有标签遵循 `category:value` 格式：

```
# 优先级
priority:p0    # 紧急 - 立即处理
priority:p1    # 高 - 本周完成
priority:p2    # 中 - 两周内完成
priority:p3    # 低 - 有空时处理

# 状态
status:backlog      # 待办
status:ready        # 就绪，可开始
status:in-progress  # 进行中
status:review       # 审核中
status:blocked      # 阻塞
status:done         # 已完成

# 领域
area:frontend   # 前端
area:backend    # 后端
area:docs       # 文档
area:devops     # 运维/DevOps
area:quality    # 质量/测试
area:content    # 内容运营

# 风险
risk:low        # 低风险
risk:medium     # 中等风险
risk:high       # 高风险
risk:blocker    # 阻塞性风险

# 类型
type:task       # 任务
type:bug        # Bug
type:feature    # 功能
type:debt       # 技术债
type:retro      # 复盘/改进
```

---

## 工作流自动化

### 自动触发规则（现存自动化）

> 旧的 Projects 自动化（新 Issue 自动入盘 / PR 关联自动更新 / PR 合并自动关闭 / 里程碑到期提醒）由 `project-automation.yml` 实现，已随 #326 移除；下表只描述当前真实存在的行为。

1. **标签**：Issue / PR 自动打标（`labeler.yml`）
2. **发版**：release-please 自动维护 Release PR 与 CHANGELOG（`release-please.yml`）
3. **度量**：定期收集 GitHub 指标（`collect-metrics.yml`）
4. **仓库卫生**：过期 Issue 提醒（`stale.yml`）、新贡献者欢迎（`welcome.yml`）
5. **安全**：密钥扫描（`secret-scan.yml`）、供应链回看（`supply-chain-watch.yml`）

---

## 状态流转规则

```
Backlog → Ready → In Progress → Review → Done
   ↑          ↓        ↓           ↓
   └──────────┴────────┴──── Blocked
```

### 流转条件

| 从状态      | 到状态      | 条件                               |
| ----------- | ----------- | ---------------------------------- |
| Backlog     | Ready       | 已分配 Owner，有明确 ETA           |
| Ready       | In Progress | 负责人开始工作                     |
| In Progress | Review      | 改动完成，待验证/审查（直推或 PR） |
| Review      | Done        | 验证通过并落地 `main`              |
| Any         | Blocked     | 遇到阻塞问题，需标注原因           |
| Blocked     | In Progress | 阻塞已解决                         |

---

## 周会流程

### 会前准备 (每周五)

1. 项目经理检查所有 In Progress 任务进度
2. 标记 Blocked 任务，准备讨论方案
3. 更新本周完成的 Done 任务

### 会议议程

1. **燃尽回顾** (5分钟)
    - 上周完成量 vs 计划量
    - 查看项目进度看板

2. **阻塞问题** (10分钟)
    - Blocked 状态任务讨论
    - 资源协调与重新分配

3. **本周计划** (10分钟)
    - Ready → In Progress 的任务
    - 新进入 Backlog 的高优先级任务

4. **质量指标** (5分钟)
    - CI 通过率趋势
    - 未解决的 Lint/Type 错误

---

## 模板使用指南

### 创建新任务

> 仅需持续跟踪的任务才建 Issue；常规改动直接在 `main` 落地（见 `AGENTS.md` §1）。

1. 点击 "New Issue"
2. 选择 "任务卡" 模板
3. 填写必填字段:
    - 标题: `[Task] <模块>: <简要描述>`
    - Priority: 根据紧急程度选择
    - Area: 选择对应领域
    - ETA: 预计完成日期
4. 提交后自动进入 Projects Backlog

### 创建 PR（例外场景）

> 仅重大架构变更 / 安全关键 / 破坏性变更 / 复杂迁移 / 并行冲突 / 需独立审查时创建（见 `docs/WORKFLOW.md` §5）。

1. 分支命名: `type/area/description`
    - 例: `feat/backend/auth-login`
2. 使用 PR 模板填写完整信息
3. 必须包含验证证据 (lint/typecheck/test/build)
4. 关联 Issue: `Closes #xxx`

---

## 报告与度量

### 周度指标

- **Lead Time**: Issue 创建到关闭的平均时间
- **Cycle Time**: In Progress 到 Done 的平均时间
- **WIP 数量**: 同时进行的任务数 (建议 ≤5)
- **完成率**: 本周计划完成数 / 实际完成数

### 质量指标

- **CI 通过率**: 最近 7 天构建成功率
- **PR Review Time**: PR 提交到合并的平均时间
- **Bug 逃逸率**: 生产环境发现的 Bug 数

---

## 发布与部署流程（2026-09-30 对齐现状：deploy job 已于 2026-09-19 移出 CI，T-033）

> ⚠️ **当前主路径 = 本机手动部署（Agent / 维护者执行，wrangler 走 OAuth 登录，不需要 Secret）**：`ci-cd.yml` 自 2026-09-19 起不再包含 `deploy` job（Secret 未配置，留着只会让 `main` 每次 push 长红）。`push main` 只触发 `lint / typecheck / test / audit / build / quality-gate`，**不会**部署线上。
> 恢复 GitHub Actions 自动部署的方法见 `docs/DEPLOYMENT.md` 的「Restoring GitHub Actions auto-deploy」小节：仓库 Secrets 只需配置 `CLOUDFLARE_API_TOKEN`（Workers Scripts/KV/Pages Edit；`CLOUDFLARE_ACCOUNT_ID` **不是必需的**——`account_id` 已提交在 `wrangler.json:3` 并由 build 注入 `dist/server/wrangler.json`，见 `docs/DEPLOYMENT.md:36`），再把 deploy job 加回 `ci-cd.yml`（完整实现见提交 `8475f88`）。

### 发版步骤（当前主路径：本机部署）

1. `pnpm deploy:worker`（首次先 `wrangler login`；命令等价于 `pnpm build && wrangler deploy --config dist/server/wrangler.json`）
2. 验收：`curl -sI https://huat-fsac.eu.org/` 应返回 200 且含 `content-security-policy: … 'nonce-…'`

```bash
wrangler login            # 首次
pnpm deploy:worker        # = pnpm build && wrangler deploy --config dist/server/wrangler.json
curl -sI https://huat-fsac.eu.org/ | grep -i content-security-policy
```

> 恢复自动部署后（见下方「恢复全自动部署」）：发版回到 `git push origin main` → 等 GitHub Actions CI 全绿 → 自动部署。

### 架构现状（务必了解）

- 线上 https://huat-fsac.eu.org 由 **Cloudflare Worker SSR** 提供服务：zone 路由 `huat-fsac.eu.org/*` → Worker `huat-fsac`
- Pages 项目仅承担构建触发职责（Build Command 已改为 `pnpm build && pnpm exec wrangler deploy --config dist/server/wrangler.json`，见 `scripts/patch-cf-pages.mjs:22`）；`*.pages.dev` 与 Pages 静态产物**不含 HTML**（SSR 架构下 HTML 由 Worker 运行时生成），404 是预期现象
- ⚠️ **不要删除** zone 里 `huat-fsac.eu.org` 的既有 DNS 记录——Worker Route 方案依赖它把流量引到 Cloudflare 边缘

### 恢复全自动部署（当前未启用；T-001 曾完成，2026-09-19 按 T-033 移出 CI）

- GitHub Actions 方案：按 `docs/DEPLOYMENT.md` 的「Restoring GitHub Actions auto-deploy」小节在仓库 Secrets 配置 `CLOUDFLARE_API_TOKEN`（`CLOUDFLARE_ACCOUNT_ID` **不需要**——`account_id` 已在 `wrangler.json:3`），把 deploy job 加回 `ci-cd.yml`（`git show 8475f88:.github/workflows/ci-cd.yml`），`push main` 即自动部署。
- Pages Build 兜底：Pages 项目 → Settings → Environment variables 仅在 **Production** 环境写入同名变量（切勿用于 Preview，见 `docs/DEPLOYMENT.md`），`Retry deployment` 也会触发 `wrangler deploy`。
- 详细切流与验收：见 [Worker SSR 部署计划](plans/archive/2026-08-13-cloudflare-worker-ssr-deploy-plan.md) Task 1–5，验收以 `curl -sI https://huat-fsac.eu.org/` 的 `script-src` 含 `'nonce-…'` 为准。

---

## 相关链接

- [项目进度看板](/docs-center/运营与协作/项目进度看板/)
- [CI/CD 流程](../.github/workflows/ci-cd.yml)
