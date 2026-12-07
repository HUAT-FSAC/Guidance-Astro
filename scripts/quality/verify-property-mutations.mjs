/**
 * Isolated mutation verification for historical-bug property tests.
 *
 * Copies the repository's source/test/config files into a temporary directory
 * with a symlinked node_modules so the working tree is never modified.
 * Each mutant is checked via Vitest JSON output to guarantee a genuine
 * assertion failure on the expected property test (not a syntax/env error).
 */
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const REPO_ROOT = process.cwd()

const MUTANTS = [
    {
        id: 'M1 (B-01 CSP double-nonce)',
        file: 'src/middleware/utils.ts',
        find: '/\\bnonce\\s*=/i.test(openTag) || !isTrustedScriptTag(openTag)',
        replace: '!isTrustedScriptTag(openTag)',
        test: 'tests/unit/properties/security-and-routing.property.test.ts',
        expectedTest: 'injectNonceIntoHtml injects nonce into every un-nonced <script>',
    },
    {
        id: 'M2 (B-01 CSP untrusted external src)',
        file: 'src/middleware/utils.ts',
        find: 'return TRUSTED_EXTERNAL_SCRIPT_SRC_RE.test(src)',
        replace: 'return true',
        test: 'tests/unit/properties/security-and-routing.property.test.ts',
        expectedTest: 'injectNonceIntoHtml enforces trust boundary',
    },
    {
        id: 'M3 (B-03 #338 /en/ not home)',
        file: 'src/utils/navigation.ts',
        find: "normalized === '/en'",
        replace: 'false',
        test: 'tests/unit/properties/security-and-routing.property.test.ts',
        expectedTest: 'isHomePath, isEnglishPath, getLocaleFromPath and localePath',
    },
    {
        id: 'M4 (B-03 i18n localePath double-prefix)',
        file: 'src/utils/i18n.ts',
        find: "const stripped = normalized.replace(/^\\/(?:en|zh)(?=\\/|$)/, '') || '/'",
        replace: 'const stripped = normalized',
        test: 'tests/unit/properties/security-and-routing.property.test.ts',
        expectedTest: 'isHomePath, isEnglishPath, getLocaleFromPath and localePath',
    },
    {
        id: 'M5 (B-04 #317 CLS no 1s window split)',
        file: 'src/utils/layout-shift.ts',
        find: 'startTime - lastShift >= 1000',
        replace: 'false',
        test: 'tests/unit/properties/search-news-vitals.property.test.ts',
        expectedTest: 'enforces exact Web Vitals 1000ms adjacent-gap',
    },
    {
        id: 'M6 (B-04 #317 CLS no 5s max window split)',
        file: 'src/utils/layout-shift.ts',
        find: 'startTime - sessionStart >= 5000',
        replace: 'false',
        test: 'tests/unit/properties/search-news-vitals.property.test.ts',
        expectedTest: 'enforces exact Web Vitals 1000ms adjacent-gap',
    },
    {
        id: 'M7 (B-05 #339 unescaped quotes)',
        file: 'src/utils/search-suggestions.ts',
        find: `'"': '&quot;',`,
        replace: `'"': '"',`,
        test: 'tests/unit/properties/search-news-vitals.property.test.ts',
        expectedTest: 'escapeHtml eliminates raw HTML/quote metacharacters',
    },
    {
        id: 'M8 (B-06 #337 ThemeToggle leaked SPA listener)',
        file: 'src/utils/theme-toggle-controller.ts',
        find: 'pageController?.abort()\n        pageController = new AbortController()',
        replace: 'pageController = new AbortController()',
        test: 'tests/unit/properties/spa-state-machines.property.test.ts',
        expectedTest: 'keeps theme state, dual storage keys, and single-flip-per-click',
    },
    {
        id: 'M9 (B-08 #340 KeyboardNav modifier leak)',
        file: 'src/utils/keyboard-nav-controller.ts',
        find: 'event.ctrlKey || event.metaKey || event.altKey || event.isComposing',
        replace: 'false',
        test: 'tests/unit/properties/spa-state-machines.property.test.ts',
        expectedTest: 'ignores every navigation shortcut when combined',
    },
    {
        id: 'M10 (B-11 #174 Audit gate ignores expiry)',
        file: 'scripts/quality/audit-gate.mjs',
        find: 'until.getTime() < now.getTime()',
        replace: 'false',
        test: 'tests/unit/properties/security-and-routing.property.test.ts',
        expectedTest: 'classifyAdvisories allows an advisory iff',
    },
    {
        id: 'M11 (B-13 #302 News draft leaked)',
        file: 'src/data/news-publication.ts',
        find: 'if (data.draft) continue',
        replace: '/* mutant: allow draft */',
        test: 'tests/unit/properties/search-news-vitals.property.test.ts',
        expectedTest: 'selectPublishedNews excludes all drafts',
    },
]

function createIsolatedCopy() {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'guidance-astro-mutations-'))
    const itemsToCopy = [
        'src',
        'tests',
        'scripts',
        '.config',
        'package.json',
        'tsconfig.json',
        'vitest.config.ts',
    ]
    for (const item of itemsToCopy) {
        const src = path.join(REPO_ROOT, item)
        const dst = path.join(tmpDir, item)
        if (!fs.existsSync(src)) continue
        fs.cpSync(src, dst, {
            recursive: true,
            filter: (p) => !p.includes(`${path.sep}src${path.sep}assets`),
        })
    }
    fs.symlinkSync(path.join(REPO_ROOT, 'node_modules'), path.join(tmpDir, 'node_modules'), 'dir')
    return tmpDir
}

function runVitestJson(cwd, testFile) {
    const vitestBin = path.join(cwd, 'node_modules', '.bin', 'vitest')
    const res = spawnSync(vitestBin, ['run', testFile, '--reporter=json'], {
        cwd,
        encoding: 'utf8',
        maxBuffer: 10 * 1024 * 1024,
    })
    const raw = (res.stdout || '').trim()
    const jsonStart = raw.indexOf('{')
    if (jsonStart < 0) {
        return { exitCode: res.status, report: null, stderr: res.stderr }
    }
    try {
        return {
            exitCode: res.status,
            report: JSON.parse(raw.slice(jsonStart)),
            stderr: res.stderr,
        }
    } catch {
        return { exitCode: res.status, report: null, stderr: res.stderr }
    }
}

function main() {
    const tmpDir = createIsolatedCopy()
    let killed = 0
    try {
        // 1. Verify clean baseline inside isolated copy
        const baseline = runVitestJson(tmpDir, 'tests/unit/properties/')
        if (baseline.exitCode !== 0 || !baseline.report?.success) {
            console.error('❌ Baseline failed in isolated copy; aborting mutation verification.')
            process.exit(1)
        }
        console.log(
            `✅ Isolated baseline green (${baseline.report.numPassedTests} tests passed in ${tmpDir})`
        )

        // 2. Run each semantic mutant in isolation
        for (const m of MUTANTS) {
            const targetPath = path.join(tmpDir, m.file)
            const orig = fs.readFileSync(targetPath, 'utf8')
            if (!orig.includes(m.find)) {
                console.error(`❌ PATTERN NOT FOUND: ${m.id} in ${m.file}`)
                process.exitCode = 1
                continue
            }

            try {
                fs.writeFileSync(targetPath, orig.replace(m.find, m.replace), 'utf8')
                const { exitCode, report } = runVitestJson(tmpDir, m.test)
                const failedAssertions = (report?.testResults ?? []).flatMap((suite) =>
                    (suite.assertionResults ?? []).filter((a) => a.status === 'failed')
                )
                const matchedExpected = failedAssertions.some((a) =>
                    (a.fullName || a.title || '').includes(m.expectedTest)
                )
                const hasSyntaxOrEnvError = failedAssertions.some((a) =>
                    (a.failureMessages ?? []).some((msg) =>
                        /SyntaxError|ReferenceError|Transform failed/i.test(msg)
                    )
                )

                if (exitCode !== 0 && matchedExpected && !hasSyntaxOrEnvError) {
                    killed++
                    console.log(`✅ KILLED (semantic assertion): ${m.id}`)
                } else {
                    console.error(
                        `❌ INVALID/SURVIVED: ${m.id} (exit=${exitCode}, failed=${failedAssertions.length}, matchedExpected=${matchedExpected}, syntaxOrEnv=${hasSyntaxOrEnvError})`
                    )
                    process.exitCode = 1
                }
            } finally {
                fs.writeFileSync(targetPath, orig, 'utf8')
            }
        }

        console.log(`\nIsolated mutation score: ${killed}/${MUTANTS.length} semantic kills`)
        if (killed !== MUTANTS.length) {
            process.exitCode = 1
        }
    } finally {
        fs.rmSync(tmpDir, { recursive: true, force: true })
    }
}

main()
