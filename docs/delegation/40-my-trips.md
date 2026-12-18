# T1: my trips (Wave 1)

**Owner role:** frontend engineer. **Needs:** F1 and B2 merged (`GET /bookings`). **Owns:** `frontend/app/user/bookings/**`.
Route `ROUTES.bookings` = `/user/bookings` (the constant already exists; nothing links to it yet, I1 does that).

## Story

**As a traveller**, I can find my bookings again after closing the browser: what is coming, what is waiting for payment,
what is over and what was cancelled, and from each one I can do the next sensible thing (pay, download the ticket,
cancel, open it).

## Out of scope

Searching or filtering by text, pagination (the API returns the 50 most recent), changing a confirmed booking, refunds,
printing, sharing. Any page other than the list.

## Reading list

`components/flight/*` (`AirlineLogo`, `find-destination`), `hooks/queries/bookings/*` (F1), `components/empty-state.tsx`,
`components/ui/` (tabs are not installed: add the shadcn `tabs` primitive with the CLI, see conventions), the booking states
in `docs/delegation/30-payment-and-confirmation.md` (§ "How payment works"), `app/flights/_components/flight-offer-card.tsx`
for the visual language of a trip card.

## The screen

Signed out: replace to login with `next=/user/bookings`. While the session is restored: skeleton, no flash.

Title "Mes voyages". Three tabs, the active one in the URL (`?tab=a-venir` default, `passes`, `annules`, with `nuqs`), each
label followed by its count: "À venir (2)", "Passés (5)", "Annulés et expirés (1)".

### Which tab holds a booking (`_lib/bucket.ts`, pure, ≤ 25 lines)

Let `now` be the current time and `end` the `arrivingAt` of the **last** slice.

| Tab | Holds | Order |
| :--- | :--- | :--- |
| À venir | `CONFIRMED` with `end` ≥ now; `CONFIRMING`; `PENDING` whose `expiresAt` is null or after now | first departure, soonest first |
| Passés | `CONFIRMED` with `end` < now | first departure, latest first |
| Annulés et expirés | `CANCELLED`, `EXPIRED`, `FAILED`; `PENDING` whose `expiresAt` is past | `createdAt`, newest first |

### A trip card

One card per booking, in the visual language of the flight offer card (white card, soft shadow, radius), left to right on a
computer, stacked on a phone:

1. The destination photo as a thumbnail (`find-destination`; a neutral `bg-muted` block when there is none, no hot-linking).
2. Route: `Douala → Paris`, or `Douala ⇄ Paris` for a round trip; under it the dates `26 déc. – 4 janv.` and the airline logo
   with its name.
3. A status badge: `PENDING` "En attente de paiement" with "Tarif valable jusqu’à 14 h 05"; `CONFIRMING` "Confirmation en
   cours"; `CONFIRMED` "Confirmée" with the reference; `FAILED` "Billet non émis"; `CANCELLED` "Annulée"; `EXPIRED` and expired
   `PENDING` "Expirée". Colours from theme tokens, readable in dark mode, never colour alone (the text is always there).
4. Number of travellers and the total (`formatMoney`).
5. Actions, each with its own pending state:
   - always: "Voir" → `ROUTES.booking(id)`;
   - `PENDING` not expired: "Payer" (primary) → `ROUTES.payment(id)`, and "Annuler" (text button) → a confirmation `Dialog`
     ("Annuler cette réservation ?", "Cette action est définitive.", "Garder la réservation" / "Annuler la réservation"); success:
     toast "Réservation annulée", the card moves to the third tab with a short animation;
   - `CONFIRMED`: "Télécharger le billet" (icon `Download`, `useDownloadTicket`), error toast "Le billet n’est pas encore
     prêt. Réessayez dans un instant.".

The whole card is not a link (it holds buttons): only "Voir" and the route title are links.

### States

| State | What appears |
| :--- | :--- |
| Loading | Three skeleton cards of the same height as real ones. |
| Empty tab | Icon, a sentence per tab ("Aucun voyage à venir", "Aucun voyage passé", "Rien d’annulé ou d’expiré"), and for the first tab a button "Rechercher un vol" → `ROUTES.flights`. |
| Error | `EmptyState` "Impossible de charger vos réservations" with "Réessayer". |
| Refresh | The list refetches when the window regains focus (stale time 30 s). |

## Files (each ≤ ~100 lines)

`app/user/bookings/page.tsx`; `_components/`: `trips-page.tsx`, `trip-card.tsx`, `trip-status-badge.tsx`, `trip-actions.tsx`,
`cancel-trip-dialog.tsx`, `trips-empty.tsx`, `trips-skeleton.tsx`; `_lib/`: `bucket.ts`, `trip-route.ts` (route label and dates).
Modified outside the folder: none (the `tabs` primitive is the only generated file allowed under `components/ui/`).

## Acceptance criteria

Evidence: an account with several bookings. If only unpaid ones can be created for real, create two real `PENDING` ones and
stub the `GET /bookings` response in the browser for the other states, and **say so** in the report. Screenshots at 375 and
1440 px, light and dark, for ▣.

| Id | Given / When / Then |
| :--- | :--- |
| T1-1 | **Given** a signed-out visitor **when** they open `/user/bookings` **then** they reach login with `next`, and after signing in they return to the list. |
| T1-2 | **Given** nine bookings covering every status and past and future dates **then** each lands in the tab of the table, with the counts in the tab labels and the stated order (unit-check `bucket.ts` on a table of inputs and paste the table in the report). ▣ |
| T1-3 | **Given** the URL `?tab=passes` **then** that tab is active on load; switching tabs updates the URL; the back button returns to the previous tab. |
| T1-4 | **Given** a `PENDING` booking **then** its card offers "Payer" (opens its payment page) and "Annuler". Cancelling through the dialog cancels it (`GET /bookings/<id>` says `CANCELLED`), shows the toast, moves the card, and "Garder" changes nothing. ▣ |
| T1-5 | **Given** a `CONFIRMED` booking **then** "Télécharger le billet" has a pending state, saves a PDF, and a stubbed 409 shows the failure toast. ▣ |
| T1-6 | **Given** a `PENDING` booking whose `expiresAt` is past **then** it is in the third tab, badged "Expirée", with no "Payer" button. |
| T1-7 | **Given** a round trip **then** the route reads `Douala ⇄ Paris` with both dates; a one-way reads `→`. |
| T1-8 | **Given** no booking **then** the first tab shows its empty state with a working "Rechercher un vol". **Given** the API stopped **then** the error state shows and "Réessayer" works once it is back. ▣ |
| T1-9 | **Given** a user B **then** they never see user A's bookings (sign in as both, compare). |
| T1-10 | **Given** keyboard only **then** tabs (arrow keys), cards' buttons and the dialog (focus trapped, `Escape` closes) work and show focus. |
| T1-11 | **Given** 375 px **then** no horizontal scroll, targets ≥ 44 px, badge and actions never overlap the route text. |
| T1-12 | `git grep -in "bientôt\|prochainement\|pas encore"` shows nothing in the task's files. |

## Do not

Add pagination or search, import a component from `app/bookings/**` (P1's files: build your own small dialog), change a
status in the browser, or invent a status colour outside the theme tokens.
