# Sky Airlines — Backend API

NestJS 11 API for flight booking (Duffel), users/auth, payments. Single app in `api/`. Language of the
code, comments, commits and docs is **English**; the maintainer talks to Claude in **French**.

## Commands (run from `api/`)

| Task | Command |
| :-- | :-- |
| Dev server | `pnpm start:dev` |
| Lint (auto-fix) | `pnpm lint` |
| Format check (as CI) | `pnpm exec prettier --check "src/**/*.ts" "test/**/*.ts"` |
| Typecheck | `pnpm exec tsc --noEmit` |
| Unit tests | `pnpm test` (single file: `pnpm test -- user.service`) |
| E2E tests | `pnpm test:e2e` |
| Build | `pnpm build` |
| Prisma | `pnpm exec prisma validate` / `generate` / `migrate dev` |

Before declaring a task done, run the same gate as CI: lint → prettier → tsc → test → build
(`/pre-pr-check`). Package manager is **pnpm 11.5.2**, Node 22. Never use npm/yarn.

## Architecture

Clean Architecture / DDD per business module. **`api/src/modules/users` is the reference implementation** — copy its
shape for new modules (`/new-module`).

```
src/modules/<name>/
  domain/          entities (private fields + getters, static create/reconstitute), abstract repositories
  application/     services (use cases), DTO mappers, tests/
  infrastructure/  persistence/prisma/{repository, mappers}  ← only place that touches Prisma types
  presentation/    controllers, dto/*.schema.ts (Zod)
  <name>.module.ts binds abstract repo → Prisma impl via { provide, useClass }
```

- `src/infrastructure/*` = global technical modules (Prisma, Logger, Redis, Mail, Security, Duffel). Pattern is
  **abstract class as port + concrete adapter** (`HashingService` → `BcryptHashingService`, `AbstractMailService`, …).
  Inject the abstract class, never the adapter.
- `src/config/` = Zod env schema; read config through the static `ENV` object (`@/config/env`).
- `src/modules/shared/` = `ApiResponse<T>`, `GlobalExceptionFilter`, `@Roles`.
- DTOs are **Zod schemas** (`z.input`/`z.infer` types), not class-validator classes.
- Path alias `@/` → `src/`. Domain layer must not import Nest, Prisma clients or infrastructure.
  (Prisma *enums* like `UserRole` are currently imported in domain; keep that consistent, don't spread further.)

## Conventions (enforced by ESLint — see `api/eslint.config.mjs`)

- No `any`, no unsafe member access/call/assignment, no non-null `!`, no floating promises.
- `import type` for type-only imports (`consistent-type-imports`), no unused imports; unused args must start with `_`.
- Prettier: single quotes, semicolons, trailing commas, width 100.
- **Simplest solution first, minimal lines, few dependencies per class, almost no comments, no catch-all files** — see
  `.claude/rules/code-style.md` (the maintainer's top priority: low cognitive load). No `console.*`; use `LoggerService`.
- Tests: Jest, `*.spec.ts` next to code in a `tests/` folder, `Test.createTestingModule` with `useValue` mocks of the
  abstract repositories. See `users/application/tests/user.service.spec.ts`.
- Commits: Conventional Commits `type(scope): subject` (`feat(users): …`, `fix(ci): …`). Branches `feature/<name>`,
  PRs target `main`. **Never add `Co-Authored-By`, "Generated with Claude" or any Claude attribution to commits or PRs.**

## Domain notes (Prisma schema)

- Money is `Decimal` + `currency`; supplier amounts and `platformFeeAmount`/`customerTotalAmount` are separate.
- Booking* tables are **immutable snapshots**; live search data lives in `FlightSearch/Offer/Slice/Segment`.
- Payments: `Payment` → `PaymentAttempt` (idempotencyKey) → `PaymentEvent` (raw webhook audit). Never mutate events.
- Credentials are separate from `User` (`PasswordCredential`), OAuth in `OAuthAccount`, sessions in `UserSession`,
  one-time tokens in `AuthToken`.
- Prisma 7 with `@prisma/adapter-pg` (client built with a `pg` Pool in `PrismaService`). Datasource URL comes from
  `prisma.config.ts` (ENV), not from `schema.prisma`.

## Known gotchas / in-progress work

- Auth is in place (`docs/adr/0002-authentication-strategy.md`): there is **no password at registration**; `register` and `forgot-password`
  mail a link, `set-password` uses it. Google OAuth is not built yet (ROADMAP M1.3). Swagger is not wired. Access JWTs are not revocable
  before expiry (≤ 15 min) by design. Events are in-process: a lost mail is retried by asking for a new link.
- Flight search (`modules/flights`, ADR 0003) is public and throttled, cached 5 min in Redis (`ReadThroughCache`), returns the 50 cheapest
  offers with `PLATFORM_FEE_PERCENT` added, and writes nothing to the database: offers are snapshotted when a booking starts (M4).
- Passenger profiles (`modules/passengers`) belong to one user: every repository method takes the owner's id, and a profile of someone else answers
  404 like a missing one. Do the same for bookings (never `findById` alone on a user-owned resource).
- Money: amounts are decimal strings; maths runs on integer minor units (`shared/money`: `toMinor`, `fromMinor`, `currencyDigits`, `convertCurrency`).
  Customers pay in `PLATFORM_CURRENCY` (XAF); Duffel prices (EUR) are converted at the fixed CFA peg, then the fee is added (`customerPrice`).
  There is no rate for other currencies, so they fail loudly. Booking contact phones are international (`+…`, E.164): card payers can be anywhere.
- Bookings (`modules/bookings`, ADR 0004) stop at `PENDING`: **no route may create a Duffel order** (it spends the platform's Duffel balance);
  that is `BookingConfirmationService.confirm()`, internal, called once M5 has collected payment: it claims the booking (`PENDING` → `CONFIRMING`, so it
  buys at most once), orders, then `CONFIRMED` or `FAILED`; an unknown outcome stays `CONFIRMING` for a human (order tagged `metadata.booking_id`).
  Creating one re-reads the offer, checks `expectedTotal` (409 with the new price),
  and the database allows one `PENDING` booking per user and offer (partial unique index in `20260925220032_booking_offer_guard`).
- Errors can carry data: `new ConflictException({ message, data })` puts `data` in the response body (`GlobalExceptionFilter`).
- Events: declare listeners with `@OnEvent` on singleton providers only; never `.on()` / `.once()` in services (MaxListeners, ADR 0002 §9).
- `api/dist/` is a build output: git-ignored and no longer tracked; never edit or force-add it.
- `infrastructure/duffel/duffle.module.ts` is a typo'd re-export shim; import from `duffel.module`.
- `JWT_SECRET` has a public default for development; the env schema refuses anything under 32 characters in production.
- `PrismaService` logs "Successfully connected" but `$connect()` with the pg adapter verifies nothing: trust `GET /health` (one read on
  `User`, 503 when it fails). It is not throttled and sits outside the `/api/v1` prefix, so nginx never proxies it; only Docker calls it, directly on the API.
- Every other route lives under `/api/v1` (`main.ts`). The refresh cookie path is the one the browser sees: `/api/v1/auth` on the API
  directly, `/api/auth` behind nginx.
- The build lands in `dist/src/main.js` (`prisma.config.ts` widens the root), so start commands must use that path.

## Safety rules

- Never read, print or commit `.env*` (only `api/.env.example` / root `.env.example` are safe).
- Never run `prisma migrate reset`, `db push --force-reset` or destructive SQL against a non-test database.
- Never hard-code secrets, Duffel tokens or JWT secrets. Passwords: hash with `HashingService`, never log them.
- Do not edit already-applied migrations in `api/prisma/migrations/`; create a new one.

## Project tooling (`.claude/`)

- Rules (loaded by topic): `.claude/rules/`
- Skills: `/new-module`, `/pre-pr-check`, `/prisma-migrate`, `/commit`, plus Prisma reference skills (`prisma-cli`,
  `prisma-client-api`, `prisma-database-setup`, `prisma-upgrade-v7`).
- Subagents: `nest-module-architect` (implements), `test-writer`, and read-only reviewers `auth-security-reviewer` and
  `simplicity-reviewer`.
- Docs: `docs/ARCHITECTURE.md`, `docs/ROADMAP.md`, `docs/adr/`.
- Bruno collection: `bruno/` at the repo root, local only (git-ignored, not on the remote). Open it in Bruno and pick `local` or `docker`. Keep it DRY: auth and token
  capture live in `collection.bru` / `folder.bru`, values in the environments; add a route = one small `.bru` file.

## Delegating to subagents

Small changes are done directly; delegate only work that is large or parallel. A subagent starts cold, so the brief must contain:
the exact deliverable and files, what is **out of scope**, a size budget (files/lines), the code-style rule, and "state the algorithm and
its cost before coding". Review the diff size before accepting it. After an implementation, run the reviewers **in parallel**
(`auth-security-reviewer` for anything touching auth/secrets, `simplicity-reviewer` always) and fix findings before presenting.
