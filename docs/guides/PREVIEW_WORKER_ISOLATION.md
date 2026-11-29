# Preview Worker Isolation Guide (`#301`)

This repository separates three execution paths so branch previews can never overwrite the production Worker (`huat-fsac` / `https://huat-fsac.eu.org`):

1. **Local branch preview (default, zero credentials, zero remote calls)**:

    ```bash
    pnpm build
    pnpm preview:ssr
    # Local loopback only: http://127.0.0.1:8787/
    ```

2. **Isolated remote preview Worker deployment (requires explicit isolated config & separate authorization)**:
    - Copy `wrangler.preview.example.json` to an untracked local file (for example `.tmp/wrangler.preview.json`) with a dedicated non-production Worker `name` (must not be `huat-fsac`) and no production routes (`huat-fsac.eu.org`).
    - Run `pnpm deploy:preview -- --config .tmp/wrangler.preview.json --dry-run` to validate the resolved target before any real upload, or omit `--dry-run` only when explicitly authorized.
    - `scripts/deploy/deploy-preview-worker.mjs` enforces fail-closed validation before spawning Wrangler: missing configs, production config paths (`wrangler.json` / `dist/server/wrangler.json`), production Worker name (`huat-fsac`), placeholder names, and production host/route patterns (`huat-fsac.eu.org`) are rejected with a non-zero exit code and zero external deploy calls.

3. **Production deployment (`main` only)**:
    - Production releases continue to use `pnpm deploy:worker` from `main` under the existing production authorization policy (`AGENTS.md` / `docs/DEPLOYMENT.md`). Do not use `pnpm deploy:worker` for branch previews.
