import { z } from 'zod';

// Supplier's own cabin-class values (Duffel) — mirrors api/src/modules/flights/domain/search-criteria.ts.
export const CABIN_CLASSES = ['economy', 'premium_economy', 'business', 'first'] as const;
export type CabinClass = (typeof CABIN_CLASSES)[number];

// The traveller picks a place by name: the message never mentions the code behind it.
const iata = (message: string) =>
  z
    .string()
    .regex(/^[A-Za-z]{3}$/, message)
    .transform((code) => code.toUpperCase());

// One day of slack: the traveller's "today" can be yesterday in UTC.
const notBeforeYesterday = () => new Date(Date.now() - 24 * 3600_000).toISOString().slice(0, 10);

// The supplier sells no more seats than this in one order, children included.
export const MAX_TRAVELLERS = 9;

export const offerIdSchema = z.string().regex(/^off_[A-Za-z0-9]{6,64}$/, 'Not an offer identifier');

export const searchSchema = z
  .object({
    origin: iata('originRequired'),
    destination: iata('destinationRequired'),
    departureDate: z.iso.date('departureDateInvalid'),
    returnDate: z.iso.date('returnDateInvalid').optional(),
    adults: z.number().int().min(1).max(9).default(1),
    childAges: z.array(z.number().int().min(0).max(17)).max(8).default([]),
    cabinClass: z.enum(CABIN_CLASSES).default('economy'),
    maxConnections: z.union([z.literal(0), z.literal(1), z.literal(2)]).optional(),
  })
  .refine((s) => s.origin !== s.destination, {
    message: 'sameCity',
    path: ['destination'],
  })
  .refine((s) => s.departureDate >= notBeforeYesterday(), {
    message: 'departurePast',
    path: ['departureDate'],
  })
  .refine((s) => !s.returnDate || s.returnDate >= s.departureDate, {
    message: 'returnBeforeDeparture',
    path: ['returnDate'],
  })
  .refine((s) => s.childAges.filter((age) => age < 2).length <= s.adults, {
    message: 'infantNeedsAdult',
    path: ['childAges'],
  })
  .refine((s) => s.adults + s.childAges.length <= MAX_TRAVELLERS, {
    message: 'tooManyTravellers',
    path: ['childAges'],
  });

export type SearchFlightsDto = z.infer<typeof searchSchema>;
