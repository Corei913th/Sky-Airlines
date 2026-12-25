# Administration

The staff application (`ADMIN`, `SUPER_ADMIN`), a separate Next.js app on its own subdomain.

```bash
pnpm --filter admin dev   # http://localhost:3001, the API on :5000
```

## Pages

The address always says what is on screen, so it can be bookmarked or sent to a colleague.

| Address | Page | Kept in the address |
| :-- | :-- | :-- |
| `/` | Figures of the last days | `days` |
| `/todo` | Cases where money or a ticket is at risk | |
| `/bookings` | Every booking | `status` (tabs), `q`, `page`, `perPage`, `sort` |
| `/bookings/:id` | One booking | `tab` = `trip`, `payments` or `history` |
| `/payments` | Every payment attempt | `status` (tabs), `method`, `q`, `page`, `sort` |
| `/customers` | Accounts and roles | `q`, `page`, `sort` |
| `/login` | Sign-in | `next`: the page to come back to, ours only |

Addresses are written once, in `config/routes.ts`.

## Access

The API is what protects the data: every `/admin/*` route checks the role. `SessionGate` only spares a
visitor an empty screen. Changing a role is for a super admin.

An account is either a customer's or the team's:

- the only super admin is named by `SUPER_ADMIN_EMAIL` and `SUPER_ADMIN_PASSWORD` (API's `.env`), set up at each start;
- staff sign in here (`POST /auth/admin/login`), never on the public site, and cannot book, pay or save travellers;
- a customer who has booked cannot join the team; a staff account that had booked becomes a customer again.

## Errors

A screen that crashes shows a message and a retry button, never the error (`app/error.tsx`,
`app/(dashboard)/error.tsx`, `app/global-error.tsx`). Unknown addresses use `app/not-found.tsx`.

## Layout

| Folder | Content |
| :-- | :-- |
| `app/` | Pages: they assemble, they hold no logic |
| `features/<name>/` | The screens of one subject |
| `hooks/queries/<name>/` | One React Query hook per file, keys in `constants/queries.ts` |
| `components/` | Shared pieces; `ui/` and `data-table/` come from the starter |

Shared values (statuses, methods, cases) are enumerations of `@sky-airlines/contracts`. Comparing
with a raw string fails the lint.
