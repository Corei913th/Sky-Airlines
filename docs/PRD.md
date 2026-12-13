# Sky Airlines web app: product requirements (draft, not yet validated)

## Problem

The Next.js app stops at a list of flights. Nobody can choose a flight, book, pay or find a trip again, the pages are mostly empty
space, and the screens that exist do not help the traveller decide.

## Goal

A traveller goes from "I want to fly" to an e-ticket without leaving the site, on a phone first, and can find that trip again.

## Principles

1. **Search first.** The search form is usable without scrolling, on the home page too.
2. **Dense, not empty.** Every screen answers the next question (price, times, stops, what happens next). Forms get a side panel
   with context (trip summary, what the account is for) instead of a lone card on white.
3. **Always a next step.** No dead end: empty, loading and error states each say what happened and offer an action.
4. **Only true claims.** No ratings, partner counts or certifications that cannot be proven.
5. **The price shown is the price paid**, in XAF, fee included.
6. French interface; keyboard and screen-reader usable; light and dark.

Visual direction (proposal): the density and clarity of Google Flights for results, the guided steps of Trip.com for booking, the
existing blue brand with real destination photography instead of placeholder illustrations.

## Journey and screens

| # | Screen | Must have | Done when |
| :-- | :-- | :-- | :-- |
| 1 | Home `/` | Search form above the fold, real photos, destinations that prefill a search, recent searches (local) | A destination click lands on results |
| 2 | Results `/flights` | Sticky editable summary; tabs best / cheapest / fastest with their price; filters (stops, airlines, departure hours, duration, price); both legs of a round trip on each card; expandable itinerary with layovers; skeletons; "show more"; filter drawer on mobile | Every card can be chosen; filters live in the URL |
| 3 | Trip review | Full itinerary per leg, layovers, carrier and operator, price, offer expiry | "Continue" asks to sign in if needed and returns here |
| 4 | Travellers | Saved profiles or new entry, contact email and phone, sticky price summary | A `PENDING` booking exists; a changed price is shown and confirmed |
| 5 | Payment | Mobile money (MTN, Orange; Cameroon numbers) or card (NotchPay redirect), waiting screen for the phone prompt, retry | Success and failure both have a screen |
| 6 | Confirmation | Reference, itinerary, e-ticket download; honest "confirmation in progress" state | The state follows `PENDING → CONFIRMING → CONFIRMED / FAILED` |
| 7 | My trips | Upcoming and past, status, resume payment, download ticket, cancel a pending booking | A booking is reachable after closing the browser |
| 8 | Account | Profile, saved travellers (CRUD), password change | Travellers are reused at step 4 |
| 9 | Sign in / sign up / password | Split layout with context, inline errors, "check your mail" state | Returns to where the user was |

Shell: header that does not wrap between 360 and 1440 px, active link matching the route, footer with working links only.

## What the API allows today

| Need | State |
| :-- | :-- |
| Search, place suggestions | Ready: at most 50 offers, so filtering and sorting happen in the browser |
| Create, read, cancel a booking; pay; e-ticket | Ready |
| Saved travellers | Ready |
| Open a shared or reloaded offer (screen 3) | **Missing** `GET /flights/offers/:id` |
| My trips (screen 7) | **Missing** `GET /bookings` |
| Profile and password change (screen 8) | **Missing** (`/users` is admin only) |
| Baggage and refund conditions before buying | **Missing** from the offer contract: do not show them until it has them |
| Newsletter, contact form | **No route**: remove them or decide to build one |

## Out of scope

Seat and baggage purchase, order changes and refunds, Google sign-in, admin screens, hotels.

## Delivery order

Each slice is usable on its own and is checked in the browser at 375 and 1440 px, with its empty, loading and error states.

1. Shell, design tokens, states
2. Results
3. Trip review (+ offer route)
4. Travellers
5. Payment and confirmation
6. My trips (+ list route)
7. Account (+ profile routes)
8. Home and sign-in pages

## Open decisions

- Visual direction above, or other reference sites?
- Is a destination photo set available, or should free-licence ones be chosen?
