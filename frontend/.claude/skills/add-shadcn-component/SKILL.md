---
name: add-shadcn-component
description: Add a shadcn/ui primitive to the frontend against the project's Base UI (base-nova) config. Use whenever a component needs a shadcn primitive that doesn't exist yet under components/ui/.
argument-hint: "<component-name>"
allowed-tools: Bash(pnpm --filter frontend exec shadcn *), Read, Grep, Glob
---

# Add a shadcn component

Target: `frontend/components/ui/$ARGUMENTS.tsx`. This project uses **Base UI**
(`components.json`: `"style": "base-nova"`), not Radix — always regenerate via the CLI, never copy
a Radix-based file from `react_app_to_migrate/sky-airlines-app/src/components/ui/`.

1. Check it doesn't already exist: `ls frontend/components/ui/`.
2. From the repo root: `pnpm --filter frontend exec shadcn add $ARGUMENTS --yes`. Use the
   **pinned** `shadcn` version from `frontend/package.json` this way, never `pnpm dlx shadcn@latest`
   — a `dlx` call fetches whatever the latest major is and can drift silently.
   The registry (`ui.shadcn.com`) can be flaky — retry once or twice before concluding it's down.
   A silent no-op (exits 0, no file created, no error) usually means this component isn't published
   for the `base-nova` style yet, not a transient failure — don't keep retrying that case, hand-write
   it instead (see below). `pnpm --filter frontend exec shadcn view @shadcn/$ARGUMENTS` shows
   whether the registry actually has file content for it.
3. Format the generated file — the CLI writes double-quoted, semicolon-free code, which doesn't
   match this project's Prettier config: `pnpm exec prettier --write components/ui/$ARGUMENTS.tsx`
   (from `frontend/`).
4. Read the generated file. It should only import from `@base-ui/react/*`, `cn` (from the `cn`
   package, not hand-rolled `clsx`+`tailwind-merge`), `class-variance-authority`, and
   `lucide-react`. If the CLI added a new npm dependency, confirm it landed in
   `frontend/package.json` and run `pnpm install` (from the repo root — this is a workspace).
5. Composition in consumers uses Base UI's `render` prop
   (`<Trigger render={<Button variant="ghost" />}>...</Trigger>`), never Radix's `asChild`. A
   `Button`/`Trigger` composed with a non-button element (e.g. `next/link`'s `Link`, which renders
   an `<a>`) needs `nativeButton={false}` or Base UI logs a dev-mode warning.

If the registry has no file content for the component (confirmed via `view`, not just a flaky
request), hand-write it following the pattern of an existing primitive (e.g.
`components/ui/button.tsx`, or `components/ui/form.tsx` for a react-hook-form-shaped one) — no
Radix, no `Readonly<...>` wrapper (that convention is skipped for `components/ui/*`).
