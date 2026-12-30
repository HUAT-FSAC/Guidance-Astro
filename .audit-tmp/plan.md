# 执行计划与关键约束（防止上下文压缩丢失）

## 环境

- Chrome 可执行文件: `/root/.cache/puppeteer/chrome/linux-160.0.8195.19/chrome-linux64/chrome`（Playwright 下载会卡死，勿用默认下载）
- E2E 命令: `cd /workspace && CI= pnpm exec playwright test --config=.audit-tmp/pw.config.mjs <args>`
    - 自定义配置 `/workspace/.audit-tmp/pw.config.mjs`：workers 4, testDir tests/e2e, launchOptions.executablePath 指向上面 Chrome, baseURL http://127.0.0.1:8787, serviceWorkers block
- 本地 SSR 预览：`pnpm exec wrangler dev dist/server/entry.mjs --config dist/server/wrangler.json --port 8787 --ip 127.0.0.1`（修改 src 后需 `pnpm build` 重启 wrangler 或 wrangler 自动重载 dist/server）
- 不要把 `.audit-tmp` 留在最终仓库（最后删除）；不要 git commit / push / deploy 生产。

## 必须保留的测试契约

1. `component-conflict.spec.ts`:
    - 首页 `.theme-switcher` 数=1、`.scroll-progress`=1、无 `.reading-progress-bar`、无 `.doc-fab-group`；`.theme-switcher` zIndex='1000'、`.particle-canvas` zIndex='1'、`.mobile-nav-bar` zIndex='100'；滚动后 `.back-to-top` 与 `.theme-switcher` bottom 差>=60px。
    - `/docs-center/` `.doc-fab-group` 数=1 bottom=32 right=32、无 `.theme-switcher`、`.lightbox` zIndex=10000。
2. `mobile-header.spec.ts`（移动端首页 `/`）:
    - `.header-nav` 隐藏、`.mobile-nav-bar` 可见、`.custom-header` 可见；`.header-logo` 与 `.header-title` 水平不重叠且标题右边缘<=视口宽；375px 无横向滚动。
3. `navigation.spec.ts`:
    - `/docs-center/` 存在 `h1#_top`；`/en/archive/general/ros-installing/` `nav.breadcrumbs` 含 `Documentation Archive` 且不含中文。
    - 23 个 MDX 跳转桩如 `/en/docs-center/流程与模板/` 在浏览器 `page.goto` 后 URL 变成目标路径（页面本身可 200，meta refresh 或正常 JS 跳转）。
    - `.astro` 跳转桩（src/pages/en/**）服务端返回 302（不动）。
4. `page-metadata.spec.ts`:
    - `/archive/2025/electrical/电池箱/`、`/en/archive/2025/electrical/电池箱/`、`/en/archive/2025/electrical/battery-pack/` `page.request.get` (maxRedirects:0) 返回 200，canonical=[self]，og:url=[self]，alternates=[]。所以 23 个 MDX 桩不能改成 HTTP 301，保留 200 自引用，仅修坏 JS 并从 sitemap 排除。
5. `breadcrumbs-i18n.test.ts`: `zh/en` paths 的 key 集合必须完全相等、长度>60、en 的 value 不能含中文；保留 `zh['sensing']='感知'`、`zh['2024-learning-roadmap']` 等既有值不变。
6. `home-i18n.test.ts`: `sponsorGroups[0].name === '核心赞助'`，`items[0].title === '湖北汽车工业学院'`（第一组名称/首项保留；第二组重名「合作伙伴」可改为「院校支持」/`University Support`）。
7. `smoke.spec.ts`: `.hero-cta` 文本为 `开始探索` / `Start Exploring`；`search.spec.ts:418` 会点 `a.hero-cta` 导航（href 必须有效 200！zh 原 `/2024-learning-roadmap/` 301 到 `/archive/2024/2024-learning-roadmap/`，改为直达 `/archive/2024/2024-learning-roadmap/` 或保持均有效）。
8. `reading-progress.test.ts` 单测契约：setup 在空 DOM 下 0 scroll listener；before-swap → mount → page-load 后 1；after-preparation + before-swap + 换 DOM + page-load 后仍为 1（after-preparation 不能漏清也不能留两个）；回首页 page-load 后 0；重复 setupReadingProgressLifecycle 不重复绑。
9. `stats` `7+` 是刻意数据（2019 首赛至 2026 约 7 个赛季），不改。
10. `theme-contrast` 门禁 `pnpm quality:theme` 校验文本色使用 token（或带 `theme-contrast:allow` 注释），改 CSS 后必跑。

## 问题清单与修法

### 运行时/功能 Bug

1. Contributors.astro `onerror` 内联属性在 HTML 解析时触发 3 条 CSP `script-src-attr` 报错（E2E search:125 失败根因）。去掉 `onerror` 属性，用模块 `<script>` 给 `.contributor-avatar` 绑定 `error`（`addEventListener`），fallback 用 data-fallback-src（dicebear）或内联 SVG initials；幂等 `dataset.errorBound`，`astro:page-load` 重扫。
2. reading-progress.ts（E2E docs-features:39 #318 失败）：去掉 `setupComponentLifecycle` 和 `astro:after-preparation` 清理和 componentRegistry WeakMap；模块级 `activeCleanup` + 单一 `astro:before-swap` 清理 + `astro:page-load` 同步 + setup 立即同步（幂等 `lifecycleRegistered`）。cleanup 里 `window.removeEventListener('scroll', handleScroll)`。注意测试里 handleScroll 字符串含 `requestAnimationFrame`（保留该特征供测试探针识别）。
3. PageLoader SPA 返回 `/` 时新 `#pageLoader` 以 fixed inset 0 z-index 10000 永久盖屏拦截点击（已实测复现）。改成可重入 `initPageLoader()` + `astro:page-load`：非首次加载（sessionStorage `huat_fsac_visited` 已存在或 document 非首次）立即 `display:none`；首访也缩短遮挡（MIN 200ms, MAX 800ms）并确保 finally 隐藏、派发 `pageLoaderHidden`。
4. Hero.astro `<script>` 轮播在 SPA 返回后引用旧 detached `bgLayers`。改为 `initHeroCarousel()` 在 `astro:page-load` 初始化当前 `.hero-v2` 内 `.hero-bg`，`astro:before-swap` 清 interval/监听；`prefers-reduced-motion` 不轮播。
5. ImageCarousel.astro `<script>` 用 `document.currentScript`（ESM 中为 null）导致轮播失效且圆点无点击/aria-label。改为 `querySelectorAll('[data-carousel]')` 绑定 + 圆点 click + `type="button"` + `aria-label` + `aria-current` + `astro:page-load`/`before-swap` 生命周期。AboutUs 传 2-3 张真实图或单图直接静态 `<figure>`（传 `about-us.jpg`、`run.jpg`、`photo-together-1440.jpg` 三张本地图做真轮播更好）。
6. 23 个 `src/content/docs/en/**` `title: Redirecting to` MDX：`<script>` 内直引号被 smartypants 转 `‘’` 导致 `Invalid or unexpected token`（23 页 PAGEERROR）。修法：把 script 内容用 MDX 表达式字符串包裹（如 `<script data-astro-rerun>{'window.location.replace("...")'}</script>`）或改为 `<script src="/redirect-stub.js" data-to="..." data-astro-rerun></script>` 外链公共脚本（public/redirect-stub.js 读 `document.currentScript?.dataset.to || document.querySelector('script[data-to]')?.dataset.to`）。外链 `src="/redirect-stub.js"` 最稳：绝不产生 inline 引号转换、符合 CSP `'self'`、无语法错。需验证 SPA `a.click()` 到该 stub URL 时也执行（给 script 加 `data-astro-rerun` 并在 build 后实测 `page.goto` 与 SPA 两种跳转）。同时 `sitemap-paths.ts` `collectContentPagePaths` 排除源码含 `<meta http-equiv="refresh"` 的桩文件并加单测。
7. 死链：
    - `/en/2024-learning-roadmap/` 404（英文首页 Hero + 英文移动抽屉链入）。改 `src/data/home.ts` `enHomeContent.hero.ctaLink` 为 `/en/archive/2024/2024-learning-roadmap/`；`getMobileNavItems` en 同步改为该直达路径（zh 改 `/archive/2024/2024-learning-roadmap/` 或保留，改直达更干净）；`src/config/redirects.ts` 补 `/en/2024-learning-roadmap/` → `/en/archive/2024/2024-learning-roadmap/` 与 `/en/...` 兼容旧外链。
    - 面包屑 `/archive/`、`/en/archive/` 404 与无 index 的中间目录 404（`/archive/2024/`、`/archive/general/ros-入门/`、`/archive/sensing/数据集相关/`、`/en/archive/2024/`、`/en/archive/general/ros-basics/`、`/en/archive/sensing/datasets/`）。新建 `src/content/docs/archive/index.mdx` 与 `src/content/docs/en/archive/index.mdx` 归档导航落地页（带真实链接卡片，body 不另加 `# h1`）。`Breadcrumbs.astro` 用 `getCollection('docs')` 生成有效非草稿非跳转桩路由 Set；解析出的非最后且 href 不在集合中的中间项渲染 `<span class="breadcrumbs-link breadcrumbs-link--plain">`（非 `<a>`），首项 Home 在 `/en/` 下指向 `/en/`（为保持英文 crumb 不含中文，en 页跳过 `English` 冗余中间项，首项 label 用 Home、href `/en/`——注意 navigation.spec 只查 Documentation Archive 与无中文，breadcrumbs-i18n 不查 DOM）。补 paths 映射：`cars`（赛车/Race Cars）、`about-fs`、`labs`、`open-source-projects`、`showcase-demos`、`vsc-c-c-dev-and-debug`（中英同步）。
8. BilibiliVideo.astro `src` 由 `//player.bilibili.com` 改为 `https://player.bilibili.com`，去掉 `scrolling="no"`，加 `loading="lazy"`。
9. ImageLightbox.astro 与 DocFloatingActions.astro 的 `<img src="" ...>` 去掉初始 `src=""`（改为无 src 属性，JS 动态赋值），更新 CSS 中 `.lightbox-image[src=""]` 选择器。
10. LabApp.astro：删除 fonts.googleapis.com preconnect 与 stylesheet（CSP 拦截），改为 `import '../../styles/fonts.css'`（已有 Space Grotesk 500/600/700 + JetBrains Mono 自托管）；英文页品牌字 `东风 HUAT 无人驾驶车队` 改按 locale（`en` 用 `HUAT FSAC Driverless Team` 或 brandMetadata）；检查 LabApp 头部 script nonce（中间件已注入）。
11. CarsShowcase 用本地真实赛车图替换 Unsplash 家用 SUV/摩托网图：`src/data/cars.ts` 2024→`/assets/2024-car.webp`，2023→`/assets/2023-car.webp`，2022→`/assets/2022-1440.webp`，2021→`/assets/2021.webp`。优化 `.car-image-wrap` 背景与比例（读 CarsShowcase 剩余 CSS 再改）与图片 width/height。

### Hero/布局/视觉美学升级

12. `Hero.astro` override（overrides/Hero.astro 当前完全为空导致 `/archive/2025/` 与 `/en/archive/2025/` splash 页 Hero 整块消失、0 个 h1）：改为 `isHomePath(Astro.url.pathname)` 时返回空，否则渲染 Starlight `<Default {...Astro.props} />`。实测确认 `/archive/2025/` 恢复 h1 + tagline + actions。若 splash 页顶部 `ReadingProgress` 徽章突兀，可在 `MarkdownContent.astro` 对非首页 splash 隐藏 reading-time badge（或保留，实测截图看）。
13. `PageTitle.astro` 与 `contributing.md`：`/docs-center/contributing/` 有 2 个 h1（frontmatter title + 正文 `# 内容贡献指南`）。删掉 `contributing.md` 正文首个 `# 内容贡献指南` 行。全局扫描所有 md/mdx body 以 `# ` 开头且与 title 重复的文件一并清理（grep）。
14. 首页 `--sl-nav-height: 130px !important`（导致 header 130px 高、hero 重叠/错位、移动端 60px 黑缝）：

- `src/content/docs/index.mdx` 去掉 `:root { --sl-nav-height: 130px !important }` 和移动 `main { padding-top: 60px !important }`、`.hero-v2 { min-height: 100vh !important }` 改 `min-height: calc(100svh - var(--sl-nav-height)) !important`；去掉 `<ShowcaseLab />` 与 `<Showcase />` 重复实验室二选一（保留信息更丰富的 `ShowcaseLab` 卡片，移除 900px 重复的 `Showcase` 横幅；检查 `.showcase-hero` 无测试依赖——已 grep 无测试依赖）；去掉空的 `<div class="home-block-header"></div>`，给 Seasons 和分组加统一区块标题（h2）；`index.mdx` 与 `en/index.mdx` 移除 `<MobileNavigation />`（移到 `Header.astro` 统一渲染，仅首页渲染避免与 Starlight 文档侧栏按钮重复）。

15. `Header.astro` + `MobileNavigation.astro`：

- 统一 `--sl-nav-height` 桌面 4.5rem（72px）/ 移动 4rem（64px）；`.header-logo` 高度桌面 44px / 移动 32px（修掉原 72px 在 64px 栏里 top:-4 溢出）；`.header-title` 字号桌面 1.2rem / 移动 0.95rem、letter-spacing 1px。
- 保留白底 logo 栏的刻意设计（代码注释说明深红 logo 需浅底），但精修底部 1px 边线 + 柔和阴影、激活态胶囊/下划线、搜索按钮在白底上的清晰样式（移动端搜索按钮图标与边框明确 `color:#374151`、可见尺寸，去掉浅灰到看不见的变量覆盖）。
- `<MobileNavigation />` 在 `Header.astro` 的 `.header-right` 内渲染（`isHomePage` 时；保持所有 id/data 属性不变以兼容 `mobile-nav-controller` 及其单测）：`.mobile-nav` 移动端 `display: contents`；`.mobile-nav-bar` 改 `position: static; background: transparent; border: 0; height: auto; padding: 0; backdrop-filter: none; z-index: 100`；隐藏其内部重复 `.mobile-nav-logo`（`display:none`）——custom-header 已有 logo+title；汉堡按钮 `.mobile-menu-btn` 44×44，线条颜色在白底 header 内始终用 `#1f2937`（原来 `.hamburger-line` 在 dark 主题用 `#fff` 白色，在白底 header 里完全隐形！这也是移动端看不见汉堡线的另一个原因！）。
- `.mobile-nav-overlay` z-index 改为 1100、`.mobile-nav-drawer` z-index 改为 1200（高于 header/FAB）；抽屉加 `aria-hidden` 同步或 focus 可见；修复抽屉 `100vh` 改 `100dvh`。

16. `ParticleBackground`：保持 `.particle-canvas` `z-index: 1`（测试断言），在 `docs-global.css` 给首页/内容区 `.sl-markdown-content`（仅 splash 首页/需要处）`position: relative; z-index: 2` 让文字与卡片都在粒子画布之上，不再出现蓝连线穿过正文/白点压在卡片上；粒子透明度调低柔和。注意 docs 页 `.sl-markdown-content` 加 z-index 不能盖住 `.doc-fab-group`（z-index 1000 fixed 在顶层不受影响）和 lightbox（z-index 10000）。更精准：只在 `.content-panel` 上处理，给 `#doc-content-wrapper, .sl-markdown-content { position: relative; z-index: 2 }`（fixed 后代如 BackToTop 无 transform 父级则不受影响——`.sl-markdown-content` 若有 transform 动画会形成 fixed 包含块！它已有入场动画 `animation: fadeIn`，z-index 加在 `position: relative` 上安全，只要不加 transform/filter）。
17. `.fs-cta-clip`（docs-global.css）与 Hero/TeamMembers/Showcase/News/Sponsors 按钮：

- 主按钮统一为实心强调色（`background-color: var(--sl-color-accent)`，文字 `#fff` 高对比，`border: 1px solid transparent` 或同色），hover 用 `background-color: var(--sl-color-accent-high)` + 上移 + 阴影，去掉 `background: transparent !important` 蓝字在深色照片上看不清的问题；Hero 里删掉 `.hero-cta { background: transparent !important; color: #2563eb !important }` 和 `::before { display:none }` 覆盖，让共享 CTA 生效；`quality:theme` 校验必须过（`--sl-color-accent` 派生检查）。
- 浅色主题下 `--sl-color-accent` 若太浅导致白字对比不足，用 `#2563eb`（在 data-theme=light 已用 `#2563eb`）+ `theme-contrast:allow` 如需。

18. `Seasons.astro`：

- `<span class="seasons-label">` 改 `<h2 class="seasons-label">`；`.seasons-dot` 加 `type="button"`、`aria-label={dotLabel(index)}`（检查模板里 dots 变量名）、`aria-current`；箭头 `type="button"`。
- 参数卡片暗色模式适配：`.seasons-img` 用深灰/展台渐变背景替纯白（或保留浅灰柔和卡片但文字对比达标），统一用 token `var(--fs-bg-elevated)`、`var(--fs-border-subtle)`、文字 `var(--fs-color-text)`/`var(--fs-color-heading)`；去掉 `th` 蓝底粗线边框，改细线 `1px solid var(--fs-border-subtle)`；`td` 调整列宽与换行避免单位孤行；`.seasons-arrow` 用可见的实心/玻璃对比样式 + `color: var(--fs-color-heading)`；`.seasons-dots` 改为文档流内居中（`margin-top: 1.5rem; position: static; transform: none` 并放到 carousel 外层 flex column 容器里，避免 absolute bottom:-2rem 重叠）。
- 去掉嵌套全宽 hack（`width:100vw; margin-left:calc(-50vw+50%)` 放在 `.home-block` 内部导致偏移）——`.seasons-section` 直接 `max-width: 1200px; margin: 0 auto`。

19. `AboutUs.astro`：去掉内联 `max-width:80%; min-height:65vh` 与 `.home-block-header { margin-bottom: 8rem !important }`（改 2.5rem）、`<span class="home-block-label">` 改 `<h2>`；`.about-content` 字体 `1.08rem`、去 `text-indent: 2em` 或减小，图文 grid 对齐；传多张真实本地图给 `ImageCarousel`（`about-us.jpg`、`run.jpg`、`photo-together-1440.jpg`）。
20. `TeamMembers.astro`：`min-height: 100vh` 降为 `min-height: clamp(420px, 56vh, 600px)`，遮罩增强对比让 h2 清晰；`Showcase` 已移除；`TeamNews.astro` 标题 `4.5rem` 降为 `clamp(2rem, 4vw, 2.75rem)`，列表改精致卡片/时间线样式（日期徽章+标题+箭头），无 href 条目样式与有链接区分（无 hover 假箭头/指针）；CTA 按钮随 `.fs-cta-clip` 修复。
21. `Sponsors`：`sponsors.json` 第二组 `name` 从 `合作伙伴` 改 `院校支持` / `University Support`（避免与外层 h2 重名；第一组保留「核心赞助」以过测试）；`.sponsor-image-container` logo 适度放大填充（`transform: scale(1.15)` 或调整 padding）让校徽/东风 logo 不缩得太小。
22. 全局 `h1[id], h2[id], h3[id], [id] { scroll-margin-top: calc(var(--sl-nav-height, 4.5rem) + 1.25rem) }`（仅标题或 Starlight 已有基础，避免重复覆盖冲突，可加到 `docs-global.css` 末尾在 splash 首页也生效）。

## 新增回归测试（AGENTS.md：缺陷修复必须补回归测试）

- 单测：
    - `sitemap-paths.test.ts`：跳转桩 content 不进 `collectContentPagePaths`。
    - 新增 `redirect-stubs.test.ts`（或并入现有）：扫描 23 个 Redirecting MDX，断言 script 不依赖被 smartypants 破坏的内联弯引号、所有目标路径是合法 `contentPaths`。
    - `internal-links.test.ts` 已覆盖 content 链接，可补 `src/utils/navigation.ts` `getMobileNavItems` 链接全部合法断言（在 `navigation.test.ts` 增补）。
    - `reading-progress.test.ts` 已有覆盖，确认通过；可加 after-preparation 后旧页面监听仍保留直到 before-swap 的单测。
- E2E（加到 `tests/e2e/` 新 spec 或现有 smoke/navigation）：
    - 首页/英文首页/2025 splash 无 console error & 无 CSP 违规、每页恰好 1 个非空 h1。
    - SPA `/` → `/cars/` → 回 `/` 后 `#pageLoader` 不遮挡页面且可点击链接。
    - 移动端 390px 首页汉堡按钮可见可点开抽屉、无重叠。
    - `/archive/`、`/en/archive/` 返回 200，站内面包屑链接无 404。
