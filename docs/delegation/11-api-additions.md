# B1, B2, B3: API additions (Wave 0, three parallel agents)

> **STATUS: B1, B2 and B3 are DONE by the senior engineer, in the working tree, and need no agent.** Do not start them.
> This file stays as the description of what the API now does. Differences from the text below: a duplicate `PENDING`
> booking was already handled (the repository returns the existing booking), so there is no `PENDING_EXISTS` error;
> the account schemas live in `@sky-airlines/contracts` (`updateProfileSchema`, `changePasswordSchema`), already added.


**Owner role:** NestJS backend engineer. **Needs:** nothing. **Blocks:** A1, P1, T1, U1.
Read `01-conventions.md` §2 and §6 first. Reference module: `api/src/modules/users`. All three tasks use the same
error convention: `throw new XException({ message, data: { code, ... } })`; the front reads `data.code`, never `message`.

Each agent writes its own tests. None of the three may change a route's existing request or response shape: you only
**add** fields and routes.

---

## B1: offer detail, payment return URL, payment error codes

**Owns:** `api/src/modules/flights/**`, `api/src/modules/payments/**`.

### Stories

- **As a traveller reviewing an offer**, the booking form asks me for exactly the people my search was priced for
  (for example two adults and a 7-year-old), so I never guess how many to fill in.
- **As a traveller who paid by card**, when NotchPay sends me back to the site, I land on the page of *my* booking.
- **As a traveller whose payment cannot start**, the site tells me precisely why, in French, instead of "error".

### B1.1 Offer detail

`GET /flights/offers/:id` (public, unchanged URL) additionally returns:

```json
{ "passengers": [{ "id": "pas_…", "type": "adult", "age": null }, { "id": "pas_…", "type": "child", "age": 7 }],
  "identityDocumentsRequired": false }
```

The domain type `OfferDetail` already holds both fields: `FlightService.getOffer` builds its response from `FlightOffer`
fields only. Return them too. Do **not** return `base`, `tax`, `supplierTotal` or anything priced in the supplier's currency.

### B1.2 Payment return URL

`NotchPayGateway.initialize` sends `callback: frontendUrl('/payment/return')`. Change it to
`frontendUrl('/payment/return/<bookingId>')`, **in the path**, so NotchPay can append its own query string without breaking
it. Add `bookingId: string` to `NewGatewayPayment` (domain port) and pass `booking.id` from `PaymentService.pay`.

### B1.3 Machine-readable payment errors

Add `data: { code }` to these exceptions in `PaymentService` (messages stay as they are):

| Where | Status | `code` |
| :--- | :---: | :--- |
| `startAttempt` returns nothing ("already paid") | 409 | `ALREADY_PAID` |
| `underWay`, other method | 409 | `OTHER_METHOD_UNDER_WAY` |
| `underWay`, no authorization URL yet | 409 | `PAYMENT_STARTING` |
| `assertPayable`, status not `PENDING` | 409 | `NOT_PENDING` |
| `assertPayable`, offer about to expire | 409 | `OFFER_EXPIRING` |
| `gateway.charge` refuses the number (`UnprocessableEntityException`) | 422 | `PHONE_REFUSED` |

`BadGatewayException` (outcome unknown) and `ServiceUnavailableException` (payments not available) keep their status and
get no code: the front treats them as "unknown outcome".

### Acceptance criteria

| Id | Criterion |
| :--- | :--- |
| B1-1 | `GET /flights/offers/:id` for a real Duffel test offer returns `passengers` (one entry per traveller of the search, with `age` for children) and `identityDocumentsRequired`, and no supplier-currency field. Unit test on `FlightService.getOffer`. |
| B1-2 | The `callback` sent to NotchPay ends with `/payment/return/<booking id>`. Unit test on the gateway with a stubbed HTTP call asserting the request body. |
| B1-3 | Each row of the B1.3 table is covered by a unit test asserting status **and** `data.code`. |
| B1-4 | The existing flights and payments suites still pass; no response shape that existed before lost a field. |
| B1-5 | The full gate of the master brief §7.2 passes. |

### Do not

Change what the API charges, the fee, the currency conversion, the attempt logic or the webhook. Do not create a Duffel order.

---

## B2: list the caller's bookings, booking error codes, throttling

**Owns:** `api/src/modules/bookings/**` (and `api/prisma/**` only if a migration is unavoidable; say why in the report).

### Stories

- **As a traveller**, I can find my bookings again after closing the browser, newest first, with their status.
- **As a traveller who already started a booking for this flight**, I am taken back to it instead of meeting an error.
- **As a traveller waiting for my ticket**, the page that checks my booking every few seconds is never refused for asking too often.

### B2.1 List

`GET /bookings` (signed-in, owner only): the caller's bookings, **newest `createdAt` first**, at most 50, each in the
**same shape as `GET /bookings/:id`**. A user never sees someone else's booking. Add `findAllByUser(userId, limit)` to the
abstract `BookingRepository` and its Prisma implementation (one indexed query, no N+1: load slices and travellers in the
same query, as `findById` does).

`status` is returned as stored. Do not add a job or change a status here: the front shows a `PENDING` booking whose
`expiresAt` has passed as expired.

### B2.2 Existing pending booking

Creating a booking for an offer on which the caller already has a `PENDING` booking (the partial unique index of migration
`20260925220032_booking_offer_guard`) must answer:

`409` with `{ message, data: { code: 'PENDING_EXISTS', bookingId } }`, `bookingId` being the existing booking.

First **reproduce** what happens today (it is probably an unhandled database error answering 500) and write the failing test
before the fix. Catch the unique violation in the Prisma repository, not in the service.

### B2.3 Other booking error codes

| Where | Status | `data.code` |
| :--- | :---: | :--- |
| create: price differs from `expectedTotal` | 409 | `PRICE_CHANGED`, plus `total` (exists, add `code`) |
| create: offer expired or gone | 410 | `OFFER_GONE` |
| create: offer needs identity documents | 422 | `IDENTITY_DOCUMENTS_REQUIRED` |
| create: travellers do not fit the offer's slots | 422 | `TRAVELLERS_MISMATCH` |
| cancel: booking not pending | 409 | `NOT_PENDING` |
| ticket: booking not confirmed | 409 | `NOT_CONFIRMED` |

If the supplier adapter already throws `GoneException` for a vanished offer, only add the `code`; do not duplicate logic.

### B2.4 Throttling that allows polling

`BookingsController` has `@Throttle({ limit: 10, ttl: 60_000 })` on the **class**, so `GET /bookings/:id` is limited to
10 calls a minute. The confirmation page checks a booking every 4 seconds (15 a minute) and would be refused.
Keep the strict limit on `POST /bookings` and `POST /bookings/:id/cancel` (they cost a supplier call or a write), and give
`GET /bookings`, `GET /bookings/:id` and `GET /bookings/:id/ticket.pdf` `limit: 60` per minute.

### Acceptance criteria

| Id | Criterion |
| :--- | :--- |
| B2-1 | `GET /bookings` returns only the caller's bookings, newest first, at most 50; with two users, each sees only their own (test). |
| B2-2 | `GET /bookings` without a token answers 401. |
| B2-3 | A second `POST /bookings` for the same offer by the same user answers 409 with `code: 'PENDING_EXISTS'` and the first booking's id; a different user can still book that offer (test). |
| B2-4 | Each row of B2.3 is covered by a unit test asserting status and `data.code`. |
| B2-5 | 20 calls to `GET /bookings/:id` in one minute all succeed; the 11th `POST /bookings` in a minute answers 429 (test on the decorators' metadata, or an e2e test). |
| B2-6 | The full gate of the master brief §7.2 passes. |

### Do not

Add pagination, filters or a status job. Return a booking of another user under any circumstance. Change the booking
state machine or the confirmation service.

---

## B3: update the profile, change the password

**Owns:** `api/src/modules/auth/**`, `api/src/modules/users/**`. Read `docs/adr/0002-authentication-strategy.md` first
(on disk if not tracked yet; ask the maintainer if absent).
**Security-sensitive:** the review of this task is done against the ADR. Passwords are hashed only with `HashingService`,
never logged, never returned.

### Stories

- **As a signed-in traveller**, I can correct my first and last name.
- **As a signed-in traveller**, I can change my password by giving the current one; my other devices are signed out.

### B3.1 `PATCH /auth/me`

Body: `updateProfileSchema` from `@sky-airlines/contracts` (added by F1): `{ firstName?, lastName? }`, each 1 to 50 characters
after trimming, at least one present. If F1 is not merged yet, build against that shape and rebase on F1 before the gate. The e-mail
cannot be changed. Returns the updated `User` (same shape as `GET /auth/me`). Signed-in only; the user is the caller.

### B3.2 `POST /auth/change-password`

Body: `changePasswordSchema` from `@sky-airlines/contracts` (added by F1): `{ currentPassword, newPassword }`; `newPassword`
follows the **same rule as `setPasswordSchema`** (8 characters minimum, 72 bytes maximum) and must differ from `currentPassword`.

- Wrong `currentPassword`: `401` with `{ message, data: { code: 'WRONG_PASSWORD' } }`. Same message and timing class as a
  failed login (no hint about the account).
- Success: `204`/empty `ApiResponse`; the password credential is replaced; **every other session of the user is revoked**,
  the caller's session (identified by its refresh cookie) stays open. If `SessionRepository` cannot express "all but this
  one", add `revokeOthers(userId, keepTokenHash)` to the port and the Prisma adapter.
- Throttle: `strict` (5 per minute), like login.
- An account without a password yet (registered but never set one) answers `409 { code: 'NO_PASSWORD' }`.

### Acceptance criteria

| Id | Criterion |
| :--- | :--- |
| B3-1 | `PATCH /auth/me` updates the names, trims them, rejects empty or 51-character values with 422, ignores or rejects an `email` field (test), and answers 401 without a token. |
| B3-2 | `POST /auth/change-password` with the right current password changes the credential: the old password no longer logs in, the new one does (test through the services with a fake `HashingService`). |
| B3-3 | After a change, a refresh token of another session of the same user is refused, and the caller's own still works (test). |
| B3-4 | A wrong current password answers 401 `WRONG_PASSWORD`; the stored hash is unchanged (test). |
| B3-5 | The new password never appears in a log line or a response (test with a spy logger). |
| B3-6 | The route is throttled at 5 per minute. |
| B3-7 | The full gate of the master brief §7.2 passes, and the web app's `pnpm --filter @sky-airlines/contracts build` passes. |

### Do not

Add e-mail change, account deletion, two-factor authentication, or a "forgot current password" path (that is the existing
forgot-password flow).
