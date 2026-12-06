# ENV — 运行环境与非显性排坑速查

> 工具链版本与命令以 `package.json`、`.nvmrc`、`mise.toml` 及 `docs/DEPLOYMENT.md` 为唯一权威（不在此重复抄录，避免漂移）。本文件仅保留经实测验证、代码本身不易直接看出的环境与工具坑位。

## 1. 工具链与部署要点

- **包管理与 Node**：固定 `pnpm`（`packageManager`）与 `.nvmrc` / `mise.toml` 声明的 Node 版本（由 `pnpm quality:docs` 自动校验一致性）。
- **Wrangler OAuth**：本地部署走 `pnpm deploy:worker`（devDependency 精确 pin，见 D-003）。若 `wrangler whoami` 报 `k2.read` / `k2.write` scope WARNING，属正常，不影响 Worker 部署。
- **单请求 CSP nonce 验收**：不可分两次 `curl` 比对头与体（每请求生成新 nonce）；必须单请求取样 `curl -s -D h.txt -o b.html https://huat-fsac.eu.org/` 后比对 `script-src` 内 `'nonce-…'` 与 HTML `nonce="…"`。
- **sitemap 计数**：`dist/client/sitemap-0.xml` 为单行 XML，统计页数用 `grep -o '<loc>' | wc -l`（`grep -c` 恒为 1）。

## 2. 测试与构建非显性坑位

| 场景                                  | 现象                                                                                                  | 正确做法                                                                                             |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `jsdom` 几何为零                      | `getBoundingClientRect()` 全返回 0，依赖 `bottom > 0` 的逻辑易假通过                                  | 单测显式打桩 `getBoundingClientRect`                                                                 |
| Playwright 可见性语义                 | `toBeVisible()` 认为 `opacity: 0` 仍可见                                                              | 断言 computed 样式 `toHaveCSS('opacity', '1')`                                                       |
| Playwright `reuseExistingServer` 串台 | 残留 `wrangler dev` / 外部进程占用 `8787` 会导致静默复用旧服务或错连，引发资源 404                    | 跑 E2E 前确认 `8787` 空闲，或用 `PLAYWRIGHT_BASE_URL` + `PLAYWRIGHT_WEB_SERVER_COMMAND` 指定空闲端口 |
| `docsLoader` 英文首页 id              | `en/index.mdx` 的 collection id 为 `en`（非 `en/index`），按 `en/` 前缀判语言会误判为 `zh`            | 路由/清单映射把 `en` 折叠为空串（见 `search-manifest-filter.ts`）                                    |
| Pagefind 负例查询                     | 拉丁/数字串会触发字符级兜底匹配，不能作 0 命中负例                                                    | 使用稀有 CJK 串（如 `雥龘`），并带重试断言避免读到上次结果残留                                       |
| 英文项目进度看板路径                  | 保留中文段 `/en/docs-center/运营与协作/项目进度看板/`，英文 slug 候选 404                             | 直接在中文路径前拼 `/en` 前缀                                                                        |
| `git worktree` 中安装依赖             | 软链接/Junction 指向主仓 `node_modules` 会触发 pnpm v11 `ERR_PNPM_UNSAFE_MODULES_DIR`                 | 在新 worktree 内直接执行 `pnpm install --frozen-lockfile --offline`                                  |
| squash 合入后 `inbound` 巡检误报      | `HEAD..<remote>/main` 与 `git cherry` 会把已 squash 移植的提交持续报成未吸收                          | 用内容级终判 `git diff --stat main <remote>/main -- <路径>`                                          |
| `gh` CLI 常用坑                       | `actions/runs?head_sha=` 须传完整 40 位 SHA；`--template '{{.databaseId}}'` 会科学计数法截断大整数 ID | 先 `git rev-parse` 取完整 SHA；用 `--jq` 取纯数字 ID；长评论走 `--body-file` 避免 bash 反引号展开    |
| commitlint `subject-case`             | 英文 subject 首词大写会被判为 `sentence-case` 失败                                                    | 英文 subject 首词小写（中文开头不受影响）                                                            |
