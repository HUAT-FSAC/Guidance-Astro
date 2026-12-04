# AGENTS.md — Agent 工程契约（Guidance-Astro）

> **目标：宽流程、严契约、强验证、低噪声、高自主性。** 常规改动主干直推；Issue / PR 只用于真正需要它们的场景；验证结论必须有据可查。

## 0. 项目速览

- HUAT FSAC Guidance-Astro：`Astro 7 + Starlight + TypeScript` 文档站，**Cloudflare Worker SSR**（HTML 由 Worker 运行时生成；`*.pages.dev` 无 HTML、404 是预期，不要去“修”Pages）。
- 线上 `https://huat-fsac.eu.org`；部署 = 本机 `pnpm deploy:worker`（见 §3）。
- 包管理只用 **pnpm**（`packageManager` 锁定，禁 npm/yarn）；Node 版本以 `package.json:engines` + `.nvmrc` 为准。
- 流程的 SSOT 是 `docs/WORKFLOW.md`（按需读对应章节，见 §5）。

## 1. 开发模式：主干开发

- **默认路径**：改 → 验证（§2）→ 自审 → Conventional Commit → 直接推送 `main`。不默认建分支、PR、Issue。
- **Issue 只用于**需持续跟踪、跨会话接力或带验收标准的事项；一次能落地的常规修复 / 文档改动不建 Issue，提交信息即记录。
- **PR 只用于**：重大架构变更、安全关键修改、破坏性变更、复杂迁移、并行开发冲突、需要独立审查的改动（细则见 `docs/WORKFLOW.md` §5）。
- **提交**：按完整逻辑变更组织、集中推送；不机械拆分、不频繁推送、不重复触发 CI。
- **红线**：不 force-push、不改写已推送历史、不绕过质量门禁 / 分支保护 / 安全约束；不为提速牺牲验证。

## 2. 验证（按改动范围选择，不做无意义重复）

| 改动范围               | 最低验证                                                                        |
| ---------------------- | ------------------------------------------------------------------------------- |
| 文档 / 配置            | `pnpm format:check`                                                             |
| `src/**` `tests/**`    | `pnpm lint` + `pnpm test:run`（相关 e2e 视改动补跑）                            |
| UI / 路由              | 另加 `pnpm test:e2e`；图片/样式改动附亮色 + 暗色截图                            |
| 站点内容 `src/content` | `pnpm build` 无 MDX 警告                                                        |
| 依赖 / 构建            | 另加 `pnpm build` + `pnpm quality:bundle`（路由级预算加 `pnpm quality:routes`） |
| 部署相关               | 部署后 `curl` 验证（§3）                                                        |

- 发版前全量 DoD：`pnpm lint && pnpm format:check && pnpm test:run && pnpm test:e2e && pnpm build && pnpm quality:bundle && pnpm quality:theme && pnpm quality:audit`（门禁定义与审计豁免机制见 `docs/WORKFLOW.md` §6）。
- 缺陷修复必须补回归测试。
- **诚实汇报**：严格区分「代码完成 / 本地验证 / CI 验证 / 部署完成 / 线上验收」；不伪造测试结果、不掩盖失败、不把未验证事项说成已完成。

## 3. 发布与部署（影响线上站点的改动，push 后自动执行，无需等待指令）

- CI **没有 deploy job**（缺 `CLOUDFLARE_API_TOKEN` Secret，D-001）；线上部署由 Agent 本机 `wrangler` OAuth 承担。
- **协议**：任何影响线上站点的改动 `push main` 后必须执行 `pnpm deploy:worker`（`pnpm build && wrangler deploy --config dist/server/wrangler.json`）；失败重试一次，仍失败则停下并记录。
- **验收判据**：`curl -sI https://huat-fsac.eu.org/` 的 CSP 头在 `script-src` 内含每请求新生成的 `'nonce-…'`（判据：`grep -qiE "content-security-policy:.*nonce-"`）。⚠️ 字面串 `content-security-policy: nonce-` **永远不会出现**（nonce 在 `script-src` 里，#171 / D-001），别拿它当判据。更强核验：同一请求下比对响应头与 HTML 里 `nonce="…"` 是否一致。
- `wrangler` 保持精确 pin（D-003）；不要删除 zone 里 `huat-fsac.eu.org` 的 DNS 记录。
- 恢复 CI 自动部署、wrangler 登录态位置、逐层排查等细节见 `docs/DEPLOYMENT.md`；未登录时先跑 `wrangler whoami` 确认，失败才 `wrangler login`。

## 4. 协作与状态（多 Agent / 跨会话时才有，普通任务不写）

- 长期决策 → `.agent/DECISIONS.md`（D-\* 是硬约束，规划前先读）；路线 → `.agent/PLAN.md`；需跟踪的任务与验收 → GitHub Issue。
- 任务有 Issue 时，执行结果写回对应 Issue 评论（多 Agent 验收纪律见 D-006）。
- **会话收尾**（而非每个任务）才写 `.agent/STATE.md` / `.agent/HANDOFF.md`，且只在有交接价值（WIP、阻塞、决策、风险）时写；不为普通任务强制创建计划、报告、日志或交接文件。
- 同一任务同一时间只允许一个 Agent 认领；认领 / 释放、文件互斥、协作日志见 `docs/WORKFLOW.md` §7。
- 多 remote 仓库开工先做 inbound 巡检；外部工作的进入路径与「禁止直接 merge 外部分支」见 `docs/WORKFLOW.md` §1.6。

## 5. 文档按需加载（不要整库通读）

- 平时只读本文件。按需读：`docs/WORKFLOW.md` §5/§6（分支与门禁）、§11（发版节奏）、`docs/DEPLOYMENT.md`（部署细节）、`docs/ARCHITECTURE.md`、`docs/adr/`（领域决策）。
- 历史记录（看板、协作日志、报告）在 `docs/reports/`，只在追溯时查。

## 6. 自主性与边界

- 在明确授权和本契约范围内自主推进、不逐条请示；不擅自扩大任务范围、不夹带无关修改。
- 必须人工确认：破坏性 / 不可逆操作、安全关键发布、生产数据与密钥、分支保护与权限变更、major 发版（`BREAKING CHANGE`）。
- 交付时简洁说明：实际变更、验证证据、剩余风险、阻塞事项。

<!-- OPENWIKI:START -->

## OpenWiki

This repository has a generated `openwiki/` evidence index. It is optional just-in-time context, not required startup reading.

- Treat source code and tests as authoritative. A brief's unknowns and review items are verification gaps, not automatic requirements.
- Prefer the narrowest quiet validation that proves the changed behavior. Preserve complete failure output.

The scheduled OpenWiki GitHub Actions workflow refreshes the repository wiki. Do not hand-edit generated OpenWiki pages unless explicitly asked; prefer updating source code/docs and letting OpenWiki regenerate.

<!-- OPENWIKI:END -->
