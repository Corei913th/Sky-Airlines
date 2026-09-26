import { z } from 'zod';
import { CABIN_CLASSES } from '../../domain/search-criteria';

const iata = z
  .string()
  .regex(/^[A-Za-z]{3}$/, 'Must be a 3-letter IATA code')
  .transform((code) => code.toUpperCase());

// One day of slack: the traveller's "today" can be yesterday in UTC.
const notBeforeYesterday = () => new Date(Date.now() - 24 * 3600_000).toISOString().slice(0, 10);

export const searchSchema = z
  .object({
    origin: iata,
    destination: iata,
    departureDate: z.iso.date(),
    returnDate: z.iso.date().optional(),
    adults: z.number().int().min(1).max(9).default(1),
    childAges: z.array(z.number().int().min(0).max(17)).max(8).default([]),
    cabinClass: z.enum(CABIN_CLASSES).default('economy'),
    maxConnections: z.union([z.literal(0), z.literal(1), z.literal(2)]).optional(),
  })
  .refine((s) => s.origin !== s.destination, {
    message: 'Origin and destination must differ',
    path: ['destination'],
  })
  .refine((s) => s.departureDate >= notBeforeYesterday(), {
    message: 'Departure date is in the past',
    path: ['departureDate'],
  })
  .refine((s) => !s.returnDate || s.returnDate >= s.departureDate, {
    message: 'Return date is before the departure date',
    path: ['returnDate'],
  })
  .refine((s) => s.childAges.filter((age) => age < 2).length <= s.adults, {
    message: 'Each infant needs an adult',
    path: ['childAges'],
  });
export type SearchDto = z.infer<typeof searchSchema>;

export const placesSchema = z.object({ query: z.string().trim().min(2).max(50) });
export type PlacesDto = z.infer<typeof placesSchema>;
