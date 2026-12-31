import { existsSync, readFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import {
    collectContentPagePaths,
    docFilePathToSitePath,
    isContentRedirectStub,
    listFiles,
} from '../../src/integrations/sitemap-paths'
import { siteRedirects } from '../../src/config/redirects'
import { getMobileNavItems } from '../../src/utils/navigation'
import { getHomeContent } from '../../src/data/home'

const repoRoot = resolve(__dirname, '../..')
const contentDir = join(repoRoot, 'src/content/docs')
const contentFiles = listFiles(contentDir)

describe('站内链接与重定向契约回归', () => {
    it('移动导航与首页主 CTA 均指向已知有效路由（无 404 死链）', () => {
        const sitemapPaths = collectContentPagePaths(contentDir)
        const isKnownRoute = (target: string): boolean => {
            const normalized = target.endsWith('/') ? target : `${target}/`
            return (
                sitemapPaths.includes(normalized) ||
                Object.prototype.hasOwnProperty.call(siteRedirects, normalized)
            )
        }

        for (const locale of ['zh', 'en'] as const) {
            for (const item of getMobileNavItems(locale)) {
                expect(isKnownRoute(item.link), `mobile ${locale} ${item.link}`).toBe(true)
                expect(item.label).not.toMatch(/^\p{Extended_Pictographic}/u)
            }
            const hero = getHomeContent(locale).hero
            expect(isKnownRoute(hero.ctaLink), `hero ${locale} ${hero.ctaLink}`).toBe(true)
        }
        expect(siteRedirects['/en/2024-learning-roadmap/']).toBe(
            '/en/archive/2024/2024-learning-roadmap/'
        )
    })

    it('23 个旧 slug MDX 跳转桩使用同源外链脚本且目标真实存在，并不进入 sitemap', () => {
        const stubFiles = contentFiles.filter((file) =>
            /^title: Redirecting to/m.test(readFileSync(join(contentDir, file), 'utf8'))
        )
        expect(stubFiles.length).toBe(23)

        const sitemapPaths = collectContentPagePaths(contentDir)
        for (const file of stubFiles) {
            const source = readFileSync(join(contentDir, file), 'utf8')
            expect(isContentRedirectStub(source)).toBe(true)
            const sitePath = docFilePathToSitePath(file)
            expect(sitemapPaths).not.toContain(sitePath)

            const meta = source.match(/<meta http-equiv="refresh" content="0;url=([^"]+)" \/>/)
            const script = source.match(
                /<script src="\/redirect-stub\.js" data-redirect-target="([^"]+)" data-astro-rerun><\/script>/
            )
            expect(meta, file).not.toBeNull()
            expect(script, file).not.toBeNull()
            expect(script?.[1]).toBe(meta?.[1])
            expect(sitemapPaths).toContain(meta?.[1] || '')
            expect(source).not.toContain('window.location.replace(')
        }
        expect(sitemapPaths).toContain('/archive/')
        expect(sitemapPaths).toContain('/en/archive/')
    })
})

describe('CSP、图片与前端组件安全回归', () => {
    const read = (rel: string) => readFileSync(join(repoRoot, rel), 'utf8')

    it('贡献者头像不使用 CSP 禁止的内联 onerror 属性', () => {
        const source = read('src/components/home/sections/Contributors.astro')
        expect(source).not.toMatch(/\sonerror\s*=/)
        expect(source).toContain("addEventListener('error'")
    })

    it('B 站播放器使用显式 https 且不写弃用的 scrolling 属性', () => {
        const source = read('src/components/docs/BilibiliVideo.astro')
        expect(source).not.toContain('src="//player.bilibili.com')
        expect(source).toContain('https://player.bilibili.com')
        expect(source).not.toContain('scrolling="no"')
    })

    it('灯箱与分享二维码初始 img 不带空 src=""，避免浏览器把当前页当图片请求', () => {
        const lightbox = read('src/components/docs/ImageLightbox.astro')
        const actions = read('src/components/docs/DocFloatingActions.astro')
        expect(lightbox).not.toContain('src=""')
        expect(actions).not.toContain('src=""')
    })

    it('交互实验室不再加载被 CSP 拦截的 Google Fonts 外链并使用自托管字体', () => {
        const source = read('src/components/showcase-lab/LabApp.astro')
        expect(source).not.toContain('fonts.googleapis.com')
        expect(source).not.toContain('fonts.gstatic.com')
        expect(source).toContain('fonts.css')
        expect(source).toContain('HUAT FSAC Driverless Team')
    })

    it('阅读进度生命周期由全局模块统一注册，不依赖组件内联脚本重执行', () => {
        const globalInit = read('src/utils/global-init.ts')
        const lifecycle = read('src/utils/reading-progress.ts')
        expect(globalInit).toContain('setupReadingProgressLifecycle')
        expect(lifecycle).not.toMatch(/addEventListener\(\s*['"]astro:after-preparation/)
        expect(lifecycle).toContain('astro:before-swap')
    })

    it('车型页与首页成就配图使用本地真实存在的资产，不依赖外链图床', () => {
        const cars = read('src/data/cars.ts')
        const home = read('src/data/home.ts')
        expect(cars).not.toContain('images.unsplash.com')
        expect(home).not.toContain('images.unsplash.com')
        for (const asset of [
            'public/assets/2024-car.webp',
            'public/assets/2023-car.webp',
            'public/assets/2022-1440.webp',
            'public/assets/2021.webp',
        ]) {
            expect(existsSync(join(repoRoot, asset)), asset).toBe(true)
        }
    })
})
