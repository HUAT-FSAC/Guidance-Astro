/**
 * 保证 SPA（ClientRouter）换页时脚本能通过首屏响应头 CSP 的 nonce 校验。
 *
 * 每个页面响应都带随机 CSP nonce（script-src 'nonce-…'），而 SPA 换页不会更新 HTTP 响应头，
 * 当前文档生效的 header nonce 永远是首屏的那个。这里做两层轻量防护：
 * 1. astro:before-swap 时把 newDocument 中所有脚本的 nonce 统一改为首屏 nonce；
 * 2. Chrome 对已连入文档的 <script> 隐藏 nonce 内容属性（Attr.value 返回空串），而 Astro
 *    runScripts() 用 setAttribute(attr.name, attr.value) 复制属性会写入空 nonce；
 *    这里对「写入空 nonce」这一特定情况直接用原生 setAttribute 写回首屏 nonce 字符串。
 */

const PATCHED_FLAG = '__huatScriptNonceGuard'

type GuardedScriptProto = HTMLScriptElement & { [PATCHED_FLAG]?: boolean }

function readActiveNonce(): string {
    for (const script of document.scripts) {
        if (script.nonce) return script.nonce
    }
    return ''
}

export function installScriptNonceGuard(): void {
    if (typeof document === 'undefined' || typeof HTMLScriptElement === 'undefined') return

    const proto = HTMLScriptElement.prototype as GuardedScriptProto
    if (proto[PATCHED_FLAG]) return
    proto[PATCHED_FLAG] = true

    let activeNonce = readActiveNonce()
    const ensureNonce = (): string => {
        if (!activeNonce) activeNonce = readActiveNonce()
        return activeNonce
    }

    const nativeSetAttribute = proto.setAttribute
    let applying = false
    proto.setAttribute = function (name: string, value: string): void {
        if (name.toLowerCase() === 'nonce' && value === '' && !applying) {
            const nonce = ensureNonce()
            if (nonce) {
                applying = true
                try {
                    nativeSetAttribute.call(this, 'nonce', nonce)
                } finally {
                    applying = false
                }
                return
            }
        }
        nativeSetAttribute.call(this, name, value)
    }

    document.addEventListener(
        'astro:before-swap',
        (event) => {
            const nonce = ensureNonce()
            const newDoc = (event as Event & { newDocument?: Document }).newDocument
            if (newDoc && nonce) {
                for (const script of newDoc.querySelectorAll('script')) {
                    script.setAttribute('nonce', nonce)
                }
            }
        },
        true
    )

    // Astro runScripts() 在末尾模块脚本后插入一个 data: 占位脚本以等待 module 顺序，
    // 但严格 CSP 不允许 data: 脚本；改写为带有效 nonce 的空内联 module 脚本即可。
    const nativeInsertAdjacentHTML = Element.prototype.insertAdjacentHTML
    Element.prototype.insertAdjacentHTML = function (position: InsertPosition, html: string): void {
        const trimmed = html.trim()
        if (
            trimmed === '<script type="module" src="data:application/javascript,"/>' ||
            trimmed === '<script type="module" src="data:application/javascript,"></script>'
        ) {
            const nonce = ensureNonce()
            const nonceAttr = nonce ? ` nonce="${nonce}"` : ''
            nativeInsertAdjacentHTML.call(
                this,
                position,
                `<script type="module"${nonceAttr}></script>`
            )
            return
        }
        nativeInsertAdjacentHTML.call(this, position, html)
    }
}
