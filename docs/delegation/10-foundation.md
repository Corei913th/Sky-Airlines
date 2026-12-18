# F1: Foundation (Wave 0)

**Owner role:** frontend + contracts engineer. **Needs:** nothing. **Blocks:** A1, P1, T1, U1.
**Why first:** four agents will work in parallel on the web app. If each of them invented its own types, services and
routes they would collide. This task creates, once, what they all share, and changes **no visible behaviour**.

## Goal

After this task, any web feature can call the passengers, bookings and payments APIs through typed services and hooks,
share one traveller form, and link to any future page by a route constant.

## Out of scope

Any new screen. Any visual change. Any API behaviour change (that is B1 to B3). Moving anything not listed here.

## Work

### F1.1 Move the schemas to the contracts package

The API defines these schemas itself today. Move them to `packages/contracts/src/` and make the API import them from
`@sky-airlines/contracts`, deleting the API copies. API behaviour must not change.

| From (API) | To (contracts) | Exports |
| :--- | :--- | :--- |
| `modules/passengers/presentation/dto/passenger.schema.ts` and `domain/passenger-profile.ts` (the `GENDERS`, `TITLES` lists) | `passengers/passenger.schema.ts` | `GENDERS`, `TITLES`, `createPassengerSchema`, `updatePassengerSchema`, `CreatePassengerDto`, `UpdatePassengerDto`, `PassengerProfile` |
| `modules/bookings/presentation/dto/booking.schema.ts` | `bookings/booking.schema.ts` | `PHONE_REGEX`, `createBookingSchema`, `CreateBookingDto` |
| `modules/payments/presentation/dto/pay.schema.ts` | `payments/pay.schema.ts` | `paySchema`, `PayDto`, `CAMEROON_MOBILE_MONEY_REGEX` |

The account schemas (`updateProfileSchema`, `changePasswordSchema`) **already exist** in contracts: import them, do not recreate them.

Add the **response types** (plain TypeScript, no Zod) the web app needs. Dates are ISO strings because they travel as JSON:

```ts
// bookings/booking.ts
export type BookingStatus = 'PENDING' | 'CONFIRMING' | 'CONFIRMED' | 'FAILED' | 'CANCELLED' | 'EXPIRED';
export interface BookingTraveller { firstName: string; lastName: string; dateOfBirth: string; gender: Gender; title: PassengerTitle }
export interface Booking {
  id: string; status: BookingStatus; reference: string | null; expiresAt: string | null;
  total: Money; travellers: BookingTraveller[]; slices: FlightSlice[]; createdAt: string; cancelledAt: string | null;
}
// payments/pay.ts
export interface PayStarted { action: 'REDIRECT' | 'CONFIRM_ON_PHONE'; authorizationUrl: string | null }
// passengers/passenger.schema.ts
export interface PassengerProfile { id: string; firstName: string; lastName: string; dateOfBirth: string | null; gender: Gender | null; title: PassengerTitle | null }
```

Check the real JSON of `GET /passengers` and `GET /bookings/:id` against these shapes in the API code and **fix the types to
match the code**, not the other way round. Export everything from `packages/contracts/src/index.ts`.

Extend `FlightOffer` consumers with the offer-detail type (B1 adds the fields):

```ts
export interface OfferPassengerSlot { id: string; type: 'adult' | 'child' | 'infant_without_seat'; age: number | null }
export interface FlightOfferDetail extends FlightOffer { passengers: OfferPassengerSlot[]; identityDocumentsRequired: boolean }
```

Also export the machine-readable reasons used by the web app (see master brief §6):

```ts
export const BOOKING_CONFLICT = { PRICE_CHANGED: 'PRICE_CHANGED', PENDING_EXISTS: 'PENDING_EXISTS', ... } as const;
```

(one constant object per family: `BOOKING_ERROR`, `PAYMENT_ERROR`, with exactly the codes of the master brief table).

**Done when:** `pnpm --filter @sky-airlines/contracts build`, `pnpm --filter api test` (all suites) and
`pnpm --filter api build` pass, and `git grep -n "createBookingSchema\|paySchema\|createPassengerSchema" api/src` shows only
imports from `@sky-airlines/contracts`, no definition.

### F1.2 Move the shared flight presentation components

Pure move with `git mv`, no content change except import paths. They are needed by A1, P1 and T1.

| From `frontend/app/flights/_components/` | To `frontend/components/flight/` |
| :--- | :--- |
| `airline-logo.tsx`, `route-line.tsx`, `segment-timeline.tsx`, `timeline-point.tsx`, `slice-details.tsx`, `slice-row.tsx`, `destination-banner.tsx`, `find-destination` (from `app/flights/_lib/find-destination.ts`) | same file names |

Update every import. The flights page must look and behave exactly as before.

### F1.3 Services, API route constants, query keys, hooks

Follow `lib/flight-service.ts`, `constants/api-routes.ts`, `constants/queries.ts` exactly.

| File | Content |
| :--- | :--- |
| `lib/passenger-service.ts` | `list()`, `create(dto)`, `update(id, dto)`, `remove(id)` |
| `lib/booking-service.ts` | `create(dto)`, `get(id)`, `list()`, `cancel(id)`, `downloadTicket(id)` |
| `lib/payment-service.ts` | `pay(bookingId, dto) → PayStarted`, `verify(bookingId) → Booking` |
| `lib/account-service.ts` | `updateProfile(dto)`, `changePassword(dto)` (routes come from B3, see `11-api-additions.md`) |

`downloadTicket(id)` requests `GET /bookings/:id/ticket.pdf` with `responseType: 'blob'` through `apiClient` (the bearer
token is required, so a plain link will not work), then triggers a browser download named `billet-<first 8 characters of
the id, upper case>.pdf` and revokes the object URL. It rejects with the normalised `ApiError` like every other call.

Hooks, one per file in `hooks/queries/<feature>/`:

| Hook | Notes |
| :--- | :--- |
| `passengers/use-passengers.ts`, `use-create-passenger.ts`, `use-update-passenger.ts`, `use-delete-passenger.ts` | mutations invalidate the list key |
| `bookings/use-booking.ts` | `useBooking(id, { poll?: boolean })`: with `poll`, refetch every 4000 ms **while** the status is `PENDING` or `CONFIRMING`, stop otherwise and stop when the tab is hidden |
| `bookings/use-bookings.ts`, `use-create-booking.ts`, `use-cancel-booking.ts` | cancel invalidates the list and the booking |
| `bookings/use-download-ticket.ts` | exposes `isPending`; toast on failure (see conventions §4.7) |
| `payments/use-pay.ts`, `use-verify-payment.ts` | `verify` writes its result into the booking cache |
| `account/use-update-profile.ts`, `use-change-password.ts` | `updateProfile` refreshes the session user (`AUTH.getProfile`) |

Extend `lib/api-error.ts`'s `ApiError` with `code?: string`, read from `body.data.code` when present, and export a helper
`errorData<T>(error): T | undefined` returning `error.data`. Everything else in that file stays as is.

### F1.4 Routes

Add to `constants/routes.ts` exactly the constants of the master brief §6 table (`travellers`, `payment`, `booking`,
`paymentReturn`, `profileTravellers`), each encoding its id with `encodeURIComponent`. Existing constants do not change.

### F1.5 One shared traveller form

`frontend/components/traveller-fields.tsx`, used by A1 (booking) and U1 (saved travellers). Controlled by
`react-hook-form` (it receives the `control`/`register` and a field-name prefix), one component, ≤ 100 lines. Fields:

| Field | Control | Rule shown **before** the user types | Placeholder |
| :--- | :--- | :--- | :--- |
| Civilité | `Select` with four options: Monsieur (`MR`), Madame (`MRS`), Mademoiselle (`MISS`), Docteur (`DR`). `MS` is never offered; a saved profile holding `MS` is shown as Madame | none | "Civilité" |
| Prénom | `Input` | "Lettres, espaces, tirets et apostrophes, 20 caractères maximum" (as helper text) | "ex. Marie" |
| Nom | `Input` | same | "ex. Ndongo" |
| Date de naissance | existing `DateField` pattern with year/month/day selection that can reach 100 years back without clicking month by month (a `Select` for year, then the calendar, or three numeric inputs `jj / mm / aaaa`) | "Telle qu’écrite sur la pièce d’identité" | "jj/mm/aaaa" |
| Sexe | two selectable buttons "Homme" (`MALE`), "Femme" (`FEMALE`) | none | none |

Validation = the schemas of F1.1 (`createPassengerSchema` with `dateOfBirth`, `gender`, `title` required for a booking;
optional for a saved profile: a prop `requireAll: boolean`). Error messages are French (override the English ones from the
schema with a French message map inside this file). The component never calls the API.

## Acceptance criteria

| Id | Criterion |
| :--- | :--- |
| F1-1 | `pnpm --filter api test` passes with the same number of passing tests as before the task (or more), and `git grep` finds no schema definition left in `api/src/modules/{passengers,bookings,payments}/presentation/dto`. |
| F1-2 | `pnpm --filter @sky-airlines/contracts build`, `frontend typecheck`, `frontend lint`, `frontend build` pass. |
| F1-3 | `/flights?...` (a real search) and `/flights/offers/<id>` look and behave exactly as before (compare two screenshots, before and after, at 1440 px). |
| F1-4 | Importing each new service and hook compiles; `ApiError.code` is set when the API answers `data.code` (check with a temporary dev-only call, removed before commit). |
| F1-5 | `ROUTES` contains all eight constants of the master brief §6 and no other change. |
| F1-6 | `TravellerFields` renders in isolation (a temporary dev page, removed before commit) with: its five fields, the rules visible before typing, French errors on empty submit, keyboard navigation through all fields, light and dark. |
| F1-7 | No new dependency was added. |

## Do not

Add a state library. Create a `types.ts` or `utils.ts`. Change a component's appearance while moving it. Rename an API
route or a response field.
