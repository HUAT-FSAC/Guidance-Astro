import { createRequire } from 'node:module'
const require = createRequire('/workspace/package.json')
const { chromium } = require('@playwright/test')
const browser = await chromium.launch({
    executablePath: '/root/.cache/puppeteer/chrome/linux-160.0.8195.19/chrome-linux64/chrome',
    args: ['--no-sandbox'],
})

for (const theme of ['dark', 'light']) {
    const ctx = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        colorScheme: theme,
        serviceWorkers: 'block',
    })
    const page = await ctx.newPage()
    await page.goto('http://127.0.0.1:8787/', { waitUntil: 'domcontentloaded', timeout: 20000 })
    await page.evaluate((t) => {
        localStorage.setItem('huat-color-scheme', t)
        localStorage.setItem('starlight-theme', t)
    }, theme)
    await page.reload({ waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(1200)
    const d = await page.evaluate(() => {
        const rect = (sel) => {
            const el = document.querySelector(sel)
            if (!el) return null
            const r = el.getBoundingClientRect()
            return {
                top: Math.round(r.top),
                left: Math.round(r.left),
                w: Math.round(r.width),
                h: Math.round(r.height),
            }
        }
        const cs = (sel) => {
            const el = document.querySelector(sel)
            if (!el) return null
            const s = getComputedStyle(el)
            return {
                color: s.color,
                bg: s.backgroundColor,
                opacity: s.opacity,
                display: s.display,
                borderColor: s.borderColor,
            }
        }
        return {
            htmlTheme: document.documentElement.getAttribute('data-theme'),
            header: rect('header.header') || rect('.header'),
            hero: rect('.hero-v2'),
            heroCtaCs: cs('.hero-cta'),
            heroCtaTextCs: cs('.hero-cta-text'),
            themeSwitcher: rect('.theme-switcher'),
            sections: [...document.querySelectorAll('main section, main footer')].map((el, i) => {
                const r = el.getBoundingClientRect()
                const h = el.querySelector('h1,h2,h3')
                return {
                    i,
                    cls: el.className.slice(0, 40),
                    top: Math.round(r.top),
                    h: Math.round(r.height),
                    title: (h?.textContent || '').trim().slice(0, 24),
                    opacity: getComputedStyle(el).opacity,
                }
            }),
        }
    })
    console.log('=== HOME', theme, '===')
    console.log(JSON.stringify(d))
    await page.screenshot({ path: `/workspace/.audit-tmp/shots/home-${theme}-top.png` })
    await page.evaluate(async () => {
        const H = document.body.scrollHeight
        for (let y = 0; y < H; y += 350) {
            window.scrollTo(0, y)
            await new Promise((r) => setTimeout(r, 60))
        }
        window.scrollTo(0, 0)
        await new Promise((r) => setTimeout(r, 500))
    })
    await page.screenshot({
        path: `/workspace/.audit-tmp/shots/home-${theme}-full.png`,
        fullPage: true,
    })
    await ctx.close()
}

for (const p of ['/archive/2025/', '/docs-center/', '/team/']) {
    const ctx = await browser.newContext({
        viewport: { width: 1440, height: 900 },
        colorScheme: 'dark',
        serviceWorkers: 'block',
    })
    const page = await ctx.newPage()
    await page.goto('http://127.0.0.1:8787' + p, { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(1200)
    const f = await page.evaluate(() => {
        const boxes = (sel) =>
            [...document.querySelectorAll(sel)]
                .filter((el) => {
                    const cs = getComputedStyle(el)
                    const r = el.getBoundingClientRect()
                    return cs.visibility !== 'hidden' && cs.display !== 'none' && r.width > 0
                })
                .map((el) => {
                    const r = el.getBoundingClientRect()
                    const cs = getComputedStyle(el)
                    return {
                        sel: el.id || el.className.toString().slice(0, 25),
                        x: Math.round(r.x),
                        y: Math.round(r.y),
                        w: Math.round(r.width),
                        h: Math.round(r.height),
                        bg: cs.backgroundColor,
                        color: cs.color,
                        pos: cs.position,
                    }
                })
        return {
            fabs: boxes(
                '.doc-fab-group, .fab-btn, .theme-switcher, .theme-toggle, .back-to-top, .reading-progress'
            ),
            h1: [...document.querySelectorAll('h1')].map((h) => h.textContent.trim()),
        }
    })
    console.log('=== PAGE', p, JSON.stringify(f))
    await page.screenshot({
        path: `/workspace/.audit-tmp/shots/page-${p.replace(/\//g, '_')}-dark.png`,
    })
    await ctx.close()
}
await browser.close()
console.log('diag done')
