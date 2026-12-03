import type { AstroIntegration } from 'astro'
import { readdir, readFile, unlink, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { planExactCssRedirects } from './css-equivalence'

async function listFilesRecursively(directory: string): Promise<string[]> {
    const entries = await readdir(directory, { withFileTypes: true })
    const files = await Promise.all(
        entries.map(async (entry) => {
            const fullPath = join(directory, entry.name)
            if (entry.isDirectory()) return listFilesRecursively(fullPath)
            return [fullPath]
        })
    )
    return files.flat()
}

/**
 * Only byte-identical, co-located CSS files can be deduplicated. Rule sets lose
 * cascade order, nesting, whitespace in strings, and additional declarations.
 * Keep client assets immutable; only known UTF-8 server references may be rewritten.
 */
export default function dedupeCss(): AstroIntegration {
    return {
        name: 'dedupe-css',
        hooks: {
            'astro:build:done': async ({ dir, logger }) => {
                const clientDir = fileURLToPath(dir)
                const assetsDir = join(clientDir, '_astro')
                let cssFiles: string[]
                try {
                    cssFiles = (await readdir(assetsDir))
                        .filter((name) => name.endsWith('.css'))
                        .map((name) => join(assetsDir, name))
                } catch {
                    logger.warn('No _astro directory found, skipping CSS dedupe')
                    return
                }

                const contents = new Map<string, Buffer>(
                    await Promise.all(
                        cssFiles.map(async (file) => [file, await readFile(file)] as const)
                    )
                )
                const redirects = planExactCssRedirects(contents)
                if (redirects.size === 0) {
                    logger.info('No byte-identical CSS assets to deduplicate')
                    return
                }

                const clientFiles = await listFilesRecursively(clientDir)
                const serverFiles = await listFilesRecursively(join(clientDir, '../server'))
                const blocked = new Set<string>()
                const referenced = new Set<string>()
                const serverEdits = new Map<string, string>()
                const needles = [...redirects.keys()].map((file) => [file, basename(file)] as const)

                // Preflight the entire client tree, including binary files, without changing it.
                for (const file of clientFiles) {
                    const bytes = await readFile(file)
                    for (const [redundant, name] of needles) {
                        if (bytes.includes(Buffer.from(name))) blocked.add(redundant)
                    }
                }

                // A filename in a non-text or non-UTF-8 server asset is not safe to rewrite.
                for (const file of serverFiles) {
                    const bytes = await readFile(file)
                    const hits = needles.filter(([, name]) => bytes.includes(Buffer.from(name)))
                    if (hits.length === 0) continue
                    const text = bytes.toString('utf8')
                    if (
                        !/\.(?:[cm]?js|json|html?|map|txt)$/i.test(file) ||
                        !Buffer.from(text, 'utf8').equals(bytes)
                    ) {
                        for (const [redundant] of hits) blocked.add(redundant)
                        continue
                    }
                    for (const [redundant] of hits) referenced.add(redundant)
                    serverEdits.set(file, text)
                }

                const eligible = [...redirects].filter(
                    ([file]) => !blocked.has(file) && referenced.has(file)
                )

                // Retain all assets with uncertain references. Apply edits before deleting files.
                for (const [file, original] of serverEdits) {
                    let updated = original
                    for (const [redundant, target] of eligible) {
                        updated = updated.replaceAll(basename(redundant), basename(target))
                    }
                    if (updated !== original) await writeFile(file, updated, 'utf8')
                }

                let savedBytes = 0
                for (const [redundant, target] of eligible) {
                    await unlink(redundant)
                    savedBytes += contents.get(redundant)!.byteLength
                    logger.info(`Deduped ${basename(redundant)} into ${basename(target)}`)
                }
                logger.info(`Exact CSS dedupe saved ${(savedBytes / 1024).toFixed(1)} KB`)
            },
        },
    }
}
