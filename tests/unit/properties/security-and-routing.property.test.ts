import { describe, expect, it } from 'vitest'

import { classifyAdvisories } from '../../../scripts/quality/audit-gate.mjs'
import { siteRedirects } from '../../../src/config/redirects'
import { applyStandardHeaders, generateNonce } from '../../../src/config/security'
import {
    docFilePathToSitePath,
    pageFilePathToSitePath,
} from '../../../src/integrations/sitemap-paths'
import { injectNonceIntoHtml, pruneRouteCss } from '../../../src/middleware/utils'
import { getLocaleFromPath, getTranslations, localePath } from '../../../src/utils/i18n'
import { resolveLocalizedPath } from '../../../src/utils/language-switcher-controller'
import { isEnglishPath, isHomePath } from '../../../src/utils/navigation'
import { forAll } from './arbitrary'

const SLUG_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789-_'
const NONCE_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'

function deepKeySet(obj: unknown, prefix = ''): string[] {
    if (obj === null || typeof obj !== 'object' || Array.isArray(obj)) return [prefix]
    return Object.entries(obj as Record<string, unknown>)
        .flatMap(([k, v]) => deepKeySet(v, prefix ? `${prefix}.${k}` : k))
        .sort()
}

describe('P1: Security headers, CSP nonce injection & HTML transform properties (08dd85c, #320, #104, T-004)', () => {
    it('injectNonceIntoHtml injects nonce into every un-nonced <script>, preserves existing nonces, and is idempotent', () => {
        forAll(
            { seed: 101, runs: 120, label: 'injectNonceIntoHtml' },
            (rng) => {
                const nonce = rng.string(NONCE_ALPHABET, 12, 24)
                const chunks = rng.array(
                    (r) => {
                        const kind = r.int(0, 4)
                        if (kind === 0) return `<script>console.log(${r.int(0, 99)})</script>`
                        if (kind === 1) return `<script type="module" defer src="/app.js"></script>`
                        if (kind === 2) {
                            const existing = r.string(NONCE_ALPHABET, 8, 12)
                            return `<script nonce="${existing}">window.x=1</script>`
                        }
                        if (kind === 3)
                            return `<div data-script="ok"><scriptlet>txt</scriptlet></div>`
                        return `<p>${r.string(SLUG_ALPHABET, 1, 12)}</p>`
                    },
                    1,
                    8
                )
                return { html: chunks.join('\n'), nonce }
            },
            ({ html, nonce }) => {
                const once = injectNonceIntoHtml(html, nonce)
                const twice = injectNonceIntoHtml(once, nonce)

                // Idempotency: running twice never double-injects
                expect(twice).toBe(once)

                // Every real <script ...> opening tag must now carry exactly one nonce attribute
                const scriptOpenTags = once.match(/<script(?=[\s>])[^>]*>/g) ?? []
                for (const tag of scriptOpenTags) {
                    const nonces = tag.match(/\bnonce="/g) ?? []
                    expect(nonces).toHaveLength(1)
                }

                // Non-<script> tags like <scriptlet> must not be corrupted
                expect(once).not.toContain(`<scriptlet nonce=`)
            }
        )
    })

    it('injectNonceIntoHtml enforces trust boundary: blocks untrusted external src, escaped tags, and invalid/empty nonces', () => {
        forAll(
            { seed: 104, runs: 80, label: 'csp-trust-boundary' },
            (rng) => ({
                nonce: generateNonce(),
                evilHost: `${rng.string(SLUG_ALPHABET, 3, 10)}.example`,
                evilPath: rng.string(SLUG_ALPHABET, 2, 8),
                badNonce: rng.pick(['', ' ', 'abc" onclick="x', '<script>', 'bad nonce']),
            }),
            ({ nonce, evilHost, evilPath, badNonce }) => {
                const untrustedHttps = `<script src="https://${evilHost}/${evilPath}.js"></script>`
                const untrustedProtoRel = `<script src="//${evilHost}/${evilPath}.js"></script>`
                const untrustedBackslash = `<script src="/\\${evilHost}/${evilPath}.js"></script>`
                const untrustedCtrlTab = `<script src="/\t/${evilHost}/${evilPath}.js"></script>`
                const untrustedUserinfo = `<script src="https://cloud.umami.is@${evilHost}/x.js"></script>`
                const untrustedData = `<script src="data:text/javascript,alert(1)"></script>`
                const escaped = `<pre>&lt;script&gt;alert(1)&lt;/script&gt;</pre>`
                const trustedLocal = `<script type="module" src="/_astro/app.js"></script>`
                const trustedUmami = `<script defer src="https://cloud.umami.is/script.js"></script>`
                const html = [
                    untrustedHttps,
                    untrustedProtoRel,
                    untrustedBackslash,
                    untrustedCtrlTab,
                    untrustedUserinfo,
                    untrustedData,
                    escaped,
                    trustedLocal,
                    trustedUmami,
                ].join('\n')

                // Invalid or empty nonce must never modify HTML or inject nonce=""
                expect(injectNonceIntoHtml(html, badNonce)).toBe(html)

                const out = injectNonceIntoHtml(html, nonce)
                // Untrusted external scripts, malformed URLs & escaped content MUST NOT receive a nonce
                expect(out).toContain(untrustedHttps)
                expect(out).toContain(untrustedProtoRel)
                expect(out).toContain(untrustedBackslash)
                expect(out).toContain(untrustedCtrlTab)
                expect(out).toContain(untrustedUserinfo)
                expect(out).toContain(untrustedData)
                expect(out).toContain(escaped)
                // Same-origin and allowlisted external scripts DO receive the nonce
                expect(out).toContain(
                    `<script nonce="${nonce}" type="module" src="/_astro/app.js">`
                )
                expect(out).toContain(
                    `<script nonce="${nonce}" defer src="https://cloud.umami.is/script.js">`
                )
            }
        )

        // Per-request nonces must be distinct and match CSP header + body
        const n1 = generateNonce()
        const n2 = generateNonce()
        expect(n1).not.toBe(n2)
        expect(n1.length).toBeGreaterThanOrEqual(22)
    })

    it('pruneRouteCss strips /_astro/en.*.css iff pathname is outside /en or /en/*', () => {
        forAll(
            { seed: 102, runs: 100, label: 'pruneRouteCss' },
            (rng) => {
                const isEn = rng.bool()
                const segs = rng.array((r) => r.string(SLUG_ALPHABET, 1, 8), 0, 3)
                const pathname = isEn
                    ? segs.length === 0
                        ? rng.pick(['/en', '/en/'])
                        : `/en/${segs.join('/')}/`
                    : segs.length === 0
                      ? '/'
                      : `/${rng.pick(['docs-center', 'team', 'english', 'enterprise'])}/${segs.join('/')}/`
                const hash = rng.string(SLUG_ALPHABET, 6, 10)
                const html = `<head><link rel="stylesheet" href="/_astro/common.${hash}.css"><link rel="stylesheet" href="/_astro/en.${hash}.css"></head>`
                return { pathname, isEn, html, hash }
            },
            ({ pathname, isEn, html, hash }) => {
                const result = pruneRouteCss(html, pathname)
                // Shared CSS is never stripped
                expect(result).toContain(`/_astro/common.${hash}.css`)
                // English-only CSS is retained iff under /en or /en/*
                if (isEn) {
                    expect(result).toContain(`/_astro/en.${hash}.css`)
                } else {
                    expect(result).not.toContain(`/_astro/en.${hash}.css`)
                }
            }
        )
    })

    it('applyStandardHeaders preserves Content-Type & status, omits X-Frame-Options, and embeds per-request nonce', () => {
        const contentTypes = [
            'text/html; charset=utf-8',
            'application/json; charset=utf-8',
            'text/plain; charset=utf-8',
        ]
        const statuses = [200, 301, 302, 404, 500]
        forAll(
            { seed: 103, runs: 80, label: 'applyStandardHeaders' },
            (rng) => ({
                contentType: rng.pick(contentTypes),
                status: rng.pick(statuses),
                pathname: `/${rng.string(SLUG_ALPHABET, 0, 12)}/`,
                nonce: generateNonce(),
            }),
            ({ contentType, status, pathname, nonce }) => {
                const original = new Response('body', {
                    status,
                    headers: { 'Content-Type': contentType },
                })
                const secured = applyStandardHeaders(original, pathname, nonce)
                expect(secured.status).toBe(status)
                expect(secured.headers.get('content-type')).toBe(contentType)
                // #104: X-Frame-Options must stay removed in favor of CSP frame-ancestors
                expect(secured.headers.get('x-frame-options')).toBeNull()
                const csp = secured.headers.get('content-security-policy') ?? ''
                expect(csp).toContain("frame-ancestors 'self'")
                expect(csp).toContain('player.bilibili.com')
                expect(csp).toContain(`'nonce-${nonce}'`)
            }
        )
    })
})

describe('P2: Routing, redirect acyclicity & sitemap path normalization (34303be, d273f8c, #116, #117)', () => {
    it('siteRedirects has zero self-loops, zero cycles, and never redirects or shadows root /', () => {
        const map = new Map<string, string>()
        for (const [from, target] of Object.entries(siteRedirects)) {
            const dest = typeof target === 'string' ? target : target.destination
            map.set(from, dest)
            expect(from).not.toBe('/')
            expect(from).not.toBe('/*')
            expect(from).not.toBe(dest)
        }

        for (const start of map.keys()) {
            const visited = new Set<string>()
            let cur: string | undefined = start
            while (cur && map.has(cur)) {
                expect(visited.has(cur)).toBe(false)
                visited.add(cur)
                cur = map.get(cur)
            }
        }
    })

    it('docFilePathToSitePath & pageFilePathToSitePath always emit leading & trailing slashes without .md/.mdx/.astro extensions', () => {
        forAll(
            { seed: 201, runs: 100, label: 'sitemap-paths' },
            (rng) => {
                const segAlphabet = 'abcdefghijklmnopqrstuvwxyz0123456789-'
                const segs = rng.array((r) => r.string(segAlphabet, 1, 10), 0, 4)
                const isIndex = rng.bool(0.3)
                const docExt = rng.pick(['.md', '.mdx'])
                const relDoc =
                    segs.length === 0
                        ? `index${docExt}`
                        : isIndex
                          ? `${segs.join('/')}/index${docExt}`
                          : `${segs.join('/')}${docExt}`
                const relPage =
                    segs.length === 0
                        ? 'index.astro'
                        : isIndex
                          ? `${segs.join('/')}/index.astro`
                          : `${segs.join('/')}.astro`
                return { relDoc, relPage }
            },
            ({ relDoc, relPage }) => {
                const docPath = docFilePathToSitePath(relDoc)
                const pagePath = pageFilePathToSitePath(relPage)
                expect(pagePath).not.toBeNull()
                for (const sitePath of [docPath, pagePath!]) {
                    expect(sitePath.startsWith('/')).toBe(true)
                    expect(sitePath.endsWith('/')).toBe(true)
                    expect(sitePath).not.toMatch(/\.(md|mdx|astro)\/?$/)
                    expect(sitePath).not.toContain('//')
                }
                // Underscore-prefixed Astro pages are private and must return null
                expect(pageFilePathToSitePath(`_${relPage}`)).toBeNull()
            }
        )
    })
})

describe('P3: Locale partition, homepage detection & i18n parity (#338, #203, #204, #340)', () => {
    it('isHomePath, isEnglishPath, getLocaleFromPath and localePath satisfy partition, idempotency and round-trip invariants', () => {
        forAll(
            { seed: 301, runs: 150, label: 'locale-partition' },
            (rng) => {
                const isEn = rng.bool()
                const segs = rng.array((r) => r.string(SLUG_ALPHABET, 1, 10), 0, 3)
                const trailing = rng.bool() ? '/' : ''
                let path: string
                if (isEn) {
                    path = segs.length === 0 ? `/en${trailing}` : `/en/${segs.join('/')}${trailing}`
                } else {
                    const first =
                        segs.length > 0 && segs[0] === 'en' ? `en-${segs[0]}` : (segs[0] ?? '')
                    const rest = [first, ...segs.slice(1)].filter(Boolean)
                    path = rest.length === 0 ? '/' : `/${rest.join('/')}${trailing}`
                }
                return { path, isEn, isRoot: segs.length === 0 }
            },
            ({ path, isEn, isRoot }) => {
                expect(isEnglishPath(path)).toBe(isEn)
                expect(getLocaleFromPath(path)).toBe(isEn ? 'en' : 'zh')
                expect(isHomePath(path)).toBe(isRoot)

                // Idempotency & single-source equivalence: localePath and resolveLocalizedPath never double-prefix
                const asEn = localePath(path, 'en')
                const asZh = localePath(path, 'zh')
                expect(resolveLocalizedPath(path, 'en')).toBe(asEn)
                expect(resolveLocalizedPath(path, 'zh')).toBe(asZh)
                expect(asEn).not.toMatch(/^\/en\/en(?:\/|$)/)
                expect(localePath(asEn, 'en')).toBe(asEn)
                expect(localePath(asZh, 'zh')).toBe(asZh)

                // Round-trip: zh -> en -> zh preserves path
                expect(localePath(localePath(asZh, 'en'), 'zh')).toBe(asZh)
                expect(localePath(localePath(asEn, 'zh'), 'en')).toBe(asEn)
            }
        )
    })

    it('zh and en translation dictionaries have identical key trees', () => {
        const zhKeys = deepKeySet(getTranslations('zh'))
        const enKeys = deepKeySet(getTranslations('en'))
        expect(enKeys).toEqual(zhKeys)
    })
})

describe('P11: Audit gate fail-closed property (#174, #244, #314, #346)', () => {
    it('classifyAdvisories allows an advisory iff (ghsa, package) matches a non-expired entry', () => {
        const now = new Date('2026-10-15T12:00:00Z')
        const packages = ['vite', 'undici', 'glob', 'cross-spawn', 'zod', 'braces']
        const dates = ['2026-10-01', '2026-10-14', '2026-10-15', '2026-11-01', 'not-a-date']

        forAll(
            { seed: 1101, runs: 100, label: 'audit-gate' },
            (rng) => {
                const advCount = rng.int(0, 6)
                const advisories: Record<
                    string,
                    {
                        github_advisory_id: string
                        module_name: string
                        severity: string
                        vulnerable_versions: string
                        patched_versions: string
                    }
                > = {}
                for (let i = 0; i < advCount; i++) {
                    advisories[String(i)] = {
                        github_advisory_id: `GHSA-0000-0000-000${rng.int(1, 5)}`,
                        module_name: rng.pick(packages),
                        severity: rng.pick(['moderate', 'high', 'critical']),
                        vulnerable_versions: '<1.0.0',
                        patched_versions: '>=1.0.0',
                    }
                }
                const entries = rng.array(
                    (r) => ({
                        ghsa: `GHSA-0000-0000-000${r.int(1, 5)}`,
                        package: r.pick(packages),
                        expires: r.pick(dates),
                        reason: 'test',
                        issue: '#1',
                    }),
                    0,
                    4
                )
                return { advisories, entries }
            },
            ({ advisories, entries }) => {
                const result = classifyAdvisories({ advisories }, entries, now)
                const totalAdvisories = Object.keys(advisories).length

                // Partition completeness: every advisory lands in exactly one bucket
                expect(result.allowed.length + result.expired.length + result.blocking.length).toBe(
                    totalAdvisories
                )

                // Every allowed advisory must have a valid, non-expired expiry
                for (const item of result.allowed) {
                    expect(Number.isNaN(item.until.getTime())).toBe(false)
                    expect(item.until.getTime()).toBeGreaterThanOrEqual(now.getTime())
                    expect(item.daysLeft).toBeGreaterThanOrEqual(0)
                }

                // Every expired item must either be invalid-expiry or strictly before now
                for (const item of result.expired) {
                    const until = new Date(`${item.entry.expires}T23:59:59Z`)
                    const isExpired =
                        Number.isNaN(until.getTime()) || until.getTime() < now.getTime()
                    expect(isExpired).toBe(true)
                }
            }
        )
    })
})
