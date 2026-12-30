#!/usr/bin/env bash
set -u
cd /workspace

# 1. Extract fresh sitemap URLs from build output
node -e '
const fs = require("fs");
const p = fs.existsSync("dist/client/sitemap-0.xml") ? "dist/client/sitemap-0.xml" : "dist/client/sitemap-index.xml";
const xml = fs.readFileSync(p, "utf8");
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
console.log("sitemap file:", p, "url count:", urls.length);
fs.writeFileSync("/workspace/.audit-tmp/sitemap-urls.txt", urls.join("\n") + "\n");
' > /workspace/.audit-tmp/sitemap-gen.log 2>&1

# 2. Full E2E on final dist
echo "=== E2E START $(date -Is) ==="
CI= pnpm exec playwright test --config=.audit-tmp/pw.config.mjs > /workspace/.audit-tmp/e2e-final2.log 2>&1
E2E_EXIT=$?
echo "E2E_EXIT=$E2E_EXIT"
tail -n 12 /workspace/.audit-tmp/e2e-final2.log

# Wait for port 8787 to be released by Playwright webServer
node -e '
(async () => {
  for (let i = 0; i < 60; i++) {
    try {
      await fetch("http://127.0.0.1:8787/", { signal: AbortSignal.timeout(1000) });
      await new Promise(r => setTimeout(r, 500));
    } catch {
      console.log("port 8787 free after", i, "checks");
      process.exit(0);
    }
  }
  console.log("WARNING: port 8787 still responding");
  process.exit(0);
})();
'

# 3. Full site crawl (only if E2E passed or independent — run always to gather truth)
echo "=== CRAWL START $(date -Is) ==="
node /workspace/.audit-tmp/crawl2.mjs > /workspace/.audit-tmp/crawl-final.log 2>&1
CRAWL_EXIT=$?
echo "CRAWL_EXIT=$CRAWL_EXIT"
tail -n 45 /workspace/.audit-tmp/crawl-final.log

# Wait for port release after crawl
node -e '
(async () => {
  for (let i = 0; i < 60; i++) {
    try {
      await fetch("http://127.0.0.1:8787/", { signal: AbortSignal.timeout(1000) });
      await new Promise(r => setTimeout(r, 500));
    } catch {
      process.exit(0);
    }
  }
  process.exit(0);
})();
'

# 4. After screenshots
echo "=== VISUAL AFTER START $(date -Is) ==="
node /workspace/.audit-tmp/visual-after.mjs > /workspace/.audit-tmp/visual-after.log 2>&1
VIS_EXIT=$?
echo "VIS_EXIT=$VIS_EXIT"
cat /workspace/.audit-tmp/visual-after.log

echo "PHASE3_DONE E2E_EXIT=$E2E_EXIT CRAWL_EXIT=$CRAWL_EXIT VIS_EXIT=$VIS_EXIT"
