import type { ChildProcess } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import net from 'node:net'
import path from 'node:path'

export interface WranglerSpawnSpec {
    command: string
    args: string[]
}

/**
 * 在 127.0.0.1 上申请一个当前空闲的临时端口，避免硬编码 8788 与本机已有服务冲突导致
 * waitForServer 误连到非 Wrangler 进程。
 */
export async function allocateFreeLoopbackPort(): Promise<number> {
    return await new Promise<number>((resolve, reject) => {
        const server = net.createServer()
        server.unref()
        server.once('error', reject)
        server.listen(0, '127.0.0.1', () => {
            const address = server.address()
            if (!address || typeof address === 'string') {
                server.close(() => reject(new Error('failed to allocate free loopback port')))
                return
            }
            const { port } = address
            server.close((closeErr) => {
                if (closeErr) reject(closeErr)
                else resolve(port)
            })
        })
    })
}

/**
 * 通过 `wrangler/package.json` 的 `bin.wrangler` 字段解析 Wrangler 的 JS CLI 入口。
 * 直接用 `process.execPath` 启动可跨 Windows/Linux/macOS 运行，避免 Windows 下
 * `node_modules/.bin/wrangler` POSIX sh shim 触发 ENOENT / EINVAL 或 shell 子进程孤儿问题。
 */
export function resolveWranglerCliEntry(fromUrl: string = import.meta.url): string {
    const require = createRequire(fromUrl)
    const pkgPath = require.resolve('wrangler/package.json')
    const pkg = JSON.parse(readFileSync(pkgPath, 'utf8')) as {
        bin?: string | Record<string, string>
    }
    const binRel = typeof pkg.bin === 'string' ? pkg.bin : pkg.bin?.wrangler
    if (!binRel) {
        throw new Error('wrangler bin entry not declared in wrangler/package.json')
    }
    const entryPath = path.resolve(path.dirname(pkgPath), binRel)
    if (!existsSync(entryPath)) {
        throw new Error(`wrangler CLI entry not found at ${entryPath} — run \`pnpm install\` first`)
    }
    return entryPath
}

export function buildWranglerDevSpawnSpec(
    port: number,
    entryPath: string = resolveWranglerCliEntry()
): WranglerSpawnSpec {
    return {
        command: process.execPath,
        args: [
            entryPath,
            'dev',
            path.join('dist', 'server', 'entry.mjs'),
            '--config',
            path.join('dist', 'server', 'wrangler.json'),
            '--port',
            String(port),
            '--ip',
            '127.0.0.1',
        ],
    }
}

export function attachSpawnErrorTracker(child: ChildProcess): () => Error | null {
    let spawnError: Error | null = null
    child.once('error', (error) => {
        spawnError = error instanceof Error ? error : new Error(String(error))
    })
    return () => spawnError
}

export async function stopChildProcess(
    child: ChildProcess | null,
    graceMs: number = 5_000
): Promise<void> {
    if (!child || child.pid === undefined || child.exitCode !== null) {
        return
    }

    await new Promise<void>((resolve) => {
        let settled = false
        const finish = () => {
            if (settled) return
            settled = true
            clearTimeout(killTimer)
            resolve()
        }

        const killTimer = setTimeout(() => {
            try {
                child.kill('SIGKILL')
            } catch {
                /* 已退出 */
            }
            finish()
        }, graceMs)

        child.once('exit', finish)
        child.once('close', finish)

        try {
            child.kill('SIGTERM')
        } catch {
            finish()
        }
    })
}
