# G1: Google sign-in (Wave 3, BLOCKED)

**Status: do not start.** This task is written so the decisions are visible; it begins only when the maintainer has
answered every item of "Blockers" in writing. A task started early is rejected.

## Blockers (the maintainer provides or decides)

| # | Needed | Why |
| :--- | :--- | :--- |
| 1 | A Google Cloud OAuth client (client id and secret), with the redirect URI `<site>/api/auth/google/callback` registered. The maintainer puts `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` in `.env`. You never see them. | Nothing can be tested without them. |
| 2 | The official Google "G" logo file, placed in `frontend/public/logos/google.svg`. | Brand asset: it is never downloaded or redrawn by an agent. |
| 3 | The account-linking policy. **Proposed:** a Google sign-in links to an existing account with the same e-mail **only when Google reports `email_verified: true`**; otherwise it is refused with a clear message. A Google e-mail unknown to us creates an account already marked verified, with no password. | Wrong linking is an account-takeover risk. |
| 4 | Approval of this brief after the walkthrough I1, so it is not built on a moving base. | Order. |

## Story

**As a visitor**, I can create an account or sign in with one click on "Continuer avec Google", and come back to the page
I was on, without choosing or remembering a password.

## Out of scope

Other providers, linking or unlinking from the account page, using Google APIs beyond identity (no stored access tokens),
One Tap, profile picture import.

## Design (already decided: the API does the OAuth dance, the browser never sees a Google token)

1. `GET /auth/google?next=<path>` (public, throttled): redirects (302) to Google's authorization endpoint with the
   authorization-code flow with **PKCE**, `scope=openid email profile`, a random `state` and `nonce`, kept in a short-lived
   (10 min) `httpOnly`, `sameSite=lax` cookie; `next` is validated as a path of this site (same rule as the login page) and
   bound to `state`.
2. `GET /auth/google/callback?code&state` (public, throttled): checks `state` against the cookie, exchanges the code, verifies
   the ID token (signature through Google's keys, `iss`, `aud` = our client id, `exp`, `nonce`), requires `email` and applies
   the linking policy (blocker 3). Finds or creates the user, creates or updates the `OAuthAccount` row (provider `GOOGLE`,
   `providerId` = the token's `sub`; store **no** access or refresh token), opens a session exactly like login (refresh
   cookie), then redirects (302) to `<FRONTEND_URL>/auth/callback?next=<path>`.
3. The web page `/auth/callback` calls the existing `POST /auth/refresh` to obtain the access token (as the session restore
   already does), then `router.replace(next ?? '/')`.
4. Any failure (cancelled, refused, mismatched state, unverified e-mail) redirects to `/auth/login?error=google` and the login
   page shows "La connexion avec Google n’a pas abouti. Réessayez ou utilisez votre e-mail." (a `FormAlert`, no technical text).

## UI

On `/auth/login` and `/auth/signup`, above the form: a full-width button "Continuer avec Google" with the delivered logo
(`/logos/google.svg`), then a divider "ou". Pending state on click ("Redirection…"), hover and focus states, dark mode.
It is a link (`<a href="/api/auth/google?next=…">`), not a fetch.

## Acceptance criteria

| Id | Criterion |
| :--- | :--- |
| G1-1 | A new Google account signs up and lands on `next` signed in; the user row has `emailVerified = true` and no password credential. |
| G1-2 | An existing account with the same verified e-mail is linked, not duplicated (one `User`, one `OAuthAccount`). |
| G1-3 | A Google account whose e-mail is not verified is refused and sees the French message of design step 4. |
| G1-4 | A tampered or missing `state`, a replayed code and a wrong `nonce` are each refused (unit tests with a fake Google adapter behind a port, `GoogleIdentityProvider`). |
| G1-5 | `next` pointing outside the site (`https://evil.example`, `//evil.example`) is ignored. |
| G1-6 | No Google token is stored, logged or sent to the browser; the response of the callback contains no token. |
| G1-7 | Both routes are throttled; the full API gate and the web gate pass; the button renders in light and dark at 375 and 1440 px. |
| G1-8 | The security review (`auth-security-reviewer` role, or an independent reviewer agent) found nothing unresolved; its findings and fixes are in the report. |

## Do not

Start before the blockers are answered, call Google from the browser, store provider tokens, or invent the Google logo.
