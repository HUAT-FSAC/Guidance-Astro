import { spawnSync } from 'node:child_process'
import { rmSync, unlinkSync, writeFileSync } from 'node:fs'

const fixture = 'src/content/docs/news/publication-contract-probe.mdx'
const content = [
    '---',
    'title: 新闻发布契约测试（仅用于本地构建）',
    'description: Temporary test fixture, not team news.',
    'draft: false',
    'news:',
    '    locale: zh',
    "    publishedAt: '2026-01'",
    '---',
    '',
    '雥龘',
    '',
].join('\n')

function run(args, env = process.env) {
    const result = spawnSync('pnpm', args, { stdio: 'inherit', env })
    if (result.error) throw result.error
    if (result.status !== 0) throw new Error(`pnpm ${args.join(' ')}: ${result.status}`)
}

// Use a disposable checkout with dependencies and Chromium installed.
// Never overwrite an existing content entry or run against a production server.
writeFileSync(fixture, content, { flag: 'wx' })
try {
    run(['build'])
    run(
        [
            'exec',
            'playwright',
            'test',
            'news-publication.spec.ts',
            '--config=.config/playwright.config.ts',
        ],
        {
            ...process.env,
            NEWS_PUBLICATION_PROBE: '1',
            PLAYWRIGHT_BASE_URL: 'http://127.0.0.1:8787',
            PLAYWRIGHT_REUSE_SERVER: 'false',
            PLAYWRIGHT_WEB_SERVER_COMMAND: 'pnpm preview:ssr',
        }
    )
} finally {
    unlinkSync(fixture)
    // Restore the ordinary build, including the search index and sitemap.
    try {
        run(['build'])
    } catch (error) {
        rmSync('dist', { recursive: true, force: true })
        throw error
    }
}
