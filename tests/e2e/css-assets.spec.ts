import { expect, test } from '@playwright/test'

test('identical styles separated by another stylesheet keep their cascade positions', async ({
    page,
}) => {
    await page.goto('/')
    const result = await page.evaluate(() => {
        const host = document.createElement('div')
        document.body.append(host)
        const root = host.attachShadow({ mode: 'open' })
        const target = document.createElement('span')
        target.className = 'cascade-probe'
        root.append(target)
        const first = new CSSStyleSheet()
        const middle = new CSSStyleSheet()
        const last = new CSSStyleSheet()
        first.replaceSync('.cascade-probe { color: rgb(255, 0, 0) }')
        middle.replaceSync('.cascade-probe { color: rgb(0, 0, 255) }')
        last.replaceSync('.cascade-probe { color: rgb(255, 0, 0) }')
        root.adoptedStyleSheets = [first, middle, last]
        const original = getComputedStyle(target).color
        root.adoptedStyleSheets = [first, middle]
        const collapsed = getComputedStyle(target).color
        host.remove()
        return { original, collapsed }
    })
    expect(result).toEqual({ original: 'rgb(255, 0, 0)', collapsed: 'rgb(0, 0, 255)' })
})

for (const colorScheme of ['light', 'dark'] as const) {
    for (const viewport of [
        { width: 375, height: 812 },
        { width: 1440, height: 900 },
    ]) {
        test(`generated CSS assets: ${colorScheme}, ${viewport.width}px`, async ({
            page,
        }, testInfo) => {
            await page.setViewportSize(viewport)
            await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' })
            for (const path of ['/', '/en/', '/docs-center/', '/showcase-dashboard/']) {
                await page.goto(path)
                const links = await page
                    .locator('link[rel="stylesheet"][href]')
                    .evaluateAll((nodes) => nodes.map((node) => (node as HTMLLinkElement).href))
                const local = links.filter(
                    (href) => new URL(href).origin === new URL(page.url()).origin
                )
                expect(local.length).toBeGreaterThan(0)
                const themeLinks = local.filter((href) =>
                    /\/theme-switcher-styles\.[^/]+\.css$/.test(new URL(href).pathname)
                )
                expect(themeLinks).toHaveLength(1)
                if (path === '/showcase-dashboard/') {
                    // This standalone route renders the theme chooser, not the home sections.
                    expect(local.some((href) => /\/ParallaxScroll\.[^/]+\.css$/.test(href))).toBe(
                        false
                    )
                    await expect(page.locator('[data-theme-switcher]')).toBeVisible()
                }
                for (const href of new Set(local)) {
                    const response = await page.request.get(href, { maxRedirects: 0 })
                    expect(response.status(), href).toBe(200)
                    expect(response.headers()['content-type'], href).toContain('text/css')
                }
                if (process.env.CSS_VISUAL_EVIDENCE === '1') {
                    const name = path === '/' ? 'home' : path.replaceAll('/', '-')
                    const metrics = await page.evaluate(() =>
                        performance
                            .getEntriesByType('resource')
                            .filter((entry) => new URL(entry.name).pathname.endsWith('.css'))
                            .map((entry) => {
                                const resource = entry as PerformanceResourceTiming
                                return {
                                    url: resource.name,
                                    transferSize: resource.transferSize,
                                    encodedBodySize: resource.encodedBodySize,
                                }
                            })
                    )
                    await testInfo.attach(`${name}-css.json`, {
                        body: JSON.stringify({ links, metrics }, null, 2),
                        contentType: 'application/json',
                    })
                    await testInfo.attach(`${name}.png`, {
                        body: await page.screenshot({ animations: 'disabled' }),
                        contentType: 'image/png',
                    })
                }
            }
        })
    }
}
