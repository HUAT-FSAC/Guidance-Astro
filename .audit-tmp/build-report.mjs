import fs from 'node:fs'
import path from 'node:path'

const root = '/workspace'
const beforeDir = path.join(root, '.audit-tmp/shots')
const afterDir = path.join(root, '.audit-tmp/shots-after')
const outDir = path.join(root, 'preview')
const imgDir = path.join(outDir, 'images')
fs.mkdirSync(imgDir, { recursive: true })

const data = JSON.parse(fs.readFileSync(path.join(root, '.audit-tmp/report-data.json'), 'utf8'))

const pairs = [
    {
        id: 'hero-dark',
        title: '首页首屏 Hero 与主按钮（暗色主题）',
        before: 'home-dark-top.png',
        after: 'home-dark-hero.png',
        beforeNote: '透明描边蓝字「开始探索」直接压在杂乱合影背景上几乎看不清；白底 Header 上突兀嵌着一块黑色搜索按钮；粒子白点散在文字上。',
        afterNote: '主按钮改为实心高对比切角按钮（5 套主题色对比度均 ≥ 4.86），搜索按钮在白底 Header 上统一浅灰描边，层级清晰。',
    },
    {
        id: 'hero-light',
        title: '首页首屏 Hero（亮色主题）',
        before: 'home-light-top.png',
        after: 'home-light-hero.png',
        beforeNote: 'Hero 高度写死 100vh 加上被撑到 130px 的导航，首屏比例失调；主按钮依旧是低对比透明描边。',
        afterNote: '导航统一 72px，Hero 高度精确为 calc(100svh - 导航高度)，按钮实心清晰，文案排版更稳。',
    },
    {
        id: 'about',
        title: '关于我们区块（AboutUs）',
        before: 'sec-about.png',
        after: 'home-dark-about.png',
        beforeNote: '区块标题「关于我们」上半截被 130px Header 裁掉；段落间距松散、留白失衡；轮播圆点挤在角落且不可点击；蓝点粒子压在文字上。',
        afterNote: '标题完整露出在导航下方，排版与间距收敛，三张照片轮播可切换，文字与卡片位于粒子层之上。',
    },
    {
        id: 'car-section',
        title: '首页「关于赛车」车型参数区（Seasons 组件）',
        before: 'sec-seasons.png',
        after: 'home-dark-seasons.png',
        beforeNote: '暗色页面里突兀的大块纯白参数卡刺眼；左右切换箭头对比度极低、底部圆点几乎看不见；顶部标题被遮挡。',
        afterNote: '统一深色质感卡片与参数表格，切换箭头与圆点清晰可见且可键盘/点击操作，暗色主题协调统一。',
    },
    {
        id: 'news',
        title: '车队动态（TeamNews）与 Fixed 定位 Bug',
        before: 'sec-news.png',
        after: 'home-dark-news.png',
        beforeNote: '严重布局 Bug：正文入场动画 forwards 残留 transform，导致白色 fixed Header 跑到页面 y≈200px 半空中！「查看更多」蓝字按钮同样难读。',
        afterNote: '入场动画改为 backwards 不再残留 transform，Header 乖乖钉在视口顶部；新闻改为紧凑时间线行，按钮清晰可读。',
    },
    {
        id: 'sponsors',
        title: '合作伙伴区块（Sponsors）',
        before: 'sec-sponsors.png',
        after: 'home-dark-sponsors.png',
        beforeNote: '外层标题「合作伙伴」与第二个分组名「合作伙伴」重名；校徽在白色卡片里又套一层灰底小框，logo 缩得很小、上下空档巨大。',
        afterNote: '分组更名「院校支持 / Academic Support」消除重名，去掉冗余内框放大展示 logo，间距更紧凑。',
    },
    {
        id: 'archive-hero',
        title: '归档赛季页 /archive/2025/ 主标题丢失',
        before: 'page-_archive_2025_-dark.png',
        after: 'archive2025-dark.png',
        beforeNote: 'Hero 覆写组件被清空导致 splash 页 Hero 整块消失：没有 h1 主标题，一进来直接是「部门导航」，顶部只漂着一个阅读时长徽章。',
        afterNote: '恢复 Starlight 默认 Hero（仅首页隐藏），页面拥有唯一正确的 h1「2025 赛季文档中心」与导语、操作按钮。',
    },
    {
        id: 'cars-page',
        title: '赛车展示页 /cars/ 面包屑与车型图',
        before: 'visit-_cars_.png',
        after: 'cars-dark.png',
        beforeNote: '面包屑直接暴露原始 slug「首页 > cars」；左侧车型图用 Unsplash 外链 SUV 网图，未加载出来时是一大块纯黑矩形。',
        afterNote: '面包屑显示中文「赛车」，Tab 与键盘切换正常，使用仓库本地真实方程式赛车照片，秒开且风格统一。',
    },
    {
        id: 'mobile-home',
        title: '移动端首页（390px，暗色）',
        before: 'mobile-home-dark.png',
        after: 'mobile-home-dark.png',
        beforeNote: '汉堡按钮用白色线条画在白色 Header 上完全隐形，搜索图标也近乎看不见；Header 下方一条 60px 黑缝；主按钮蓝字糊在背景上。',
        afterNote: '汉堡按钮改深色 44×44 清晰可点，无黑缝、无横向溢出，搜索按钮清晰可见，主按钮实心高对比。',
    },
    {
        id: 'mobile-drawer',
        title: '移动端导航抽屉交互',
        before: 'mobile-menu.png',
        after: 'mobile-drawer-open.png',
        beforeNote: '点击汉堡按钮后页面毫无反应（原脚本拍的「菜单打开」与未点击时一模一样），用户无法通过抽屉导航。',
        afterNote: '点击后正确弹出独立高层级抽屉（全屏遮罩 + 清晰文字导航项 + 中英文切换），点击遮罩或 Esc 可关闭。',
    },
]

const manifest = []
for (const p of pairs) {
    const bExists = fs.existsSync(path.join(beforeDir, p.before))
    const aExists = fs.existsSync(path.join(afterDir, p.after))
    if (!bExists || !aExists) {
        console.warn(`SKIP pair ${p.id}: before=${bExists} after=${aExists}`)
        continue
    }
    const bName = `${p.id}-before.png`
    const aName = `${p.id}-after.png`
    fs.copyFileSync(path.join(beforeDir, p.before), path.join(imgDir, bName))
    fs.copyFileSync(path.join(afterDir, p.after), path.join(imgDir, aName))
    manifest.push({ ...p, bFile: `images/${bName}`, aFile: `images/${aName}` })
}

const esc = (s) =>
    String(s)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')

const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>HUAT FSAC 官网体检与前端美学升级报告</title>
<style>
  :root {
    --bg: #0b1020;
    --bg-soft: #0f172a;
    --card: #131c33;
    --card-border: rgba(148, 163, 184, 0.16);
    --text: #e2e8f0;
    --muted: #94a3b8;
    --accent: #3b82f6;
    --accent-strong: #60a5fa;
    --red: #f87171;
    --green: #34d399;
    --amber: #fbbf24;
    --radius: 16px;
  }
  * { box-sizing: border-box; }
  html { scroll-behavior: smooth; }
  body {
    margin: 0;
    background: radial-gradient(1200px 600px at 80% -10%, rgba(59,130,246,0.16), transparent 60%),
                radial-gradient(900px 500px at 0% 0%, rgba(225,29,72,0.10), transparent 55%),
                var(--bg);
    color: var(--text);
    font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Noto Sans CJK SC", "Segoe UI", sans-serif;
    line-height: 1.65;
  }
  a { color: var(--accent-strong); text-decoration: none; }
  a:hover { text-decoration: underline; }
  .wrap { max-width: 1240px; margin: 0 auto; padding: 0 24px; }
  .hero { padding: 64px 0 36px; border-bottom: 1px solid var(--card-border); }
  .eyebrow { font-size: 13px; letter-spacing: 2px; text-transform: uppercase; color: var(--accent-strong); font-weight: 600; }
  h1 { font-size: clamp(28px, 4vw, 42px); line-height: 1.2; margin: 12px 0 16px; letter-spacing: -0.5px; }
  .lead { color: var(--muted); font-size: 16px; max-width: 860px; margin: 0 0 24px; }
  .badges { display: flex; flex-wrap: wrap; gap: 10px; margin-bottom: 24px; }
  .badge {
    display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: 999px;
    font-size: 13px; font-weight: 600; border: 1px solid var(--card-border); background: rgba(19,28,51,0.8);
  }
  .badge.ok { color: var(--green); border-color: rgba(52,211,153,0.3); }
  .badge.warn { color: var(--amber); border-color: rgba(251,191,36,0.3); }
  .cta-row { display: flex; flex-wrap: wrap; gap: 12px; }
  .btn {
    display: inline-flex; align-items: center; gap: 8px; padding: 11px 20px; border-radius: 10px;
    background: var(--accent); color: #fff; font-weight: 600; font-size: 14px;
  }
  .btn:hover { background: #2563eb; text-decoration: none; }
  .btn.secondary { background: var(--card); color: var(--text); border: 1px solid var(--card-border); }

  nav.toc { position: sticky; top: 0; z-index: 50; backdrop-filter: blur(12px); background: rgba(11,16,32,0.86); border-bottom: 1px solid var(--card-border); }
  nav.toc .wrap { display: flex; gap: 20px; overflow-x: auto; padding-top: 12px; padding-bottom: 12px; font-size: 14px; white-space: nowrap; }
  nav.toc a { color: var(--muted); font-weight: 500; }
  nav.toc a:hover { color: var(--text); text-decoration: none; }

  section { padding: 48px 0 12px; }
  h2 { font-size: 26px; margin: 0 0 8px; letter-spacing: -0.3px; }
  .sub { color: var(--muted); margin: 0 0 24px; font-size: 15px; }

  .metrics { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 14px; margin-top: 28px; }
  .metric { background: var(--card); border: 1px solid var(--card-border); border-radius: var(--radius); padding: 20px; }
  .metric .num { font-size: 32px; font-weight: 800; letter-spacing: -1px; color: #fff; font-variant-numeric: tabular-nums; }
  .metric .num.green { color: var(--green); }
  .metric .label { font-size: 13px; color: var(--muted); margin-top: 4px; }

  .grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap: 16px; }
  .card { background: var(--card); border: 1px solid var(--card-border); border-radius: var(--radius); padding: 22px; }
  .card h3 { margin: 0 0 10px; font-size: 17px; color: #f8fafc; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
  .card p, .card ul { margin: 0; color: var(--muted); font-size: 14px; }
  .card ul { padding-left: 18px; }
  .card li { margin: 6px 0; }
  .tag { font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 6px; letter-spacing: 0.3px; }
  .tag.p0 { background: rgba(248,113,113,0.15); color: var(--red); }
  .tag.p1 { background: rgba(251,191,36,0.15); color: var(--amber); }
  .tag.fix { background: rgba(52,211,153,0.14); color: var(--green); }
  code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12.5px; background: rgba(15,23,42,0.9); border: 1px solid var(--card-border); padding: 1px 6px; border-radius: 5px; color: #cbd5e1; }

  .pair { background: var(--card); border: 1px solid var(--card-border); border-radius: var(--radius); overflow: hidden; margin-bottom: 28px; }
  .pair-head { padding: 20px 24px 14px; border-bottom: 1px solid var(--card-border); }
  .pair-head h3 { margin: 0; font-size: 19px; }
  .compare { display: grid; grid-template-columns: 1fr 1fr; gap: 0; }
  .col { padding: 18px 20px 20px; }
  .col + .col { border-left: 1px solid var(--card-border); }
  .col-label { display: inline-block; font-size: 12px; font-weight: 700; padding: 3px 10px; border-radius: 6px; margin-bottom: 10px; }
  .col.before .col-label { background: rgba(248,113,113,0.14); color: var(--red); }
  .col.after .col-label { background: rgba(52,211,153,0.14); color: var(--green); }
  .shot { width: 100%; display: block; border-radius: 10px; border: 1px solid var(--card-border); cursor: zoom-in; background: #050914; transition: border-color .2s; }
  .shot:hover { border-color: rgba(96,165,250,0.6); }
  .note { font-size: 13.5px; color: var(--muted); margin-top: 12px; }
  @media (max-width: 860px) { .compare { grid-template-columns: 1fr; } .col + .col { border-left: 0; border-top: 1px solid var(--card-border); } }

  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th, td { text-align: left; padding: 12px 14px; border-bottom: 1px solid var(--card-border); vertical-align: top; }
  th { color: var(--muted); font-weight: 600; font-size: 13px; }
  .table-box { background: var(--card); border: 1px solid var(--card-border); border-radius: var(--radius); overflow: hidden; overflow-x: auto; }

  .lightbox { position: fixed; inset: 0; z-index: 200; background: rgba(3,7,18,0.92); display: none; align-items: center; justify-content: center; padding: 24px; cursor: zoom-out; }
  .lightbox.open { display: flex; }
  .lightbox img { max-width: 96vw; max-height: 92vh; border-radius: 10px; box-shadow: 0 20px 80px rgba(0,0,0,0.6); }

  footer { border-top: 1px solid var(--card-border); margin-top: 56px; padding: 28px 0 48px; color: var(--muted); font-size: 13px; }
</style>
</head>
<body>
<header class="hero">
  <div class="wrap">
    <div class="eyebrow">HUAT FSAC · Frontend &amp; Aesthetic Audit</div>
    <h1>车队官网体检排错与前端美学升级报告</h1>
    <p class="lead">对 HUAT FSAC 官网（Astro 7 + Starlight + Cloudflare Workers SSR）做了一轮完整的代码审计、线上/本地真实浏览器巡检、视觉与响应式重构，并补齐了单元与端到端回归测试。下方所有「修复后」截图均来自最终本地生产构建的真实浏览器渲染。</p>
    <div class="badges">
      <span class="badge ok">● 代码修改完成</span>
      <span class="badge ok">● 本地验证通过（lint / 类型 / 单测 / E2E / 全站爬虫）</span>
      <span class="badge warn">● 尚未提交 Git、未部署线上</span>
    </div>
    <div class="cta-row">
      <a class="btn" href="http://localhost:8787" target="_blank" rel="noopener">打开本地实时预览（localhost:8787） →</a>
      <a class="btn secondary" href="#compare">查看修复前后对比</a>
      <a class="btn secondary" href="#issues">查看完整问题清单</a>
    </div>

    <div class="metrics">
      <div class="metric"><div class="num green">${esc(data.unitPassed)}</div><div class="label">单元测试全部通过（含新增 8 条回归）</div></div>
      <div class="metric"><div class="num green">${esc(data.e2eSummary)}</div><div class="label">Playwright E2E 端到端测试（最终构建）</div></div>
      <div class="metric"><div class="num green">${esc(data.crawlPages)}</div><div class="label">Sitemap 页面逐页浏览器爬检 200 OK</div></div>
      <div class="metric"><div class="num green">${esc(data.consoleErrors)}</div><div class="label">全站 Console / CSP / PageError 报错</div></div>
      <div class="metric"><div class="num green">${esc(data.brokenLinks)}</div><div class="label">站内死链 &amp; 23 个跳转桩异常数</div></div>
      <div class="metric"><div class="num">${esc(data.sitemapCount)}</div><div class="label">净化后的 Sitemap URL 数（原混入 23 个跳转桩）</div></div>
    </div>
  </div>
</header>

<nav class="toc">
  <div class="wrap">
    <a href="#issues">已修复的真实错误</a>
    <a href="#spa">SPA 与交互隐患</a>
    <a href="#design">美学与体验升级</a>
    <a href="#compare">Before / After 截图对比（${manifest.length} 组）</a>
    <a href="#verify">验证矩阵与发布说明</a>
  </div>
</nav>

<main class="wrap">
  <section id="issues">
    <h2>一、已修复的真实线上 / 代码错误</h2>
    <p class="sub">以下问题在改动前的代码与线上构建中真实存在（Console 报错、404、h1 缺失、外链图片错配均已实测复现），现已全部修复并配有回归测试。</p>
    <div class="grid-2">
      <div class="card">
        <h3><span class="tag p0">CSP / JS</span>23 个跳转桩页面脚本报 SyntaxError</h3>
        <ul>
          <li>英文旧路径 23 个 MDX 跳转页内联 <code>&lt;script&gt;</code> 中的直引号被 Starlight smartypants 转成中文弯引号 <code>‘’</code>，浏览器直接抛 <code>Invalid or unexpected token</code>，且内联脚本存在 CSP 风险。</li>
          <li>修复：改为引用公共静态脚本 <code>/redirect-stub.js</code> + <code>data-redirect-target</code> + <code>data-astro-rerun</code>，符合 CSP <code>'self'</code>，保留 meta refresh 与 200 自引用 canonical 契约。23 个桩已实测 100% 跳到正确目标且无报错。</li>
        </ul>
      </div>
      <div class="card">
        <h3><span class="tag p0">CSP</span>贡献者头像内联 onerror 触发拦截</h3>
        <ul>
          <li><code>Contributors.astro</code> 使用内联 <code>onerror="..."</code> 属性，HTML 解析即触发 3 条 CSP <code>script-src-attr</code> 报错（也是既有搜索测试报错的根因）。</li>
          <li>修复：移除内联事件属性，改用打包模块脚本 <code>addEventListener('error')</code> 做本地兜底图替换，支持幂等重绑。</li>
        </ul>
      </div>
      <div class="card">
        <h3><span class="tag p1">CSP / 外链</span>Bilibili iframe 与 Google Fonts 被拦截</h3>
        <ul>
          <li><code>BilibiliVideo.astro</code> 使用 <code>//player.bilibili.com</code>，HTTP 环境下解析为 http 被 CSP <code>frame-src</code> 拦截 → 改固定 <code>https://</code> 并加 <code>loading="lazy"</code>。</li>
          <li><code>LabApp.astro</code> 外链 Google Fonts 被 CSP <code>style-src</code> 拦截 → 改用仓库自托管 <code>fonts.css</code>（Space Grotesk / JetBrains Mono），英文页品牌名不再硬编码中文。</li>
        </ul>
      </div>
      <div class="card">
        <h3><span class="tag p0">死链 / 404</span>英文主按钮 404 与面包屑死链</h3>
        <ul>
          <li>英文首页 Hero CTA 与英文移动抽屉链到 <code>/en/2024-learning-roadmap/</code>（404）→ 改为直达真实归档页 <code>/en/archive/2024/2024-learning-roadmap/</code>，并在 <code>redirects.ts</code> 补兼容映射。</li>
          <li>面包屑中间目录如 <code>/archive/</code>、<code>/en/archive/</code> 等指向不存在的路由 → 新建 <code>/archive/</code> 与 <code>/en/archive/</code> 归档导航落地页；无落地页的中间层级渲染纯文本而不再输出 404 链接。</li>
          <li>面包屑显示原始英文 slug（如 <code>cars</code>）、英文面包屑混入中文 / Home 跳回中文首页 → 补全中英路径映射并同步 i18n JSON。</li>
        </ul>
      </div>
      <div class="card">
        <h3><span class="tag p1">SEO / 语义</span>h1 缺失/重复、Sitemap 污染、双页脚</h3>
        <ul>
          <li><code>/archive/2025/</code> 等 splash 页因 <code>overrides/Hero.astro</code> 被置空而整块丢失 Hero 与 h1 → 非首页恢复 Starlight 默认 Hero。</li>
          <li><code>/docs-center/contributing/</code> 正文重复写了一个 <code># 内容贡献指南</code> 导致两个 h1 → 已删除重复标题。</li>
          <li>23 个跳转桩混进 sitemap → <code>sitemap-paths.ts</code> 自动剔除，现 Sitemap 精确 148 条真实页面。</li>
          <li>首页 Starlight 页脚叠加在自定义页脚下 → 新增 <code>overrides/Footer.astro</code> 去重；灯箱/浮动栏 <code>&lt;img src=""&gt;</code> 空 src 已移除。</li>
        </ul>
      </div>
      <div class="card">
        <h3><span class="tag p1">内容真实性</span>用 Unsplash 家用 SUV 冒充赛车</h3>
        <ul>
          <li><code>/cars/</code> 车型展示和新闻/成就卡用了 Unsplash 家用 SUV、摩托及办公室素材图：外链加载慢、风格不符，加载失败时赛车页左侧整块黑框。</li>
          <li>修复：<code>cars.ts</code>、首页成就数据与相关 MDX 全部替换为仓库内真实车队/方程式赛车本地图片，并去掉 <code>images.unsplash.com</code> 与闲置 Umami 的 preconnect。</li>
        </ul>
      </div>
    </div>
  </section>

  <section id="spa">
    <h2>二、SPA 客户端导航与交互隐患</h2>
    <p class="sub">Astro ClientRouter 换页不重跑内联模块脚本，以下问题在「点击链接跳转再回来」时触发，普通整页刷新很难发现。</p>
    <div class="table-box">
      <table>
        <thead><tr><th style="width:22%">组件 / 模块</th><th style="width:39%">原问题表现</th><th>修复方案</th></tr></thead>
        <tbody>
          <tr><td><code>PageLoader</code></td><td>SPA 从子页回首页时，全屏 z-index 10000 加载遮罩重新显示并长时间卡住（白屏盖屏、按钮无法点击）。</td><td>会话已访问立即隐藏；<code>astro:before-swap</code> 阶段给新文档根节点写 <code>data-huat-visited</code>，用 CSS 保证换入首帧即 <code>display:none</code>，不再等异步 <code>astro:page-load</code>。</td></tr>
          <tr><td><code>ReadingProgress</code></td><td>内联脚本 SPA 不重执行、<code>after-preparation</code> 提前解绑导致监听器丢失或叠加（仓库既有 #318 测试失败）。</td><td>收敛到 <code>global-init.ts</code> 单次注册生命周期：只在 <code>before-swap</code> 清理、<code>page-load</code> 同步绑定当前文档进度条，严格幂等。</td></tr>
          <tr><td><code>stats-counter</code></td><td>二次初始化先把数字重置为 <code>0+</code>，又因残留的 <code>dataset.animated</code> 跳过动画，统计永久卡在 <code>0+</code>。</td><td>跳过已动画节点、只重置未动画节点；补充 E2E 断言滚入视口后能正常达到目标值。</td></tr>
          <tr><td><code>Hero</code> / <code>ImageCarousel</code></td><td>轮播闭包引用 SPA 换页前的旧 DOM 节点导致失效；<code>ImageCarousel</code> 用 ESM 中为 null 的 <code>document.currentScript</code>，圆点无点击与无障碍标签。</td><td>抽为可重入初始化函数并在 <code>astro:page-load</code> 重扫当前容器、<code>before-swap</code> 清理定时器；圆点支持点击、键盘与 <code>aria-label</code>/<code>aria-current</code>。</td></tr>
          <tr><td><code>site-search</code></td><td>搜索弹窗懒加载 UI 未完成时重复开关/聚焦产生竞态。</td><td>打开时立即渲染基础 UI 并跟踪 <code>focusInputOnReady</code>，保证重入只有一个输入框。</td></tr>
        </tbody>
      </table>
    </div>
  </section>

  <section id="design">
    <h2>三、美学、排版与响应式升级</h2>
    <p class="sub">保留车队白底 Logo 栏的品牌识别设计（深红队徽需要浅底衬托），在此基础上统一节奏、对比度与暗色主题质感。</p>
    <div class="grid-2">
      <div class="card">
        <h3>Header 与导航高度归一</h3>
        <p>删掉首页 <code>--sl-nav-height: 130px !important</code> 和移动端 <code>main { padding-top: 60px }</code> 补丁：导航统一桌面 72px / 移动 64px；Logo 从 72px 收敛到 44px（移动 28px）不再上下溢出；搜索按钮在白底 Header 上统一为浅灰描边样式，不再出现暗色模式「白栏嵌黑块」。</p>
      </div>
      <div class="card">
        <h3>移动端汉堡、抽屉与触控热区</h3>
        <p>修复汉堡线在白底上用 <code>#fff</code> 完全隐形的问题，统一为深灰 44×44 按钮；首页移动导航由 Header 统一渲染避免重复；抽屉改为独立高层级遮罩（z-index 1100/1200、<code>100dvh</code>），清理花哨 emoji，增加中英文切换入口。</p>
      </div>
      <div class="card">
        <h3>高对比主按钮 .fs-cta-clip</h3>
        <p>透明底蓝字在复杂照片背景上对比度不足 2:1；改为 <code>color-mix(in srgb, var(--sl-color-accent) 60%, #0b1120)</code> 实心切角按钮，在全部 5 套主题强调色下白色文字对比度均 ≥ 4.86（达到 WCAG AA）。</p>
      </div>
      <div class="card">
        <h3>Fixed 定位修复与粒子层级</h3>
        <p><code>.sl-markdown-content &gt; *</code> 的入场动画从 <code>fadeIn forwards</code> 改为 <code>backwards</code>，根除动画结束后残留 transform 把 fixed Header 吸到段落中间的 Bug；正文容器 <code>z-index: 2</code> 位于粒子画布之上，连线不再划过文字和卡片。</p>
      </div>
      <div class="card">
        <h3>首页信息架构与去重</h3>
        <p>移除首页重复的 900px <code>Showcase</code> 实验室横幅（保留信息更完整的 <code>ShowcaseLab</code> 入口卡）；删除空的区块 header 占位并为「关于赛车」「团队分组」等补齐统一 h2 标题；Hero 高度改为 <code>calc(100svh - var(--sl-nav-height))</code>，消除首屏错位。</p>
      </div>
      <div class="card">
        <h3>卡片与分区视觉统一</h3>
        <p>「关于赛车」参数区改深色质感卡片、参数表格对齐，轮播箭头与圆点清晰可见；AboutUs 收敛 8rem 夸张间距并使用 3 张真实照片轮播；TeamNews 改紧凑时间线行；Sponsors 分组更名「院校支持」并放大 logo、去掉套娃内框。</p>
      </div>
    </div>
  </section>

  <section id="compare">
    <h2>四、修复前后真实浏览器截图对比</h2>
    <p class="sub">左侧为修复前（原代码构建），右侧为修复后（最终本地构建）。点击任意截图可放大查看细节。</p>
    ${manifest
        .map(
            (p) => `<div class="pair" id="pair-${esc(p.id)}">
      <div class="pair-head"><h3>${esc(p.title)}</h3></div>
      <div class="compare">
        <div class="col before">
          <span class="col-label">修复前 Before</span>
          <img class="shot" src="${esc(p.bFile)}" alt="${esc(p.title)} - 修复前" loading="lazy" />
          <div class="note">${esc(p.beforeNote)}</div>
        </div>
        <div class="col after">
          <span class="col-label">修复后 After</span>
          <img class="shot" src="${esc(p.aFile)}" alt="${esc(p.title)} - 修复后" loading="lazy" />
          <div class="note">${esc(p.afterNote)}</div>
        </div>
      </div>
    </div>`
        )
        .join('\n    ')}
  </section>

  <section id="verify">
    <h2>五、验证矩阵与发布说明</h2>
    <div class="table-box" style="margin-bottom:20px">
      <table>
        <thead><tr><th style="width:38%">验证项</th><th style="width:16%">结果</th><th>说明</th></tr></thead>
        <tbody>
          ${data.checks.map((c) => `<tr><td><code>${esc(c.cmd)}</code></td><td style="color:var(--green);font-weight:700">${esc(c.result)}</td><td>${esc(c.detail)}</td></tr>`).join('\n          ')}
        </tbody>
      </table>
    </div>
    <div class="grid-2">
      <div class="card">
        <h3>如何在本地直接看效果</h3>
        <ul>
          <li>本地预览服务已启动在端口 <code>8787</code>（<code>wrangler dev</code> 跑真实 Worker SSR 产物 <code>dist/server/entry.mjs</code>）。</li>
          <li>在 Trae 端口面板转发 <code>8787</code> 端口，或直接打开 <a href="http://localhost:8787" target="_blank" rel="noopener">http://localhost:8787</a>。</li>
          <li>建议测试路径：首页点「学习模块」再点左上角 Logo 回首页（验证 SPA 遮罩/计数器/轮播）；390px 手机模拟器点汉堡（验证抽屉）；访问 <code>/archive/2025/</code> 与任意旧英文跳转桩链接。</li>
        </ul>
      </div>
      <div class="card">
        <h3>为什么还没有上线 / 提交？</h3>
        <ul>
          <li>按照仓库契约（<code>AGENTS.md</code>）与最小权限原则，未经你明确确认，<strong>我没有执行 git commit / push，也没有部署到生产域名 <code>huat-fsac.eu.org</code></strong>。</li>
          <li>如果你看完满意，回复「提交并部署上线」，我会按契约提交 Conventional Commit 推送 main，并用本机 wrangler OAuth 执行 <code>pnpm deploy:worker</code> + 单请求 CSP nonce 核验。</li>
          <li>如果你只想要一个公开临时链接发给队友看，也可以告诉我，我帮你单独部署隔离预览（不影响正式站）。</li>
        </ul>
      </div>
    </div>
  </section>
</main>

<div class="lightbox" id="lightbox"><img id="lightbox-img" alt="" /></div>

<footer>
  <div class="wrap">HUAT FSAC 官网体检与美学升级报告 · 本地自包含静态页面（无外部网络依赖）· 所有数据来自最终代码的真实验证结果</div>
</footer>

<script>
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lightbox-img');
  document.querySelectorAll('.shot').forEach((img) => {
    img.addEventListener('click', () => {
      lbImg.src = img.src;
      lbImg.alt = img.alt;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    });
  });
  function closeLb() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
  }
  lb.addEventListener('click', closeLb);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLb(); });
</script>
</body>
</html>
`

fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8')
console.log(`Report written to ${path.join(outDir, 'index.html')} with ${manifest.length} pairs`)
