# Design scale: one value per role

Derived from what the code already does most (`git grep -c` over `frontend/app` and `frontend/components`, shadcn
`ui/` excluded). Same kind of element = same value, everywhere. A new value needs a new row here first.

| Measure (call sites) | Winner |
| :-- | :-- |
| Button/input heights: `h-12` 48, `h-11` 29, `h-8` 12, `h-14` 4 | `h-12` |
| Radius: `rounded-xl` 45, `rounded-full` 39, `rounded-lg` 35, `rounded-2xl` 13, `rounded-3xl` 5 | controls `lg`, cards `xl`, pills/avatars `full` |
| Gaps: `gap-2` 61, `gap-3` 32, `gap-1` 23, `gap-4` 20, `gap-6` 9, `gap-1.5` 7 | 4/8/12/16/24/32 |
| Icons: `size-5` 39, `size-4` 32, `size-6` 13, `size-3`/`3.5` 14 | 16/20/24 |

## Scale

| Role | Value |
| :-- | :-- |
| Control (input, select, combobox, date field, text button, button next to a field) | `h-12`, `rounded-lg`, `text-base` |
| Dense control (table row, toolbar, pagination, chip filter) | `h-11` (tap target floor, never lower on a phone) |
| Icon-only secondary button | `size-11` on a phone, `size-8` only inside a table from `sm` |
| Control radius | `rounded-lg` (8 px) |
| Card (surface) | `rounded-xl border bg-card shadow-sm`, padding `p-4`, `sm:p-6` for stand-alone blocks (outcome, status, form cards) |
| Card gap between children | `gap-4` (`space-y-4`) |
| Badge | `h-6 rounded-full px-2.5 text-xs font-semibold`, icon `size-3` (12 px, the only 12 px icon) |
| Tile sm / md / lg (logo, avatar, icon tile) | `size-8` / `size-10` / `size-12` |
| Logo tile (airline, operator) | square, `rounded-lg`, `border bg-white p-1`, `object-contain`, same size inside one row |
| Avatar, icon tile in a circle | `rounded-full` |
| Page title (`h1`) | `components/page-header.tsx`: `text-2xl font-bold sm:text-3xl`, description `text-base text-muted-foreground`, one per page |
| Outcome title (booking status screens) | `h1 text-2xl font-bold` + `sm:text-3xl`, as PageHeader |
| Section title (`h2`) | `text-lg font-semibold` |
| Price | `text-2xl font-bold` |
| Spacing steps | 4, 8, 12, 16, 24, 32 px = `1, 2, 3, 4, 6, 8` (no `1.5`, `2.5`, `5`, `7`) |
| Icons | 16 `size-4` (inline in text), 20 `size-5` (in a button or row), 24 `size-6` (stand-alone); 12 only in a badge |
| Active state | `bg-primary text-primary-foreground font-semibold` (tabs, pills, nav), inactive `text-foreground`, hover `bg-accent` |
| Focus ring | `focus-visible:ring-3 focus-visible:ring-ring/50` (already in every primitive) |
| Hero search band | A single white band with 24 px cells: a documented exception, the fields inside keep `text-lg` |

Marketing sections of the home page (`app/_components`) keep their large radii and titles (`rounded-3xl`, `text-3xl sm:text-4xl`):
they are illustrations, not UI kinds. Everything signed-in or transactional follows the table.
