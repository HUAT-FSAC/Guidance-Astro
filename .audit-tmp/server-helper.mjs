import { spawn } from 'node:child_process'

export async function startPreviewServer(port = 8787) {
    const url = `http://127.0.0.1:${port}`
    try {
        const r = await fetch(`${url}/`, { signal: AbortSignal.timeout(1500) })
        if (r.ok) return { url, stop: async () => {} }
    } catch {}
    const child = spawn(
        'pnpm',
        [
            'exec',
            'wrangler',
            'dev',
            'dist/server/entry.mjs',
            '--config',
            'dist/server/wrangler.json',
            '--port',
            String(port),
            '--ip',
            '127.0.0.1',
        ],
        { cwd: '/workspace', detached: true, stdio: ['ignore', 'pipe', 'pipe'] }
    )
    child.stdout.on('data', () => {})
    child.stderr.on('data', () => {})
    const deadline = Date.now() + 90000
    while (Date.now() < deadline) {
        try {
            const r = await fetch(`${url}/`, { signal: AbortSignal.timeout(2000) })
            if (r.ok) {
                await new Promise((r) => setTimeout(r, 1000))
                return {
                    url,
                    stop: async () => {
                        try {
                            process.kill(-child.pid, 'SIGTERM')
                        } catch {}
                        await new Promise((r) => setTimeout(r, 1000))
                        try {
                            process.kill(-child.pid, 'SIGKILL')
                        } catch {}
                    },
                }
            }
        } catch {}
        await new Promise((r) => setTimeout(r, 500))
    }
    try {
        process.kill(-child.pid, 'SIGKILL')
    } catch {}
    throw new Error('Preview server failed to start in time')
}
