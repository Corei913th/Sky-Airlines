# Roadmap

Ordered milestones. Each one is a feature branch (`feature/<name>`) merged to `main` through CI. Check items off in the
PR that completes them.

## M0 — Foundations (done)
- [x] Nest + Prisma 7 + Zod config, Pino logger, Duffel client provider
- [x] Redis, Mail (Nodemailer), Security (bcrypt) infrastructure modules
- [x] CI pipeline, Docker/compose/nginx, strict ESLint
- [x] Users module (Clean Architecture reference)

## M1 — Authentication (see [ADR 0002](adr/0002-authentication-strategy.md))
Branch `feature/initialise-user-auth-module`; one PR per phase.

**M1.1 Foundation**
- [x] `HashingService` port with `hash` and `compare`
- [x] `LocalStrategy` + `JwtStrategy`; access JWT + rotating refresh cookie; login / refresh / logout / me
- [x] Global `JwtAuthGuard` + `@Public()`, `RolesGuard`; `/users` admin-only
- [x] Throttling on auth routes; `GlobalExceptionFilter`, Zod validation pipe, `cookie-parser`, CORS with credentials
- [x] Unit tests: `AuthService`, `SessionService`

**M1.2 Password links (sign-up, forgot password)** — the password is chosen only after the mailbox is proven (ADR 0002 §5)
- [x] `register` and `forgot-password` (same operation), `set-password`; one-hour single-use link stored hashed
- [x] The link is mailed by an `@OnEvent` listener (`PasswordLinkRequested`); `EventEmitterModule` with `maxListeners: 20`
- [x] Email verified and sessions revoked when a password is set; accounts created without a password can set one
- [x] Emails stored lower-case, enforced by a `CHECK` constraint: with the unique index, uniqueness is case-insensitive
- [x] MailHog's web UI is no longer published or proxied (it displayed every password link)
- [ ] Frontend contract: the link opens `${FRONTEND_URL}/set-password?token=…`, which posts to `/auth/set-password`; the front also serves `/logo.jpg` (mails load it from there)
- [x] At most 3 live links per address (mail bombing); daily purge of expired tokens and abandoned unverified accounts

**M1.3 Google OAuth**
- [ ] `GoogleStrategy`, Redis-backed `state`, account resolution/linking rules, one-time code exchange
- [ ] Env: `OAUTH_GOOGLE_*`, `FRONTEND_URL`

**M1.4 Hardening**
- [ ] Failed-login lockout (Redis, email + IP), audit logging, optional 2FA (`TWO_FACTOR_OTP`), GitHub/Microsoft providers

## M2 — Platform hardening
- [x] `JWT_SECRET` must be at least 32 characters in production (startup fails otherwise)
- [x] Forward log/throttle env in compose
- [x] `/health` checks the database (503 when it fails); nginx does not expose it
- [x] The container and `start:prod` run `dist/src/main.js` (`dist/main.js` does not exist, so the image could not start)
- [x] `api/.env.example`, README refresh
- [x] `api/dist` is no longer tracked
- [x] `typecheck` script for lint-staged
- [ ] nginx TLS config, security headers

## M3 — Flight search
- [ ] `FlightSupplier` port + Duffel adapter (offer requests, offers)
- [ ] `flights` module: search endpoint, persist `FlightSearch/Offer/Slice/Segment`, Redis cache
- [ ] Airport/city suggestions, cabin class and passenger counts validation

## M4 — Bookings
- [ ] Passenger profiles CRUD
- [ ] Offer re-validation, order creation, `Booking*` snapshots, ancillary services (seats, baggage)
- [ ] Confirmation emails, booking list/detail endpoints

## M5 — Payments
- [ ] `Payment` / `PaymentAttempt` with idempotency, provider abstraction (Duffel balance / Stripe / mobile money)
- [ ] Webhook ingestion → `PaymentEvent` (signature check, dedupe by `providerEventId`)
- [ ] Refunds

## M6 — After-sales
- [ ] Order changes (`BookingChange*`), cancellations (`BookingCancellation`), refund routing

## M7 — Operations
- [ ] Admin endpoints (roles), audit logging, metrics/health, backups, deploy pipeline

Update this file when scope changes; keep `CLAUDE.md` "Known gotchas" in sync.
