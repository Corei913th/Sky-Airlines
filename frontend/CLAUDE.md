# Sky Airlines — Frontend

Next.js 15 (App Router, Turbopack) client for the Sky Airlines API (`api/`). Part of a pnpm
**monorepo** rooted one level up (`../pnpm-workspace.yaml`) — `api`, `frontend`, and
`packages/contracts` share one lockfile. Being migrated from a Vite + React app kept for reference
at `react_app_to_migrate/sky-airlines-app/` — read from it for prior art, never import from it,
never run its own `pnpm` scripts from here.

## Commands (run from the repo root, or `pnpm --filter frontend <script>`)

| Task | Command |
| :-- | :-- |
| Dev server | `pnpm --filter frontend dev` |
| Lint | `pnpm --filter frontend lint` |
| Typecheck | `pnpm --filter frontend exec tsc --noEmit` |
| Build | `pnpm --filter frontend build` |
| Add a shadcn primitive | `pnpm --filter frontend exec shadcn add <name>` |
| Rebuild shared contracts (after editing `packages/contracts/src/`) | `pnpm --filter @sky-airlines/contracts build` |

Package manager is **pnpm** (workspace), matching `api/`. Never use npm/yarn. The registry
(`ui.shadcn.com`) has been flaky in this environment — retry a couple of times before concluding
it's down, and use the pinned `shadcn` version from `package.json` (not `shadcn@latest`, to avoid
drifting onto a newer major version unexpectedly).

## Shared contracts (`../packages/contracts`)

Zod schemas and types used by **both** `api` and `frontend` live in `@sky-airlines/contracts`
(workspace dependency), not duplicated by hand. It ships a pre-built `dist/` (plain `tsc`) — edits
under `packages/contracts/src/` are invisible to either consumer until it's rebuilt (see command
table above, or `pnpm --filter @sky-airlines/contracts dev` for a watch build during a schema
session). Currently covers: `ApiResponse<T>`, `UserRole`/`User`/`userResponseSchema`, and the auth
DTOs (`registerSchema`, `forgotPasswordSchema`, `setPasswordSchema`, `loginSchema`). Other modules'
DTOs (flights/bookings/payments) are not shared yet — extend the package when a feature needs it,
don't pre-build for hypothetical ones.

## Architecture

Flat layout, no `src/` (`tsconfig.json`: `"@/*": ["./*"]`):

```
app/                route segments (page.tsx, layout.tsx, not-found.tsx, providers.tsx)
  auth/              login/, signup/, forgot-password/ (each with a _components/ form)
  set-password/       NOT under auth/ — the backend's mailed link hardcodes this exact path
components/
  ui/               shadcn primitives only, generated via the CLI — never hand-written
                    (exception: form.tsx is hand-written — the base-nova registry doesn't
                    publish one yet; it mirrors shadcn's classic API without Radix's Slot)
  layout/           header.tsx, footer.tsx, logo.tsx (the shell)
  data-table/        generic TanStack Table wrapper
hooks/
  queries/auth/      TanStack Query hooks for the auth feature (use-login, use-register, …)
  (9 shared, feature-agnostic hooks, use-kebab-case.ts, "use client")
lib/                api-client.ts (axios + token/refresh plumbing), auth-service.ts (the only
                    code that calls /auth/*), api-error.ts (error normalization), query-client.ts,
                    storage.ts, utils.ts (cn)
providers/          layout-provider.tsx, auth-provider.tsx (real session, see below)
constants/          queries.ts (query key factories), app.ts (metadata, storage key)
types/              cross-cutting, frontend-only types: common.ts (PageProps, Breadcrumb).
                    ApiResponse/User/UserRole come from @sky-airlines/contracts, not here.
fonts/              self-hosted Inter + Archivo (next/font/local — no Google Fonts network call)
```

Feature work lives under `app/<feature>/` with its own `_components/` and
`hooks/queries/<feature>/` — see `.claude/rules/code-style.md` for the full convention.

- shadcn/ui runs on **Base UI** (`components.json`: `"style": "base-nova"`), not Radix. Composition
  uses the `render` prop, not `asChild`.
- **Auth is real**, not a stub: `providers/auth-provider.tsx` bootstraps the session on mount via
  `POST /auth/refresh` (httpOnly cookie, no token needed) + `GET /auth/me`. The access token lives
  **in memory only** (a module variable in `lib/api-client.ts`, never localStorage) and is
  attached to requests via an axios interceptor; a 401 triggers one silent refresh-and-retry
  before giving up. `logout()` is `async` — callers must `await` it.
- `lib/auth-service.ts` is the **only** place that calls `/auth/*` — every hook goes through it so
  the `ApiResponse` envelope is unwrapped and errors normalized (`lib/api-error.ts`) in one spot.
  Don't call `apiClient` directly from a hook or component for an auth endpoint.
- Booking domain state (search/passengers/payment) isn't wired into the provider tree yet —
  the old app's status enum (`PENDING|CONFIRMED|COMPLETED|CANCELLED`) doesn't match the backend's
  (`PENDING|CONFIRMING|CONFIRMED|FAILED`); redefine it when the bookings feature is actually built.
- The old app modeled raw card fields for payment — the backend uses NotchPay (mobile-money
  direct-charge+verify, or a **hosted redirect** for cards). Never pass card data through this
  app's own backend.

## Known gaps

The product target and delivery order are in `../docs/PRD.md`. Built: home, auth pages, flight results
(`app/flights`) and offer review (`app/flights/offers/[id]`). Missing: traveller entry, payment, confirmation,
my trips, profile. Languages: next-intl, pages under `app/[locale]` (French without prefix, `/en`), texts in `messages/`; link and navigate through `@/i18n/navigation`. No Google OAuth UI (not built server-side either).

## Project tooling (`.claude/`, scoped to this directory)

- Rules: `.claude/rules/code-style.md`.
- Skills: `/new-frontend-feature`, `/pre-pr-check`, `/add-shadcn-component`.
- Subagent: `next-feature-architect` (implements one feature slice at a time). The repo-root
  `simplicity-reviewer` and `auth-security-reviewer` are reused as-is for review passes.
- Repo-root `.claude/settings.json` already runs Prettier on edited frontend `.ts`/`.tsx` files via
  its `PostToolUse` hook (same hook script as `api/`, path-aware).
