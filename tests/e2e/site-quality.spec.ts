import { expect, test } from '@playwright/test'

/**
 * 站点质量与视觉可用性回归（2026-12 全站体检修复）
 * 覆盖：CSP/控制台零报错、splash 默认 Hero 恢复、SPA 返回首页无加载遮罩残留、
 * 面包屑无 404 死链、移动端汉堡命中与抽屉交互、车型页本地图加载与 Tab 键盘切换。
 */

test('首页与核心落地页无控制台/CSP 错误且 h1 唯一、hero 完整', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(`pageerror: ${error.message}`))
    page.on('console', (message) => {
        if (message.type() === 'error') errors.push(`console: ${message.text()}`)
    })

    const checks: Array<[string, string]> = [
        ['/', 'HUAT FSAC'],
        ['/en/', 'HUAT FSAC'],
        ['/archive/2025/', '2025 赛季文档中心'],
        ['/en/archive/2025/', '2025 Season Documentation Center'],
        ['/docs-center/contributing/', '内容贡献指南'],
    ]
    for (const [path, expectedHeading] of checks) {
        await page.goto(path)
        await page.waitForTimeout(500)
        await expect(page.locator('h1')).toHaveCount(1)
        await expect(page.locator('h1')).toContainText(expectedHeading)
    }

    expect(errors).toEqual([])
})

test('SPA 从首页进入子页再回首页后 PageLoader 不遮挡、主按钮可点击且轮播仍存活', async ({
    page,
}) => {
    await page.goto('/')
    await expect(page.locator('#pageLoader')).toBeHidden()

    await page.evaluate(() => {
        ;(window as Window & { __spaAlive?: boolean }).__spaAlive = true
        const a = document.createElement('a')
        a.href = '/cars/'
        document.body.appendChild(a)
        a.click()
    })
    await expect(page).toHaveURL(/\/cars\/$/)

    await page.locator('.header-left').click()
    await expect(page).toHaveURL((url) => url.pathname === '/')
    expect(
        await page.evaluate(() => Boolean((window as Window & { __spaAlive?: boolean }).__spaAlive))
    ).toBe(true)

    // 加载遮罩必须在 DOM 中立即不可见且不拦截指针事件
    const loaderState = await page.evaluate(() => {
        const el = document.getElementById('pageLoader') as HTMLElement | null
        if (!el) return { present: false, display: 'none', pointerEvents: 'none' }
        const style = getComputedStyle(el)
        return { present: true, display: style.display, pointerEvents: style.pointerEvents }
    })
    expect(loaderState.display).toBe('none')

    // 统计数字滚入视口后能完成计数，不会永久停留在 0+
    const secondStat = page.locator('.stat-item .value').nth(1)
    const target = await secondStat.getAttribute('data-target')
    const suffix = (await secondStat.getAttribute('data-suffix')) || ''
    await secondStat.scrollIntoViewIfNeeded()
    await expect(secondStat).toHaveText(`${target}${suffix}`, { timeout: 5000 })

    await page.locator('a.hero-cta').first().click()
    await expect(page).toHaveURL(/\/archive\/2024\/2024-learning-roadmap\/$/)
})

test('面包屑中间层级不产生 404 死链，归档目录落地页可访问', async ({ page, request }) => {
    for (const path of ['/archive/', '/en/archive/']) {
        const response = await request.get(path)
        expect(response.status()).toBe(200)
        await page.goto(path)
        await expect(page.locator('h1')).toHaveCount(1)
    }

    const pages = [
        '/archive/2025/electrical/',
        '/archive/sensing/%E6%95%B0%E6%8D%AE%E9%9B%86%E7%9B%B8%E5%85%B3/dataset-labeling/',
        '/archive/2024/2024-learning-roadmap/',
        '/en/archive/2024/2024-learning-roadmap/',
    ]
    for (const path of pages) {
        await page.goto(path)
        const links = page.locator('nav.breadcrumbs a')
        const count = await links.count()
        for (let i = 0; i < count; i++) {
            const href = await links.nth(i).getAttribute('href')
            expect(href).toBeTruthy()
            const response = await request.get(href as string, { maxRedirects: 0 })
            expect(response.status(), `${path} breadcrumb -> ${href}`).toBeLessThan(400)
        }
    }
})

test('移动端 390px 首页汉堡按钮可命中、抽屉开关正常且搜索入口不被遮挡', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')

    const hitTest = (selector: string) =>
        page.evaluate((sel) => {
            const el = document.querySelector(sel) as HTMLElement
            const rect = el.getBoundingClientRect()
            const hit = document.elementFromPoint(
                rect.left + rect.width / 2,
                rect.top + rect.height / 2
            )
            return {
                visible: rect.width > 0 && rect.height > 0,
                inViewport:
                    rect.left >= 0 &&
                    rect.right <= window.innerWidth &&
                    rect.top >= 0 &&
                    rect.bottom <= window.innerHeight,
                hitSelf: Boolean(hit && (el === hit || el.contains(hit))),
                top: Math.round(rect.top),
            }
        }, selector)

    const menuHit = await hitTest('[data-mobile-menu-button]')
    expect(menuHit.visible).toBe(true)
    expect(menuHit.inViewport).toBe(true)
    expect(menuHit.hitSelf).toBe(true)
    expect(menuHit.top).toBeLessThan(64)

    const searchHit = await hitTest('site-search button[data-open-modal]')
    expect(searchHit.hitSelf).toBe(true)

    await page.click('[data-mobile-menu-button]')
    await expect(page.locator('[data-mobile-nav-drawer]')).toHaveAttribute('data-open', 'true')
    await expect(page.locator('[data-mobile-nav-drawer]')).toBeVisible()
    await page.locator('[data-mobile-nav-close]').click()
    await expect(page.locator('[data-mobile-nav-drawer]')).toHaveAttribute('data-open', 'false')
})

test('赛车展示页使用本地真实车图且 Tab 切换与键盘操作正常', async ({ page }) => {
    await page.goto('/cars/')
    const firstImg = page.locator('.car-panel.active .car-image')
    await expect(firstImg).toHaveJSProperty('complete', true)
    expect(await firstImg.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    expect(await firstImg.getAttribute('src')).toMatch(/^\/assets\//)

    await page.locator('.year-tab[data-year="2023"]').click()
    await expect(page.locator('.year-tab[data-year="2023"]')).toHaveAttribute(
        'aria-selected',
        'true'
    )
    await expect(page.locator('#car-panel-2023')).toBeVisible()
    await expect(page.locator('#car-panel-2024')).toBeHidden()

    await page.locator('.year-tab[data-year="2023"]').focus()
    await page.keyboard.press('ArrowRight')
    await expect(page.locator('.year-tab[data-year="2022"]')).toHaveAttribute(
        'aria-selected',
        'true'
    )
    await expect(page.locator('#car-panel-2022')).toBeVisible()
})
