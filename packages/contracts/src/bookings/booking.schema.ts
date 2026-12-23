import { z } from 'zod';
import { createPassengerSchema } from '../passengers/passenger.schema';

export const PHONE_REGEX = /^\+[1-9]\d{7,14}$/;

const money = z.object({
  amount: z.string().regex(/^\d+(\.\d+)?$/),
  currency: z
    .string()
    .regex(/^[A-Za-z]{3}$/)
    .transform((currency) => currency.toUpperCase()),
});

// Duffel needs a date of birth, a gender and a title for every traveller of an order.
const newTraveller = createPassengerSchema.required({
  dateOfBirth: true,
  gender: true,
  title: true,
});

// Either a saved profile of the caller, or a traveller typed in.
const traveller = z.union([z.object({ profileId: z.uuid() }), newTraveller]);

// Any country: whoever pays by card can live anywhere, and Duffel wants the international (E.164) format.
const phone = z
  .string()
  .regex(PHONE_REGEX, 'Number in international format, e.g. +237677123456 or +33612345678');

const savedTravellersAreDistinct = (travellers: Array<object>): boolean => {
  const ids = travellers.flatMap((t) => ('profileId' in t ? [t.profileId] : []));
  return new Set(ids).size === ids.length;
};

// A Duffel service identifier.
const SERVICE_ID_REGEX = /^ase_[A-Za-z0-9_]{1,64}$/;

/** One seat for one traveller on one flight; `passenger` is the traveller's position in `passengers`. */
const seat = z.object({
  passenger: z.number().int().min(0),
  serviceId: z.string().regex(SERVICE_ID_REGEX, 'Not a seat identifier'),
});

export const createBookingSchema = z.object({
  offerId: z.string().regex(/^off_[A-Za-z0-9]{6,64}$/, 'Not an offer identifier'),
  /** The price the customer was shown, platform fee included. */
  expectedTotal: money,
  contact: z.object({
    email: z.email(),
    phone,
  }),
  passengers: z
    .array(traveller)
    .min(1)
    .max(17)
    .refine(savedTravellersAreDistinct, 'A saved traveller cannot be booked twice'),
  seats: z.array(seat).max(150).optional(),
});
export type CreateBookingDto = z.infer<typeof createBookingSchema>;
