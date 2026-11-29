import { describe, expect, it } from 'vitest'

import {
    applySecurityHeaders,
    applyStandardHeaders,
    generateCSP,
    generateNonce,
    getCacheControlHeader,
    getCSPDirectives,
    isCSPValid,
    securityHeaders,
} from '../../src/config/security'

describe('security config', () => {
    describe('getCacheControlHeader', () => {
        it.each([
            ['/_astro/main.abc123.js', 'public, max-age=31536000, immutable'],
            ['/pagefind/pagefind-entry.json', 'public, max-age=0, must-revalidate'],
            ['/pagefind/pagefind.js', 'public, max-age=0, must-revalidate'],
            ['/pagefind/fragment/zh_a1b2c3.pf_fragment', 'public, max-age=31536000, immutable'],
            ['/pagefind/index/zh_a1b2c3.pf_index', 'public, max-age=31536000, immutable'],
            ['/pagefind/pagefind.zh_a1b2c3.pf_meta', 'public, max-age=31536000, immutable'],
            ['/docs-center/', 'public, max-age=3600, must-revalidate'],
            ['/sw.js', 'no-cache, no-store, must-revalidate'],
            ['/assets/2025-car.jpg', 'public, max-age=0, must-revalidate'],
            ['/assets/main.js', 'public, max-age=0, must-revalidate'],
            ['/manifest.json', 'public, max-age=604800, must-revalidate'],
            ['/logo.png', 'public, max-age=0, must-revalidate'],
            ['/font.woff2', 'public, max-age=31536000, immutable'],
            ['/', 'public, max-age=3600, must-revalidate'],
            [undefined, 'public, max-age=3600, must-revalidate'],
        ])('returns %s -> %s', (path, expected) => {
            expect(getCacheControlHeader(path)).toBe(expected)
        })
    })

    describe('securityHeaders', () => {
        it.each([
            ['X-Content-Type-Options', 'nosniff'],
            ['Referrer-Policy', 'strict-origin-when-cross-origin'],
            ['Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload'],
        ])('includes %s', (name, expected) => {
            const header = securityHeaders.find((h) => h.name === name)
            expect(header?.value).toBe(expected)
        })

        it('includes Permissions-Policy with accelerometer and gyroscope disabled', () => {
            const header = securityHeaders.find((h) => h.name === 'Permissions-Policy')
            expect(header?.value).toContain('accelerometer=()')
            expect(header?.value).toContain('gyroscope=()')
        })

        it('does not rely on legacy X-Frame-Options (frame-ancestors is the standard)', () => {
            const header = securityHeaders.find((h) => h.name === 'X-Frame-Options')
            expect(header).toBeUndefined()
            expect(generateCSP()).toContain("frame-ancestors 'self'")
        })

        it('contains at least the 7 hardening headers (CSP + 6)', () => {
            expect(securityHeaders.length).toBeGreaterThanOrEqual(7)
            const names = securityHeaders.map((h) => h.name)
            expect(names).toEqual(
                expect.arrayContaining([
                    'Content-Security-Policy',
                    'X-Content-Type-Options',
                    'Referrer-Policy',
                    'Permissions-Policy',
                    'Cross-Origin-Opener-Policy',
                    'Cross-Origin-Resource-Policy',
                    'Strict-Transport-Security',
                ])
            )
        })
    })

    describe('generateCSP', () => {
        it('generates a CSP string with required directives', () => {
            const csp = generateCSP()
            expect(csp).toContain("default-src 'self'")
            expect(csp).toContain('script-src')
            expect(csp).toContain('style-src')
        })

        it('includes nonce when provided and is base64url friendly', () => {
            const csp = generateCSP('test-nonce-123')
            expect(csp).toContain("'nonce-test-nonce-123'")
            // script-src must not contain unsafe-inline
            const scriptSrc = csp.split(';').find((d) => d.trim().startsWith('script-src'))!
            expect(scriptSrc).not.toContain("'unsafe-inline'")
        })

        it('contains object-src none and frame-ancestors self', () => {
            const csp = generateCSP()
            expect(csp).toContain("object-src 'none'")
            expect(csp).toContain("frame-ancestors 'self'")
        })

        it('frame-src allows all players actually embedded (youtube/vimeo/bilibili)', () => {
            const csp = generateCSP()
            const frameSrc = csp.split(';').find((d) => d.trim().startsWith('frame-src'))!
            expect(frameSrc).toContain('https://www.youtube.com')
            expect(frameSrc).toContain('https://player.vimeo.com')
            // BilibiliVideo.astro 嵌入 player.bilibili.com，缺失会导致生产文档视频白屏
            expect(frameSrc).toContain('https://player.bilibili.com')
        })

        it('style-src retains unsafe-inline for Starlight but script-src never does', () => {
            const without = generateCSP()
            const withNonce = generateCSP('abc123')
            expect(without).toContain("style-src 'self' 'unsafe-inline'")
            expect(withNonce).toContain("style-src 'self' 'unsafe-inline'")
            for (const csp of [without, withNonce]) {
                const scriptSrc = csp.split(';').find((d) => d.trim().startsWith('script-src'))!
                expect(scriptSrc).not.toContain("'unsafe-inline'")
            }
        })

        it('generated CSP is considered valid by isCSPValid', () => {
            expect(isCSPValid(generateCSP())).toBe(true)
            expect(isCSPValid(generateCSP('any-nonce'))).toBe(true)
        })
    })

    describe('getCSPDirectives', () => {
        it('returns object-src none and frame-ancestors self', () => {
            const dirs = getCSPDirectives()
            expect(dirs['object-src']).toEqual(["'none'"])
            expect(dirs['frame-ancestors']).toEqual(["'self'"])
        })

        it('script-src contains nonce when provided', () => {
            const dirs = getCSPDirectives('my-nonce')
            expect(dirs['script-src']).toContain("'nonce-my-nonce'")
        })

        it('script-src does not contain unsafe-inline', () => {
            const dirs = getCSPDirectives('x')
            expect(dirs['script-src']).not.toContain("'unsafe-inline'")
            const dirsNoNonce = getCSPDirectives()
            expect(dirsNoNonce['script-src']).not.toContain("'unsafe-inline'")
        })
    })

    describe('generateNonce', () => {
        it('produces base64url 22-char string without padding', () => {
            const nonce = generateNonce()
            expect(nonce).toMatch(/^[A-Za-z0-9_-]{22}$/)
            expect(nonce).not.toContain('=')
            expect(nonce).not.toContain('+')
            expect(nonce).not.toContain('/')
        })

        it('generates unique values per call', () => {
            const a = generateNonce()
            const b = generateNonce()
            expect(a).not.toBe(b)
        })
    })

    describe('isCSPValid', () => {
        it.each([
            ["default-src 'self'; script-src *", false],
            ["default-src 'self'; script-src 'self' 'unsafe-eval'", false],
            ["default-src 'self'; script-src 'self'", true],
            ["default-src 'self'; style-src 'self' 'unsafe-inline'", true],
            ["default-src 'self'; script-src 'self' 'unsafe-inline'", false],
            ["default-src 'self'; script-src-elem *", false],
            ["default-src 'self'; style-src *", false],
        ])('validates %s -> %s', (csp, expected) => {
            expect(isCSPValid(csp)).toBe(expected)
        })
    })

    describe('applySecurityHeaders / applyStandardHeaders', () => {
        it('applySecurityHeaders sets HSTS', () => {
            const res = applySecurityHeaders(new Response('ok'))
            expect(res.headers.get('Strict-Transport-Security')).toBe(
                'max-age=31536000; includeSubDomains; preload'
            )
        })

        it('applyStandardHeaders injects nonce into CSP and preserves no unsafe-inline in script-src', () => {
            const nonce = 'e2e-nonce-xyz'
            const res = applyStandardHeaders(new Response('ok'), '/', nonce)
            const csp = res.headers.get('Content-Security-Policy')!
            expect(csp).toContain(`'nonce-${nonce}'`)
            const scriptSrc = csp.split(';').find((d) => d.trim().startsWith('script-src'))!
            expect(scriptSrc).not.toContain("'unsafe-inline'")
            expect(isCSPValid(csp)).toBe(true)
        })

        it('applyStandardHeaders respects existing CSP header when no nonce', () => {
            const res = applyStandardHeaders(
                new Response('ok', {
                    headers: { 'Content-Security-Policy': "default-src 'none'" },
                }),
                '/'
            )
            expect(res.headers.get('Content-Security-Policy')).toBe("default-src 'none'")
        })

        it('applyStandardHeaders overwrites CSP with nonce when provided (middleware nonce takes precedence)', () => {
            const res = applyStandardHeaders(
                new Response('ok', {
                    headers: { 'Content-Security-Policy': "default-src 'none'" },
                }),
                '/',
                'should-apply'
            )
            expect(res.headers.get('Content-Security-Policy')).toContain("'nonce-should-apply'")
            expect(res.headers.get('Content-Security-Policy')).not.toBe("default-src 'none'")
        })
    })
})
