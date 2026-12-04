import type { ChildProcess } from 'node:child_process'
import { EventEmitter } from 'node:events'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it, vi } from 'vitest'

import {
    allocateFreeLoopbackPort,
    attachSpawnErrorTracker,
    buildWranglerDevSpawnSpec,
    resolveWranglerCliEntry,
    stopChildProcess,
} from '../../scripts/search/wrangler-process'

function createMockChild(overrides: Partial<ChildProcess> = {}): ChildProcess {
    const emitter = new EventEmitter() as ChildProcess
    Object.assign(emitter, {
        pid: 12345,
        exitCode: null,
        kill: vi.fn(() => true),
        ...overrides,
    })
    return emitter
}

describe('scripts/search/wrangler-process (#327)', () => {
    it('allocates a free loopback port instead of hardcoding 8788', async () => {
        const port = await allocateFreeLoopbackPort()
        expect(Number.isInteger(port)).toBe(true)
        expect(port).toBeGreaterThan(0)
        expect(port).toBeLessThanOrEqual(65535)
    })

    it('resolves wrangler JS CLI entrypoint instead of .bin POSIX sh shim', () => {
        const entry = resolveWranglerCliEntry()
        expect(existsSync(entry)).toBe(true)
        expect(entry.endsWith('.js')).toBe(true)
        expect(entry).not.toContain(path.join('node_modules', '.bin'))
    })

    it('builds a cross-platform node spawn spec using process.execPath', () => {
        const spec = buildWranglerDevSpawnSpec(8788, '/resolved/wrangler.js')
        expect(spec.command).toBe(process.execPath)
        expect(spec.args).toEqual([
            '/resolved/wrangler.js',
            'dev',
            path.join('dist', 'server', 'entry.mjs'),
            '--config',
            path.join('dist', 'server', 'wrangler.json'),
            '--port',
            '8788',
            '--ip',
            '127.0.0.1',
        ])
    })

    it('captures spawn error events without crashing as unhandled error', () => {
        const child = createMockChild({ pid: undefined })
        const getError = attachSpawnErrorTracker(child)

        expect(getError()).toBeNull()
        child.emit('error', new Error('spawn ENOENT'))
        expect(getError()?.message).toBe('spawn ENOENT')
    })

    it('returns immediately in stopChildProcess when spawn failed (pid undefined) or already exited', async () => {
        const failedSpawn = createMockChild({ pid: undefined, exitCode: null })
        await stopChildProcess(failedSpawn, 50)
        expect(failedSpawn.kill).not.toHaveBeenCalled()

        const alreadyExited = createMockChild({ pid: 999, exitCode: 0 })
        await stopChildProcess(alreadyExited, 50)
        expect(alreadyExited.kill).not.toHaveBeenCalled()
    })

    it('sends SIGTERM and resolves via SIGKILL fallback if child never emits exit', async () => {
        const stuckChild = createMockChild({ pid: 4567, exitCode: null })
        await stopChildProcess(stuckChild, 20)
        expect(stuckChild.kill).toHaveBeenCalledWith('SIGTERM')
        expect(stuckChild.kill).toHaveBeenCalledWith('SIGKILL')
    })
})
