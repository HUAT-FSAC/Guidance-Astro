// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { THEME_STORAGE_KEYS } from '../../src/utils/theme-controller'
import {
    getEffectiveNavTheme,
    setupNavThemeToggleLifecycle,
} from '../../src/utils/theme-toggle-controller'

function mountNavToggle(): HTMLButtonElement {
    document.body.innerHTML = `<button type="button" data-nav-theme-toggle>Toggle</button>`
    return document.querySelector<HTMLButtonElement>('[data-nav-theme-toggle]')!
}

describe('theme-toggle-controller (#329)', () => {
    let teardown: (() => void) | null = null

    beforeEach(() => {
        localStorage.clear()
        document.documentElement.removeAttribute('data-theme')
        document.body.innerHTML = ''
    })

    afterEach(() => {
        teardown?.()
        teardown = null
        localStorage.clear()
        document.body.innerHTML = ''
        vi.restoreAllMocks()
    })

    it('uses a bundled module script instead of <script is:inline> in ThemeToggle.astro', () => {
        const source = readFileSync(
            resolve(process.cwd(), 'src/components/overrides/ThemeToggle.astro'),
            'utf8'
        )
        expect(source).not.toContain('<script is:inline>')
        expect(source).toContain('setupNavThemeToggleLifecycle')
    })

    it('toggles exactly once per click across multiple ClientRouter soft navigations', () => {
        localStorage.setItem(THEME_STORAGE_KEYS.scheme, 'dark')
        localStorage.setItem(THEME_STORAGE_KEYS.starlightScheme, 'dark')

        mountNavToggle()
        teardown = setupNavThemeToggleLifecycle()

        // Simulate 1, 2, 3, 4 soft navigations (previously even navigations became a 2x/4x no-op)
        for (let nav = 1; nav <= 4; nav++) {
            document.dispatchEvent(new Event('astro:before-swap'))
            const btn = mountNavToggle()
            document.dispatchEvent(new Event('astro:page-load'))

            const before = getEffectiveNavTheme()
            const expectedAfter = before === 'dark' ? 'light' : 'dark'
            btn.click()

            expect(document.documentElement.getAttribute('data-theme')).toBe(expectedAfter)
            expect(btn.getAttribute('data-current-scheme')).toBe(expectedAfter)
            expect(localStorage.getItem(THEME_STORAGE_KEYS.scheme)).toBe(expectedAfter)
            expect(localStorage.getItem(THEME_STORAGE_KEYS.starlightScheme)).toBe(expectedAfter)
        }
    })

    it('stays in sync with huat-color-scheme written by floating ThemeSwitcher/DocFloatingActions', () => {
        // Floating switcher wrote 'light' to huat-color-scheme while starlight-theme was stale 'dark'
        localStorage.setItem(THEME_STORAGE_KEYS.scheme, 'light')
        localStorage.setItem(THEME_STORAGE_KEYS.starlightScheme, 'dark')

        const updatePickers = vi.fn()
        window.StarlightThemeProvider = { updatePickers }

        const btn = mountNavToggle()
        teardown = setupNavThemeToggleLifecycle()

        expect(btn.getAttribute('data-current-scheme')).toBe('light')

        btn.click()
        expect(document.documentElement.getAttribute('data-theme')).toBe('dark')
        expect(localStorage.getItem(THEME_STORAGE_KEYS.scheme)).toBe('dark')
        expect(localStorage.getItem(THEME_STORAGE_KEYS.starlightScheme)).toBe('dark')
        expect(updatePickers).toHaveBeenCalledWith('dark')

        delete window.StarlightThemeProvider
    })
})
