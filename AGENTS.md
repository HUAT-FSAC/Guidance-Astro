# AGENTS.md — Agent 工程契约（Guidance-Astro）

> **原则：主干直推、代码约束优先、按需读文档、验证有据可查。**

## 1. 架构与不可替代领域约束

- **运行时**：`Astro 7 + Starlight + TypeScript`，**Cloudflare Worker SSR**（`output: 'server'`）。线上 `https://huat-fsac.eu.org` 由 Worker `huat-fsac` 服务；`*.pages.dev` 无 HTML、返回 404 为预期，勿尝试“修”Pages。
- **工具链与仓库契约**：pnpm / Node 版本对齐、`wrangler` 精确 pin（D-003）、CI required check 名称、文档链接均由 `pnpm quality:docs` 自动校验；预览 Worker 隔离由 `pnpm deploy:preview` fail-closed 强制拦截。
- **OpenWiki**：`openwiki/` 为工作流生成索引（按需参考，勿手改）；源码与测试为唯一事实。

## 2. 开发模式与边界

- **默认主干开发**：改动 → 验证（§3）→ 自审 → Conventional Commit → 直推 `main`。不默认建分支、PR 或 Issue。
- **例外走 PR**：重大架构变更、安全关键修改、`BREAKING CHANGE`、复杂迁移、并行冲突或需独立审查（细则见 `docs/WORKFLOW.md` §5）。
- **必须人工确认**：破坏性/不可逆操作、安全关键发布、生产数据与密钥、分支保护与权限变更、major 发版。
- **红线**：不 force-push、不改写已推送历史、不绕过门禁或安全约束、不删除 `huat-fsac.eu.org` DNS 记录。

## 3. 验证矩阵（与 CI 对齐）

| 改动范围              | 最低验证                                                                              |
| --------------------- | ------------------------------------------------------------------------------------- |
| 文档 / 配置           | `pnpm format:check && pnpm quality:docs`                                              |
| `src/**` `tests/**`   | `pnpm lint && pnpm exec tsc --noEmit && pnpm exec astro check && pnpm test:run`       |
| UI / 路由             | 另加 `pnpm build && pnpm test:e2e`；样式改动核查亮/暗主题                             |
| 内容 `src/content/**` | `pnpm build`（无 MDX 警告）                                                           |
| 依赖 / 构建           | 另加 `pnpm build && pnpm quality:bundle && pnpm quality:routes && pnpm quality:audit` |
| 线上部署              | 单请求 CSP nonce 核验（§4）                                                           |

- 缺陷修复必须补回归测试。汇报时严格区分：代码完成 / 本地验证 / CI 验证 / 部署完成 / 线上验收。

## 4. 线上部署（影响线上站点的改动，push main 后自动执行）

- CI 无 deploy job（缺 `CLOUDFLARE_API_TOKEN`，D-001），线上由本机 `wrangler` OAuth 执行 `pnpm deploy:worker`（失败重试一次，仍失败则停下记录；未登录先 `wrangler whoami`）。切勿用 `pnpm deploy:worker` 做分支预览。
- **单请求验收**：`curl -s -D h.txt -o b.html https://huat-fsac.eu.org/`，验证 CSP `script-src` 中 `'nonce-…'` 与 HTML `nonce="…"` 一致（勿用字面串 `content-security-policy: nonce-` 或分两次 curl 取样）。详见 `docs/DEPLOYMENT.md`。

## 5. 按需加载文档（不整库通读）

- 流程 / 门禁 / 发版节奏 / 多 Agent 协作：`docs/WORKFLOW.md`（§5 / §6 / §7 / §11）
- 部署 / 回滚 / 预览隔离：`docs/DEPLOYMENT.md`、`docs/guides/PREVIEW_WORKER_ISOLATION.md`
- 架构与 ADR：`docs/ARCHITECTURE.md`、`docs/adr/`
- 长期决策与环境坑位：`.agent/DECISIONS.md`（规划前读 D-\*）、`.agent/ENV.md`
- 会话收尾仅在存在 WIP / 阻塞 / 交接风险时更新 `.agent/STATE.md` 与 `.agent/HANDOFF.md`。
