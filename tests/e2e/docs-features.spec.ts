import { expect, test } from '@playwright/test'

test.describe('文档功能', () => {
    test('文档中心进度条、分享与代码块一次验证', async ({ page }) => {
        await page.goto('/docs-center/')

        const progressBar = page.locator('#readingProgressBar')
        if (await progressBar.isVisible()) {
            const fill = page.locator('#readingProgressFill')
            await page.mouse.wheel(0, 300)
            await expect(fill).toBeVisible()
        }

        const shareBtn = page.locator('#share-toggle-btn')
        if (await shareBtn.isVisible()) {
            await shareBtn.click()
            const menu = page.locator('#share-menu')
            await expect(menu).toHaveClass(/open/)
            // ESC 关闭菜单
            await page.keyboard.press('Escape')
            await expect(menu).not.toHaveClass(/open/)
        }

        const codeBlocks = page.locator('pre code')
        // 不强制要求有代码块，但如果有则应正确渲染
        if ((await codeBlocks.count()) > 0) {
            await expect(codeBlocks.first()).toBeVisible()
        }
    })

    test('目录（TOC）在文档页显示', async ({ page }) => {
        // 流程与模板页标题充足（23 个 h2/h3），Starlight TOC 会渲染
        await page.goto('/docs-center/流程与模板/')
        // Starlight 的 TOC 组件
        const toc = page.locator('starlight-toc, nav[aria-label="On this page"]')
        await expect(toc.first()).toBeVisible()
    })

    test('阅读进度在直访、首页客户端导航进入、跨文档切换与离开后均正确工作且监听不累积（#318）', async ({
        page,
    }) => {
        await page.addInitScript(() => {
            const win = window as Window & {
                __readingProgressScrollSet?: Set<EventListenerOrEventListenerObject>
            }
            const active = new Set<EventListenerOrEventListenerObject>()
            win.__readingProgressScrollSet = active

            const rawAdd = window.addEventListener.bind(window)
            const rawRemove = window.removeEventListener.bind(window)

            window.addEventListener = function (
                type: string,
                listener: EventListenerOrEventListenerObject | null,
                options?: boolean | AddEventListenerOptions
            ) {
                if (
                    type === 'scroll' &&
                    listener &&
                    typeof listener === 'function' &&
                    listener.toString().includes('requestAnimationFrame') &&
                    !listener.toString().includes('updateParallax')
                ) {
                    active.add(listener)
                }
                return rawAdd(type, listener as EventListener, options)
            } as typeof window.addEventListener

            window.removeEventListener = function (
                type: string,
                listener: EventListenerOrEventListenerObject | null,
                options?: boolean | EventListenerOptions
            ) {
                if (type === 'scroll' && listener) {
                    active.delete(listener)
                }
                return rawRemove(type, listener as EventListener, options)
            } as typeof window.removeEventListener
        })

        // 1. 直访目标文档 /labs/，滚动后进度条宽度与百分比均更新
        await page.goto('/labs/')
        await expect(page.locator('#readingProgressFill')).toBeAttached()
        await page.evaluate(() => window.scrollTo(0, 1000))
        await expect
            .poll(async () =>
                page.evaluate(() => ({
                    width: document.getElementById('readingProgressFill')?.style.width ?? '',
                    percent: document.getElementById('progressPercent')?.textContent?.trim() ?? '',
                }))
            )
            .toEqual({
                width: expect.stringMatching(/^[1-9]\d*%$/),
                percent: expect.stringMatching(/^[1-9]\d*%$/),
            })

        // 2. 从首页同文档客户端导航（ClientRouter SPA）进入 /labs/，滚动同样更新进度
        await page.goto('/')
        await expect(page.locator('#readingProgressFill')).toHaveCount(0)
        await page.evaluate(() => {
            ;(window as Window & { __spaMarker?: string }).__spaMarker = 'same-doc-318'
        })

        await page.evaluate(() => {
            const a = document.createElement('a')
            a.href = '/labs/'
            a.id = 'test-spa-to-labs'
            a.textContent = 'Labs'
            document.body.appendChild(a)
            a.click()
        })
        await page.waitForURL('**/labs/')
        expect(
            await page.evaluate(() => (window as Window & { __spaMarker?: string }).__spaMarker)
        ).toBe('same-doc-318')

        await page.evaluate(() => window.scrollTo(0, 1000))
        const labsAfterSpa = await expect
            .poll(async () =>
                page.evaluate(() => {
                    const width = document.getElementById('readingProgressFill')?.style.width ?? ''
                    const percent =
                        document.getElementById('progressPercent')?.textContent?.trim() ?? ''
                    return width === percent && /^[1-9]\d*%$/.test(percent) ? percent : ''
                })
            )
            .toBeTruthy()
        expect(labsAfterSpa).toBeUndefined()

        // 保存第一篇文档的元素引用与离开前宽度
        const labsWidthBeforeLeave = await page.evaluate(() => {
            const fill = document.getElementById('readingProgressFill')
            ;(window as Window & { __detachedLabsFill?: HTMLElement | null }).__detachedLabsFill =
                fill
            return fill?.style.width ?? ''
        })
        expect(labsWidthBeforeLeave).toMatch(/^[1-9]\d*%$/)

        // 3. 客户端导航到第二篇文档 /join/：只有当前文档生效，旧文档脱离节点不再变化，监听不累积
        await page.evaluate(() => {
            const a = document.createElement('a')
            a.href = '/join/'
            document.body.appendChild(a)
            a.click()
        })
        await page.waitForURL('**/join/')
        expect(
            await page.evaluate(() => (window as Window & { __spaMarker?: string }).__spaMarker)
        ).toBe('same-doc-318')

        await page.evaluate(() => window.scrollTo(0, 600))
        await expect
            .poll(async () =>
                page.evaluate(() => ({
                    currentPercent:
                        document.getElementById('progressPercent')?.textContent?.trim() ?? '',
                    currentWidth: document.getElementById('readingProgressFill')?.style.width ?? '',
                    detachedLabsWidth:
                        (window as Window & { __detachedLabsFill?: HTMLElement | null })
                            .__detachedLabsFill?.style.width ?? '',
                    activeListeners:
                        (
                            window as Window & {
                                __readingProgressScrollSet?: Set<EventListenerOrEventListenerObject>
                            }
                        ).__readingProgressScrollSet?.size ?? -1,
                }))
            )
            .toEqual({
                currentPercent: expect.stringMatching(/^[1-9]\d*%$/),
                currentWidth: expect.stringMatching(/^[1-9]\d*%$/),
                detachedLabsWidth: labsWidthBeforeLeave,
                activeListeners: 1,
            })

        // 4. 反复跨文档与首页换页后，文档页监听恒为 1，离开回首页后监听清理为 0
        for (const target of ['/labs/', '/team/', '/join/']) {
            await page.evaluate((href) => {
                const a = document.createElement('a')
                a.href = href
                document.body.appendChild(a)
                a.click()
            }, target)
            await page.waitForURL(`**${target}`)
            expect(
                await page.evaluate(
                    () =>
                        (
                            window as Window & {
                                __readingProgressScrollSet?: Set<EventListenerOrEventListenerObject>
                            }
                        ).__readingProgressScrollSet?.size ?? -1
                )
            ).toBe(1)
        }

        await page.evaluate(() => {
            const a = document.createElement('a')
            a.href = '/'
            document.body.appendChild(a)
            a.click()
        })
        await page.waitForURL((url) => url.pathname === '/')
        expect(
            await page.evaluate(
                () =>
                    (
                        window as Window & {
                            __readingProgressScrollSet?: Set<EventListenerOrEventListenerObject>
                        }
                    ).__readingProgressScrollSet?.size ?? -1
            )
        ).toBe(0)
    })
})
