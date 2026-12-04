import { describe, expect, it } from 'vitest'

import {
    getMobileNavItems,
    getNavItems,
    isEnglishPath,
    isHomePath,
} from '../../src/utils/navigation'

describe('navigation utilities (#330)', () => {
    it.each([
        ['', true],
        ['/', true],
        ['///', true],
        ['/en', true],
        ['/en/', true],
        ['/en///', true],
        ['/docs-center/', false],
        ['/en/docs-center/', false],
        ['/en/team/', false],
        ['/english/', false],
    ])('isHomePath(%s) -> %s', (pathname, expected) => {
        expect(isHomePath(pathname)).toBe(expected)
    })

    it.each([
        ['/en', true],
        ['/en/', true],
        ['/en/cars/', true],
        ['/', false],
        ['/english/', false],
    ])('isEnglishPath(%s) -> %s', (pathname, expected) => {
        expect(isEnglishPath(pathname)).toBe(expected)
    })

    it('returns localized nav items for zh and en', () => {
        expect(getNavItems('zh')[0].href).toBe('/')
        expect(getNavItems('en')[0].href).toBe('/en/')
        expect(getMobileNavItems('zh')[0].link).toBe('/')
        expect(getMobileNavItems('en')[0].link).toBe('/en/')
    })
})
