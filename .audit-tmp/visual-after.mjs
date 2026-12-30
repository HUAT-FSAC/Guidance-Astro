import { startPreviewServer } from '/workspace/.audit-tmp/server-helper.mjs'
import { createRequire } from 'node:module'
import fs from 'node:fs'

const require = createRequire('/workspace/package.json')
const { chromium } = require('@playwright/test')
fs.mkdirSync('/workspace/.audit-tmp/shots-after', { recursive: true })

const srv = await startPreviewServer(8787)
const browser = await chromium.launch({
    executablePath: '/root/.cache/puppeteer/chrome/linux-160.0.8195.19/chrome-linux64/chrome',
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
})

async function setTheme(page, theme) {
    await page.evaluate((t) => {
        localStorage.setItem('huat-color-scheme', t)
        localStorage.setItem('starlight-theme', t)
    }, theme)
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(1400)
}

try {
    for (const theme of ['dark', 'light']) {
        const ctx = await browser.newContext({
            viewport: { width: 1440, height: 900 },
            colorScheme: theme,
            serviceWorkers: 'block',
        })
        const page = await ctx.newPage()
        await page.goto(srv.url + '/', { waitUntil: 'domcontentloaded' })
        await setTheme(page, theme)
        await page.waitForTimeout(800)
        await page.screenshot({ path: `/workspace/.audit-tmp/shots-after/home-${theme}-hero.png` })

        const sections = [
            ['about', '#about-us-heading'],
            ['stats', '.stats-bar'],
            ['team', '.team-hero'],
            ['groups', '.groups-bg-section'],
            ['lab', '.showcase-entry'],
            ['seasons', '.seasons-section'],
            ['news', '.news-section'],
            ['sponsors', '.home-block:has(.sponsor-grid)'],
            ['ack', '.acknowledgement'],
        ]
        for (const [name, sel] of sections) {
            const loc = page.locator(sel).first()
            if (!(await loc.count())) continue
            await page.evaluate((s) => {
                const el = document.querySelector(s)
                const y = el.getBoundingClientRect().top + window.scrollY - 110
                window.scrollTo(0, Math.max(0, y))
            }, sel)
            await page.waitForTimeout(2100)
            await page.screenshot({
                path: `/workspace/.audit-tmp/shots-after/home-${theme}-${name}.png`,
            })
        }

        const statsText = await page.locator('.stat-item .value').allTextContents()
        console.log(`home ${theme} stats final:`, statsText)

        for (const [name, path] of [
            ['archive2025', '/archive/2025/'],
            ['archive-hub', '/archive/'],
            ['cars', '/cars/'],
            ['docs-center', '/docs-center/'],
            ['lab', '/en/showcase-dashboard/'],
            ['en-home', '/en/'],
        ]) {
            await page.goto(srv.url + path, { waitUntil: 'domcontentloaded' })
            await page.waitForTimeout(1200)
            await page.screenshot({
                path: `/workspace/.audit-tmp/shots-after/${name}-${theme}.png`,
            })
        }
        await ctx.close()
    }

    // Mobile screenshots
    const mctx = await browser.newContext({
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
        colorScheme: 'dark',
        serviceWorkers: 'block',
    })
    const mp = await mctx.newPage()
    await mp.goto(srv.url + '/', { waitUntil: 'domcontentloaded' })
    await setTheme(mp, 'dark')
    await mp.waitForTimeout(600)
    await mp.screenshot({ path: '/workspace/.audit-tmp/shots-after/mobile-home-dark.png' })
    await mp.click('[data-mobile-menu-button]')
    await mp.waitForTimeout(500)
    await mp.screenshot({ path: '/workspace/.audit-tmp/shots-after/mobile-drawer-open.png' })

    await mp.goto(srv.url + '/cars/', { waitUntil: 'domcontentloaded' })
    await mp.waitForTimeout(800)
    await mp.screenshot({ path: '/workspace/.audit-tmp/shots-after/mobile-cars.png' })
    await mctx.close()

    console.log('visual screenshots complete')
} finally {
    await browser.close()
    await srv.stop()
}
