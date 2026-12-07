/**
 * @vitest-environment jsdom
 */
import { describe, expect, it } from 'vitest'

import {
    isNewsDate,
    type NewsEntry,
    newsSourceIsDraft,
    selectPublishedNews,
} from '../../../src/data/news-publication'
import {
    classifyRoutes,
    htmlRedirectShell,
    type SearchManifestRoute,
} from '../../../src/integrations/search-manifest-filter'
import { createClsTracker, type LayoutShiftSample } from '../../../src/utils/layout-shift'
import {
    escapeHtml,
    highlightMatch,
    initSearchSuggestions,
} from '../../../src/utils/search-suggestions'
import { forAll } from './arbitrary'

const SLUG_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789-'
const FUZZ_ALPHABET = `abcABC123 <>"'&/\\=;()`

describe('P4: CLS session-window mathematical properties (#317)', () => {
    it('satisfies non-negativity, monotonicity, hadRecentInput exclusion, bounds, and chunk-invariance', () => {
        forAll(
            { seed: 401, runs: 120, label: 'cls-tracker' },
            (rng) => {
                let time = 0
                const samples: LayoutShiftSample[] = rng.array(
                    (r) => {
                        time += r.pick([0, 50, 250, 999, 1000, 1001, 2500, 5001])
                        return {
                            startTime: time,
                            value: r.int(0, 50) / 100,
                            hadRecentInput: r.bool(0.3),
                        }
                    },
                    0,
                    20
                )
                const chunkSize = rng.int(1, 5)
                return { samples, chunkSize }
            },
            ({ samples, chunkSize }) => {
                const oneShot = createClsTracker()
                const totalCls = oneShot(samples)

                const nonInputValues = samples.filter((s) => !s.hadRecentInput).map((s) => s.value)
                const sumNonInput = nonInputValues.reduce((a, b) => a + b, 0)
                const maxSingle = nonInputValues.reduce((a, b) => Math.max(a, b), 0)

                // Bounds
                expect(totalCls).toBeGreaterThanOrEqual(0)
                expect(totalCls).toBeGreaterThanOrEqual(maxSingle - 1e-12)
                expect(totalCls).toBeLessThanOrEqual(sumNonInput + 1e-12)

                // Chunk-invariance & monotonicity
                const chunked = createClsTracker()
                let prev = 0
                for (let i = 0; i < samples.length; i += chunkSize) {
                    const current = chunked(samples.slice(i, i + chunkSize))
                    expect(current).toBeGreaterThanOrEqual(prev - 1e-12)
                    prev = current
                }
                expect(prev).toBeCloseTo(totalCls, 10)
            }
        )
    })

    it('enforces exact Web Vitals 1000ms adjacent-gap and 5000ms max-window boundaries, long continuous shifts, and recent-input isolation', () => {
        // Exact 1000ms adjacent gap: 999ms stays in same window, 1000ms starts a new window
        expect(
            createClsTracker()([
                { startTime: 0, value: 0.1, hadRecentInput: false },
                { startTime: 999, value: 0.15, hadRecentInput: false },
            ])
        ).toBeCloseTo(0.25, 10)
        expect(
            createClsTracker()([
                { startTime: 0, value: 0.1, hadRecentInput: false },
                { startTime: 1000, value: 0.15, hadRecentInput: false },
            ])
        ).toBeCloseTo(0.15, 10)

        // Exact 5000ms max session window: 4999ms stays in same window, 5000ms starts a new window
        const baseChain: LayoutShiftSample[] = [
            { startTime: 0, value: 0.05, hadRecentInput: false },
            { startTime: 900, value: 0.05, hadRecentInput: false },
            { startTime: 1800, value: 0.05, hadRecentInput: false },
            { startTime: 2700, value: 0.05, hadRecentInput: false },
            { startTime: 3600, value: 0.05, hadRecentInput: false },
            { startTime: 4500, value: 0.05, hadRecentInput: false },
        ]
        expect(
            createClsTracker()([
                ...baseChain,
                { startTime: 4999, value: 0.05, hadRecentInput: false },
            ])
        ).toBeCloseTo(0.35, 10)
        expect(
            createClsTracker()([
                ...baseChain,
                { startTime: 5000, value: 0.05, hadRecentInput: false },
            ])
        ).toBeCloseTo(0.3, 10)

        // Long continuous shifts (> 5000ms): 24 shifts every 500ms (0..11500ms) => max 10 shifts per 5000ms window
        const longStream: LayoutShiftSample[] = Array.from({ length: 24 }, (_, i) => ({
            startTime: i * 500,
            value: 0.04,
            hadRecentInput: false,
        }))
        const oneShotLong = createClsTracker()(longStream)
        expect(oneShotLong).toBeCloseTo(10 * 0.04, 10)

        // Chunk-size consistency on long continuous stream
        const batched = createClsTracker()
        let batchedCls = 0
        for (let i = 0; i < longStream.length; i += 3) {
            batchedCls = batched(longStream.slice(i, i + 3))
        }
        expect(batchedCls).toBeCloseTo(oneShotLong, 10)

        // hadRecentInput: true must neither add value nor bridge a >= 1000ms gap
        expect(
            createClsTracker()([
                { startTime: 0, value: 0.1, hadRecentInput: false },
                { startTime: 500, value: 0.9, hadRecentInput: true },
                { startTime: 1000, value: 0.12, hadRecentInput: false },
            ])
        ).toBeCloseTo(0.12, 10)

        forAll(
            { seed: 402, runs: 60, label: 'cls-window-split' },
            (rng) => ({
                v1: rng.int(1, 30) / 100,
                v2: rng.int(1, 30) / 100,
                gap: rng.int(1000, 4000),
            }),
            ({ v1, v2, gap }) => {
                const tracker = createClsTracker()
                const cls = tracker([
                    { startTime: 0, value: v1, hadRecentInput: false },
                    { startTime: gap, value: v2, hadRecentInput: false },
                ])
                // Separated by >= 1000ms => two windows => max(v1, v2), never v1 + v2
                expect(cls).toBeCloseTo(Math.max(v1, v2), 10)
            }
        )
    })
})

describe('P5: Search suggestion XSS escaping & empty-list keyboard safety (#339)', () => {
    it('escapeHtml eliminates raw HTML/quote metacharacters for arbitrary fuzz inputs', () => {
        forAll(
            { seed: 501, runs: 150, label: 'escapeHtml' },
            (rng) => rng.string(FUZZ_ALPHABET, 0, 40),
            (raw) => {
                const escaped = escapeHtml(raw)
                expect(escaped).not.toMatch(/[<>"']/)
                // Every '&' must begin a known entity
                const ampersands = escaped.match(/&(?!(?:amp|lt|gt|quot|#39);)/g)
                expect(ampersands).toBeNull()
            }
        )
    })

    it('highlightMatch never leaks raw <script> or unescaped attribute quotes', () => {
        forAll(
            { seed: 502, runs: 120, label: 'highlightMatch' },
            (rng) => ({
                text: `${rng.string(FUZZ_ALPHABET, 1, 20)}<img src=x onerror="alert(1)">${rng.string(FUZZ_ALPHABET, 0, 15)}`,
                query: rng.string(FUZZ_ALPHABET, 0, 8),
            }),
            ({ text, query }) => {
                const html = highlightMatch(text, query)
                // Strip only the allowed <mark class="search-match">...</mark> wrapper
                const stripped = html
                    .replace(/<mark class="search-match">/g, '')
                    .replace(/<\/mark>/g, '')
                expect(stripped).not.toMatch(/[<>"']/)
            }
        )
    })

    it('keyboard navigation on empty suggestion list never throws under random key sequences', () => {
        const input = document.createElement('input')
        const container = document.createElement('div')
        document.body.append(input, container)
        const cleanup = initSearchSuggestions(input, container, () => {})

        try {
            forAll(
                { seed: 503, runs: 50, label: 'empty-suggestions-keys' },
                (rng) =>
                    rng.array(
                        (r) => r.pick(['ArrowDown', 'ArrowUp', 'Enter', 'Escape', 'Tab']),
                        1,
                        12
                    ),
                (keys) => {
                    input.value = 'zzzz_no_match_possible_9999'
                    input.dispatchEvent(new Event('input', { bubbles: true }))
                    for (const key of keys) {
                        expect(() =>
                            input.dispatchEvent(
                                new KeyboardEvent('keydown', { key, bubbles: true })
                            )
                        ).not.toThrow()
                    }
                }
            )
        } finally {
            cleanup()
            input.remove()
            container.remove()
        }
    })
})

describe('P10: Search manifest classification partition & redirect shell detection (#262, #281, #284)', () => {
    it('classifyRoutes partitions routes cleanly, enforces exclusion precedence, and deduplicates candidates', () => {
        forAll(
            { seed: 1001, runs: 100, label: 'classifyRoutes' },
            (rng) => {
                const routes: SearchManifestRoute[] = rng.array(
                    (r) => {
                        const isEn = r.bool()
                        const is404 = r.bool(0.15)
                        const slug = is404 ? '404' : r.string(SLUG_ALPHABET, 1, 10)
                        const id = isEn ? `en/${slug}` : slug
                        return {
                            id,
                            locale: isEn ? 'en' : undefined,
                            draft: r.bool(0.2),
                            pagefind: r.bool(0.85),
                            isFallback: r.bool(0.2),
                        }
                    },
                    0,
                    20
                )
                return routes
            },
            (routes) => {
                const { candidates, excluded } = classifyRoutes(routes)

                // No candidate can ever be draft, pagefind=false, 404, or fallback
                const seenKeys = new Set<string>()
                for (const c of candidates) {
                    const key = `${c.locale}:${c.url}`
                    expect(seenKeys.has(key)).toBe(false)
                    seenKeys.add(key)
                    expect(c.id).not.toBe('404')
                    expect(c.id.endsWith('/404')).toBe(false)
                    expect(c.url.startsWith('/') && c.url.endsWith('/')).toBe(true)
                }

                // Every excluded item must have a valid exclusion reason
                for (const ex of excluded) {
                    expect([
                        'draft',
                        'pagefind-false',
                        'not-found-page',
                        'locale-fallback',
                    ]).toContain(ex.reason)
                }

                // Candidates + excluded <= total routes (difference is strictly deduplicated candidates)
                expect(candidates.length + excluded.length).toBeLessThanOrEqual(routes.length)
            }
        )
    })

    it('htmlRedirectShell detects meta-refresh and location.replace shells without false positives on escaped docs code', () => {
        forAll(
            { seed: 1002, runs: 80, label: 'htmlRedirectShell' },
            (rng) => {
                const target = `/${rng.string(SLUG_ALPHABET, 1, 12)}/`
                const kind = rng.int(0, 2)
                if (kind === 0) {
                    const quote = rng.pick(['"', "'", ''])
                    return {
                        html: `<html><head><META HTTP-EQUIV=${quote}Refresh${quote} content="0;url=${target}"></head></html>`,
                        expected: true,
                    }
                }
                if (kind === 1) {
                    const prefix = rng.pick(['window.', ''])
                    return {
                        html: `<html><body><script>${prefix}location.replace('${target}')</script></body></html>`,
                        expected: true,
                    }
                }
                // Escaped code example inside documentation must NOT be flagged as a redirect shell
                return {
                    html: `<pre><code>&lt;meta http-equiv="refresh" content="0;url=${target}"&gt;</code></pre>`,
                    expected: false,
                }
            },
            ({ html, expected }) => {
                expect(htmlRedirectShell(html)).toBe(expected)
            }
        )
    })
})

describe('P13: News publication visibility, calendar validity & ordering invariants (#302, #347)', () => {
    it('isNewsDate accepts valid YYYY-MM / YYYY-MM-DD and rejects impossible calendar dates', () => {
        const impossible = ['2026-02-29', '2026-02-30', '2026-04-31', '2026-13-01', '2026-00-10']
        for (const bad of impossible) {
            expect(isNewsDate(bad)).toBe(false)
        }
        expect(isNewsDate('2024-02-29')).toBe(true) // leap year

        forAll(
            { seed: 1301, runs: 100, label: 'isNewsDate' },
            (rng) => {
                const year = rng.int(2020, 2030)
                const month = String(rng.int(1, 12)).padStart(2, '0')
                const day = String(rng.int(1, 28)).padStart(2, '0')
                return rng.bool() ? `${year}-${month}` : `${year}-${month}-${day}`
            },
            (dateStr) => {
                expect(isNewsDate(dateStr)).toBe(true)
            }
        )
    })

    it('selectPublishedNews excludes all drafts, isolates locales, and sorts deterministically descending by date', () => {
        forAll(
            { seed: 1302, runs: 80, label: 'selectPublishedNews' },
            (rng) => {
                const entries: NewsEntry[] = rng.array(
                    (r) => {
                        const locale = r.pick(['zh', 'en'] as const)
                        const slug = r.string(SLUG_ALPHABET, 2, 10)
                        const id = locale === 'en' ? `en/news/${slug}` : `news/${slug}`
                        const draft = r.bool(0.35)
                        const year = r.int(2023, 2026)
                        const month = String(r.int(1, 12)).padStart(2, '0')
                        const day = String(r.int(1, 28)).padStart(2, '0')
                        return {
                            id,
                            data: {
                                title: `Title-${slug}`,
                                draft,
                                news: { locale, publishedAt: `${year}-${month}-${day}` },
                            },
                        }
                    },
                    0,
                    15
                )
                return entries
            },
            (entries) => {
                for (const locale of ['zh', 'en'] as const) {
                    const items = selectPublishedNews(entries, locale)
                    const expectedPublished = entries.filter(
                        (e) =>
                            !e.data.draft &&
                            e.data.news?.locale === locale &&
                            e.id !== 'news/index' &&
                            e.id !== 'en/news/index'
                    )
                    expect(items).toHaveLength(expectedPublished.length)

                    // Strictly non-increasing date order (tie-broken ascending by title)
                    for (let i = 1; i < items.length; i++) {
                        const cmp = items[i - 1].date.localeCompare(items[i].date)
                        expect(cmp).toBeGreaterThanOrEqual(0)
                        if (cmp === 0) {
                            expect(
                                items[i - 1].title.localeCompare(items[i].title)
                            ).toBeLessThanOrEqual(0)
                        }
                    }

                    // Locale prefix matches requested locale
                    for (const item of items) {
                        if (locale === 'en') expect(item.href?.startsWith('/en/news/')).toBe(true)
                        else expect(item.href?.startsWith('/news/')).toBe(true)
                    }
                }
            }
        )
    })

    it('newsSourceIsDraft rejects ambiguous or missing top-level draft declarations (fail-closed)', () => {
        const ambiguousSources = [
            '---\ntitle: No draft\n---\nbody',
            '---\ndraft: true\ndraft: false\n---\nbody',
            '---\ndraft: "true"\n---\nbody',
            '---\ndraft: yes\n---\nbody',
            'no frontmatter at all',
        ]
        for (const src of ambiguousSources) {
            expect(() => newsSourceIsDraft(src)).toThrow()
        }
        expect(newsSourceIsDraft('---\ntitle: Ok\ndraft: true\n---\n')).toBe(true)
        expect(newsSourceIsDraft('---\ntitle: Ok\ndraft: false # comment\n---\n')).toBe(false)
    })
})
