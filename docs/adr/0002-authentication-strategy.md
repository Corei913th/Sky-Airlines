# ADR 0002 — Authentication strategy

- **Status**: Accepted (M1.1 implemented, simplified 2026-09-21)
- **Depends on**: [ADR 0001](0001-clean-architecture-modules.md)

## Principle
Simplest thing that works: few files, few dependencies per class, O(1)/O(log n) operations, no speculative features.
Anything not listed under "Decisions" is deferred until a real need appears.

## Decisions
1. **Passport local + JWT** for a web SPA. Strategies and guards live in `presentation/` and only call application services.
2. **Two small services**: `AuthService` (register, validate credentials) and `SessionService` (open / refresh / close). 3 dependencies each.
3. **Access token**: JWT HS256, 15 min (`JWT_EXPIRATION`), claims `sub` + `role`, verified by signature only (no DB hit).
   Consequence: after logout or a role change it stays valid until it expires (≤ 15 min).
   The secret has a public development default, so startup fails in production if `JWT_SECRET` is shorter than 32 characters.
4. **Refresh token**: 256-bit random, httpOnly + SameSite=Strict cookie (`REFRESH_COOKIE_PATH`, `/api/auth` behind nginx).
   Only its SHA-256 is stored, in `UserSession.sessionToken`; it is replaced on every refresh (rotation), so a used token is dead.
5. **Registration** answers `202` whether or not the email exists (no account enumeration). Role is always CLIENT.
   `User` + `PasswordCredential` are created in one nested Prisma write (atomic). Password: 8–72 characters (bcrypt limit).
6. **Login** gives the same `401` for unknown email and wrong password, with a dummy bcrypt comparison to keep timing similar.
7. **Access control**: `JwtAuthGuard` global (deny by default, `@Public()` to open a route) then `RolesGuard` (`@Roles`).
   `/users` is SUPER_ADMIN only (an ADMIN could otherwise promote themselves); a user reads their own profile with `GET /auth/me`.
   Emails are normalized in one place, `User.normalizeEmail`, for register, login and admin creation.
8. **Throttling**: `@nestjs/throttler` on the auth controller (5 requests/minute on register and login, `THROTTLE_LIMIT` elsewhere), in memory.

## Planned, not built yet (keep it simple until needed)
- **M1.2** email verification by link and password reset, using `AuthToken` (store a SHA-256 of a random token, single use, 24 h / 1 h) and `MailService`; refuse login for unverified emails.
- **M1.3** Google OAuth (authorization-code flow). Rules to keep: `state` stored in Redis; link to an existing user by email only if the provider says the email is verified; delete the `PasswordCredential` of an *unverified* local account before linking; hand tokens to the SPA through a one-time code, never in a URL.
- **Later, if justified**: refresh-token reuse detection, per-request session check (immediate revocation), logout-all, login lockout, 2FA, GitHub/Microsoft.
