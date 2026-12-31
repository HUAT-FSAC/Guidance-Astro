# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.4.0](https://github.com/HUAT-FSAC/Guidance-Astro/compare/v1.3.1...v1.4.0) (2026-12-31)


### Features

* **deploy:** isolate preview Worker targets with fail-closed guard ([#334](https://github.com/HUAT-FSAC/Guidance-Astro/issues/334)) ([f875932](https://github.com/HUAT-FSAC/Guidance-Astro/commit/f875932588d7ba763acc74e5985b72d372ee5f13))
* **quality:** add executable docs and governance invariant checks ([a846469](https://github.com/HUAT-FSAC/Guidance-Astro/commit/a8464698e64b3a473dcf5f66ff9ff532abcb9706))
* **search:** rebuild Pagefind index from real SSR output ([#262](https://github.com/HUAT-FSAC/Guidance-Astro/issues/262)) ([#277](https://github.com/HUAT-FSAC/Guidance-Astro/issues/277)) ([8767c8f](https://github.com/HUAT-FSAC/Guidance-Astro/commit/8767c8f5b3dcbaf95b7ba149359d5720c1aab1bc))


### Bug Fixes

* **build:** restrict CSS dedupe to exact asset equivalence ([#311](https://github.com/HUAT-FSAC/Guidance-Astro/issues/311)) ([#348](https://github.com/HUAT-FSAC/Guidance-Astro/issues/348)) ([c46de38](https://github.com/HUAT-FSAC/Guidance-Astro/commit/c46de38dd712093b91b406637023404077552fe2))
* **ci:** remove unused Lighthouse App credentials ([#321](https://github.com/HUAT-FSAC/Guidance-Astro/issues/321)) ([#322](https://github.com/HUAT-FSAC/Guidance-Astro/issues/322)) ([577328f](https://github.com/HUAT-FSAC/Guidance-Astro/commit/577328f2a6493f8883c4475fa66961d55c3c421c))
* **deps:** bump zod, fast-uri and undici to patched releases ([161ab70](https://github.com/HUAT-FSAC/Guidance-Astro/commit/161ab708ac4a1a5c7d542d4d8715eed0d4e5742d)), refs [#272](https://github.com/HUAT-FSAC/Guidance-Astro/issues/272)
* **deps:** patch cross-spawn override and remove obsolete vite-plugin-purgecss ([e3dcc77](https://github.com/HUAT-FSAC/Guidance-Astro/commit/e3dcc779084aa027ef81b2c5e3e0ae2c8bb1c90f))
* **deps:** resolve audit findings with compatible upgrades ([#314](https://github.com/HUAT-FSAC/Guidance-Astro/issues/314)) ([1a4d677](https://github.com/HUAT-FSAC/Guidance-Astro/commit/1a4d677956422a252be4462a8ed4d2d9da1d9ef7)), refs [#297](https://github.com/HUAT-FSAC/Guidance-Astro/issues/297)
* **deps:** update cross-spawn, ws and terser audit patches ([#346](https://github.com/HUAT-FSAC/Guidance-Astro/issues/346)) ([98579b9](https://github.com/HUAT-FSAC/Guidance-Astro/commit/98579b9b84edbbbf22becb202e01da7f7a299ed6))
* **deps:** 升级安全公告补丁依赖并补足单测分支覆盖率 ([fc2f5be](https://github.com/HUAT-FSAC/Guidance-Astro/commit/fc2f5be9b56c3a26a6b7d19e2c471cf957e42d78))
* **docs:** restore reading progress across client navigation ([#325](https://github.com/HUAT-FSAC/Guidance-Astro/issues/325)) ([1713b3e](https://github.com/HUAT-FSAC/Guidance-Astro/commit/1713b3e6603290b4223be4d2eb1f698341399b3a)), refs [#318](https://github.com/HUAT-FSAC/Guidance-Astro/issues/318)
* **frontend:** deduplicate ThemeToggle SPA listeners and sync theme storage ([#337](https://github.com/HUAT-FSAC/Guidance-Astro/issues/337)) ([6b44bc1](https://github.com/HUAT-FSAC/Guidance-Astro/commit/6b44bc1928429a02df17789cdba643ffb76a73f6))
* **frontend:** ignore modifier shortcuts and derive KeyboardNav locale dynamically ([#340](https://github.com/HUAT-FSAC/Guidance-Astro/issues/340)) ([6c0c180](https://github.com/HUAT-FSAC/Guidance-Astro/commit/6c0c180f26dc8496b352d15f7a6591734e864c07))
* **frontend:** preserve ErrorBoundary across SPA navigation and remove inline onclick ([#336](https://github.com/HUAT-FSAC/Guidance-Astro/issues/336)) ([dda4d50](https://github.com/HUAT-FSAC/Guidance-Astro/commit/dda4d507f164b85184d67cbd09fd9300df23c628))
* **i18n:** normalize existing locale prefixes in localePath and unify with resolveLocalizedPath ([c2623e4](https://github.com/HUAT-FSAC/Guidance-Astro/commit/c2623e492c7af2f60f2662782ffeb45ce288ec3d))
* **i18n:** treat /en/ as homepage across PageFrame and MarkdownContent ([#338](https://github.com/HUAT-FSAC/Guidance-Astro/issues/338)) ([51fc18b](https://github.com/HUAT-FSAC/Guidance-Astro/commit/51fc18b9edd7dbc366dc76c3670eedca0c0e7a66))
* **news:** unify bilingual publication and draft visibility ([#302](https://github.com/HUAT-FSAC/Guidance-Astro/issues/302)) ([#347](https://github.com/HUAT-FSAC/Guidance-Astro/issues/347)) ([da63910](https://github.com/HUAT-FSAC/Guidance-Astro/commit/da639104ff942e9fb05ca14850b42ba5f3a84696))
* **search:** consume real Starlight routes and index English documents with distinct slugs ([#284](https://github.com/HUAT-FSAC/Guidance-Astro/issues/284)) ([a063e34](https://github.com/HUAT-FSAC/Guidance-Astro/commit/a063e34efe627d9c13e61f5bb7f9bd422307aded)), refs [#281](https://github.com/HUAT-FSAC/Guidance-Astro/issues/281)
* **search:** escape quotes in search UI and guard empty-list keyboard events ([#339](https://github.com/HUAT-FSAC/Guidance-Astro/issues/339)) ([d69f29a](https://github.com/HUAT-FSAC/Guidance-Astro/commit/d69f29a5d6134acdcbe78d5b80988b777ec28c92))
* **search:** make local wrangler indexing cross-platform and conflict-free ([#335](https://github.com/HUAT-FSAC/Guidance-Astro/issues/335)) ([e6d21c5](https://github.com/HUAT-FSAC/Guidance-Astro/commit/e6d21c5fe80953d3c65b0d06f2da31d6614b6dc3))
* **search:** prevent reentrant Pagefind UI initialization ([#288](https://github.com/HUAT-FSAC/Guidance-Astro/issues/288)) ([26f333a](https://github.com/HUAT-FSAC/Guidance-Astro/commit/26f333a557a3273af2880d455bcc0b5bde375083))
* **search:** recover from Pagefind UI load failures ([#305](https://github.com/HUAT-FSAC/Guidance-Astro/issues/305)) ([#315](https://github.com/HUAT-FSAC/Guidance-Astro/issues/315)) ([5d85c00](https://github.com/HUAT-FSAC/Guidance-Astro/commit/5d85c00446808234e1ce8524c019204321ea4e39))
* **search:** restore visible search entry and full interaction on narrow viewports ([#283](https://github.com/HUAT-FSAC/Guidance-Astro/issues/283)) ([de758dc](https://github.com/HUAT-FSAC/Guidance-Astro/commit/de758dc7942ca4c39c0a93a349958df3e09ed342)), refs [#279](https://github.com/HUAT-FSAC/Guidance-Astro/issues/279)
* **search:** 让 Ctrl/Cmd+K 真正切换搜索弹窗（[#289](https://github.com/HUAT-FSAC/Guidance-Astro/issues/289)） ([#291](https://github.com/HUAT-FSAC/Guidance-Astro/issues/291)) ([54cdf01](https://github.com/HUAT-FSAC/Guidance-Astro/commit/54cdf011032305fd5b232c102201b22671a4acbb))
* **security:** enforce CSP nonce trust boundary for external scripts and invalid nonces ([1842a94](https://github.com/HUAT-FSAC/Guidance-Astro/commit/1842a941d0aeaa54cf3fd66b26a0b020182a66fb))
* **security:** reject backslash and control-char URLs in CSP nonce injection ([b82ee87](https://github.com/HUAT-FSAC/Guidance-Astro/commit/b82ee87c7984f624db68ffe1492514e7b7f0adac))
* **seo:** align page and lab metadata with canonical URLs ([#312](https://github.com/HUAT-FSAC/Guidance-Astro/issues/312)) ([#316](https://github.com/HUAT-FSAC/Guidance-Astro/issues/316)) ([610ee2a](https://github.com/HUAT-FSAC/Guidance-Astro/commit/610ee2a659c7a0fd6e6ee089a150554f0449e225))
* **ssr:** preserve the error response contract ([#320](https://github.com/HUAT-FSAC/Guidance-Astro/issues/320)) ([f531c06](https://github.com/HUAT-FSAC/Guidance-Astro/commit/f531c066e80adcd60920d6af5421090f7a6919c7)), refs [#303](https://github.com/HUAT-FSAC/Guidance-Astro/issues/303)
* **sw:** revalidate stable Pagefind entries and replaceable media ([#304](https://github.com/HUAT-FSAC/Guidance-Astro/issues/304)) ([#333](https://github.com/HUAT-FSAC/Guidance-Astro/issues/333)) ([723be84](https://github.com/HUAT-FSAC/Guidance-Astro/commit/723be84ff161d84b118c9ab83c1f1ba7abc95c02))
* **types:** check Astro templates in CI ([#306](https://github.com/HUAT-FSAC/Guidance-Astro/issues/306)) ([#319](https://github.com/HUAT-FSAC/Guidance-Astro/issues/319)) ([0940901](https://github.com/HUAT-FSAC/Guidance-Astro/commit/09409016e55a7722880590e433908779bd4ac5da))
* **vitals:** finalize one sample per document and score CLS windows ([#317](https://github.com/HUAT-FSAC/Guidance-Astro/issues/317)) ([a197baa](https://github.com/HUAT-FSAC/Guidance-Astro/commit/a197baa2d1a95a5bd950da6c536d072fd2a679dd)), refs [#313](https://github.com/HUAT-FSAC/Guidance-Astro/issues/313)
* 修复 SPA 换页脚本 CSP nonce 不一致并补齐根路径 favicon.ico ([7624e5a](https://github.com/HUAT-FSAC/Guidance-Astro/commit/7624e5ace5462549dfbe6dc426008499f21590ff))
* 修复全站 CSP、SPA 导航与链接缺陷并升级首页视觉体验 ([cf2570b](https://github.com/HUAT-FSAC/Guidance-Astro/commit/cf2570b732d4ad29fe5bae60c8bcc6a65fb39c3e))

## [1.3.1](https://github.com/HUAT-FSAC/Guidance-Astro/compare/v1.3.0...v1.3.1) (2026-10-22)


### Bug Fixes

* **deps:** 升级 vite 至 8.3.5 消除 3 条安全公告，恢复 quality:audit 门禁 ([#256](https://github.com/HUAT-FSAC/Guidance-Astro/issues/256)) ([1aa788f](https://github.com/HUAT-FSAC/Guidance-Astro/commit/1aa788fbde9f1146af57581c83eb78ed108b550c)), closes [#254](https://github.com/HUAT-FSAC/Guidance-Astro/issues/254)
* **deps:** 升级 vitest 及 @vitest/mocker 至 4.1.12 消除 2 条安全公告 ([#261](https://github.com/HUAT-FSAC/Guidance-Astro/issues/261)) ([aa6517e](https://github.com/HUAT-FSAC/Guidance-Astro/commit/aa6517e383e69069f84a0e0ea27c1d27fe0229e1)), closes [#260](https://github.com/HUAT-FSAC/Guidance-Astro/issues/260)

## [1.3.0](https://github.com/HUAT-FSAC/Guidance-Astro/compare/v1.2.2...v1.3.0) (2026-10-20)


### Features

* **ci:** main 流水线时长预算告警（脚本 + 每周定时开单）([#240](https://github.com/HUAT-FSAC/Guidance-Astro/issues/240)) ([747f059](https://github.com/HUAT-FSAC/Guidance-Astro/commit/747f059c1bead578693d3a649ac3e47d3c20c899)), closes [#229](https://github.com/HUAT-FSAC/Guidance-Astro/issues/229)
* **ci:** quality 失败自动上报 flaky-candidate + stale 豁免 flaky 标签 ([#236](https://github.com/HUAT-FSAC/Guidance-Astro/issues/236)) ([29b33ad](https://github.com/HUAT-FSAC/Guidance-Astro/commit/29b33ad547ed6f63802b5f1eaac17b08bf5b8a51)), closes [#228](https://github.com/HUAT-FSAC/Guidance-Astro/issues/228)


### Bug Fixes

* **ci:** duration-budget 样本表 null 渲染修正 + workflow_dispatch 可选阈值输入 ([#245](https://github.com/HUAT-FSAC/Guidance-Astro/issues/245)) ([88f42e9](https://github.com/HUAT-FSAC/Guidance-Astro/commit/88f42e904b0fe3af28f691be270ad1a8104c420d)), closes [#242](https://github.com/HUAT-FSAC/Guidance-Astro/issues/242)

## [1.2.2](https://github.com/HUAT-FSAC/Guidance-Astro/compare/v1.2.1...v1.2.2) (2026-10-10)


### Bug Fixes

* **metrics:** 采集器输出看板超集 schema，修复合入即构建失败 ([#213](https://github.com/HUAT-FSAC/Guidance-Astro/issues/213)) ([ca93a6a](https://github.com/HUAT-FSAC/Guidance-Astro/commit/ca93a6a77060b2d7fb74fb7408573015c5c0640f)), closes [#212](https://github.com/HUAT-FSAC/Guidance-Astro/issues/212)

## [1.2.1](https://github.com/HUAT-FSAC/Guidance-Astro/compare/v1.2.0...v1.2.1) (2026-10-07)


### Bug Fixes

* **deps:** 升级 4 条公告依赖至已修补版本，恢复 audit 门禁绿 ([#207](https://github.com/HUAT-FSAC/Guidance-Astro/issues/207)) ([979f50d](https://github.com/HUAT-FSAC/Guidance-Astro/commit/979f50d21c3243996eb52e119616fc193040cc87)), closes [#205](https://github.com/HUAT-FSAC/Guidance-Astro/issues/205)
* **deps:** 升级 http-cache-semantics 至 4.3.0 并删除 audit 豁免条目 ([5faaf8b](https://github.com/HUAT-FSAC/Guidance-Astro/commit/5faaf8b2bb350ac975a8667fb32245e33ba2bf5e)), closes [#201](https://github.com/HUAT-FSAC/Guidance-Astro/issues/201)
* **i18n:** 剩余 aria-label 与英文站可见文案按 locale 取词（Bucket C/D） ([f159158](https://github.com/HUAT-FSAC/Guidance-Astro/commit/f159158475aa52e3b16b27fb9a55935f52380cfe)), closes [#204](https://github.com/HUAT-FSAC/Guidance-Astro/issues/204)
* **i18n:** 面包屑标签与 aria-label 迁入 i18n 并按 locale 取词 ([0054bd6](https://github.com/HUAT-FSAC/Guidance-Astro/commit/0054bd6f2ea4fd409f7611fd3789a7380b01d926)), closes [#203](https://github.com/HUAT-FSAC/Guidance-Astro/issues/203)

## [1.2.0](https://github.com/HUAT-FSAC/Guidance-Astro/compare/v1.1.0...v1.2.0) (2026-10-03)


### Features

* **ci:** 只读供应链探针（豁免到期与 peer 锁定回看，恒不阻塞交付）([#180](https://github.com/HUAT-FSAC/Guidance-Astro/issues/180)) ([dde2d4b](https://github.com/HUAT-FSAC/Guidance-Astro/commit/dde2d4b520fba688fadd6a8d3bfb73c91f011342))

## [1.1.0](https://github.com/HUAT-FSAC/Guidance-Astro/compare/v1.0.2...v1.1.0) (2026-10-03)


### Features

* [#119](https://github.com/HUAT-FSAC/Guidance-Astro/issues/119) 新增 public/robots.txt（全站允许抓取 + Sitemap 声明） ([2a905d0](https://github.com/HUAT-FSAC/Guidance-Astro/commit/2a905d01b9b3516d5c0126300173b14caedaab12))
* **i18n:** 项目看板接入双语并修复英文站 CTA 跳中文页 ([10ee793](https://github.com/HUAT-FSAC/Guidance-Astro/commit/10ee793dfb3643d4aa39d81c8f3090ec731c02e2))


### Bug Fixes

* [#116](https://github.com/HUAT-FSAC/Guidance-Astro/issues/116) 补全 sitemap（8 → 167 条 URL，剔除 302 跳转桩） ([751607a](https://github.com/HUAT-FSAC/Guidance-Astro/commit/751607aa66242672c40b7b4dca99dfd354d95650))
* [#117](https://github.com/HUAT-FSAC/Guidance-Astro/issues/117) 修复内容页 16 处失效内部链接，redirects 抽模块并新增链接完整性回归测试 ([748a3cb](https://github.com/HUAT-FSAC/Guidance-Astro/commit/748a3cbe7e08c02a5dd0def2cafc9542186ba40c))
* [#118](https://github.com/HUAT-FSAC/Guidance-Astro/issues/118) 纠偏 .gitignore 英文归档忽略规则：src/content/docs/en/archive/ 恢复为 src/pages/en/archive/ ([03dc7c7](https://github.com/HUAT-FSAC/Guidance-Astro/commit/03dc7c76779de101c40073da0bb9834b3de8c3ef))
* [#121](https://github.com/HUAT-FSAC/Guidance-Astro/issues/121) 提升 brace-expansion/fast-uri override 下限修复 pnpm audit 5 漏洞 ([#122](https://github.com/HUAT-FSAC/Guidance-Astro/issues/122)) ([bf23da7](https://github.com/HUAT-FSAC/Guidance-Astro/commit/bf23da746a94aa5f787a9dcf6b74e3e6c7167dd6))
* [#134](https://github.com/HUAT-FSAC/Guidance-Astro/issues/134) quality:lighthouse 脚本对齐 CI dlx@0.15.1 + 恢复 lighthouserc error 0.80 底线（清重复键）+ ARCHITECTURE 口径 ([#135](https://github.com/HUAT-FSAC/Guidance-Astro/issues/135)) ([1e4b613](https://github.com/HUAT-FSAC/Guidance-Astro/commit/1e4b613cb8d1d915522cc42751274b63f2bafb99))
* [#148](https://github.com/HUAT-FSAC/Guidance-Astro/issues/148) 禁用 project-automation 两个失效 job（milestone 永不运行 + 状态更新空转） ([#149](https://github.com/HUAT-FSAC/Guidance-Astro/issues/149)) ([35e1abc](https://github.com/HUAT-FSAC/Guidance-Astro/commit/35e1abc09ebbd7aa8df5a6e0e7eed056ea1a8833))
* [#152](https://github.com/HUAT-FSAC/Guidance-Astro/issues/152) format:check 覆盖剩余 hook 范围并归一 2 存量 ([#153](https://github.com/HUAT-FSAC/Guidance-Astro/issues/153)) ([9e41da7](https://github.com/HUAT-FSAC/Guidance-Astro/commit/9e41da7847caaa37da554a8ee640dc3c632b2ecb))
* [#154](https://github.com/HUAT-FSAC/Guidance-Astro/issues/154) LHCI numberOfRuns 1→3（assert 取中位数，抑制单次冷机抖动） ([#155](https://github.com/HUAT-FSAC/Guidance-Astro/issues/155)) ([4e8c362](https://github.com/HUAT-FSAC/Guidance-Astro/commit/4e8c3628ceec9d9408bff1bd9cfa0d0c249899ee))
* [#158](https://github.com/HUAT-FSAC/Guidance-Astro/issues/158) 侧边栏「内容贡献指南」404：contributing.md 移入内容集合并修 4 处过期引用 ([#159](https://github.com/HUAT-FSAC/Guidance-Astro/issues/159)) ([bd30e3f](https://github.com/HUAT-FSAC/Guidance-Astro/commit/bd30e3f1f5a539d6862efa58ed05c0c2a90e840d))
* [#160](https://github.com/HUAT-FSAC/Guidance-Astro/issues/160) 提升 devalue override 下限修复 pnpm audit 6 漏洞（3 high） ([#161](https://github.com/HUAT-FSAC/Guidance-Astro/issues/161)) ([795d89d](https://github.com/HUAT-FSAC/Guidance-Astro/commit/795d89d03b54f4c739abb42509e3f91014bfb83a))
* **a11y:** 装饰图标批量屏蔽读屏、导航补激活态、移除链接上的 button 角色 ([614b375](https://github.com/HUAT-FSAC/Guidance-Astro/commit/614b375fb909e1683aaada1acf0a97be633bddf5))
* **ci:** audit 门禁改为带到期日的显式豁免 ([#174](https://github.com/HUAT-FSAC/Guidance-Astro/issues/174)) ([8453946](https://github.com/HUAT-FSAC/Guidance-Astro/commit/845394638b82d1220e1ef21ca3f2976e18294ad9))
* **deps:** bump postcss-selector-parser past DoS range and align peer deps ([f2cd284](https://github.com/HUAT-FSAC/Guidance-Astro/commit/f2cd284113a5bfe069cb40ba218e00b0b37d7ea8))
* **deps:** bump undici override past DoS range to 7.29.1 ([b5e9172](https://github.com/HUAT-FSAC/Guidance-Astro/commit/b5e917253b55578432c40c6022a9b81cbdbb1e84))
* **deps:** 锁定 @cloudflare/vite-plugin 解析并成对提升 wrangler pin 至 4.147.0 ([#164](https://github.com/HUAT-FSAC/Guidance-Astro/issues/164)) ([fef2a5e](https://github.com/HUAT-FSAC/Guidance-Astro/commit/fef2a5ea8cdf4f70952853a22667677652e93989))
* **home:** 首页 reveal 改为渐进增强、消除 stagger 层叠冲突、贡献者头像本地化 ([#168](https://github.com/HUAT-FSAC/Guidance-Astro/issues/168)) ([6a80906](https://github.com/HUAT-FSAC/Guidance-Astro/commit/6a80906568e3a067aa2d6e871f0f95fa9bd30103))
* **security:** 移除冗余 X-Frame-Options，frame-src 放行 bilibili 播放器 ([a267be1](https://github.com/HUAT-FSAC/Guidance-Astro/commit/a267be1e82a3fc4e82eab7ba50f718804929bfd4)), closes [#104](https://github.com/HUAT-FSAC/Guidance-Astro/issues/104)
* **stats:** ssr 输出真值替代 0+ 占位，js 渐进增强保留计数动画 ([3e51b2a](https://github.com/HUAT-FSAC/Guidance-Astro/commit/3e51b2a256c4b35c03e334619745dfd36a740da7)), closes [#99](https://github.com/HUAT-FSAC/Guidance-Astro/issues/99)


### Performance Improvements

* **assets:** hero 回退改用 1440 变体，删除 12 张无引用原图 ([f17bbaa](https://github.com/HUAT-FSAC/Guidance-Astro/commit/f17bbaafbc01d32173281352874d49b50d050ab9)), closes [#103](https://github.com/HUAT-FSAC/Guidance-Astro/issues/103)
* **assets:** markdown 图片补懒加载、移除死集成与冗余大图 ([d572d8f](https://github.com/HUAT-FSAC/Guidance-Astro/commit/d572d8f79d7d1626cc637c816615d05a3bab220b))

## [1.0.2](https://github.com/HUAT-FSAC/Guidance-Astro/compare/v1.0.1...v1.0.2) (2026-09-22)

### Documentation

- **content:** draft 2026 season preview, lab intro and showcase demo plan (T-024 T-029 T-030) ([a022183](https://github.com/HUAT-FSAC/Guidance-Astro/commit/a02218387b1a68ebfa499293a94d352fc34b9651))

### Miscellaneous Chores

- **deps:** batch bump astro 7.3.3, @astrojs/cloudflare 14.3.2, wrangler 4.136.2 and dev toolchain ([ee71488](https://github.com/HUAT-FSAC/Guidance-Astro/commit/ee714885f48aeffba3a4bb70b68c338a1cde99c0)), supersedes #87 #88 #90 #91 #92 #93 #94
- **dependabot:** ignore @astrojs/starlight &gt;=0.42 until satteri wasm resolves ([3e0b0e7](https://github.com/HUAT-FSAC/Guidance-Astro/commit/3e0b0e76649f57334b44c61e2566a889204922cd)), closes #89
- **deps-dev:** bump eslint from 10.10.0 to 10.11.0 ([#95](https://github.com/HUAT-FSAC/Guidance-Astro/pull/95)) ([e2fe37f](https://github.com/HUAT-FSAC/Guidance-Astro/commit/e2fe37f320c54ce4b22292189b46c9413c52f172))

## [1.0.1](https://github.com/HUAT-FSAC/Guidance-Astro/compare/v1.0.0...v1.0.1) (2026-09-19)

### Performance Improvements

- **assets:** shrink logo 231KB-&gt;13.5KB via avif/webp/png &lt;picture&gt; (T-035) ([312e4f9](https://github.com/HUAT-FSAC/Guidance-Astro/commit/312e4f9c7bd5fa54040e799a2d08b49ed8f1b1ab))

## 1.0.0 (2026-09-19)

### Features

- 🎨 AMZ Racing 风格主页重构 + 2025文档 + 招新/评论功能 ([d768cc0](https://github.com/HUAT-FSAC/Guidance-Astro/commit/d768cc0c6911812484f5dffdfedf9f517c2869a6))
- add autonomous showcase lab ([454e67e](https://github.com/HUAT-FSAC/Guidance-Astro/commit/454e67e661d37b47945ce0fd3fd72192b1594c2d))
- add Bilibili video component and inspection module ([ef20073](https://github.com/HUAT-FSAC/Guidance-Astro/commit/ef20073a357f8ecf47f2f56524daa44bd42164ad))
- add bilingual site support with English content ([6506661](https://github.com/HUAT-FSAC/Guidance-Astro/commit/650666198e77add361a9babdbf2ece8046691763))
- add cloudflare-redirects integration to auto-generate redirects without 404 catch-all ([e880d56](https://github.com/HUAT-FSAC/Guidance-Astro/commit/e880d569fa68269109686f45f95640021f30258c))
- add contrib avatar ([aacf711](https://github.com/HUAT-FSAC/Guidance-Astro/commit/aacf7118f60e9e31a81b34893d1b421548e4e0ea))
- add contributors on homepage ([5b679a5](https://github.com/HUAT-FSAC/Guidance-Astro/commit/5b679a505c9e13eaa73f43c6451cb99de91db663))
- add dark-themed responsive homepage for HUAT FSAC ([0de3808](https://github.com/HUAT-FSAC/Guidance-Astro/commit/0de3808f7def5976e0402c8c7e871e34b568b34a))
- add imu-parts-overview.jpg for ins5711daa documentation ([ae5c576](https://github.com/HUAT-FSAC/Guidance-Astro/commit/ae5c5760fdb845669e8248de6476500441d2e88a))
- add new components and update existing features ([2355016](https://github.com/HUAT-FSAC/Guidance-Astro/commit/23550167e2bd80f890dbfbcd3e7f6f24ba93d49b))
- complete homepage and docs center issues ([23ca117](https://github.com/HUAT-FSAC/Guidance-Astro/commit/23ca1177ad8d1195d3f83fff7f196e083e415207)), closes [#15](https://github.com/HUAT-FSAC/Guidance-Astro/issues/15) [#16](https://github.com/HUAT-FSAC/Guidance-Astro/issues/16) [#17](https://github.com/HUAT-FSAC/Guidance-Astro/issues/17)
- complete TODOLIST tasks and add new features ([7490dbb](https://github.com/HUAT-FSAC/Guidance-Astro/commit/7490dbb0cde02e27206af3398266a9498935937a))
- **components:** 新增 BookmarkButton 书签按钮组件 ([4d6ac33](https://github.com/HUAT-FSAC/Guidance-Astro/commit/4d6ac339fa95d6549a974412cea1b310b2a31946))
- **components:** 新增 KeyboardShortcuts 快捷键面板 ([4d6ac33](https://github.com/HUAT-FSAC/Guidance-Astro/commit/4d6ac339fa95d6549a974412cea1b310b2a31946))
- **components:** 新增 SkeletonLoader 骨架屏组件 ([4d6ac33](https://github.com/HUAT-FSAC/Guidance-Astro/commit/4d6ac339fa95d6549a974412cea1b310b2a31946))
- **components:** 新增 UserPreferences 用户偏好设置面板 ([4d6ac33](https://github.com/HUAT-FSAC/Guidance-Astro/commit/4d6ac339fa95d6549a974412cea1b310b2a31946))
- **components:** 新增 VirtualList 虚拟列表组件及演示 ([4d6ac33](https://github.com/HUAT-FSAC/Guidance-Astro/commit/4d6ac339fa95d6549a974412cea1b310b2a31946))
- **home:** merge PR [#83](https://github.com/HUAT-FSAC/Guidance-Astro/issues/83) - optimize team dynamics, lab showcase, cards and nav ([512a5b2](https://github.com/HUAT-FSAC/Guidance-Astro/commit/512a5b2428b09ef8d7ee76d8bccda21c3de99936))
- **i18n:** cleanup dead switcher, add data i18n & fix SEO meta (T-028) ([eca8ea4](https://github.com/HUAT-FSAC/Guidance-Astro/commit/eca8ea4d25ac7f7428859cafe499c946946feb56))
- **i18n:** extract home UI strings to locale JSON, fix English leakage (T-025) ([#67](https://github.com/HUAT-FSAC/Guidance-Astro/issues/67)) ([04277d1](https://github.com/HUAT-FSAC/Guidance-Astro/commit/04277d1922da88d85b44e27d50fabb471251950b))
- **i18n:** 实现语言切换器并挂载到头部导航 ([a245b3c](https://github.com/HUAT-FSAC/Guidance-Astro/commit/a245b3c8397f6bcacca08a471fa5e1f4ed1bfc02))
- implement comprehensive site enhancements (P0-P4 tasks + share feature) ([169488f](https://github.com/HUAT-FSAC/Guidance-Astro/commit/169488f4e9f72d55afc82daaa95b9bc2a53116f3))
- **middleware:** split into pipeline + 4 steps (C2) ([6dd7e0b](https://github.com/HUAT-FSAC/Guidance-Astro/commit/6dd7e0b929f71340f7c067f2a0f464266313caaf))
- **monitoring:** add Feishu/WeCom alerts and auto check (T-011) ([a760827](https://github.com/HUAT-FSAC/Guidance-Astro/commit/a760827f0343ec2d582785a527519eac0616d943))
- **ops:** P3 项目进度可视化与协作增强 ([1fb3cd0](https://github.com/HUAT-FSAC/Guidance-Astro/commit/1fb3cd028852ee2f6bc773cc4ddc51aaa4b2b954))
- **project:** 添加项目管理基础设施与质量工具配置 ([282b4d3](https://github.com/HUAT-FSAC/Guidance-Astro/commit/282b4d3fbfc938c5de1555ea288aa2b62fe9405e))
- **quality:** add route-level bundle budget with SSR preview measurement (T-026) ([f2ac532](https://github.com/HUAT-FSAC/Guidance-Astro/commit/f2ac5328a122251ff50ba461eff30cf62fa3d7be))
- restructure ([0cb4a42](https://github.com/HUAT-FSAC/Guidance-Astro/commit/0cb4a428c1ce8d567e5bc620345d85df0c2ae4a2))
- **security:** enable SSR middleware CSP with per-request nonce ([5e15a53](https://github.com/HUAT-FSAC/Guidance-Astro/commit/5e15a5390de23df56589204f970aac2b0d619563))
- **showcase-lab:** rebuild the lab onto site chrome and the closed-loop layout ([90ea810](https://github.com/HUAT-FSAC/Guidance-Astro/commit/90ea810dfdb82e4de53a68b8a6148e4f797037c8))
- **ui:** comprehensive design system optimization and mobile adaptation ([ed33a1b](https://github.com/HUAT-FSAC/Guidance-Astro/commit/ed33a1b56011a03cd7139b0798d756997ccf206f))
- **utils:** 新增 accessibility 无障碍增强套件 ([4d6ac33](https://github.com/HUAT-FSAC/Guidance-Astro/commit/4d6ac339fa95d6549a974412cea1b310b2a31946))
- **utils:** 新增 bookmarks 书签管理功能 ([4d6ac33](https://github.com/HUAT-FSAC/Guidance-Astro/commit/4d6ac339fa95d6549a974412cea1b310b2a31946))
- **utils:** 新增 keyboard-shortcuts 键盘快捷键管理 ([4d6ac33](https://github.com/HUAT-FSAC/Guidance-Astro/commit/4d6ac339fa95d6549a974412cea1b310b2a31946))
- **utils:** 新增 user-preferences 用户偏好设置管理 ([4d6ac33](https://github.com/HUAT-FSAC/Guidance-Astro/commit/4d6ac339fa95d6549a974412cea1b310b2a31946))
- **worker:** restore auto-deploy via GitHub Actions (T-001) ([099bd78](https://github.com/HUAT-FSAC/Guidance-Astro/commit/099bd78b5e42b94d0ff5e3891e6ff5993ce07ef8))
- 优化文档站体验与架构 (Sidebar, UI, Perf) ([c88880c](https://github.com/HUAT-FSAC/Guidance-Astro/commit/c88880ce26b09672428063e5b0cc1ed074c8b2a9))
- 优化智能驾驶交互实验室赛道设计并添加直线高速场景 ([1adfcfe](https://github.com/HUAT-FSAC/Guidance-Astro/commit/1adfcfeec8770a99e985ac1b4e21b339f76873bb))
- 优化网站移动端适配与响应式布局 ([f012a8e](https://github.com/HUAT-FSAC/Guidance-Astro/commit/f012a8ebfdf9bedbe16deaa1afce92c5ad1b9346))
- 切换 Astro 到 hybrid 模式并添加 Cloudflare adapter ([60388b5](https://github.com/HUAT-FSAC/Guidance-Astro/commit/60388b536324ff4f624cbdd0dd037ee00b5e5334))
- 删除智能驾驶交互实验室组件 ([cc2432e](https://github.com/HUAT-FSAC/Guidance-Astro/commit/cc2432e97c2673d55664722a3b6abaa5d0b9c1a2))
- 增强功能和安全改进 ([9a6f170](https://github.com/HUAT-FSAC/Guidance-Astro/commit/9a6f170ee2b201b85d450022d2382dc6422424a8))
- 增强安全配置和静态资源缓存 ([f038250](https://github.com/HUAT-FSAC/Guidance-Astro/commit/f03825077c44b94b6c0444b8cbdd6444b48b1b60))
- 完善首页功能和修复布局对齐问题 ([cb7a646](https://github.com/HUAT-FSAC/Guidance-Astro/commit/cb7a646c0f65b38e932d7836602737a5194a6f1d))
- 文档权限控制集成与导航栏登录状态显示 ([e604958](https://github.com/HUAT-FSAC/Guidance-Astro/commit/e604958d91fadc39bc9db6bbdf9f2f7af470194b))
- 新增搜索历史、阅读进度和通知系统功能 ([971b9ac](https://github.com/HUAT-FSAC/Guidance-Astro/commit/971b9ac95de7a41732dd6782aa005a216bf68f3a))
- 更新 README.md，添加开发与构建常见问题及 MDX 编写规范 ([c82be6e](https://github.com/HUAT-FSAC/Guidance-Astro/commit/c82be6eb4cedc378181605fdbb05a81530af0a57))
- 添加 auth middleware 路由级权限拦截 ([c1ab583](https://github.com/HUAT-FSAC/Guidance-Astro/commit/c1ab5834fc7cb177a74b420482821fdff0f850e9))
- 添加 auth/session/db lib 层和 Cloudflare 类型定义 ([3fb96eb](https://github.com/HUAT-FSAC/Guidance-Astro/commit/3fb96eb22956bc602738d195106082e703b71eaf))
- 添加 GitHub OAuth 和 QQ 互联登录 ([0b6c1c7](https://github.com/HUAT-FSAC/Guidance-Astro/commit/0b6c1c76ddb878300e1dd55977c46523fc3ea175))
- 添加 pnpm 工作区配置文件并更新电池箱文档中的警告类型 ([27ef2fe](https://github.com/HUAT-FSAC/Guidance-Astro/commit/27ef2fe84adcbc54fa2630526f64b92ad1129da7))
- 添加 wrangler 配置和 D1 数据库 schema ([e0d6635](https://github.com/HUAT-FSAC/Guidance-Astro/commit/e0d66355eceff39a130742b9dd41ea74c5eb4c74))
- 添加Emil Kowalski动画哲学优化 ([3dc300e](https://github.com/HUAT-FSAC/Guidance-Astro/commit/3dc300e741eb9cb9c6444c42df8eb71b7af9d695))
- 添加Emil Kowalski动画哲学优化 ([0f64b29](https://github.com/HUAT-FSAC/Guidance-Astro/commit/0f64b297d41feefed3c04ecd8433846d994eb746))
- 添加初始管理员种子数据脚本 ([72c1e13](https://github.com/HUAT-FSAC/Guidance-Astro/commit/72c1e131f49db71596922fe18ecd052e431b68fc))
- 添加多个新组件和工具函数 ([4d6ac33](https://github.com/HUAT-FSAC/Guidance-Astro/commit/4d6ac339fa95d6549a974412cea1b310b2a31946))
- 添加安全配置、监控配置、i18n 扩展和 CI/CD 流程 ([bba5816](https://github.com/HUAT-FSAC/Guidance-Astro/commit/bba581665e81b0a5b5eaafc321302fa8809449e9))
- 添加注册、登录、登出和获取当前用户 API ([0db96b2](https://github.com/HUAT-FSAC/Guidance-Astro/commit/0db96b2951bd18e616299a36e41b6e3be3c8ab57))
- 添加登录、注册和个人资料页面 ([a4598c9](https://github.com/HUAT-FSAC/Guidance-Astro/commit/a4598c911d0720e87fd49ad4b80dbc7175c95353))
- 添加管理后台 API 和页面（仪表盘、用户管理、成员管理） ([cdaa666](https://github.com/HUAT-FSAC/Guidance-Astro/commit/cdaa6662529c868339598584bc2bcbd274c29eba))
- 解决部署后首页404问题 ([636e610](https://github.com/HUAT-FSAC/Guidance-Astro/commit/636e6104a00b5bb12577755b39980b2c1f24efe1))
- 解决部署后首页404问题 ([adea71b](https://github.com/HUAT-FSAC/Guidance-Astro/commit/adea71bb611cf1c372d01b9180e5147af5deb5e8))
- 重组文档，添加存储工具，并更新 UI 组件 ([3179a46](https://github.com/HUAT-FSAC/Guidance-Astro/commit/3179a460819ddf9b22a180d775f084653d165217))
- 项目优化与新功能建议 ([08a77f3](https://github.com/HUAT-FSAC/Guidance-Astro/commit/08a77f3844e47a97bd98a790d4da4f3d43623705))
- 项目优化与新功能建议 ([8287834](https://github.com/HUAT-FSAC/Guidance-Astro/commit/8287834a3193053ecce89aea6ac269e6c60ba827))
- 项目优化与新功能建议 ([206d99e](https://github.com/HUAT-FSAC/Guidance-Astro/commit/206d99e74bcbaedf4cd60020ecb56b0fc982c0ed))
- 项目优化与新功能建议 ([ac60adb](https://github.com/HUAT-FSAC/Guidance-Astro/commit/ac60adb026ca211b777865fe08a1a8bc2bb838f1))
- 项目优化与新功能建议 ([b881826](https://github.com/HUAT-FSAC/Guidance-Astro/commit/b881826e0fd613ccb9e5e444a060c345882472c5))

### Bug Fixes

- [T-012] HUAT FSAC 官网评审全量整改 ([aac90ea](https://github.com/HUAT-FSAC/Guidance-Astro/commit/aac90ea2ccb3884d5f6fc5d86883907990884d2c))
- [T-012] 覆盖 Starlight Hero 消除空 h1 ([0db4eb9](https://github.com/HUAT-FSAC/Guidance-Astro/commit/0db4eb947e809cc72d76c5106455115bff8c1c90))
- / error ([26bc286](https://github.com/HUAT-FSAC/Guidance-Astro/commit/26bc286df87a9cc6a5d45d109259c3e4b2f0202b))
- **a11y:** enhance WCAG AA for Seasons/Features/Achievement ([ad521a0](https://github.com/HUAT-FSAC/Guidance-Astro/commit/ad521a03b9238ee84d4cd7f4a2e5d26a9036f91f))
- add back 404 redirect rule for Cloudflare Pages ([8be2590](https://github.com/HUAT-FSAC/Guidance-Astro/commit/8be2590d86ccd6413cc0596b6badce31e0022e6f))
- add compatibility-date to dev:worker to fix playwright tests in CI ([a6a280d](https://github.com/HUAT-FSAC/Guidance-Astro/commit/a6a280d59a8e4fec3ca2300aee672aafc6cb648c))
- add missing @astrojs/cloudflare dependency for deployment ([6a3d5f5](https://github.com/HUAT-FSAC/Guidance-Astro/commit/6a3d5f54797e00478e69c836e16dea44a153df19))
- add missing bcryptjs dependency for auth module ([989ed31](https://github.com/HUAT-FSAC/Guidance-Astro/commit/989ed3113402add56824796c4b2c6072a7652052))
- address review feedback for animation merge ([d95e741](https://github.com/HUAT-FSAC/Guidance-Astro/commit/d95e741b3db5e47de848e66eaa334478aaaa4042))
- block error ([5e29aa6](https://github.com/HUAT-FSAC/Guidance-Astro/commit/5e29aa65447eb4ad7ce60c6634913a74291e88d6))
- build failure caused by comments ([f68afeb](https://github.com/HUAT-FSAC/Guidance-Astro/commit/f68afeb739e02f6ce7f7490d89ea1e0413493e1e))
- change return method ([3f5734c](https://github.com/HUAT-FSAC/Guidance-Astro/commit/3f5734cc63795def9d0c28a713555dd6f63f17c7))
- **ci:** add Node.js setup and npm packageManager for wrangler deploy jobs ([e97ffe2](https://github.com/HUAT-FSAC/Guidance-Astro/commit/e97ffe2b2ec2e5f4df520e300f1d3d48ca2332c2))
- **ci:** add workflow_dispatch for manual release-please verification (T-021) ([18cbb00](https://github.com/HUAT-FSAC/Guidance-Astro/commit/18cbb00ff137c57509dd865b503143f29600e1e6))
- **ci:** configure pnpm workspace root and wrangler v4 for deploy ([d8b1b6f](https://github.com/HUAT-FSAC/Guidance-Astro/commit/d8b1b6ffb08b5f260fe15f9f7ebb4cdbeec1b4e0))
- **ci:** correct release-please v4 inputs ([3a1aaec](https://github.com/HUAT-FSAC/Guidance-Astro/commit/3a1aaec122eb7c104dfa7cfc8a0f7b454fb8e7aa))
- **ci:** dedupe release-please failure issues (T-021) ([3d25cca](https://github.com/HUAT-FSAC/Guidance-Astro/commit/3d25ccaf7efc3d119314f3217d466ccff03baae9))
- **ci:** drop invalid labeler size rules, fix first-interaction input names (T-022b) ([a288540](https://github.com/HUAT-FSAC/Guidance-Astro/commit/a2885409784c9b6ffeb38c4a24a3adade4777173))
- **ci:** gate leak issue on real gitleaks findings, not infra failures (T-020) ([1b8e476](https://github.com/HUAT-FSAC/Guidance-Astro/commit/1b8e476998c7af3dd7a5c0eba482dd69614eee28))
- **ci:** make deploy auth failure explicit and support release-please PAT ([8475f88](https://github.com/HUAT-FSAC/Guidance-Astro/commit/8475f8882233a23aae9d7eb9e4cb44b6e6b8829a))
- **ci:** remove explicit pnpm version to avoid conflict with packageManager ([754e631](https://github.com/HUAT-FSAC/Guidance-Astro/commit/754e63121aa56f172262b9563dee6f351fc9e933))
- **ci:** repair build pipeline and content layer loading ([1fe1301](https://github.com/HUAT-FSAC/Guidance-Astro/commit/1fe1301627824c132bfa5477e2a5c351ebec69a7))
- **ci:** repair post-merge workflow failures ([3b12a4f](https://github.com/HUAT-FSAC/Guidance-Astro/commit/3b12a4f648b08f2ec59cfa11873efd170d845357))
- **ci:** repair quality gate and localize showcase route ([8874314](https://github.com/HUAT-FSAC/Guidance-Astro/commit/8874314e72dd568fde1461a1c6d6d78245aaf3e4))
- **ci:** replace wrangler-action with npx wrangler@4 to avoid pnpm workspace issues ([699db52](https://github.com/HUAT-FSAC/Guidance-Astro/commit/699db52401cf9b38a833a5144650ac979497e6a4))
- **ci:** resolve workflow lint and audit failures ([75b4dae](https://github.com/HUAT-FSAC/Guidance-Astro/commit/75b4daeab7e70e8b1b5c7dca28139fb5d168f0a1))
- **ci:** use pnpm in deploy jobs for wrangler peer deps compatibility ([f9dfa76](https://github.com/HUAT-FSAC/Guidance-Astro/commit/f9dfa762b6d11ed6b2b9d3c368fe403a634fba4e))
- **ci:** 修复 pnpm workspace 配置和 Husky prepare 脚本 ([abdb39a](https://github.com/HUAT-FSAC/Guidance-Astro/commit/abdb39aee941d0b983bb9c2c1444f87a3ba75c25))
- **ci:** 修复 quality-gate job 步骤顺序 ([9244827](https://github.com/HUAT-FSAC/Guidance-Astro/commit/92448276fbf4cff879e1712c470c9b07fc3c9db5))
- **client:** 修复 View Transitions 下事件监听器泄漏 ([679cbb8](https://github.com/HUAT-FSAC/Guidance-Astro/commit/679cbb8c00695ebfe25d819e19f586d9e68aaeda))
- comment about Browser installtion ([55e80ad](https://github.com/HUAT-FSAC/Guidance-Astro/commit/55e80ade419e7d112968f196c01227931316060e))
- **content:** remove debug snapshot and fill XXX placeholders (T-006) ([0c4a005](https://github.com/HUAT-FSAC/Guidance-Astro/commit/0c4a0050a8a09f288e67a85bb2b6af0843e9576f))
- **css:** light-theme CTA hover invisible text (blue-on-blue) ([3852436](https://github.com/HUAT-FSAC/Guidance-Astro/commit/38524363984275a82cd8dfcb02c85cfc65746fc8))
- **deploy:** configure Pages SSR output for middleware CSP ([1e1e35e](https://github.com/HUAT-FSAC/Guidance-Astro/commit/1e1e35e07101e28472e011c863acf2c27a030ea7))
- **deploy:** switch SSR publishing to Workers via wrangler deploy ([baa1f38](https://github.com/HUAT-FSAC/Guidance-Astro/commit/baa1f3826dd251befa8060188f8002f208f252a8))
- **deps:** bump nanoid to ~3.3.18 for CVE patch ([ef97914](https://github.com/HUAT-FSAC/Guidance-Astro/commit/ef97914f33e86e3946ff1efb33293cfd490f4760))
- **deps:** bump vuln overrides to patched versions fast-uri/js-yaml/sharp/vitest/humanfs (T-022) ([6acc431](https://github.com/HUAT-FSAC/Guidance-Astro/commit/6acc431140745a23ab599653114774b8ae7f9e8a))
- **deps:** patch all 15 Dependabot alerts via overrides and sharp bump ([30e6d1f](https://github.com/HUAT-FSAC/Guidance-Astro/commit/30e6d1ff590f2c5e8a801937a557b8abe3b1762d))
- **deps:** 修复 ajv override 导致 ESLint 崩溃并清理冗余依赖 ([fab266e](https://github.com/HUAT-FSAC/Guidance-Astro/commit/fab266e01ceddb5136c0e7bf51653a2ae8c7f8c5))
- **deps:** 修复 rollup 路径遍历漏洞 (GHSA-mw96-cpmx-2vgc) ([702ad77](https://github.com/HUAT-FSAC/Guidance-Astro/commit/702ad7781a562778f60a0319ea429d8bb21e3001))
- **deps:** 升级 @astrojs/starlight 0.37.1 → 0.37.6 修复 TS 编译错误 ([e8dfc8a](https://github.com/HUAT-FSAC/Guidance-Astro/commit/e8dfc8a26ae04fee99f27ecc344997d1d1bd98c1))
- **deps:** 升级依赖并修复 11 个安全漏洞 ([02755d0](https://github.com/HUAT-FSAC/Guidance-Astro/commit/02755d041bce0e6b39287761820bc66dfd77f100))
- **docs:** 补齐 TOC 样式与英文 slug 重定向 ([26009ad](https://github.com/HUAT-FSAC/Guidance-Astro/commit/26009adee5481a8c3491321ebec78c4ec3f72ed3))
- **e2e:** correct 2025 index assertion for splash template ([36a2bad](https://github.com/HUAT-FSAC/Guidance-Astro/commit/36a2bad66eafd7bf7c313bc684bb8e3d51a04ee2))
- enable cloudflare-static-headers integration to resolve 404 issues ([7be7465](https://github.com/HUAT-FSAC/Guidance-Astro/commit/7be7465de0dfed210f54b12cf0d3b6a9e89a0d0d))
- failure build due to no pnpm-lock ([fffac78](https://github.com/HUAT-FSAC/Guidance-Astro/commit/fffac78015d7f31bd35c729a3535830e584b2489))
- failure comment of github org adding ([d39b270](https://github.com/HUAT-FSAC/Guidance-Astro/commit/d39b270d1ea699b9a4c0b893b29f29473bbc0aad))
- final ([70bf8ce](https://github.com/HUAT-FSAC/Guidance-Astro/commit/70bf8ce5b4cc9cacd0a40de1dc010aad1bd55f73))
- **fonts:** 字体加载改经 CSS [@import](https://github.com/import)，规避边缘 HTML 改写导致字体缺失 ([df1c684](https://github.com/HUAT-FSAC/Guidance-Astro/commit/df1c6845e12c56be6beedd14f5693b1bbac91c45))
- force all brace-expansion resolutions to patched 5.0.8 ([bb0ee49](https://github.com/HUAT-FSAC/Guidance-Astro/commit/bb0ee49d714b53e92b3dc5dac6267e43379cfc85))
- format & image links ([595361c](https://github.com/HUAT-FSAC/Guidance-Astro/commit/595361c8087f88636792e65237b84417e2f65c53))
- harden deployed homepage smoke checks ([2365ddf](https://github.com/HUAT-FSAC/Guidance-Astro/commit/2365ddfaa11c6cae670b990687d99afc0808c926))
- **home:** enrich light theme visual contrast and card beams for contributors section ([ed9d9aa](https://github.com/HUAT-FSAC/Guidance-Astro/commit/ed9d9aa241017abd17c0edd0503af92765d589ba))
- **home:** resolve light theme contrast and underline artifacts in contributors section ([0860ead](https://github.com/HUAT-FSAC/Guidance-Astro/commit/0860eadf9107db663dd833e65302824b1f1f6ac3))
- image link ([1e7aad2](https://github.com/HUAT-FSAC/Guidance-Astro/commit/1e7aad2c73a46136a5fcfa28728e8546add190f9))
- image path ([e3f734c](https://github.com/HUAT-FSAC/Guidance-Astro/commit/e3f734c185230ebb7ca2dc1241e02f02241ab426))
- **layout,search:** purgeCSS safelist + coverage 70 (T-010) ([fbd5784](https://github.com/HUAT-FSAC/Guidance-Astro/commit/fbd5784f974f527a53a47132df4d892bfb986d32))
- link redirect ([6fc4490](https://github.com/HUAT-FSAC/Guidance-Astro/commit/6fc4490b021c131dadd68b7fe79a5c911685a40a))
- **lint:** replace var in lab theme bootstrap for ESLint ([f3243fa](https://github.com/HUAT-FSAC/Guidance-Astro/commit/f3243faf2db422773e51c4886de3418945cb09d4))
- **lint:** resolve eslint warnings for unused variables in ThemeSwitcher ([d68cc5c](https://github.com/HUAT-FSAC/Guidance-Astro/commit/d68cc5c79b040c53a9351035a9ae6434609f0721))
- minor ([faeafb5](https://github.com/HUAT-FSAC/Guidance-Astro/commit/faeafb5b07d9c385e219b85d3df46488bbd1d399))
- polish governance docs and workflow consistency ([53637e9](https://github.com/HUAT-FSAC/Guidance-Astro/commit/53637e9a067a45b79cd72aafc0f97406c0f24582))
- pre-commit 钩子支持 mise 管理的 pnpm ([bf2261d](https://github.com/HUAT-FSAC/Guidance-Astro/commit/bf2261d1f5842b8ee118504be882869e505da8e1))
- prevent repeated errors by avoiding duplicate listeners and infinite loops ([054e7ff](https://github.com/HUAT-FSAC/Guidance-Astro/commit/054e7ff7953f7b88b10a1580fd66b210da8c2a50))
- remove catch-all 404 redirect rule that breaks homepage ([d273f8c](https://github.com/HUAT-FSAC/Guidance-Astro/commit/d273f8c41feec3a4f9704fd8cc41aacc97c21e12))
- remove link suffix ([6c270b6](https://github.com/HUAT-FSAC/Guidance-Astro/commit/6c270b645bb036e89f49eb37231f36efdc5b1d28))
- remove lock file to pass netlify build ([b017e1e](https://github.com/HUAT-FSAC/Guidance-Astro/commit/b017e1ef1d4e835f8e575f80544fcabedea75e1d))
- remove redirect loop from root to /docs/ ([34303be](https://github.com/HUAT-FSAC/Guidance-Astro/commit/34303be98ecd4e44ba923b3446f62ed1bdb92e1c))
- remove unused houston.webp asset ([2929e0d](https://github.com/HUAT-FSAC/Guidance-Astro/commit/2929e0d5a8633c8d179c123ea2cce0417da64962))
- resolve 38 dependabot vulnerabilities and pre-existing CI failures ([#14](https://github.com/HUAT-FSAC/Guidance-Astro/issues/14)) ([e7ce3e1](https://github.com/HUAT-FSAC/Guidance-Astro/commit/e7ce3e114dfe03f34882720350be15dcd9e7386a))
- resolve Astro type errors ([e5b5855](https://github.com/HUAT-FSAC/Guidance-Astro/commit/e5b5855582e9f7f8b3c73c8943cd52f9da3846d0))
- resolve component conflicts and standardize z-index management ([e9fe026](https://github.com/HUAT-FSAC/Guidance-Astro/commit/e9fe026fe3d7bbef532fc6600f58d495fe607888))
- resolve lint and formatting errors blocking CI deployment ([7001cca](https://github.com/HUAT-FSAC/Guidance-Astro/commit/7001cca9452b2dfa7c7ea93fc43ec3ce4245321c))
- resolve TypeScript type errors ([12d70ab](https://github.com/HUAT-FSAC/Guidance-Astro/commit/12d70abb20d1ec60de3754073de290dbcbfaab75))
- restore homepage click interactions ([472e05b](https://github.com/HUAT-FSAC/Guidance-Astro/commit/472e05be994ef6cafe72cc2afe2aed37365b1b86))
- same ([f52a821](https://github.com/HUAT-FSAC/Guidance-Astro/commit/f52a821d83c47d6d46d9471b02d003598ea4f5bc))
- **search:** show shortcut hint in header search button ([9b7cb3d](https://github.com/HUAT-FSAC/Guidance-Astro/commit/9b7cb3d4fcba44a114913a0676ccaf9008bd4ea6))
- **security:** harden CSP and HSTS for Workers SSR (T-004) ([d3cf464](https://github.com/HUAT-FSAC/Guidance-Astro/commit/d3cf464f71d7e1ef965d3a457d4706c7e30237aa))
- **security:** preserve Content-Type header in CSP nonce injection ([08dd85c](https://github.com/HUAT-FSAC/Guidance-Astro/commit/08dd85c97d6aa31a655e0ea9de83eec00f90bed3))
- **security:** 修复三个 P0 安全问题 ([16f7f29](https://github.com/HUAT-FSAC/Guidance-Astro/commit/16f7f29596daec561c92f0de06b8de81514b4f6b))
- **security:** 清理 CSP 冗余导出并修复全局初始化与缓存缺陷 ([2110a97](https://github.com/HUAT-FSAC/Guidance-Astro/commit/2110a97167f1b9f631b7e6ee090aa572cd1d188c))
- showcase上移覆盖白色区域 ([e4bb152](https://github.com/HUAT-FSAC/Guidance-Astro/commit/e4bb152004390c443514efe8a64ffe1e6741a2d7))
- **test:** 修复 playwright 配置与断言 ([4888cb1](https://github.com/HUAT-FSAC/Guidance-Astro/commit/4888cb13e1abe220ea31e4a17d9977cf5f1fdb91))
- **theme:** keep text readable after light/dark switches ([3b5e629](https://github.com/HUAT-FSAC/Guidance-Astro/commit/3b5e6297bb2553ca694c55a5973a8aefe7115272))
- try to avoid pixel limit of image ([61a6bc7](https://github.com/HUAT-FSAC/Guidance-Astro/commit/61a6bc79ec6b854e1ef2452b086320611917f637))
- **types:** add bcryptjs type declarations and remove deprecated @types/bcryptjs ([6615f83](https://github.com/HUAT-FSAC/Guidance-Astro/commit/6615f83df47189899f4e9ed51648a0c0106f991d))
- **ui:** revive keyboard nav and stop favicon TypeError spam ([811c1ba](https://github.com/HUAT-FSAC/Guidance-Astro/commit/811c1ba0d0c62c14f06f276ea1aee1fc83df81cd))
- **ui:** 加载品牌字体 Space Grotesk、修复 logo 裁切与动效无障碍，精简侧边栏 ([84b1e1c](https://github.com/HUAT-FSAC/Guidance-Astro/commit/84b1e1c5165a5a2480ed5b1b4c954077c343223b))
- unknown invalid pic ([e83ae3c](https://github.com/HUAT-FSAC/Guidance-Astro/commit/e83ae3cf5a3a82e9a41eca662baab83f1e54030e))
- update label for tutorial section to improve clarity ([5933daa](https://github.com/HUAT-FSAC/Guidance-Astro/commit/5933daa87fd2c17d303e83fb75ecb2b58243e911))
- update tag from image to img ([56740d8](https://github.com/HUAT-FSAC/Guidance-Astro/commit/56740d82711a69e2e521055bd1591365a605b116))
- wrong file name ([8f86c6a](https://github.com/HUAT-FSAC/Guidance-Astro/commit/8f86c6aee481c7f98b4250e46aa22fdafb05f887))
- wrong link to pictures ([2281fa9](https://github.com/HUAT-FSAC/Guidance-Astro/commit/2281fa9381c17d95212a2132709c0af347575645))
- wrong word ([0be27ac](https://github.com/HUAT-FSAC/Guidance-Astro/commit/0be27acc559d08a513fcc948b198ac1bdb64be9e))
- 临时禁用 PageLoader 首次访问检测，强制每次显示以确保动画正常 ([27ebc99](https://github.com/HUAT-FSAC/Guidance-Astro/commit/27ebc9958488c448ba276301cc9bb39346464a86))
- 临时禁用 PageLoader 首次访问检测，强制每次显示以确保动画正常 ([1c7c04e](https://github.com/HUAT-FSAC/Guidance-Astro/commit/1c7c04e995d11d2a788191e33e652ee0dc36c9f1))
- 修复 /assets/huat.jpg 404 错误 ([a35298c](https://github.com/HUAT-FSAC/Guidance-Astro/commit/a35298ce96fb0e5ac86e6c6c1fea5d0228e299e7))
- 修复 PageLoader 与 Stats 动画的竞态问题 ([fc06ff2](https://github.com/HUAT-FSAC/Guidance-Astro/commit/fc06ff2ed903e14d6bc8c679d0e2181c58bbc3a1))
- 修复 parallax 脚本因 Astro 内联回归丢失依赖而从未生效 ([64b443d](https://github.com/HUAT-FSAC/Guidance-Astro/commit/64b443dc4acc6228889fc077b076529c9a9dd12b))
- 修复主题切换按钮点击无响应问题 ([b541b58](https://github.com/HUAT-FSAC/Guidance-Astro/commit/b541b58e80ee96582ec65ffd60ad5a9aeedb8472))
- 修复合并分支后的构建错误与开发警告 ([7184e66](https://github.com/HUAT-FSAC/Guidance-Astro/commit/7184e66110943c2ee635b799ac0c0f9f0ce62277))
- 修复文章链接404、语言切换和主题切换功能 ([7515a38](https://github.com/HUAT-FSAC/Guidance-Astro/commit/7515a3811f8c2ec172506f56bd4c20c28519e6dd))
- 修复配置错误并升级依赖 ([60e20f8](https://github.com/HUAT-FSAC/Guidance-Astro/commit/60e20f805b68e85509d5395e9412ead8f0e9f19f))
- 修正信号线电流表示格式 ([23658b0](https://github.com/HUAT-FSAC/Guidance-Astro/commit/23658b01ba327aa58ce21be6b4a2bd669d84620e))
- 全面修复代码审查问题 ([e4e0be2](https://github.com/HUAT-FSAC/Guidance-Astro/commit/e4e0be22bb9207ae9cac360ae46bde87f53638c4))
- 去掉卡片左侧竖线，加粗描述文字 ([c525c48](https://github.com/HUAT-FSAC/Guidance-Astro/commit/c525c48ef94c0dffc29d90a3f7f3be4c0ef6866a))
- 去掉团队和加入我们标题区域的边框 ([5c49792](https://github.com/HUAT-FSAC/Guidance-Astro/commit/5c49792ac74d1f64c621a71c893bdd1ad302c31a))
- 去掉图片透明度，由overlay控制暗度 ([f9450d4](https://github.com/HUAT-FSAC/Guidance-Astro/commit/f9450d4f68bb77750d7f3f790df28fa1ed1fe977))
- 去除赞助位置的空占位符 ([cae182c](https://github.com/HUAT-FSAC/Guidance-Astro/commit/cae182ce67e542103dac36aace7aee20aca44fb6))
- 图片放大1.1倍，确保完全被阴影覆盖 ([1cfc1db](https://github.com/HUAT-FSAC/Guidance-Astro/commit/1cfc1db14e3e8d4197e5562579beef2ca46060e2))
- 添加缺失的安全头和缓存控制规则 ([8c2ca7a](https://github.com/HUAT-FSAC/Guidance-Astro/commit/8c2ca7a560d078064943fe307d3e8b0ab16b3270))
- 添加顶部伪元素遮盖白色边框 ([1c9ba29](https://github.com/HUAT-FSAC/Guidance-Astro/commit/1c9ba29197c1f8c4c6c043baf4bcae41eaae77b8))
- 添加顶部渐变阴影，与上方白色区域平滑过渡 ([81cf457](https://github.com/HUAT-FSAC/Guidance-Astro/commit/81cf457d4a97dde0337dfe8061123905d320af45))
- 用 !important 覆盖 .sl-markdown-content h3 的 border-left ([14e4743](https://github.com/HUAT-FSAC/Guidance-Astro/commit/14e47430295829e4ca9d34c16ebf1b88bc554791))
- 背景色改为深色，避免透明图片透出白色 ([6af49f1](https://github.com/HUAT-FSAC/Guidance-Astro/commit/6af49f1bce511d143632ed53a71607dd89a7a1ad))
- 阴影改为纯色完全覆盖 ([299e747](https://github.com/HUAT-FSAC/Guidance-Astro/commit/299e74743919adbb0197bf016f16e1eccb2b4844))
- 顶部线条改为白色 ([2caa0a2](https://github.com/HUAT-FSAC/Guidance-Astro/commit/2caa0a29c46a1a2186bf3678e4708694081e9989))

### Performance Improvements

- **assets:** compress og-image and tighten budgets (T-007) ([3a43b68](https://github.com/HUAT-FSAC/Guidance-Astro/commit/3a43b68226699869cb8a715e4c4e00e7de1b6544))
- **build:** dedupe overlapping CSS assets to unblock bundle budget ([085d793](https://github.com/HUAT-FSAC/Guidance-Astro/commit/085d79354fe279f34311240d1b9e2c9da1072171))
- **css:** 开启代码分割 + PurgeCSS 缩减样式体积 ([3927445](https://github.com/HUAT-FSAC/Guidance-Astro/commit/3927445547ffd04362ed41675905c8e3845f36ba))
- **middleware:** prune en locale CSS on zh routes to save per-page bytes ([f7c2876](https://github.com/HUAT-FSAC/Guidance-Astro/commit/f7c2876c4501cc231c23a696eea5755e37e68bc5))
- **ui:** rAF-throttle anchor highlight and mark scroll listener passive ([098ca4c](https://github.com/HUAT-FSAC/Guidance-Astro/commit/098ca4cd8e4049e6f510d716f3c320d15b7d5683))
- 合并字体加载至头部补齐 800/900 字重，Hero 负边距改用导航栏变量，Parallax 增加减弱动效守卫 ([0567f54](https://github.com/HUAT-FSAC/Guidance-Astro/commit/0567f5429e6ff1caca1398e2dfb073a4953e2087))

## [Unreleased]

### Added

- Performance monitoring with Web Vitals (FCP, LCP, CLS, TTFB)
- Enhanced ErrorBoundary with error classification and Umami reporting
- Theme transition animations for smoother dark/light mode switching
- Intersection Observer based lazy image loading
- Multi-CDN image optimization support (Cloudinary, Imgix, Pexels)

### Changed

- Merged `docs-meta/` into `docs/` and moved `CONTRIBUTING.md`, `SECURITY.md`, and `CHANGELOG.md` to the repository root
- ESLint configuration now includes Astro plugin
- Centralized ThemeOption type definition in home.ts
- ErrorBoundary uses AbortController for proper cleanup

### Fixed

- Memory leak in ErrorBoundary component
- Unused variable warnings in ImageCompare component
- Triple-slash reference error in env.d.ts

---

## [1.0.0] - 2026-01-08

### Added

- Initial Starlight documentation site
- PWA support with offline access
- Umami Analytics integration
- Multi-theme color schemes (经典橙, 电竞蓝, 赛道红, 科技紫, 极速绿)
- Responsive design for mobile and desktop
- SEO optimization with Open Graph and Twitter Cards
- Image optimization utilities
- Global error handling system
- Component initialization manager

### Components

- Hero section with animated background
- Season showcase carousel
- Achievement cards
- Sponsor section
- News section
- Theme switcher
- Image lightbox
- Breadcrumb navigation
- Reading progress indicator
- Image comparison slider

### Documentation

- Getting started guide
- MDX writing guidelines
- Asset management guide
- Code style guide

---

## [0.1.0] - 2025-12-01

### Added

- Project initialization with Astro + Starlight
- Basic documentation structure
- GitHub repository setup
