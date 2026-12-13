# Visual redesign, then traveller entry (to validate before any code)

References: the two mock-ups in `docs/templates/` and skyscanner.net (home and DLA → Paris results, seen on 2026-12-13).

## 1. What is wrong today

- The hero illustration (drawn plane) looks machine-made.
- Screens are text on white: no photo, no airline logo, few icons, no visual hierarchy.
- The home page shows claims we cannot prove (partner count, Trustpilot score, PCI-DSS).

## 2. Design direction

| Take | From |
| :-- | :-- |
| Pale blue-grey page, white cards with soft shadows, generous radius | mock-up 1 |
| Hero: headline left, mosaic of 4 real photos right, search bar overlapping both | mock-up 1 |
| Round photo shortcuts (beach, city, culture, adventure), destination carousel with photo and price | mock-ups 1 and 2 |
| Trust block (icon + sentence) beside a large photo, dark navy footer with icons | mock-up 1 |
| Airline logo on every leg, route line with a dot per stop, navy "Select" button | Skyscanner |
| Previous / next day around the dates, "nearby airports" and "direct only" on the search | Skyscanner |

Kept: the hero headline with its coloured words and hand-drawn underline. Blue stays the brand colour.
Not copied: invented figures, discounts, ratings or testimonials.

**Assets.** Airline logos come from Duffel (`logo_symbol_url` on each airline, to add to the offer contract). Destination and
hero photos: free-licence photos from Unsplash, stored in `frontend/public/destinations/`, credited.
**Icons.** Every fact gets one: departure, arrival, duration, stops, cabin, aircraft, travellers, price, expiry.

## 3. Redesign stories

**D1. As a visitor, the home page makes me want to leave.**
Given the home page, then I see real photos, search from the first screen at 375 and 1440 px, and a destination card fills the
search with that destination. No drawn plane, no unproven claim.

**D2. As a traveller comparing flights, I recognise airlines at a glance.**
Each leg shows the airline's logo (initials if none), times, a route line with stop dots and codes, "+1" when arriving later.
The destination photo heads the results. I can move one day earlier or later without reopening the form.

**D3. As a traveller checking my choice, I understand the trip without reading paragraphs.**
A vertical timeline with logo per segment, layover blocks with their duration, a price card with the destination photo.

**D4. As a user signing in, the page does not feel empty.**
Photo on one half with what the account gives me, form on the other; on a phone, the form first.

## 4. Traveller entry stories (next slice)

**T1.** As a signed-in traveller, I get one card per person of my search (adult, child with age, infant), so I never guess how
many to fill in. *Needs the offer route to return passenger types.*
**T2.** I pick a saved traveller and the card fills itself; an incomplete profile asks only for what is missing
(title, gender, date of birth).
**T3.** I type a new traveller with the rules shown before the error (letters only, 20 characters) and can save them.
**T4.** Contact email is prefilled; the phone has a country selector with flags, Cameroon by default.
**T5.** The trip summary stays visible (right column on desktop, collapsible bar on a phone).
**T6.** If the price changed, I see old and new price and accept or go back. Nothing is booked without my agreement.
**T7.** If the offer expired, one button runs the same search again.
**T8.** If the flight requires a passport, I am told on the review page, before typing anything (the API cannot book it yet).
**T9.** If I already have a pending booking for this offer, I am taken back to it.

Done when: each story is checked in the browser at 375 and 1440 px, light and dark, with a real Duffel test offer.

## 5. Order

1. D2 and D3 (logos, icons, timeline): the screens that decide a purchase.
2. D1 (home) and D4 (sign-in).
3. T1 to T9.

## Not included

Favourites, price alerts, hotels and cars, CO₂ estimate, map exploration.

## Cross-cutting rules (maintainer, 2026-12-13)

- Adjust the current design, do not redo it; borrow motion, effects and journeys from the references.
- The interface speaks: a notification or alert answers every action, in plain French, never a technical error.
- Fast and reactive, with fluid, calm animations (respect `prefers-reduced-motion`).
- Every journey takes as few steps as possible.
