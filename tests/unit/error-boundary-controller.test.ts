// @vitest-environment jsdom
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
    type BoundaryTexts,
    classifyError,
    setupErrorBoundaryLifecycle,
} from '../../src/utils/error-boundary-controller'
import { createErrorInfo, ErrorType, triggerError } from '../../src/utils/error-handler'

function mountBoundaryDom(texts: BoundaryTexts) {
    document.body.innerHTML = `
        <div id="error-boundary" style="display: none;" data-error-texts='${JSON.stringify(texts)}'>
            <div id="error-badge">${texts.badgeRecoverable ?? ''}</div>
            <div id="error-icon">⚠️</div>
            <h2 id="error-title">${texts.title ?? ''}</h2>
            <pre id="error-stack"></pre>
            <button id="error-recover-btn" type="button">Recover</button>
            <button id="error-retry-btn" type="button">Reload</button>
            <button id="error-report-btn" type="button">Report</button>
        </div>
    `
}

describe('error-boundary-controller (#328)', () => {
    let teardown: (() => void) | null = null

    afterEach(() => {
        teardown?.()
        teardown = null
        document.body.innerHTML = ''
        vi.restoreAllMocks()
    })

    it('contains no inline onclick attribute in ErrorBoundary.astro (CSP compliance)', () => {
        const source = readFileSync(
            resolve(process.cwd(), 'src/components/ErrorBoundary.astro'),
            'utf8'
        )
        expect(source).not.toMatch(/\bonclick\s*=/i)
        expect(source).toContain('id="error-retry-btn"')
    })

    it('stays registered after initial astro:page-load and wires reload/recover/report without inline handlers', () => {
        mountBoundaryDom({
            badgeRecoverable: '可恢复',
            badgeFatal: '严重错误',
            title: '页面异常',
            titleFatal: '严重页面异常',
            reportSubject: '错误反馈',
            reportErrorLabel: '错误信息',
            reportPageLabel: '页面',
            reportTimeLabel: '时间',
            reportBrowserLabel: '浏览器',
            unknownError: '未知错误',
        })

        const reload = vi.fn()
        const openReport = vi.fn()
        teardown = setupErrorBoundaryLifecycle({ reload, openReport })

        // Simulate ClientRouter initial page-load (previously unregistered ErrorBoundary permanently)
        document.dispatchEvent(new Event('astro:page-load'))

        triggerError(createErrorInfo(ErrorType.COMPONENT_ERROR, 'Loading chunk failed'))

        const boundary = document.getElementById('error-boundary')!
        const badge = document.getElementById('error-badge')!
        const recoverBtn = document.getElementById('error-recover-btn')!
        const retryBtn = document.getElementById('error-retry-btn')!
        const reportBtn = document.getElementById('error-report-btn')!

        expect(boundary.style.display).toBe('flex')
        expect(badge.textContent).toBe('可恢复')
        expect(recoverBtn.style.display).toBe('inline-flex')

        retryBtn.click()
        expect(reload).toHaveBeenCalledTimes(1)

        reportBtn.click()
        expect(openReport).toHaveBeenCalledTimes(1)
        expect(openReport.mock.calls[0][0]).toContain(encodeURIComponent('错误反馈'))
        expect(openReport.mock.calls[0][0]).toContain(encodeURIComponent('Loading chunk failed'))

        recoverBtn.click()
        expect(boundary.style.display).toBe('none')
    })

    it('refreshes button listeners and localized texts across astro:before-swap and astro:page-load', () => {
        mountBoundaryDom({
            badgeFatal: '致命错误',
            titleFatal: '页面崩溃',
            reportSubject: '中文报告',
        })

        const reload = vi.fn()
        const openReport = vi.fn()
        teardown = setupErrorBoundaryLifecycle({ reload, openReport })

        // Simulate SPA navigation from Chinese page to English page
        document.dispatchEvent(new Event('astro:before-swap'))
        mountBoundaryDom({
            badgeFatal: 'Fatal Error',
            titleFatal: 'Something Went Wrong',
            reportSubject: 'English Report',
        })
        document.dispatchEvent(new Event('astro:page-load'))

        triggerError(createErrorInfo(ErrorType.COMPONENT_ERROR, 'Render crash'))

        expect(document.getElementById('error-boundary')!.style.display).toBe('flex')
        expect(document.getElementById('error-badge')!.textContent).toBe('Fatal Error')
        expect(document.getElementById('error-title')!.textContent).toBe('Something Went Wrong')
        expect(document.getElementById('error-recover-btn')!.style.display).toBe('none')

        // Reload fires exactly once (no duplicate listener accumulation)
        document.getElementById('error-retry-btn')!.click()
        expect(reload).toHaveBeenCalledTimes(1)

        document.getElementById('error-report-btn')!.click()
        expect(openReport).toHaveBeenCalledTimes(1)
        expect(openReport.mock.calls[0][0]).toContain(encodeURIComponent('English Report'))
    })

    it('classifies recoverable vs fatal errors accurately', () => {
        expect(classifyError(createErrorInfo(ErrorType.NETWORK_ERROR, 'timeout'))).toBe(
            'recoverable'
        )
        expect(classifyError(createErrorInfo(ErrorType.IMAGE_ERROR, '404'))).toBe('recoverable')
        expect(
            classifyError(createErrorInfo(ErrorType.COMPONENT_ERROR, 'ChunkLoadError: foo'))
        ).toBe('recoverable')
        expect(classifyError(createErrorInfo(ErrorType.COMPONENT_ERROR, 'TypeError: boom'))).toBe(
            'fatal'
        )
    })
})
