export type NewsLocale = 'zh' | 'en'

export interface NewsEntry {
    id: string
    data: {
        title: string
        draft?: boolean
        news?: { locale: NewsLocale; publishedAt?: string }
    }
}

export interface NewsFeedItem {
    title: string
    date: string
    href?: string
}

// Keep the source's precision: YYYY-MM is a real month, not an invented day.
export function isNewsDate(value: string): boolean {
    if (!/^\d{4}-(0[1-9]|1[0-2])(?:-(0[1-9]|[12]\d|3[01]))?$/.test(value)) return false
    if (value.length === 7) return true
    const date = new Date(`${value}T00:00:00Z`)
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function newsArticleLocale(id: string): NewsLocale | undefined {
    if (id.startsWith('en/news/') && id !== 'en/news/index') return 'en'
    if (id.startsWith('news/') && id !== 'news/index') return 'zh'
    return undefined
}

export function selectPublishedNews(
    entries: readonly NewsEntry[],
    locale: NewsLocale
): NewsFeedItem[] {
    const result: NewsFeedItem[] = []
    for (const { id, data } of entries) {
        const expected = newsArticleLocale(id)
        if (!expected) continue
        const metadata = data.news
        if (!metadata || metadata.locale !== expected) {
            throw new Error(`Invalid news locale/metadata: ${id}`)
        }
        if (data.draft) continue
        if (!metadata.publishedAt || !isNewsDate(metadata.publishedAt)) {
            throw new Error(`Published news requires a valid date: ${id}`)
        }
        if (expected === locale) {
            result.push({ title: data.title, date: metadata.publishedAt, href: `/${id}/` })
        }
    }
    return sortNews(result)
}

export function sortNews(items: readonly NewsFeedItem[]): NewsFeedItem[] {
    return [...items].sort((a, b) => b.date.localeCompare(a.date) || a.title.localeCompare(b.title))
}

// The sitemap runs before Astro's content store exists. Require an explicit,
// canonical top-level draft boolean for news sources; reject ambiguity rather than publish.
export function newsSourceIsDraft(source: string): boolean {
    const block = /^\uFEFF?---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(source)?.[1]
    const fields = block?.split(/\r?\n/).filter((line) => /^draft\s*:/.test(line)) ?? []
    const value =
        fields.length === 1
            ? /^draft:[ \t]*(true|false)[ \t]*(?:#.*)?$/.exec(fields[0])?.[1]
            : undefined
    if (!value) throw new Error('News article must declare top-level draft: true or draft: false')
    return value === 'true'
}
