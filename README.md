# Sky Airlines

[![CI Pipeline](https://github.com/Corei913th/Sky-Airlines/actions/workflows/ci.yml/badge.svg)](https://github.com/Corei913th/Sky-Airlines/actions/workflows/ci.yml)
![Node Version](https://img.shields.io/badge/node-v22-green.svg)
![pnpm Version](https://img.shields.io/badge/pnpm-v11.5.2-blue.svg)

Flight booking platform: search flights, book them and pay in FCFA by Mobile Money or card. A NestJS API and a
Next.js web app, in one pnpm workspace.

## Status

| Feature | API | Web app |
| :--- | :---: | :---: |
| Sign up, log in, forgotten password (password set from an e-mailed link) | ✅ | ✅ |
| Flight search, filters, sorting, offer details | ✅ | ✅ |
| Passenger profiles | ✅ | ⏳ |
| Booking | ✅ | ⏳ |
| Payment (NotchPay: Mobile Money, card) | ✅ | ⏳ |
| E-ticket (PDF) and departure reminders by e-mail | ✅ | — |
| My bookings, profile | ✅ | ⏳ |
| Google sign-in | ⏳ | ⏳ |

## Stack

- **API**: NestJS 11, TypeScript, Prisma 7 on PostgreSQL, Redis, Zod, Pino, Nodemailer
- **Web app**: Next.js 15 (App Router), React 19, Tailwind CSS 4, shadcn/ui on Base UI, TanStack Query
- **Providers**: [Duffel](https://duffel.com/) (flights), NotchPay (payments)

## Repository

```text
api/                        NestJS API (Clean Architecture, one folder per business module)
frontend/                   Next.js web app
  react_app_to_migrate/     Former Vite app, kept as a reference until the migration is over
packages/contracts/         Zod schemas and types shared by both
docs/                       Product, architecture, roadmap and decisions
nginx/                      Reverse proxy in front of the API
docker-compose.yml          migrate, api, postgres, redis, mailhog, nginx
```

## Getting started

You need Node.js 22, pnpm 11.5.2 and Docker. Run every command from the repository root.

### 1. Configure

Copy `.env.example` to `.env` (never commit it) and set `DUFFEL_ACCESS_TOKEN` (a Duffel test token) and a
`JWT_SECRET` of at least 32 characters.

### 2. Start everything

```bash
docker compose up -d --build
```

Open http://localhost: the web app, the API (`/api`), the database, Redis, the mail server and the pending
migrations are all handled. `docker compose down` stops it; the data is kept.

To read the mails sent in development, copy `docker-compose.override.yml.example` to
`docker-compose.override.yml` before starting, then open http://localhost:8025.

### Developing without rebuilding

For hot reload, run only the services in Docker (with the override file, which opens their ports) and the two
apps on your machine, with `api/.env` and `frontend/.env.local` created from their `.env.example`:

```bash
pnpm install
pnpm --filter @sky-airlines/contracts build
docker compose up -d postgres redis mailhog
pnpm --filter api exec prisma migrate dev
pnpm --filter api start:dev
pnpm --filter frontend dev
```

## Commands

| Command | Description |
| :--- | :--- |
| `pnpm --filter api start:dev` | API in watch mode |
| `pnpm --filter api test` | API unit tests |
| `pnpm --filter api test:e2e` | API end-to-end tests |
| `pnpm --filter api lint` | ESLint with auto-fix |
| `pnpm --filter api build` | API production build |
| `pnpm --filter frontend dev` | Web app in watch mode |
| `pnpm --filter frontend lint` | Web app lint |
| `pnpm --filter frontend typecheck` | Web app type check |
| `pnpm --filter frontend build` | Web app production build |

## Documentation

- [Product requirements](docs/PRD.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Roadmap](docs/ROADMAP.md)
- [ADR 0001 — Clean Architecture per module](docs/adr/0001-clean-architecture-modules.md)
- [ADR 0002 — Authentication](docs/adr/0002-authentication-strategy.md)

## Continuous integration

`.github/workflows/ci.yml` checks the API: secret scan (Gitleaks), ESLint, Prettier and type check, Jest against
PostgreSQL 15, then the build. The web app is not covered yet.

It needs these GitHub secrets: `TEST_DB_USER`, `TEST_DB_PASSWORD`, `DUFFEL_TEST_TOKEN`.

## License

This project is proprietary and confidential.
