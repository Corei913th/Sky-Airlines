---
paths:
  - "api/prisma/**"
  - "api/prisma.config.ts"
  - "api/src/**/persistence/**/*.ts"
  - "api/src/infrastructure/prisma/**/*.ts"
---

# Prisma rules

Prisma **7** + PostgreSQL 15, `@prisma/adapter-pg` driver adapter. For CLI/API details load the
`prisma-cli`, `prisma-client-api` or `prisma-upgrade-v7` skills instead of guessing from Prisma 5/6 memory.

## Setup facts

- Datasource URL is defined in `api/prisma.config.ts` (from `ENV.DATABASE_URL`), not in `schema.prisma`.
- `PrismaService` extends `PrismaClient` and passes `new PrismaPg(new Pool(...))` as `adapter`.
- Generator is `prisma-client-js` → import types from `@prisma/client`.
- Migrations live in `api/prisma/migrations`; CI uses `prisma db push` on an ephemeral DB, deploys use migrations.

## Schema conventions

- IDs: `String @id @default(uuid())`. Timestamps: `createdAt @default(now())`, `updatedAt @updatedAt`.
- Money: `Decimal` + `currency String`. Never `Float`.
- Every foreign key gets an `@@index`. Unique external ids (`duffelOfferId`, `providerEventId`, `idempotencyKey`) are `@unique`.
- `onDelete`: `Cascade` for owned children (credentials, sessions, snapshots), `Restrict` for financial records
  (`Booking`, `Payment`, `Refund`, `PaymentEvent`), `SetNull` for optional references.
- Enums in `SCREAMING_SNAKE` values; adding a value is a migration, removing/renaming one is a breaking change.
- Booking/Payment history tables are snapshots/audit logs: do not add update paths that rewrite history.

## Workflow

1. Edit `schema.prisma` → `pnpm exec prisma validate` → `pnpm exec prisma format`.
2. `pnpm exec prisma migrate dev --name <snake_case_change>` on a **local** DB only (see `/prisma-migrate`).
3. `pnpm exec prisma generate`, then update mappers and repositories, then tests.
4. Never edit an existing migration folder; never `migrate reset` / `db push --force-reset` without explicit user approval.

## Repository code

- Only `infrastructure/persistence/prisma/*` uses `this.prisma.<model>`; map to domain entities before returning.
- Prefer `upsert`/`findUnique` on unique keys; wrap multi-write use cases in `$transaction`.
- Do not swallow all errors (`catch { return false }` in `PrismaUserRepository.delete` hides real failures —
  narrow to `P2025`/`PrismaClientKnownRequestError` when touching it).
- **Do not use try/catch on Prisma error codes (`P2002`…) as control flow.** Make the operation idempotent in the database and return
  the outcome: `createMany({ skipDuplicates: true })` (INSERT … ON CONFLICT DO NOTHING) inside `$transaction`, then check `count`
  (see `PrismaAccountRepository.createWithPassword`). It is atomic, race-free and needs no pre-lookup.
