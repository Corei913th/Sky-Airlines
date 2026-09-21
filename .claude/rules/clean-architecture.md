---
paths:
  - "api/src/modules/**/*.ts"
  - "api/src/infrastructure/**/*.ts"
---

# Clean Architecture rules

Reference module: `api/src/modules/users`.

## Layers and allowed imports

| Layer | May import | Must NOT import |
| :-- | :-- | :-- |
| `domain/` | other domain code, Prisma enums only | `@nestjs/*`, `PrismaService`, `infrastructure/`, `presentation/` |
| `application/` | `domain/`, DTO **types** from `presentation/dto`, `@nestjs/common` exceptions | Prisma client, concrete repositories |
| `infrastructure/` | `domain/`, Prisma, `@/infrastructure/*` | `presentation/`, `application/services` |
| `presentation/` | `application/`, Zod schemas | `domain/` repositories, Prisma |

## Patterns to follow

- **Entities**: private `_field`s + getters, `static create()` for new, `static reconstitute()` for persistence,
  behaviour in methods that bump `_updatedAt`.
- **Repositories**: `abstract class XRepository` in `domain/repositories/`; the Prisma implementation extends
  `PrismaRepository<PrismaModel>` and `implements XRepository`. Bind in the module with
  `{ provide: XRepository, useClass: PrismaXRepository }` and export the abstract token, not the class.
- **Mappers**: `infrastructure/.../mappers` converts Prisma ⇄ domain; `application/mappers` converts domain → response DTO.
  Controllers never return domain entities or raw Prisma rows.
- **Ports for technical services**: abstract class in `ports/` (or `abstracts/`), adapter beside it, bound in a
  `@Global()` module. Consumers inject the abstract class.
- **Events**: one class per file in `domain/events/<fact>.event.ts`, named as a fact (`PasswordLinkRequested`); the application service
  emits it, a listener in `presentation/listeners/` handles it (see ADR 0002 §9 for the MaxListeners rules).
- **Errors**: throw Nest HTTP exceptions (`ConflictException`, `NotFoundException`, `UnauthorizedException`) from
  application services; `GlobalExceptionFilter` formats them into `ApiResponse.error`.
- **Responses**: success payloads go through `ApiResponse.success(data)`. Keep controllers thin (no business logic).
- **Validation**: Zod schema in `presentation/dto/*.schema.ts`, export the input/inferred type next to it.
  Do not introduce class-validator DTO classes.

## Module wiring checklist

1. Module lists controllers, providers (mappers, services, repo binding) and exports what other modules need.
2. New module is added to `AppModule.imports`.
3. A module that needs another module's repository imports that module (`UsersModule` exports `UserRepository`).
4. Unit tests exist for entity, service and mapper (see `.claude/rules/testing.md`).
