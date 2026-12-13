---
paths:
  - "api/src/infrastructure/duffel/**/*.ts"
  - "api/src/modules/flights/**/*.ts"
  - "api/src/modules/bookings/**/*.ts"
  - "api/src/modules/payments/**/*.ts"
---

# Duffel integration rules

Client: `@duffel/api`, provided by `DuffelModule` under the `DUFFEL_CLIENT` token (token from `ENV.DUFFEL_ACCESS_TOKEN`).
Use `duffel_test_*` tokens outside production. Always confirm behaviour against the current Duffel docs before coding
(API versions and payloads change) — use documentation lookup, not memory.

- Wrap Duffel behind a **port** (`abstract class FlightSupplier` or similar) in the module's `domain/`, with the
  Duffel adapter in `infrastructure/`. Application services never import `@duffel/api` directly.
- Flow mapped by the schema: offer request → offers (`FlightSearch`/`FlightOffer`/`FlightSlice`/`FlightSegment`) →
  order (`Booking.duffelOrderId`) → services (`BookingService`) → changes (`BookingChange*`) → cancellation
  (`BookingCancellation`).
- Offers expire (`FlightOffer.expiresAt`): re-validate the offer before creating an order.
- Amounts are strings in Duffel → keep them as strings with `currency`, and do money maths on integer minor units, never on floats
  (`modules/flights/application/platform-fee.ts`); convert to `Decimal` only where they are written to the database.
- Snapshot everything needed for the customer into `Booking*` tables at order time (names, airports, carriers), never
  depend on live Duffel data to render history.
- Payments and refunds must be idempotent (`idempotencyKey`); process each webhook once (`PaymentEvent.providerEventId` unique).
- Map Duffel errors to domain/HTTP errors in the adapter; never leak raw supplier payloads to clients.
- Tests use fakes of the port, not the network.
