export interface NavItem {
    label: string
    href: string
}

export function getNavItems(locale: 'zh' | 'en' = 'zh'): NavItem[] {
    if (locale === 'en') {
        return [
            { label: 'Home', href: '/en/' },
            { label: 'Team', href: '/en/team/' },
            { label: 'Cars', href: '/en/cars/' },
            { label: 'Docs', href: '/en/docs-center/' },
            { label: 'Join Us', href: '/en/join/' },
        ]
    }
    return [
        { label: '首页', href: '/' },
        { label: '关于我们', href: '/team/' },
        { label: '关于赛车', href: '/cars/' },
        { label: '学习模块', href: '/docs-center/' },
        { label: '加入我们', href: '/join/' },
    ]
}

export function isEnglishPath(pathname: string): boolean {
    return pathname === '/en' || pathname.startsWith('/en/')
}

export function isHomePath(pathname: string): boolean {
    const normalized = pathname.replace(/\/+$/, '') || '/'
    return normalized === '/' || normalized === '/en'
}

export function getMobileNavItems(locale: 'zh' | 'en' = 'zh'): { label: string; link: string }[] {
    const items =
        locale === 'en'
            ? [
                  { label: '🏠 Home', link: '/en/' },
                  { label: '🤝 Join Us', link: '/en/join/' },
                  { label: '👥 Team', link: '/en/team/' },
                  { label: '🚗 Cars', link: '/en/cars/' },
                  { label: 'ℹ️ About FS', link: '/en/about-fs/' },
                  { label: '📚 Learning Roadmap', link: '/en/archive/2024/2024-learning-roadmap/' },
              ]
            : [
                  { label: '🏠 首页', link: '/' },
                  { label: '🤝 加入我们', link: '/join/' },
                  { label: '👥 团队', link: '/team/' },
                  { label: '🚗 赛车', link: '/cars/' },
                  { label: 'ℹ️ 关于 Formula Student', link: '/about-fs/' },
                  { label: '📚 2024 学习指南', link: '/archive/2024/2024-learning-roadmap/' },
              ]
    return items.map((item) => ({
        ...item,
        label: item.label
            .replace(/^\p{Extended_Pictographic}\s*/u, '')
            .replace(/^\uFE0F\s*/, '')
            .trim(),
    }))
}
