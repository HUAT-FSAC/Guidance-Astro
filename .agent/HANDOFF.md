# HANDOFF

## 2026-12-05 PR/分支清理会话（当前）

- 合并 13 个 PR：#315（搜索恢复）、#316（SEO 元数据）、#317（Web Vitals）、#320（SSR 500/404）、#324（部署文档）、#325（阅读进度）、#333（SW 缓存）、#334（部署隔离）、#335（搜索索引跨平台）、#336（ErrorBoundary）、#337（ThemeToggle）、#338（/en/ 首页）、#340（KeyboardNav）。#348 为本会话期间外部合并。
- 保留 5 个开放 PR：#293 metrics、#298/#186 dependabot majors、#274 release-please 1.4.0、#342 security pilot（作者明确不合并）。
- 清理：所有 worktree 已清除，仅剩主树；本地分支 9 条；远端分支 16 条；删除 28 条远端历史分支。
- 主工作树原 9 个未提交文件已存 `wip/local-2026-12-04`（`81fd058`），`main` 已快进到 `f875932`。
- 阻塞：Cloudflare wrangler OAuth 过期，设备授权两次超时；线上未部署本轮变更。下一步：`wrangler login` → `pnpm deploy:worker` → `curl -sI https://huat-fsac.eu.org/` 检查 `content-security-policy` 的 `script-src` 含 nonce。
- 分支保护 required check 已修正为 `Quality Gate (E2E/LHCI/Budget)`；不要改回 `quality-gate`，除非 workflow job `name` 同步改回。
- 待处理建议：#293 可等下次 metrics 调度覆盖；#298/#186 需专门升级；#274 按发版流程；#342 保持试点不动。

> 更早轮次的交接记录已由 Git 历史保留。
