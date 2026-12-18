# D1, D2, D3: visual rigour, visible navigation, account pages

The maintainer reproaches the SAME kind of defect again and again: things of the same kind that are not the same size, elements that
do not line up, empty space, weak active states, buttons in the wrong place. Apply these rules **literally, on every screen you
touch, not only on the element named**. Read `22-mobile-and-emphasis.md` first (still binding). If you finish a screen, re-read it
once against this whole list before reporting.

## Measurable rules (a screen that breaks one of them is not done)

| # | Rule |
| :-- | :-- |
| V1 | **Same kind = same size and same radius.** Logos, avatars, badges, icon buttons, inputs, selects and buttons of one family share one height and one `rounded-*`. Inputs/selects/buttons in a form row are all `h-12` (or all `h-11`), never mixed. Media tiles are square or one fixed ratio (`aspect-*`), never "whatever the file is". |
| V2 | **One alignment axis per row.** Items in a row are `items-center` (single line) or `items-start` with identical top offsets. A label and its value, a badge and its caption, an icon and its text share a baseline/centre. No element floats on its own height. |
| V3 | **No dead space inside a component.** A card with an image: the image column is `self-stretch` with `object-cover`, so it fills the card's full height (min `w-28` on a phone, `w-40`/`w-48` from `sm`). Text column `flex-1` with `gap-2` and a clear order: status line, title, meta, price. The action column is `self-stretch` with the main action aligned to the bottom (`justify-end`) or centred, never stranded at the top with a hole below. |
| V4 | **Spacing scale only**: 4, 8, 12, 16, 24, 32 px (`1,2,3,4,6,8`). Same gap between same-level siblings everywhere; padding of a card = `p-4` on a phone, `p-5` or `p-6` from `sm`, the same for all cards of an area. |
| V5 | **Active states are obvious.** An active tab / pill / nav item is filled with the brand colour (`bg-primary text-primary-foreground font-semibold`, with a small shadow) and inactive ones are `text-foreground` on a neutral strip, hover `bg-accent`. The difference must be visible at arm's length, in light and dark mode. Same style for every tab strip of the app (`components/ui/tabs.tsx` carries it, not each page). |
| V6 | **Form actions go at the end of their form**: the Save / Submit button is in a footer row at the bottom, **right-aligned** (`flex justify-end`), after the last field, inside the same card, on desktop. On a phone it is full width at the bottom (or the sticky bar of rule 22). One form = one button at its end; two forms on a page = two buttons, each at the end of its own form. Destructive/secondary actions sit to the left of the main one. |
| V7 | **Every page has a title AND a one-line description** that says what the page is for and what the user can do ("Retrouvez vos réservations, payez-les, téléchargez vos billets."). Title `text-3xl font-bold` from `sm`, description `text-base text-muted-foreground` max-w-2xl. Same header block everywhere (`components/page-header.tsx`, one component, used by every account page). |
| V8 | **Signed-in state is respected.** A signed-in user never sees "Se connecter" / "Créer un compte" / "S'inscrire" anywhere (header, drawer, hero, CTA, footer, offer page): show the account entries instead. Visiting `/auth/login`, `/auth/signup`, `/auth/forgot-password` while signed in redirects at once to `next` (if it is a local path) or to home. Use the auth context's `isConnected`, wait for `isLoadingProfile` before deciding (no flash of the form). |
| V9 | **The account is visible, not hidden in a menu.** On desktop (from `lg`) the header shows, for a signed-in user, the links **Mes voyages** and **Mon compte** as normal nav links with an icon, and the avatar menu holds the rest (**Mes voyageurs**, Déconnexion). The active page's link is marked (V5 style, lighter). On a phone they stay first in the drawer. |
| V10 | Titles of the same level look the same on every page (size, weight, margin below). |

## Tasks (disjoint files, three agents)

- **D1: Mes voyages** (owns `frontend/app/user/bookings/**` and `frontend/components/ui/tabs.tsx`). Rebuild the trip card to V1-V4 (use the
  screenshot defects: photo tile too small, badge and "Tarif valable jusqu'à" not on one axis, big empty areas, buttons stack at
  the right with a void under them). Tab strip active state to V5 in `ui/tabs.tsx` so every tab strip benefits. Page header via
  V7 (create `frontend/components/page-header.tsx`; D2 will reuse it, so create it FIRST and commit it as your first commit). Keep all behaviour, hooks, dialogs, bottom sheets.
- **D2: Compte** (owns `frontend/app/profile/**`). V6 on both forms of the profile page (information, security): button row at the end,
  right-aligned, same size; V7 on `/profile`, `/profile/travellers` (merge `components/page-header.tsx` from D1's branch
  `feature/d1-trips` before using it, it is its first commit; if absent when you need it, create the identical file yourself with the
  same path and props `{ title, description }`: git will merge it as identical). V1-V4 on the cards and the travellers list.
  Remove the "Information et sécurité" ambiguity: the page title says what it is.
- **D3: Navigation et session** (owns `frontend/components/layout/**`, `frontend/app/auth/**`, `frontend/app/set-password/**`, and
  only the sign-up/sign-in link spots in the home components under `frontend/app/_components/**` or wherever the home sections live, after a `git grep` of "Créer un compte|Se connecter|S'inscrire"). V8 and V9. A reusable hook `use-redirect-if-connected.ts` for the
  auth pages. Visible desktop nav with icons from `lg`, active link marked.

## Acceptance

| Id | Criterion |
| :-- | :-- |
| VR-1 | For each screen touched, list rules V1-V10 with the file and class that satisfies each, or "n/a" with the reason. |
| VR-2 | No behaviour or data flow change. Files <= 100 lines, named constants for literals, Readonly props, theme tokens only, dark mode. |
| VR-3 | `pnpm --filter frontend exec tsc --noEmit` and `lint` pass. No browser, no build, no docker. |
| VR-4 | Commit without any attribution, never push. Report: before/after per screen and what the maintainer must look at (375, 768, 1440 px; light/dark). |
