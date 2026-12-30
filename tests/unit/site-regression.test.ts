import { existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

import { siteRedirects } from '../../src/config/redirects'
import { carsData } from '../../src/data/cars'
import { getHomeContent } from '../../src/data/home'
import {
    collectContentPagePaths,
    docFilePathToSitePath,
    isContentRedirectStub,
    listFiles,
    pageFilePathToSitePath,
} from '../../src/integrations/sitemap-paths'
import { getMobileNavItems } from '../../src/utils/navigation'

const repoRoot = fileURLToPath(new URL('../../', import.meta.url))
const contentDir = `${repoRoot}src/content/docs/`
const pagesDir = `${repoRoot}src/pages/`
const publicDir = `${repoRoot}public/`

const contentFiles = listFiles(contentDir).filter((file) => /\.mdx?$/i.test(file))
const contentPaths = new Set(
    contentFiles.map((file) => docFilePathToSitePath(file)).filter((p): p is string => p !== null)
)
const staticPaths = new Set(
    listFiles(pagesDir)
        .map((file) => pageFilePathToSitePath(file))
        .filter((p): p is string => p !== null)
)
const publicPaths = new Set(listFiles(publicDir).map((file) => `/${file}`))
const redirectSources = new Set(Object.keys(siteRedirects))

function isKnownRoute(path: string): boolean {
    const withSlash = path.endsWith('/') ? path : `${path}/`
    const decoded = decodeURI(withSlash)
    return (
        contentPaths.has(withSlash) ||
        contentPaths.has(decoded) ||
        staticPaths.has(withSlash) ||
        redirectSources.has(withSlash) ||
        redirectSources.has(decoded) ||
        publicPaths.has(withoutSlash(withSlash))
    )
}

function withoutSlash(path: string): string {
    return path.replace(/\/+$/, '')
}

describe('站内链接与重定向契约回归', () => {
    it('移动导航与首页主 CTA 均指向已知有效路由（无 404 死链）', () => {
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
            /^title: Redirecting to/m.test(readFileSync(`${contentDir}${file}`, 'utf8'))
        )
        expect(stubFiles.length).toBe(23)

        const sitemapPaths = collectContentPagePaths(contentDir)
        for (const file of stubFiles) {
            const source = readFileSync(`${contentDir}${file}`, 'utf8')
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
            expect(isKnownRoute(meta?.[1] || ''), `${file} -> ${meta?.[1]}`).toBe(true)
            expect(source).not.toContain('window.location.replace(')
        }
        expect(sitemapPaths).toContain('/archive/')
        expect(sitemapPaths).toContain('/en/archive/')
    })
})

describe('CSP、图片与前端组件安全回归', () => {
    const read = (rel: string) => readFileSync(`${repoRoot}${rel}`, 'utf8')

    it('贡献者头像不使用 CSP 禁止的内联 onerror 属性', () => {
        const source = read('src/components/home/sections/Contributors.astro')
        expect(source).not.toMatch(/\sonerror\s*=/)
        expect(source).toContain("addEventListener('error'")
    })

    it('B 站播放器使用显式 https 且不写弃用的 scrolling 属性', () => {
        const source = read('src/components/docs/BilibiliVideo.astro')
        expect(source).toContain('https://player.bilibili.com')
        expect(source).not.toContain('src={`//player.bilibili.com')
        expect(source).not.toContain('scrolling=')
    })

    it('灯箱与分享二维码初始 img 不带空 src=""，避免浏览器把当前页当图片请求', () => {
        for (const rel of [
            'src/components/docs/ImageLightbox.astro',
            'src/components/docs/DocFloatingActions.astro',
        ]) {
            expect(read(rel)).not.toContain('src=""')
        }
    })

    it('交互实验室不再加载被 CSP 拦截的 Google Fonts 外链并使用自托管字体', () => {
        const source = read('src/components/showcase-lab/LabApp.astro')
        expect(source).not.toContain('fonts.googleapis.com')
        expect(source).toContain("import '../../styles/fonts.css'")
        expect(source).not.toContain('<span>东风 HUAT 无人驾驶车队</span>')
    })

    it('阅读进度生命周期由全局模块统一注册，不依赖组件内联脚本重执行', () => {
        const component = read('src/components/docs/ReadingProgress.astro')
        const globalInit = read('src/utils/global-init.ts')
        expect(component).not.toContain('<script')
        expect(globalInit).toContain('setupReadingProgressLifecycle()')
    })

    it('车型页与首页成就配图使用本地真实存在的资产，不依赖外链图床', () => {
        for (const car of carsData) {
            expect(car.image.startsWith('/assets/')).toBe(true)
            expect(existsSync(`${publicDir}${car.image.slice(1)}`)).toBe(true)
        }
        for (const locale of ['zh', 'en'] as const) {
            for (const achievement of getHomeContent(locale).achievements) {
                expect(achievement.image.startsWith('/')).toBe(true)
                expect(existsSync(`${publicDir}${achievement.image.slice(1)}`)).toBe(true)
            }
        }
    })
})
