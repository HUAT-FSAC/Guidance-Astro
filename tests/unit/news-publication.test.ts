import { describe, expect, it } from 'vitest'

import {
    isNewsDate,
    newsArticleLocale,
    newsSourceIsDraft,
    selectPublishedNews,
} from '../../src/data/news-publication'
import type { NewsEntry } from '../../src/data/news-publication'

describe('news publication contract (#302)', () => {
    const entries: NewsEntry[] = [
        {
            id: 'news/old',
            data: { title: '旧文', draft: false, news: { locale: 'zh', publishedAt: '2024-12' } },
        },
        {
            id: 'en/news/old',
            data: { title: 'Old', draft: false, news: { locale: 'en', publishedAt: '2024-12' } },
        },
        {
            id: 'news/new',
            data: {
                title: '新文',
                draft: false,
                news: { locale: 'zh', publishedAt: '2026-01-02' },
            },
        },
        {
            id: 'news/hidden',
            data: { title: 'Draft', draft: true, news: { locale: 'zh' } },
        },
        { id: 'news', data: { title: 'Index' } },
    ]

    it('projects published entries by locale, sorts them and preserves route IDs', () => {
        expect(selectPublishedNews(entries, 'zh')).toEqual([
            { title: '新文', date: '2026-01-02', href: '/news/new/' },
            { title: '旧文', date: '2024-12', href: '/news/old/' },
        ])
        expect(selectPublishedNews(entries, 'en')).toEqual([
            { title: 'Old', date: '2024-12', href: '/en/news/old/' },
        ])
        expect(newsArticleLocale('en/news/index')).toBeUndefined()
    })

    it('fails closed on absent or mismatched article metadata', () => {
        expect(() =>
            selectPublishedNews([{ id: 'news/missing', data: { title: 'Missing' } }], 'zh')
        ).toThrow('Invalid news locale/metadata')
        expect(() =>
            selectPublishedNews(
                [{ id: 'news/wrong', data: { title: 'Wrong', news: { locale: 'en' } } }],
                'en'
            )
        ).toThrow('Invalid news locale/metadata')
        expect(() =>
            selectPublishedNews(
                [{ id: 'news/no-date', data: { title: 'No date', news: { locale: 'zh' } } }],
                'zh'
            )
        ).toThrow('Published news requires a valid date')
    })

    it('keeps month precision and rejects impossible calendar dates', () => {
        expect(isNewsDate('2024-12')).toBe(true)
        expect(isNewsDate('2024-02-29')).toBe(true)
        expect(isNewsDate('2025-02-29')).toBe(false)
        expect(isNewsDate('2024-13')).toBe(false)
    })

    it('reads only the canonical frontmatter draft flag before sitemap construction', () => {
        expect(newsSourceIsDraft('---\r\ntitle: x\r\ndraft: true # draft\r\n---\r\n')).toBe(true)
        expect(newsSourceIsDraft('---\ntitle: x\ndraft: false\n---\ndraft: true\n')).toBe(false)
        expect(() => newsSourceIsDraft('---\ntitle: x\n---\n')).toThrow()
        expect(() => newsSourceIsDraft('---\ndraft: false\ndraft: true\n---\n')).toThrow()
    })
})
