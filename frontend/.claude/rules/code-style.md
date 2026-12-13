# Frontend code style: simple, small, quiet

Same priority as the backend (`.claude/rules/code-style.md` at the repo root): **low cognitive
load**. The best solution is the simplest one that does the job.

## Before writing code

- State the approach in a few lines before coding: which parts are Server Components (data
  fetching, no interactivity) vs. Client Components (`"use client"`, state, effects, browser
  APIs), and why.
- Scope = what was asked. No extra pages, options, or providers "for later".

## Structure

- Flat, no `src/` directory (`tsconfig.json`'s `@/*` already points at the frontend root).
- One component per file, file name = the exported component (`PascalCase.tsx`). One hook per
  file, `use-kebab-case.ts`.
- No catch-all files/folders (`utils/`, `helpers/`, `common/`, a grab-bag `types.ts`). A
  constant/type/function that only one file uses lives next to that file; only genuinely
  cross-cutting types (mirroring a backend DTO, e.g. `types/api-response.ts`, `types/user.ts`)
  live in `types/`.
- Sizes: file ≤ ~100 lines, component/hook body ≤ ~25 lines of logic.
- Feature work lives under `app/<feature>/` (route segment) with a `_components/` folder for
  page-local components and `hooks/queries/<feature>/` for its TanStack Query hooks. Nothing
  feature-specific lives in the shared `components/`/`hooks/` at the root — those are for
  genuinely shared, feature-agnostic building blocks (shell, DataTable, the 9 portable hooks).

## Component props

- Every component's props parameter is wrapped in `Readonly<...>`, inline or via a named type:
  `function Foo({ bar }: Readonly<{ bar: string }>)`, `function Foo({ bar }: Readonly<FooProps>)`.
  Matches the pattern Next's own scaffold already uses for `RootLayout`. Skip it only for
  `components/ui/*` (shadcn-generated, regenerate via the CLI instead of hand-editing).

## `"use client"` placement

- Server Component by default. Push `"use client"` down to the smallest leaf that actually needs
  state, effects, or a browser API — never hoist it onto a layout or page just because one child
  needs it.
- A hook that uses `useState`/`useEffect`/`window`/`document` always starts with `"use client"`.

## shadcn / UI primitives

- The project uses **Base UI** (`components.json` → `"style": "base-nova"`), not Radix. Add a
  primitive only via `pnpm dlx shadcn@latest add <name>`; never hand-copy a Radix-based component
  from the old `react_app_to_migrate/` source.
- Composition uses Base UI's `render` prop (`<Button render={<Link href="/" />}>...</Button>`),
  not Radix's `asChild`.
- Import `cn` from `@/lib/utils` (re-exports the `cn` package) — never re-add `clsx` +
  `tailwind-merge` by hand.

## Forms

- A form's Zod schema lives next to the form component (or in an adjacent `*.schema.ts` in the
  same folder for a feature), not in a shared schemas dump.

## Comments

- Same as backend: a light one-line comment only for a non-obvious **why** (a workaround, an
  SSR-safety constraint, a backend contract detail). No comments restating what the code does.

## Data fetching

- `lib/api-client.ts`'s axios instance is the only HTTP client — `withCredentials: true` so the
  backend's httpOnly refresh cookie flows. Don't add a second client or a raw `fetch` wrapper.
- TanStack Query client comes from `lib/query-client.ts`'s `makeQueryClient()`, instantiated once
  per request tree in `app/providers.tsx` — never a module-level singleton (breaks under SSR).
