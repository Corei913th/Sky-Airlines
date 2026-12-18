# A2 and R1: travellers step v2 and "resume my booking" (replaces the layout of A1)

Two agents, disjoint files. Read `00-master-brief.md`, `01-conventions.md`, then this file. The A1 code exists and works
(booking creation, errors, age rules, saved travellers): **keep its logic, rework the experience**. Every UX choice below is
justified; if you disagree with one, say why in the report instead of silently doing otherwise.

## R1: resume an unfinished booking (owns: `frontend/components/resume-booking/**`, and its use in `app/page.tsx`-level home sections and `app/flights/page.tsx` only as one added line each)

**Story.** As a signed-in traveller who started a booking and left, I am offered to continue it the moment I come back, on the
pages I land on first, so I never start again.
**Why.** A `PENDING` booking already exists on the server (it holds the price until `expiresAt`): the only missing piece is
telling the user. A banner on the entry pages beats burying it in "Mes voyages".

Spec: component `ResumeBookingBanner` using `useBookings` (only when connected): picks the newest `PENDING` booking whose
`expiresAt` is null or in the future. Shows: route (`Douala → Paris`), date, total, "Tarif valable encore 12 min" (live every
30 s, not every second), button "Reprendre le paiement" with a `ArrowRight` icon (to `ROUTES.payment(id)`), and a quiet
"Ignorer" (hidden for this browser session, `sessionStorage`, key = booking id). Placed at the top of the home page and of
`/flights`, under the header, full width, theme tokens (works in dark), calm entrance animation (none under reduced motion).
No banner while loading or when nothing qualifies (no layout jump: reserve nothing).
Criteria: R1-1 appears for a real pending booking and links to its payment page; R1-2 absent when signed out, when the booking
is paid/cancelled/expired, and after "Ignorer"; R1-3 the countdown updates every 30 s and the banner disappears when it reaches
zero; R1-4 375 px and 1440 px, light and dark; R1-5 keyboard + `role="region"` with an accessible name; R1-6 tsc + lint clean.

## A2: travellers step v2 (owns: `frontend/app/flights/offers/[id]/travellers/**`, `frontend/components/traveller/**`)

### Layout (use the whole page; justification: the page was a narrow column with empty margins)
- Container `max-w-7xl`. Two columns from `lg`: form on the left (about 60 %), **rich summary on the right** (about 40 %, sticky).
- A small step indicator at the top: **1 Voyageurs · 2 Paiement · 3 Billet** (step 1 active). Why: tells the user where they are.
- Sections are cards with a numbered header badge: "1 Voyageurs", "2 Contact". Stronger card contrast (border + soft shadow,
  `bg-card` on a faintly tinted page background) and clear titles: the page must not look pale.

### Passengers (justification: stacking N forms does not scale to 10 people)
- **Accordion, one passenger open at a time.** Each passenger is a row: avatar-style number, name (or "Voyageur 2 · Adulte"),
  badge **"À compléter"** or **"✓ Complété"**, and age info for children. Open row = the form. A completed row collapses to a
  one-line summary with "Modifier". "Continuer" inside a row validates it and opens the next incomplete one.
- A progress line above: **"2 voyageurs sur 4 complétés"**.
- Row for passenger 1 (an adult) offers **"Je voyage : utiliser mes informations"** (button), which fills first and last name
  from the signed-in account (`useAuthContext().user`); other fields stay to fill. Why: the account holder is almost always
  passenger 1.
- Saved travellers stay available in the same row ("Voyageur enregistré" select).
- Fields in **two columns** from `sm`: (Civilité | Sexe), (Prénom | Nom), (Date de naissance, full width with its calendar).
  Contact: (E-mail | Téléphone) on one row from `md`.

### Date of birth (answer to "why not a calendar")
Keep the three numeric boxes (fastest to type for dates decades back, numeric keypad on a phone) **and add a calendar button**
that opens the existing `components/ui/calendar.tsx` in a `Popover` with year and month dropdowns (`captionLayout="dropdown"`,
range 1900 to today, starting on a plausible year for the slot's age). Both stay in sync; the value stays `YYYY-MM-DD`.
Check the primitive supports dropdown captions; if not, say so and keep the boxes with a note.

### Rich trip summary (right column; justification: it was a tiny frame, the user must see what he is buying)
Use the existing `DestinationBanner` at a bigger height, the airline logo and name, then for **each slice**: origin and
destination with city + airport code, departure and arrival time and date, duration, stops (with layover airport when present),
cabin class, and baggage if the offer data has it. Below: number and type of travellers, **total price large**, "Frais inclus",
"Tarif valable jusqu'à 14 h 05". On a phone it is the collapsible sticky bar of A1 (keep). Only show data the offer really holds.

### Primary button
"Continuer vers le paiement" **with an `ArrowRight` icon on the right**, large (`h-12`), full width in the form column, prominent
primary colour, hover and pressed states, `PendingButton` pending label kept.

### Draft kept (answer to "the user loses what he typed")
Persist the form (travellers, contact, selected profiles, "save traveller" boxes) in `sessionStorage`, key
`booking-draft:<offerId>`, written debounced (500 ms) on change, restored on return with a small notice
"Nous avons conservé votre saisie." + "Effacer". Cleared after a successful booking and on logout. **This reverses the earlier
"memory only" decision, on purpose:** losing a 4-person form on a refresh is worse; `sessionStorage` dies with the tab and is
never shared. Never store anything else.

### Seat selection
**Out of scope for this task and not buildable on the front alone**: the API has no seat map route, and a seat changes the
price and the Duffel order. Do not fake it; do not add a placeholder. It is specified as a separate feature (see below).

### A2 acceptance criteria
A2-1 With 4 passengers the page shows an accordion with one open form, the progress line, and each completed row collapsed.
A2-2 "Utiliser mes informations" fills passenger 1's names from the account. A2-3 Pairs of fields share a row from `sm`/`md`;
no field takes a full row without need (screenshot 1440 px). A2-4 The calendar button opens a picker with year/month dropdowns
and writes the same value as the boxes. A2-5 The summary shows per slice cities, codes, times, duration, stops, cabin, plus
the large total, at 1440 px and in the phone bar. A2-6 The primary button has the arrow icon and reads well in light and dark.
A2-7 Reload the page with a half-filled form: it comes back with the notice; after a successful booking and after logout the
draft is gone (check `sessionStorage`). A2-8 All A1 criteria still hold (booking creation, errors, age rules, 10 passengers).
A2-9 Files <= 100 lines, named regex/number literals with a one-line comment, Readonly props, no new dependency, tsc + lint clean.
A2-10 Screenshots are not possible for you: list what must be seen in a browser.

## S1 (not started): seat selection, needs the maintainer's decision
Needs: `GET /flights/offers/:id/seats` (Duffel seat maps), seat choice carried in `POST /bookings` (services), price recomputed with
the fee, an order that includes the services, payment of the new total. This touches money: it is a feature of its own with its
own user story and ADR, written after the maintainer confirms he wants it now and whether seats may cost extra.
