import { cleanupComponent, initComponent, setupComponentLifecycle } from './component-init'

export const READING_PROGRESS_SELECTOR = '.reading-progress-container'

export interface ReadingProgressElements {
    progressFill: HTMLElement
    progressPercent: HTMLElement
    badge: HTMLElement | null
}

let activeCleanup: (() => void) | null = null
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
        }
    }

    activeCleanup = cleanup
    updateProgress()

    return cleanup
}

/**
 * 绑定阅读进度在整页加载与 Astro ClientRouter 客户端导航下的生命周期。
 * 复用 setupComponentLifecycle 以确保构建产物走外部模块 chunk（符合 script-src 'self' CSP），
 * 并在页面切换或离开文档页时必定清理上一页的 window scroll 监听。
 */
export function setupReadingProgressLifecycle(
    selector: string = READING_PROGRESS_SELECTOR
): () => void {
    if (typeof document === 'undefined') {
        return () => {}
    }

    if (lifecycleRegistered) {
        initComponent(selector, initReadingProgress)
        return lifecycleTeardown ?? (() => {})
    }

    lifecycleRegistered = true
    setupComponentLifecycle(selector, initReadingProgress)

    const handlePageLoad = () => {
        if (!document.querySelector(selector)) {
            cleanupReadingProgress()
            return
        }
        initComponent(selector, initReadingProgress)
    }

    const handleBeforeLeave = () => {
        cleanupComponent(selector)
        cleanupReadingProgress()
    }

    document.addEventListener('astro:before-swap', handleBeforeLeave)
    document.addEventListener('astro:page-load', handlePageLoad)

    lifecycleTeardown = () => {
        document.removeEventListener('astro:before-swap', handleBeforeLeave)
        document.removeEventListener('astro:page-load', handlePageLoad)
        cleanupComponent(selector)
        cleanupReadingProgress()
        lifecycleRegistered = false
        lifecycleTeardown = null
    }

    return lifecycleTeardown
}
