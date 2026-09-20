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
- [ ] `HashingService` port exposes `hash` **and** `compare`
- [ ] Fix `loginSchema` (positive password rule, max 72 bytes); add `registerSchema`
- [ ] Registration: `User` + `PasswordCredential` in one transaction
- [ ] Ports + Prisma repos: `SessionRepository`, `AuthTokenRepository`, `TokenService` (JWT), `TokenHasher` (HMAC)
- [ ] `LocalStrategy` + `JwtStrategy`; login → access JWT + rotating refresh cookie (`UserSession`), logout / logout-all
- [ ] `AuthController`; wire `AuthModule` into `AppModule`
- [ ] Global `JwtAuthGuard` + `@Public()`, `RolesGuard`; lock down `UsersController`
- [ ] Throttling on auth routes
- [ ] Bootstrap: `GlobalExceptionFilter`, Zod validation pipe, Swagger, `cookie-parser`, CORS with credentials
- [ ] Env: mandatory `JWT_SECRET` / `AUTH_TOKEN_PEPPER` in production
- [ ] Tests (services, guards, strategies, hashing adapter, e2e login/refresh flow)

**M1.2 Email verification and password reset**
- [ ] `EMAIL_VERIFICATION` link (24 h, single use) sent by `MailService`; resend endpoint
- [ ] `forgot-password` / `reset-password` (`PASSWORD_RESET`, 1 h), revoke all sessions on reset
- [ ] Mail templates (`mail-layout.helper.ts`)

**M1.3 Google OAuth**
- [ ] `GoogleStrategy`, Redis-backed `state`, account resolution/linking rules, one-time code exchange
- [ ] Env: `OAUTH_GOOGLE_*`, `FRONTEND_URL`

**M1.4 Hardening**
- [ ] Failed-login lockout (Redis, email + IP), audit logging, optional 2FA (`TWO_FACTOR_OTP`), GitHub/Microsoft providers

## M2 — Platform hardening
- [ ] Require `JWT_SECRET` in production; forward JWT/log/throttle env in compose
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
