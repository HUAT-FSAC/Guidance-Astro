import { readFileSync } from 'node:fs'
import http from 'node:http'
import type { AddressInfo } from 'node:net'
import { resolve } from 'node:path'

import { expect, test } from '@playwright/test'

const SW_SOURCE = readFileSync(resolve(process.cwd(), 'public/sw.js'), 'utf8')
const OFFLINE_HTML = readFileSync(resolve(process.cwd(), 'public/offline.html'), 'utf8')

// 1x1 red PNG vs 1x1 blue PNG for deterministic byte-level replaceable image checks
const PNG_A = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
)
const PNG_B = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
)
const PNG_C = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
    'base64'
)

interface ReleaseState {
    release: 'A' | 'B' | 'C'
    astroHits: number
}

function createReleaseServer(
    state: ReleaseState
): Promise<{ server: http.Server; baseUrl: string }> {
    return new Promise((resolveServer) => {
        const server = http.createServer((req, res) => {
            const url = new URL(req.url || '/', 'http://127.0.0.1')
            const pathname = url.pathname

            if (pathname === '/sw.js') {
                res.writeHead(200, {
                    'Content-Type': 'application/javascript; charset=utf-8',
                    'Cache-Control': 'no-cache, no-store, must-revalidate',
                })
                res.end(SW_SOURCE)
                return
            }

            if (pathname === '/offline.html') {
                res.writeHead(200, {
                    'Content-Type': 'text/html; charset=utf-8',
                    'Cache-Control': 'public, max-age=0, must-revalidate',
                })
                res.end(OFFLINE_HTML)
                return
            }

            if (pathname === '/favicon.svg' || pathname === '/manifest.json') {
                res.writeHead(200, {
                    'Content-Type': pathname.endsWith('.json')
                        ? 'application/json'
                        : 'image/svg+xml',
                    'Cache-Control': 'public, max-age=0, must-revalidate',
                })
                res.end(pathname.endsWith('.json') ? '{"name":"HUAT"}' : '<svg></svg>')
                return
            }

            if (pathname === '/' || pathname === '/docs/') {
                res.writeHead(200, {
                    'Content-Type': 'text/html; charset=utf-8',
                    'Cache-Control': 'private, no-cache, must-revalidate',
                })
                res.end(
                    `<!doctype html><html><head><title>Release ${state.release}</title></head>` +
                        `<body><h1 id="release">${state.release}</h1>` +
                        `<img id="car" src="/assets/2025-car.jpg" alt="car" /></body></html>`
                )
                return
            }

            if (pathname === '/error-500') {
                res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
                res.end('server error')
                return
            }

            if (pathname === '/_astro/app.hash123.js') {
                state.astroHits++
                res.writeHead(200, {
                    'Content-Type': 'application/javascript; charset=utf-8',
                    'Cache-Control': 'public, max-age=31536000, immutable',
                })
                res.end('export const hashed = true;')
                return
            }

            if (pathname === '/assets/2025-car.jpg') {
                const payload =
                    state.release === 'A' ? PNG_A : state.release === 'B' ? PNG_B : PNG_C
                res.writeHead(200, {
                    'Content-Type': 'image/png',
                    'Cache-Control': 'public, max-age=0, must-revalidate',
                    ETag: `"car-${state.release}"`,
                })
                res.end(payload)
                return
            }

            if (pathname === '/pagefind/pagefind-entry.json') {
                const entry =
                    state.release === 'A'
                        ? {
                              version: 'A',
                              languages: {
                                  zh: {
                                      hash: 'zh_aaa111',
                                      fragments: {
                                          alpha: '/pagefind/fragment/zh_alpha_a1.pf_fragment',
                                          removed: '/pagefind/fragment/zh_removed_a1.pf_fragment',
                                      },
                                  },
                              },
                          }
                        : {
                              version: state.release,
                              languages: {
                                  zh: {
                                      hash: `zh_bbb222_${state.release}`,
                                      fragments: {
                                          beta: `/pagefind/fragment/zh_beta_${state.release}.pf_fragment`,
                                      },
                                  },
                              },
                          }
                res.writeHead(200, {
                    'Content-Type': 'application/json; charset=utf-8',
                    'Cache-Control': 'public, max-age=0, must-revalidate',
                    ETag: `"pf-${state.release}"`,
                })
                res.end(JSON.stringify(entry))
                return
            }

            if (pathname === '/pagefind/fragment/zh_alpha_a1.pf_fragment') {
                if (state.release === 'A') {
                    res.writeHead(200, {
                        'Content-Type': 'application/json',
                        'Cache-Control': 'public, max-age=31536000, immutable',
                    })
                    res.end(JSON.stringify({ url: '/docs/alpha/', excerpt: 'Build A alpha doc' }))
                    return
                }
                res.writeHead(404, { 'Content-Type': 'text/plain' })
                res.end('deleted in release B')
                return
            }

            if (pathname === '/pagefind/fragment/zh_removed_a1.pf_fragment') {
                if (state.release === 'A') {
                    res.writeHead(200, {
                        'Content-Type': 'application/json',
                        'Cache-Control': 'public, max-age=31536000, immutable',
                    })
                    res.end(JSON.stringify({ url: '/docs/removed/', excerpt: 'Only in release A' }))
                    return
                }
                res.writeHead(404, { 'Content-Type': 'text/plain' })
                res.end('deleted in release B')
                return
            }

            if (
                pathname === '/pagefind/fragment/zh_beta_B.pf_fragment' ||
                pathname === '/pagefind/fragment/zh_beta_C.pf_fragment'
            ) {
                res.writeHead(200, {
                    'Content-Type': 'application/json',
                    'Cache-Control': 'public, max-age=31536000, immutable',
                })
                res.end(
                    JSON.stringify({
                        url: '/docs/beta/',
                        excerpt: `Build ${state.release} beta doc`,
                    })
                )
                return
            }

            res.writeHead(404, { 'Content-Type': 'text/plain' })
            res.end('not found')
        })

        server.listen(0, '127.0.0.1', () => {
            const { port } = server.address() as AddressInfo
            resolveServer({ server, baseUrl: `http://127.0.0.1:${port}` })
        })
    })
}

test.use({ serviceWorkers: 'allow' })

test.describe('Service Worker cache freshness and migration (#304)', () => {
    test('updates Pagefind & replaceable media across A->B without clearing site data, preserves foreign caches, and supports offline fallback', async ({
        context,
        page,
    }) => {
        const state: ReleaseState = { release: 'A', astroHits: 0 }
        const { server, baseUrl } = await createReleaseServer(state)

        try {
            await page.goto(baseUrl, { waitUntil: 'networkidle' })

            // Pre-seed old project cache and an unrelated foreign cache before registering SW
            await page.evaluate(async () => {
                const oldProject = await caches.open('huat-fsac-v4')
                await oldProject.put('/legacy', new Response('stale-v4'))
                const foreign = await caches.open('unrelated-app-cache-v1')
                await foreign.put('/keep-me', new Response('foreign-intact'))
            })

            // Register real public/sw.js and verify active controller
            await page.evaluate(async () => {
                await navigator.serviceWorker.register('/sw.js')
                await navigator.serviceWorker.ready
                if (!navigator.serviceWorker.controller) {
                    await new Promise<void>((resolveCtrl) => {
                        navigator.serviceWorker.addEventListener(
                            'controllerchange',
                            () => resolveCtrl(),
                            { once: true }
                        )
                    })
                }
            })

            const controllerScript = await page.evaluate(
                () => navigator.serviceWorker.controller?.scriptURL ?? ''
            )
            expect(controllerScript).toContain('/sw.js')

            // Old project cache removed, foreign cache preserved
            const cachesAfterActivate = await page.evaluate(async () => {
                const names = await caches.keys()
                const foreignCache = await caches.open('unrelated-app-cache-v1')
                const foreignText = await (await foreignCache.match('/keep-me'))?.text()
                return { names, foreignText }
            })
            expect(cachesAfterActivate.names).not.toContain('huat-fsac-v4')
            expect(cachesAfterActivate.names).toContain('huat-fsac-v5')
            expect(cachesAfterActivate.names).toContain('unrelated-app-cache-v1')
            expect(cachesAfterActivate.foreignText).toBe('foreign-intact')

            // Load release A: Pagefind entry + fragments + replaceable image + hashed asset + error + private HTML
            const phaseA = await page.evaluate(async () => {
                const entry = await (await fetch('/pagefind/pagefind-entry.json')).json()
                const removedFrag = await (await fetch(entry.languages.zh.fragments.removed)).json()
                const imgBuf = Array.from(
                    new Uint8Array(await (await fetch('/assets/2025-car.jpg')).arrayBuffer())
                )
                const astro1 = await (await fetch('/_astro/app.hash123.js')).text()
                const astro2 = await (await fetch('/_astro/app.hash123.js')).text()
                const err500 = await fetch('/error-500')
                return {
                    version: entry.version,
                    removedExcerpt: removedFrag.excerpt,
                    imgBuf,
                    astro1,
                    astro2,
                    errStatus: err500.status,
                }
            })
            expect(phaseA.version).toBe('A')
            expect(phaseA.removedExcerpt).toBe('Only in release A')
            expect(Buffer.from(phaseA.imgBuf).equals(PNG_A)).toBe(true)
            expect(state.astroHits).toBe(1) // Hashed /_astro/* served cache-first on second fetch
            expect(phaseA.errStatus).toBe(500)

            // Verify private SSR HTML & 500 error did not enter persistent CacheStorage
            const forbiddenCached = await page.evaluate(async () => ({
                rootCached: Boolean(await caches.match('/')),
                errorCached: Boolean(await caches.match('/error-500')),
            }))
            expect(forbiddenCached.rootCached).toBe(false)
            expect(forbiddenCached.errorCached).toBe(false)

            // Switch server from release A to release B WITHOUT clearing site data
            state.release = 'B'

            const phaseB = await page.evaluate(async () => {
                const entry = await (await fetch('/pagefind/pagefind-entry.json')).json()
                const betaFrag = await (await fetch(entry.languages.zh.fragments.beta)).json()
                const removedStatus = (await fetch('/pagefind/fragment/zh_removed_a1.pf_fragment'))
                    .status
                const imgBuf = Array.from(
                    new Uint8Array(await (await fetch('/assets/2025-car.jpg')).arrayBuffer())
                )
                const pagefindCache = await caches.open('huat-fsac-pagefind-v5')
                const staleRemovedCached = Boolean(
                    await pagefindCache.match('/pagefind/fragment/zh_removed_a1.pf_fragment')
                )
                return {
                    version: entry.version,
                    hasRemovedKey: 'removed' in entry.languages.zh.fragments,
                    betaExcerpt: betaFrag.excerpt,
                    removedStatus,
                    staleRemovedCached,
                    imgBuf,
                }
            })

            expect(phaseB.version).toBe('B')
            expect(phaseB.hasRemovedKey).toBe(false)
            expect(phaseB.betaExcerpt).toBe('Build B beta doc')
            expect(phaseB.removedStatus).toBe(404)
            expect(phaseB.staleRemovedCached).toBe(false)
            expect(Buffer.from(phaseB.imgBuf).equals(PNG_B)).toBe(true)

            // Go offline: navigation falls back to /offline.html, cached asset still available
            await context.setOffline(true)
            await page.goto(`${baseUrl}/docs/`, { waitUntil: 'domcontentloaded' })
            const offlineContent = await page.content()
            expect(offlineContent).toContain('离线')

            // Reconnect and switch server to C: verify immediate refresh + foreign cache still intact.
            // Close the offline page first so its pending navigation cannot interrupt this check;
            // caches and the service worker are shared by the whole browser context.
            state.release = 'C'
            await context.setOffline(false)
            await page.close()
            const onlinePage = await context.newPage()
            await onlinePage.goto(`${baseUrl}/`, { waitUntil: 'networkidle' })
            await expect(onlinePage.locator('#release')).toHaveText('C')

            const phaseC = await onlinePage.evaluate(async () => {
                const imgBuf = Array.from(
                    new Uint8Array(await (await fetch('/assets/2025-car.jpg')).arrayBuffer())
                )
                const foreignCache = await caches.open('unrelated-app-cache-v1')
                const foreignText = await (await foreignCache.match('/keep-me'))?.text()
                return { imgBuf, foreignText }
            })
            expect(Buffer.from(phaseC.imgBuf).equals(PNG_C)).toBe(true)
            expect(phaseC.foreignText).toBe('foreign-intact')
        } finally {
            await context.setOffline(false)
            await new Promise<void>((resolveClose) => server.close(() => resolveClose()))
        }
    })
})
