# TASKS — GitHub Issue 本地镜像

> 同步日期 2026-11-29。以 GitHub Issues 为权威，本文件根据本轮批量执行后的完整开放 Issue 与 PR 清单刷新。
> D-013：ready 使用 `status:backlog` 和正文首行「队列状态：ready」。in-review 使用 `status:review`。

## 今日队列（2026-11-29 执行收尾）

本轮连续完成 8 项任务（2 项无阻塞积压单 `#304`、`#301` + 6 项主动审查发现缺陷 `#327`–`#332`），全部以独立分支、独立 PR（#333–#340）交付且远端完整 SHA CI 全绿，均已转为 `status:review`。

## 全部开放 Issue（27 项）

ready 0，in-progress 0，in-review 11，blocked 9，needs-info 1，backlog 6。

| Issue                                                          | 标题                                                                                                      | 状态       | 优先级 | Milestone | 下一步或阻塞                                                           |
| -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- | ---------- | ------ | --------- | ---------------------------------------------------------------------- |
| [#101](https://github.com/HUAT-FSAC/Guidance-Astro/issues/101) | [Task] 恢复 CI 自动部署，消除单机 wrangler OAuth 单点                                                     | blocked    | P2     | —         | 默认 B，现行本机 OAuth。自动部署待外部凭据和独立授权。                 |
| [#197](https://github.com/HUAT-FSAC/Guidance-Astro/issues/197) | 评估解锁 release-please Release PR 的 PR 级自助 CI（当前靠手工 update-branch 绕过 GITHUB_TOKEN 链式抑制） | needs-info | P3     | —         | 默认 C，沿用手工触发。作为 #295 的常驻参照，已清理 stale。             |
| [#280](https://github.com/HUAT-FSAC/Guidance-Astro/issues/280) | 跟踪可选 Projects 自动登记的 PROJECT_TOKEN 凭据阻塞                                                       | blocked    | P3     | —         | 可选 Projects 的独立凭据由所有者处理，已清理 stale。                   |
| [#295](https://github.com/HUAT-FSAC/Guidance-Astro/issues/295) | 执行 M4 收口后的 release 1.4.0 minor 发版与四方一致性核验                                                 | blocked    | P2     | —         | PR #274 head `82ef69d` 无检查，仍待完整门禁与单独授权。                |
| [#299](https://github.com/HUAT-FSAC/Guidance-Astro/issues/299) | [duration-budget] 跟踪 main 流水线 Quality 阶段时长超标                                                   | backlog    | P3     | —         | 继续既有 20 样本观测，最近 P95 为 473 秒，对照阈值 360 秒。            |
| [#301](https://github.com/HUAT-FSAC/Guidance-Astro/issues/301) | [ARCH-002/P1] 隔离本地预览、测试 Worker 与生产发布                                                        | in-review  | P1     | —         | PR #334（`33368c3`）CI `46280049717` 全绿，待独立审查与 Planner 验收。 |
| [#302](https://github.com/HUAT-FSAC/Guidance-Astro/issues/302) | [ARCH-003/P1] 统一新闻发布模型，修复中英文首页与新闻入口                                                  | backlog    | P1     | M5        | 等 #306 验收，再安排新闻发布契约。与 #307 串行。                       |
| [#303](https://github.com/HUAT-FSAC/Guidance-Astro/issues/303) | [ARCH-004/P2] 统一 SSR 404 与错误回退的 CSP nonce 和 HTML 缓存契约                                        | blocked    | P2     | M5        | PR #320 当前提交 CI 通过，等待独立审查。                               |
| [#304](https://github.com/HUAT-FSAC/Guidance-Astro/issues/304) | [ARCH-005/P2] 确保 Service Worker 的 Pagefind 与可替换媒体随版本更新                                      | in-review  | P2     | M5        | PR #333（`9ae4423`）CI `46279548928` 全绿，待独立审查与 Planner 验收。 |
| [#305](https://github.com/HUAT-FSAC/Guidance-Astro/issues/305) | [ARCH-006/P2] Pagefind 首次失败后支持同文档重试与恢复                                                     | blocked    | P2     | M5        | PR #315 的审计和全套 CI 已补齐，剩余独立审查。                         |
| [#306](https://github.com/HUAT-FSAC/Guidance-Astro/issues/306) | [ARCH-008/P2] 修正 Astro locals 类型并将 astro check 纳入 CI                                              | blocked    | P2     | M5        | PR #319 的模板门禁和双语 Node 口径已核，剩余独立审查。                 |
| [#307](https://github.com/HUAT-FSAC/Guidance-Astro/issues/307) | [ARCH-007/P2] 以真实可索引路由生成 sitemap 并修正双语互链                                                 | blocked    | P2     | M5        | 前置 #302 新闻发布契约。继续保留兼容跳转和真实搜索。                   |
| [#308](https://github.com/HUAT-FSAC/Guidance-Astro/issues/308) | [ARCH-009/P2] 测量并优化移动首页 LCP 关键路径                                                             | backlog    | P2     | —         | 本地预览路径明晰后复测移动首页 LCP，再定位关键路径。                   |
| [#309](https://github.com/HUAT-FSAC/Guidance-Astro/issues/309) | [ARCH-010/P2] 以稳定赛季和车型 ID 共享技术参数与赛绩                                                      | backlog    | P2     | —         | 先核实 2024 车辆归属、来源和统计口径，再合并重叠事实。                 |
| [#310](https://github.com/HUAT-FSAC/Guidance-Astro/issues/310) | [ARCH-011A/P2] 将 Starlight 私有路由与 Pagefind 解析依赖收拢                                              | backlog    | P2     | —         | 待 #307 路由契约稳定，与搜索改动串行。                                 |
| [#311](https://github.com/HUAT-FSAC/Guidance-Astro/issues/311) | [ARCH-011B/P2] 验证 CSS 去重不改变层叠并收敛产物后处理                                                    | backlog    | P2     | —         | 保留现有主题、视觉与层叠行为，按原 Issue 验收。                        |
| [#312](https://github.com/HUAT-FSAC/Guidance-Astro/issues/312) | [ARCH-012/P3] 修正逐页 canonical/OG URL 与双语实验室元数据                                                | blocked    | P3     | —         | PR #316 的双语新闻与 CI 已补齐，剩余独立审查。                         |
| [#313](https://github.com/HUAT-FSAC/Guidance-Astro/issues/313) | [ARCH-013/P3] 修正 Web Vitals 观察、清理与上报生命周期                                                    | blocked    | P3     | —         | PR #317 的 CI 已补齐，剩余独立审查。BFCache 证据为事件模拟。           |
| [#318](https://github.com/HUAT-FSAC/Guidance-Astro/issues/318) | 恢复客户端导航后的文档阅读进度                                                                            | in-review  | P2     | —         | PR #325（`a18c485`）CI 全绿，待独立审查与 Planner 验收。               |
| [#321](https://github.com/HUAT-FSAC/Guidance-Astro/issues/321) | [Security/P1] 移除 Lighthouse CI 非必要凭据依赖                                                           | in-review  | P1     | —         | PR #322（`0e4b252`）CI 全绿，待独立审查与 Owner 登记。                 |
| [#323](https://github.com/HUAT-FSAC/Guidance-Astro/issues/323) | 修正部署指南中的分支预览指引                                                                              | in-review  | P1     | M5        | PR #324（`6551cea`）CI 全绿，待独立审查与 Planner 验收。               |
| [#327](https://github.com/HUAT-FSAC/Guidance-Astro/issues/327) | 修复 Windows 下搜索索引构建脚本启动 Wrangler 失败与未捕获 spawn 异常                                      | in-review  | P1     | —         | PR #335（`6465942`）CI `46280621106` 全绿，待独立审查与 Planner 验收。 |
| [#328](https://github.com/HUAT-FSAC/Guidance-Astro/issues/328) | 修复全局 ErrorBoundary 首屏加载即自我注销及内联 onclick 被 CSP 拦截                                       | in-review  | P1     | —         | PR #336（`3b2899a`）CI `46280881051` 全绿，待独立审查与 Planner 验收。 |
| [#329](https://github.com/HUAT-FSAC/Guidance-Astro/issues/329) | 修复导航栏 ThemeToggle 跨客户端导航重复绑定监听器与主题存储不同步                                         | in-review  | P2     | —         | PR #337（`1ea54aa`）CI `46281108263` 全绿，待独立审查与 Planner 验收。 |
| [#330](https://github.com/HUAT-FSAC/Guidance-Astro/issues/330) | 修复英文首页 /en/ 未识别为首页导致的悬浮按钮重叠与文档辅助组件泄漏                                        | in-review  | P2     | —         | PR #338（`c18a0bb`）CI `46281353882` 全绿，待独立审查与 Planner 验收。 |
| [#331](https://github.com/HUAT-FSAC/Guidance-Astro/issues/331) | 修复首页 KeyboardNav 劫持浏览器组合快捷键及切换语言后路径冻结                                             | in-review  | P2     | —         | PR #340（`7cb1d23`）CI `46281960122` 全绿，待独立审查与 Planner 验收。 |
| [#332](https://github.com/HUAT-FSAC/Guidance-Astro/issues/332) | 修复搜索历史与建议的 HTML 属性转义缺口及空列表键盘事件处理缺陷                                            | in-review  | P1     | —         | PR #339（`48f442c`）CI `46281624089` 全绿，待独立审查与 Planner 验收。 |

## 开放 PR（21 张）

- [#186](https://github.com/HUAT-FSAC/Guidance-Astro/pull/186) chore(deps): bump the majors group across 1 directory with 3 updates
- [#274](https://github.com/HUAT-FSAC/Guidance-Astro/pull/274) chore(main): release 1.4.0
- [#293](https://github.com/HUAT-FSAC/Guidance-Astro/pull/293) chore(metrics): update project progress snapshot
- [#298](https://github.com/HUAT-FSAC/Guidance-Astro/pull/298) chore(deps): bump the majors group across 1 directory with 4 updates
- [#315](https://github.com/HUAT-FSAC/Guidance-Astro/pull/315) fix(search): recover from Pagefind UI load failures (#305)
- [#316](https://github.com/HUAT-FSAC/Guidance-Astro/pull/316) fix(seo): align page and lab metadata with canonical URLs (#312)
- [#317](https://github.com/HUAT-FSAC/Guidance-Astro/pull/317) fix(vitals): finalize one sample per document and score CLS windows (#313)
- [#319](https://github.com/HUAT-FSAC/Guidance-Astro/pull/319) fix(types): check Astro templates in CI (#306)
- [#320](https://github.com/HUAT-FSAC/Guidance-Astro/pull/320) fix(ssr): preserve the error response contract (#303)
- [#322](https://github.com/HUAT-FSAC/Guidance-Astro/pull/322) fix(ci): remove unused Lighthouse App credentials (#321)
- [#324](https://github.com/HUAT-FSAC/Guidance-Astro/pull/324) docs(deploy): clarify local branch preview guidance (#323)
- [#325](https://github.com/HUAT-FSAC/Guidance-Astro/pull/325) fix(docs): restore reading progress across client navigation (#318)
- [#326](https://github.com/HUAT-FSAC/Guidance-Astro/pull/326) chore(ci): govern, fix, and optimize GitHub Actions workflows
- [#333](https://github.com/HUAT-FSAC/Guidance-Astro/pull/333) fix(sw): revalidate stable Pagefind entries and replaceable media (#304)
- [#334](https://github.com/HUAT-FSAC/Guidance-Astro/pull/334) feat(deploy): isolate preview Worker targets with fail-closed guard (#301)
- [#335](https://github.com/HUAT-FSAC/Guidance-Astro/pull/335) fix(search): make local wrangler indexing cross-platform and conflict-free (#327)
- [#336](https://github.com/HUAT-FSAC/Guidance-Astro/pull/336) fix(frontend): preserve ErrorBoundary across SPA navigation and remove inline onclick (#328)
- [#337](https://github.com/HUAT-FSAC/Guidance-Astro/pull/337) fix(frontend): deduplicate ThemeToggle SPA listeners and sync theme storage (#329)
- [#338](https://github.com/HUAT-FSAC/Guidance-Astro/pull/338) fix(i18n): treat /en/ as homepage across PageFrame and MarkdownContent (#330)
- [#339](https://github.com/HUAT-FSAC/Guidance-Astro/pull/339) fix(search): escape quotes in search UI and guard empty-list keyboard events (#332)
- [#340](https://github.com/HUAT-FSAC/Guidance-Astro/pull/340) fix(frontend): ignore modifier shortcuts and derive KeyboardNav locale dynamically (#331)
