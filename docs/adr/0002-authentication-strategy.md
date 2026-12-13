# ADR 0002 — Authentication strategy

- **Status**: Accepted (M1.1 and M1.2 implemented)
- **Depends on**: [ADR 0001](0001-clean-architecture-modules.md)

## Principle
Simplest thing that works: few files, few dependencies per class, O(1)/O(log n) operations, no speculative features.
Anything not listed under "Decisions" is deferred until a real need appears.

## Decisions
1. **Passport local + JWT** for a web SPA. Strategies, guards and event listeners live in `presentation/` and only call application services.
2. **Small services**: `AuthService` (validate credentials), `SessionService` (open / refresh / close) and `PasswordLinkService`
   (request / complete a password link). 3 dependencies each.
3. **Access token**: JWT HS256, 15 min (`JWT_EXPIRATION`), claims `sub` + `role`, verified by signature only (no DB hit).
   Consequence: after logout or a role change it stays valid until it expires (≤ 15 min).
   The secret has a public development default, so startup fails in production if `JWT_SECRET` is shorter than 32 characters.
4. **Refresh token**: 256-bit random, httpOnly + SameSite=Strict cookie (`REFRESH_COOKIE_PATH`, `/api/auth` behind nginx).
   Only its SHA-256 is stored, in `UserSession.sessionToken`; it is replaced on every refresh (rotation), so a used token is dead.
5. **A password only exists after its owner proved they read the mailbox.** There is no password at registration:
   - `POST /auth/register` (email, optional names) and `POST /auth/forgot-password` (email) do the same thing: create the user if the
     email is unknown, store a one-hour link (`AuthToken` `PASSWORD_RESET`, only its SHA-256) and emit `PasswordLinkRequested`; a listener mails the link.
   - `POST /auth/set-password` (token, password) uses the link once, sets the password, marks the email verified, revokes every session
     and cancels the user's other pending links. The password is limited to 72 **bytes** (bcrypt ignores the rest).
   - Mail is a secret channel here: anything that can read the mailbox (for example MailHog's web UI) can take over any account, so such
     a UI must never be reachable from outside a development machine.
   - Both request routes always answer `202`, run the same writes in one transaction, and do no bcrypt work, so neither the answer nor the
     timing (measured 0.3 ms apart) reveals whether the email exists.
   - Why not "password at registration + verification link": whoever registers first chooses the password, and the real owner later
     verifies an account whose password is not theirs. Overwriting the password of an unverified account is just as exploitable.
   - Login therefore needs no "verified" gate: a credential cannot exist for a mailbox nobody proved.
   - **Mail bombing**: an address may hold at most 3 live links (unused, unexpired). The count runs under a row lock on the user
     (an `UPDATE` of `updatedAt` locks it), so concurrent requests cannot overshoot; beyond the limit nothing is stored or mailed, and the answer is
     still `202`. Trade-off: someone who spams an address can make its owner wait until a link expires (≤ 1 hour) or is used.
   - **Cleanup**: a daily job (`@nestjs/schedule`, 03:00) deletes expired tokens, then client accounts older than 30 days that are
     unverified and have no credential, no OAuth account and no token. Admins and anything with a link still pending are kept;
     a user created by an admin who never sets a password is removed after 30 days and can simply be created again.
6. **Login** gives the same `401` for unknown email, missing credential and wrong password, with a dummy bcrypt comparison to keep timing similar.
7. **Access control**: `JwtAuthGuard` global (deny by default, `@Public()` to open a route) then `RolesGuard` (`@Roles`).
   `/users` is SUPER_ADMIN only (an ADMIN could otherwise promote themselves); a user reads their own profile with `GET /auth/me`.
   Emails are normalized by `User.normalizeEmail` and stored lower-case, which a `CHECK` constraint enforces (hand-written migration;
   Prisma ignores it, so there is no drift): with the unique index on `email`, two addresses that differ only by case cannot coexist.
8. **Throttling**: `@nestjs/throttler` on the auth controller (5 requests/minute on register, forgot-password, set-password and login,
   `THROTTLE_LIMIT` elsewhere), in memory.
9. **Notifications by in-process events** (`@nestjs/event-emitter`). An event is a fact (`PasswordLinkRequested`), the emitter never
   awaits the consumer, and handler errors are logged, not lost. Consequence: a mail that fails or a crash loses the notification, so
   the user simply asks for another link; use a queue (BullMQ on Redis) if delivery must be guaranteed. Avoiding
   `MaxListenersExceededWarning`:
   - listeners are declared only with `@OnEvent` on singleton providers, never with `.on()` / `.once()` in a service or handler;
   - one listener per channel per event (a handful, far under the limit); no listener injects a request-scoped provider;
   - the module is configured with a realistic `maxListeners: 20` and `verboseMemoryLeak: true`; the limit is never set to 0 to silence a warning;
   - `LoggerService` shares a single pino instance (one transport per instance adds a listener on `process`).

## Planned, not built yet (keep it simple until needed)
- **M1.3** Google OAuth (authorization-code flow). Rules to keep: `state` stored in Redis; link to an existing user by email only if the
  provider says the email is verified; hand tokens to the SPA through a one-time code, never in a URL.
- **Later, if justified**: cleanup of expired sessions, mail bombing aimed at many distinct addresses (only the per-IP throttle limits it),
  refresh-token reuse detection, per-request session check (immediate revocation), logout-all, login lockout, 2FA, GitHub/Microsoft.
