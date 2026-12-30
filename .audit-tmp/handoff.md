# 收尾交接（读此文件 + /workspace/.audit-tmp/plan.md 即可）

## 当前状态

- 已完成所有计划内 bug 修复与视觉重构（见 git diff 与 plan.md）。
- 全量爬虫（148 页 + 23 跳转桩）在上一轮代码上已达到全零（HTTP 全 200、console/pageerror=0、坏链=0、每页 h1=1、无 overflowX、无 dupId、en 面包屑无中文、23 桩全部正确跳转）。最新改动仅 CSS 标题字号/间距微调 + global-init 阅读进度全局注册（已单独验证 rp-e2e2 3 passed）。
- 正在后台运行任务 `kitgfmiyan`：`cd /workspace && pnpm build > .audit-tmp/build-final.log 2>&1 && CI= pnpm exec playwright test --config=.audit-tmp/pw.config.mjs > .audit-tmp/e2e-final.log 2>&1`
    - 注意：运行前又在 src/content/docs/index.mdx 微调了 `.home-block-title`/`subtitle` 字号（不影响逻辑，只影响 CSS 文本，dist 里只差这几行 CSS，最终重跑一次 build 即可完全一致）。
    - `pw.config.mjs` 已配置 workers: 2、Chrome 参数 `['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu']`、executablePath=`/root/.cache/puppeteer/chrome/linux-160.0.8195.19/chrome-linux64/chrome`、webServer cwd=/workspace 起 `wrangler dev ... --port 8787`（reuseExistingServer: false）。
    - 容器为 4GB 内存 / 64MB /dev/shm，切勿同时跑多个 Chrome/E2E 进程，否则 OOM/容器重启。
    - 长任务用 Shell `run_in_background: true` 托管（自动通知完成，不要 nohup/setsid 短 shell，会被 supervisor 杀掉；前台长命令偶发 harness 6s poll 超时被杀）。检查日志用无 sleep 的 `tail`（带 sleep 的命令也触发过 6s poll 超时）。

## 剩余步骤（按顺序）

1. 等 `kitgfmiyan` 完成通知（或 `tail .audit-tmp/e2e-final.log` 与 `grep EXIT=` 查看）。若有失败，看具体失败原因修复（重点可能是新写的 `tests/e2e/site-quality.spec.ts` 5 条断言需按实际 DOM 微调）。
2. 由于最后微调了 `src/content/docs/index.mdx` CSS，最后再跑一次干净验证：
    - `cd /workspace && pnpm build`（若 index.mdx 只在 setsid 那次之后才改，就再 `pnpm build` 一次）
    - `pnpm lint && pnpm exec tsc --noEmit && pnpm exec astro check`
    - `pnpm test:run`（单元测试，已新增 `tests/unit/site-regression.test.ts` 8 条通过）
    - `pnpm quality:docs quality:theme`（脚本不支持多参数，逐个 `pnpm quality:docs`、`quality:theme`、`quality:bundle`、`quality:routes`、`quality:audit`）和 `pnpm format:check`
    - 若改了 src 导致 dist 更新，再跑一次 `CI= pnpm exec playwright test --config=.audit-tmp/pw.config.mjs`（用 `run_in_background: true`）确认 83/83（或最多 82/83 + 1 skipped probe）。
3. 跑视觉截图脚本：`node /workspace/.audit-tmp/visual-after.mjs`（自带 startPreviewServer 拉起/回收 wrangler，截图存 `.audit-tmp/shots-after/`），用 Read 工具看关键截图（home-dark-hero.png、home-light-hero.png、home-dark-seasons.png、home-dark-news.png、home-dark-sponsors.png、archive2025-dark.png、cars-dark.png、mobile-home-dark.png、mobile-drawer-open.png）确认视觉效果；如有明显视觉问题做最后微调并重新验证。
4. 清理临时目录 `.audit-tmp`（用 `rm -rf /workspace/.audit-tmp` 或 DeleteFile；确认没有残留的 wrangler/chrome 测试进程在跑）。检查 `git status` 只包含源码/测试改动，不包含 dist（dist 在 .gitignore 内）或临时文件。**不要 git commit / push / 部署生产**（用户未授权发布，AGENTS.md 生产部署需 wrangler OAuth 本机人工确认，系统规则也要求 commit/push 必须明确授权）。
5. 用中文向用户汇报：列出找到的既往错误与隐患（线上 https://huat-fsac.eu.org 已存在的真实错误 + SPA/代码隐患）、具体修复内容、美学/前端升级点、新增回归测试与本地验证结果；明确说明代码已完成并在本地验证，尚未部署到线上生产域名（需要其确认后再走发布流程），文件引用用 `[basename](file:///workspace/...)` 格式链接。

## 已修问题速览（汇报素材）

- CSP 报错：Contributors 内联 `onerror`（HTML 解析即报 script-src-attr 3 条错）；Bilibili `//player.bilibili.com` 在非 https 解析 http 被 frame-src 拦；LabApp Google Fonts 外链被 style-src 拦；23 个跳转桩内联 JS 被 smartypants 把直引号转成弯引号 `‘’` 导致 23 页 `Invalid or unexpected token`。
- SPA 严重 Bug：`PageLoader` 在 `astro:before-swap` 重新显示遮罩、`astro:page-load` 等 3 秒才隐藏 → SPA 回首页白屏遮罩卡 3 秒以上；`ReadingProgress` 内联脚本 SPA 不重执行 + after-preparation 过早清理 → #318（监听器丢失/计数抖动）；Hero 轮播与 ImageCarousel 在 SPA 下引用失效节点；`ImageCarousel` 用 `document.currentScript`（ESM 为 null）且圆点无点击/aria-label；统计计数器二次初始化清零后 `dataset.animated` 残留导致卡在 `0+`。
- 链接与 SEO/结构：英文首页 Hero 与移动抽屉链到 `/en/2024-learning-roadmap/`（404）；面包屑 `/archive/`、`/en/archive/` 及无 index 中间目录产生 9 个 404 死链；23 个跳转桩混入 sitemap；`/archive/2025/` 和 `/en/archive/2025/` 因 `overrides/Hero.astro` 被置空导致 Hero 消失、0 个 h1；`contributing.md` 双 h1；全站 `<img src="">` 空 src；面包屑 `/cars/` 显示原始 slug `cars`、英文面包屑 Home 链回中文首页。已新增 `/archive/`、`/en/archive/` 归档落地页、sitemap 净化到 148 条、Footer 覆写消除首页双层页脚。
- 内容与配错图：`/cars/` 用 Unsplash 家用 SUV/摩托网图冒充方程式赛车（已换仓库真实车图）；新闻文章与英文首页成就卡用 Unsplash 慢加载办公素材图（造成 networkidle 超时）已换本地真实赛车/车队照片；LabApp 英文页品牌硬编码中文。
- 美学/体验：Header logo 72px 在 64px 栏里上下溢出、首页导航被撑到 130px 并与 hero 重叠、移动端 60px 黑缝与汉堡藏在白 Header 下/线条白色隐形；`.fs-cta-clip` 蓝字透明底在深色照片上几乎看不见（改实心 color-mix 60% accent 混深，5 套主题对白字对比度均 ≥4.86）；粒子画布连线画在正文上（提升 `.sl-markdown-content` 至 z-index 2）；`.sl-markdown-content > *` 的 fadeIn `forwards` 残留 transform 破坏 fixed 定位（改 backwards）；首页去掉重复的 900px Showcase 实验室横幅、AboutUs 8rem 巨距与内联样式、Seasons 纯白刺眼卡片与箭头/圆点不可见、TeamNews 4.5rem 巨型标题与时间线重排、Sponsors 分组重名与 logo 过小、恢复阅读进度的搜索弹窗懒加载聚焦与重试竞态。
