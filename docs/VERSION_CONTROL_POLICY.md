# 版本控制与分支策略

> 分支模型与评审门禁的唯一权威。日常开发模式见 `AGENTS.md` §1（主干开发），发版节奏见 `docs/WORKFLOW.md` §11，部署见 `docs/DEPLOYMENT.md`。

## 1) 分支模型（主干开发）

- `main`：唯一长期分支，也是发布主干。常规改动完成验证与自审后**直接提交并推送 `main`**。
- 临时分支：仅在 PR 例外场景使用（重大架构变更 / 安全关键 / 破坏性变更 / 复杂迁移 / 并行冲突 / 需独立审查），命名 `type/area/desc`，用完即删。不设 `develop`。

## 2) main 的保护与直推边界

GitHub Branch Protection 实际配置（2026-12 核对）：

- PR 路径：required check = `Quality Gate (E2E/LHCI/Budget)`（job id `quality-gate`，strict），需 1 个 approving review（stale review 自动撤销）。
- `enforce_admins` 关闭：维护者与获其授权的 Agent 可绕过 PR 路径直推 `main`（主干开发的合法通道）。
- 禁止 force-push 与删除分支；不强制签名与线性历史。

纪律：

- 直推 `main` 前必须通过与改动范围对应的验证（`AGENTS.md` §2）并完成自审；推送后盯 `quality-gate`，红了立即修复或回滚。
- 任何路径都不得绕过质量门禁与安全约束（audit gate / secret-scan 等）；简化流程不得以门禁为代价。

## 3) CODEOWNERS 审阅策略

- `.github/CODEOWNERS` 指定关键目录审阅人（个人 + `@HUAT-FSAC/core-team` 兜底）。
- 命中的 PR 请求对应评审；这是 PR 例外路径的要求，不约束直推 `main` 的常规改动。

## 4) 提交与 PR 规范

- Conventional Commits（commitlint 强制）：`feat:` / `fix:` / `chore:` / `docs:` / `perf:` / `revert:` 等。
- 一个提交 = 一个完整逻辑变更；同一变更的提交集中推送，不机械拆分。
- PR（例外路径）正文必须含验证证据（lint / typecheck / test / build 日志）与 `Ref: <Issue>`（有 Issue 时）。

## 5) 发布与版本标签

- 版本号遵循 SemVer，由 release-please 自动维护 `CHANGELOG.md` 与 `vX.Y.Z` 标签；何时合并 Release PR 见 `docs/WORKFLOW.md` §11（major 必须等人类）。
- 部署与线上验收见 `AGENTS.md` §3 与 `docs/DEPLOYMENT.md`。

## 6) 回滚策略

- 紧急回滚优先 `git revert`（不改写历史）并重新部署（`pnpm deploy:worker`）。
- 回滚后把原因与后续动作记入 `.agent/DIARY/` 或对应 Issue（需持续跟踪时）。
