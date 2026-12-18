# I1: integration and end-to-end walkthrough (Wave 2)

**Owner role:** senior frontend engineer, acts as the integrator. **Needs:** A1, P1, T1, U1 merged on one branch.
**Owns:** `frontend/components/layout/**`, `frontend/components/user-dropdown.tsx`, `README.md`, `frontend/README.md`, `api/README.md`.

## Goal

The four features built apart become one journey a stranger can complete without help, and the documentation says what is
true.

## Stories

| Id | Story |
| :--- | :--- |
| I1 | **As a signed-in traveller**, "Mes voyages", "Mon compte" and "Mes voyageurs" are one click away from any page, on a computer and on a phone. |
| I2 | **As a new visitor**, I can go from the home page to a confirmed e-ticket without a dead end, a "coming soon" or a technical word. |
| I3 | **As the maintainer**, the README tells the truth about what exists. |

## Work

### I1.1 Navigation

In the user menu (`components/user-dropdown.tsx`) add, above "Se déconnecter", three entries with an icon each:
"Mes voyages" (`Plane`, `ROUTES.bookings`), "Mon compte" (`User`, `ROUTES.profile`), "Mes voyageurs" (`Users`,
`ROUTES.profileTravellers`). Mirror them in the mobile menu of `components/layout/header.tsx` for a signed-in user. The
current page's entry is marked active. Keep the existing hover and focus styles, on the navy header of `/flights` too, and
in dark mode. Signed-out menus do not change.

### I1.2 Cross-links audit

Walk every screen of A1, P1, T1, U1 and confirm each exit leads somewhere real: no `href="#"`, no disabled placeholder
button, no route constant pointing at a missing page (`git grep -n "ROUTES\." frontend/app | sort -u` and open each).
Fix only what is a broken link inside your ownership; report anything else.

### I1.3 Documents

- `README.md`: in the status table set "My bookings", "Profile and password change" and the web column of "Saved passenger
  profiles", "Booking", "Payment" to ✅ **only for what you saw working**; leave ⏳ for the rest. Google sign-in stays ⏳.
- `frontend/README.md`: update the "Pages" table with every route now built, and delete the sentence listing what is not built
  if nothing is missing.
- `api/README.md`: add the routes `GET /bookings`, `PATCH /auth/me`, `POST /auth/change-password` to its table.

### I1.4 The walkthrough (the real work of this task)

Run the full stack with `docker compose up -d --build` (the maintainer's `.env` holds the test keys; never read it). With a
**brand-new account**, a real Duffel **test** search and the NotchPay **sandbox**, do this once on a phone-width window
(375 px) and once at 1440 px, in light then dark:

1. Home → search "Paris" typed in French without an airport code → results → open an offer.
2. Sign up from the offer page, set the password from the mail in MailHog, return to the offer.
3. Travellers step with 2 adults and 1 child → booking created → payment page.
4. Pay by Mobile Money (sandbox) → wait → confirmed → download the e-ticket → open the PDF.
5. "Mes voyages" shows it under "À venir". Create a second booking and cancel it from the list.
6. "Mon compte": rename yourself, change the password, add a saved traveller, then start a new booking and see that
   traveller offered.
7. Sign out and sign in with the new password.

Record each step with a screenshot in `docs/delegation/evidence/I1/` and list every defect you meet, **including those in
other agents' code**, in the report with: screen, what you did, what happened, what was expected, the owner task. Do not fix
code you do not own.

## Acceptance criteria

| Id | Criterion |
| :--- | :--- |
| I1-1 | The three menu entries exist on desktop and mobile for a signed-in user, navigate correctly, mark the active page, and have visible hover, focus and pressed states in light and dark, including over the navy header. |
| I1-2 | The seven steps of the walkthrough complete at both widths with no dead end, no English text, no status code, no "bientôt". One screenshot per step per width is cited. |
| I1-3 | `git grep -in "bientôt\|prochainement\|pas encore\|coming soon" frontend` (outside `react_app_to_migrate`) shows nothing. |
| I1-4 | The three README files match what was observed; every ✅ was seen working during the walkthrough. |
| I1-5 | The full gates of the master brief §7.2 and §7.3 pass on the integrated branch. |
| I1-6 | The defect list is complete: every anomaly seen is either fixed (your files) or reported with its owner. |

## Do not

Fix other agents' files, restyle the header, add menu entries beyond the three, or mark a feature ✅ you did not see work.
