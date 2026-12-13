---
paths:
  - "api/src/modules/auth/**/*.ts"
  - "api/src/infrastructure/security/**/*.ts"
  - "api/src/modules/shared/**/*.ts"
  - "api/src/config/**/*.ts"
---

# Auth & security rules

**The decided strategy is `docs/adr/0002-authentication-strategy.md` (Passport local + JWT, rotating httpOnly refresh cookie,
email-verification link, Google OAuth first). Follow it; if you need to deviate, propose an ADR update first.**

## Design intent (schema already models it)

- Local login: `User` + `PasswordCredential.passwordHash` (bcrypt via `HashingService`, `BCRYPT_SALT_ROUNDS`).
- Sessions: `UserSession` (`sessionToken`, optional `refreshToken`, `isRevoked`, `expiresAt`, `userAgent`, `ipAddress`).
- One-time tokens: `AuthToken` with `type` ∈ EMAIL_VERIFICATION | PASSWORD_RESET | REFRESH_TOKEN | MAGIC_LINK | TWO_FACTOR_OTP,
  `expiresAt`, `usedAt`. Store **hashes** of tokens, mark `usedAt` on consumption, reject expired/used tokens.
- OAuth: `OAuthAccount` (GOOGLE | GITHUB | MICROSOFT), unique on `(provider, providerId)`.
- Roles: `UserRole` CLIENT | ADMIN | SUPER_ADMIN, checked with `@Roles(...)` + a guard (guard still to be written).
- Stack available: `@nestjs/jwt`, `@nestjs/passport`, `passport-jwt`, `passport-local`, `@nestjs/throttler`, Redis for
  revocation / rate-limit counters, `MailService` for verification and reset emails.

## Must-do

- Same error for unknown email and wrong password (`UnauthorizedException('Invalid email or password')`); compare
  hashes even when the user is missing if timing becomes a concern.
- Password policy in the Zod schema must be a *positive* rule (min length, mixed classes) — never inverted refinements.
- Throttle login, registration, password reset and OTP endpoints.
- JWT: secret from `ENV.JWT_SECRET` (must be mandatory and strong in production), short access expiry, refresh tokens
  rotated and revocable through `UserSession`.
- Never return `passwordHash`, tokens or `PasswordCredential` from any response DTO; never log them
  (`LoggerService` calls must not receive request bodies containing passwords).
- Registration must create the `User` **and** its `PasswordCredential` atomically (`$transaction`).
- Guard every non-public route; `POST /users` and friends are admin-only once guards exist.
- Verify email before enabling sensitive actions (booking/payment) if the product requires it.

## Must-not

- No secrets, tokens, Duffel/payment keys in code, tests, fixtures, logs, or docs. `.env*` stay untracked.
- No custom crypto; use bcrypt/`crypto.randomBytes`/`crypto.timingSafeEqual`.
- No `Math.random()` for tokens or OTPs.
- Do not widen CORS or disable validation to "make it work".

Run the `auth-security-reviewer` agent on any change under these paths before opening a PR.
