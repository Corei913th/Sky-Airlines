# M1, M2, M3: mobile experience and visual emphasis, explained simply

The maintainer judges the mobile experience "catastrophic" and the interface "pale and vague". These rules are simple and
**must be applied literally**. Adjust the existing design (same fonts, same navy brand, same components): do not invent a new
look. Most users of this product are on a phone, in Cameroon, often on a slow connection: the phone is the main screen.

## The three ideas

1. **One thing matters per screen: make it impossible to miss.** Every screen has ONE main action. It is solid brand colour
   (`bg-primary text-primary-foreground`), big (`h-12`, full width on a phone), bold text, with an icon on the right
   (`ArrowRight` to continue, `CreditCard` to pay, `Download` for the ticket, `Search` for search). Everything else is quieter:
   secondary = outline, tertiary = text link. Two buttons that look the same on one screen is a defect.
2. **Colour has a meaning, used the same way everywhere.** Main action: brand colour. Price: large, bold, `text-foreground`.
   Deadline or warning ("Tarif valable encore 12 min"): amber badge. Success ("Réservation confirmée"): green. Error: red,
   with an icon. Status badges always have an icon AND a word. Never grey text on grey for something the user must read.
3. **The thumb decides the layout.** On a phone the main action lives at the **bottom** of the screen in a sticky bar
   (`fixed inset-x-0 bottom-0`, `bg-background/95 backdrop-blur`, top border, `pb-[env(safe-area-inset-bottom)]`), showing the
   total price on the left and the button on the right when a price is involved. The page gets bottom padding so nothing hides
   behind the bar. From `lg` the bar disappears and the button sits in the normal flow.

## Hard rules (every screen, checked at 375 px, 360 px and 1440 px)

| # | Rule |
| :-- | :-- |
| 1 | No horizontal scroll, ever. One column under `md`; two columns only from `md` or `lg`. |
| 2 | Every tap target is at least 44 x 44 px (`min-h-11 min-w-11`), with at least 8 px between two targets. |
| 3 | Text inputs use the right `type`/`inputMode`/`autoComplete` (email, tel, numeric) and a font size of at least 16 px (`text-base`), otherwise iPhones zoom the page. Labels above the field, placeholders visible. |
| 4 | Contrast: body text `text-foreground`; `text-muted-foreground` only for secondary hints, never for a label, a price, a date or a status. Cards have a visible border and a soft shadow (`border shadow-sm`), never border-less white on white. |
| 5 | Hierarchy: one `h1` per page (max 2 lines on a phone), section titles `text-lg font-semibold`, prices `text-2xl font-bold`, the rest `text-sm`/`text-base`. Not everything the same size. |
| 6 | Tables and wide rows become stacked cards on a phone. Tabs that do not fit scroll horizontally (`overflow-x-auto`, no wrapping into two lines). Dialogs open as a **bottom sheet** on a phone (anchored to the bottom, rounded top, full width, buttons stacked, main one on top). |
| 7 | Pressed feedback on touch: `active:scale-[0.98]` or `active:bg-...`, besides the existing hover state; visible focus ring. Respect `prefers-reduced-motion`. |
| 8 | Page padding `px-4` on a phone, vertical rhythm `space-y-4` or `gap-4`; no cramped blocks, no giant empty margins. |
| 9 | Long lists show the useful part first (skeletons while loading, then content, never an empty flash). |
| 10 | Dark mode checked for everything you touch (theme tokens only, no hard-coded colours). |

## Areas (disjoint files, three agents in parallel)

- **M1: search and offers.** Owns `frontend/app/page.tsx` and its home sections, `frontend/app/flights/page.tsx`,
  `frontend/app/flights/_components/**`, `frontend/app/flights/offers/[id]/_components/**` (not `travellers/**`).
  Search form on a phone (big fields, one per row, the airport picker as a full-screen sheet on a phone, a big `Search` button
  with icon), filters in a bottom sheet with an "Afficher N vols" button, result cards (price large, times large, airline, stops,
  a clear "Choisir" main button with arrow), offer page with the sticky bottom bar "Total + Continuer".
- **M2: shell and authentication.** Owns `frontend/components/layout/**`, `frontend/components/user-dropdown.tsx`,
  `frontend/components/mode-toggle.tsx`, `frontend/app/auth/**`, `frontend/app/set-password/**`. Header compact on a phone, menu
  drawer with big rows and the main entries first, footer in clean stacked blocks, auth forms with the main button full width
  and bold, password show/hide, links with real tap targets.
- **M3: bookings, payment, trips, account.** Owns `frontend/app/bookings/**`, `frontend/app/payment/**`,
  `frontend/app/user/bookings/**`, `frontend/app/profile/**`. Payment page: Mobile Money / card choices as big tappable cards,
  sticky bottom bar "Payer 445 400 FCFA" with `CreditCard` icon; confirmation page: big green success block, the reference in
  large type, "Télécharger le billet" as the main coloured button with `Download` icon; trips list as cards with the primary
  action coloured; profile forms with stacked fields and a sticky save bar.
- Not in these tasks: the travellers step (agent A2) and the resume banner (agent R1) have their own spec in `21-...`; they
  must follow the same rules above, and the maintainer will check them against this file.

## Acceptance criteria (each agent, for its own screens)

| Id | Criterion |
| :-- | :-- |
| MX-1 | Each screen has ONE visibly dominant main action following idea 1 (list them: screen, button label, icon). |
| MX-2 | On a phone the main action of every flow screen is in the sticky bottom bar or reachable without scrolling; the page has bottom padding so no content hides behind the bar. |
| MX-3 | Rules 1 to 10 hold: for each rule, name the files where you applied it. |
| MX-4 | Dialogs of your area are bottom sheets on a phone; tab strips scroll horizontally. |
| MX-5 | Nothing changes in behaviour or data flow: same hooks, same API calls, same routes. |
| MX-6 | Files <= 100 lines, named regex/number literals with a one-line comment, Readonly props, no new dependency, no new colour outside the theme tokens (if a "warning amber" token is missing, use the existing amber utility classes with `dark:` variants). |
| MX-7 | `pnpm --filter frontend exec tsc --noEmit` and `lint` pass. List what the maintainer must look at in a browser (375 px and 1440 px, light and dark). |
