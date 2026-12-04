/**
 * 安全配置
 * 定义 Content Security Policy 和安全头部
 */

export interface SecurityHeader {
    name: string
    value: string
}

/**
 * 生成 CSP nonce（用于内联脚本）
 * 在 Workers 环境中每次请求生成新的 nonce
 * 静态构建时使用固定 nonce（通过构建时注入）
 */
export function generateNonce(): string {
    const array = new Uint8Array(16)
    crypto.getRandomValues(array)
    // base64url without padding (22 chars for 16 bytes), OWASP ≥128-bit
    const bin = Array.from(array, (b) => String.fromCharCode(b)).join('')
    if (typeof btoa === 'function') {
        return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
    }
    // Node fallback (Vitest jsdom may lack btoa in some envs)
    return Buffer.from(bin, 'binary').toString('base64url')
}

/**
 * 获取基础 CSP 指令
 * 支持传入 nonce 来允许特定的内联脚本
 * 静态部署时要求必须提供 nonce（通过构建时注入）
 */
export function getCSPDirectives(nonce?: string) {
    const scriptSrc = ["'self'", 'https://cloud.umami.is']

    // 必须有 nonce 才允许内联脚本
    if (nonce) {
        scriptSrc.push(`'nonce-${nonce}'`)
    } else {
        // 静态部署无 nonce 时拒绝内联脚本
        // 开发环境通过 dev toolbar 注入 nonce
    }

    return {
        'default-src': ["'self'"],
        'script-src': scriptSrc,
        // 字体已自托管至 /fonts/（@fontsource），移除 Google Fonts 外链，消除大陆网络 RTT 与 CSP 白名单
        'style-src': ["'self'", "'unsafe-inline'"],
        'font-src': ["'self'", 'data:'],
        'img-src': ["'self'", 'data:', 'https:', 'blob:'],
        'media-src': ["'self'", 'data:', 'https:'],
        // BilibiliVideo.astro 嵌入 //player.bilibili.com（archive 文档多处在用），必须放行，
        // 否则生产环境 frame-src 违规直接白屏。YouTube/Vimeo 保留（历史兼容）。
        'frame-src': [
            "'self'",
            'https://www.youtube.com',
            'https://player.vimeo.com',
            'https://player.bilibili.com',
        ],
        'connect-src': ["'self'", 'https://cloud.umami.is', 'https://*.umami.is'],
        'worker-src': ["'self'", 'blob:'],
        'manifest-src': ["'self'"],
        'base-uri': ["'self'"],
        'form-action': ["'self'"],
        'object-src': ["'none'"],
        'frame-ancestors': ["'self'"],
        // 不升级不安全请求（允许 HTTP 开发环境，生产建议启用）
        // 结论（2026-09 #104）：保持关闭。生产经 Cloudflare 全站 HTTPS + HSTS preload
        // 已强制加密；开启会把 http://localhost（含 ws 热更新）升级为 https 从而破坏
        // 本地开发。如未来 dev 全切 HTTPS 再重议。
        // 'upgrade-insecure-requests': [],
    }
}

/**
 * 生成 CSP 字符串
 */
export function generateCSP(nonce?: string): string {
    const directives = getCSPDirectives(nonce)
    const parts: string[] = []

    for (const [directive, values] of Object.entries(directives)) {
        if (values.length > 0) {
            parts.push(`${directive} ${values.join(' ')}`)
        }
    }

    return parts.join('; ')
}

export const securityHeaders: SecurityHeader[] = [
    {
        name: 'Content-Security-Policy',
        value: generateCSP(), // 默认 CSP，生产环境建议传入 nonce
    },
    {
        name: 'X-Content-Type-Options',
        value: 'nosniff',
    },
    // 注（2026-09 #104）：已删除 X-Frame-Options: SAMEORIGIN。
    // frame-ancestors 'self'（CSP）是现行标准且更强；双头并存属冗余，
    // 现代浏览器以 frame-ancestors 为准，旧头只增字节不增安全。
    {
        name: 'Referrer-Policy',
        value: 'strict-origin-when-cross-origin',
    },
    {
        name: 'Permissions-Policy',
        value: ['accelerometer=()', 'gyroscope=()', 'magnetometer=()', 'payment=()', 'usb=()'].join(
            ', '
        ),
    },
    {
        name: 'Cross-Origin-Opener-Policy',
        value: 'same-origin',
    },
    // 结论（2026-09 #104）：COOP/CORP same-origin 与视频嵌入可共存，无需改动。
    // 依据：iframe 嵌入由本站 CSP frame-src + frame-ancestors 管控；
    // COOP 只隔离顶层文档与跨源弹窗的浏览上下文（含 window.open，不含 iframe）；
    // CORP 约束的是“别人能否嵌入我们的响应”，不约束“我们嵌入别人的播放器”
    //（播放器响应的 CORP 由 B 站/YouTube 自己下发）。BilibiliVideo 实测见 frame-src。
    {
        name: 'Cross-Origin-Resource-Policy',
        value: 'same-origin',
    },
    {
        name: 'Strict-Transport-Security',
        value: 'max-age=31536000; includeSubDomains; preload',
    },
]

const CACHE_CONTROL_DEFAULT = 'public, max-age=3600, must-revalidate' // 1小时
const CACHE_CONTROL_IMMUTABLE = 'public, max-age=31536000, immutable' // 1年，仅用于真正内容哈希的 /_astro 与 Pagefind 分片
const CACHE_CONTROL_REVALIDATE = 'public, max-age=0, must-revalidate' // 稳定入口与可替换媒体每次重验证（ETag / 304）
const CACHE_CONTROL_SERVICE_WORKER = 'no-cache, no-store, must-revalidate'
const CACHE_CONTROL_STATIC = 'public, max-age=604800, must-revalidate' // 7天
// 图片与 /assets/* 路径未带内容哈希，需通过 max-age=0, must-revalidate 保证同 URL 替换后立即重验证
const CACHE_CONTROL_IMAGES = CACHE_CONTROL_REVALIDATE
const CACHE_CONTROL_FONTS = 'public, max-age=31536000, immutable' // 1年，字体文件

const HASHED_PAGEFIND_ASSET_RE =
    /^\/pagefind\/(?:fragment\/[^/]+\.pf_fragment|index\/[^/]+\.pf_index|pagefind\.[^/]+\.pf_meta)$/

export function isHashedPagefindAsset(pathname: string): boolean {
    return HASHED_PAGEFIND_ASSET_RE.test(pathname)
}

function withHeaders(response: Response, apply: (headers: Headers) => void): Response {
    const headers = new Headers(response.headers)
    apply(headers)

    return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers,
    })
}

export function isCSPValid(csp: string): boolean {
    if (csp.includes('script-src *') || csp.includes('script-src-elem *')) {
        return false
    }

    if (csp.includes('style-src *') || csp.includes('style-src-elem *')) {
        return false
    }

    // unsafe-eval 允许 eval() 攻击，不应出现在 CSP 中
    if (csp.includes("'unsafe-eval'")) {
        return false
    }

    // unsafe-inline 仅在 style-src 允许（Starlight 需要），script-src 不应出现
    const directives = csp.split(';').map((d) => d.trim())
    for (const dir of directives) {
        if (dir.startsWith('script-src') && dir.includes("'unsafe-inline'")) {
            return false
        }
    }

    return true
}

export function applySecurityHeaders(response: Response): Response {
    return withHeaders(response, (headers) => {
        for (const header of securityHeaders) {
            if (!headers.has(header.name)) {
                headers.set(header.name, header.value)
            }
        }
    })
}

export function getCacheControlHeader(pathname: string | undefined): string {
    if (!pathname) {
        return CACHE_CONTROL_DEFAULT
    }

    if (pathname === '/sw.js') {
        return CACHE_CONTROL_SERVICE_WORKER
    }

    if (pathname.startsWith('/_astro/')) {
        return CACHE_CONTROL_IMMUTABLE
    }

    if (pathname.startsWith('/pagefind/')) {
        return isHashedPagefindAsset(pathname) ? CACHE_CONTROL_IMMUTABLE : CACHE_CONTROL_REVALIDATE
    }

    if (pathname.startsWith('/assets/')) {
        return CACHE_CONTROL_IMAGES
    }

    // 未带内容哈希的图片资源
    if (pathname.match(/\.(png|jpg|jpeg|gif|webp|avif|svg|ico)$/i)) {
        return CACHE_CONTROL_IMAGES
    }

    // 字体资源
    if (pathname.match(/\.(woff|woff2|ttf|otf|eot)$/i)) {
        return CACHE_CONTROL_FONTS
    }

    // 其他静态资源
    if (pathname.match(/\.(css|js|json)$/i)) {
        return CACHE_CONTROL_STATIC
    }

    return CACHE_CONTROL_DEFAULT
}

/**
 * 应用标准安全头部
 * @param response - HTTP 响应
 * @param pathname - 请求路径
 * @param nonce - 可选的 CSP nonce
 */
export function applyStandardHeaders(
    response: Response,
    pathname: string,
    nonce?: string
): Response {
    return withHeaders(response, (headers) => {
        // 应用安全头部
        for (const header of securityHeaders) {
            if (header.name === 'Content-Security-Policy' && nonce) {
                // 使用带 nonce 的 CSP
                headers.set(header.name, generateCSP(nonce))
            } else if (!headers.has(header.name)) {
                headers.set(header.name, header.value)
            }
        }

        if (!headers.has('Cache-Control')) {
            headers.set('Cache-Control', getCacheControlHeader(pathname))
        }
    })
}
