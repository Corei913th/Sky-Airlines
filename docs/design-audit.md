# Design audit against `docs/design-scale.md`

Status: `fix` = corrected in this branch, `ok` = checked and kept (reason given), `deferred` = the file has maintainer edits pending.
Primitive rows fix many call sites at once. Paths are relative to `frontend/app` or `frontend/components`.

## Titles

| File:line | Role | Found | Scale | Status |
| :-- | :-- | :-- | :-- | :-- |
| `app/bookings/[id]/_components/payment-page.tsx:37` | page h1 | bare `h1 mb-4 text-2xl` | PageHeader | deferred (maintainer edits pending) |
| `app/bookings/[id]/_components/pending-view.tsx:42` | outcome h1 | `text-2xl` | `text-2xl sm:text-3xl` | fix |
| `app/bookings/[id]/_components/confirming-view.tsx:26` | outcome h1 | `text-2xl` | `text-2xl sm:text-3xl` | fix |
| `app/bookings/[id]/_components/outcome-block.tsx:36` (closed, failed, cancelled views) | outcome h1 | `text-2xl` | `text-2xl sm:text-3xl` | fix |
| `app/bookings/[id]/_components/confirmed-hero.tsx:20` | outcome h1 | `text-3xl` | `text-2xl sm:text-3xl` | fix |
| `app/flights/offers/[id]/_components/offer-review.tsx:53` | page h1 | bare `h1 text-2xl` | PageHeader | fix |
| `app/flights/offers/[id]/travellers/_components/form-header.tsx:15` | page h1 | `text-3xl` | PageHeader | deferred (maintainer edits pending) |
| `app/flights/_components/destination-ideas.tsx:10` | section title of the ideas | `h2 text-2xl` | h2; the page h1 is a permanent `sr-only` in `flight-search-page.tsx` | fix |
| `app/auth/{login,signup,forgot-password}`, `app/set-password` (`CardTitle`) | page title | a `div`, `text-2xl font-medium` | h1, `text-2xl font-bold sm:text-3xl` | fix (`auth-layout.tsx:19`, 4 forms) |
| `app/flights/offers/[id]/travellers/_components/section-card.tsx:24` | section h2 | `text-lg font-bold` | `text-lg font-semibold` | fix |
| `components/layout/footer-column.tsx:11` | section h2 | `text-lg font-bold` | `text-lg font-semibold` | fix |
| `app/bookings/[id]/_components/pending-view.tsx:50` | price | `text-3xl` | `text-2xl font-bold` | fix |
| `app/bookings/[id]/_components/booking-summary.tsx:50` | price | `text-3xl` | `text-2xl font-bold` | fix |
| `app/flights/offers/[id]/_components/price-panel.tsx:19` | price | `text-3xl` | `text-2xl font-bold` | fix |
| `app/flights/offers/[id]/travellers/_components/summary-body.tsx:44` | price | `text-4xl` | `text-2xl font-bold` | fix |
| `app/flights/offers/[id]/_components/mobile-action-bar.tsx:10` | price in a sticky bar | `text-xl` | space-bound | ok (sticky bar) |
| `app/_components/*`, `auth-layout.tsx:33` aside, `app/not-found.tsx` | marketing titles | `text-3xl sm:text-4xl` | exception | ok (marketing) |

## Controls

| File:line | Role | Found | Scale | Status |
| :-- | :-- | :-- | :-- | :-- |
| `components/ui/input.tsx:11` | Input | `h-8`, `px-2.5` | `h-12 px-3` | fix (primitive) |
| `components/ui/select.tsx:46` | SelectTrigger | `data-[size=default]:h-8 text-sm` | `h-12 text-base` | fix (primitive) |
| `components/ui/badge.tsx:8` | Badge | `h-5 text-xs` | `h-6 text-sm font-semibold` | fix (primitive) |
| `components/traveller/name-field.tsx:28` | input | `h-11` | `h-12` (primitive) | fix |
| `components/traveller/title-select.tsx:30` | select | `h-11` | `h-12` (primitive) | fix |
| `components/traveller/gender-field.tsx:21` | toggle buttons | `h-11` | `h-12` | fix |
| `components/traveller/birth-date-field.tsx:59` | 3 inputs | `h-11` | `h-12` | fix |
| `components/traveller/birth-calendar.tsx:35` | icon button | `size-11` next to `h-12` inputs | `size-12` | fix |
| `app/flights/offers/[id]/travellers/_components/phone-field.tsx:57,94` | country button, input | `h-11` | `h-12` | fix |
| `app/flights/offers/[id]/travellers/_components/contact-fields.tsx:43` | input | `h-11` | `h-12` | fix |
| `app/flights/offers/[id]/travellers/_components/saved-traveller-select.tsx:49` | select | `h-11` | `h-12` | fix |
| `.../travellers/_components/{use-my-info-button:25,saved-traveller-values:32,traveller-card:80,price-changed-notice:30,35,documents-required:13,draft-notice:10,offer-gone:13,traveller-entry:53,56}.tsx` | buttons | `h-11` | `h-12` | fix (10 call sites) |
| `app/profile/_components/identity-name-fields.tsx:35`, `password-input.tsx:17` | input overrides | `h-12` | primitive | fix (redundant class removed) |
| `app/auth/_components/auth-layout.tsx:19` | `[&_input]:h-12` forced from the parent | hack | primitive | fix (input part removed) |
| `components/passenger-selector.tsx:127` | child age `<input>` | `h-8 w-16 text-sm` | `h-12 w-20 text-base` | fix |
| `components/passenger-selector.tsx:95,108,124` | plus, minus, remove icon buttons | `size-7` (28 px) | `size-11` | fix |
| `components/{date-field,airport-combobox,passenger-selector}.tsx` | search band cells | one shared `px-6 py-5`, `text-lg`, icon 16 px | hero band exception | ok (the three cells are identical) |
| `app/flights/_components/trip-type-select.tsx:18` | select | `h-11 rounded-lg border-2` | `h-12` (primitive) | fix |
| `app/flights/_components/search-submit-bar.tsx:10` | submit | `h-12 lg:h-14`, `rounded-xl` | `h-12 rounded-lg` | fix |
| `app/_components/hero-search.tsx:85` | submit | `h-14 lg:h-12`, `rounded-xl` (inverse of the one above) | `h-12 rounded-lg` | fix |
| `app/_components/cta-section.tsx:24` | CTA | `h-14 rounded-full` | `h-12 rounded-lg` | fix |
| `app/_components/destination-card.tsx:40` | button | `h-11` | `h-12` | fix |
| `app/flights/_components/flight-results.tsx:36`, `offer-list.tsx:31` | buttons | `h-11` | `h-12` | fix |
| `app/flights/offers/[id]/_components/offer-review.tsx:23,39` | buttons | `h-11` | `h-12` | fix |
| `components/resume-booking/resume-booking-banner.tsx:62,69` | buttons | `min-h-11` | `h-12` | fix |
| `app/bookings/[id]/_components/copy-reference.tsx:23` | button | `min-h-11` | `h-12` | fix |
| `app/flights/_components/{result-filters:28,52,page-stepper:23,search-summary:28,flight-offer-card:56}.tsx` | toolbar and filter buttons | `h-11` | dense row | ok (documented dense) |
| `components/data-table/table.tsx:213,233,242,252,262` | table pager | `h-8`, `size-8` | dense table | fix: `size-11 sm:size-8`, trigger `h-11 sm:h-8 text-sm` |
| `app/bookings/[id]/_components/mobile-money-form.tsx:70,74` | prefix and input | `h-12` | `h-12` | ok |
| `app/bookings/[id]/_components/mobile-money-form.tsx:36` | operator choice | `min-h-14 p-3` | min height 56 px | deferred (maintainer edits pending) |
| `app/bookings/[id]/_components/{pay-button,card-notice}.tsx` | button, icon | `h-12`, `size-5` | same | ok / deferred |

## Tiles, logos, avatars, badges

| File:line | Role | Found | Scale | Status |
| :-- | :-- | :-- | :-- | :-- |
| `components/flight/airline-logo.tsx:28` | logo tile | `size-8 rounded-lg` | `size-8 rounded-lg` | ok |
| `app/user/bookings/_components/trip-card.tsx:48` | airline logo | `size-6` override | tile sm `size-8` | fix |
| `app/bookings/[id]/_components/mobile-money-form.tsx:49-54` | operator logos (MTN, Orange) | bare image `size-8 rounded`, no tile | `size-8 rounded-lg border bg-white p-1`, like `AirlineLogo` | deferred (maintainer edits pending) |
| `app/flights/offers/[id]/travellers/_components/passenger-row.tsx:30` | avatar | `size-9` | tile md `size-10` | fix |
| `app/flights/offers/[id]/travellers/_components/section-card.tsx:19` | step number | `size-8` | tile sm | ok |
| `app/auth/_components/auth-layout.tsx:38` | benefit icon | `size-9` | tile md `size-10` | fix |
| `components/layout/header-account-menu.tsx:25`, `components/user-dropdown.tsx:46` | avatar | `h-8 w-8`, `size-8` | `size-8` | fix (one notation) |
| `components/layout/mobile-menu-user.tsx:6` | avatar | `size-12` | tile lg | ok |
| `components/layout/mobile-menu-top.tsx:9`, `header-brand.tsx:12` | brand logo | `size-10`, `h-14 xl:h-20` | brand, outside the scale | ok |
| `components/empty-state.tsx:16`, `status-card.tsx:31` | icon tile | `h-12 w-12 rounded-full` | tile lg | ok |
| `app/_components/how-it-works-section.tsx:35` | icon tile | `h-12 w-12 rounded-xl` | `size-12 rounded-full` | fix |
| `app/bookings/[id]/_components/payment-waiting.tsx:60` | outcome icon | `size-14` | `size-16` like `outcome-block.tsx:31` | fix |
| `components/resume-booking/resume-booking-banner.tsx:42` | icon tile | `size-10` | tile md | ok |
| `app/flights/_components/flight-offer-card.tsx:28` | badge | `h-6 px-2.5 text-xs` | primitive | fix |
| `app/user/bookings/_components/trip-status-badge.tsx:42,50` | badge and its detail | `h-7 px-3 text-sm`, `[&>svg]:size-4!` | `h-6` | fix |
| `app/profile/travellers/_components/traveller-card.tsx:39` | badge | `h-6 text-sm` | primitive | fix |
| `app/bookings/[id]/_components/deadline-badge.tsx:11` | deadline chip | `py-1 px-3` (about 28 px) | `h-6 px-2.5` | fix |
| `app/profile/_components/identity-email.tsx:12` | badge | default `h-5` | primitive | fix (primitive) |
| `.../travellers/_components/phone-field.tsx:61,77` | flags | `h-4 w-6 rounded-sm` | a flag, not a tile | ok |

## Cards and spacing

| File:line | Role | Found | Scale | Status |
| :-- | :-- | :-- | :-- | :-- |
| `app/bookings/[id]/_components/{outcome-block:29,confirming-view:24,pending-view:39,payment-waiting:57,confirmed-hero:11}.tsx` | outcome card | `rounded-2xl p-6` | `rounded-xl p-4 sm:p-6` | fix |
| `app/flights/offers/[id]/travellers/_components/section-card.tsx:14` | card | `rounded-2xl` | `rounded-xl` | fix |
| `app/flights/offers/[id]/travellers/_components/trip-summary.tsx:36` | aside card | `rounded-2xl p-5` | `rounded-xl p-4` | fix |
| `app/flights/_components/destination-ideas.tsx:21` | photo card | `rounded-2xl` | `rounded-xl` | fix |
| `components/flight/destination-banner.tsx:14` | banner | `rounded-2xl` | `rounded-xl` | fix |
| `app/_components/{faq-section:49,recommend-section:51,destination-card:21,hero-search:54}.tsx` | landing cards | `rounded-2xl`, `px-5` | marketing | ok |
| `app/_components/{cta-section,reviews-section,trust-section,hero-mosaic}.tsx` | landing blocks | `rounded-3xl` | marketing | ok |
| `app/user/bookings/_components/trip-card.tsx:27` | card body | `sm:p-5` | `sm:p-6` | fix |
| `app/flights/_components/{search-summary:21,sort-tabs:33}.tsx` | dense cards | `p-3` | dense | ok |
| `components/ui/card.tsx` | Card | `rounded-xl py-4` | `rounded-xl` | ok |
| `components/traveller/field-shell.tsx:18` | label to field gap | `gap-1.5` (6 px) | `gap-2` | fix |

## Icons

| File:line | Role | Found | Scale | Status |
| :-- | :-- | :-- | :-- | :-- |
| `components/ui/badge.tsx:8` | badge icon | `size-3!` | `size-4` | fix |
| `app/flights/_components/flight-offer-card.tsx:42` | caption icon | `size-3` | `size-4` | fix |
| `components/ui/button.tsx` sizes `xs`, `sm` | 12 and 14 px icons | `size-3`, `size-3.5` | no call site outside the combobox | ok |
| `components/icon-input.tsx:11` | icon in input | `h-4 w-4 left-2.5`, `pl-8` | `size-4 left-3`, `pl-10` | fix |
| `app/_components/paper-plane.tsx`, `trust-section.tsx:25` | decorative | `h-8 w-8` | marketing | ok |

## Review follow-ups

| File:line | Role | Found | Scale | Status |
| :-- | :-- | :-- | :-- | :-- |
| `components/ui/command.tsx:70` | CommandInput | `text-sm`, no `h-full` | `text-base h-full` (no iOS zoom, fills the 48 px group) | fix |
| `app/flights/_components/date-stepper.tsx:33` | icon | `size-3.5` | `size-4` | fix |
| `app/flights/_components/offer-list.tsx:57` | toolbar row | `min-h-8` | text-only row, no control inside | ok (not a control) |
