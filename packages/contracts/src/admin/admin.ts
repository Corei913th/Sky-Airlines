import { z } from 'zod';
import type { Booking, BookingPayment, BookingStatus } from '../bookings/booking';
import type { Money } from '../flights/offer';
import { UserRole } from '../user';

const BOOKING_STATUSES = [
  'PENDING',
  'CONFIRMING',
  'CONFIRMED',
  'FAILED',
  'CANCELLED',
  'EXPIRED',
] as const satisfies readonly BookingStatus[];

/** Why a booking needs a human: money or a ticket is at risk. */
export const TODO_CASES = [
  'PAID_ORDER_FAILED',
  'PAID_BOOKING_CLOSED',
  'PAID_TWICE',
  'ORDER_UNKNOWN',
  'PAID_NOT_CONFIRMED',
  'PAYMENT_STUCK',
] as const;
export type TodoCase = (typeof TODO_CASES)[number];

const page = z.coerce.number().int().min(1).max(10_000).default(1);
const search = z.string().trim().max(100).optional();
const perPage = z.coerce.number().int().min(1).max(50).default(20);

export const adminBookingsSchema = z.object({
  page,
  perPage,
  sort: z
    .enum(['createdAt.desc', 'createdAt.asc', 'total.desc', 'total.asc'])
    .default('createdAt.desc'),
  q: search,
  status: z.enum(BOOKING_STATUSES).optional(),
});
export const adminUsersSchema = z.object({
  page,
  perPage,
  q: search,
  sort: z
    .enum(['createdAt.desc', 'createdAt.asc', 'name.desc', 'name.asc'])
    .default('createdAt.desc'),
});
export const adminOverviewSchema = z.object({ days: z.enum(['7', '30']).default('7') });
export const handleTodoSchema = z.object({
  case: z.enum(TODO_CASES),
  note: z.string().trim().min(3).max(500),
});
export const changeRoleSchema = z.object({ role: z.enum(UserRole) });

export type AdminBookingsQuery = z.output<typeof adminBookingsSchema>;
export type AdminUsersQuery = z.output<typeof adminUsersSchema>;
export type HandleTodoDto = z.infer<typeof handleTodoSchema>;
export type ChangeRoleDto = z.infer<typeof changeRoleSchema>;

export interface AdminPage<T> {
  items: T[];
  total: number;
  pageSize: number;
}

export interface AdminCustomer {
  id: string;
  email: string;
  name: string;
}

export interface AdminBookingRow {
  id: string;
  reference: string | null;
  customer: AdminCustomer;
  route: string;
  departingAt: string | null;
  total: Money;
  status: BookingStatus;
  payment: BookingPayment;
  createdAt: string;
}

export interface AdminBookingDetail extends Booking {
  customer: AdminCustomer;
  supplierTotal: Money;
  platformFee: Money;
  contact: { email: string; phone: string };
  /** The supplier's order, to quote to Duffel; `null` until one is placed. */
  supplierOrderId: string | null;
  confirmedAt: string | null;
  /** What the customer has really paid, zero when nothing. */
  paid: Money;
  /** Seats, baggage and other extras bought with the booking. */
  services: Array<{ type: string; name: string | null; traveller: string | null; price: Money }>;
  attempts: Array<{
    reference: string;
    method: string;
    status: string;
    amount: Money;
    failureCode: string | null;
    createdAt: string;
  }>;
  notes: Array<{ case: TodoCase; note: string; author: string; createdAt: string }>;
}

export interface AdminTodo {
  bookingId: string;
  case: TodoCase;
  reference: string | null;
  customer: AdminCustomer;
  total: Money;
  /** When the case began. */
  since: string;
}

export interface AdminOverview {
  confirmed: number;
  failed: number;
  collected: Money;
  fees: Money;
  daily: Array<{ day: string; amount: string; confirmed: number }>;
  /** The same figures over the period just before. */
  previous: { confirmed: number; failed: number; collected: Money; fees: Money };
  /** Bookings created over the period, by current status. */
  statuses: Array<{ status: BookingStatus; count: number }>;
  /** The most booked routes among confirmed bookings, best first. */
  routes: Array<{ route: string; count: number }>;
  toHandle: number;
}

export interface AdminUser extends AdminCustomer {
  role: UserRole;
  createdAt: string;
  bookings: number;
}
