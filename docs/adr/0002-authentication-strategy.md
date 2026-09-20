# ADR 0002 — Authentication strategy

- **Status**: Accepted
- **Date**: 2026-09-20
- **Depends on**: [ADR 0001](0001-clean-architecture-modules.md)

## Context
The API needs local sign-in (email + password), email verification, password reset and social sign-in, for a **web SPA** client.
The Prisma schema already models the pieces: `User`, `PasswordCredential`, `OAuthAccount`, `UserSession`, `AuthToken`
(`EMAIL_VERIFICATION`, `PASSWORD_RESET`, `REFRESH_TOKEN`, `MAGIC_LINK`, `TWO_FACTOR_OTP`). Dependencies `@nestjs/passport`,
`passport-local`, `passport-jwt`, `@nestjs/jwt`, `@nestjs/throttler`, bcrypt, Redis and Mail are already installed.

## Decisions
1. **Passport strategies are infrastructure adapters.** `LocalStrategy` (`usernameField: 'email'`), `JwtStrategy`, `GoogleStrategy`
   only translate the request and call `AuthService` / `OAuthLoginService` (application layer). No business rule lives in a strategy.
2. **Tokens**
   - Access token: JWT, 15 min, claims `sub`, `role`, `sid` (= `UserSession.id`), sent in `Authorization: Bearer`.
   - Refresh token: opaque 256-bit random value, delivered in an `httpOnly; Secure; SameSite=Strict` cookie scoped to `/auth`,
     stored **HMAC-hashed** in `UserSession.refreshToken`, **rotated** on every use. Re-use of a rotated token revokes the session.
   - Logout revokes the session (`isRevoked`); "logout all" revokes all sessions of the user.
3. **Email verification by link.** `AuthToken` type `EMAIL_VERIFICATION`, 32 random bytes, 24 h TTL, single use (`usedAt`),
   delivered by `MailService`. Login is refused (403) for an unverified email only *after* the password has been validated.
4. **Password reset**: `PASSWORD_RESET` token (1 h, single use). `forgot-password` always answers 204; a successful reset
   revokes every session of the user.
5. **OAuth (authorization-code flow, Google first)**. `GET /auth/oauth/google` → provider → `GET /auth/oauth/google/callback`.
   - `state` is stored in Redis (passport-oauth2 `store` option); it is never disabled.
   - Resolution order: existing `OAuthAccount(provider, providerId)` → existing `User` with the same email, linked **only if the
     provider reports the email as verified** → otherwise create a `User` (`emailVerified = true`, no `PasswordCredential`).
   - If the matching local account is **unverified**, its `PasswordCredential` is deleted before linking (anti pre-hijacking).
   - The callback redirects to `FRONTEND_URL` with a one-time code (Redis, 60 s); the SPA calls `POST /auth/oauth/exchange` to
     receive the tokens. No token ever appears in a URL.
   - GitHub and Microsoft (already in `OAuthProvider`) are added later behind the same `OAuthLoginService`.
6. **Secrets at rest**: no token or OTP is stored in clear. `AuthToken.token` and `UserSession.refreshToken` hold
   `HMAC-SHA256(AUTH_TOKEN_PEPPER, value)`. If OTPs are introduced (2FA), the HMAC input is `userId:otp` because `token` is
   `@unique` and 6-digit codes would collide across users.
7. **Passwords**: bcrypt through the `HashingService` port (`hash` **and** `compare`), policy min 8 / **max 72 bytes** (bcrypt
   truncation), enforced in the Zod schema. Unknown email and wrong password return the same `401` and take comparable time
   (dummy hash comparison).
8. **Access control**: `JwtAuthGuard` is registered globally (`APP_GUARD`, deny by default); public routes use `@Public()`;
   `RolesGuard` enforces `@Roles(...)`. `POST/PATCH/DELETE /users` become admin-only.
9. **Abuse protection**: `@nestjs/throttler` on register/login/verify/reset/refresh; failed-login counter in Redis per
   `email + IP` with a temporary lockout; OTP attempts limited to 5.
10. **Config**: `JWT_SECRET` and `AUTH_TOKEN_PEPPER` are mandatory outside development. New variables: `JWT_ACCESS_EXPIRATION`,
    `REFRESH_TOKEN_TTL`, `FRONTEND_URL`, `OAUTH_GOOGLE_CLIENT_ID`, `OAUTH_GOOGLE_CLIENT_SECRET`, `OAUTH_GOOGLE_CALLBACK_URL`.

## Out of scope (later)
2FA step-up with `TWO_FACTOR_OTP`, magic-link login (`MAGIC_LINK`), OTP email verification (`EMAIL_VERIFICATION_MODE=otp`),
mobile clients (refresh token in response body), GitHub/Microsoft providers.

## Phasing
1. Foundation: hashing port, DTO fixes, transactional registration, Local + JWT strategies, sessions and rotating refresh, global guards, bootstrap.
2. Email verification and password reset.
3. Google OAuth.
4. Hardening (lockout, audit log) and optional 2FA.

## Consequences
- ✅ Business rules are testable without Passport or HTTP; providers can be added without touching use cases.
- ✅ A database leak does not expose usable refresh/verification/reset tokens.
- ⚠️ Cookie refresh requires `cookie-parser`, CORS with `credentials`, and CSRF awareness (`SameSite=Strict`, `/auth` path scope).
- ⚠️ Stateless access tokens live until expiry; immediate revocation needs the `sid` check against Redis/DB in `JwtStrategy`.
