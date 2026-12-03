import { dirname } from 'node:path'

/** Only byte-identical stylesheets in the same directory are interchangeable. */
export function planExactCssRedirects(contents: ReadonlyMap<string, Buffer>): Map<string, string> {
    const canonicalByContent = new Map<string, string>()
    const redirects = new Map<string, string>()
    for (const file of [...contents.keys()].sort()) {
        const key = `${dirname(file)}\0${contents.get(file)!.toString('base64')}`
        const canonical = canonicalByContent.get(key)
        if (canonical === undefined) canonicalByContent.set(key, file)
        else redirects.set(file, canonical)
    }
    return redirects
}
