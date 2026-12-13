# ADR 0001 — Clean Architecture per business module

- **Status**: Accepted (implemented by the Users module, commit `6eec2c3`)
- **Date**: 2026-09

## Context
The API will grow from users/auth to flights, bookings, payments and after-sales, with an external supplier (Duffel) and several
payment providers. Business rules (money, booking snapshots, idempotency) must stay independent from Prisma, Duffel and HTTP so they
can be tested without infrastructure and so providers can be swapped.

## Decision
Each business module under `api/src/modules/<name>` has four layers — `domain`, `application`, `infrastructure`, `presentation` —
with dependencies pointing inward.
- Repositories and technical services are **abstract classes** (Nest injection tokens) declared in `domain/` or `infrastructure/**/ports`.
- Concrete adapters (Prisma repositories, bcrypt, Nodemailer, Duffel) are bound in Nest modules with `{ provide, useClass }`.
- DTOs are Zod schemas; mapping between Prisma rows, domain entities and response DTOs is explicit.
- Global technical capabilities live in `src/infrastructure/*` as `@Global()` modules.

## Consequences
- ✅ Unit tests mock abstract repositories; no database needed for use-case tests.
- ✅ Supplier/payment providers can be replaced behind ports.
- ⚠️ More files per feature; mitigated by the `/new-module` skill and the `nest-module-architect` agent.
- ⚠️ Domain currently imports Prisma **enums** (`UserRole`); accepted for now, revisit if enums diverge from the persistence model.
- ⚠️ Discipline required: application services must not import Prisma or `@duffel/api`; reviewers check this.
