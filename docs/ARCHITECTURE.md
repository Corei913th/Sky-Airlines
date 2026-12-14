# Architecture

Sky Airlines is a NestJS 11 backend (`api/`) for flight search and booking through [Duffel](https://duffel.com/), with its
own user accounts, payments and audit trail. It runs as one deployable service (modular monolith) behind nginx, with
PostgreSQL, Redis and an SMTP server (MailHog in dev).

## Runtime topology (`docker-compose.yml`)

```
client ──► nginx :80/:443 ──► api :3000 ──► postgres :5432   (Prisma 7 + pg adapter)
                 │                    ├──► redis    :6379   (cache / rate-limit / revocation — planned use)
                                      ├──► mailhog  :1025   (SMTP; its UI is not published, dev override only)
                                      └──► Duffel API       (flights, orders, payments, changes)
```

- The API serves everything under `/api/v1` except `/health`. nginx maps `/api/` → `api:3000/api/v1/`, so clients call `/api/auth/login`.
  Port 443 is published but has no TLS config yet. MailHog's web UI is **not** exposed: it lists every mail, and password links are mails.
- The API container gets `DATABASE_URL`, `REDIS_*`, `MAIL_*`, `DUFFEL_ACCESS_TOKEN`, `JWT_SECRET` (required), `FRONTEND_URL`,
  `PLATFORM_FEE_PERCENT`, `LOG_LEVEL`, the throttling variables and `REFRESH_COOKIE_PATH=/api/auth` (the path the browser sees) from compose.
- Multi-stage `api/Dockerfile` (deps → build → non-root runtime), healthcheck on `GET /health`, which nginx does not proxy.

## Code layout (`api/src`)

```
config/          Zod env schema + static ENV object
infrastructure/  global technical modules, each as port (abstract class) + adapter
  prisma/ logger/ redis/ mail/ security/ duffel/ types/
modules/
  shared/        ApiResponse, GlobalExceptionFilter, @Roles decorator, constants
  users/         reference Clean Architecture module (done)
  auth/          login/registration/sessions (in progress)
  … flights, bookings, payments (planned, see ROADMAP.md)
```

### Module structure (Clean Architecture / DDD)

```
domain ◄── application ◄── presentation
   ▲            ▲
   └── infrastructure (Prisma repositories, mappers, adapters)
```

Dependencies point inward. `domain` holds entities and **abstract repositories**; `infrastructure` implements them with
Prisma and is bound in the Nest module (`{ provide: UserRepository, useClass: PrismaUserRepository }`). See
[ADR 0001](adr/0001-clean-architecture-modules.md).

## Data model (`api/prisma/schema.prisma`)

| Area | Models | Notes |
| :-- | :-- | :-- |
| Identity | `User`, `PasswordCredential`, `OAuthAccount`, `UserSession`, `AuthToken` | credentials separated from the account; roles CLIENT/ADMIN/SUPER_ADMIN |
| Search | `FlightSearch`, `FlightOffer`, `FlightSlice`, `FlightSegment` | mirrors Duffel offers; offers expire |
| Booking | `Booking`, `BookingPassenger`, `BookingSlice`, `BookingSegment`, `BookingService` | immutable snapshots taken at order time |
| Payment | `Payment`, `PaymentAttempt`, `Refund`, `PaymentEvent` | idempotency keys, raw webhook audit log |
| After-sales | `BookingChange`, `BookingChangeItem`, `BookingCancellation` | Duffel order change / cancellation flows |
| Profile | `PassengerProfile` | reusable passenger identity |

Financial relations use `onDelete: Restrict`; owned children use `Cascade`.

## Cross-cutting behaviour

- **Config**: `ENV` (Zod-parsed `process.env`) is the single source of truth; `ConfigModule` is loaded with the same object.
- **Errors**: `GlobalExceptionFilter` → `ApiResponse.error` (French user-facing messages; masks 500s in production). *Not yet registered in `main.ts`.*
- **Responses**: `ApiResponse<T>` `{ success, message?, data?, warning?, timestamp }`.
- **Logging**: Pino via transient `LoggerService`; `AsyncLocalStorage` carries `correlationId`/`userId`.
- **Validation**: Zod schemas per DTO. *A validation pipe is not wired yet.*
- **CI** (`.github/workflows/ci.yml`): gitleaks → lint/prettier/tsc → jest (Postgres service) + build.

## Known gaps

See "Known gotchas" in `CLAUDE.md` and the milestones in [ROADMAP.md](ROADMAP.md).
