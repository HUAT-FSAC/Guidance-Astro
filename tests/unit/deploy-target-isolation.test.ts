import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { runPreviewDeploy } from '../../scripts/deploy/deploy-preview-worker.mjs'
import { resolveIsolatedPreviewConfig } from '../../scripts/deploy/deploy-target.mjs'

const tempDirs: string[] = []

function createFixtureRepo() {
    const root = mkdtempSync(path.join(os.tmpdir(), 'huat-deploy-iso-'))
    tempDirs.push(root)

    writeFileSync(
        path.join(root, 'wrangler.json'),
        JSON.stringify({
            name: 'huat-fsac',
            account_id: 'prod-account',
            compatibility_date: '2026-04-15',
            compatibility_flags: ['nodejs_compat'],
            workers_dev: true,
        }),
        'utf8'
    )

    mkdirSync(path.join(root, 'dist', 'server'), { recursive: true })
    writeFileSync(
        path.join(root, 'dist', 'server', 'wrangler.json'),
        JSON.stringify({
            name: 'huat-fsac',
            account_id: 'prod-account',
            main: './entry.mjs',
            assets: { directory: '../client', binding: 'ASSETS' },
            compatibility_date: '2026-04-15',
            compatibility_flags: ['nodejs_compat'],
            workers_dev: true,
        }),
        'utf8'
    )

    return root
}

afterEach(() => {
    delete process.env.PREVIEW_WRANGLER_CONFIG
    while (tempDirs.length > 0) {
        const dir = tempDirs.pop()!
        rmSync(dir, { recursive: true, force: true })
    }
})

describe('deploy target isolation (#301)', () => {
    it('accepts a valid isolated preview config and invokes wrangler with resolved isolated config', () => {
        const root = createFixtureRepo()
        const previewPath = path.join(root, 'wrangler.preview.json')
        writeFileSync(
            previewPath,
            JSON.stringify({
                name: 'huat-fsac-preview-pr301',
                workers_dev: true,
                routes: [],
            }),
            'utf8'
        )

        const recordedCalls: Array<{
            command: string
            args: string[]
            resolvedConfig: Record<string, unknown>
        }> = []

        const execSpy = vi.fn((command: string, args: string[]) => {
            const configIdx = args.indexOf('--config')
            const generatedPath = args[configIdx + 1]
            const resolvedConfig = JSON.parse(readFileSync(generatedPath, 'utf8'))
            recordedCalls.push({ command, args, resolvedConfig })
            return { status: 0 }
        })

        const outcome = runPreviewDeploy({
            argv: ['--config', previewPath],
            repoRoot: root,
            execCommand: execSpy,
            wranglerEntry: '/fake/wrangler.js',
        })

        expect(outcome.ok).toBe(true)
        expect(outcome.workerName).toBe('huat-fsac-preview-pr301')
        expect(execSpy).toHaveBeenCalledTimes(1)
        expect(recordedCalls[0].args.slice(0, 3)).toEqual([
            '/fake/wrangler.js',
            'deploy',
            '--config',
        ])
        expect(recordedCalls[0].resolvedConfig.name).toBe('huat-fsac-preview-pr301')
        expect(recordedCalls[0].resolvedConfig.main).toBe('./entry.mjs')
        expect(recordedCalls[0].resolvedConfig.routes).toEqual([])
        // Ephemeral generated config is cleaned up after deploy
        const generatedPath = recordedCalls[0].args[3]
        expect(existsSync(generatedPath)).toBe(false)
    })

    it('supports --dry-run without invoking external deploy command', () => {
        const root = createFixtureRepo()
        const previewPath = path.join(root, 'wrangler.preview.json')
        writeFileSync(previewPath, JSON.stringify({ name: 'huat-fsac-staging' }), 'utf8')

        const execSpy = vi.fn()
        const outcome = runPreviewDeploy({
            argv: ['--config', previewPath, '--dry-run'],
            repoRoot: root,
            execCommand: execSpy,
            wranglerEntry: '/fake/wrangler.js',
        })

        expect(outcome.ok).toBe(true)
        expect(outcome.dryRun).toBe(true)
        expect(outcome.workerName).toBe('huat-fsac-staging')
        expect(execSpy).not.toHaveBeenCalled()
    })

    it('rejects missing config path before invoking external deploy', () => {
        const root = createFixtureRepo()
        const execSpy = vi.fn()

        expect(() =>
            runPreviewDeploy({
                argv: [],
                repoRoot: root,
                execCommand: execSpy,
                wranglerEntry: '/fake/wrangler.js',
            })
        ).toThrow(/Missing preview Worker config path/)
        expect(execSpy).not.toHaveBeenCalled()
    })

    it('rejects production config files (wrangler.json and dist/server/wrangler.json)', () => {
        const root = createFixtureRepo()
        const execSpy = vi.fn()

        for (const forbidden of ['wrangler.json', 'dist/server/wrangler.json']) {
            expect(() =>
                runPreviewDeploy({
                    argv: ['--config', forbidden],
                    repoRoot: root,
                    execCommand: execSpy,
                    wranglerEntry: '/fake/wrangler.js',
                })
            ).toThrow(/production Wrangler config/)
        }
        expect(execSpy).not.toHaveBeenCalled()
    })

    it('rejects production Worker name (case-insensitive and in env blocks) with zero external calls', () => {
        const root = createFixtureRepo()
        const execSpy = vi.fn()

        const prodNamePath = path.join(root, 'bad-name.json')
        writeFileSync(prodNamePath, JSON.stringify({ name: 'HUAT-FSAC' }), 'utf8')
        expect(() =>
            runPreviewDeploy({
                argv: ['--config', prodNamePath],
                repoRoot: root,
                execCommand: execSpy,
                wranglerEntry: '/fake/wrangler.js',
            })
        ).toThrow(/production Worker name/)

        const envProdPath = path.join(root, 'bad-env.json')
        writeFileSync(
            envProdPath,
            JSON.stringify({
                name: 'huat-fsac-preview',
                env: { prod: { name: 'huat-fsac' } },
            }),
            'utf8'
        )
        expect(() =>
            runPreviewDeploy({
                argv: ['--config', envProdPath],
                repoRoot: root,
                execCommand: execSpy,
                wranglerEntry: '/fake/wrangler.js',
            })
        ).toThrow(/targets production Worker/)

        expect(execSpy).not.toHaveBeenCalled()
    })

    it('rejects production host/route patterns before invoking external deploy', () => {
        const root = createFixtureRepo()
        const execSpy = vi.fn()

        const prodRoutePath = path.join(root, 'bad-route.json')
        writeFileSync(
            prodRoutePath,
            JSON.stringify({
                name: 'huat-fsac-preview',
                routes: [{ pattern: 'huat-fsac.eu.org/*', zone_name: 'huat-fsac.eu.org' }],
            }),
            'utf8'
        )
        expect(() =>
            runPreviewDeploy({
                argv: ['--config', prodRoutePath],
                repoRoot: root,
                execCommand: execSpy,
                wranglerEntry: '/fake/wrangler.js',
            })
        ).toThrow(/production route\/host/)

        const stringRoutePath = path.join(root, 'bad-string-route.json')
        writeFileSync(
            stringRoutePath,
            JSON.stringify({
                name: 'huat-fsac-preview',
                route: 'https://huat-fsac.eu.org/*',
            }),
            'utf8'
        )
        expect(() =>
            resolveIsolatedPreviewConfig({
                repoRoot: root,
                previewConfigPath: stringRoutePath,
            })
        ).toThrow(/production route\/host/)

        expect(execSpy).not.toHaveBeenCalled()
    })

    it('rejects placeholder names and keeps package.json preview:ssr local-only', () => {
        const root = createFixtureRepo()
        const placeholderPath = path.join(root, 'placeholder.json')
        writeFileSync(placeholderPath, JSON.stringify({ name: 'replace-me' }), 'utf8')

        expect(() =>
            resolveIsolatedPreviewConfig({
                repoRoot: root,
                previewConfigPath: placeholderPath,
            })
        ).toThrow(/placeholder preview Worker name/)

        const pkg = JSON.parse(
            readFileSync(path.resolve(process.cwd(), 'package.json'), 'utf8')
        ) as { scripts: Record<string, string> }
        expect(pkg.scripts['preview:ssr']).toContain('wrangler dev')
        expect(pkg.scripts['preview:ssr']).not.toContain('wrangler deploy')
        expect(pkg.scripts['deploy:preview']).toContain('scripts/deploy/deploy-preview-worker.mjs')
    })
})
