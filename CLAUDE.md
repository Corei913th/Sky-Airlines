# Sky Airlines

pnpm **monorepo**: `api/` (NestJS 11, flight booking via Duffel, users/auth, payments),
`frontend/` (Next.js 15 — see `frontend/CLAUDE.md` for its own conventions),
`admin/` (Next.js 15, the staff-only dashboard: its own app and subdomain, never a route of `frontend/`), and
`packages/contracts/` (Zod schemas/types shared by both — `@sky-airlines/contracts`, pre-built via
`pnpm --filter @sky-airlines/contracts build`, see `frontend/CLAUDE.md` for how/why). One root
`pnpm-workspace.yaml`/`pnpm-lock.yaml` for all three — run package scripts as
`pnpm --filter <api|frontend|@sky-airlines/contracts> <script>` from the repo root, not `cd` + bare
`pnpm <script>` (each package no longer has its own lockfile). The rest of this file is
backend-specific (`api/`); frontend work should start from `frontend/CLAUDE.md` instead. Language
of the code, comments, commits and docs is **English**; the maintainer talks to Claude in
**French**.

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
  before expiry (≤ 15 min) by design, except that a deactivated account is refused at once (`JwtStrategy` reads it). Events are in-process: a lost mail is retried by asking for a new link.
- Flight search (`modules/flights`, ADR 0003) is public and throttled, cached 5 min in Redis (`ReadThroughCache`), returns the 50 cheapest
  offers with `PLATFORM_FEE_PERCENT` added, and writes nothing to the database: offers are snapshotted when a booking starts (M4).
- Passenger profiles (`modules/passengers`) belong to one user: every repository method takes the owner's id, and a profile of someone else answers
  404 like a missing one. Do the same for bookings (never `findById` alone on a user-owned resource).
- Money: amounts are decimal strings; maths runs on integer minor units (`shared/money`: `toMinor`, `fromMinor`, `currencyDigits`, `convertCurrency`).
  Customers pay in `PLATFORM_CURRENCY` (XAF); Duffel prices (EUR) are converted at the fixed CFA peg, then the fee is added (`customerPrice`).
  There is no rate for other currencies, so they fail loudly. Booking contact phones are international (`+…`, E.164): card payers can be anywhere.
- Bookings (`modules/bookings`, ADR 0004) stop at `PENDING`: **no route may create a Duffel order** (it spends the platform's Duffel balance);
  that is `BookingConfirmationService.confirm()`, internal, called once M5 has collected payment: it claims the booking (`PENDING` → `CONFIRMING`, so it
  buys at most once), orders, then `CONFIRMED` or `FAILED`; an unknown outcome stays `CONFIRMING`: `RecoverOrdersJob` looks the order up every 5 minutes (by passenger name, matched on `metadata.booking_id`) and confirms it, never reorders nor fails it, logs an alert for a human after 2 hours and stops looking after 24 (refund only then).
  Creating one re-reads the offer, checks `expectedTotal` (409 with the new price),
  and the database allows one `PENDING` booking per user and offer (partial unique index in `20260925220032_booking_offer_guard`). `BookingConfirmed` also builds an e-ticket PDF
  attached to the confirmation mail; it is plain HTML/CSS (`ticket-html.template.ts`, QR + barcode of the reference embedded as base64) printed to PDF by a headless Chromium (`TicketPdfGenerator`/Puppeteer,
  `PUPPETEER_EXECUTABLE_PATH` points it at Alpine's own Chromium in Docker). Terminal and included baggage come from the order response (`FlightOrder.segments`), not persisted. The PDF itself **is** persisted, through the
  `StorageProvider` port (`src/infrastructure/storage`, local disk adapter for now, Cloudflare planned later — swap the `useClass` binding, the port does not change) under `tickets/<reference>.pdf`, and re-servable at
  `GET /bookings/:id/ticket.pdf` (owner-only, `StreamableFile`, no `ApiResponse` wrapper). `STORAGE_LOCAL_PATH` is the adapter's root; Docker mounts a volume there.
- Extra baggage (`GET /flights/offers/:id/baggage`): chosen before paying, checked and priced like seats (the fee per bag, then times the quantity), translated onto the booking's own offer and stored as `BookingService` `BAGGAGE` rows; the Duffel order buys the stored quantities.
  An offer's included bags are part of what makes two offers the same fare (`sameFlights`). Duffel does not add bought bags to the order's included allowance.
- `SendFlightRemindersJob` (hourly `@Cron`) mails a CONFIRMED booking's traveller at H-48 and H-3 before their slice's departure (`REMINDER_STAGES`, `domain/booking-reminder.ts`); a `BookingReminder` row per
  `(sliceId, stage)`, inserted with `skipDuplicates: true` as the atomic claim, stops a retried tick from sending the same reminder twice. Tracked per **slice**, not per booking, so a round trip's return leg gets
  its own H-48/H-3 mails instead of being blocked by the outbound leg's. No Duffel webhook involvement: this is purely computed from the booking snapshot already in the database.
- Payments (`modules/payments`, ADR 0005): NotchPay behind the `PaymentGateway` port. `POST /bookings/:id/pay` takes `{ method: 'MOBILE_MONEY', operator, phone }` (charged directly, no redirection: the payer
  confirms a USSD prompt, then the front calls `/pay/verify`) or `{ method: 'CARD' }` (redirection to NotchPay's page: it takes cards only there, never send card data through our server). It starts an attempt
  (one live attempt per payment, partial unique index in `20260926120000_payment_notchpay`); **only the provider settles it**: a signed webhook (`POST /webhooks/notchpay`, HMAC SHA-256 of the raw body,
  `rawBody: true` in `main.ts`) or our own query of the payment, then `PaymentSucceeded` calls `confirm()`, a job every minute catches up the paid bookings left `PENDING`, and one every 5 minutes asks NotchPay about attempts whose webhook never came (`PaymentReconciliationService`). The `payment.complete` webhook is unreliable (never received in our
  sandbox tests), so the return page calls `POST /bookings/:id/pay/verify`, which asks NotchPay right away (`PaymentVerificationService`) and then polls `GET /bookings/:id`. A paid booking that cannot
  be confirmed is logged for a human (refunds are manual for now). Keys: `NOTCHPAY_PUBLIC_KEY`, `NOTCHPAY_WEBHOOK_HASH` (required in production). Mercy Pay is the second adapter
  (`PAYMENT_PROVIDER=MERCYPAY`, ADR 0010): card form embedded in the payment page, direct prompt for mobile money, `POST /webhooks/mercy-pay` signed over the raw body. One provider collects at a time: switch only when no payment is under way. `POST /bookings/:id/pay/abandon` leaves the card form: the attempt ends only once Mercy Pay says the session is closed.
- Administration (`modules/admin`, `admin/`): `/admin/*` routes are for `ADMIN` and `SUPER_ADMIN`; they read every user's bookings. No admin route places a Duffel order.
  Admin is cut by feature with CQRS (ADR 0008): `<feature>/application/{queries,commands}`; a query is an abstract reader the controller calls (no handler), a change with a rule is a handler; reads with joins are SQL written in the reader. `admin/README.md` lists the pages. Every 5 minutes `SendTodoAlertsJob` mails the admins once per case that costs money or a ticket (`BookingAlert` records what left; `PAYMENT_STUCK` is screen only; links use `ADMIN_URL`). An account is a customer's or the team's, never both: staff sign in through `POST /auth/admin/login` (the public `/auth/login` refuses them), customer routes are `@Roles(CLIENT)`, and an account with bookings is never staff. Roles change only through `PATCH /admin/users/:id/role` (`CLIENT`/`ADMIN`); the only super admin is set up at startup by `SuperAdminService` from `SUPER_ADMIN_EMAIL`/`SUPER_ADMIN_PASSWORD`.
- Logs: the global `LoggingInterceptor` (`APP_INTERCEPTOR`) gives each request a `correlationId`, shared by every log it produces (`AsyncLocalStorage`), logs the request when it starts (`debug`, so `LOG_LEVEL=debug` shows a request that hangs or kills the process) and one line when the response is sent
  (`POST /api/v1/bookings 201`, `warn` for 4xx, `error` for 5xx). Never the query string or the body; `/health` is skipped. The level is `LOG_LEVEL` (`debug|info|warn|error`).
- Errors can carry data: `new ConflictException({ message, data })` puts `data` in the response body (`GlobalExceptionFilter`).
- Events: declare listeners with `@OnEvent` on singleton providers only; never `.on()` / `.once()` in services (MaxListeners, ADR 0002 §9).
- `api/dist/` is a build output: git-ignored and no longer tracked; never edit or force-add it.
- `JWT_SECRET` has a public default for development; the env schema refuses anything under 32 characters in production.
- `PrismaService` logs "Successfully connected" but `$connect()` with the pg adapter verifies nothing: trust `GET /health` (one read on
  `User`, 503 when it fails). It is not throttled and sits outside the `/api/v1` prefix, so Caddy never proxies it; only Docker calls it, directly on the API.
- Every other route lives under `/api/v1` (`main.ts`). The refresh cookie path is the one the browser sees: `/api/v1/auth` on the API
  directly, `/api/auth` behind Caddy.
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
