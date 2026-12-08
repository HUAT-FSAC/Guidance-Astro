import { expect, test } from '@playwright/test'

const legacyPages = [
    { url: '/showcase-dashboard/', destination: '/cars/' },
    { url: '/en/showcase-dashboard/', destination: '/en/cars/' },
    { url: '/showcase-demos/', destination: '/docs-center/' },
] as const

for (const { url, destination } of legacyPages) {
    test(`retired lab destination ${url} redirects without rendering the demo`, async ({
        page,
    }) => {
        const response = await page.goto(url)
        expect(response?.status()).toBe(200)
        await expect(page).toHaveURL(new RegExp(`${destination}$`))
        await expect(
            page.locator('a[href*="showcase-dashboard"], a[href*="showcase-demos"]')
        ).toHaveCount(0)
        await expect(page.locator('main')).not.toContainText(
            /智能驾驶交互实验室|Autonomous Driving Lab/
        )
    })
}

test('public sitemap does not list retired interactive lab URLs', async ({ request }) => {
    const index = await request.get('/sitemap-index.xml')
    expect(index.ok()).toBeTruthy()
    const urls = [...(await index.text()).matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1])
    expect(urls.length).toBeGreaterThan(0)
    for (const url of urls) {
        const sitemap = await request.get(new URL(url).pathname)
        expect(sitemap.ok()).toBeTruthy()
        expect(await sitemap.text()).not.toMatch(/\/showcase-(dashboard|demos)\//)
    }
})
