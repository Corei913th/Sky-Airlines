# Sky Airlines

[![CI Pipeline](https://github.com/Corei913th/Sky-Airlines/actions/workflows/ci.yml/badge.svg)](https://github.com/Corei913th/Sky-Airlines/actions/workflows/ci.yml)

Sky Airlines is a flight booking platform built for travellers who pay in CFA francs. A traveller looks for a
flight by city or airport name, sees the price in FCFA with the service fee included, pays by Mobile Money or
card, and receives an e-ticket by e-mail, followed by reminders 48 hours and 3 hours before departure.

Flights come from [Duffel](https://duffel.com/) and payments go through NotchPay. Neither is wired into the
business rules: both sit behind an interface the application owns.

- [What it does](#what-it-does)
- [Architecture](#architecture)
- [The life of a booking](#the-life-of-a-booking)
- [Getting started](#getting-started)
- [Deployment](#deployment)

## What it does

### Account

| Feature | API | Web app |
| :--- | :---: | :---: |
| Sign up, log in, stay signed in, log out | ✅ | ✅ |
| Password chosen or reset from an e-mailed link | ✅ | ✅ |
| Profile and password change | ✅ | ✅ |
| Saved traveller profiles | ✅ | ✅ |
| Google sign-in | ⏳ | ⏳ |
| Administration: bookings, cases to handle, figures, roles (`admin/`) | ✅ | ✅ |

### Search

| Feature | API | Web app |
| :--- | :---: | :---: |
| Airports found by city, country or name | ✅ | ✅ |
| One-way and round-trip search, with several passengers | ✅ | ✅ |
| Sorting, filters, pagination, offer details, airline logos | ✅ | ✅ |
| Filter on the flights one Mobile Money payment can carry | ✅ | ✅ |
| Prices with the service fee, shown in FCFA or euros | ✅ | ✅ |
| Seat maps and seat choice for each passenger | ✅ | ✅ |

### Booking and payment

| Feature | API | Web app |
| :--- | :---: | :---: |
| Booking with a price check, cancellation before payment | ✅ | ✅ |
| Resume an unfinished booking | ✅ | ✅ |
| Payment by Mobile Money (MTN, Orange) or card | ✅ | ✅ |
| Booking status and confirmation | ✅ | ✅ |
| My trips: upcoming, past, cancelled | ✅ | ✅ |
| E-ticket (PDF) by e-mail and download | ✅ | ✅ |
| Reminders 48 hours and 3 hours before departure | ✅ | — |

### Automatic safeguards

| Feature | API |
| :--- | :---: |
| Unpaid bookings expire | ✅ |
| Payments are checked again when the webhook never arrives | ✅ |
| Paid bookings left pending are confirmed | ✅ |
| An order whose answer was lost is looked up, never bought twice | ✅ |
| A booking paid twice raises an alert | ✅ |
| Expired account links are purged | ✅ |

### Interface

| Feature | Web app |
| :--- | :---: |
| French and English | ✅ |
| Light and dark theme | ✅ |
| Phone layout with bottom navigation | ✅ |
| Page titles, social preview, icons, sitemap | ✅ |

✅ available · ⏳ not built yet

## Architecture

The API is a modular monolith. It follows **hexagonal architecture** (ports and adapters) for everything that
talks to the outside world, and **Clean Architecture** to order the code inside each business module.

### Hexagonal: ports and adapters

The application says what it needs through a *port*, an abstract class. An *adapter* implements it with a given
technology, and the NestJS module binds the two. Changing a provider means writing one adapter and changing one
line of binding.

```mermaid
flowchart LR
    subgraph driving [Driving side]
        HTTP[REST controllers]
        HOOK[NotchPay webhook]
        CRON[Scheduled jobs]
    end

    subgraph core [Application and domain]
        UC[Use cases] --> DOM[Entities and rules]
        UC --> PORTS([Ports])
    end

    subgraph driven [Driven side]
        DB[(PostgreSQL)]
        DUFFEL[Duffel]
        NOTCH[NotchPay]
        SMTP[SMTP]
        FILES[File storage]
    end

    HTTP --> UC
    HOOK --> UC
    CRON --> UC
    PORTS -. implemented by adapters .-> driven
```

| Port | Adapter in use | What it isolates |
| :--- | :--- | :--- |
| `FlightSupplier` | `DuffelFlightSupplier` | Flight search and ordering |
| `PaymentGateway` | `NotchPayGateway` | Charging and checking payments |
| `…Repository` | `Prisma…Repository` | Persistence |
| `StorageProvider` | `LocalStorageProvider` | Where e-tickets are kept |
| `TicketPdfGenerator` | `PuppeteerTicketPdfGenerator` | Rendering the PDF |
| `AbstractMailProvider` | `NodemailerMailProvider` | Sending mail |
| `HashingService` | `BcryptHashingService` | Password hashing |

### Clean Architecture: one module, four layers

Each business module (`auth`, `users`, `passengers`, `flights`, `bookings`, `payments`) has the same shape:

```text
modules/<name>/
  domain/          Entities, rules, events and ports
  application/     Use cases
  infrastructure/  Adapters: Prisma repositories and mappers, external providers
  presentation/    Controllers, input schemas (Zod), jobs and event listeners
```

Dependencies point inwards:

```mermaid
flowchart LR
    presentation --> application --> domain
    infrastructure --> domain
```

- The domain knows nothing about NestJS, the database client or the providers. Its one exception is the enums
  generated by Prisma.
- Only `infrastructure` handles Prisma records; mappers turn them into domain objects.
- Modules talk to each other through exported services and in-process events such as `BookingConfirmed`.

`modules/users` is the reference implementation.

### The whole system

```mermaid
flowchart LR
    Browser -->|HTTPS| caddy[Caddy]
    caddy -->|/| web[Next.js web app]
    caddy -->|/api| api[NestJS API]
    api --> postgres[(PostgreSQL)]
    api --> redis[(Redis)]
    api --> mail[SMTP server]
    api --> duffel[Duffel]
    api --> notchpay[NotchPay]
```

| Part | Built with |
| :--- | :--- |
| `api/` | NestJS 11, TypeScript, Prisma 7, PostgreSQL, Redis, Zod, Pino |
| `frontend/` | Next.js 15 (App Router), React 19, Tailwind CSS 4, shadcn/ui on Base UI, TanStack Query |
| `packages/contracts/` | Zod schemas and types shared by the two, so both validate the same way |

`frontend/react_app_to_migrate/` holds the former Vite app, kept as a reference until the migration is over.

## The life of a booking

```mermaid
stateDiagram-v2
    [*] --> PENDING: booking created
    PENDING --> CONFIRMING: payment confirmed by NotchPay
    CONFIRMING --> CONFIRMED: ticket ordered from Duffel
    CONFIRMING --> FAILED: order refused
    CONFIRMED --> [*]
    FAILED --> [*]
```

Money is involved, so a few rules are strict:

- The price is read again from Duffel when the booking is created; if it changed, the traveller must accept it.
- A ticket is ordered only after NotchPay itself confirms the payment.
- `CONFIRMING` is claimed once, so a booking is bought at most once. An unknown outcome stays there for a human.
- Booking data is a snapshot: history never depends on what Duffel returns later.

## Getting started

You need Docker.

1. Copy `.env.example` to `.env` and `docker-compose.override.yml.example` to `docker-compose.override.yml` (never commit either).
    Set `DUFFEL_ACCESS_TOKEN` to a Duffel test token and `JWT_SECRET` to at least 32 random characters.
2. Start the whole stack:

   ```bash
   docker compose up -d --build
   ```

3. Open http://localhost. The API answers under http://localhost/api, and pending migrations are applied on start.

`docker compose down` stops everything and keeps the data.

To read the mails sent in development, open http://localhost:8025.

### Developing with hot reload

This needs Node.js 22, pnpm 11.5.2, the override file above, and `api/.env` and `frontend/.env.local` created
from their `.env.example`.

```bash
pnpm install
pnpm --filter @sky-airlines/contracts build
docker compose up -d postgres redis mailhog
pnpm --filter api exec prisma migrate dev
pnpm --filter api start:dev
pnpm --filter frontend dev     # in another terminal
pnpm --filter admin dev        # administration, on http://localhost:3001
```

The web app is then on http://localhost:3000 and the API on http://localhost:5000/api/v1.

| Command | Description |
| :--- | :--- |
| `pnpm --filter api test` | API unit tests |
| `pnpm --filter api test:e2e` | API end-to-end tests |
| `pnpm --filter api lint` | API lint |
| `pnpm --filter api build` | API production build |
| `pnpm --filter frontend lint` | Web app lint |
| `pnpm --filter frontend typecheck` | Web app type check |
| `pnpm --filter frontend build` | Web app production build |

Turn on the pre-push hook once per clone. When the web app or the shared contracts changed, it type-checks,
lints and builds the app before the push (`git push --no-verify` skips it):

```bash
git config core.hooksPath .githooks
```

## Continuous integration

GitHub Actions checks every push: a secret scan (Gitleaks), then for the API lint, formatting, types, tests against
PostgreSQL 15 and the build, and for the web app types, lint and the Next.js build. The web app has no automated
tests yet, and the API end-to-end tests are not run in CI. The workflow needs three secrets:
`TEST_DB_USER`, `TEST_DB_PASSWORD` and `DUFFEL_TEST_TOKEN`.

## Writing SQL

Single-table reads and writes use Prisma's syntax. A read that joins several tables is SQL, written in
the repository that needs it, run with `$queryRaw`. It is Prisma's form of `pool.query`:

```ts
// node-postgres
pool.query('SELECT * FROM "Payment" WHERE "bookingId" = $1', [id]);
// here
this.prisma.$queryRaw<Payment[]>`SELECT * FROM "Payment" WHERE "bookingId" = ${id}`;
```

`${...}` is **not** pasted into the text: it becomes `$1`, `$2`… and is sent apart, so it cannot change the query.

| Piece | Meaning |
| :-- | :-- |
| `` Prisma.sql`...` `` | A fragment to put inside another query; its values stay parameters |
| `Prisma.empty` | Nothing, for a filter that is not asked |
| `Prisma.join(list)` | `$1, $2, $3` for an `IN (...)`; with a second argument, glues fragments |
| `${value}::"BookingStatus"` | Casts a parameter to a PostgreSQL enum |

Never use `$queryRawUnsafe` or `Prisma.raw` with anything a user typed.

## Deployment

Production is one Ubuntu server running Docker Compose. Caddy obtains the HTTPS certificates, serves the web app on one
domain and the API on another. When CI passes on `main`, a separate workflow deploys that commit: the new version starts
beside the old one and replaces it only once healthy. Setup, secrets and backups: [deploy/README.md](deploy/README.md).

## License

[GNU General Public License v3.0](LICENSE).
