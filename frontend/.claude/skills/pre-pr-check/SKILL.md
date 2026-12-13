---
name: pre-pr-check
description: Run the frontend quality gate (eslint, tsc, next build) for the Sky Airlines frontend and report a pass/fail table. Use before committing, before opening a PR, or when asked to "check everything" in frontend/.
allowed-tools: Bash(pnpm *), Bash(git status *), Bash(git diff *)
---

# Frontend pre-PR check

Run from the repo root (`frontend/` is a workspace package, not its own pnpm project — a bare
`pnpm install` from inside `frontend/` would miss the root lockfile). Stop at the first failure
only if later steps depend on it.

1. `pnpm --filter frontend lint` — ESLint (flat config, Next + Prettier + unused-imports). It does
   not auto-fix by default; if you run `pnpm --filter frontend lint -- --fix`, run
   `git diff --stat` after and mention which files changed.
2. `pnpm --filter frontend exec tsc --noEmit`
3. `pnpm --filter frontend build` — Turbopack build. A failure here often means an SSR-unsafe
   `window`/`document`/`localStorage` access outside an effect or event handler — check that first.

If `packages/contracts/src/**` changed, rebuild it first
(`pnpm --filter @sky-airlines/contracts build`) — stale `dist/` output is invisible to this check
but will fail at runtime.

## Report format

| Step | Result | Notes |
| :-- | :-- | :-- |
| eslint | ✅/❌ | first errors, file:line |
| tsc | ✅/❌ | first errors |
| build | ✅/❌ | |

Do not claim the branch is green unless every step ran and passed — say explicitly which steps
were skipped and why.
