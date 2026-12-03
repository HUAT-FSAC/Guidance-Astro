import { describe, expect, it } from 'vitest'

import { planExactCssRedirects } from '../../src/integrations/css-equivalence'

function plan(first: string, second: string): Map<string, string> {
    return planExactCssRedirects(
        new Map([
            ['/assets/a.css', Buffer.from(first)],
            ['/assets/b.css', Buffer.from(second)],
        ])
    )
}

describe('CSS deduplication must preserve cascade semantics (#311)', () => {
    it('does not merge styles with the same rules in opposite orders', () => {
        expect(plan('.x{color:red}.x{color:blue}', '.x{color:blue}.x{color:red}').size).toBe(0)
    })

    it('does not introduce extra selectors via a rule superset', () => {
        expect(plan('.x{color:red}', '.x{color:red}.y{display:none}').size).toBe(0)
    })

    it('preserves media conditions, layer order and quoted whitespace', () => {
        const firstMedia = '@media(min-width:1px){.x{color:red}}'
        const secondMedia = '@media(min-width:2px){.x{color:red}}'
        const firstLayer = '@layer a,b;@layer a{.x{color:red}}'
        const secondLayer = '@layer b,a;@layer a{.x{color:red}}'
        expect(plan(firstMedia, secondMedia).size).toBe(0)
        expect(plan(firstLayer, secondLayer).size).toBe(0)
        expect(plan('.x::after{content:"a b"}', '.x::after{content:"ab"}').size).toBe(0)
    })

    it('keeps relative URL contexts distinct', () => {
        const css = Buffer.from('.x{background:url(icon.svg)}')
        expect(
            planExactCssRedirects(
                new Map([
                    ['/a/x.css', css],
                    ['/b/x.css', css],
                ])
            ).size
        ).toBe(0)
    })

    it('maps exact duplicates directly to a deterministic retained asset', () => {
        const css = Buffer.from('.x{color:red}')
        expect(
            [
                ...planExactCssRedirects(
                    new Map([
                        ['/assets/c.css', css],
                        ['/assets/b.css', css],
                        ['/assets/a.css', css],
                    ])
                ),
            ]
        ).toEqual([
            ['/assets/b.css', '/assets/a.css'],
            ['/assets/c.css', '/assets/a.css'],
        ])
    })
})
