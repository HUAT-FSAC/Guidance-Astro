import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

describe('CSS asset integrity (#311)', () => {
    it('does not register a post-build CSS deduplication integration', () => {
        const config = readFileSync(new URL('../../astro.config.mjs', import.meta.url), 'utf8')
        expect(config).not.toContain('dedupe-css')
        expect(config).not.toContain('dedupeCss(')
    })
})
