import { describe, expect, it } from 'vitest'
import {
    checkCiWorkflowInvariants,
    checkMarkdownLinksInContent,
    checkToolchainAlignment,
    checkWorkerDeployContract,
    checkWranglerExactPin,
} from '../../scripts/quality/check-docs-governance.mjs'

describe('docs & governance executable constraints', () => {
    it('enforces exact semver pin for wrangler (D-003)', () => {
        expect(checkWranglerExactPin({ devDependencies: { wrangler: '4.147.0' } })).toEqual([])
        expect(checkWranglerExactPin({ devDependencies: { wrangler: '^4.147.0' } })).toHaveLength(1)
        expect(checkWranglerExactPin({ devDependencies: { wrangler: '~4.147.0' } })).toHaveLength(1)
        expect(checkWranglerExactPin({ devDependencies: {} })).toHaveLength(1)
    })

    it('enforces pnpm-only toolchain and aligned Node versions', () => {
        const valid = checkToolchainAlignment({
            pkg: { packageManager: 'pnpm@11.22.0', engines: { node: '>=22.23.4' } },
            nvmrc: '22.23.4\n',
            miseToml: '[tools]\nnode = "22.23.4"\npnpm = "11"\n',
            forbiddenLockfiles: [],
        })
        expect(valid).toEqual([])

        const drifted = checkToolchainAlignment({
            pkg: { packageManager: 'npm@10.0.0', engines: { node: '>=22.0.0' } },
            nvmrc: '22.23.4',
            miseToml: '[tools]\nnode = "22.23.2"\n',
            forbiddenLockfiles: ['package-lock.json'],
        })
        expect(drifted.length).toBe(4)
    })

    it('enforces CI required-check name and core gates', () => {
        const validYaml = `
jobs:
    checks:
        steps:
            - run: pnpm format:check
            - run: pnpm lint
            - run: pnpm exec tsc --noEmit
            - run: pnpm exec astro check
            - run: pnpm quality:audit
    quality-gate:
        name: Quality Gate (E2E/LHCI/Budget)
`
        expect(checkCiWorkflowInvariants(validYaml)).toEqual([])
        expect(
            checkCiWorkflowInvariants('jobs:\n    quality-gate:\n        name: Wrong\n').length
        ).toBeGreaterThan(0)
    })

    it('enforces production Worker and preview deploy script contract', () => {
        expect(
            checkWorkerDeployContract(
                {
                    scripts: {
                        'deploy:worker':
                            'pnpm build && wrangler deploy --config dist/server/wrangler.json',
                        'deploy:preview': 'node scripts/deploy/deploy-preview-worker.mjs',
                    },
                },
                { name: 'huat-fsac' }
            )
        ).toEqual([])

        expect(checkWorkerDeployContract({ scripts: {} }, { name: 'other' })).toHaveLength(3)
    })

    it('detects broken relative links and machine-local file:// links while ignoring code fences', () => {
        const content = [
            '[ok](./WORKFLOW.md)',
            '[external](https://example.com)',
            '[site-route](/docs-center/guide/)',
            '[broken](./DOES_NOT_EXIST.md)',
            '[local](file:///d:/coding/FSAC/Guidance-Astro/README.md)',
            '```md',
            '[ignored](./NOT_REAL_IN_FENCE.md)',
            '```',
        ].join('\n')

        const errors = checkMarkdownLinksInContent({
            relPath: 'docs/README.md',
            content,
            existsSyncFn: (resolved) => resolved === 'docs/WORKFLOW.md',
        })

        expect(errors).toHaveLength(2)
        expect(errors[0]).toContain('broken relative link')
        expect(errors[1]).toContain('file:// link')
    })
})
