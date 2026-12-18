# P1: payment, card return, confirmation and e-ticket (Wave 1)

**Owner role:** frontend engineer. **Needs:** F1, B1, B2 merged.
**Owns:** `frontend/app/bookings/[id]/**` and `frontend/app/payment/**`. **Starts from:** a booking in `PENDING` at
`ROUTES.payment(id)` (A1 sends the traveller there; you never need A1's code, create a booking with the API to test).

## Goal

A traveller with a `PENDING` booking pays by Mobile Money or card, always knows what is happening, and ends on a page that
holds the truth about the booking (waiting, confirmed with the e-ticket, or failed) and can be reopened any time.

## Out of scope

The travellers step (A1), the list of bookings (T1), refunds, changing or cancelling a confirmed booking, receipts other
than the e-ticket, saving a payment method, any card field in our pages (**card data never touches our pages or server**).

## Reading list

`api/src/modules/payments/application/payment.service.ts`, `payment-verification.service.ts`, the two payment controllers,
`api/src/modules/bookings/domain/booking.ts` (states), `docs/adr/0005-payments.md` (if absent, ask the maintainer),
NotchPay's own documentation for sandbox numbers and outcomes, `frontend/hooks/queries/{payments,bookings}/*` (F1),
`frontend/public/logos/*`, `components/flight/slice-details.tsx`.

## How payment works (facts to build on, verified in the code)

- `POST /bookings/:id/pay` body `{ method: 'MOBILE_MONEY', operator: 'MTN' | 'ORANGE', phone: '+2376XXXXXXXX' }` or
  `{ method: 'CARD' }`. Answer `{ action: 'CONFIRM_ON_PHONE' }` or `{ action: 'REDIRECT', authorizationUrl }`.
- Asking again with the **same** method while an attempt is under way returns the same answer and starts nothing, so a
  reload, a double click and a retry are all safe.
- **Only the provider settles a payment.** The page never decides that a payment succeeded: it asks
  `POST /bookings/:id/pay/verify` (limit 20 a minute) and reads the booking status.
- Booking states: `PENDING` (unpaid) → `CONFIRMING` (paid, ticket being ordered) → `CONFIRMED` or `FAILED`; also `CANCELLED`
  and `EXPIRED`. `FAILED` means **the payment was received and the airline order failed**.
- After a card payment NotchPay sends the browser to `/payment/return/<bookingId>?...` (B1). Do not read its query
  parameters; trust only `verify`.

## User stories

| Id | Story |
| :--- | :--- |
| P1 | **As a traveller**, I choose how to pay between Mobile Money (MTN or Orange) and card, and the choice that suits most of us, Mobile Money, is already selected. |
| P2 | **As a Mobile Money payer**, I type my number, I am told to validate on my phone, and the page moves on by itself when I do. |
| P3 | **As a card payer**, I am told I will go to the bank page, I go, I come back, and the page tells me where my booking stands. |
| P4 | **As a payer**, I am never left guessing: waiting, slow, refused and unknown outcomes each have their own message and next action. |
| P5 | **As a traveller whose booking is confirmed**, I see my reference, my trip, and download my e-ticket in one click. |
| P6 | **As a traveller on a slow or failed confirmation**, I am told the truth and know what to keep. |
| P7 | **As a traveller**, I can reopen any booking page later (after closing the browser) and see its real state. |
| P8 | **As a traveller who changed my mind**, I can cancel a booking that is still unpaid. |

## Screens

### 1. Payment page `/bookings/[id]/pay`

Same two-column layout as A1 (form left, summary right, summary bar on a phone).

**Guards.** Signed out: replace to login with `next`. Booking not found: `EmptyState` "Cette réservation est introuvable"
with "Voir mes voyages" (`ROUTES.bookings`). Status other than `PENDING`: `router.replace(ROUTES.booking(id))`.
`PENDING` but `expiresAt` passed: the **expired** state: `EmptyState` "Ce tarif a expiré", text "Les tarifs changent vite.
Relancez la recherche.", button "Rechercher à nouveau" to `/flights?origin=…&destination=…&departureDate=…` taken from
`booking.slices[0]`.

**Left column.** Title "Comment souhaitez-vous payer ?" and a radio group of two large selectable cards:

1. **Mobile Money** (selected by default). Opened content: two selectable tiles "MTN MoMo" and "Orange Money", each showing
   its delivered logo (`/logos/mtn-momo.webp`, `/logos/orange-money.webp`) and its name; no operator preselected. Then a phone
   field with a fixed prefix "+237", placeholder "ex. 6 70 00 00 00", digits only, spaces allowed, rule shown as helper text
   "9 chiffres, commençant par 65 à 69", validated with `^6[5-9]\d{7}$` (the API's regex is `^\+2376[5-9]\d{7}$`).
   Helper under it: "Vous recevrez une demande de validation sur ce numéro."
2. **Carte bancaire**. Opened content: icon `CreditCard` and "Vous serez redirigé vers la page de paiement sécurisée de
   NotchPay pour saisir votre carte. Nous ne recevons jamais vos données de carte."

**Primary button:** "Payer 445 400 FCFA" (amount from `booking.total`), `PendingButton`. Under it, a quiet text button
"Annuler cette réservation" (opens a confirmation `Dialog`: "Annuler cette réservation ?", "Cette action est définitive.",
buttons "Garder la réservation" and "Annuler la réservation"; success: toast "Réservation annulée" and `router.push(ROUTES.bookings)`).

**Right column / bar.** Route per slice, dates and times, airline logo, traveller names, total, "Tarif valable jusqu’à 14 h 05".

### 2. Waiting for the phone (state of the same page, `PaymentWaiting`)

Shown after `CONFIRM_ON_PHONE`, replacing the left column. Calm animation (pulsing phone icon, none under reduced motion).
Title "Validez le paiement sur votre téléphone". Text "Une demande a été envoyée au +237 6 70 00 00 00. Validez-la
pour finir. Cette page se met à jour toute seule." and a running timer "En attente depuis 0:42". `role="status"`.

- Every **4000 ms**: `verify`. On `CONFIRMING` or `CONFIRMED`: toast "Paiement reçu" and `router.replace(ROUTES.booking(id))`.
- Button "J’ai validé : vérifier maintenant" (calls `verify` immediately, throttled to one call per 4 s).
- After **3 minutes** without a result: replace the text by "Nous n’avons pas reçu de confirmation." with the buttons
  "Réessayer le paiement" (calls `pay` again: the API answers the same state or starts a new request), "Vérifier maintenant"
  and a text link "Voir ma réservation". Never write that the payment failed: we do not know.
- Stop polling when the tab is hidden, resume when visible. A reload returns to the payment form; pressing "Payer" again resumes
  waiting (the API is idempotent).

### 3. Card return `/payment/return/[bookingId]`

Signed out: login with `next`. Otherwise show `PaymentWaiting` with the title "Nous vérifions votre paiement" (no phone text),
calling `verify` **immediately**, then every 4 s. Terminal or paid status: `router.replace(ROUTES.booking(id))`. After
**90 seconds** without a result: `EmptyState` "Votre paiement est en cours de traitement", text "Retrouvez cette réservation à
tout moment dans Mes voyages.", buttons "Voir ma réservation" (`ROUTES.booking(id)`) and "Mes voyages".

### 4. Booking page `/bookings/[id]` (the source of truth), `useBooking(id, { poll: true })`

One component per state, ≤ 100 lines each. `role="status"` on the status block; when the status changes while the page is open,
announce it and show a toast (to `CONFIRMED`: "Votre billet est prêt").

| Status | What appears |
| :--- | :--- |
| `PENDING`, not expired | Title "Réservation en attente de paiement", the countdown to `expiresAt`, buttons "Payer 445 400 FCFA" (to `ROUTES.payment(id)`) and "Annuler la réservation". |
| `PENDING`, expired, or `EXPIRED` | "Cette réservation a expiré", button "Rechercher à nouveau". |
| `CONFIRMING` | Title "Nous finalisons votre billet", subtle animated dots, "Cette page se met à jour toute seule.", the trip. After 3 minutes watching: add "Cela prend plus de temps que prévu. Vous pouvez quitter cette page : retrouvez cette réservation dans Mes voyages." |
| `CONFIRMED` | Check icon with one calm entrance animation, title "Réservation confirmée". The **reference** (`booking.reference`) in large type with a "Copier" button (toast "Référence copiée"). The trip (`SliceDetails` per slice, `DestinationBanner`), the travellers, the total. "Votre billet vous est envoyé par e-mail." Button "Télécharger le billet (PDF)" (pending state, calls `downloadTicket`; failure toast "Le billet n’est pas encore prêt. Réessayez dans un instant."). Secondary: "Mes voyages", "Nouvelle recherche". |
| `FAILED` | Title "Nous n’avons pas pu émettre votre billet", text "Votre paiement a bien été reçu. Conservez cette référence : 4A5F162D." (the first 8 characters of the booking id, upper case), button "Voir mes voyages". **No promise** of refund, delay or contact: the maintainer has not approved any wording; list this screen's copy under "Open questions". |
| `CANCELLED` | "Réservation annulée le 14 décembre", button "Rechercher un vol". |
| not found (404) | "Cette réservation est introuvable", button "Voir mes voyages". |

Polling (`poll: true`) runs only for `PENDING` and `CONFIRMING`, every 4 s, paused when the tab is hidden.

## Answers to every payment API outcome

| Outcome of `POST /pay` | What the user sees |
| :--- | :--- |
| `REDIRECT` | Button label "Redirection vers NotchPay…", then `window.location.assign(authorizationUrl)`. **Before redirecting** check `new URL(url).protocol === 'https:'` and that the host is `notchpay.co` or a subdomain of it (confirm the real sandbox and live hosts in NotchPay's documentation; if they differ, stop and report). Otherwise show the generic error and do not navigate. |
| `CONFIRM_ON_PHONE` | The waiting screen. |
| 422 `PHONE_REFUSED` | Inline error under the phone field: "Ce numéro n’a pas pu être débité. Vérifiez-le ou essayez l’autre opérateur." Nothing was asked of the payer; the form stays. |
| 409 `ALREADY_PAID` or `NOT_PENDING` | `router.replace(ROUTES.booking(id))`. |
| 409 `OFFER_EXPIRING` | The expired state of screen 1. |
| 409 `OTHER_METHOD_UNDER_WAY` | Notice "Un paiement par {carte | Mobile Money} est déjà en cours." with the button "Vérifier mon paiement" (calls `verify`). |
| 409 `PAYMENT_STARTING` | Toast "Votre paiement se prépare. Réessayez dans un instant." |
| 429 | Toast "Trop de tentatives. Réessayez dans une minute." |
| 502 or network error **on a Mobile Money payment** | **Go to the waiting screen anyway**, with the extra line "Nous n’avons pas pu confirmer l’envoi de la demande. Si vous recevez une demande sur votre téléphone, validez-la : cette page se met à jour toute seule." (the payer may have been asked). |
| 502, 503 or network error on a card payment | `FormAlert` "Le paiement n’a pas pu démarrer. Réessayez dans quelques minutes." Form kept. |

## Files (each ≤ ~100 lines)

`app/bookings/[id]/pay/page.tsx`, `app/bookings/[id]/page.tsx`, `app/payment/return/[bookingId]/page.tsx`;
`app/bookings/[id]/_components/`: `payment-page.tsx`, `payment-method-picker.tsx`, `mobile-money-form.tsx`, `card-notice.tsx`,
`payment-waiting.tsx`, `use-payment-polling.ts`, `booking-summary.tsx`, `cancel-booking-dialog.tsx`, `booking-status.tsx`,
`pending-view.tsx`, `confirming-view.tsx`, `confirmed-view.tsx`, `failed-view.tsx`, `closed-view.tsx`, `copy-reference.tsx`;
`app/bookings/[id]/_lib/`: `short-reference.ts`, `expired-search-url.ts`, `redirect-guard.ts` (the https and host check).

## Acceptance criteria

Evidence: real Duffel test offer, a `PENDING` booking created through the API or A1, NotchPay **sandbox**. Where the sandbox
cannot produce an outcome, stub the HTTP response in the browser's dev tools and **say so in the report** for that criterion.
Screenshots at 375 and 1440 px, light and dark, for ▣.

| Id | Given / When / Then |
| :--- | :--- |
| P1-1 | **Given** a `PENDING` booking **when** I open its payment page **then** Mobile Money is selected, no operator is selected, the phone field shows its prefix, placeholder and rule before I type. ▣ |
| P1-2 | **Given** I press "Payer" with no operator or an invalid number **then** no request leaves, the field shows the French rule, focus goes to it. |
| P1-3 | **Given** a valid Mobile Money form **when** I pay **then** exactly one `POST /pay` is sent (double click included) and the waiting screen shows with my number formatted. ▣ |
| P1-4 | **Given** the waiting screen **then** `verify` is called every 4 s (network panel), never more than 15 times in a minute, and nothing is called while the tab is hidden. |
| P1-5 | **Given** the sandbox confirms the payment **then** within 8 seconds the page goes to `/bookings/<id>` with the toast "Paiement reçu", and the booking ends `CONFIRMED` with the reference shown. ▣ |
| P1-6 | **Given** I reload during the wait **then** the payment form returns, and "Payer" resumes the same wait without a second charge request at the provider. |
| P1-7 | **Given** no result for 3 minutes **then** the "Nous n’avons pas reçu de confirmation" state shows, and the word "échoué" appears nowhere. |
| P1-8 | **Given** a number the provider refuses **then** the inline `PHONE_REFUSED` message shows under the field and the form stays editable. |
| P1-9 | **Given** a 502 on `POST /pay` for Mobile Money (stub it) **then** the waiting screen shows with the extra line. |
| P1-10 | **Given** I choose card **when** I pay **then** I am redirected to an `https` NotchPay host; **given** a stubbed `authorizationUrl` of `http://evil.example` or `javascript:alert(1)` **then** no navigation happens and the generic error shows. |
| P1-11 | **Given** I pay by card in the sandbox and return **then** I land on `/payment/return/<id>`, `verify` runs at once, and I end on the booking page in its true state. ▣ |
| P1-12 | **Given** the return page with nothing settled after 90 s **then** the "en cours de traitement" screen shows with both links. |
| P1-13 | **Given** a `CONFIRMED` booking **then** the page shows the reference, trip, travellers, total, the mail sentence, and "Télécharger le billet (PDF)" saves `billet-XXXXXXXX.pdf`, which opens and shows the booking's data. ▣ |
| P1-14 | **Given** "Copier" **then** the reference is in the clipboard and the toast shows. |
| P1-15 | **Given** a `CONFIRMING` booking **then** the page polls every 4 s, flips to `CONFIRMED` by itself, and fires the toast "Votre billet est prêt". Force the state with a stub if needed. ▣ |
| P1-16 | **Given** `FAILED`, `CANCELLED`, `EXPIRED` and unknown ids **then** each shows its own screen of the table, with no technical text. ▣ |
| P1-17 | **Given** an unpaid booking **when** I cancel through the dialog **then** the booking is `CANCELLED` (`GET /bookings/<id>`), the toast shows and I land on `ROUTES.bookings`; the dialog's "Garder" changes nothing. |
| P1-18 | **Given** a booking of another user **then** the page shows "introuvable" (the API answers 404). |
| P1-19 | **Given** keyboard only **then** the method cards, operator tiles, dialog (focus trapped, `Escape` closes) and every button are usable, and status changes are announced (`role="status"`). |
| P1-20 | **Given** a 375 px screen **then** no horizontal scroll, targets ≥ 44 px, summary bar sticky. |
| P1-21 | `git grep -in "bientôt\|prochainement\|pas encore"` shows nothing in the task's files, and no card number, expiry or CVC field exists anywhere. |

## Decisions already taken (do not reopen)

Mobile Money is preselected; no operator is preselected; no Visa or Mastercard logo (none delivered: do not fetch any; the
card block uses an icon); polling is every 4 s; the reference shown is the airline reference, the short reference (8
characters of the id) is shown only on `FAILED`.

## Do not

Treat a redirect, a 200 from `pay` or a timer as proof of payment. Call `verify` more than every 4 s. Parse NotchPay's query
string. Write any promise about refunds or delays. Add card fields. Touch A1's or T1's files.
