import fs from 'node:fs'
import { spawn } from 'node:child_process'

const logPath = '/workspace/.audit-tmp/verify-static.log'
const deadline = Date.now() + 10 * 60 * 1000

const timer = setInterval(() => {
    const content = fs.existsSync(logPath) ? fs.readFileSync(logPath, 'utf8') : ''
    const m = content.match(/EXIT=(\d+)/)
    if (m) {
        clearInterval(timer)
        if (m[1] !== '0') {
            console.log('Static checks failed with EXIT=' + m[1] + ', aborting phase3')
            process.exit(1)
        }
        console.log('Static checks passed, launching phase3...')
        const out = fs.openSync('/workspace/.audit-tmp/phase3.log', 'w')
        const child = spawn('bash', ['/workspace/.audit-tmp/run-phase3.sh'], {
            cwd: '/workspace',
            stdio: ['ignore', out, out],
        })
        child.on('exit', (code) => {
            console.log('phase3 exited with code', code)
            process.exit(code ?? 1)
        })
    } else if (Date.now() > deadline) {
        clearInterval(timer)
        console.error('Timed out waiting for static checks')
        process.exit(2)
    }
}, 2000)
