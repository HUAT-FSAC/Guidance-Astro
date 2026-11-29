import { describe, expect, it } from 'vitest'

import { renderCloudflareStaticHeaders } from './cloudflare-static-headers'

describe('renderCloudflareStaticHeaders', () => {
    it('renders a Cloudflare Pages header block for all static routes', () => {
        const output = renderCloudflareStaticHeaders()

        expect(output.startsWith('/*\n')).toBe(true)
        expect(output).toContain('  Content-Security-Policy: ')
        // X-Frame-Options 已移除（见 #104），frame-ancestors 为现行标准
        expect(output).not.toContain('X-Frame-Options')
        expect(output).toContain('  Permissions-Policy: ')
        expect(output).toContain('  Cache-Control: public, max-age=3600, must-revalidate')
        expect(output).toContain(
            '  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload'
        )
    })

    it('adds explicit cache rules for fingerprinted assets, revalidated Pagefind entries, and the service worker', () => {
        const output = renderCloudflareStaticHeaders()

        expect(output).toContain(
            '/assets/*\n  ! Cache-Control\n  Cache-Control: public, max-age=0, must-revalidate'
        )
        expect(output).toContain(
            '/pagefind/*\n  ! Cache-Control\n  Cache-Control: public, max-age=0, must-revalidate'
        )
        expect(output).toContain(
            '/pagefind/fragment/*\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable'
        )
        expect(output).toContain(
            '/pagefind/index/*\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable'
        )
        expect(output).toContain(
            '/pagefind/pagefind.*.pf_meta\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable'
        )
        expect(output).toContain(
            '/_astro/*\n  ! Cache-Control\n  Cache-Control: public, max-age=31536000, immutable'
        )
        expect(output).toContain(
            '/sw.js\n  ! Cache-Control\n  Cache-Control: no-cache, no-store, must-revalidate'
        )
        expect(output.indexOf('/*.js')).toBeLessThan(output.indexOf('/_astro/*'))
        expect(output.indexOf('/pagefind/*')).toBeLessThan(output.indexOf('/pagefind/fragment/*'))
    })

    it('adds cache rules for static asset file types', () => {
        const output = renderCloudflareStaticHeaders()

        expect(output).toContain('/*.css')
        expect(output).toContain('/*.js')
        expect(output).toContain('/*.png')
        expect(output).toContain('/*.jpg')
        expect(output).toContain('/*.html')
    })

    it('adds CORS headers for font files', () => {
        const output = renderCloudflareStaticHeaders()

        expect(output).toContain('/*.woff2')
        expect(output).toContain('/*.woff')
        expect(output).toContain('/*.ttf')
        expect(output).toContain('  Access-Control-Allow-Origin: *')
    })

    it('creates AstroIntegration and exposes astro:build:done hook', async () => {
        const cloudflareStaticHeaders = (await import('./cloudflare-static-headers')).default
        const integration = cloudflareStaticHeaders()

        expect(integration.name).toBe('cloudflare-static-headers')
        expect(integration.hooks['astro:build:done']).toBeDefined()
    })
})
