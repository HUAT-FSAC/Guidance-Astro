export const READING_PROGRESS_SELECTOR = '.reading-progress-container'

export interface ReadingProgressElements {
    progressFill: HTMLElement
    progressPercent: HTMLElement
    badge: HTMLElement | null
}

let activeCleanup: (() => void) | null = null
let activeRefresh: (() => void) | null = null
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
    activeRefresh = null
    if (activeCleanup) {
        const fn = activeCleanup
        activeCleanup = null
        fn()
    }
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

    let ticking = false
    let rafId: number | null = null
    let disposed = false

    const updateProgress = (force = false) => {
        if (disposed || (!force && (!progressFill.isConnected || !progressPercent.isConnected))) {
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

    const handleScroll = () => {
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
            activeRefresh = null
        }
    }

    activeCleanup = cleanup
    activeRefresh = () => updateProgress(false)
    updateProgress(true)

    return cleanup
}

/**
 * 绑定阅读进度在整页加载与 Astro ClientRouter 客户端导航下的生命周期。
 * 单一状态源（activeCleanup）管理 window scroll 监听：
 * - 不在 after-preparation 清理（此时旧页仍在展示且导航可能取消）；
 * - 在 before-swap 清理旧监听，在 page-load 为当前文档初始化；
 * - 不依赖 WeakMap initialized 标记，避免节点复用/回退时因标记残留而拒绝重绑。
 */
export function setupReadingProgressLifecycle(
    selector: string = READING_PROGRESS_SELECTOR
): () => void {
    if (typeof document === 'undefined') {
        return () => {}
    }

    if (lifecycleRegistered) {
        return lifecycleTeardown ?? (() => {})
    }

    lifecycleRegistered = true

    const syncFromCurrentDocument = () => {
        const container = document.querySelector<HTMLElement>(selector)
        if (!container || !container.isConnected) {
            cleanupReadingProgress()
            return
        }
        initReadingProgress(container)
    }

    // ClientRouter 的 astro:page-load 在 viewTransition.updateCallbackDone 之后异步触发，
    // 晚于 history.pushState（外部导航完成回调早于 page-load）。
    // 因此在 before-swap 借助 event.newDocument 同步完成旧监听清理与新容器绑定，
    // page-load 仅刷新一次显示值（不增删 scroll 监听，避免计数抖动或残留）。
    const handleBeforeSwap = (event: Event) => {
        const newDocument = (event as Event & { newDocument?: Document }).newDocument
        if (newDocument) {
            const nextContainer = newDocument.querySelector<HTMLElement>(selector)
            if (nextContainer) {
                initReadingProgress(nextContainer)
            } else {
                cleanupReadingProgress()
            }
            return
        }
        cleanupReadingProgress()
    }

    const handlePageLoad = () => {
        if (activeCleanup) {
            activeRefresh?.()
            return
        }
        syncFromCurrentDocument()
    }

    document.addEventListener('astro:before-swap', handleBeforeSwap)
    document.addEventListener('astro:page-load', handlePageLoad)
    syncFromCurrentDocument()

    lifecycleTeardown = () => {
        document.removeEventListener('astro:before-swap', handleBeforeSwap)
        document.removeEventListener('astro:page-load', handlePageLoad)
        cleanupReadingProgress()
        lifecycleRegistered = false
        lifecycleTeardown = null
    }

    return lifecycleTeardown
}
