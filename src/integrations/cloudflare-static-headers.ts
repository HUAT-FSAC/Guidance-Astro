import type { AstroIntegration } from 'astro'
import { writeFile } from 'node:fs/promises'

import { getCacheControlHeader, securityHeaders } from '../config/security'

function renderHeaderBlock(pathname: string, headerLines: string[]) {
    return [pathname, ...headerLines.map((line) => `  ${line}`), ''].join('\n')
}

export function renderCloudflareStaticHeaders() {
    const defaultHeaders = [
        ...securityHeaders.map(({ name, value }) => `${name}: ${value}`),
        `Cache-Control: ${getCacheControlHeader('/')}`,
    ]
    const revalidateCacheControl = `Cache-Control: ${getCacheControlHeader('/assets/car.jpg')}`
    const immutableCacheControl = `Cache-Control: ${getCacheControlHeader('/_astro/app.js')}`

    // 注意：Cloudflare _headers 按自上而下顺序应用 `! Cache-Control` 覆盖规则，
    // 因此通配的可替换媒体/静态规则在前，内容哈希的 Pagefind 分片与 /_astro/* 及 /sw.js 在后。
    const cacheOverrideBlocks = [
        renderHeaderBlock('/assets/*', ['! Cache-Control', revalidateCacheControl]),
        renderHeaderBlock('/*.css', ['! Cache-Control', revalidateCacheControl]),
        renderHeaderBlock('/*.js', ['! Cache-Control', revalidateCacheControl]),
        renderHeaderBlock('/*.png', ['! Cache-Control', revalidateCacheControl]),
        renderHeaderBlock('/*.jpg', ['! Cache-Control', revalidateCacheControl]),
        renderHeaderBlock('/*.jpeg', ['! Cache-Control', revalidateCacheControl]),
        renderHeaderBlock('/*.gif', ['! Cache-Control', revalidateCacheControl]),
        renderHeaderBlock('/*.webp', ['! Cache-Control', revalidateCacheControl]),
        renderHeaderBlock('/*.avif', ['! Cache-Control', revalidateCacheControl]),
        renderHeaderBlock('/*.svg', ['! Cache-Control', revalidateCacheControl]),
        renderHeaderBlock('/*.ico', ['! Cache-Control', revalidateCacheControl]),
        renderHeaderBlock('/*.html', ['! Cache-Control', revalidateCacheControl]),
        renderHeaderBlock('/*.woff2', [
            '! Cache-Control',
            'Cache-Control: public, max-age=31536000, immutable',
            'Access-Control-Allow-Origin: *',
        ]),
        renderHeaderBlock('/*.woff', [
            '! Cache-Control',
            'Cache-Control: public, max-age=31536000, immutable',
            'Access-Control-Allow-Origin: *',
        ]),
        renderHeaderBlock('/*.ttf', [
            '! Cache-Control',
            'Cache-Control: public, max-age=31536000, immutable',
            'Access-Control-Allow-Origin: *',
        ]),
        renderHeaderBlock('/pagefind/*', [
            '! Cache-Control',
            `Cache-Control: ${getCacheControlHeader('/pagefind/pagefind-entry.json')}`,
        ]),
        renderHeaderBlock('/pagefind/fragment/*', [
            '! Cache-Control',
            `Cache-Control: ${getCacheControlHeader('/pagefind/fragment/zh_abc123.pf_fragment')}`,
        ]),
        renderHeaderBlock('/pagefind/index/*', [
            '! Cache-Control',
            `Cache-Control: ${getCacheControlHeader('/pagefind/index/zh_abc123.pf_index')}`,
        ]),
        renderHeaderBlock('/pagefind/pagefind.*.pf_meta', [
            '! Cache-Control',
            `Cache-Control: ${getCacheControlHeader('/pagefind/pagefind.zh_abc123.pf_meta')}`,
        ]),
        renderHeaderBlock('/_astro/*', ['! Cache-Control', immutableCacheControl]),
        renderHeaderBlock('/sw.js', [
            '! Cache-Control',
            `Cache-Control: ${getCacheControlHeader('/sw.js')}`,
        ]),
    ]

    return [renderHeaderBlock('/*', defaultHeaders), ...cacheOverrideBlocks].join('\n')
}

export default function cloudflareStaticHeaders(): AstroIntegration {
    return {
        name: 'cloudflare-static-headers',
        hooks: {
            'astro:build:done': async ({ dir }) => {
                await writeFile(new URL('./_headers', dir), renderCloudflareStaticHeaders(), 'utf8')
            },
        },
    }
}
