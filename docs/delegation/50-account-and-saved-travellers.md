# U1: account and saved travellers (Wave 1)

**Owner role:** frontend engineer. **Needs:** F1 and B3 merged. **Owns:** `frontend/app/profile/**`.
Routes `ROUTES.profile` = `/profile` (constant exists) and `ROUTES.profileTravellers` = `/profile/travellers` (F1 adds it).
The saved travellers are the same profiles that the booking form of A1 offers: the list route (`GET /passengers`) already exists.

## Stories

| Id | Story |
| :--- | :--- |
| U1 | **As a traveller**, I can correct my first and last name and see my e-mail address. |
| U2 | **As a traveller**, I can change my password by giving the current one, and I am told my other devices were signed out. |
| U3 | **As a traveller**, I can keep the people I travel with (up to 20), so booking takes seconds. |
| U4 | **As a traveller**, I can correct or delete a saved person at any time. |
| U5 | **As a traveller who registered without ever setting a password**, I am told how to set one instead of meeting an error. |

## Out of scope

Changing the e-mail, deleting the account, avatars, two-factor authentication, notification settings, payment methods.

## Reading list

`components/traveller/traveller-fields.tsx` (F1), `hooks/queries/passengers/*`, `hooks/queries/account/*` (F1),
`providers/auth-provider.tsx`, `app/auth/forgot-password/_components/*` (U5 reuses `use-forgot-password`),
`packages/contracts/src/auth/{update-profile,change-password}.schema.ts`, `api/src/modules/passengers/**`.

## The screens

A shared `app/profile/layout.tsx`: title "Mon compte"; a side navigation on a computer, a segmented control on a phone, two
entries: "Informations et sécurité" (`/profile`) and "Mes voyageurs" (`/profile/travellers`). The active entry is marked.
Signed out: replace to login with `next`. Skeleton while the session is restored.

### `/profile`: information and security

**Card "Informations"**: first name and last name (placeholders "ex. Marie", "ex. Ndongo"; helper "1 à 50 caractères"),
e-mail shown read-only with a small badge "Vérifiée" when `emailVerified` is true (no badge otherwise), and the sentence
"Votre adresse e-mail ne peut pas être modifiée." Button "Enregistrer" (`PendingButton`), disabled until a field changed.
Success: toast "Informations enregistrées", and the user's name in the header updates without reload.

**Card "Mot de passe"**: fields "Mot de passe actuel", "Nouveau mot de passe" (helper "8 caractères minimum"), "Confirmer le
nouveau mot de passe"; each with a show/hide toggle (`aria-label` "Afficher le mot de passe"). Button "Changer le mot de passe".
- Success: toast "Mot de passe modifié. Vos autres appareils ont été déconnectés.", fields cleared.
- 401 `WRONG_PASSWORD`: inline under the first field "Mot de passe actuel incorrect.", focus on it.
- 409 `NO_PASSWORD` (story U5): the card is replaced by "Vous n’avez pas encore défini de mot de passe.", text "Nous vous
  envoyons un lien par e-mail pour en choisir un.", button "Recevoir le lien" (calls the existing forgot-password flow with
  the account's e-mail; toast "Lien envoyé à marie@exemple.com").
- Client-side before sending: new password follows `changePasswordSchema` (French messages), the confirmation must match
  ("Les mots de passe ne correspondent pas."), the new one must differ from the current.

**Card "Mes voyageurs"**: "{n} voyageur(s) enregistré(s)" and a link-button "Gérer mes voyageurs".

### `/profile/travellers`: saved travellers

Title "Mes voyageurs", helper "Gagnez du temps à la réservation : ces personnes seront proposées à l’étape Voyageurs."
Button "Ajouter un voyageur".

- **A card per person**: full name, civility, date of birth `12 mars 1990`, sex; buttons "Modifier" and "Supprimer".
  A profile missing a date of birth, a sex or a civility has a badge "À compléter" and the line "Ces informations sont
  demandées à la réservation."
- **Add / edit**: a `Dialog` containing `TravellerFields` with `requireAll=false` (only first and last name are required here)
  and the buttons "Enregistrer" / "Annuler". Add success: toast "Voyageur ajouté"; edit success: "Voyageur modifié".
- **Delete**: confirmation `Dialog` "Supprimer {Prénom Nom} ?", "Cette personne ne sera plus proposée à la réservation. Vos
  réservations existantes ne changent pas." Success: toast "Voyageur supprimé", the card leaves with a short animation.
- **Limit**: at 20 profiles the add button is disabled with the helper "Vous avez atteint la limite de 20 voyageurs."
  (the API refuses a 21st with 409).
- **Empty**: `EmptyState` "Aucun voyageur enregistré", the helper sentence, and the add button.
- **Loading**: three skeleton cards. **Error**: `EmptyState` "Impossible de charger vos voyageurs" with "Réessayer".

## Files (each ≤ ~100 lines)

`app/profile/layout.tsx`, `app/profile/page.tsx`, `app/profile/travellers/page.tsx`;
`app/profile/_components/`: `profile-nav.tsx`, `identity-card.tsx`, `password-card.tsx`, `no-password-notice.tsx`,
`travellers-link-card.tsx`, `password-input.tsx` (with the show/hide toggle); `app/profile/travellers/_components/`:
`travellers-page.tsx`, `traveller-card.tsx`, `traveller-dialog.tsx`, `delete-traveller-dialog.tsx`, `travellers-empty.tsx`.

## Acceptance criteria

Screenshots at 375 and 1440 px, light and dark, for ▣.

| Id | Given / When / Then |
| :--- | :--- |
| U1-1 | **Given** a signed-out visitor **when** they open `/profile` or `/profile/travellers` **then** they reach login with `next`, and return after signing in. |
| U1-2 | **Given** I edit my first name and save **then** the request is `PATCH /auth/me` with only the changed fields, the toast shows, the header shows the new name without reload, and a reload keeps it. ▣ |
| U1-3 | **Given** I clear a name or type 51 characters **then** the French message shows and nothing is sent. The save button is disabled while nothing changed. |
| U1-4 | **Given** the e-mail **then** it is not an input; the "Vérifiée" badge shows for a verified account only. |
| U1-5 | **Given** a wrong current password **then** the inline message shows under that field with focus, and the other fields keep their values. ▣ |
| U1-6 | **Given** a correct change **then** the toast with the sign-out sentence shows, fields clear, a second browser session of the same user is signed out on its next request, and this one stays signed in. |
| U1-7 | **Given** mismatching confirmation, same password, or fewer than 8 characters **then** the French message shows and no request leaves. |
| U1-8 | **Given** an account with no password **when** I submit **then** the U5 notice replaces the card, and "Recevoir le lien" sends the mail (seen in MailHog) and shows the toast. |
| U1-9 | **Given** the password fields **then** each toggle shows and hides its value and has an `aria-label`. |
| U1-10 | **Given** no saved traveller **then** the empty state shows with a working add button. ▣ |
| U1-11 | **Given** I add a person with only a first and last name **then** they appear with the "À compléter" badge; with every field filled, without it. |
| U1-12 | **Given** I edit a person **then** the dialog opens prefilled, saving updates the card, `GET /passengers` agrees. |
| U1-13 | **Given** I delete a person through the dialog **then** they disappear and `GET /passengers` agrees; "Annuler" changes nothing. ▣ |
| U1-14 | **Given** 20 profiles (create them through the API) **then** the add button is disabled with its helper sentence. |
| U1-15 | **Given** a profile saved here **when** I open the booking form of A1 **then** it is offered in the traveller list (verify after A1 is merged; before that, verify `GET /passengers` returns it and say so). |
| U1-16 | **Given** the invalid values of `TravellerFields` (a digit in a name, a future date of birth) **then** the French messages of F1 show. |
| U1-17 | **Given** keyboard only **then** nav, forms, dialogs (focus trapped, `Escape` closes, focus returns to the trigger) all work with visible focus. |
| U1-18 | **Given** 375 px **then** no horizontal scroll, targets ≥ 44 px, dialogs fit the screen and scroll inside themselves. |
| U1-19 | `git grep -in "bientôt\|prochainement\|pas encore"` shows nothing in the task's files. |

## Do not

Add routes to the API, change the header or the user menu (that is I1), store a password anywhere, log a password, or show
a password in the page source.
