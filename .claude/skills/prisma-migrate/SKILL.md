---
name: prisma-migrate
description: Safe workflow to change the Prisma schema and create a migration for the Sky Airlines API (Prisma 7, PostgreSQL). Use when the user wants to add/alter models, enums, indexes or run migrations.
argument-hint: "<short_snake_case_change_name>"
---

# Prisma migrate (safe workflow)

Load `prisma-cli` for exact CLI flags and `.claude/rules/prisma.md` for schema conventions.

## Steps

1. **Read first**: `api/prisma/schema.prisma` and the latest folders in `api/prisma/migrations/`. Understand
   relations/`onDelete` before editing. Do not touch already-applied migrations.
2. **Edit the schema** following the conventions (uuid ids, `Decimal` money, index on every FK, `Restrict` on financial
   relations).
3. `pnpm exec prisma format` then `pnpm exec prisma validate` (from `api/`).
4. **Confirm the target DB is local/dev** before any migrate command: `DATABASE_URL` must point to localhost or the
   compose `postgres` service. Never print the URL or read `.env` — ask the user if unsure.
5. `pnpm exec prisma migrate dev --name $ARGUMENTS` (creates and applies). If it asks to reset the database →
   **stop and ask the user**; never reset on your own.
6. Inspect the generated `migration.sql`; flag destructive statements (DROP COLUMN/TABLE, type narrowing, NOT NULL on
   populated columns) and propose a safe multi-step migration (add nullable → backfill → enforce).
7. `pnpm exec prisma generate`, then update mappers/repositories/entities/tests affected by the change.
8. Finish with `/pre-pr-check`.

## Never

- `prisma migrate reset`, `prisma db push --force-reset`, `prisma db execute` with DROP/TRUNCATE/DELETE, or any
  migration command against a shared/production database. Production uses `prisma migrate deploy` only, run by the user.
- Editing an applied migration file to "fix" it — add a new migration instead.
