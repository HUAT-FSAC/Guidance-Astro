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

    const spaErrors: string[] = []
    page.on('pageerror', (error) => spaErrors.push(`pageerror: ${error.message}`))
    page.on('console', (message) => {
        if (message.type() === 'error') spaErrors.push(`console: ${message.text()}`)
    })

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

    // 加载遮罩必须在换入 DOM 中立即不可见且不拦截指针事件
    const loaderState = await page.evaluate(() => {
        const el = document.getElementById('pageLoader') as HTMLElement | null
        if (!el) return { present: false, display: 'none', pointerEvents: 'none' }
        const style = getComputedStyle(el)
        return { present: true, display: style.display, pointerEvents: style.pointerEvents }
    })
    expect(loaderState.display).toBe('none')

    // Hero 背景层仍在当前 DOM 中（非失效旧节点）
    await expect(page.locator('.hero-v2 .hero-bg').first()).toBeAttached()

    // 统计数字滚入视口后会真正开始计数，不会永久停留在 0+
    const secondStat = page.locator('.stat-item .value').nth(1)
    await secondStat.evaluate((el) => {
        el.scrollIntoView({ behavior: 'instant', block: 'center' })
    })
    await expect(secondStat).not.toHaveText('0+', { timeout: 10000 })
    const animatedValue = (await secondStat.textContent())?.trim() || ''
    expect(Number.parseInt(animatedValue, 10)).toBeGreaterThan(0)

    // 用即时滚动回到顶部（避免视差动画期间元素位置移动导致点击稳定性等待超时）
    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
    await page.locator('a.hero-cta').first().click({ timeout: 15000 })
    await expect(page).toHaveURL(/\/archive\/2024\/2024-learning-roadmap\/$/)

    // SPA 换页全过程不得触发 CSP 拦截或运行时错误（含 ClientRouter 重插的内联脚本）
    expect(spaErrors).toEqual([])
})

test('面包屑中间层级不产生 404 死链，归档目录落地页可访问', async ({ page, request }) => {
    for (const path of ['/archive/', '/en/archive/']) {
        const response = await request.get(path)
        expect(response.status()).toBe(200)
        await page.goto(path)
        await expect(page.locator('h1')).toHaveCount(1)
    }

    await page.goto('/archive/2025/planning-control/')
    const zhHrefs = await page
        .locator('nav.breadcrumbs a')
        .evaluateAll((els) => els.map((a) => a.getAttribute('href') || ''))
    expect(zhHrefs.length).toBeGreaterThan(0)
    for (const href of zhHrefs) {
        const res = await request.get(href, { maxRedirects: 0 })
        expect(res.status(), `zh breadcrumb ${href}`).toBeLessThan(400)
    }

    await page.goto('/en/archive/general/ros-installing/')
    const crumbText = (await page.locator('nav.breadcrumbs').textContent()) || ''
    expect(crumbText).toContain('Documentation Archive')
    expect(crumbText).not.toMatch(/[\u4e00-\u9fff]/)
    await expect(page.locator('nav.breadcrumbs a').first()).toHaveAttribute('href', '/en/')
})

test('移动端 390px 首页汉堡按钮可命中、抽屉开关正常且搜索入口不被遮挡', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/')
    await expect(page.locator('#pageLoader')).toBeHidden()

    const menuBtn = page.locator('[data-mobile-menu-button]')
    const searchBtn = page.locator('.header-search button:visible').first()
    await expect(menuBtn).toBeVisible()
    await expect(searchBtn).toBeVisible()

    const mBox = await menuBtn.boundingBox()
    const sBox = await searchBtn.boundingBox()
    expect(mBox).not.toBeNull()
    expect(sBox).not.toBeNull()
    if (mBox && sBox) {
        expect(mBox.x + mBox.width).toBeLessThanOrEqual(390)
        expect(mBox.width).toBeGreaterThanOrEqual(36)
        const overlapX =
            Math.min(mBox.x + mBox.width, sBox.x + sBox.width) - Math.max(mBox.x, sBox.x)
        const overlapY =
            Math.min(mBox.y + mBox.height, sBox.y + sBox.height) - Math.max(mBox.y, sBox.y)
        expect(overlapX > 0 && overlapY > 0).toBe(false)
    }

    await menuBtn.click()
    const drawer = page.locator('[data-mobile-nav-drawer]')
    await expect(drawer).toHaveAttribute('data-open', 'true')
    await expect(drawer).toBeVisible()

    await page.keyboard.press('Escape')
    await expect(drawer).toHaveAttribute('data-open', 'false')
    await expect(menuBtn).toHaveAttribute('aria-expanded', 'false')

    await menuBtn.click()
    await expect(drawer).toHaveAttribute('data-open', 'true')
    await page.locator('[data-mobile-nav-close]').click()
    await expect(drawer).toHaveAttribute('data-open', 'false')
    expect(await page.evaluate(() => document.body.style.overflow)).toBe('')
})

test('赛车展示页使用本地真实车图且 Tab 切换与键盘操作正常', async ({ page }) => {
    await page.goto('/cars/')
    const showcase = page.locator('.cars-showcase').first()
    await expect(showcase).toBeVisible()

    const firstImg = showcase.locator('.car-image').first()
    const src = await firstImg.getAttribute('src')
    expect(src).toBeTruthy()
    expect(src!.startsWith('/')).toBe(true)
    expect(src).not.toContain('unsplash.com')
    await expect
        .poll(() => firstImg.evaluate((img: HTMLImageElement) => img.naturalWidth))
        .toBeGreaterThan(0)

    const tabs = showcase.locator('.year-tab')
    expect(await tabs.count()).toBeGreaterThanOrEqual(3)

    await tabs.nth(1).click()
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true')

    await tabs.nth(1).focus()
    await page.keyboard.press('ArrowRight')
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true')
    await expect(tabs.nth(2)).toBeFocused()
})
