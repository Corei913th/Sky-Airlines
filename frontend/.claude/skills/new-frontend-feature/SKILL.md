---
name: new-frontend-feature
description: Scaffold a new feature route segment under app/ for the Sky Airlines frontend (page, loading state, page-local components, query hooks). Use when adding a feature such as flights search, bookings, or auth pages.
argument-hint: "<feature-name>"
---

# New frontend feature scaffold

Target: `frontend/app/$ARGUMENTS/`. Read `frontend/CLAUDE.md` and
`.claude/rules/code-style.md` first — Server Component by default, `"use client"` only on the leaf
that needs it.

## Inputs to settle (ask only if not derivable)

- The route(s) needed (single page, or a small tree — e.g. `bookings/`, `bookings/[id]/`).
- Which backend module(s) it talks to. Check `../packages/contracts/src/` first — if the module's
  DTOs are already shared (auth is), import the Zod schemas/types from `@sky-airlines/contracts`
  instead of re-deriving them. Otherwise read that module's `api/src/modules/<name>/presentation/dto/*.schema.ts`
  for the exact request/response shape instead of guessing it, and consider whether it's worth
  adding to the shared package now (ask the maintainer if unsure — it's a real architecture choice,
  not a given).
- Auth is real (`providers/auth-provider.tsx`, session via httpOnly refresh cookie + in-memory
  access token) — a page needing a signed-in user reads `useAuthContext()` for
  `user`/`isConnected`/`isLoadingProfile`.

## Files to create

```
app/<feature>/page.tsx                 Server Component by default
app/<feature>/loading.tsx              only if the page does real data fetching
app/<feature>/_components/             page-local Client Components ("use client" on the leaf)
hooks/queries/<feature>/use-x.ts       TanStack Query hooks, "use client"
types/<feature>.ts                     only if the shape is genuinely cross-cutting within the
                                        feature; otherwise keep it next to its one file
```

Reuse what already exists instead of rebuilding it: `lib/api-client.ts` (the axios instance — add a
feature-specific service module next to `lib/auth-service.ts`'s pattern if the feature needs more
than one or two calls, rather than calling `apiClient` directly from hooks), `lib/query-client.ts`'s
conventions, `components/ui/*` primitives (add missing ones with `/add-shadcn-component`),
`components/data-table/table.tsx` for any tabular view, the 9 shared hooks under `hooks/`.

## After generating

1. Follow `.claude/rules/code-style.md`: no catch-all files, file ≤ ~100 lines, schema next to its
   form.
2. Run `/pre-pr-check`; fix lint/type errors instead of loosening ESLint rules.
3. Summarize what was created and any decision left open (especially anything that depends on the
   real auth implementation landing first).

Do not add pages, options, or providers beyond what was asked. Do not touch `app/layout.tsx`'s
shell (header/footer/providers) unless the feature genuinely requires it.
