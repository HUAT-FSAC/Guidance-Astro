/**
 * @vitest-environment jsdom
 */
import fs from 'node:fs'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
    cleanupElement,
    initElement,
    isElementInitialized,
} from '../../../src/utils/component-init'
import { classifyError, initErrorBoundary } from '../../../src/utils/error-boundary-controller'
import { createErrorInfo, ErrorType, triggerError } from '../../../src/utils/error-handler'
import { initKeyboardNavigation } from '../../../src/utils/keyboard-nav-controller'
import { computeScrollProgress } from '../../../src/utils/reading-progress'
import { initScrollReveal } from '../../../src/utils/scroll-reveal'
import { THEME_STORAGE_KEYS } from '../../../src/utils/theme-controller'
import {
    getEffectiveNavTheme,
    initNavThemeToggle,
} from '../../../src/utils/theme-toggle-controller'
import { forAll } from './arbitrary'

describe('P6: ThemeToggle SPA state-machine invariants (#337, 3b5e629)', () => {
    beforeEach(() => {
        document.body.innerHTML = ''
        localStorage.clear()
        document.documentElement.setAttribute('data-theme', 'dark')
    })

    afterEach(() => {
        document.body.innerHTML = ''
        localStorage.clear()
    })

    it('keeps theme state, dual storage keys, and single-flip-per-click invariant across random SPA navigation sequences', () => {
        const mountToggle = () => {
            document.body.innerHTML = `<button data-nav-theme-toggle data-current-scheme="dark">Toggle</button>`
        }
        mountToggle()
        const teardown = initNavThemeToggle()

        try {
            forAll(
                { seed: 601, runs: 40, label: 'theme-toggle-fsm' },
                (rng) =>
                    rng.array(
                        (r) => r.pick(['click', 'swap-and-load', 'page-load-only'] as const),
                        1,
                        15
                    ),
                (actions) => {
                    for (const action of actions) {
                        const before = getEffectiveNavTheme()
                        if (action === 'click') {
                            const btn =
                                document.querySelector<HTMLButtonElement>(
                                    '[data-nav-theme-toggle]'
                                )!
                            btn.click()
                            const after = getEffectiveNavTheme()
                            // Single click must flip dark <-> light exactly once (never double-flip from leaked listeners)
                            expect(after).toBe(before === 'dark' ? 'light' : 'dark')
                            expect(document.documentElement.getAttribute('data-theme')).toBe(after)
                            expect(localStorage.getItem(THEME_STORAGE_KEYS.scheme)).toBe(after)
                            expect(localStorage.getItem(THEME_STORAGE_KEYS.starlightScheme)).toBe(
                                after
                            )
                            expect(btn.getAttribute('data-current-scheme')).toBe(after)
                        } else if (action === 'swap-and-load') {
                            document.dispatchEvent(new Event('astro:before-swap'))
                            mountToggle()
                            document.dispatchEvent(new Event('astro:page-load'))
                            const btn =
                                document.querySelector<HTMLButtonElement>(
                                    '[data-nav-theme-toggle]'
                                )!
                            expect(btn.getAttribute('data-current-scheme')).toBe(before)
                        } else {
                            document.dispatchEvent(new Event('astro:page-load'))
                        }
                    }
                }
            )
        } finally {
            teardown()
        }

        // After teardown, clicks must have zero effect
        const frozen = getEffectiveNavTheme()
        document.querySelector<HTMLButtonElement>('[data-nav-theme-toggle]')?.click()
        expect(getEffectiveNavTheme()).toBe(frozen)
    })
})

describe('P7: ReadingProgress bounds & monotonicity (#325)', () => {
    it('computeScrollProgress is always clamped in [0, 100], never NaN, and monotonically non-decreasing in scrollY', () => {
        forAll(
            { seed: 701, runs: 150, label: 'computeScrollProgress' },
            (rng) => {
                const innerHeight = rng.int(0, 1200)
                const scrollHeight = rng.int(0, 5000)
                const y1 = rng.int(-200, 6000)
                const y2 = y1 + rng.int(0, 1000)
                return { innerHeight, scrollHeight, y1, y2 }
            },
            ({ innerHeight, scrollHeight, y1, y2 }) => {
                const p1 = computeScrollProgress(y1, scrollHeight, innerHeight)
                const p2 = computeScrollProgress(y2, scrollHeight, innerHeight)
                expect(Number.isNaN(p1)).toBe(false)
                expect(Number.isNaN(p2)).toBe(false)
                expect(p1).toBeGreaterThanOrEqual(0)
                expect(p1).toBeLessThanOrEqual(100)
                expect(p2).toBeGreaterThanOrEqual(0)
                expect(p2).toBeLessThanOrEqual(100)
                expect(p2).toBeGreaterThanOrEqual(p1)
            }
        )
    })
})

describe('P8: KeyboardNav modifier isolation & editable target safety (#340, 811c1ba)', () => {
    it('ignores every navigation shortcut when combined with any non-empty subset of Ctrl/Alt/Meta or inside editable elements', () => {
        document.body.innerHTML = `
            <div data-keyboard-nav data-keyboard-nav-locale="en" data-visible="false">
                <button data-keyboard-nav-close></button>
            </div>
            <input id="editorInput" />
        `
        const root = document.querySelector<HTMLElement>('[data-keyboard-nav]')!
        const input = document.querySelector<HTMLInputElement>('#editorInput')!
        const navigate = vi.fn()
        const cleanup = initKeyboardNavigation(root, {
            navigate,
            isSmallScreen: () => false,
        })

        try {
            const keys = ['h', 'j', '?', 'Escape']
            const modifierCombos = [
                { ctrlKey: true, altKey: false, metaKey: false },
                { ctrlKey: false, altKey: true, metaKey: false },
                { ctrlKey: false, altKey: false, metaKey: true },
                { ctrlKey: true, altKey: true, metaKey: false },
                { ctrlKey: true, altKey: false, metaKey: true },
                { ctrlKey: false, altKey: true, metaKey: true },
                { ctrlKey: true, altKey: true, metaKey: true },
            ]

            for (const key of keys) {
                for (const mods of modifierCombos) {
                    const ev = new KeyboardEvent('keydown', {
                        key,
                        ...mods,
                        bubbles: true,
                        cancelable: true,
                    })
                    document.dispatchEvent(ev)
                    expect(ev.defaultPrevented).toBe(false)
                    expect(root.dataset.visible).toBe('false')
                }

                // Editable target must also be ignored even without modifiers
                const inputEv = new KeyboardEvent('keydown', {
                    key,
                    bubbles: true,
                    cancelable: true,
                })
                input.dispatchEvent(inputEv)
                expect(inputEv.defaultPrevented).toBe(false)
                expect(root.dataset.visible).toBe('false')
            }

            expect(navigate).not.toHaveBeenCalled()

            // Positive control: unmodified '?' opens help modal and 'h' navigates with dynamic /en/ locale
            document.dispatchEvent(new KeyboardEvent('keydown', { key: '?', bubbles: true }))
            expect(root.dataset.visible).toBe('true')
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
            expect(root.dataset.visible).toBe('false')
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'h', bubbles: true }))
            expect(navigate).toHaveBeenCalledWith('/en/')
        } finally {
            cleanup?.()
            document.body.innerHTML = ''
        }
    })
})

describe('P9: ErrorBoundary SPA resilience & CSP zero-inline-handler invariant (#336, 054e7ff)', () => {
    it('ErrorBoundary.astro contains zero inline on*= event handler attributes (CSP compliance)', () => {
        const source = fs.readFileSync(
            path.resolve(process.cwd(), 'src/components/ErrorBoundary.astro'),
            'utf8'
        )
        expect(source).not.toMatch(/\bon(?:click|load|error|keydown|submit)\s*=/i)
    })

    it('classifyError deterministically partitions recoverable vs fatal errors across arbitrary messages', () => {
        forAll(
            { seed: 901, runs: 80, label: 'classifyError' },
            (rng) => {
                const isFatal = rng.bool()
                const msg = isFatal
                    ? rng.pick(['Fatal crash', 'ChunkLoadError: failed', 'SyntaxError: bad token'])
                    : rng.pick(['Minor warning', 'Network timeout', 'Image failed'])
                return { msg }
            },
            ({ msg }) => {
                const first = classifyError(new Error(msg))
                const second = classifyError(new Error(msg))
                expect(first).toBe(second)
                expect(['recoverable', 'fatal']).toContain(first)
            }
        )
    })

    it('ErrorBoundary binds across SPA swaps, shows on error, and resets cleanly on recover click', () => {
        const mountBoundary = () => {
            document.body.innerHTML = `
                <div id="error-boundary" class="error-boundary" style="display: none;">
                    <span id="error-severity-badge"></span>
                    <h3 id="error-title"></h3>
                    <p id="error-message"></p>
                    <pre id="error-stack"></pre>
                    <button id="error-recover-btn"></button>
                    <button id="error-retry-btn"></button>
                    <button id="error-report-btn"></button>
                </div>
            `
        }
        mountBoundary()
        const reload = vi.fn()
        const openReport = vi.fn()
        const cleanup = initErrorBoundary({ reload, openReport })

        const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

        try {
            forAll(
                { seed: 902, runs: 25, label: 'error-boundary-fsm' },
                (rng) =>
                    rng.array((r) => r.pick(['swap', 'error', 'recover', 'retry'] as const), 1, 10),
                (actions) => {
                    for (const action of actions) {
                        if (action === 'swap') {
                            document.dispatchEvent(new Event('astro:before-swap'))
                            mountBoundary()
                            document.dispatchEvent(new Event('astro:page-load'))
                        } else if (action === 'error') {
                            triggerError(createErrorInfo(ErrorType.COMPONENT_ERROR, 'Boom'))
                            expect(document.getElementById('error-boundary')?.style.display).toBe(
                                'flex'
                            )
                        } else if (action === 'recover') {
                            document.getElementById('error-recover-btn')?.click()
                            expect(document.getElementById('error-boundary')?.style.display).toBe(
                                'none'
                            )
                        } else {
                            const prev = reload.mock.calls.length
                            document.getElementById('error-retry-btn')?.click()
                            // Single click must trigger reload exactly once (no duplicated SPA listeners)
                            expect(reload.mock.calls.length).toBe(prev + 1)
                        }
                    }
                }
            )
        } finally {
            cleanup()
            errorSpy.mockRestore()
            document.body.innerHTML = ''
        }
    })
})

describe('P12: ScrollReveal progressive enhancement invariant (#168)', () => {
    it('never leaves elements hidden when IntersectionObserver is unavailable', () => {
        const originalIO = globalThis.IntersectionObserver
        // @ts-expect-error simulating missing IntersectionObserver
        delete globalThis.IntersectionObserver

        try {
            forAll(
                { seed: 1201, runs: 20, label: 'scroll-reveal-no-io' },
                (rng) => rng.int(1, 8),
                (count) => {
                    document.body.innerHTML = Array.from(
                        { length: count },
                        (_, i) => `<section class="reveal-up" data-idx="${i}"></section>`
                    ).join('')
                    const cleanup = initScrollReveal()
                    const nodes = document.querySelectorAll('.reveal-up')
                    nodes.forEach((n) => {
                        expect(n.classList.contains('reveal-pending')).toBe(false)
                    })
                    cleanup?.()
                }
            )
        } finally {
            globalThis.IntersectionObserver = originalIO
            document.body.innerHTML = ''
        }
    })
})

describe('P14: Component lifecycle state machine (054e7ff, #337, #325)', () => {
    it('guarantees init-once per active cycle, cleanup-once, and re-init after cleanup across random sequences', () => {
        forAll(
            { seed: 1401, runs: 80, label: 'component-init-fsm' },
            (rng) =>
                rng.array(
                    (r) => ({
                        nodeIdx: r.int(0, 2),
                        op: r.pick(['init', 'cleanup', 'init-throw'] as const),
                    }),
                    1,
                    25
                ),
            (ops) => {
                const nodes = [0, 1, 2].map(() => document.createElement('div'))
                const active = [false, false, false]
                const initCounts = [0, 0, 0]
                const cleanupCounts = [0, 0, 0]
                const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

                try {
                    for (const { nodeIdx, op } of ops) {
                        const el = nodes[nodeIdx]
                        if (op === 'init') {
                            const prevInit = initCounts[nodeIdx]
                            const ok = initElement(el, () => {
                                initCounts[nodeIdx]++
                                return () => {
                                    cleanupCounts[nodeIdx]++
                                }
                            })
                            if (active[nodeIdx]) {
                                expect(ok).toBe(false)
                                expect(initCounts[nodeIdx]).toBe(prevInit)
                            } else {
                                expect(ok).toBe(true)
                                expect(initCounts[nodeIdx]).toBe(prevInit + 1)
                                active[nodeIdx] = true
                            }
                            expect(isElementInitialized(el)).toBe(true)
                        } else if (op === 'cleanup') {
                            const prevCleanup = cleanupCounts[nodeIdx]
                            cleanupElement(el)
                            if (active[nodeIdx]) {
                                expect(cleanupCounts[nodeIdx]).toBe(prevCleanup + 1)
                                active[nodeIdx] = false
                            } else {
                                expect(cleanupCounts[nodeIdx]).toBe(prevCleanup)
                            }
                            expect(isElementInitialized(el)).toBe(false)
                        } else {
                            // Throwing initFn must never mark an uninitialized element as initialized
                            const ok = initElement(el, () => {
                                throw new Error('boom')
                            })
                            expect(ok).toBe(false)
                            expect(isElementInitialized(el)).toBe(active[nodeIdx])
                        }
                    }
                } finally {
                    nodes.forEach((n) => cleanupElement(n))
                    errorSpy.mockRestore()
                }
            }
        )
    })
})
