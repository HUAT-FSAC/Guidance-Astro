import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

const slugs = ['2024-season-finale', 'new-car-development', 'path-planning']
const draftPaths = ['/news/2026-season-preview/', '/en/news/2026-season-preview/']
const probePath = '/news/publication-contract-probe/'

// Read the generated Pagefind bundle, not a mock or a truncated UI result list.
async function searchUrls(page: Page, query: string): Promise<string[]> {
    return page.evaluate(async (term) => {
        const modulePath = '/pagefind/pagefind.js'
        const pagefind = await import(modulePath)
        const response = await pagefind.search(term)
        type SearchResult = { data: () => Promise<{ url: string }> }
        const results: SearchResult[] = response.results
        const pages = await Promise.all(results.map((result) => result.data()))
        return pages.map((data) => new URL(data.url, location.origin).pathname)
    }, query)
}

for (const prefix of ['', '/en']) {
    test(`news routes and homepage are consistent (${prefix || 'zh'})`, async ({ page }) => {
        expect((await page.goto(`${prefix}/`))?.status()).toBe(200)
        const feed = page.locator('[data-news-feed]')
        await expect(feed).toHaveCount(1)
        await expect(feed.locator('a[href="#"]')).toHaveCount(0)
        await expect(feed.locator('a[href*="2026-season-preview"]')).toHaveCount(0)
        await expect(feed.locator(`a[href="${prefix}/news/"]`)).toHaveCount(1)
        for (const slug of slugs) {
            await expect(feed.locator(`a[href="${prefix}/news/${slug}/"]`)).toHaveCount(1)
        }
        expect((await page.goto(`${prefix}/news/`))?.status()).toBe(200)
        const index = page.locator('[data-news-index]')
        for (const slug of slugs) {
            await expect(index.locator(`a[href="${prefix}/news/${slug}/"]`)).toHaveCount(1)
            const url = `${prefix}/news/${slug}/`
            const article = await page.request.get(url, { maxRedirects: 0 })
            expect(article.status()).toBe(200)
            expect(await article.text()).toContain('data-pagefind-body')
        }
        await expect(index.locator('a[href*="2026-season-preview"]')).toHaveCount(0)
        const draftUrl = `${prefix}/news/2026-season-preview/`
        const draft = await page.request.get(draftUrl, { maxRedirects: 0 })
        expect(draft.status()).toBe(404)
        expect(await draft.text()).not.toContain('待车队确认：正式报名表单链接')
        const response = await page.request.get('/sitemap-0.xml')
        expect(response.ok()).toBe(true)
        const xml = await response.text()
        expect(xml).not.toContain('2026-season-preview')
        expect(xml).toContain(`${prefix}/news/</loc>`)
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
        const publishedUrl = `${prefix}/news/path-planning/`
        const match = page.locator(`site-search a[href="${publishedUrl}"]`)
        await expect(match).toBeVisible({ timeout: 20_000 })
        const positive = await searchUrls(page, prefix ? 'path planning' : '路径规划')
        expect(positive).toContain(`${prefix}/news/path-planning/`)
        // Search actual draft text in the same loaded index; an empty index fails above.
        const negative = await searchUrls(page, '宣讲与开放日')
        for (const url of draftPaths) {
            expect(positive).not.toContain(url)
            expect(negative).not.toContain(url)
        }
    })
}

test('content-only temporary published probe updates the entire site (#302)', async ({ page }) => {
    test.skip(process.env.NEWS_PUBLICATION_PROBE !== '1', 'Run the isolated build probe script')
    await page.goto('/')
    await expect(page.locator(`[data-news-feed] a[href="${probePath}"]`)).toHaveCount(1)
    await page.goto('/news/')
    await expect(page.locator(`[data-news-index] a[href="${probePath}"]`)).toHaveCount(1)
    expect((await page.request.get(probePath, { maxRedirects: 0 })).status()).toBe(200)
    expect(await searchUrls(page, '雥龘')).toContain(probePath)
    const sitemap = await page.request.get('/sitemap-0.xml')
    expect(sitemap.ok()).toBe(true)
    expect(await sitemap.text()).toContain(`${probePath}</loc>`)
    await page.goto('/en/')
    const englishFeed = page.locator('[data-news-feed]')
    await expect(englishFeed.locator('a[href*="publication-contract-probe"]')).toHaveCount(0)
})
