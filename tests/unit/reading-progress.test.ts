// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import {
    cleanupReadingProgress,
    computeScrollProgress,
    initReadingProgress,
    setupReadingProgressLifecycle,
} from '../../src/utils/reading-progress'

function mountReadingProgressDom(): {
    container: HTMLElement
    fill: HTMLElement
    percent: HTMLElement
    badge: HTMLElement
} {
    const container = document.createElement('div')
    container.className = 'reading-progress-container'
    container.innerHTML = `
        <div class="reading-progress-bar" id="readingProgressBar">
            <div class="reading-progress-fill" id="readingProgressFill"></div>
        </div>
        <div class="reading-time-badge" id="readingTimeBadge">
            <span class="progress-percent" id="progressPercent">0%</span>
        </div>
    `
    document.body.appendChild(container)
    return {
        container,
        fill: container.querySelector('#readingProgressFill') as HTMLElement,
        percent: container.querySelector('#progressPercent') as HTMLElement,
        badge: container.querySelector('#readingTimeBadge') as HTMLElement,
    }
}

function mockScrollMetrics(scrollTop: number, scrollHeight: number, innerHeight: number): void {
    Object.defineProperty(window, 'scrollY', {
        value: scrollTop,
        configurable: true,
        writable: true,
    })
    Object.defineProperty(window, 'innerHeight', {
        value: innerHeight,
        configurable: true,
        writable: true,
    })
    Object.defineProperty(document.documentElement, 'scrollHeight', {
        value: scrollHeight,
        configurable: true,
        writable: true,
    })
}

describe('reading-progress', () => {
    let teardown: (() => void) | null = null

    beforeEach(() => {
        document.body.innerHTML = ''
        mockScrollMetrics(0, 2000, 1000)
        vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb: FrameRequestCallback) => {
            cb(0)
            return 1
        })
        vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {})
    })

    afterEach(() => {
        teardown?.()
        teardown = null
        cleanupReadingProgress()
        vi.restoreAllMocks()
    })

    it('computeScrollProgress handles zero/negative docHeight and clamps 0..100', () => {
        expect(computeScrollProgress(0, 0)).toBe(100)
        expect(computeScrollProgress(100, -50)).toBe(100)
        expect(computeScrollProgress(310, 1000)).toBe(31)
        expect(computeScrollProgress(1500, 1000)).toBe(100)
        expect(computeScrollProgress(-20, 1000)).toBe(0)
    })

    it('updates width, percentage text, and badge scrolled class on scroll', () => {
        const { container, fill, percent, badge } = mountReadingProgressDom()
        const cleanup = initReadingProgress(container)

        expect(fill.style.width).toBe('0%')
        expect(percent.textContent).toBe('0%')
        expect(badge.classList.contains('scrolled')).toBe(false)

        mockScrollMetrics(310, 2000, 1000)
        window.dispatchEvent(new Event('scroll'))

        expect(fill.style.width).toBe('31%')
        expect(percent.textContent).toBe('31%')
        expect(badge.classList.contains('scrolled')).toBe(true)

        mockScrollMetrics(100, 2000, 1000)
        window.dispatchEvent(new Event('scroll'))

        expect(fill.style.width).toBe('10%')
        expect(percent.textContent).toBe('10%')
        expect(badge.classList.contains('scrolled')).toBe(false)

        cleanup()
    })

    it('sets 100% immediately when document is not scrollable (docHeight <= 0)', () => {
        mockScrollMetrics(0, 800, 1000)
        const { container, fill, percent } = mountReadingProgressDom()
        const cleanup = initReadingProgress(container)

        expect(fill.style.width).toBe('100%')
        expect(percent.textContent).toBe('100%')
        cleanup()
    })

    it('cleans up previous listener across SPA navigations and after leaving doc pages', () => {
        const addSpy = vi.spyOn(window, 'addEventListener')
        const removeSpy = vi.spyOn(window, 'removeEventListener')

        // 1. 首页（无阅读进度组件）初始化
        teardown = setupReadingProgressLifecycle()
        const countScrollListeners = () =>
            addSpy.mock.calls.filter(([type]) => type === 'scroll').length -
            removeSpy.mock.calls.filter(([type]) => type === 'scroll').length

        expect(countScrollListeners()).toBe(0)

        // 2. SPA 进入第一篇文档页
        document.dispatchEvent(new Event('astro:before-swap'))
        const doc1 = mountReadingProgressDom()
        document.dispatchEvent(new Event('astro:page-load'))
        expect(countScrollListeners()).toBe(1)

        mockScrollMetrics(400, 2000, 1000)
        window.dispatchEvent(new Event('scroll'))
        expect(doc1.fill.style.width).toBe('40%')
        expect(doc1.percent.textContent).toBe('40%')

        // 3. SPA 切换到第二篇文档页：旧节点不再更新，监听数量仍为 1
        document.dispatchEvent(new Event('astro:after-preparation'))
        document.dispatchEvent(new Event('astro:before-swap'))
        document.body.innerHTML = ''
        mockScrollMetrics(0, 3000, 1000)
        const doc2 = mountReadingProgressDom()
        document.dispatchEvent(new Event('astro:page-load'))
        expect(countScrollListeners()).toBe(1)
        expect(doc2.fill.style.width).toBe('0%')

        mockScrollMetrics(500, 3000, 1000)
        window.dispatchEvent(new Event('scroll'))
        expect(doc2.fill.style.width).toBe('25%')
        expect(doc2.percent.textContent).toBe('25%')
        // 第一篇文档的离场节点保持离开时的 40%，不被第二篇文档的滚动篡改
        expect(doc1.fill.style.width).toBe('40%')

        // 4. SPA 离开文档页回到首页：监听归零
        document.dispatchEvent(new Event('astro:after-preparation'))
        document.dispatchEvent(new Event('astro:before-swap'))
        document.body.innerHTML = '<main>home</main>'
        document.dispatchEvent(new Event('astro:page-load'))
        expect(countScrollListeners()).toBe(0)

        // 5. 重复调用 setupReadingProgressLifecycle 不会重复绑定监听
        setupReadingProgressLifecycle()
        document.body.innerHTML = ''
        mountReadingProgressDom()
        document.dispatchEvent(new Event('astro:page-load'))
        expect(countScrollListeners()).toBe(1)
    })
})
