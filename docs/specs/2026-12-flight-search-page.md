# Flight search page (`/flights` before a search) — to validate before any code

## User story

As a traveller who does not yet know exactly where to go, when I open the flight page I want ideas under the search,
so that I start a search in one click instead of facing an empty page.

## What appears, top to bottom

1. The current search card ("Où allez-vous ?"), unchanged.
2. "Vos dernières recherches": up to 3 chips (route and dates), kept on this device only. Hidden when there are none.
3. "Destinations depuis Douala": a grid of photo cards (city, country). The departure city of the form drives the title.
4. Nothing else: no new colours, no new decoration; the current design stays.

## Acceptance criteria

- [ ] At 1440 px the first row of cards is visible without scrolling; at 375 px its top is.
- [ ] A click on a card fills "Vers", keeps every other field, brings the form into view and opens the date field.
- [ ] No card for the departure city itself.
- [ ] A click on a recent search runs it at once; past dates are not offered.
- [ ] Once results are shown, ideas and chips are hidden.
- [ ] A missing photo shows a neutral block with the city name, never a broken image.
- [ ] No price, rating or "popular" wording without real data behind it.
- [ ] Keyboard reaches every card; light and dark both readable.

## Open decision

Where the destination list lives: in the front (quick, hardcoded) or served by the API (editable, can carry real prices).
