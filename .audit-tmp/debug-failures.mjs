import { startPreviewServer } from '/workspace/.audit-tmp/server-helper.mjs'
import { createRequire } from 'node:module'
const require = createRequire('/workspace/package.json')
const { chromium } = require('@playwright/test')
const srv = await startPreviewServer(8787)
const browser = await chromium.launch({
    executablePath: '/root/.cache/puppeteer/chrome/linux-160.0.8195.19/chrome-linux64/chrome',
    args: ['--no-sandbox'],
})

try {
    // A. search-recovery js case
    {
        const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
        const attempts = []
        await page.route(/\/pagefind\/pagefind-ui\.(?:js|css)$/, async (route) => {
            const path = new URL(route.request().url()).pathname
            attempts.push(path)
            if (path.endsWith('.js') && attempts.filter((p) => p === path).length === 1)
                await route.abort('internetdisconnected')
            else await route.continue()
        })
        page.on('console', (m) =>
            console.log('[recovery console]', m.type(), m.text().slice(0, 160))
        )
        await page.goto(srv.url + '/')
        await page.evaluate(() => Reflect.set(window, 'searchRecoveryDocument', document))
        await page.keyboard.press('Control+K')
        await page.waitForTimeout(3000)
        console.log(
            'A recovery state:',
            await page.evaluate(() => ({
                siteSearchCount: document.querySelectorAll('site-search').length,
                recoveryHTML: document.querySelector('[data-search-recovery]')?.outerHTML,
                recoveryParentHidden: document.querySelector('[data-search-recovery]')?.hidden,
                hasInput: !!document.querySelector('.pagefind-ui__search-input'),
                alertByRoleText: [...document.querySelectorAll('[role="alert"]')].map((e) => ({
                    text: e.textContent,
                    visible: !!(e.offsetWidth || e.offsetHeight),
                    hiddenAncestor: !!e.closest('[hidden]'),
                })),
                dialogOpen: document.querySelector('site-search dialog')?.open,
                activeTag: document.activeElement?.tagName,
            })),
            'attempts:',
            attempts
        )
        await page.close()
    }

    // B. narrow search input focus on '/'
    {
        const ctx = await browser.newContext({ viewport: { width: 375, height: 667 } })
        const page = await ctx.newPage()
        await page.goto(srv.url + '/')
        const btn = page.locator('site-search button[data-open-modal]')
        await page.waitForTimeout(100)
        console.log(
            'B btn visible/box before idle:',
            await btn.isVisible(),
            await btn.boundingBox()
        )
        await btn.click()
        await page.waitForTimeout(2000)
        console.log(
            'B focus after 2s:',
            await page.evaluate(() => ({
                activeTag: document.activeElement?.tagName,
                activeCls: document.activeElement?.className,
                dialogOpen: document.querySelector('site-search dialog')?.open,
                inputExists: !!document.querySelector('.pagefind-ui__search-input'),
                recoveryHidden: document.querySelector('[data-search-recovery]')?.hidden,
                siteSearchCount: document.querySelectorAll('site-search').length,
            }))
        )
        await ctx.close()
    }

    // C. docs mobile 375 search button box vs sidebar menu button box
    {
        const ctx = await browser.newContext({ viewport: { width: 375, height: 667 } })
        const page = await ctx.newPage()
        await page.goto(srv.url + '/archive/2024/2024-learning-roadmap/')
        await page.waitForTimeout(800)
        console.log(
            'C docs 375 boxes:',
            await page.evaluate(() => {
                const box = (s) => {
                    const e = document.querySelector(s)
                    if (!e) return null
                    const r = e.getBoundingClientRect()
                    return {
                        x: Math.round(r.x),
                        y: Math.round(r.y),
                        w: Math.round(r.width),
                        h: Math.round(r.height),
                        pos: getComputedStyle(e).position,
                    }
                }
                return {
                    search: box('site-search button[data-open-modal]'),
                    menuBtn: box('starlight-menu-button button'),
                    menuHost: box('starlight-menu-button'),
                    sidebar: box('nav.sidebar'),
                }
            })
        )
        await ctx.close()
    }

    // D. reading progress docs-features steps trace
    {
        const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 } })
        const page = await ctx.newPage()
        await page.addInitScript(() => {
            window.__events = []
            for (const ev of [
                'astro:before-preparation',
                'astro:after-preparation',
                'astro:before-swap',
                'astro:after-swap',
                'astro:page-load',
            ]) {
                document.addEventListener(ev, () =>
                    window.__events.push(
                        `${ev} @${Math.round(performance.now())} path=${location.pathname} hasFill=${!!document.getElementById('readingProgressFill')}`
                    )
                )
            }
        })
        await page.goto(srv.url + '/labs/')
        await page.waitForSelector('#readingProgressFill')
        await page.goto(srv.url + '/')
        await page.waitForSelector('.hero-cta')
        await page.evaluate(() => {
            const a = document.createElement('a')
            a.href = '/labs/'
            document.body.appendChild(a)
            a.click()
        })
        await page.waitForURL('**/labs/')
        const urlAtResolve = page.url()
        await page.evaluate(() => window.scrollTo(0, 1000))
        await page.waitForTimeout(1500)
        console.log(
            'D urlAtResolve:',
            urlAtResolve,
            'state after 1.5s:',
            await page.evaluate(() => ({
                path: location.pathname,
                scrollY: window.scrollY,
                docH: document.documentElement.scrollHeight,
                width: document.getElementById('readingProgressFill')?.style.width,
                pct: document.getElementById('progressPercent')?.textContent,
                events: window.__events,
            }))
        )
        await ctx.close()
    }
} finally {
    await browser.close()
    await srv.stop()
}
