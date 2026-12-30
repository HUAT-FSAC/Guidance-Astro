import { defineConfig, devices } from '/workspace/node_modules/@playwright/test/index.mjs'
export default defineConfig({
    testDir: '/workspace/tests/e2e',
    fullyParallel: true,
    workers: 2,
    retries: 0,
    timeout: 60000,
    reporter: [['list']],
    use: {
        baseURL: 'http://127.0.0.1:8787',
        trace: 'off',
        serviceWorkers: 'block',
        launchOptions: {
            executablePath:
                '/root/.cache/puppeteer/chrome/linux-160.0.8195.19/chrome-linux64/chrome',
            args: ['--no-sandbox', '--disable-dev-shm-usage', '--disable-gpu'],
        },
    },
    projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
    webServer: {
        cwd: '/workspace',
        command:
            'pnpm exec wrangler dev /workspace/dist/server/entry.mjs --config /workspace/dist/server/wrangler.json --port 8787 --ip 127.0.0.1',
        url: 'http://127.0.0.1:8787',
        reuseExistingServer: false,
        timeout: 120000,
        stdout: 'ignore',
        stderr: 'ignore',
    },
})
