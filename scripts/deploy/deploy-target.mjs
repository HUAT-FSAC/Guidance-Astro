import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'

export const PRODUCTION_WORKER_NAME = 'huat-fsac'
export const PRODUCTION_HOSTS = ['huat-fsac.eu.org']

const PLACEHOLDER_NAME_RE = /^(?:replace[-_]?me|change[-_]?me|your[-_]?worker|example|todo|tbd)$/i

function normalizeName(value) {
    return typeof value === 'string' ? value.trim().toLowerCase() : ''
}

function extractRoutePatterns(config) {
    const patterns = []

    const pushEntry = (entry) => {
        if (typeof entry === 'string') {
            patterns.push(entry)
        } else if (entry && typeof entry === 'object') {
            if (typeof entry.pattern === 'string') patterns.push(entry.pattern)
            if (typeof entry.zone_name === 'string') patterns.push(entry.zone_name)
        }
    }

    if (config.route !== undefined) {
        pushEntry(config.route)
    }
    if (Array.isArray(config.routes)) {
        for (const item of config.routes) {
            pushEntry(item)
        }
    }
    if (config.env && typeof config.env === 'object') {
        for (const envCfg of Object.values(config.env)) {
            if (envCfg && typeof envCfg === 'object') {
                patterns.push(...extractRoutePatterns(envCfg))
            }
        }
    }

    return patterns
}

function referencesProductionHost(pattern) {
    const lower = pattern.toLowerCase()
    return PRODUCTION_HOSTS.some((host) => lower.includes(host))
}

function parseJsonConfig(filePath, label) {
    if (!existsSync(filePath)) {
        throw new Error(`[deploy-isolation] ${label} not found: ${filePath}`)
    }

    const raw = readFileSync(filePath, 'utf8')
    try {
        const parsed = JSON.parse(raw)
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            throw new Error('top-level JSON value must be an object')
        }
        return parsed
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        throw new Error(`[deploy-isolation] Invalid JSON in ${label} (${filePath}): ${message}`)
    }
}

/**
 * 校验并合成受隔离的远程测试 Worker 目标配置（fail-closed）。
 * 任何缺失配置、指向生产配置文件、命中生产 Worker 名或命中生产域名/路由的情况都在外部部署前拒绝。
 */
export function resolveIsolatedPreviewConfig({
    repoRoot,
    previewConfigPath,
    distConfigPath = path.join(repoRoot, 'dist', 'server', 'wrangler.json'),
    productionConfigPath = path.join(repoRoot, 'wrangler.json'),
    selectedEnv,
}) {
    if (!previewConfigPath || !String(previewConfigPath).trim()) {
        throw new Error(
            '[deploy-isolation] Missing preview Worker config path. Pass --config <path> or set PREVIEW_WRANGLER_CONFIG (see wrangler.preview.example.json). Local branch previews must use `pnpm preview:ssr`.'
        )
    }

    const resolvedPreviewPath = path.resolve(repoRoot, previewConfigPath)
    const resolvedDistPath = path.resolve(repoRoot, distConfigPath)
    const resolvedProdPath = path.resolve(repoRoot, productionConfigPath)

    if (resolvedPreviewPath === resolvedProdPath || resolvedPreviewPath === resolvedDistPath) {
        throw new Error(
            `[deploy-isolation] Refusing to use production Wrangler config as preview target: ${resolvedPreviewPath}`
        )
    }

    const previewConfig = parseJsonConfig(resolvedPreviewPath, 'preview config')
    const distConfig = parseJsonConfig(resolvedDistPath, 'built server wrangler config')

    const envOverride =
        selectedEnv && previewConfig.env && typeof previewConfig.env === 'object'
            ? previewConfig.env[selectedEnv]
            : undefined

    if (selectedEnv && (!envOverride || typeof envOverride !== 'object')) {
        throw new Error(
            `[deploy-isolation] Requested env "${selectedEnv}" does not exist in ${resolvedPreviewPath}`
        )
    }

    const effectiveName = (envOverride?.name ?? previewConfig.name ?? '').trim()
    const normalizedName = normalizeName(effectiveName)

    if (!normalizedName) {
        throw new Error(
            `[deploy-isolation] Preview config must declare a non-empty non-production Worker "name": ${resolvedPreviewPath}`
        )
    }

    if (normalizedName === PRODUCTION_WORKER_NAME) {
        throw new Error(
            `[deploy-isolation] Refusing to deploy preview to production Worker name "${PRODUCTION_WORKER_NAME}"`
        )
    }

    if (PLACEHOLDER_NAME_RE.test(normalizedName)) {
        throw new Error(
            `[deploy-isolation] Refusing placeholder preview Worker name "${effectiveName}". Configure a dedicated isolated Worker name.`
        )
    }

    // 检查顶层及所有 env 中是否声明了生产 Worker 名称
    if (previewConfig.env && typeof previewConfig.env === 'object') {
        for (const [envKey, envValue] of Object.entries(previewConfig.env)) {
            if (
                envValue &&
                typeof envValue === 'object' &&
                normalizeName(envValue.name) === PRODUCTION_WORKER_NAME
            ) {
                throw new Error(
                    `[deploy-isolation] Refusing preview config whose env.${envKey}.name targets production Worker "${PRODUCTION_WORKER_NAME}"`
                )
            }
        }
    }

    const allRoutes = extractRoutePatterns(previewConfig)
    const forbiddenRoute = allRoutes.find((pattern) => referencesProductionHost(pattern))
    if (forbiddenRoute) {
        throw new Error(
            `[deploy-isolation] Refusing preview config targeting production route/host "${forbiddenRoute}"`
        )
    }

    // 合成最终部署配置：仅从 dist/server/wrangler.json 继承构建产物入口与运行兼容性字段，
    // 绝不从生产配置继承 name / route / routes / triggers。
    const mergedConfig = {
        name: effectiveName,
        account_id: envOverride?.account_id ?? previewConfig.account_id ?? distConfig.account_id,
        main: distConfig.main,
        assets: distConfig.assets,
        compatibility_date:
            envOverride?.compatibility_date ??
            previewConfig.compatibility_date ??
            distConfig.compatibility_date,
        compatibility_flags:
            envOverride?.compatibility_flags ??
            previewConfig.compatibility_flags ??
            distConfig.compatibility_flags,
        workers_dev: envOverride?.workers_dev ?? previewConfig.workers_dev ?? true,
        routes: envOverride?.routes ?? previewConfig.routes ?? [],
    }

    if (!mergedConfig.main || !mergedConfig.assets) {
        throw new Error(
            `[deploy-isolation] Built server config (${resolvedDistPath}) is missing "main" or "assets". Run \`pnpm build\` first.`
        )
    }

    // 最终目标二次防线检查
    if (normalizeName(mergedConfig.name) === PRODUCTION_WORKER_NAME) {
        throw new Error(
            `[deploy-isolation] Final resolved Worker name targets production "${PRODUCTION_WORKER_NAME}"`
        )
    }

    const finalForbiddenRoute = extractRoutePatterns(mergedConfig).find((pattern) =>
        referencesProductionHost(pattern)
    )
    if (finalForbiddenRoute) {
        throw new Error(
            `[deploy-isolation] Final resolved route targets production "${finalForbiddenRoute}"`
        )
    }

    return {
        resolvedPreviewPath,
        mergedConfig,
    }
}
