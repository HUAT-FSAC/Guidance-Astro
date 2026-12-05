/**
 * 仓库工程契约回归测试（将 AGENTS.md / DECISIONS.md 中的机械化规则代码化）
 *
 * 覆盖：
 * 1. 包管理与 Node 版本一致性（AGENTS.md §0）
 * 2. wrangler 精确 pin 与 @cloudflare/vite-plugin peer 成对不变量（D-003 / D-010）
 * 3. Starlight 0.42+ 暂缓约束（D-004）
 * 4. CI 分支保护 required check 名称与部署目标不变量（D-001 / 分支保护实况）
 * 5. 活跃仓库文档相对链接完整性（零失效相对路径、零本机 file:/// 绝对路径）
 */

import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

import { describe, expect, it } from 'vitest'

const repoRoot = fileURLToPath(new URL('../../', import.meta.url))

function readRepoFile(relPath: string): string {
    return readFileSync(join(repoRoot, relPath), 'utf8')
}

function parseSemver(version: string): [number, number, number] {
    const match = version.trim().match(/^(\d+)\.(\d+)\.(\d+)$/)
    if (!match) {
        throw new Error(`Expected exact semver X.Y.Z, got "${version}"`)
    }
    return [Number(match[1]), Number(match[2]), Number(match[3])]
}

function satisfiesSimpleRange(exactVersion: string, range: string): boolean {
    const [maj, min, pat] = parseSemver(exactVersion)
    const clean = range.trim().replace(/^['"]|['"]$/g, '')
    if (/^\d+\.\d+\.\d+$/.test(clean)) {
        const [rMaj, rMin, rPat] = parseSemver(clean)
        return maj === rMaj && min === rMin && pat === rPat
    }
    const caret = clean.match(/^\^(\d+)\.(\d+)\.(\d+)$/)
    if (caret) {
        const [rMaj, rMin, rPat] = [Number(caret[1]), Number(caret[2]), Number(caret[3])]
        if (maj !== rMaj) return false
        if (min !== rMin) return min > rMin
        return pat >= rPat
    }
    const gte = clean.match(/^>=(\d+)\.(\d+)\.(\d+)$/)
    if (gte) {
        const [rMaj, rMin, rPat] = [Number(gte[1]), Number(gte[2]), Number(gte[3])]
        if (maj !== rMaj) return maj > rMaj
        if (min !== rMin) return min > rMin
        return pat >= rPat
    }
    return false
}

function stripFencedCode(markdown: string): string {
    let inFence = false
    return markdown
        .split('\n')
        .map((line) => {
            if (/^\s*(```|~~~)/.test(line)) {
                inFence = !inFence
                return ''
            }
            return inFence ? '' : line
        })
        .join('\n')
        .replace(/`[^`\n]*`/g, '')
}

function findDocLinkIssues(relDoc: string, markdown: string): string[] {
    const linkPattern = /\[[^\]]*\]\(\s*([^)\s]+)(?:\s+"[^"]*")?\s*\)/g
    const issues: string[] = []
    const stripped = stripFencedCode(markdown)

    for (const match of stripped.matchAll(linkPattern)) {
        const rawTarget = match[1].trim()
        if (/^file:\/\//i.test(rawTarget)) {
            issues.push(`${relDoc}: local file URL "${rawTarget}"`)
            continue
        }
        if (/^(https?:|mailto:|tel:|#)/i.test(rawTarget)) {
            continue
        }
        const targetPath = rawTarget.split('#')[0].split('?')[0]
        if (!targetPath || targetPath.startsWith('/')) {
            continue
        }
        const resolved = resolve(dirname(join(repoRoot, relDoc)), targetPath)
        if (resolved.startsWith(join(repoRoot, 'dist'))) {
            continue
        }
        if (!existsSync(resolved)) {
            issues.push(`${relDoc}: broken relative link "${rawTarget}"`)
        }
    }

    return issues
}

function listMarkdownFiles(relDir: string): string[] {
    const absDir = join(repoRoot, relDir)
    if (!existsSync(absDir)) return []
    return readdirSync(absDir)
        .filter((name) => name.endsWith('.md'))
        .map((name) => join(relDir, name))
}

describe('Repository engineering contracts', () => {
    const pkg = JSON.parse(readRepoFile('package.json')) as {
        packageManager?: string
        engines?: { node?: string }
        scripts?: Record<string, string>
        dependencies?: Record<string, string>
        devDependencies?: Record<string, string>
    }

    it('enforces pnpm packageManager lock and forbids npm/yarn lockfiles', () => {
        expect(pkg.packageManager).toMatch(/^pnpm@\d+\.\d+\.\d+$/)
        expect(existsSync(join(repoRoot, 'pnpm-lock.yaml'))).toBe(true)
        expect(existsSync(join(repoRoot, 'package-lock.json'))).toBe(false)
        expect(existsSync(join(repoRoot, 'yarn.lock'))).toBe(false)
    })

    it('keeps Node version synchronized across .nvmrc, mise.toml, and package.json engines', () => {
        const nvmrc = readRepoFile('.nvmrc').trim()
        expect(nvmrc).toMatch(/^\d+\.\d+\.\d+$/)

        const miseToml = readRepoFile('mise.toml')
        const miseNodeMatch = miseToml.match(/^node\s*=\s*["']([^"']+)["']/m)
        expect(miseNodeMatch?.[1]).toBe(nvmrc)

        expect(pkg.engines?.node).toBe(`>=${nvmrc}`)
    })

    it('enforces wrangler exact pin and @cloudflare/vite-plugin peer compatibility (D-003 / D-010)', () => {
        const wranglerVersion = pkg.devDependencies?.wrangler ?? ''
        expect(wranglerVersion).toMatch(/^\d+\.\d+\.\d+$/)

        const workspaceYaml = readRepoFile('pnpm-workspace.yaml')
        const vitePluginMatch = workspaceYaml.match(
            /['"]@cloudflare\/vite-plugin@[^'"]+['"]\s*:\s*['"]?(\d+\.\d+\.\d+)['"]?/
        )
        expect(vitePluginMatch).not.toBeNull()
        const vitePluginVersion = vitePluginMatch![1]

        const lockfile = readRepoFile('pnpm-lock.yaml')
        const pkgHeader = `'@cloudflare/vite-plugin@${vitePluginVersion}':`
        const headerIdx = lockfile.indexOf(pkgHeader)
        expect(headerIdx).toBeGreaterThan(-1)

        const blockSlice = lockfile.slice(headerIdx, headerIdx + 600)
        const peerMatch = blockSlice.match(/peerDependencies:[\s\S]*?wrangler:\s*([^\n]+)/)
        expect(peerMatch).not.toBeNull()
        const peerRange = peerMatch![1].trim()

        expect(
            satisfiesSimpleRange(wranglerVersion, peerRange),
            `wrangler@${wranglerVersion} must satisfy @cloudflare/vite-plugin@${vitePluginVersion} peerDependencies.wrangler (${peerRange})`
        ).toBe(true)

        const dependabot = readRepoFile('.github/dependabot.yml')
        expect(dependabot).toMatch(/dependency-name:\s*wrangler[\s\S]*?version-update:semver-major/)
    })

    it('keeps @astrojs/starlight pinned below 0.42.0 until WASI issue is resolved (D-004)', () => {
        const starlightSpec = pkg.dependencies?.['@astrojs/starlight'] ?? ''
        const verMatch = starlightSpec.match(/(\d+)\.(\d+)\.(\d+)/)
        expect(verMatch).not.toBeNull()
        const [, maj, min] = verMatch!.map(Number)
        expect(maj === 0 && min < 42).toBe(true)

        const dependabot = readRepoFile('.github/dependabot.yml')
        expect(dependabot).toMatch(
            /dependency-name:\s*['"]@astrojs\/starlight['"][\s\S]*?>=0\.42\.0/
        )
    })

    it('preserves CI branch-protection required check name and deploy script boundaries', () => {
        const ciWorkflow = readRepoFile('.github/workflows/ci-cd.yml')
        expect(ciWorkflow).toMatch(
            /^\s*quality-gate:\s*\n\s*name:\s*Quality Gate \(E2E\/LHCI\/Budget\)/m
        )

        const wranglerConfig = JSON.parse(readRepoFile('wrangler.json')) as {
            name?: string
            account_id?: string
        }
        expect(wranglerConfig.name).toBe('huat-fsac')
        expect(wranglerConfig.account_id).toBeTruthy()

        expect(pkg.scripts?.['deploy:worker']).toContain(
            'wrangler deploy --config dist/server/wrangler.json'
        )
        expect(pkg.scripts?.['deploy:preview']).toContain(
            'scripts/deploy/deploy-preview-worker.mjs'
        )
    })

    it('keeps active repository docs free of broken relative links and local file:/// paths', () => {
        const activeDocs = [
            'AGENTS.md',
            'README.md',
            'README.en.md',
            ...listMarkdownFiles('.github'),
            ...listMarkdownFiles('docs'),
            ...listMarkdownFiles('docs/adr'),
            ...listMarkdownFiles('docs/guides'),
            'docs/reports/README.md',
        ].filter((rel) => existsSync(join(repoRoot, rel)))

        const issues = activeDocs.flatMap((relDoc) =>
            findDocLinkIssues(relDoc, readRepoFile(relDoc))
        )

        expect(issues).toEqual([])
    })

    it('detects real contract violations in negative cases', () => {
        expect(satisfiesSimpleRange('4.147.0', '^4.147.0')).toBe(true)
        expect(satisfiesSimpleRange('4.146.0', '^4.147.0')).toBe(false)
        expect(satisfiesSimpleRange('5.0.0', '^4.147.0')).toBe(false)
        expect(() => parseSemver('^4.147.0')).toThrow()

        const sampleDoc = [
            'Valid external [site](https://huat-fsac.eu.org) and [anchor](#top).',
            'Broken [missing](./does-not-exist-12345.md).',
            'Local [win](file:///d:/coding/FSAC/Guidance-Astro/README.md).',
            '```md',
            '[ignored-in-fence](./also-missing.md)',
            '```',
        ].join('\n')
        const violations = findDocLinkIssues('docs/README.md', sampleDoc)
        expect(violations).toEqual([
            'docs/README.md: broken relative link "./does-not-exist-12345.md"',
            'docs/README.md: local file URL "file:///d:/coding/FSAC/Guidance-Astro/README.md"',
        ])
    })
})
