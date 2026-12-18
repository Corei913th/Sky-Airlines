# C1: continuous integration for the web app (Wave 0)

**Owner role:** DevOps engineer. **Owns:** `.github/**`. **Needs:** nothing.

## Story

**As the maintainer**, a push that breaks the web app is stopped by the pipeline, not discovered by a user. Today the CI
only checks the API; the web app is checked only by a local pre-push hook that can be bypassed.

## Work

1. Create the composite action `.github/actions/setup-web/action.yml`, modelled on `.github/actions/setup-api/action.yml`:
   pnpm, Node 22 with the pnpm cache, `pnpm install --filter frontend... --frozen-lockfile`, then
   `pnpm --filter @sky-airlines/contracts build`.
2. Add a job `web` to `.github/workflows/ci.yml`, next to `quality`, with `needs: [secret-scan]` and `timeout-minutes: 10`:
   1. `pnpm --filter frontend typecheck`
   2. `pnpm --filter frontend lint`
   3. `pnpm --filter frontend build`, with `env: NEXT_PUBLIC_API_BASE_URL: /api` (same value as the Docker image).
3. Keep the existing triggers, `paths-ignore`, `concurrency` and `permissions` blocks untouched.

## Hard rule (this already broke the pipeline once)

**Never** pass a `version:` input to `pnpm/action-setup`. The version is read from the `packageManager` field of the root
`package.json` (`pnpm@11.5.2`); declaring it twice makes the action fail with `ERR_PNPM_BAD_PM_VERSION`.

## Acceptance criteria

| Id | Criterion |
| :--- | :--- |
| C1-1 | `ci.yml` is valid YAML (parse it with any YAML parser and say which) and contains one new job `web` and no other change to existing jobs. |
| C1-2 | `grep -rn "version:" .github` shows no `version:` under a `pnpm/action-setup` step. |
| C1-3 | The four commands of the job, run locally in that order from a clean checkout of the branch, succeed. Paste their last line each. |
| C1-4 | The job does not use any repository secret. |
| C1-5 | `setup-api` is unchanged, so the API jobs behave as before. |

## Do not

Add deployment, caching tricks beyond `actions/setup-node`'s pnpm cache, matrix builds, a Docker build step, or a test
runner for the web app.
