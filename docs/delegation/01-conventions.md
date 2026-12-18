# Conventions every agent follows

These rules come from the maintainer. A violation is a defect, even when the feature works.

## 1. Before writing any code

1. Read, in this order: `README.md`, `CLAUDE.md`, `frontend/CLAUDE.md`, `.claude/rules/code-style.md`,
   `frontend/.claude/rules/code-style.md` (if present on your checkout), then the task file.
2. Open and read the **existing files named in your task** before creating similar ones. Copy their patterns.
3. Write a plan of at most 15 lines in your first message: the algorithm, its cost when it matters, the files you will
   create or change, and which components are Server or Client. Then implement. Do not wait for approval unless a
   "stop and report" condition of the master brief applies.

## 2. Code style (both packages)

- **Simplest solution first, fewest lines, low cognitive load.** The maintainer's top priority. No abstraction for a
  hypothetical need.
- One responsibility per file; file name = what it is. File ≤ ~100 lines, function ≤ ~25 lines of logic.
- No catch-all files: no `utils.ts`, `helpers.ts`, `common/`, `types.ts` gathering unrelated things. A constant or a type
  used by one file lives in that file.
- Almost no comments. A comment is allowed only for a non-obvious *why* (one line, two at most). No JSDoc on
  implementations; a light JSDoc on contracts (ports, exported types) saying what it promises.
- TypeScript strict: no `any`, no `!` non-null assertion, no floating promises, `import type` for type-only imports,
  no unused imports (unused parameters start with `_`). Prettier: single quotes, semicolons, trailing commas, width 100.
- Money is a **decimal string plus a currency**, never a float. Format with `formatMoney` (`frontend/lib/format-money.ts`).
- English for code, comments, commit messages and docs. **French for every word a user can see.**

## 3. Frontend patterns (copy the existing ones)

| Need | Do | Look at |
| :--- | :--- | :--- |
| Call an endpoint | Only inside `lib/<name>-service.ts`, through `apiClient` and `unwrap` | `lib/flight-service.ts`, `lib/auth-service.ts` |
| Endpoint path | A constant in `constants/api-routes.ts` | same file |
| Server state | A TanStack Query hook in `hooks/queries/<feature>/use-<thing>.ts`, key from `constants/queries.ts` | `hooks/queries/flights/use-offer.ts` |
| Page-local UI | `app/<route>/_components/<name>.tsx`, one component per file | `app/flights/_components/` |
| Shared UI | `components/<name>.tsx`, only if two routes use it | `components/empty-state.tsx` |
| Route path | A constant in `constants/routes.ts` | same file |
| Notification | `useToast()` (`hooks/use-toast.ts`, Sonner underneath) | `hooks/use-toast.ts` |
| Friendly error | `getFriendlyErrorMessage(error, fallback)` from `lib/api-error.ts` | `OfferReview` |
| Pending button | `PendingButton` | `components/pending-button.tsx` |
| Empty / error block | `EmptyState`, `FormAlert`, `StatusCard` | `components/` |
| Signed-in guard | `useAuthContext()` (`providers/auth-provider.tsx`); redirect to `ROUTES.login?next=<path>`; the login page already follows `?next=` for paths of this site | `app/auth/login/_lib/return-path.ts` |
| Forms | `react-hook-form` with the Zod schema from `@sky-airlines/contracts` | `app/auth/*/_components` |
| Motion | `framer-motion` with `MotionConfig reducedMotion="user"` | `OfferReview` |

- Server Component by default. `"use client"` only on the smallest leaf that needs state, effects or a browser API.
- Every component's props are `Readonly<...>`.
- shadcn/ui here is **Base UI** ("base-nova"), not Radix: composition uses the `render` prop, and a link rendered as a
  button needs `nativeButton={false}`. Add a primitive only with `pnpm --filter frontend exec shadcn add <name>` (pinned
  version in `package.json`); never hand-write or paste one.
- Never import from `frontend/react_app_to_migrate/`. You may read it for prior art.
- The access token lives in memory only. Never put a token in `localStorage`, a cookie you create, or a URL.
- Never put personal data (name, e-mail, phone, passport) in a URL or a log line.

## 4. User experience rules (the maintainer checks these first)

1. **Adjust, never redo.** Keep the existing visual language: the navy primary colour (theme token `--primary`),
   white cards with soft shadows, generous radius, Archivo headings. Use theme tokens, never a hard-coded colour that
   breaks dark mode. Do not add decoration nobody asked for (clouds, gradients, illustrations, tiles).
2. **Dark mode works** on every screen you touch. Check each state in both themes.
3. **Every interactive element has a visible hover, focus and pressed state**, including on the navy header and on photos.
4. **Every action that takes time shows a pending state** on the control that was activated (disabled, spinner, new
   label) and never lets the user submit twice.
5. **Fields have a visible placeholder** (grey example text) *and* a label. Inputs state their rules before the user
   fails them (for example "20 caractères maximum").
6. **The interface answers every action**: a toast for a success or an unexpected failure, inline text for a field problem.
   Never leave the user without feedback.
7. **Never a technical error.** No status code, no English, no "Network Error", no stack. Plain French saying what
   happened and offering the next action.
8. **No dead end.** Loading, empty and error states each offer an action (retry, go back, search again).
9. **Shortest journey.** Prefill what is known (e-mail, saved travellers, the country code), never ask twice for the same
   thing, keep what the user typed after any error.
10. **Calm, fluid motion**: 150 to 300 ms, ease-out, no bounce, and nothing when `prefers-reduced-motion` is set.
11. **Mobile first**: 375 px wide is the reference. Tap targets at least 44 px. No horizontal scroll.
12. **Accessible**: every control reachable and usable by keyboard; every input has a label; every icon-only button has an
    `aria-label`; status changes are announced (`role="status"`); focus moves to the first error after a failed submit.
13. **Images and logos are the delivered ones**: photos in `frontend/public/photos/`, payment logos in
    `frontend/public/logos/` (`orange-money.webp`, `mtn-momo.webp`), airline logos from `airline.logoUrl`
    (`AirlineLogo` falls back to initials). Never download, generate or hotlink another image.

## 5. Copy rules

- French, formal "vous", short sentences, no jargon (never "IATA", "token", "payload", "timeout", "endpoint").
- Dates `lundi 26 décembre`, hours `14 h 05`, durations `6 h 30`, amounts `445 400 FCFA` (use the helpers).
- **Only true claims.** No rating, partner count, certification, refund delay or support hours that the project cannot
  prove. No "100 % sécurisé".
- When a brief gives no wording for a message, write neutral, factual French, and **list that message in your report**
  under "Open questions" so the maintainer can approve it.
- Error and empty states always have: what happened, one action.

## 6. Backend patterns

- Clean Architecture per module (`domain`, `application`, `infrastructure`, `presentation`); copy `modules/users`.
- Inject abstract classes (ports), never adapters. Name an injected dependency by its role (`this.bookingMapper.toX()`).
  A class has at most ~4 injected dependencies.
- DTOs are Zod schemas, not class-validator. Controllers are thin and return `ApiResponse.success(...)`.
- Throw Nest HTTP exceptions from application services. To give the front a machine-readable reason, use
  `new ConflictException({ message, data: { code, ... } })`; `GlobalExceptionFilter` puts `data` in the body.
- A resource owned by a user is **never** read by id alone: every repository method takes the owner's id, and someone
  else's resource answers 404 like a missing one.
- Tests: Jest, `*.spec.ts` in a `tests/` folder next to the code, `Test.createTestingModule` (or `new Service(mocks)`)
  with `useValue` mocks of the abstract repositories. Cover the failure paths (Conflict, NotFound, Unauthorized), not
  only the happy path. No real database, mail, Redis or Duffel call in a unit test.
- A new route that spends money, sends mail or is public gets a `@Throttle` suited to its use (see each brief).
- A schema change is a **new** migration (`pnpm --filter api exec prisma migrate dev --name <name>`). Avoid it unless the
  brief says so.

## 7. Verification

- The frontend has no unit-test runner and none is to be added. Its proof is the browser: run the stack, open the
  screen, perform each acceptance criterion, keep a screenshot per criterion in `docs/delegation/evidence/<task-id>/`
  (git-ignored) and cite the file names in your report.
- You may need a Duffel **test** token and a NotchPay **sandbox** key (`pk_test…`) in the maintainer's `.env`. If the
  stack does not start for that reason, report it. Never ask for the values, never print them.
- For NotchPay sandbox behaviour (test phone numbers, simulated outcomes), read NotchPay's own documentation. Do not
  guess numbers.

## 8. Git

- Conventional Commits: `type(scope): subject`, imperative, lower case, no trailing full stop
  (`feat(bookings): list the caller's bookings`, `fix(payments): carry the booking id in the return url`).
- Types in use: `feat`, `fix`, `refactor`, `docs`, `test`, `chore`, `ci`.
- One logical step per commit; the repo must build at every commit.
- Never add `Co-Authored-By`, "Generated with" or any mention of an AI assistant, in a message or in a file.
- Never push, never rewrite history that another agent can see, never commit `.env*`, keys, screenshots or `evidence/`.
- The repository has a pre-push hook (`.githooks/pre-push`); never bypass it with `--no-verify`.

## Regular expressions and magic values

Never write a regular expression, a number or a date literal inline in a condition. Declare a named constant right above its
user, with one short comment saying what it matches and why (`// A calendar date, year-month-day, e.g. 1990-03-07.`).
