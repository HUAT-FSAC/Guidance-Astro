/**
 * Middleware 纯工具函数
 * 无副作用，便于单独测试和复用
 */

const VALID_NONCE_RE = /^[A-Za-z0-9+/_-]+={0,2}$/
const TRUSTED_EXTERNAL_SCRIPT_SRC_RE = /^https:\/\/cloud\.umami\.is(?:\/|$)/i
const SCRIPT_TAG_OPEN_RE = /<script(?=[\s>])[^>]*>/gi
const SCRIPT_SRC_ATTR_RE = /\bsrc\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i

function isTrustedScriptTag(openTag: string): boolean {
    const srcMatch = openTag.match(SCRIPT_SRC_ATTR_RE)
    if (!srcMatch) return true
    const src = (srcMatch[1] ?? srcMatch[2] ?? srcMatch[3] ?? '').trim()
    // Reject empty, backslashes (WHATWG treats /\evil as //evil), or ASCII control chars (browsers strip \r\n\t)
     
    if (!src || src.includes('\\') || /[\u0000-\u001f]/.test(src)) return false
    // Same-origin relative paths (excluding protocol-relative //evil.example)
    if (src.startsWith('/') && !src.startsWith('//')) return true
    if (src.startsWith('./') || src.startsWith('../')) return true
    return TRUSTED_EXTERNAL_SCRIPT_SRC_RE.test(src)
}

/**
 * 给受信任的 <script> 标签注入 nonce 属性：
 * - 拒绝空或非法 nonce（防止注入 nonce="" 或破坏属性边界）
 * - 跳过已带 nonce 的标签（幂等）
 * - 拒绝为非白名单外部 src 注入 nonce（避免绕过 CSP script-src 源白名单）
 */
export function injectNonceIntoHtml(html: string, nonce: string): string {
    if (!nonce || !VALID_NONCE_RE.test(nonce)) {
        return html
    }
    return html.replace(SCRIPT_TAG_OPEN_RE, (openTag) => {
        if (/\bnonce\s*=/i.test(openTag) || !isTrustedScriptTag(openTag)) {
            return openTag
        }
        return openTag.replace(/^<script/i, `<script nonce="${nonce}"`)
    })
}

/**
 * 按路由裁剪无用 CSS（例如中文页不加载英文专属样式，避免 18KB 浪费）
 */
export function pruneRouteCss(html: string, pathname: string): string {
    // 英文 locale 样式仅在 /en/* 下需要（兼容有无尾斜杠）
    const isEn = pathname === '/en' || pathname.startsWith('/en/')
    if (!isEn) {
        html = html.replace(/<link[^>]*href="\/_astro\/en\.[^"]*\.css"[^>]*>\n?/g, '')
    }
    return html
}
