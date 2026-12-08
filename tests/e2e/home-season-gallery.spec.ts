import { expect, test } from '@playwright/test'

for (const { prefix, width } of [
    { prefix: '', width: 390 },
    { prefix: '/en', width: 1440 },
]) {
    test(`season and recruitment entry points: ${width}px ${prefix || 'zh'}`, async ({ page }) => {
        await page.setViewportSize({ width, height: 900 })
        await page.emulateMedia({ reducedMotion: 'reduce' })
        expect((await page.goto(`${prefix}/`))?.status()).toBe(200)

        await expect(page.locator('.hero-cta')).toHaveAttribute('href', `${prefix}/cars/`)
        await expect(page.locator('.hero-recruit')).toHaveAttribute('href', `${prefix}/join/`)
        await expect(
            page.locator('a[href*="showcase-dashboard"], a[href*="showcase-demos"]')
        ).toHaveCount(0)
        await expect(page.locator('[data-news-feed] a[href="#"]')).toHaveCount(0)

        const gallery = page.locator('[data-season-gallery]')
        const year = gallery.getByRole('tab', { name: '2025' })
        await expect(year).toHaveAttribute('aria-selected', 'true')
        await expect(gallery.getByRole('tabpanel')).toContainText('248 kg')
        await year.focus()
        await year.press('ArrowRight')
        const olderYear = gallery.getByRole('tab', { name: '2024' })
        await expect(olderYear).toBeFocused()
        await expect(olderYear).toHaveAttribute('aria-selected', 'true')
        await expect(gallery.getByRole('tabpanel').getByRole('img')).toHaveAttribute(
            'src',
            '/assets/2024-car.jpg'
        )
        await expect(gallery.getByRole('tabpanel')).not.toContainText(/255|210/)
        const galleryWidth = await gallery.getByRole('tabpanel').evaluate((panel) => ({
            contents: panel.scrollWidth,
            box: panel.clientWidth,
        }))
        expect(galleryWidth.contents).toBeLessThanOrEqual(galleryWidth.box + 1)

        await page.locator('.hero-recruit').click()
        await expect(page).toHaveURL(new RegExp(`${prefix}/join/$`))
        await expect(page.locator('main')).not.toContainText(
            /2025 招新进行中|2025 Recruiting|待运营发布/
        )
        await expect(page.locator('main a[href="mailto:fsac@huat.edu.cn"]')).toBeVisible()
    })
}
