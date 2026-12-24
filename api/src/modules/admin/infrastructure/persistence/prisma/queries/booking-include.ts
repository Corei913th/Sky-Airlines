import type { Prisma } from '@prisma/client';
import { CUSTOMER } from '../mappers/admin-customer.mapper';

// What a line of the list needs.
export const BOOKING_INCLUDE = {
  user: CUSTOMER,
  passengers: true,
  services: true,
  slices: { include: { segments: true } },
  payments: { include: { attempts: { orderBy: { createdAt: 'asc' } } } },
  notes: { include: { author: CUSTOMER }, orderBy: { createdAt: 'asc' } },
} satisfies Prisma.BookingInclude;

// The booking's own page also shows what the payment provider reported.
export const BOOKING_DETAIL_INCLUDE = {
  ...BOOKING_INCLUDE,
  payments: {
    include: {
      ...BOOKING_INCLUDE.payments.include,
      events: { select: { type: true, occurredAt: true }, orderBy: { occurredAt: 'asc' } },
    },
  },
} satisfies Prisma.BookingInclude;
