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
Decisions in [ADR 0003](adr/0003-flight-search.md).
- [x] `FlightSupplier` port + Duffel adapter (offer requests, offers)
- [x] `flights` module: public search endpoint, Redis cache (5 min, single-flight), platform fee, 50 cheapest offers
- [x] Airport/city suggestions, cabin class and passenger validation
- [ ] Not persisted at search time (`FlightSearch/Offer/Slice/Segment` are written as a snapshot when a booking starts, M4)
- [ ] Filters and pagination over the cached offers, search history for signed-in users

## M4 — Bookings
- [x] Passenger profiles CRUD (`/passengers`, owner-only, 404 for someone else's, at most 20 per user)
Decisions in [ADR 0004](adr/0004-bookings.md).
- [x] Create a `PENDING` booking: offer re-read from Duffel, price checked against the one shown (409 with the new price), travellers paired
  with the offer's passenger slots, immutable `Booking*` snapshot, one pending booking per user and offer, cancel, read, automatic expiry
- [x] `BookingConfirmationService.confirm()`, internal: claims the booking (`CONFIRMING`), creates the Duffel order, `CONFIRMED` or `FAILED`, French confirmation mail (M5 calls it)
- [ ] Settle a booking left `CONFIRMING` after a lost answer (look the order up by `metadata.booking_id`)
- [x] Customers are charged in XAF: Duffel's EUR prices converted at the fixed CFA peg (`PLATFORM_CURRENCY`)
- [ ] Ask Duffel whether the account can be billed in XAF; a live rate source if the account bills in USD or GBP
- [ ] M5 must charge the customer in XAF and pay Duffel in the offer's own currency (`confirm()` pays the snapshot's supplier total)
- [ ] Identity documents (passport) for the offers that require them: today they answer 422
- [x] E-ticket PDF (QR code + barcode of the reference) joined to the confirmation mail: an HTML/CSS template (`ticket-html.template.ts`) printed by a headless Chromium (`TicketPdfGenerator`/Puppeteer); terminal and included baggage come from the order, not stored
- [x] File storage (`StorageProvider` port, local adapter for now, Cloudflare later): the e-ticket PDF is persisted (`tickets/<reference>.pdf`) and re-servable at `GET /bookings/:id/ticket.pdf`, owner-only
- [x] Flight reminder mails (`SendFlightRemindersJob`, hourly): a CONFIRMED booking's slice gets one mail at H-48 and one at H-3 before departure; a `BookingReminder` row per `(slice, stage)` claims it once, so a retried tick never sends it twice
- [ ] Booking list, ancillary services (seats with a fee, baggage)

## M5 — Payments
Decisions in [ADR 0005](adr/0005-payments.md).
- [x] `Payment` / `PaymentAttempt` with one live attempt per payment, `PaymentGateway` port, NotchPay (cards and mobile money on its hosted page)
- [x] Webhook ingestion → `PaymentEvent` (signature check, dedupe by `providerEventId`), then `confirm()` the booking, with a catch-up job
- [x] Direct mobile-money charge, no redirection: `POST /bookings/:id/pay` with `{ method: 'MOBILE_MONEY', operator, phone }` prompts the payer's phone; a card still goes to NotchPay's page (`{ method: 'CARD' }`)
- [ ] Cards without a redirection: NotchPay does not offer a direct card charge; it would take a provider with a tokenising card form (Stripe Elements or similar, and a currency question for the FCFA)
- [ ] Frontend contract: for a card, `POST /bookings/:id/pay` gives the page to send the payer to, who returns to `${FRONTEND_URL}/payment/return?trxref=<our attempt reference>&status=…` (`reference` is NotchPay's own); there the front calls `POST /bookings/:id/pay/verify`, then reads the booking until it is `CONFIRMED`; the NotchPay dashboard webhook is `https://<domain>/api/webhooks/notchpay`
- [x] Reconciliation job: asks NotchPay about the attempts still under way after 2 minutes (a lost webhook does not lose a payment)
- [ ] Refunds (NotchPay's refund API to check; today by hand), and a payment under way must stop a booking from being cancelled

## M6 — After-sales
- [ ] Order changes (`BookingChange*`), cancellations (`BookingCancellation`), refund routing

## M7 — Operations
- [ ] Admin endpoints (roles), audit logging, metrics/health, backups, deploy pipeline

Update this file when scope changes; keep `CLAUDE.md` "Known gotchas" in sync.
