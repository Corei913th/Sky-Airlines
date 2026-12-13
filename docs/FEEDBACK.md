# Maintainer feedback backlog

Every reproach is a task. Add it here as soon as it is made; tick it only once seen working in the browser.

## Product

- [ ] Home page as full as the mock-ups in `docs/templates/`: hero mosaic and search, round categories, destination
  carousel, trust block beside a large photo, closing sections, navy footer with icons.
- [ ] No AI-looking pictures: real photos only (home and auth pages).
- [ ] Every form field has a placeholder example (auth and search built, not all seen; later travellers and payment).
- [ ] Results show airport / destination pictures, not only text.
- [x] Airline logos and icons on flight results.
- [x] Login and signup in two columns, with a speaking picture and warm text.
- [ ] Notifications and alerts answer every action; no technical error ever (built, not all seen).
- [ ] Fluid, calm animations (built, not all seen).
- [ ] Shortest possible journeys (check on traveller entry and payment).

## Way of working

- Write the user story and what will appear on screen before building a feature.
- Do not ship the minimum: match the references, then go further.
- Delegate to subagents with distinct roles without being asked again.
- Never wait on a slow command: run it in the background and do something else.
- [ ] Immersion and motion in the current clean design styles, on every screen.
- [ ] No placeholder or apologetic sentences on screen ("contact details are not published yet" and the like).
- [ ] Image prompts for Gemini (`docs/image-prompts.md`) instead of fetching pictures: generate and drop them in.

Also: save tokens. No bulky tasks for nothing, no image hunting, short reports.
- [ ] No "AI-made" feature boxes (FCFA / 48 h / PDF tiles, icon + sentence lists): show recognisable pictures and
  brand logos (Mobile Money, cards) and things that look human.
- [ ] Very fun, pleasant design; icons stay blue.
- [ ] The landing page is white from top to bottom: vary the backgrounds between sections.
- Propose the design and wait for approval before building it.
- [ ] Popular destinations and categories are hardcoded: say so and propose real data.
- [ ] "Search" shows no pending state while working.
- [ ] Messages at the top are barely visible.
- [ ] Dev console: hydration warning on the airport field (`components/airport-combobox.tsx`, generated id differs).
- [x] Clouds, yellow and navy backgrounds rejected: previous landing page restored (rejected one kept in `git stash`).
- [x] Traveller and cabin panel opens downward, readable in dark theme.
- [ ] Flight page proposes destinations under the search (spec in `docs/specs/2026-12-flight-search-page.md`, to validate).
- [ ] Every screen has acceptance criteria before it is built.
- [x] Payment logos next to line icons break the visual unity: removed, original icons kept (files stay in `frontend/public/logos/`).
- [x] Footer: the "FCFA / Mobile Money / e-mail / reminders" strip must go.
- [x] Search fields: placeholders must look like placeholders (grey, with an example), not like values.
- [x] Search fields: the hover colour is barely visible.
- [x] Hero: the search form must not cover the photos.
- [x] The traveller reviews section of the mock-up was dropped: bring it back.
- [ ] Replace the three sample reviews with real ones before going live.
- [x] Sign-in pages show no footer.
- [ ] Flight search card: not a solid blue block on a white page.
- [x] Flight page and airport field propose destinations.
- [x] Calendar was in English: now French.
- [x] Destination carousel: drag to swipe, no visible scrollbar.
- [x] No "sample review" label on screen.
- [ ] Flights page: header and search form are one section with the same background.
- [ ] The bright blue is too glaring: the navy becomes the primary colour, hovers and dark mode included.
- [ ] Buttons on photos or navy must stay clearly visible (white).
- [x] Flight results: 10 offers per page.
- [x] Flight results: next page button at the top, on the line with the number of flights.
- [x] Theme button: one click switches light/dark, the icon follows the theme.
