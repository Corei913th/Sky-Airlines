# Sky Airlines web app

Next.js 15 (App Router, Turbopack) with React 19, Tailwind CSS 4, shadcn/ui on Base UI and TanStack Query.
Overview and architecture: [project README](../README.md).

## Run

Run every command from the repository root. To run the app with the whole stack, use
`docker compose up -d --build`, then open http://localhost.

With hot reload, against an API already running:

```bash
pnpm install
pnpm --filter @sky-airlines/contracts build
cp frontend/.env.example frontend/.env.local
pnpm --filter frontend dev
```

The app is on http://localhost:3000. `NEXT_PUBLIC_API_BASE_URL` is the API address; it is written into the
bundle at build time.

## Pages

| Path | Content |
| :--- | :--- |
| `/` | Home: search, destinations, how it works |
| `/flights` | Search, filters, sorting and results |
| `/flights/offers/[id]` | Offer details |
| `/auth/signup`, `/auth/login`, `/auth/forgot-password` | Account |
| `/flights/offers/[id]/travellers` | Who travels: one card per passenger, contact, booking creation |
| `/bookings/[id]/pay` | Choose Mobile Money or card and pay |
| `/bookings/[id]` | Booking status, confirmation, e-ticket download |
| `/payment/return/[bookingId]` | Where the card payer comes back from NotchPay |
| `/user/bookings` | My trips: upcoming, past, cancelled |
| `/profile`, `/profile/travellers` | My account (name, password) and saved travellers |
| `/set-password` | Target of the e-mailed link; the API hardcodes this path |

Google sign-in is not built.

French is served without a prefix, English under `/en`; texts live in `messages/`. Each page has its own title
(`lib/page-metadata.ts`), private pages are `noindex`, and `app/robots.ts`, `app/sitemap.ts` and `public/og-image.jpg`
cover search engines and link previews. The public address comes from `NEXT_PUBLIC_SITE_URL`, written in at build time.

## Layout

```text
app/          Routes; each feature keeps its own components in _components/
components/   Shared components; ui/ holds the shadcn primitives, added with the CLI
hooks/        Shared hooks, and TanStack Query hooks under queries/
lib/          API client, services and pure functions
providers/    Session and layout providers
constants/    Routes, query keys and editorial lists
public/       Photos, logos, icons and the social preview image
i18n/         Languages and localized navigation
messages/     French and English texts; a key missing in one of them does not type-check
fonts/        Self-hosted Inter and Archivo
types/        Frontend-only types
```

- The access token stays in memory (15 min); the session is restored from an `httpOnly` refresh cookie (30 days, renewed
  at each use). Only a refused cookie signs the user out.
- Input schemas come from `@sky-airlines/contracts`, shared with the API. Rebuild it after editing it.
- Prices show in FCFA or euros: FCFA by default on a Cameroon time zone, euros elsewhere, and the choice is remembered.
  The charge is always in FCFA.
- Card data never goes through this app or the API: card payment happens on NotchPay's page.

## Checks

```bash
pnpm --filter frontend lint
pnpm --filter frontend typecheck
pnpm --filter frontend build
```
