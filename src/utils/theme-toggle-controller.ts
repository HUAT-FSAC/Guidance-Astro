import { safeGetItem, safeSetItem } from './storage'
import { THEME_STORAGE_KEYS } from './theme-controller'

export type NavThemeScheme = 'light' | 'dark'

const TOGGLE_SELECTOR = '[data-nav-theme-toggle]'

function isNavThemeScheme(value: string | null): value is NavThemeScheme {
    return value === 'light' || value === 'dark'
}

export function getStoredNavTheme(): NavThemeScheme | 'auto' {
    const customScheme = safeGetItem(THEME_STORAGE_KEYS.scheme)
    if (isNavThemeScheme(customScheme)) {
        return customScheme
    }

    const starlightScheme = safeGetItem(THEME_STORAGE_KEYS.starlightScheme)
    if (isNavThemeScheme(starlightScheme) || starlightScheme === 'auto') {
        return starlightScheme
    }

    const docTheme = document.documentElement.getAttribute('data-theme')
    if (isNavThemeScheme(docTheme)) {
        return docTheme
    }

    return 'dark'
}

export function getEffectiveNavTheme(): NavThemeScheme {
    const stored = getStoredNavTheme()
    if (stored === 'auto') {
        return typeof window !== 'undefined' &&
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-color-scheme: light)').matches
            ? 'light'
            : 'dark'
    }
    return stored
}

export function syncNavThemeButtons(scheme: NavThemeScheme = getEffectiveNavTheme()): void {
    document.querySelectorAll<HTMLElement>(TOGGLE_SELECTOR).forEach((btn) => {
        btn.setAttribute('data-current-scheme', scheme)
    })
}

export function applyNavTheme(scheme: NavThemeScheme): void {
    document.documentElement.setAttribute('data-theme', scheme)
    safeSetItem(THEME_STORAGE_KEYS.scheme, scheme)
    safeSetItem(THEME_STORAGE_KEYS.starlightScheme, scheme)
    if (typeof window !== 'undefined') {
        window.StarlightThemeProvider?.updatePickers(scheme)
    }
    syncNavThemeButtons(scheme)
}

export function initNavThemeToggle(): () => void {
    const lifecycleController = new AbortController()
    let pageController: AbortController | null = null
    let disposed = false

    const handleToggleClick = () => {
        const current = getEffectiveNavTheme()
        const next: NavThemeScheme = current === 'dark' ? 'light' : 'dark'
        applyNavTheme(next)
    }

    const bindCurrentPageButtons = () => {
        pageController?.abort()
        pageController = new AbortController()
        const { signal } = pageController

        syncNavThemeButtons()
        document.querySelectorAll<HTMLElement>(TOGGLE_SELECTOR).forEach((btn) => {
            btn.addEventListener('click', handleToggleClick, { signal })
        })
    }

    const handleMediaChange = () => {
        if (getStoredNavTheme() === 'auto') {
            const scheme = getEffectiveNavTheme()
            document.documentElement.setAttribute('data-theme', scheme)
            syncNavThemeButtons(scheme)
        }
    }

    const handleBeforeSwap = () => {
        pageController?.abort()
        pageController = null
    }

    const handlePageLoad = () => {
        bindCurrentPageButtons()
    }

    bindCurrentPageButtons()

    const mediaQuery =
        typeof window !== 'undefined' && typeof window.matchMedia === 'function'
            ? window.matchMedia('(prefers-color-scheme: dark)')
            : null
    mediaQuery?.addEventListener('change', handleMediaChange, {
        signal: lifecycleController.signal,
    })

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
        lifecycleController.abort()
    }

    window.addEventListener('beforeunload', cleanup, { signal: lifecycleController.signal })

    return cleanup
}

let activeTeardown: (() => void) | null = null

export function setupNavThemeToggleLifecycle(): () => void {
    activeTeardown?.()
    activeTeardown = initNavThemeToggle()
    return () => {
        activeTeardown?.()
        activeTeardown = null
    }
}
