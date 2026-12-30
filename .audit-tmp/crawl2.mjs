import { createRequire } from 'node:module'
import fs from 'node:fs'
const require = createRequire('/workspace/package.json')
const { chromium } = require('@playwright/test')

const exe = '/root/.cache/puppeteer/chrome/linux-160.0.8195.19/chrome-linux64/chrome'
const urls = fs
    .readFileSync('/workspace/.audit-tmp/sitemap-urls.txt', 'utf8')
    .trim()
    .split('\n')
    .map((u) => u.replace('https://huat-fsac.eu.org', 'http://127.0.0.1:8787'))

import { startPreviewServer } from '/workspace/.audit-tmp/server-helper.mjs'
const srv = await startPreviewServer(8787)
const browser = await chromium.launch({ executablePath: exe, args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'] })
const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    serviceWorkers: 'block',
})
const allInternalLinks = new Map()
const pageResults = []
const queue = [...urls]
const CJK = /[\u4e00-\u9fff]/

async function worker() {
    while (queue.length) {
        const url = queue.shift()
        const page = await context.newPage()
        const errors = []
        const failedReqs = []
        page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message.slice(0, 160)))
        page.on('console', (m) => {
            if (m.type() === 'error') errors.push('CONSOLE: ' + m.text().slice(0, 220))
        })
        page.on('response', (r) => {
            if (r.status() >= 400 && !r.url().includes('favicon') && !r.url().includes('unsplash'))
                failedReqs.push(`${r.status()} ${r.url().replace('http://127.0.0.1:8787', '')}`)
        })
        let status = 0
        try {
            const resp = await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 })
            status = resp ? resp.status() : 0
            await page.waitForTimeout(500)
            const info = await page.evaluate(() => {
                const links = [...document.querySelectorAll('a[href]')].map((a) => ({
                    href: a.href,
                    text: (a.textContent || '').trim().slice(0, 40),
                }))
                const imgs = [...document.querySelectorAll('img')]
                const badSrcEmpty = imgs.filter((i) => i.getAttribute('src') === '').length
                const brokenImgs = imgs
                    .filter((i) => i.getAttribute('src') && i.complete && i.naturalWidth === 0)
                    .map((i) => i.currentSrc || i.src)
                const ids = {}
                for (const el of document.querySelectorAll('[id]'))
                    ids[el.id] = (ids[el.id] || 0) + 1
                const dupIds = Object.entries(ids)
                    .filter(([, c]) => c > 1)
                    .map(([id]) => id)
                const h1s = [...document.querySelectorAll('h1')].map((h) =>
                    h.textContent.trim().slice(0, 50)
                )
                const crumbLinks = [...document.querySelectorAll('nav.breadcrumbs a')].map(
                    (a) => a.href
                )
                const crumbText = document.querySelector('nav.breadcrumbs')?.textContent || ''
                const loaders = [...document.querySelectorAll('#pageLoader')].map(
                    (l) => getComputedStyle(l).display
                )
                return {
                    title: document.title,
                    links,
                    crumbLinks,
                    crumbText,
                    badSrcEmpty,
                    brokenImgs,
                    dupIds,
                    h1s,
                    overflowX: document.documentElement.scrollWidth > window.innerWidth + 1,
                    headerH: Math.round(
                        document.querySelector('header.header')?.getBoundingClientRect().height || 0
                    ),
                    loaders,
                    hasUnsplash: document.documentElement.innerHTML.includes('images.unsplash.com'),
                }
            })
            const pagePath = decodeURIComponent(new URL(url).pathname)
            for (const l of info.links) {
                try {
                    const u = new URL(l.href)
                    if (
                        (u.hostname === '127.0.0.1' || u.hostname === 'huat-fsac.eu.org') &&
                        !u.hash
                    ) {
                        const norm = `http://127.0.0.1:8787${u.pathname}${u.search}`
                        if (!allInternalLinks.has(norm)) allInternalLinks.set(norm, [])
                        if (allInternalLinks.get(norm).length < 3)
                            allInternalLinks.get(norm).push(pagePath)
                    }
                } catch {}
            }
            pageResults.push({
                url: pagePath,
                status,
                errors,
                failedReqs,
                title: info.title,
                brokenImgs: info.brokenImgs,
                badSrcEmpty: info.badSrcEmpty,
                dupIds: info.dupIds,
                h1Count: info.h1s.length,
                h1s: info.h1s,
                overflowX: info.overflowX,
                headerH: info.headerH,
                crumbLinks: info.crumbLinks,
                crumbCJK:
                    pagePath.startsWith('/en/') && CJK.test(info.crumbText)
                        ? info.crumbText.replace(/\s+/g, ' ').slice(0, 120)
                        : null,
                hasUnsplash: info.hasUnsplash,
            })
        } catch (e) {
            pageResults.push({
                url,
                status,
                fatal: String(e.message).slice(0, 200),
                errors,
                failedReqs,
            })
        }
        await page.close()
    }
}
await Promise.all(Array.from({ length: 6 }, worker))

// Check internal link statuses
const uniqLinks = [...allInternalLinks.keys()]
const badLinks = {}
const linkQueue = [...uniqLinks]
async function linkWorker() {
    while (linkQueue.length) {
        const u = linkQueue.shift()
        try {
            const res = await context.request.get(u, { timeout: 10000, maxRedirects: 0 })
            if (res.status() >= 400)
                badLinks[new URL(u).pathname] = {
                    status: res.status(),
                    from: allInternalLinks.get(u),
                }
        } catch (e) {
            badLinks[new URL(u).pathname] = { status: 'ERR', from: allInternalLinks.get(u) }
        }
    }
}
await Promise.all(Array.from({ length: 10 }, linkWorker))

// Test 23 legacy MDX stub URLs in browser (full load)
const stubTargets = JSON.parse(fs.readFileSync('/workspace/.audit-tmp/stub-targets.json', 'utf8'))
const stubResults = []
const pStub = await context.newPage()
const stubFiles = (await import('node:child_process'))
    .execSync(`grep -rl "^title: Redirecting to" src/content/docs`)
    .toString()
    .trim()
    .split('\n')
for (const f of stubFiles) {
    const rawId = f.replace('src/content/docs/', '').replace(/\.mdx$/, '')
    const id = rawId
        .split('/')
        .map((seg) => seg.toLowerCase().replace(/\s+/g, '-').replace(/[+%]/g, ''))
        .join('/')
    const decodedStubPath = '/' + id + '/'
    const stubUrl =
        'http://127.0.0.1:8787' +
        decodeURIComponent(decodedStubPath).split('/').map(encodeURIComponent).join('/')
    const errs = []
    const fn = (e) => errs.push(e.message)
    pStub.on('pageerror', fn)
    try {
        await pStub.goto(stubUrl, { waitUntil: 'domcontentloaded', timeout: 12000 })
        await pStub.waitForTimeout(1500)
        const landedPath = decodeURIComponent(new URL(pStub.url()).pathname)
        stubResults.push({
            stub: decodedStubPath,
            landed: landedPath,
            changed: landedPath !== decodedStubPath,
            errs,
        })
    } catch (e) {
        stubResults.push({ stub: stubUrl, error: String(e.message).slice(0, 100), errs })
    }
    pStub.off('pageerror', fn)
}
await pStub.close()

console.log('=== CRAWL SUMMARY ===')
console.log('crawled:', pageResults.length)
console.log(
    'non-200:',
    JSON.stringify(
        pageResults.filter((p) => p.status !== 200).map((p) => [p.url, p.status, p.fatal])
    )
)
console.log(
    'errors count pages:',
    pageResults.filter((p) => p.errors.length || p.failedReqs.length).length
)
console.log(
    'error details:',
    JSON.stringify(
        pageResults
            .filter((p) => p.errors.length || p.failedReqs.length)
            .map((p) => ({
                url: p.url,
                errors: [...new Set(p.errors)].slice(0, 3),
                failed: [...new Set(p.failedReqs)].slice(0, 3),
            })),
        null,
        1
    )
)
console.log('bad internal links:', JSON.stringify(badLinks, null, 1))
console.log(
    'h1 != 1 pages:',
    JSON.stringify(pageResults.filter((p) => p.h1Count !== 1).map((p) => [p.url, p.h1Count]))
)
console.log(
    'overflowX pages:',
    JSON.stringify(pageResults.filter((p) => p.overflowX).map((p) => p.url))
)
console.log(
    'dupIds pages:',
    JSON.stringify(pageResults.filter((p) => p.dupIds.length).map((p) => [p.url, p.dupIds]))
)
console.log(
    'crumb CJK on /en/ pages:',
    JSON.stringify(pageResults.filter((p) => p.crumbCJK).map((p) => [p.url, p.crumbCJK]))
)
console.log('badSrcEmpty count pages:', pageResults.filter((p) => p.badSrcEmpty > 0).length)
console.log(
    'brokenImgs pages:',
    JSON.stringify(pageResults.filter((p) => p.brokenImgs.length).map((p) => [p.url, p.brokenImgs]))
)
console.log(
    'hasUnsplash pages:',
    JSON.stringify(pageResults.filter((p) => p.hasUnsplash).map((p) => p.url))
)
console.log(
    'stub did not redirect or had pageerrors:',
    JSON.stringify(
        stubResults.filter((s) => s.errs?.length || !s.changed),
        null,
        1
    )
)
console.log('sample stub results:', JSON.stringify(stubResults.slice(0, 3)))
fs.writeFileSync('/workspace/.audit-tmp/crawl2-results.json', JSON.stringify(pageResults, null, 2))
await browser.close()
await srv.stop()
