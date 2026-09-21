---
paths:
  - "api/src/**/*.spec.ts"
  - "api/test/**/*.ts"
---

# Testing rules

- Runner: Jest 30 + ts-jest, `rootDir: src`, `@/` alias mapped in `package.json` (`moduleNameMapper`).
  Unit tests: `*.spec.ts` inside a `tests/` folder of the layer under test. E2E: `api/test/*.e2e-spec.ts`.
- Build the unit under test with `Test.createTestingModule` and provide **abstract tokens** with `useValue` mocks:

  ```ts
  const repositoryMock: Partial<jest.Mocked<UserRepository>> = { findById: jest.fn(), /* … */ };
  providers: [UserService, UserDtoMapper, { provide: UserRepository, useValue: repositoryMock }]
  ```

- Redis: `ioredis-mock`. Mail/Logger: `useValue` stubs with `jest.fn()` methods. No real DB, SMTP, Redis or Duffel
  call in unit tests.
- Test names say the behaviour; add a comment only when something is not obvious (why a fake behaves a certain way, a subtle
  assertion). No JSDoc on tests.
- A plain service with no Nest features can be built with `new Service(mocks)`; use `Test.createTestingModule` only when DI matters.
- Cover the failure paths of each use case (Conflict, NotFound, Unauthorized) and not only the happy path.
- Domain entities and mappers are tested without Nest (`User.create(...)`, plain calls).
- Auth/security code: assert that the **same** generic error is returned for unknown email and wrong password, and that
  hashes/tokens are never returned in responses.
- Test files may relax the `no-unsafe-*` ESLint rules, but still no floating promises and no unused variables.
- Run a single file with `pnpm test -- <pattern>` from `api/`; full gate is `/pre-pr-check`.
