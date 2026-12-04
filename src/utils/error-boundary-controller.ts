import {
    type ErrorInfo,
    ErrorType,
    registerErrorHandler,
    setupGlobalErrorHandlers,
} from './error-handler'

export type ErrorSeverity = 'recoverable' | 'fatal'

export type BoundaryTexts = Partial<
    Record<
        | 'badgeRecoverable'
        | 'badgeFatal'
        | 'title'
        | 'titleFatal'
        | 'reportSubject'
        | 'reportErrorLabel'
        | 'reportPageLabel'
        | 'reportTimeLabel'
        | 'reportBrowserLabel'
        | 'unknownError',
        string
    >
>

export interface ErrorBoundaryOptions {
    reload?: () => void
    openReport?: (url: string) => void
}

const SUPPORT_EMAIL = 'support@huat-fsac.eu.org'

export function readBoundaryTexts(root?: HTMLElement | null): BoundaryTexts {
    try {
        const el = root ?? document.getElementById('error-boundary')
        const raw = el?.getAttribute('data-error-texts')
        return raw ? (JSON.parse(raw) as BoundaryTexts) : {}
    } catch {
        return {}
    }
}

export function classifyError(error: ErrorInfo): ErrorSeverity {
    if (error.type === ErrorType.NETWORK_ERROR || error.type === ErrorType.IMAGE_ERROR) {
        return 'recoverable'
    }
    if (error.message?.includes('ChunkLoadError') || error.message?.includes('Loading chunk')) {
        return 'recoverable'
    }
    return 'fatal'
}

function reportErrorToUmami(error: ErrorInfo, severity: ErrorSeverity): void {
    const umami = (
        window as unknown as {
            umami?: { track: (eventName: string, data: Record<string, unknown>) => void }
        }
    ).umami
    if (umami?.track) {
        umami.track('error-boundary', {
            type: error.type,
            severity,
            message: error.message?.slice(0, 100),
            url: error.url,
        })
    }
}

export function initErrorBoundary(options: ErrorBoundaryOptions = {}): () => void {
    const reload = options.reload ?? (() => window.location.reload())
    const openReport = options.openReport ?? ((url: string) => window.open(url, '_blank'))

    setupGlobalErrorHandlers()

    const lifecycleController = new AbortController()
    let pageController: AbortController | null = null
    let currentError: ErrorInfo | null = null
    let disposed = false

    const bindCurrentPageControls = () => {
        pageController?.abort()
        pageController = new AbortController()
        const { signal } = pageController

        const recoverBtn = document.getElementById('error-recover-btn')
        recoverBtn?.addEventListener(
            'click',
            () => {
                const errorBoundary = document.getElementById('error-boundary')
                if (errorBoundary) {
                    errorBoundary.style.display = 'none'
                    currentError = null
                }
            },
            { signal }
        )

        const retryBtn = document.getElementById('error-retry-btn')
        retryBtn?.addEventListener(
            'click',
            () => {
                reload()
            },
            { signal }
        )

        const reportBtn = document.getElementById('error-report-btn')
        reportBtn?.addEventListener(
            'click',
            () => {
                const texts = readBoundaryTexts()
                const subject = encodeURIComponent(texts.reportSubject ?? '')
                const body = encodeURIComponent(
                    `${texts.reportErrorLabel ?? ''}:\n${currentError?.message || texts.unknownError || ''}\n\n` +
                        `${texts.reportPageLabel ?? ''}: ${window.location.href}\n` +
                        `${texts.reportTimeLabel ?? ''}: ${new Date().toISOString()}\n` +
                        `${texts.reportBrowserLabel ?? ''}: ${navigator.userAgent}`
                )
                openReport(`mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`)
            },
            { signal }
        )
    }

    const unregister = registerErrorHandler(ErrorType.COMPONENT_ERROR, (error: ErrorInfo) => {
        const errorBoundary = document.getElementById('error-boundary')
        if (!errorBoundary) return

        currentError = error
        const severity = classifyError(error)
        const texts = readBoundaryTexts(errorBoundary)

        const badge = document.getElementById('error-badge')
        const icon = document.getElementById('error-icon')
        const title = document.getElementById('error-title')
        const recoverBtn = document.getElementById('error-recover-btn')

        if (severity === 'fatal') {
            if (badge) {
                if (texts.badgeFatal) badge.textContent = texts.badgeFatal
                badge.classList.add('fatal')
            }
            if (icon) icon.textContent = '💥'
            if (title && texts.titleFatal) title.textContent = texts.titleFatal
            if (recoverBtn) recoverBtn.style.display = 'none'
        } else {
            if (badge) {
                if (texts.badgeRecoverable) badge.textContent = texts.badgeRecoverable
                badge.classList.remove('fatal')
            }
            if (icon) icon.textContent = '⚠️'
            if (title && texts.title) title.textContent = texts.title
            if (recoverBtn) recoverBtn.style.display = 'inline-flex'
        }

        const errorStack = document.getElementById('error-stack')
        if (errorStack && error.stack) {
            errorStack.textContent = error.stack
        }

        reportErrorToUmami(error, severity)
        errorBoundary.style.display = 'flex'
    })

    const handleBeforeSwap = () => {
        pageController?.abort()
        pageController = null
        currentError = null
    }

    const handlePageLoad = () => {
        bindCurrentPageControls()
    }

    bindCurrentPageControls()

    document.addEventListener('astro:before-swap', handleBeforeSwap, {
        signal: lifecycleController.signal,
    })
    document.addEventListener('astro:page-load', handlePageLoad, {
        signal: lifecycleController.signal,
    })

    const cleanup = () => {
        if (disposed) return
        disposed = true
        pageController?.abort()
        pageController = null
        unregister()
        lifecycleController.abort()
    }

    window.addEventListener('beforeunload', cleanup, { signal: lifecycleController.signal })

    return cleanup
}

let activeTeardown: (() => void) | null = null

export function setupErrorBoundaryLifecycle(options: ErrorBoundaryOptions = {}): () => void {
    activeTeardown?.()
    activeTeardown = initErrorBoundary(options)
    return () => {
        activeTeardown?.()
        activeTeardown = null
    }
}
