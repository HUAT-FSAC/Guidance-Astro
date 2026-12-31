// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from 'vitest'
import { MockIntersectionObserver } from './setup-browser'
import {
    cleanupReadingProgress,
    initReadingProgress,
    setupReadingProgressLifecycle,
} from '../../src/utils/reading-progress'
import { destroyStatsCounters, initStatsCounters } from '../../src/utils/stats-counter'
import { installScriptNonceGuard } from '../../src/utils/script-nonce-guard'

function mountProgressDom(): HTMLElement {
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
    return container
}

function mockScrollY(value: number): void {
    Object.defineProperty(window, 'scrollY', {
        value,
        configurable: true,
        writable: true,
    })
}

describe('SPA 生命周期边界分支补充（覆盖率与幂等契约）', () => {
    afterEach(() => {
        cleanupReadingProgress()
        destroyStatsCounters()
        document.body.innerHTML = ''
        mockScrollY(0)
        vi.restoreAllMocks()
    })

    it('阅读进度在缺少百分比节点时不绑定监听，容器为空时回退文档查找', () => {
        document.body.innerHTML = `
            <div id="readingProgressFill"></div>
            <div class="reading-progress-container">
                <div id="readingProgressFill-inner"></div>
            </div>
        `
        const incomplete = document.querySelector('.reading-progress-container') as HTMLElement
        const addSpy = vi.spyOn(window, 'addEventListener')
        const cleanup = initReadingProgress(incomplete)
        expect(addSpy.mock.calls.filter(([type]) => type === 'scroll')).toHaveLength(0)
        cleanup()

        // 容器内没有节点时回退 document.getElementById 查找（覆盖 ?? 回退分支与无 badge 分支）
        document.body.innerHTML = `
            <div id="readingProgressFill"></div>
            <div id="progressPercent"></div>
        `
        const all = initReadingProgress(incomplete)
        expect(document.getElementById('progressPercent')?.textContent).toBe('100%')
        all()
        cleanupReadingProgress()
        cleanupReadingProgress()
    })

    it('阅读进度 rAF 节流、脱离 DOM 守卫、disposed 守卫与回调清理幂等', () => {
        const container = mountProgressDom()
        const percent = container.querySelector('#progressPercent') as HTMLElement
        const fill = container.querySelector('#readingProgressFill') as HTMLElement
        const rafQueue: FrameRequestCallback[] = []
        vi.spyOn(window, 'requestAnimationFrame').mockImplementation((cb) => {
            rafQueue.push(cb)
            return rafQueue.length
        })
        vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {})

        Object.defineProperty(document.documentElement, 'scrollHeight', {
            value: 4000,
            configurable: true,
        })
        Object.defineProperty(window, 'innerHeight', {
            value: 1000,
            configurable: true,
        })

        // 先绑定旧实例，再绑定新实例使旧 cleanup 的 activeCleanup 不相等
        const cleanupOld = initReadingProgress(container)
        const cleanupCurrent = initReadingProgress(container)
        cleanupOld() // activeCleanup !== cleanupOld 分支

        mockScrollY(300)
        window.dispatchEvent(new Event('scroll'))
        window.dispatchEvent(new Event('scroll')) // ticking 为 true 的短路分支
        expect(rafQueue.length).toBe(1)

        // 脱离 DOM 时 updateProgress 直接返回
        percent.remove()
        const flush = rafQueue.splice(0)
        flush.forEach((cb) => cb(16))
        expect(fill.style.width).toBe('0%')

        cleanupCurrent()
        window.dispatchEvent(new Event('scroll')) // disposed 为 true 短路分支
        expect(rafQueue.length).toBe(0)
        cleanupCurrent() // 重复 cleanup 幂等
    })

    it('阅读进度生命周期可 teardown 后重建，且同一容器 page-load 同步幂等', () => {
        const addSpy = vi.spyOn(window, 'addEventListener')
        const removeSpy = vi.spyOn(window, 'removeEventListener')
        const scrollCount = () =>
            addSpy.mock.calls.filter(([t]) => t === 'scroll').length -
            removeSpy.mock.calls.filter(([t]) => t === 'scroll').length

        const teardown1 = setupReadingProgressLifecycle()
        mountProgressDom()
        document.dispatchEvent(new Event('astro:after-swap'))
        expect(scrollCount()).toBe(1)

        // 同一容器重复同步不重复绑定
        document.dispatchEvent(new Event('astro:page-load'))
        expect(scrollCount()).toBe(1)

        const second = setupReadingProgressLifecycle()
        expect(second).toBe(teardown1)

        teardown1()
        expect(scrollCount()).toBe(0)
        teardown1() // 重复 teardown 幂等

        const teardown2 = setupReadingProgressLifecycle()
        mountProgressDom()
        document.dispatchEvent(new Event('astro:before-swap'))
        expect(scrollCount()).toBe(0)
        document.dispatchEvent(new Event('astro:page-load'))
        expect(scrollCount()).toBe(1)
        teardown2()
        expect(scrollCount()).toBe(0)
    })

    it('统计计数器在 PageLoader 显示期间等待事件，重复信号只启动一次且跳过已动画节点', () => {
        MockIntersectionObserver.observed.length = 0
        MockIntersectionObserver.instances.length = 0
        document.body.innerHTML = `
            <div id="pageLoader"></div>
            <div class="stat-item"><div class="value" data-target="50" data-suffix="+">50+</div></div>
            <div class="stat-item"><div class="value" data-target="7" data-animated="true">7+</div></div>
        `
        const counters = document.querySelectorAll<HTMLElement>('.stat-item .value')

        initStatsCounters()
        expect(MockIntersectionObserver.instances.length).toBe(0)

        // 重复 init 会先执行上一实例的 cleanup
        initStatsCounters()
        window.dispatchEvent(new Event('pageLoaderHidden'))
        window.dispatchEvent(new Event('pageLoaderHidden')) // started 为 true 短路分支
        expect(MockIntersectionObserver.instances.length).toBe(1)

        const observer = MockIntersectionObserver.instances[0]
        // 非交集项跳过、无 suffix 默认空串、已 animated 项跳过
        observer.trigger(counters[0], false)
        observer.trigger(counters[0], true)
        observer.trigger(counters[1], true)
        observer.trigger(counters[0], true) // 同一节点第二次进入因 dataset.animated 跳过
        expect(counters[1].textContent).toBe('7+')
    })

    it('SPA before-swap 将新文档脚本 nonce 改写为首屏生效 nonce，并改写 data: 哨兵脚本', () => {
        const origInsert = Element.prototype.insertAdjacentHTML
        try {
            document.body.innerHTML = ''
            const host = document.createElement('script')
            host.setAttribute('nonce', 'nonce-live-abc123')
            document.body.appendChild(host)

            installScriptNonceGuard()
            installScriptNonceGuard() // 幂等注册

            const newDoc = new DOMParser().parseFromString(
                '<script src="/a.js" nonce="new-page-nonce-1"></script><script nonce="new-page-nonce-2">let a=1</script>',
                'text/html'
            )
            const ev = new Event('astro:before-swap') as Event & { newDocument?: Document }
            ev.newDocument = newDoc
            document.dispatchEvent(ev)

            const scripts = newDoc.querySelectorAll('script')
            expect(scripts[0].getAttribute('nonce')).toBe('nonce-live-abc123')
            expect(scripts[1].getAttribute('nonce')).toBe('nonce-live-abc123')

            const box = document.createElement('div')
            document.body.appendChild(box)
            box.insertAdjacentHTML(
                'beforeend',
                '<script type="module" src="data:application/javascript,"/>'
            )
            const inserted = box.lastElementChild as HTMLScriptElement
            expect(inserted.tagName).toBe('SCRIPT')
            expect(inserted.getAttribute('src')).toBeNull()
            expect(inserted.getAttribute('nonce')).toBe('nonce-live-abc123')

            box.insertAdjacentHTML('beforeend', '<span>ok</span>')
            expect(box.lastElementChild?.tagName).toBe('SPAN')

            // 连入文档后复制属性得到的空 nonce 会由窄补丁写回首屏 nonce
            const recreated = document.createElement('script')
            recreated.setAttribute('nonce', '')
            expect(recreated.getAttribute('nonce')).toBe('nonce-live-abc123')
            recreated.setAttribute('nonce', 'explicit-nonce')
            expect(recreated.nonce).toBe('explicit-nonce')
        } finally {
            Element.prototype.insertAdjacentHTML = origInsert
        }
    })

    it('统计计数器对 loaded 或 display:none 的 PageLoader 直接启动，并在重复 init 时清理旧观察器', () => {
        MockIntersectionObserver.instances.length = 0
        document.body.innerHTML = `
            <div id="pageLoader" class="loaded"></div>
            <div class="stat-item"><div class="value" data-target="10">10</div></div>
        `
        initStatsCounters()
        expect(MockIntersectionObserver.instances.length).toBe(1)

        // loader 无 loaded 类但 display 已为 none 时也不视为激活
        const loader = document.getElementById('pageLoader') as HTMLElement
        loader.classList.remove('loaded')
        loader.style.display = 'none'
        initStatsCounters()
        expect(MockIntersectionObserver.instances.length).toBe(2)
    })
})
