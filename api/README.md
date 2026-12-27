# Sky Airlines API

NestJS 11 API for accounts, flight search, bookings and payments. Overview and architecture:
[project README](../README.md).

## Run

Run every command from the repository root. To run the API with the whole stack, copy the development override as
described in the [project README](../README.md), then use `docker compose up -d --build`.

With hot reload, copy `api/.env.example` to `api/.env` (each variable is explained there), then:

```bash
pnpm install
pnpm --filter @sky-airlines/contracts build
cp docker-compose.override.yml.example docker-compose.override.yml   # opens the database, Redis and mail ports
docker compose up -d postgres redis mailhog
pnpm --filter api exec prisma migrate dev
pnpm --filter api start:dev
```

The API listens on http://localhost:5000/api/v1. `GET /health` is outside that prefix and answers 503 when the
database does not.

## Routes

All routes need a `Bearer` access token unless marked public.

| Route | Access | Purpose |
| :--- | :--- | :--- |
| `POST /auth/register`, `/auth/forgot-password` | public | Mails a link to choose a password |
| `POST /auth/set-password`, `/auth/login` | public | Sets the password, opens a session |
| `POST /auth/refresh`, `/auth/logout` | public (cookie) | Renews or closes the session |
| `GET /auth/me`, `PATCH /auth/me` | user | Reads or updates the current account |
| `POST /auth/change-password` | user | Changes the password, closes the other sessions |
| `POST /flights/search`, `GET /flights/offers/:id`, `GET /flights/offers/:id/seats`, `GET /flights/places` | public | Offers and places |
| `/passengers`, `/passengers/:id` | owner | Saved passenger profiles |
| `POST /bookings`, `GET /bookings`, `GET /bookings/:id`, `POST /bookings/:id/cancel` | owner | Bookings |
| `GET /bookings/:id/ticket.pdf` | owner | E-ticket |
| `POST /bookings/:id/pay`, `/bookings/:id/pay/verify` | owner | Payment |
| `POST /webhooks/notchpay` | public (signed) | Payment provider notifications |
| `GET /users`, `GET /users/:id` | super admin | Read accounts (changes go through `/admin/users`) |

Account routes are rate limited: 5 calls a minute for those that take a password or send a mail, 60 for
`/auth/refresh`.

## Responses

Every JSON answer has the same envelope: `{ success, message?, data?, warning?, timestamp }`. Errors the web app must
tell apart carry a code in `data.code` (`packages/contracts/src/errors`). The e-ticket is returned as a plain file.

## Configuration

`api/.env.example` lists every variable with a comment; `src/config/schemas/environment.schema.ts` validates them and
stops the start on a bad value. In production `JWT_SECRET` (32 characters at least) and the two NotchPay keys are
required. `PLATFORM_CURRENCY` and `PLATFORM_FEE_PERCENT` set what customers are charged.

## Scheduled jobs

| Every | Job |
| :--- | :--- |
| minute | Confirms paid bookings left pending |
| 5 minutes | Asks NotchPay about payments with no webhook; looks up orders whose answer was lost |
| hour | Sends the 48 h and 3 h departure reminders |
| 5 hours | Expires unpaid bookings |
| day, 03:00 | Purges stale account links |

## Layout

```text
src/
  config/          Environment schema (Zod) and the static ENV object
  infrastructure/  Technical modules: prisma, redis, mail, security, storage, duffel, logger
  modules/         Business modules: auth, users, passengers, flights, bookings, payments, shared
prisma/            Schema and migrations
test/              End-to-end tests
```

Each business module has `domain/`, `application/`, `infrastructure/` and `presentation/`; `modules/users` is the
one to copy. Unit tests sit in a `tests/` folder next to the code.

## Checks

The CI runs these, in this order:

```bash
pnpm --filter api lint
pnpm --filter api exec prettier --check "src/**/*.ts" "test/**/*.ts"
pnpm --filter api typecheck
pnpm --filter api test
pnpm --filter api build
```

`pnpm --filter api test:e2e` runs the end-to-end tests. They need PostgreSQL: they use the configured database name plus
`_test`, and apply the pending migrations to it first. The CI does not run them.
