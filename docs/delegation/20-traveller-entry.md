# A1: travellers step and booking creation (Wave 1)

**Owner role:** frontend engineer. **Needs:** F1, B1, B2 merged. **Owns:** `frontend/app/flights/offers/[id]/**`.
**Hands off to:** P1 (the payment page), through `ROUTES.payment(booking.id)`.

## Goal

A signed-in traveller goes from the offer review page to a `PENDING` booking in one page, typing only what the airline
needs, with every problem explained before or at the moment it happens.

## Out of scope

Payment, seat and baggage choice, passports and identity documents (the API refuses those offers), booking without an
account, promo codes, editing a booking afterwards, saving the contact phone. A "coming soon" screen of any kind.

## Reading list

`app/flights/offers/[id]/_components/offer-review.tsx` and `price-panel.tsx` (you modify the second),
`components/flight/*` (moved by F1), `components/traveller/traveller-fields.tsx` (F1), `hooks/queries/bookings/use-create-booking.ts`
and `passengers/use-passengers.ts` (F1), `docs/delegation/11-api-additions.md` (the error codes), `app/auth/login/_lib/return-path.ts`.

## User stories

| Id | Story |
| :--- | :--- |
| S0 | **As a signed-in traveller on the offer page**, one button takes me to the travellers step. **As a signed-out one**, I sign in and come back to the travellers step, not to the page I left. |
| S1 | **As a traveller**, I get exactly one card per person of my search (adult, child with age, baby), in that order, so I never guess how many to fill in. |
| S2 | **As a traveller with saved travellers**, I pick one in a list and the card fills itself; if the profile lacks a date of birth, sex or civility, the card asks only for what is missing. |
| S3 | **As a traveller typing a new person**, the rules are shown before I make a mistake, and I can keep that person for next time. |
| S4 | **As a traveller**, my e-mail is already filled in and my phone number has a country selector with flags, Cameroon first. |
| S5 | **As a traveller**, I always see my trip and total price next to the form (right column on a computer, collapsible bar on a phone). |
| S6 | **As a traveller whose price changed**, I see the old and the new price and decide; nothing is booked without my agreement. |
| S7 | **As a traveller whose offer expired**, one button reruns the same search. |
| S8 | **As a traveller choosing a flight that needs a passport**, I am told before typing anything. |
| S9 | **As a traveller who already started this booking**, I land on it instead of meeting an error. |

## The screen

Route `ROUTES.travellers(offerId)` = `/flights/offers/[id]/travellers`. Two columns from 1024 px (form left, summary right,
sticky at `top-24`), one column below.

### Left column, top to bottom

1. Back link "← Retour au vol" to `ROUTES.offer(id)`.
2. Title "Qui voyage ?" and one line: "Saisissez les voyageurs exactement comme sur leur pièce d’identité."
3. **One card per passenger slot** of `offer.passengers`, adults first then children and babies by decreasing age.
   A card is a `fieldset` with a `legend`: "Voyageur 1 · Adulte", "Voyageur 3 · Enfant, 7 ans", "Voyageur 4 · Bébé, 1 an"
   (age 0: "moins d’un an"). Inside:
   - a `Select` "Voyageur enregistré" (placeholder "Choisir un voyageur enregistré"), shown only if the user has saved
     profiles. Options: each profile as "Prénom Nom", plus "Nouveau voyageur". A profile already used in another card is
     not offered. A profile whose age does not fit this slot is disabled with the text "Âge incompatible";
   - `TravellerFields` (`components/traveller/`; it validates itself in French, never add a resolver for its fields). With a saved profile chosen: fields it already holds are shown as read-only text with a "Modifier"
     button that unlocks them for this booking only; fields it lacks are editable and marked "À compléter";
   - for a new person: a checkbox "Enregistrer ce voyageur pour mes prochaines réservations", **unchecked** by default.
4. Card "Contact" (the airline and we write here): e-mail (prefilled with the account's, editable, placeholder
   "ex. marie@exemple.com"), phone (placeholder "ex. 6 77 12 34 56") with a country selector.
5. A single primary button "Continuer vers le paiement" (full width on a phone).

### Right column

`TripSummary`: destination photo banner (existing `DestinationBanner`), airline logo and name, for each slice
`Douala → Paris`, date and times, number of stops, cabin; the number of travellers; the total (`formatMoney`) with
"Frais inclus"; "Tarif valable jusqu’à 14 h 05". On a phone it is a sticky bar under the header reading
"Votre voyage · 445 400 FCFA" with a chevron that expands the same content.

## Rules

### Age rule (the API enforces it; the form must enforce it first)

Counted on the departure date of the **last** slice (`offer.slices.at(-1).departingAt`, the first 10 characters):

- an **adult** slot takes a traveller of **18 or more**;
- a **child or baby** slot takes a traveller of **exactly** the age the search used (`slot.age`).

Implement `ageOn(dateOfBirth, date)` in `_lib/age-on.ts` (same arithmetic as `api/src/modules/bookings/application/age-on.ts`).
Messages: adult "Un adulte doit avoir 18 ans ou plus le jour du vol." Child or baby: "Cette personne doit avoir exactement
7 ans le jour du vol (le 26 décembre) : vérifiez la date de naissance."
The date of birth field's calendar starts on a plausible year for the slot (child: the year that gives the slot's age).

### Phone rule

Output is E.164 `+<dial><national number>`. The user types the national number only; spaces, dots and dashes are ignored;
**one** leading `0` is dropped. The result must match `PHONE_REGEX` of the contracts. Country list in `_lib/countries.ts`:
Cameroun (+237, default and first), then France, Belgique, Suisse, Canada, États-Unis, Royaume-Uni, Allemagne, Italie, Espagne,
Pays-Bas, Sénégal, Côte d’Ivoire, Gabon, Congo, RD Congo, Tchad, Centrafrique, Guinée équatoriale, Nigeria, Ghana, Bénin, Togo,
Burkina Faso, Mali, Niger, Maroc, Algérie, Tunisie, Égypte, Turquie, Émirats arabes unis, Qatar. Names via
`Intl.DisplayNames('fr')`. The selector is a searchable list (`Command` in a `Popover`) showing flag, name and dial code.
**Flags are SVG** from the package `country-flag-icons` (pinned): the only dependency this task may add (emoji flags
render as letters on Windows).

### Submit

1. Validate the whole form. On failure: toast "Certains champs sont à corriger", focus the **first** invalid field, scroll it
   under the sticky header, show inline messages. No request is sent.
2. `POST /bookings` with `offerId`, `expectedTotal = offer.total`, `contact`, `passengers` (each `{ profileId }` for an
   untouched saved profile, otherwise the full traveller object). The button is `PendingButton` ("Réservation en cours…"),
   and the whole form is inert while pending.
3. On success: `router.push(ROUTES.payment(booking.id))`. In the background, create a profile for every new traveller whose
   box was checked (`Promise.allSettled`, failures silent, and if the user already has 20 profiles skip silently).

### Answers to every API outcome

| Outcome | What the user sees |
| :--- | :--- |
| 409 `PRICE_CHANGED` (`data.total`) | A notice above the button: "Le prix a changé : 445 400 FCFA → 452 000 FCFA", with two buttons "Accepter 452 000 FCFA" (updates the summary, resubmits **once**, keeps everything typed) and "Retour aux résultats". Never accepted automatically. |
| 201 with a booking you already held (same id as an earlier one, `createdAt` older than this submit) | Toast "Vous aviez déjà commencé cette réservation : la voici.", then payment as usual. |
| 410 `OFFER_GONE` | The page becomes an `EmptyState`: "Ce tarif n’est plus disponible", button "Relancer la recherche" to the search URL rebuilt from the offer (below). |
| 422 `IDENTITY_DOCUMENTS_REQUIRED` | The S8 screen below. |
| 422 `TRAVELLERS_MISMATCH` | `FormAlert` "Les voyageurs ne correspondent pas à cette offre : vérifiez les dates de naissance." |
| 429 | Toast "Trop de tentatives. Réessayez dans une minute." The button is usable again. |
| network, 5xx, anything else | `FormAlert` "La réservation n’a pas pu être créée. Vos informations sont conservées, réessayez." |

### S8 screen (also shown **on load** when `offer.identityDocumentsRequired` is true)

`EmptyState`, icon `IdCard`, title "Ce vol demande une pièce d’identité", description "Nous ne pouvons pas encore le
réserver en ligne. Choisissez un autre vol.", primary button "Voir d’autres vols" to the rebuilt search URL. No form is rendered.

### Search URL rebuilt from an offer (`_lib/search-url.ts`)

`/flights?origin=<slices[0].origin>&destination=<slices[0].destination>&departureDate=<slices[0] date>`, plus
`returnDate=<slices[1] date>` when there is a second slice, `adults=<count of adult slots>`,
`childAges=<ages of the other slots, comma separated>`, `cabinClass=<segments[0].cabinClass ?? economy>`.

### The review page button (S0)

In `price-panel.tsx` replace the disabled "Saisie des voyageurs bientôt disponible" button:

- signed in: a link-button "Continuer" (icon `ArrowRight`) to `ROUTES.travellers(offer.id)`;
- signed out: the existing "Se connecter pour continuer" link, with `next` set to `ROUTES.travellers(offer.id)`.

### Guards and loading

Signed out on the travellers route: replace to `ROUTES.login?next=<this path>`. While the session is being restored, show
the skeleton of the page, never a flash of the form or of a redirect. While the offer loads: skeleton of both columns.
Offer not found or failed on load: `EmptyState` "Cette offre n’est plus disponible" with "Retour aux résultats".

## Files (each ≤ ~100 lines)

`travellers/page.tsx`; `travellers/_components/`: `traveller-entry.tsx` (state and guards), `traveller-card.tsx`,
`contact-fields.tsx`, `phone-field.tsx`, `trip-summary.tsx`, `price-changed-notice.tsx`; `travellers/_lib/`: `age-on.ts`,
`booking-form.ts` (form type, resolver, mapping to `CreateBookingDto`), `countries.ts`, `search-url.ts`, `slot-label.ts`.
Modified: `_components/price-panel.tsx`. No other file.

## Acceptance criteria

Evidence for all of them: a real Duffel **test** offer from a search of **2 adults and 1 child aged 7**, DLA → CDG, at least
5 days ahead, plus a one-adult search. Screenshot at 375 and 1440 px, light and dark, for every criterion marked ▣.

| Id | Given / When / Then |
| :--- | :--- |
| A1-1 | **Given** the 2+1 offer **when** I open the travellers step **then** I see exactly 3 cards titled "Voyageur 1 · Adulte", "Voyageur 2 · Adulte", "Voyageur 3 · Enfant, 7 ans", in that order. ▣ |
| A1-2 | **Given** a signed-out visitor on the offer page **when** I click "Se connecter pour continuer" and sign in **then** I land on the travellers step of the same offer. |
| A1-3 | **Given** I am signed in **when** I load the travellers step by typing its URL **then** the skeleton shows, then the form, with no redirect flash. **Given** I am signed out **then** I am sent to the login page with `next` set. |
| A1-4 | **Given** I submit an empty form **then** no request leaves (network panel shows none), a toast appears, the first invalid field has focus, every invalid field shows a French message, and no message contains "IATA", "required" or any English. ▣ |
| A1-5 | **Given** I type a first name of 21 characters or with a digit **then** the field shows the rule message; the rule is also visible as helper text **before** I type. |
| A1-6 | **Given** the child card **when** I enter a date of birth that makes the child 8 on the departure date **then** the message "Cette personne doit avoir exactement 7 ans…" shows and submit is blocked. **Given** an adult card with a date that makes the person 17 **then** the adult message shows. |
| A1-7 | **Given** saved travellers exist **when** I pick one in the first card **then** the card fills, shows the values read-only with "Modifier", and that profile is not offered in the other cards. **Given** a profile without date of birth **then** only the missing fields are editable and marked "À compléter". |
| A1-8 | **Given** a saved profile whose age does not fit the child slot **then** it appears disabled with "Âge incompatible" in that card's list. |
| A1-9 | **Given** I open the page **then** the e-mail is prefilled with my account's and editable, the phone country is Cameroun with its flag (an SVG, visible on Windows), and typing `0677123456` with France selected produces the value `+33677123456` in the request body. |
| A1-10 | **Given** a valid form **when** I submit **then** the button shows its pending label and the form is inert, exactly one `POST /bookings` is sent even if I double-click, and I land on `/bookings/<id>/pay` with that booking in `PENDING`. ▣ |
| A1-11 | **Given** the box "Enregistrer ce voyageur…" checked on a new traveller **when** the booking succeeds **then** `GET /passengers` returns that traveller afterwards; unchecked, it does not. |
| A1-12 | **Given** the price changed between review and submit (simulate by changing `expectedTotal` in dev tools, or with a stubbed 409) **then** the notice shows both prices, nothing was booked, "Accepter" books at the new price in one click with my data intact, "Retour aux résultats" leaves without booking. ▣ |
| A1-13 | **Given** I submit twice for the same offer **then** the second attempt lands on the same booking's payment page (same id) with the toast of S9, and `GET /bookings` lists one booking for that offer. |
| A1-14 | **Given** an offer that expired (open a stale offer URL) **then** the "Ce tarif n’est plus disponible" state shows with a working "Relancer la recherche" that opens the same search. ▣ |
| A1-15 | **Given** an offer with `identityDocumentsRequired: true` (stub the response if no real one is found, and say so in the report) **then** the S8 screen shows and no form is rendered. ▣ |
| A1-16 | **Given** the API is stopped **when** I submit **then** a French `FormAlert` appears, my typed data is kept, and a retry works once the API is back. |
| A1-17 | **Given** a 375 px screen **then** there is no horizontal scroll, all targets are at least 44 px high, the summary bar sticks under the header and expands, and the primary button is reachable without covering a field. ▣ |
| A1-18 | **Given** keyboard only **then** every control is reachable in a logical order, the country list opens and selects with the keyboard, and focus is visible. |
| A1-19 | **Given** the review page **then** the disabled "bientôt disponible" button is gone, replaced as in S0. |
| A1-20 | No text containing "bientôt", "prochainement" or "pas encore" exists in any file of the task (`git grep -in` shows none). |

## Decisions already taken (do not reopen)

The save-traveller box is unchecked by default (privacy); the form keeps its data in memory only (nothing in storage or URL);
flags come from `country-flag-icons`.

## Do not

Persist personal data in the browser storage or the URL; auto-accept a new price; add fields the API does not take; touch
the payment page; add a state library; restyle the review page beyond the button.
