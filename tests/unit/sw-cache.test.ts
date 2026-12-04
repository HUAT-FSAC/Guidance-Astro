import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import vm from 'node:vm'
import { describe, expect, it, vi } from 'vitest'

const SW_SOURCE = readFileSync(resolve(process.cwd(), 'public/sw.js'), 'utf8')

interface MockCache {
    match(req: Request | string): Promise<Response | undefined>
    put(req: Request | string, res: Response): Promise<void>
    delete(req: Request | string): Promise<boolean>
    addAll(urls: string[]): Promise<void>
    keys(): Promise<Request[]>
}

function createSwHarness(
    fetchImpl: (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>
) {
    const store = new Map<string, Map<string, Response>>()
    const listeners = new Map<string, Array<(event: unknown) => void>>()
    const origin = 'https://huat-fsac.eu.org'

    function normalizeKey(req: Request | string): string {
        const raw = typeof req === 'string' ? req : req.url
        return new URL(raw, origin).href
    }

    const caches = {
        async open(name: string): Promise<MockCache> {
            let bucket = store.get(name)
            if (!bucket) {
                bucket = new Map()
                store.set(name, bucket)
            }
            return {
                async match(req: Request | string) {
                    const hit = bucket!.get(normalizeKey(req))
                    return hit ? hit.clone() : undefined
                },
                async put(req: Request | string, res: Response) {
                    bucket!.set(normalizeKey(req), res.clone())
                },
                async delete(req: Request | string) {
                    return bucket!.delete(normalizeKey(req))
                },
                async addAll(urls: string[]) {
                    for (const url of urls) {
                        const res = await fetchImpl(new Request(new URL(url, origin)))
                        if (!res.ok) throw new Error(`Precache failed for ${url}`)
                        bucket!.set(normalizeKey(url), res.clone())
                    }
                },
                async keys() {
                    return [...bucket!.keys()].map((url) => new Request(url))
                },
            }
        },
        async keys() {
            return [...store.keys()]
        },
        async delete(name: string) {
            return store.delete(name)
        },
        async match(req: Request | string) {
            const key = normalizeKey(req)
            for (const bucket of store.values()) {
                const hit = bucket.get(key)
                if (hit) return hit.clone()
            }
            return undefined
        },
    }

    const fetchSpy = vi.fn(fetchImpl)
    const skipWaiting = vi.fn(async () => undefined)
    const claim = vi.fn(async () => undefined)

    const selfObj: Record<string, unknown> = {
        location: new URL(`${origin}/sw.js`),
        skipWaiting,
        clients: { claim },
        addEventListener(type: string, handler: (event: unknown) => void) {
            const list = listeners.get(type) ?? []
            list.push(handler)
            listeners.set(type, list)
        },
    }

    const context = vm.createContext({
        self: selfObj,
        caches,
        fetch: fetchSpy,
        Request,
        Response,
        Headers,
        URL,
        Promise,
        Set,
        console,
    })

    vm.runInContext(SW_SOURCE, context, { filename: 'public/sw.js' })

    async function dispatchLifecycle(type: 'install' | 'activate') {
        const waits: Promise<unknown>[] = []
        for (const handler of listeners.get(type) ?? []) {
            handler({
                waitUntil(promise: Promise<unknown>) {
                    waits.push(promise)
                },
            })
        }
        await Promise.all(waits)
    }

    async function dispatchFetch(request: Request): Promise<Response | null> {
        let resultPromise: Promise<Response> | null = null
        for (const handler of listeners.get('fetch') ?? []) {
            handler({
                request,
                respondWith(promise: Promise<Response>) {
                    resultPromise = promise
                },
            })
        }
        return resultPromise ? await resultPromise : null
    }

    return {
        origin,
        store,
        caches,
        fetchSpy,
        skipWaiting,
        claim,
        dispatchLifecycle,
        dispatchFetch,
    }
}

describe('public/sw.js cache freshness and migration', () => {
    it('migrates only huat-fsac-* caches on activate and preserves foreign caches', async () => {
        const harness = createSwHarness(async () => new Response('ok', { status: 200 }))
        const oldCache = await harness.caches.open('huat-fsac-v4')
        await oldCache.put('/assets/old.jpg', new Response('old'))
        const foreignCache = await harness.caches.open('third-party-cache-v1')
        await foreignCache.put('/foreign', new Response('keep-me'))

        await harness.dispatchLifecycle('install')
        await harness.dispatchLifecycle('activate')

        const cacheNames = await harness.caches.keys()
        expect(cacheNames).not.toContain('huat-fsac-v4')
        expect(cacheNames).toContain('huat-fsac-v5')
        expect(cacheNames).toContain('third-party-cache-v1')
        expect(await (await foreignCache.match('/foreign'))?.text()).toBe('keep-me')
        expect(harness.skipWaiting).toHaveBeenCalledTimes(1)
        expect(harness.claim).toHaveBeenCalledTimes(1)
    })

    it('revalidates Pagefind entry and purges stale A fragments when switching from build A to B', async () => {
        let version: 'A' | 'B' = 'A'
        const harness = createSwHarness(async (input) => {
            const req = input instanceof Request ? input : new Request(input)
            const pathname = new URL(req.url).pathname
            if (pathname === '/pagefind/pagefind-entry.json') {
                return new Response(
                    JSON.stringify({ version, fragment: version === 'A' ? 'a111' : 'b222' }),
                    {
                        status: 200,
                        headers: {
                            'Content-Type': 'application/json',
                            'Cache-Control': 'public, max-age=0, must-revalidate',
                        },
                    }
                )
            }
            if (pathname === '/pagefind/fragment/zh_a111.pf_fragment') {
                return version === 'A'
                    ? new Response('fragment-A-content', { status: 200 })
                    : new Response('Not Found', { status: 404 })
            }
            if (pathname === '/pagefind/fragment/zh_b222.pf_fragment') {
                return new Response('fragment-B-content', { status: 200 })
            }
            return new Response('ok', { status: 200 })
        })

        // Version A load
        const entryA = await harness.dispatchFetch(
            new Request(`${harness.origin}/pagefind/pagefind-entry.json`)
        )
        expect(await entryA?.text()).toContain('"version":"A"')

        const fragA = await harness.dispatchFetch(
            new Request(`${harness.origin}/pagefind/fragment/zh_a111.pf_fragment`)
        )
        expect(await fragA?.text()).toBe('fragment-A-content')

        // Switch server to Version B without clearing caches
        version = 'B'
        const entryB = await harness.dispatchFetch(
            new Request(`${harness.origin}/pagefind/pagefind-entry.json`)
        )
        expect(await entryB?.text()).toContain('"version":"B"')

        // Old A fragment must be evicted from PAGEFIND_CACHE; requesting it hits network 404
        const pagefindCache = await harness.caches.open('huat-fsac-pagefind-v5')
        expect(await pagefindCache.match('/pagefind/fragment/zh_a111.pf_fragment')).toBeUndefined()

        const deletedFragA = await harness.dispatchFetch(
            new Request(`${harness.origin}/pagefind/fragment/zh_a111.pf_fragment`)
        )
        expect(deletedFragA?.status).toBe(404)

        const fragB = await harness.dispatchFetch(
            new Request(`${harness.origin}/pagefind/fragment/zh_b222.pf_fragment`)
        )
        expect(await fragB?.text()).toBe('fragment-B-content')
    })

    it('revalidates replaceable media at stable URLs, keeps /_astro/* cache-first, and never caches private HTML or 500 errors', async () => {
        let imageBytes = 'image-bytes-A'
        let astroFetchCount = 0
        let offline = false

        const harness = createSwHarness(async (input) => {
            if (offline) {
                throw new TypeError('Failed to fetch')
            }
            const req = input instanceof Request ? input : new Request(input)
            const pathname = new URL(req.url).pathname
            if (
                pathname === '/offline.html' ||
                pathname === '/favicon.svg' ||
                pathname === '/manifest.json'
            ) {
                return new Response(`static:${pathname}`, {
                    status: 200,
                    headers: { 'Cache-Control': 'public, max-age=0, must-revalidate' },
                })
            }
            if (pathname === '/assets/2025-car.jpg') {
                expect(req.cache).toBe('no-cache')
                return new Response(imageBytes, {
                    status: 200,
                    headers: {
                        'Content-Type': 'image/jpeg',
                        'Cache-Control': 'public, max-age=0, must-revalidate',
                    },
                })
            }
            if (pathname === '/_astro/app.hash123.js') {
                astroFetchCount++
                return new Response('console.log("immutable")', {
                    status: 200,
                    headers: { 'Cache-Control': 'public, max-age=31536000, immutable' },
                })
            }
            if (pathname === '/docs/') {
                return new Response('<html>private ssr</html>', {
                    status: 200,
                    headers: {
                        'Content-Type': 'text/html',
                        'Cache-Control': 'private, no-cache, must-revalidate',
                    },
                })
            }
            if (pathname === '/broken') {
                return new Response('Internal Server Error', { status: 500 })
            }
            return new Response('Not Found', { status: 404 })
        })

        await harness.dispatchLifecycle('install')
        await harness.dispatchLifecycle('activate')

        // Replaceable media A -> B
        const imgA = await harness.dispatchFetch(
            new Request(`${harness.origin}/assets/2025-car.jpg`)
        )
        expect(await imgA?.text()).toBe('image-bytes-A')

        imageBytes = 'image-bytes-B'
        const imgB = await harness.dispatchFetch(
            new Request(`${harness.origin}/assets/2025-car.jpg`)
        )
        expect(await imgB?.text()).toBe('image-bytes-B')

        // Immutable /_astro/* stays cache-first
        const js1 = await harness.dispatchFetch(
            new Request(`${harness.origin}/_astro/app.hash123.js`)
        )
        const js2 = await harness.dispatchFetch(
            new Request(`${harness.origin}/_astro/app.hash123.js`)
        )
        expect(await js1?.text()).toBe('console.log("immutable")')
        expect(await js2?.text()).toBe('console.log("immutable")')
        expect(astroFetchCount).toBe(1)

        // Private SSR HTML and 500 error responses must NOT enter persistent cache
        const navReq = new Request(`${harness.origin}/docs/`)
        Object.defineProperty(navReq, 'mode', { value: 'navigate' })
        const navRes = await harness.dispatchFetch(navReq)
        expect(navRes?.status).toBe(200)
        expect(await harness.caches.match(navReq)).toBeUndefined()

        const errRes = await harness.dispatchFetch(new Request(`${harness.origin}/broken`))
        expect(errRes?.status).toBe(500)
        expect(await harness.caches.match(`${harness.origin}/broken`)).toBeUndefined()

        // Offline navigation falls back to /offline.html; cached media still resolves offline
        offline = true
        const offlineNavReq = new Request(`${harness.origin}/docs/`)
        Object.defineProperty(offlineNavReq, 'mode', { value: 'navigate' })
        const offlineNavRes = await harness.dispatchFetch(offlineNavReq)
        expect(offlineNavRes?.status).toBe(200)
        expect(await offlineNavRes?.text()).toBe('static:/offline.html')

        const offlineImg = await harness.dispatchFetch(
            new Request(`${harness.origin}/assets/2025-car.jpg`)
        )
        expect(await offlineImg?.text()).toBe('image-bytes-B')

        // Reconnect immediately refreshes replaceable media to C
        offline = false
        imageBytes = 'image-bytes-C'
        const imgC = await harness.dispatchFetch(
            new Request(`${harness.origin}/assets/2025-car.jpg`)
        )
        expect(await imgC?.text()).toBe('image-bytes-C')
    })

    it('bypasses /sw.js and cross-origin requests', async () => {
        const harness = createSwHarness(async () => new Response('ok'))
        expect(await harness.dispatchFetch(new Request(`${harness.origin}/sw.js`))).toBeNull()
        expect(await harness.dispatchFetch(new Request('https://example.com/image.png'))).toBeNull()
    })
})
