# Master brief: finishing the Sky Airlines web app

**Read this file first, then `01-conventions.md`, then only the task file you are assigned.**

## 1. Roles

| Who | Role |
| :--- | :--- |
| The senior (Claude) | Wrote these briefs. Fixes scope, order and acceptance criteria. Reviews the result. |
| You (Gemini, in Antigravity) | Execute. You do not change scope, order or acceptance criteria. |
| The maintainer | Decides. Speaks French. Is already unhappy with unrequested redesigns, shortcuts and "coming soon" screens. |

If something in a brief is wrong or impossible, **stop and report it** (section 8). Do not work around it silently.

## 1.1 Where the background documents are

Everything is in the repository checkout you work in, nothing is attached: `docs/adr/0002` to `0005`, `docs/ROADMAP.md`,
`docs/ARCHITECTURE.md`, `README.md`. Read them from the disk of the checkout (some are not committed yet but are present).
The briefs restate every fact you need to build; the ADRs are for depth only.

## 2. Where the project stands

Pnpm monorepo: `api/` (NestJS 11), `frontend/` (Next.js 15), `packages/contracts/` (Zod schemas shared by both).
Run `docker compose up -d --build` for the whole stack on http://localhost. Read `README.md` for the architecture.

| Works today | Missing |
| :--- | :--- |
| Sign up, log in, forgot password (web + API) | Choosing travellers and creating a booking (web) |
| Flight search, filters, sorting, offer review page (web + API) | Paying and the confirmation screen (web) |
| Saved passenger profiles, bookings, payment, e-ticket, reminders (API only) | Listing a user's bookings (API **and** web) |
| | Profile and password change (API **and** web) |
| | Google sign-in (blocked, see task G1) |

The web app stops at `app/flights/offers/[id]`: its price panel ends on a disabled "coming soon" button. Replacing it is part of task A1.

## 3. Tasks, order and dependencies

Priority is the order of the table. A task starts only when everything in "Needs" is merged.

| Id | File | What | Needs | Wave |
| :--- | :--- | :--- | :--- | :---: |
| F1 | `10-foundation.md` | Shared contracts, services, hooks, routes, shared components | none | 0 |
| B1 (DONE) | `11-api-additions.md` §B1 | Offer detail route (traveller slots), payment return URL, machine-readable payment conflicts | none | 0 |
| B2 (DONE) | `11-api-additions.md` §B2 | `GET /bookings`, machine-readable booking conflicts, throttling that allows polling | none | 0 |
| B3 (DONE) | `11-api-additions.md` §B3 | `PATCH /auth/me`, `POST /auth/change-password` | none | 0 |
| C1 | `12-ci-web-app.md` | Continuous integration for the web app | none | 0 |
| A1 | `20-traveller-entry.md` | Travellers step, booking creation | F1, B1, B2 | 1 |
| P1 | `30-payment-and-confirmation.md` | Payment, return page, confirmation, ticket download | F1, B1, B2 | 1 |
| T1 | `40-my-trips.md` | List of the traveller's bookings | F1, B2 | 1 |
| U1 | `50-account-and-saved-travellers.md` | Profile, password, saved travellers | F1, B3 | 1 |
| I1 | `55-integration.md` | Navigation, cross-links, end-to-end walkthrough, README update | A1, P1, T1, U1 | 2 |
| G1 | `60-google-sign-in.md` | Google sign-in | maintainer approval | 3 |

**G1 is blocked.** Do not start it until the maintainer says so in writing.

## 4. How to run this in parallel

Use sub-agents (parallel agents in separate workspaces) wherever the "Wave" column allows it.

- **Wave 0: two agents at once** (F1, C1; B1, B2 and B3 are already done by the senior engineer). They touch disjoint files (ownership in section 5).
- **Wave 1: four agents at once** (A1, P1, T1, U1), after Wave 0 is merged. They depend on each other only through
  the interface contracts of section 6, so none of them waits for another.
- **Wave 2: one agent** (I1).

If you cannot run agents in parallel, execute the same order sequentially: F1, B1, B2, B3, C1, then A1, P1, T1, U1, then I1 (skip B1, B2, B3: done).

### Workspaces

Each agent works in its **own git worktree and branch**, never in a shared checkout:

```bash
git worktree add ../sky-<id> -b feature/<id>-<slug> <base-branch>
```

- `<base-branch>` is the maintainer's current integration branch (the branch checked out in the main repository folder when you start: run `git branch --show-current` there).
- Branch names: `feature/f1-foundation`, `feature/b1-api-offer-and-payments`, `feature/a1-traveller-entry`, and so on.
- You never push, never force anything, never touch another agent's branch.
- Merge order is the order of the table. The maintainer merges. If your branch conflicts, you rebase it, you do not
  "resolve" by deleting someone else's lines.

## 5. File ownership

An agent edits only the paths it owns. A path owned by nobody is read-only. If you need a change in a file you do not
own, **stop and report**: do not edit it.

| Task | Owns |
| :--- | :--- |
| F1 | `packages/contracts/**`, `frontend/lib/*-service.ts`, `frontend/hooks/queries/**`, `frontend/constants/**`, `frontend/components/traveller/traveller-fields.tsx`, `frontend/components/flight/**` (moved files), and the API files that currently define the schemas moved to contracts (`api/src/modules/{passengers,bookings,payments}/presentation/dto/**` only) |
| B1 | `api/src/modules/flights/**`, `api/src/modules/payments/**` |
| B2 | `api/src/modules/bookings/**`, `api/prisma/**` if a migration is unavoidable |
| B3 | `api/src/modules/auth/**`, `api/src/modules/users/**` (the schemas it uses are created by F1) |
| C1 | `.github/**` |
| A1 | `frontend/app/flights/offers/[id]/**` |
| P1 | `frontend/app/bookings/[id]/**`, `frontend/app/payment/**` |
| T1 | `frontend/app/user/bookings/**` |
| U1 | `frontend/app/profile/**` |
| I1 | `frontend/components/layout/**`, `frontend/components/user-dropdown.tsx`, `README.md`, `frontend/README.md`, `api/README.md` |

`frontend/app/flights/offers/[id]/` already exists (review page): A1 may edit it. Everybody may *read* everything.

## 6. Interface contracts between agents

These are fixed. Build against them even if the other side is not merged yet.

### Web routes

All of them are declared once in `frontend/constants/routes.ts` by F1.

| Constant | Path | Built by |
| :--- | :--- | :--- |
| `ROUTES.offer(id)` | `/flights/offers/[id]` | exists |
| `ROUTES.travellers(offerId)` | `/flights/offers/[id]/travellers` | A1 |
| `ROUTES.payment(bookingId)` | `/bookings/[id]/pay` | P1 |
| `ROUTES.booking(bookingId)` | `/bookings/[id]` | P1 |
| `ROUTES.paymentReturn(bookingId)` | `/payment/return/[bookingId]` | P1 |
| `ROUTES.bookings` | `/user/bookings` | T1 (constant exists) |
| `ROUTES.profile` | `/profile` | U1 (constant exists) |
| `ROUTES.profileTravellers` | `/profile/travellers` | U1 |

### Hand-offs

- A1 ends by navigating to `ROUTES.payment(booking.id)` with a booking in `PENDING`.
- P1 starts from that route and reads the booking with `GET /bookings/:id`. It never needs A1's code.
- T1 and P1 both link to `ROUTES.booking(id)` and `ROUTES.payment(id)`.
- U1's "Mes voyageurs" are the same saved profiles A1 offers in the booking form (`GET /passengers`).

### Machine-readable API conflicts (defined in B1 and B2)

The front never reads an English message. It reads `error.data.code`:

| Where | HTTP | `data.code` | Extra `data` |
| :--- | :---: | :--- | :--- |
| `POST /bookings` | 409 | `PRICE_CHANGED` | `total: Money` |
| `POST /bookings` | 410 | `OFFER_GONE` | none |
| `POST /bookings` | 422 | `IDENTITY_DOCUMENTS_REQUIRED` | none |
| `POST /bookings` | 422 | `TRAVELLERS_MISMATCH` | none |
| `POST /bookings/:id/pay` | 409 | `ALREADY_PAID`, `PAYMENT_STARTING`, `NOT_PENDING`, `OFFER_EXPIRING`, `OTHER_METHOD_UNDER_WAY` | none |
| `POST /bookings/:id/pay` | 422 | `PHONE_REFUSED` (the provider refused the number; nothing was asked of the payer) | none |
| `POST /bookings/:id/cancel` | 409 | `NOT_PENDING` | none |
| `GET /bookings/:id/ticket.pdf` | 409 | `NOT_CONFIRMED` | none |
| `POST /auth/change-password` | 401 | `WRONG_PASSWORD` | none |
| `POST /auth/change-password` | 409 | `NO_PASSWORD` | none |

A second `POST /bookings` for an offer the user already holds as `PENDING` is **not** an error: the API returns the existing booking (201). The front just goes to its payment page.

## 7. Definition of done (every task)

A task is done only when **all** of these hold. Anything missing means the task is not done, whatever the code looks like.

1. Every acceptance criterion of the task file is met, **individually checked, with evidence** (section 8).
2. For API tasks: `pnpm --filter api lint`, `pnpm --filter api exec prettier --check "src/**/*.ts" "test/**/*.ts"`,
   `pnpm --filter api typecheck`, `pnpm --filter api test`, `pnpm --filter api build` all pass.
3. For web tasks: `pnpm --filter @sky-airlines/contracts build`, `pnpm --filter frontend typecheck`,
   `pnpm --filter frontend lint`, `pnpm --filter frontend build` all pass.
4. Web tasks: every screen was opened in a real browser at **375 px and 1440 px width**, in **light and dark** theme,
   against the running stack, with its **loading, empty, error and success** states seen at least once.
5. No file outside the task's ownership changed. No new dependency except those a task file allows by name.
6. Commits follow `01-conventions.md`. One commit per logical step, none that mixes two tasks.
7. **An independent review happened.** A second agent that did not write the code (a reviewer sub-agent) re-checks every acceptance
   criterion adversarially, tries to break the feature (empty input, double click, slow network, API stopped, expired session),
   and lists defects. You fix them, then the reviewer confirms. The reviewer's verdict goes in the report.
8. The report (section 8) is written.

## 8. Report format

End every task with this report in the final message, in this order, and nothing else:

```text
TASK <id> — <PASS | BLOCKED | PARTIAL>
Branch: <name>   Commits: <short hashes>
Acceptance criteria:
  <id>  PASS  <evidence: command output line, screenshot file, or URL + what you saw>
  <id>  FAIL  <what happens instead>
Checks: lint <ok|fail>  typecheck <ok|fail>  tests <n passed>  build <ok|fail>
Files changed: <count> (<list of directories>)
Deviations from the brief: <none | each one, with the reason>
Open questions for the maintainer: <none | each one>
```

A criterion without evidence counts as FAIL. "Should work" is not evidence.

### Stop and report (do not decide yourself) when

- a brief contradicts the code, another brief, or the interface contracts;
- you need a file you do not own;
- a requirement needs a new dependency, a database migration or a new environment variable that the brief does not name;
- the stack cannot be run (missing key, port in use): say what is missing, do not mock the result;
- you would have to write user-visible copy that no brief gives you (ask for it, or use the neutral wording rule of `01-conventions.md` §5 and flag it).

## 9. Hard prohibitions

- Never read, print or commit `.env`, `.env.*` (only the `.env.example` files), keys or tokens. Never put a secret in code.
- Never send card data through our own server or form. Card payment happens on NotchPay's hosted page.
- Never create a Duffel order from a route: that is `BookingConfirmationService.confirm()`, called only after payment.
- Never edit an applied migration under `api/prisma/migrations/`. Never run `prisma migrate reset` or `db push --force-reset`.
- Never redesign what exists. You adjust and extend the current design (`01-conventions.md` §4).
- Never show a technical error, an English message, a status code or a stack trace to a user.
- Never write "coming soon", "not published yet", "not available yet" or any placeholder sentence on a screen. A screen
  either works or is not linked.
- Never invent a figure, a rating, a partner, a certification or a promise (refund delay, support hours).
- No Co-Authored-By, no "Generated with" line, no mention of an AI tool in any commit message or file.
