import { expect, test } from '@playwright/test'

const slugs = ['2024-season-finale', 'new-car-development', 'path-planning']

for (const prefix of ['', '/en']) {
    test(`news routes and homepage are consistent (${prefix || 'zh'})`, async ({ page }) => {
        expect((await page.goto(`${prefix}/`))?.status()).toBe(200)
        const feed = page.locator('[data-news-feed]')
        await expect(feed).toHaveCount(1)
        await expect(feed.locator('a[href="#"]')).toHaveCount(0)
        await expect(feed.locator(`a[href="${prefix}/news/"]`)).toHaveCount(1)
        for (const slug of slugs) {
            await expect(feed.locator(`a[href="${prefix}/news/${slug}/"]`)).toHaveCount(1)
        }
        expect((await page.goto(`${prefix}/news/`))?.status()).toBe(200)
        const index = page.locator('[data-news-index]')
        for (const slug of slugs) {
            await expect(index.locator(`a[href="${prefix}/news/${slug}/"]`)).toHaveCount(1)
            expect((await page.request.get(`${prefix}/news/${slug}/`)).status()).toBe(200)
        }
        await expect(index.locator('a[href*="2026-season-preview"]')).toHaveCount(0)
        expect((await page.request.get(`${prefix}/news/2026-season-preview/`)).status()).toBe(404)
        const response = await page.request.get('/sitemap-0.xml')
        expect(response.ok()).toBe(true)
        const xml = await response.text()
        expect(xml).not.toContain('2026-season-preview')
        for (const slug of slugs) {
            expect(xml).toContain(`${prefix}/news/${slug}/</loc>`)
        }
    })

    test(`published news is searchable (${prefix || 'zh'})`, async ({ page }) => {
        await page.setViewportSize({ width: 1600, height: 900 })
        await page.goto(`${prefix}/`)
        await page.locator('site-search button[data-open-modal]').click()
        const input = page.locator('site-search .pagefind-ui__search-input')
        await expect(input).toBeVisible({ timeout: 30_000 })
        await input.fill(prefix ? 'Path Planning Methods Explained' : '路径规划算法详解')
        await expect(
            page.locator(`site-search a[href="${prefix}/news/path-planning/"]`)
        ).toBeVisible({ timeout: 20_000 })
    })
}
