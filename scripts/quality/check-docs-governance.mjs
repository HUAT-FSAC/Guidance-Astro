import fs from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const EXACT_SEMVER_RE = /^\d+\.\d+\.\d+$/
const MISE_NODE_RE = /^\s*node\s*=\s*["']([^"']+)["']/m
const MD_LINK_RE = /\[[^\]]*\]\(([^)]+)\)/g

/**
 * D-003: wrangler must stay pinned to an exact semver version.
 */
export function checkWranglerExactPin(pkg) {
    const version = pkg?.devDependencies?.wrangler
    if (typeof version !== 'string' || !EXACT_SEMVER_RE.test(version.trim())) {
        return [
            `devDependencies.wrangler must be an exact semver pin (e.g. "4.147.0"), got: ${JSON.stringify(version)}`,
        ]
    }
    return []
}

/**
 * Toolchain SSOT: pnpm-only packageManager, no npm/yarn lockfiles,
 * and aligned Node version across .nvmrc, mise.toml, and package.json:engines.node.
 */
export function checkToolchainAlignment({ pkg, nvmrc, miseToml, forbiddenLockfiles = [] }) {
    const errors = []
    const pm = pkg?.packageManager
    if (typeof pm !== 'string' || !pm.startsWith('pnpm@')) {
        errors.push(
            `package.json:packageManager must start with "pnpm@", got: ${JSON.stringify(pm)}`
        )
    }

    for (const lockfile of forbiddenLockfiles) {
        errors.push(`Forbidden non-pnpm lockfile present: ${lockfile}`)
    }

    const nvmrcVersion = (nvmrc || '').trim()
    const miseMatch = (miseToml || '').match(MISE_NODE_RE)
    const miseNodeVersion = miseMatch ? miseMatch[1].trim() : ''
    const enginesNode = (pkg?.engines?.node || '').trim()

    if (!EXACT_SEMVER_RE.test(nvmrcVersion)) {
        errors.push(
            `.nvmrc must contain an exact Node version (X.Y.Z), got: ${JSON.stringify(nvmrcVersion)}`
        )
    }
    if (miseNodeVersion !== nvmrcVersion) {
        errors.push(
            `mise.toml node version (${JSON.stringify(miseNodeVersion)}) does not match .nvmrc (${JSON.stringify(nvmrcVersion)})`
        )
    }
    if (enginesNode !== `>=${nvmrcVersion}`) {
        errors.push(
            `package.json:engines.node (${JSON.stringify(enginesNode)}) does not match .nvmrc (expected ">=${nvmrcVersion}")`
        )
    }

    return errors
}

/**
 * CI workflow invariants: required branch-protection check name and core gates.
 */
export function checkCiWorkflowInvariants(ciWorkflowYaml) {
    const errors = []
    if (!/^\s{4}quality-gate:/m.test(ciWorkflowYaml)) {
        errors.push('ci-cd.yml must define job id "quality-gate"')
    }
    if (!/name:\s*Quality Gate \(E2E\/LHCI\/Budget\)/.test(ciWorkflowYaml)) {
        errors.push(
            'ci-cd.yml quality-gate job must keep name "Quality Gate (E2E/LHCI/Budget)" to match branch protection'
        )
    }
    const requiredCommands = [
        'pnpm format:check',
        'pnpm lint',
        'pnpm exec tsc --noEmit',
        'pnpm exec astro check',
        'pnpm quality:audit',
    ]
    for (const cmd of requiredCommands) {
        if (!ciWorkflowYaml.includes(cmd)) {
            errors.push(`ci-cd.yml is missing required gate command: ${cmd}`)
        }
    }
    return errors
}

/**
 * Production Worker & isolated preview deploy contract.
 */
export function checkWorkerDeployContract(pkg, wranglerJson) {
    const errors = []
    if (wranglerJson?.name !== 'huat-fsac') {
        errors.push(
            `wrangler.json name must remain "huat-fsac", got: ${JSON.stringify(wranglerJson?.name)}`
        )
    }
    const deployWorker = pkg?.scripts?.['deploy:worker'] || ''
    if (!deployWorker.includes('dist/server/wrangler.json')) {
        errors.push('package.json script "deploy:worker" must target dist/server/wrangler.json')
    }
    const deployPreview = pkg?.scripts?.['deploy:preview'] || ''
    if (!deployPreview.includes('scripts/deploy/deploy-preview-worker.mjs')) {
        errors.push(
            'package.json script "deploy:preview" must invoke scripts/deploy/deploy-preview-worker.mjs'
        )
    }
    return errors
}

/**
 * Strip fenced code blocks and validate markdown links in a single document.
 */
export function checkMarkdownLinksInContent({ relPath, content, existsSyncFn }) {
    const errors = []
    const lines = content.split(/\r?\n/)
    let inFence = false

    for (let idx = 0; idx < lines.length; idx += 1) {
        const line = lines[idx]
        if (/^\s*```/.test(line)) {
            inFence = !inFence
            continue
        }
        if (inFence) continue

        MD_LINK_RE.lastIndex = 0
        let match
        while ((match = MD_LINK_RE.exec(line)) !== null) {
            const raw = match[1].trim()
            if (!raw || raw.startsWith('#') || /^(?:https?|mailto|tel):/i.test(raw)) {
                continue
            }
            if (/^file:/i.test(raw)) {
                errors.push(`${relPath}:${idx + 1} contains machine-local file:// link: ${raw}`)
                continue
            }
            const target = raw.split('#')[0].split('?')[0]
            if (!target || target.startsWith('/')) {
                continue
            }
            const resolved = path.posix.normalize(
                path.posix.join(path.posix.dirname(relPath), target)
            )
            if (!existsSyncFn(resolved)) {
                errors.push(
                    `${relPath}:${idx + 1} broken relative link: ${raw} (resolved: ${resolved})`
                )
            }
        }
    }

    return errors
}

async function collectMarkdownFiles(rootDir, relDir) {
    const absDir = path.join(rootDir, relDir)
    let entries
    try {
        entries = await fs.readdir(absDir, { withFileTypes: true })
    } catch {
        return []
    }
    const results = []
    for (const entry of entries) {
        const rel = path.posix.join(relDir, entry.name)
        if (entry.isDirectory()) {
            results.push(...(await collectMarkdownFiles(rootDir, rel)))
        } else if (entry.isFile() && entry.name.endsWith('.md')) {
            results.push(rel)
        }
    }
    return results
}

export async function runGovernanceChecks(rootDir = process.cwd()) {
    const readText = (rel) => fs.readFile(path.join(rootDir, rel), 'utf8')
    const existsAsync = async (rel) => {
        try {
            await fs.access(path.join(rootDir, rel))
            return true
        } catch {
            return false
        }
    }

    const [pkgRaw, nvmrc, miseToml, ciYaml, wranglerRaw] = await Promise.all([
        readText('package.json'),
        readText('.nvmrc'),
        readText('mise.toml'),
        readText('.github/workflows/ci-cd.yml'),
        readText('wrangler.json'),
    ])

    const pkg = JSON.parse(pkgRaw)
    const wranglerJson = JSON.parse(wranglerRaw)

    const forbiddenLockfiles = []
    for (const lock of ['package-lock.json', 'yarn.lock']) {
        if (await existsAsync(lock)) {
            forbiddenLockfiles.push(lock)
        }
    }

    const errors = [
        ...checkWranglerExactPin(pkg),
        ...checkToolchainAlignment({ pkg, nvmrc, miseToml, forbiddenLockfiles }),
        ...checkCiWorkflowInvariants(ciYaml),
        ...checkWorkerDeployContract(pkg, wranglerJson),
    ]

    const mdFiles = [
        'AGENTS.md',
        'README.md',
        'README.en.md',
        ...(await collectMarkdownFiles(rootDir, 'docs')),
        ...(await collectMarkdownFiles(rootDir, '.github')),
    ]

    // Build existence cache for fast synchronous check inside link validator
    const existingCache = new Map()
    const contents = await Promise.all(
        mdFiles.map(async (rel) => ({
            rel,
            content: await readText(rel).catch(() => null),
        }))
    )

    // Pre-resolve candidate paths
    const targetsToCheck = new Set()
    for (const { rel, content } of contents) {
        if (content == null) continue
        let inFence = false
        for (const line of content.split(/\r?\n/)) {
            if (/^\s*```/.test(line)) {
                inFence = !inFence
                continue
            }
            if (inFence) continue
            MD_LINK_RE.lastIndex = 0
            let m
            while ((m = MD_LINK_RE.exec(line)) !== null) {
                const raw = m[1].trim()
                if (!raw || raw.startsWith('#') || /^(?:https?|mailto|tel|file):/i.test(raw))
                    continue
                const target = raw.split('#')[0].split('?')[0]
                if (!target || target.startsWith('/')) continue
                targetsToCheck.add(
                    path.posix.normalize(path.posix.join(path.posix.dirname(rel), target))
                )
            }
        }
    }

    await Promise.all(
        [...targetsToCheck].map(async (rel) => {
            existingCache.set(rel, await existsAsync(rel))
        })
    )

    for (const { rel, content } of contents) {
        if (content == null) continue
        errors.push(
            ...checkMarkdownLinksInContent({
                relPath: rel,
                content,
                existsSyncFn: (resolved) => existingCache.get(resolved) === true,
            })
        )
    }

    return errors
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
    const errors = await runGovernanceChecks(process.cwd())
    if (errors.length > 0) {
        console.error(`❌ Docs & governance check failed (${errors.length} issue(s)):`)
        for (const err of errors) {
            console.error(`  - ${err}`)
        }
        process.exit(1)
    }
    console.log('✅ Docs & governance check passed.')
}
