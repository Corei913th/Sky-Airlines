import { z } from 'zod';
import { createPassengerSchema } from '../../../passengers/presentation/dto/passenger.schema';

export const PHONE_REGEX = /^\+[1-9]\d{7,14}$/;

export const CAMEROON_MOBILE_MONEY_REGEX = /^(\+237)?6[5-9][0-9]{7}$/;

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
});
export type CreateBookingDto = z.infer<typeof createBookingSchema>;
