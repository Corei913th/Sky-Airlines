---
name: new-module
description: Scaffold a new business module in api/src/modules following the Clean Architecture/DDD structure of the users module (domain, application, infrastructure, presentation, tests, module wiring). Use when adding a feature module such as flights, bookings, payments, passengers.
argument-hint: "<module-name> [prisma-model]"
---

# New module scaffold

Target: `api/src/modules/$ARGUMENTS`. **Always read `api/src/modules/users/` first** and mirror it; do not invent a
different structure. Read `.claude/rules/clean-architecture.md`.

## Inputs to settle (ask only if not derivable)

- Module name (kebab-case folder, PascalCase classes) and the Prisma model(s) it owns (must already exist in
  `schema.prisma`; if not, run `/prisma-migrate` first).
- Use cases needed, public vs. authenticated vs. admin routes, and error cases.

## Files to create (replace `X` by the entity name)

```
domain/entities/x.entity.ts                 private fields, getters, create()/reconstitute(), behaviour methods
domain/repositories/x.repository.ts         abstract class, Promise<Entity | null> style
domain/tests/x.entity.spec.ts
application/services/x.service.ts           use cases, throw Nest HTTP exceptions
application/mappers/x-dto.mapper.ts         entity → response DTO
application/tests/x.service.spec.ts         Test.createTestingModule + useValue repository mock
infrastructure/persistence/prisma/mappers/x.mapper.ts
infrastructure/persistence/prisma/prisma-x.repository.ts   extends PrismaRepository<PrismaX> implements XRepository
infrastructure/tests/x.mapper.spec.ts
presentation/dto/x.schema.ts                Zod schemas + z.input / z.infer types
presentation/controllers/x.controller.ts    @ApiTags, thin, returns ApiResponse.success(...)
x.module.ts                                 { provide: XRepository, useClass: PrismaXRepository }, exports abstract tokens
```

## After generating

1. Import the module in `api/src/app.module.ts`.
2. Follow `.claude/rules/code-style.md`: one use case per class, no JSDoc, no catch-all files; `import type` for type-only imports.
3. Run `/pre-pr-check`; fix lint/type errors instead of loosening ESLint rules.
4. Summarise what was created and any decision left open (guards, throttling, transactions).

Do not add features beyond the requested use cases, and do not copy the known defects of `users`
(no `catch { return false }`, no controller returning unwrapped payloads when the module uses `ApiResponse`).
