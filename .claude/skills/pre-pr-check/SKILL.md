---
name: pre-pr-check
description: Run the same quality gate as the GitHub CI (eslint, prettier, tsc, jest, nest build) for the Sky Airlines API and report a pass/fail table. Use before committing, before opening a PR, or when asked to "check everything".
allowed-tools: Bash(pnpm *), Bash(git status *), Bash(git diff *)
---

# Pre-PR check

Mirror of `.github/workflows/ci.yml` (`quality` → `test` / `build`). Run from `api/`, stop at the first failure only
if later steps depend on it (lint/format/tsc failures still let you run tests to give a full picture).

1. `pnpm lint` — ESLint with `--fix`. Note that it may modify files: afterwards run `git diff --stat` and mention which files
   changed.
2. `pnpm exec prettier --check "src/**/*.ts" "test/**/*.ts"`
3. `pnpm exec tsc --noEmit`
4. `pnpm test` — needs no DB for unit tests (they use mocks). E2E (`pnpm test:e2e`) only if the user asks or the change
   touches `main.ts`/module wiring.
5. `pnpm build`

If Prisma schema changed: also `pnpm exec prisma validate` and `pnpm exec prisma generate` first.

## Report format

| Step | Result | Notes |
| :-- | :-- | :-- |
| eslint | ✅/❌ | first errors, file:line |
| prettier | ✅/❌ | files needing format |
| tsc | ✅/❌ | first errors |
| jest | ✅/❌ | failing suites |
| build | ✅/❌ | |

Then list concrete fixes for each failure. Do **not** claim the branch is green unless every step ran and passed —
say explicitly which steps were skipped and why. Known pre-existing issue: `.lintstagedrc.mjs` references a missing
`typecheck` script (not part of this gate).
