export const READING_PROGRESS_SELECTOR = '.reading-progress-container'

export interface ReadingProgressElements {
    progressFill: HTMLElement
    progressPercent: HTMLElement
    badge: HTMLElement | null
}

let activeCleanup: (() => void) | null = null
let activeContainer: HTMLElement | null = null
let lifecycleRegistered = false
let lifecycleTeardown: (() => void) | null = null

/**
 * 计算当前文档阅读进度百分比（0–100）。
 * 当可滚动高度 <= 0 时返回 100。
 */
export function computeScrollProgress(scrollTop: number, docHeight: number): number {
    if (docHeight <= 0) {
        return 100
    }
    const clampedScroll = Math.max(0, scrollTop)
    return Math.min(100, Math.max(0, Math.round((clampedScroll / docHeight) * 100)))
}

/**
 * 清理当前活动的阅读进度滚动监听与待执行帧。
 */
export function cleanupReadingProgress(): void {
    const cleanup = activeCleanup
    activeCleanup = null
    activeContainer = null
    cleanup?.()
}

/**
 * 在给定容器（或当前文档）初始化阅读进度条，返回清理函数。
 */
export function initReadingProgress(container?: HTMLElement): () => void {
    cleanupReadingProgress()

    if (typeof window === 'undefined' || typeof document === 'undefined') {
        return () => {}
    }

    const scope: ParentNode = container ?? document
    const progressFill =
        scope.querySelector<HTMLElement>('#readingProgressFill') ??
        document.getElementById('readingProgressFill')
    const progressPercent =
        scope.querySelector<HTMLElement>('#progressPercent') ??
        document.getElementById('progressPercent')
    const badge =
        scope.querySelector<HTMLElement>('#readingTimeBadge') ??
        document.getElementById('readingTimeBadge')

    if (!progressFill || !progressPercent) {
        return () => {}
    }

    const boundContainer =
        container ??
        progressFill.closest<HTMLElement>(`${READING_PROGRESS_SELECTOR}, .reading-progress-bar`) ??
        null

    let ticking = false
    let rafId: number | null = null
    let disposed = false

    const updateProgress = () => {
        if (disposed || !progressFill.isConnected || !progressPercent.isConnected) {
            return
        }

        const scrollTop = window.scrollY
        const docHeight = document.documentElement.scrollHeight - window.innerHeight

        if (docHeight <= 0) {
            progressFill.style.width = '100%'
            progressPercent.textContent = '100%'
            return
        }

        const progress = computeScrollProgress(scrollTop, docHeight)
        progressFill.style.width = `${progress}%`
        progressPercent.textContent = `${progress}%`

        if (badge) {
            if (scrollTop > 200) {
                badge.classList.add('scrolled')
            } else {
                badge.classList.remove('scrolled')
            }
        }
    }

    function handleScroll(): void {
        if (disposed || ticking) {
            return
        }
        ticking = true
        rafId = window.requestAnimationFrame(() => {
            rafId = null
            ticking = false
            updateProgress()
        })
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    const cleanup = () => {
        if (disposed) {
            return
        }
        disposed = true
        window.removeEventListener('scroll', handleScroll)
        if (rafId !== null) {
            window.cancelAnimationFrame(rafId)
            rafId = null
        }
        ticking = false
        if (activeCleanup === cleanup) {
            activeCleanup = null
            activeContainer = null
        }
    }

    activeCleanup = cleanup
    activeContainer = boundContainer
    updateProgress()

    return cleanup
}

/**
 * 按当前 DOM 同步唯一的进度条监听：同一节点已绑定则不重复绑定，节点更换或不存在时清理/重绑。
 */
function syncReadingProgress(selector: string): void {
    if (typeof document === 'undefined') {
        return
    }

    const container =
        document.querySelector<HTMLElement>(selector) ??
        document.querySelector<HTMLElement>('.reading-progress-bar')

    if (!container || !container.isConnected) {
        cleanupReadingProgress()
        return
    }

    if (activeCleanup && activeContainer === container) {
        return
    }

    initReadingProgress(container)
}

/**
 * 绑定阅读进度在整页加载与 Astro ClientRouter 客户端导航下的生命周期。
 * 多次调用共享同一组 document 监听；不在 astro:after-preparation 阶段解绑，
 * 仅在 astro:before-swap 清理、astro:page-load 重新扫描当前 DOM。
 */
export function setupReadingProgressLifecycle(
    selector: string = READING_PROGRESS_SELECTOR
): () => void {
    if (typeof document === 'undefined') {
        return () => {}
    }

    if (lifecycleRegistered) {
        syncReadingProgress(selector)
        return lifecycleTeardown ?? (() => {})
    }

    lifecycleRegistered = true

    const handleBeforeSwap = () => {
        cleanupReadingProgress()
    }
    const handlePageLoad = () => {
        syncReadingProgress(selector)
    }
    const handleDOMContentLoaded = () => {
        syncReadingProgress(selector)
    }

    // astro:after-swap 与 moveToLocation(pushState) 在同一同步代码块中执行，早于浏览器通知
    // 外部（Playwright waitForURL）URL 已变化；在这里绑定可确保 waitForURL 返回时监听已就位。
    document.addEventListener('astro:before-swap', handleBeforeSwap)
    document.addEventListener('astro:after-swap', handlePageLoad)
    document.addEventListener('astro:page-load', handlePageLoad)

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', handleDOMContentLoaded, { once: true })
    } else {
        syncReadingProgress(selector)
    }

    lifecycleTeardown = () => {
        document.removeEventListener('astro:before-swap', handleBeforeSwap)
        document.removeEventListener('astro:after-swap', handlePageLoad)
        document.removeEventListener('astro:page-load', handlePageLoad)
        document.removeEventListener('DOMContentLoaded', handleDOMContentLoaded)
        cleanupReadingProgress()
        lifecycleRegistered = false
        lifecycleTeardown = null
    }

    return lifecycleTeardown
}
