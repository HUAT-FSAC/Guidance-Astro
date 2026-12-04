/**
 * HUAT FSAC Service Worker
 * 区分内容哈希资产与稳定入口/可替换媒体，保证版本更新一致性与安全离线降级
 */

const CACHE_PREFIX = 'huat-fsac-'
const APP_CACHE = 'huat-fsac-v5'
const IMMUTABLE_CACHE = 'huat-fsac-immutable-v5'
const PAGEFIND_CACHE = 'huat-fsac-pagefind-v5'
const ACTIVE_CACHES = new Set([APP_CACHE, IMMUTABLE_CACHE, PAGEFIND_CACHE])
const OFFLINE_URL = '/offline.html'

// 仅预缓存静态壳与基础元数据；不预缓存带每请求 CSP nonce 的动态 SSR HTML（如 '/'）
const PRECACHE_ASSETS = [OFFLINE_URL, '/favicon.svg', '/manifest.json']

const HASHED_PAGEFIND_RE =
    /^\/pagefind\/(?:fragment\/[^/]+\.pf_fragment|index\/[^/]+\.pf_index|pagefind\.[^/]+\.pf_meta)$/

/**
 * 解析 Cache-Control 指令集合（小写）
 */
function parseCacheControlDirectives(headerValue) {
    if (!headerValue) {
        return new Set()
    }
    return new Set(
        headerValue
            .toLowerCase()
            .split(',')
            .map((part) => part.trim().split('=')[0].trim())
            .filter(Boolean)
    )
}

/**
 * 判断是否为带内容哈希的 Pagefind 分片/索引/元数据文件
 */
function isHashedPagefindChunk(pathname) {
    return HASHED_PAGEFIND_RE.test(pathname)
}

/**
 * 判断是否为内容寻址的不可变静态资源
 */
function isImmutableAsset(pathname) {
    return pathname.startsWith('/_astro/') || isHashedPagefindChunk(pathname)
}

/**
 * 判断响应是否允许进入持久化 CacheStorage
 * - 拒绝非 2xx 错误响应、error/opaque 响应、/sw.js
 * - 拒绝带 no-store 或 private 的响应（包含动态 SSR HTML）
 */
function shouldCacheResponse(request, response) {
    if (!response || !response.ok) {
        return false
    }

    if (response.type === 'error' || response.type === 'opaque') {
        return false
    }

    const pathname = new URL(request.url).pathname
    if (pathname === '/sw.js') {
        return false
    }

    const directives = parseCacheControlDirectives(response.headers.get('Cache-Control'))
    if (directives.has('no-store') || directives.has('private')) {
        return false
    }

    return true
}

/**
 * 判断是否应跳过 SW 拦截
 */
function shouldBypassRequest(request) {
    if (request.method !== 'GET') {
        return true
    }

    if (
        request.url.startsWith('chrome-extension://') ||
        request.url.includes('__vite') ||
        request.url.includes('hot-update') ||
        request.url.includes('livereload')
    ) {
        return true
    }

    try {
        const url = new URL(request.url)
        if (url.origin !== self.location.origin) {
            return true
        }
        if (url.pathname === '/sw.js') {
            return true
        }
        return false
    } catch {
        return true
    }
}

/**
 * 根据内容寻址属性确定缓存策略与目标缓存空间
 */
function classifyRequest(request) {
    const pathname = new URL(request.url).pathname

    if (request.mode === 'navigate') {
        return { strategy: 'NETWORK_FIRST_NAVIGATION', cacheName: APP_CACHE }
    }

    if (pathname.startsWith('/_astro/')) {
        return { strategy: 'CACHE_FIRST', cacheName: IMMUTABLE_CACHE }
    }

    if (pathname === '/pagefind/pagefind-entry.json') {
        return { strategy: 'PAGEFIND_ENTRY_REVALIDATE', cacheName: PAGEFIND_CACHE }
    }

    if (isHashedPagefindChunk(pathname)) {
        return { strategy: 'CACHE_FIRST', cacheName: PAGEFIND_CACHE }
    }

    if (pathname.startsWith('/pagefind/')) {
        return { strategy: 'NETWORK_FIRST_REVALIDATE', cacheName: PAGEFIND_CACHE }
    }

    return { strategy: 'NETWORK_FIRST_REVALIDATE', cacheName: APP_CACHE }
}

/**
 * 创建强制与服务端重验证的请求，避免浏览器 HTTP 缓存掩盖稳定 URL 的内容更新
 */
function createRevalidateRequest(request) {
    return new Request(request, { cache: 'no-cache' })
}

/**
 * 清理过期的 Pagefind 缓存条目（在 pagefind-entry.json 变更时调用）
 */
async function purgeStalePagefindCache(cache, keepPathname) {
    const keys = await cache.keys()
    await Promise.all(
        keys
            .filter((req) => new URL(req.url).pathname !== keepPathname)
            .map((req) => cache.delete(req))
    )
}

/**
 * 导航请求：网络优先；拒绝缓存 private/no-store 或错误 HTML；离线回退到 /offline.html
 */
async function networkFirstNavigation(request) {
    try {
        const networkResponse = await fetch(request)

        if (shouldCacheResponse(request, networkResponse)) {
            const cache = await caches.open(APP_CACHE)
            await cache.put(request, networkResponse.clone())
        }

        return networkResponse
    } catch {
        const appCache = await caches.open(APP_CACHE)
        const cachedPage = await appCache.match(request)
        if (cachedPage) {
            return cachedPage
        }

        const offlinePage = await appCache.match(OFFLINE_URL)
        if (offlinePage) {
            return offlinePage
        }

        return new Response('Offline', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        })
    }
}

/**
 * Pagefind 入口清单重验证：始终向服务端校验最新版本；
 * 若清单内容变化则清空旧版 Pagefind 分片缓存，防止跨版本混用索引与已删除片段。
 */
async function pagefindEntryRevalidate(request) {
    const cache = await caches.open(PAGEFIND_CACHE)
    try {
        const networkResponse = await fetch(createRevalidateRequest(request))

        if (networkResponse.ok) {
            if (shouldCacheResponse(request, networkResponse)) {
                const previousResponse = await cache.match(request)
                const [previousBody, nextBody] = await Promise.all([
                    previousResponse ? previousResponse.text() : Promise.resolve(null),
                    networkResponse.clone().text(),
                ])
                if (previousBody !== null && previousBody !== nextBody) {
                    await purgeStalePagefindCache(cache, '/pagefind/pagefind-entry.json')
                }
                await cache.put(request, networkResponse.clone())
            }
            return networkResponse
        }

        if (networkResponse.status === 404 || networkResponse.status === 410) {
            await purgeStalePagefindCache(cache, '')
        }

        return networkResponse
    } catch {
        const cachedResponse = await cache.match(request)
        if (cachedResponse) {
            return cachedResponse
        }

        return new Response('Search index unavailable offline', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        })
    }
}

/**
 * 稳定路径与可替换静态资源：强制重验证，联网时获取最新字节，离线时回退缓存；
 * 404/410 显式驱逐旧缓存，避免已删除资源继续返回陈旧副本。
 */
async function networkFirstRevalidate(request, cacheName) {
    const cache = await caches.open(cacheName)
    try {
        const networkResponse = await fetch(createRevalidateRequest(request))

        if (networkResponse.ok) {
            if (shouldCacheResponse(request, networkResponse)) {
                await cache.put(request, networkResponse.clone())
            }
            return networkResponse
        }

        if (networkResponse.status === 404 || networkResponse.status === 410) {
            await cache.delete(request)
        }

        return networkResponse
    } catch {
        const cachedResponse = await cache.match(request)
        if (cachedResponse) {
            return cachedResponse
        }

        return new Response('Network error occurred', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        })
    }
}

/**
 * 内容哈希资产：缓存优先；仅缓存合法 2xx 响应，不将错误响应写入缓存。
 * 当 revalidateOnMiss 为 true 时（如 Pagefind 哈希分片），SW 缓存未命中或被新清单驱逐后强制向服务端校验，
 * 避免已删除旧版本分片被浏览器 HTTP 磁盘缓存继续返回。
 */
async function cacheFirst(request, cacheName, revalidateOnMiss = false) {
    const cache = await caches.open(cacheName)
    const cachedResponse = await cache.match(request)
    if (cachedResponse) {
        return cachedResponse
    }

    try {
        const networkResponse = await fetch(
            revalidateOnMiss ? createRevalidateRequest(request) : request
        )

        if (shouldCacheResponse(request, networkResponse)) {
            await cache.put(request, networkResponse.clone())
        }

        return networkResponse
    } catch {
        return new Response('Network error occurred', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
        })
    }
}

/**
 * 仅清理本项目命名空间（huat-fsac-*）内的旧版本缓存，绝不删除同源下其他应用缓存
 */
async function cleanupProjectCaches() {
    const cacheNames = await caches.keys()
    await Promise.all(
        cacheNames
            .filter((name) => name.startsWith(CACHE_PREFIX) && !ACTIVE_CACHES.has(name))
            .map((name) => caches.delete(name))
    )
}

/**
 * 安装事件 - 预缓存离线回退与静态元数据
 */
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches
            .open(APP_CACHE)
            .then((cache) => cache.addAll(PRECACHE_ASSETS))
            .then(() => self.skipWaiting())
    )
})

/**
 * 激活事件 - 仅迁移并清理项目自有旧缓存
 */
self.addEventListener('activate', (event) => {
    event.waitUntil(cleanupProjectCaches().then(() => self.clients.claim()))
})

/**
 * 请求拦截
 */
self.addEventListener('fetch', (event) => {
    const { request } = event

    if (shouldBypassRequest(request)) {
        return
    }

    const { strategy, cacheName } = classifyRequest(request)

    event.respondWith(
        (async () => {
            switch (strategy) {
                case 'CACHE_FIRST':
                    return cacheFirst(request, cacheName, cacheName === PAGEFIND_CACHE)
                case 'PAGEFIND_ENTRY_REVALIDATE':
                    return pagefindEntryRevalidate(request)
                case 'NETWORK_FIRST_NAVIGATION':
                    return networkFirstNavigation(request)
                case 'NETWORK_FIRST_REVALIDATE':
                default:
                    return networkFirstRevalidate(request, cacheName)
            }
        })()
    )
})
