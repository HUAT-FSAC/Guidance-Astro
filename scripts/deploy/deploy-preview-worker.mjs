import { spawnSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

import { resolveIsolatedPreviewConfig } from './deploy-target.mjs'

export function resolveWranglerCliEntry() {
    const require = createRequire(import.meta.url)
    const pkgPath = require.resolve('wrangler/package.json')
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8'))
    const binRel = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin?.wrangler
    if (!binRel) {
        throw new Error(
            '[deploy-isolation] Cannot locate wrangler bin entry from wrangler/package.json'
        )
    }
    return path.resolve(path.dirname(pkgPath), binRel)
}

function parseArgs(argv) {
    let configPath = process.env.PREVIEW_WRANGLER_CONFIG || ''
    let envName
    let dryRun = false
    const extraWranglerArgs = []

    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i]
        if (arg === '--config' || arg === '-c') {
            configPath = argv[++i] ?? ''
        } else if (arg.startsWith('--config=')) {
            configPath = arg.slice('--config='.length)
        } else if (arg === '--env' || arg === '-e') {
            envName = argv[++i]
        } else if (arg.startsWith('--env=')) {
            envName = arg.slice('--env='.length)
        } else if (arg === '--dry-run') {
            dryRun = true
        } else {
            extraWranglerArgs.push(arg)
        }
    }

    return { configPath, envName, dryRun, extraWranglerArgs }
}

/**
 * 隔离的远程测试 Worker 部署入口（#301）。
 * 默认本地分支预览请使用 `pnpm preview:ssr`；本脚本仅接受显式非生产配置，
 * 并在调用 Wrangler 之前按最终解析目标执行 fail-closed 校验。
 */
export function runPreviewDeploy({
    argv = process.argv.slice(2),
    repoRoot = process.cwd(),
    execCommand = (command, args, options) => spawnSync(command, args, options),
    wranglerEntry,
} = {}) {
    const { configPath, envName, dryRun, extraWranglerArgs } = parseArgs(argv)

    const { mergedConfig } = resolveIsolatedPreviewConfig({
        repoRoot,
        previewConfigPath: configPath,
        selectedEnv: envName,
    })

    const generatedDir = path.join(repoRoot, '.tmp', 'preview-deploy')
    const generatedConfigPath = path.join(generatedDir, 'wrangler.preview.resolved.json')

    const resolvedWranglerEntry = wranglerEntry ?? resolveWranglerCliEntry()
    const deployArgs = [
        resolvedWranglerEntry,
        'deploy',
        '--config',
        generatedConfigPath,
        ...extraWranglerArgs,
    ]

    if (dryRun) {
        return {
            ok: true,
            dryRun: true,
            workerName: mergedConfig.name,
            command: process.execPath,
            args: deployArgs,
            mergedConfig,
        }
    }

    mkdirSync(generatedDir, { recursive: true })
    writeFileSync(generatedConfigPath, JSON.stringify(mergedConfig, null, 2), 'utf8')

    try {
        const result = execCommand(process.execPath, deployArgs, {
            cwd: repoRoot,
            stdio: 'inherit',
            env: process.env,
        })
        if (result.error) {
            throw result.error
        }
        return {
            ok: result.status === 0,
            dryRun: false,
            status: result.status ?? 1,
            workerName: mergedConfig.name,
            command: process.execPath,
            args: deployArgs,
        }
    } finally {
        rmSync(generatedConfigPath, { force: true })
    }
}

const isDirectExecution =
    typeof process.argv[1] === 'string' &&
    pathToFileURL(path.resolve(process.argv[1])).href === import.meta.url

if (isDirectExecution) {
    try {
        const outcome = runPreviewDeploy()
        if (outcome.dryRun) {
            console.log(
                `[deploy-isolation] dry-run ok: target worker="${outcome.workerName}", argv=${JSON.stringify([outcome.command, ...outcome.args])}`
            )
            process.exit(0)
        }
        process.exit(outcome.status ?? 0)
    } catch (error) {
        console.error(error instanceof Error ? error.message : String(error))
        process.exit(1)
    }
}
