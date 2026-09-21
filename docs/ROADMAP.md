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
- [x] `registerSchema`; atomic registration (`User` + `PasswordCredential`)
- [x] `LocalStrategy` + `JwtStrategy`; access JWT + rotating refresh cookie; register / login / refresh / logout / me
- [x] Global `JwtAuthGuard` + `@Public()`, `RolesGuard`; `/users` admin-only
- [x] Throttling on auth routes; `GlobalExceptionFilter`, Zod validation pipe, `cookie-parser`, CORS with credentials
- [x] Unit tests: `AuthService`, `SessionService`

**M1.2 Email verification and password reset** — required before any public deployment: M1.1 proves no ownership of an email, so anyone
can register (and log in with) someone else's address, and the real owner's own registration is silently ignored. The four rules below
only work together:
- [ ] Login refused until the email is verified
- [ ] Registering an email whose account is unverified replaces its password and resends the link; a verified one gets an "account already exists" mail
- [ ] Case-insensitive uniqueness enforced by the database (`citext` or a unique index on `lower(email)`); today `Case@x.com` and `case@x.com` are two rows
- [ ] Accounts created without a password (`POST /users`, OAuth) can set one through the reset flow
- [ ] `EMAIL_VERIFICATION` link (24 h, single use) sent by `MailService`; resend endpoint
- [ ] `forgot-password` / `reset-password` (`PASSWORD_RESET`, 1 h), revoke all sessions on reset
- [ ] Mail templates (`mail-layout.helper.ts`)

**M1.3 Google OAuth**
- [ ] `GoogleStrategy`, Redis-backed `state`, account resolution/linking rules, one-time code exchange
- [ ] Env: `OAUTH_GOOGLE_*`, `FRONTEND_URL`

**M1.4 Hardening**
- [ ] Failed-login lockout (Redis, email + IP), audit logging, optional 2FA (`TWO_FACTOR_OTP`), GitHub/Microsoft providers

## M2 — Platform hardening
- [x] `JWT_SECRET` must be at least 32 characters in production (startup fails otherwise)
- [ ] Forward log/throttle env in compose
- [ ] `/health` should check the database (`PrismaService` logs "connected" but `$connect()` with the pg adapter proves nothing)
- [x] `api/.env.example`, README refresh
- [ ] Remove tracked `api/dist`, fix `typecheck` script for lint-staged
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
