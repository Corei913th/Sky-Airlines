import type { Airline } from '../flights/offer';
import { z } from 'zod';
import { type Booking, type BookingPayment, BookingStatus } from '../bookings/booking';
import { PaymentAttemptStatus, PaymentMethod } from '../payments/pay';
import type { Money } from '../flights/offer';
import { UserRole } from '../user';

/** Why a booking needs a human: money or a ticket is at risk. */
export const TodoCase = {
  PAID_ORDER_FAILED: 'PAID_ORDER_FAILED',
  PAID_BOOKING_CLOSED: 'PAID_BOOKING_CLOSED',
  PAID_TWICE: 'PAID_TWICE',
  ORDER_UNKNOWN: 'ORDER_UNKNOWN',
  PAID_NOT_CONFIRMED: 'PAID_NOT_CONFIRMED',
  PAYMENT_STUCK: 'PAYMENT_STUCK',
} as const;
export type TodoCase = (typeof TodoCase)[keyof typeof TodoCase];

const page = z.coerce.number().int().min(1).max(10_000).default(1);
const search = z.string().trim().max(100).optional();
const perPage = z.coerce.number().int().min(1).max(50).default(20);

// An airport's three-letter code.
const IATA_CODE = /^[A-Z]{3}$/;
// Before any booking: Postgres refuses year 0, which the date format allows.
const FIRST_DAY = '2000-01-01';
const day = z.iso.date().refine((value) => value >= FIRST_DAY);

// One customer's lines only, on their page.
const customerId = z.string().trim().max(50).optional();

export const adminBookingsSchema = z.object({
  page,
  perPage,
  sort: z
    .enum(['createdAt.desc', 'createdAt.asc', 'total.desc', 'total.asc'])
    .default('createdAt.desc'),
  q: search,
  status: z.enum(BookingStatus).optional(),
  customerId,
  // The first departure's day, both ends included.
  from: day.optional(),
  to: day.optional(),
  /** Where the first leg lands. */
  destination: z.string().trim().toUpperCase().regex(IATA_CODE).optional(),
});
export const adminRefundsSchema = z.object({ page, perPage, q: search });

// A year at most: one request never reads the whole history.
const REPORT_MAX_MS = 366 * 24 * 60 * 60_000;

export const adminReportSchema = z
  .object({ from: day, to: day })
  .refine((s) => s.from <= s.to && Date.parse(s.to) - Date.parse(s.from) <= REPORT_MAX_MS, {
    message: 'period',
    path: ['to'],
  });
export const adminAuditSchema = z.object({
  page,
  perPage,
  q: search,
  bookingId: z.uuid().optional(),
});
export const adminUsersSchema = z.object({
  page,
  perPage,
  q: search,
  sort: z
    .enum(['createdAt.desc', 'createdAt.asc', 'name.desc', 'name.asc'])
    .default('createdAt.desc'),
});
export const adminPaymentsSchema = z.object({
  page,
  perPage,
  q: search,
  status: z.enum(PaymentAttemptStatus).optional(),
  customerId,
  method: z.enum(PaymentMethod).optional(),
  /** Only the lines where the money and the booking disagree. */
  mismatch: z.stringbool().optional(),
  sort: z
    .enum(['createdAt.desc', 'createdAt.asc', 'amount.desc', 'amount.asc'])
    .default('createdAt.desc'),
});
export const adminOverviewSchema = z.object({
  days: z.enum(['7', '30']).default('7'),
});
// Customers pay in XAF, which has no cents: a positive whole number.
const AMOUNT = /^[1-9]\d{0,11}$/;

export const confirmCancellationSchema = z.object({
  quoteId: z.string().trim().min(1).max(100),
});
export const recordRefundSchema = z.object({
  amount: z.string().trim().regex(AMOUNT),
  /** NotchPay's reference of the refund made there. */
  reference: z.string().trim().min(3).max(100),
});
export const setActiveSchema = z.object({ active: z.boolean() });
export const handleTodoSchema = z.object({
  case: z.enum(TodoCase),
  note: z.string().trim().min(3).max(500),
});
// The super admin is named by the server's configuration: no request can create one.
export const changeRoleSchema = z.object({
  role: z.enum([UserRole.CLIENT, UserRole.ADMIN]),
});

export type AdminBookingsQuery = z.output<typeof adminBookingsSchema>;
export type AdminUsersQuery = z.output<typeof adminUsersSchema>;
export type AdminRefundsQuery = z.output<typeof adminRefundsSchema>;
export type AdminReportQuery = z.output<typeof adminReportSchema>;
export type AdminAuditQuery = z.output<typeof adminAuditSchema>;
export type AdminPaymentsQuery = z.output<typeof adminPaymentsSchema>;
export type HandleTodoDto = z.infer<typeof handleTodoSchema>;
export type ConfirmCancellationDto = z.infer<typeof confirmCancellationSchema>;
export type RecordRefundDto = z.infer<typeof recordRefundSchema>;
export type SetActiveDto = z.infer<typeof setActiveSchema>;
export type ChangeRoleDto = z.infer<typeof changeRoleSchema>;

/** One page of an admin list; `total` counts every match, not only this page. */
export interface AdminPage<T> {
  items: T[];
  total: number;
  pageSize: number;
}

/** Who a booking, a payment or an account belongs to. */
export interface AdminCustomer {
  id: string;
  email: string;
  name: string;
}

/** A line of `GET /admin/bookings`. */
export interface AdminBookingRow {
  id: string;
  reference: string | null;
  customer: AdminCustomer;
  /** Airport codes, one leg after the other. */
  route: string;
  /** The same legs with the airports' full names. */
  airports: string;
  /** Who flies it, each airline once. */
  airlines: Airline[];
  departingAt: string | null;
  total: Money;
  status: BookingStatus;
  payment: BookingPayment;
  createdAt: string;
}

/** One try at paying, as money staff can trace with the provider. */
export interface AdminPayment {
  reference: string;
  /** The provider's own identifier, to quote to them; `null` when they never answered. */
  providerReference: string | null;
  provider: string;
  method: string;
  status: PaymentAttemptStatus;
  amount: Money;
  failureCode: string | null;
  createdAt: string;
}

/** A line of `GET /admin/payments`: an attempt, and the booking it pays. */
export interface AdminPaymentRow extends AdminPayment {
  bookingId: string;
  bookingReference: string | null;
  customer: AdminCustomer;
}

/** `GET /admin/payments/:reference`: one attempt, set against what it pays. */
export interface AdminPaymentDetail extends AdminPaymentRow {
  completedAt: string | null;
  /** The booking as it stands. */
  booking: { status: BookingStatus; total: Money };
  /** What has really been paid on the booking, zero when nothing. */
  paid: Money;
  /** Money taken and no ticket to show for it, taken twice, or a ticket nobody paid. */
  mismatch: boolean;
  /** What the provider told us about this attempt, oldest first. */
  events: Array<{ type: string; occurredAt: string }>;
  /** The other tries at paying the same booking, newest first. */
  others: AdminPayment[];
}

/** Where the supplier sends the money of a cancelled order. */
export const RefundDestination = {
  ORIGINAL_PAYMENT_METHOD: 'ORIGINAL_PAYMENT_METHOD',
  BALANCE: 'BALANCE',
  VOUCHER: 'VOUCHER',
  AIRLINE_CREDIT: 'AIRLINE_CREDIT',
  AWAITING_PAYMENT: 'AWAITING_PAYMENT',
} as const;
export type RefundDestination = (typeof RefundDestination)[keyof typeof RefundDestination];

export interface AdminCancellation {
  /** The supplier's quote, to send back when confirming. */
  quoteId: string;
  /** What the supplier returns to the platform, `null` when it does not say. */
  supplierRefund: Money | null;
  refundTo: RefundDestination | null;
  /** `null` while it is only a quote. */
  confirmedAt: string | null;
}

/** `GET /admin/reports`: what happened between two days, both included. */
export interface AdminReport {
  collected: Money;
  refunded: Money;
  /** Our fee on the tickets confirmed and not cancelled. */
  fees: Money;
  destinations: Array<{ label: string; count: number }>;
  airlines: Array<{ label: string; count: number }>;
  /** The bookings created in the period, and how far they went. */
  funnel: { created: number; paid: number; confirmed: number };
  methods: Array<{
    method: PaymentMethod;
    attempts: number;
    succeeded: number;
    collected: Money;
  }>;
}

/** What a member of staff did. */
export const AuditAction = {
  BOOKING_CANCELLED: 'BOOKING_CANCELLED',
  REFUND_RECORDED: 'REFUND_RECORDED',
  ACCOUNT_CLOSED: 'ACCOUNT_CLOSED',
  ACCOUNT_REOPENED: 'ACCOUNT_REOPENED',
  ROLE_CHANGED: 'ROLE_CHANGED',
  CASE_HANDLED: 'CASE_HANDLED',
} as const;
export type AuditAction = (typeof AuditAction)[keyof typeof AuditAction];

export interface AdminAuditEntry {
  id: string;
  action: AuditAction;
  /** The e-mail of who did it. */
  author: string;
  at: string;
  booking: { id: string; reference: string | null } | null;
  user: { id: string; email: string } | null;
  /** The refund, the new role or the handled case. */
  detail: string | null;
}

/** What an admin is told about. */
export const NotificationType = {
  PAID: 'PAID',
  CANCELLED: 'CANCELLED',
  REFUNDED: 'REFUNDED',
  CASE: 'CASE',
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];

/** What an admin may turn off: never a case, which costs money or a ticket. */
export const OPTIONAL_NOTIFICATIONS = [
  NotificationType.PAID,
  NotificationType.CANCELLED,
  NotificationType.REFUNDED,
] as const;

const notificationTypes = z
  .array(z.enum(OPTIONAL_NOTIFICATIONS))
  .max(OPTIONAL_NOTIFICATIONS.length);
export const notificationChoicesSchema = z.object({
  hidden: notificationTypes,
  emailed: notificationTypes,
});
export type NotificationChoices = z.output<typeof notificationChoicesSchema>;

export interface AdminNotification {
  type: NotificationType;
  at: string;
  bookingId: string;
  reference: string | null;
  /** The customer's. */
  email: string;
  amount: Money | null;
  case: TodoCase | null;
}

/** `GET /admin/notifications`: the latest, and how many arrived since the last visit. */
export interface AdminNotifications {
  unread: number;
  items: AdminNotification[];
}

/** A booking whose money went back, or still has to. */
export interface AdminRefundRow {
  bookingId: string;
  reference: string | null;
  status: BookingStatus;
  customer: AdminCustomer;
  paid: Money;
  refunded: Money;
  /** Paid and not yet refunded. */
  left: Money;
  cancelledAt: string | null;
}

/** `GET /admin/bookings/:id/money`: what was cancelled and given back. */
export interface AdminBookingMoney {
  cancellation: AdminCancellation | null;
  /** Refunds recorded, newest first. */
  refunds: Array<{ amount: Money; reference: string; createdAt: string }>;
  /** What was paid and not yet refunded. */
  refundable: Money;
}

/** `GET /admin/bookings/:id`: the booking, its money and what happened to it. */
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
  refunded: Money;
  /** Seats, baggage and other extras bought with the booking. */
  services: Array<{
    type: string;
    name: string | null;
    traveller: string | null;
    price: Money;
  }>;
  attempts: AdminPayment[];
  /** What the payment provider told us, oldest first. */
  events: Array<{ type: string; occurredAt: string }>;
  notes: Array<{
    case: TodoCase;
    note: string;
    author: string;
    createdAt: string;
  }>;
}

/** A case of `GET /admin/todo`: money or a ticket is at risk. */
export interface AdminTodo {
  bookingId: string;
  case: TodoCase;
  reference: string | null;
  customer: AdminCustomer;
  total: Money;
  /** When the case began. */
  since: string;
}

/** What happened to a booking, as the overview lists it. */
export const ActivityKind = {
  CREATED: 'CREATED',
  PAID: 'PAID',
  CONFIRMED: 'CONFIRMED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
} as const;
export type ActivityKind = (typeof ActivityKind)[keyof typeof ActivityKind];

export interface AdminActivity {
  bookingId: string;
  kind: ActivityKind;
  reference: string | null;
  customer: AdminCustomer;
  at: string;
}

/** A period's sales; `paid` and `refused` count payment attempts. */
export interface AdminFigures {
  confirmed: number;
  failed: number;
  cancelled: number;
  paid: number;
  refused: number;
  /** Percentage of the bookings created in the period that are confirmed. */
  conversion: number;
  collected: Money;
  fees: Money;
}

/** `GET /admin/overview`: the figures of the last days. */
export interface AdminOverview extends AdminFigures {
  daily: Array<{
    day: string;
    amount: string;
    confirmed: number;
    created: number;
  }>;
  /** The same figures over the period just before. */
  previous: AdminFigures;
  /** The latest events, newest first, whatever the period. */
  activity: AdminActivity[];
  /** Bookings created over the period, by current status. */
  statuses: Array<{ status: BookingStatus; count: number }>;
  /** The most booked routes among confirmed bookings, best first. */
  routes: Array<{ route: string; airports: string; count: number }>;
  toHandle: number;
}

/** An airport some booking flies to. */
export interface AdminDestination {
  code: string;
  name: string;
}

/** `GET /admin/overview/totals`: the counts above the lists, since the start. */
export interface AdminTotals {
  bookings: { all: number; confirmed: number; waiting: number; failed: number };
  payments: {
    collected: Money;
    succeeded: number;
    underWay: number;
    failed: number;
  };
  accounts: { customers: number; buyers: number; team: number };
}

/** A line of `GET /admin/users`. */
export interface AdminUser extends AdminCustomer {
  role: UserRole;
  createdAt: string;
  bookings: number;
  /** When an admin closed the account; `null` while it is usable. */
  deactivatedAt: string | null;
}

/** `GET /admin/users/:id`: an account and what it did with us. */
export interface AdminUserDetail extends AdminUser {
  /** The phone given for the latest trip. */
  phone: string | null;
  /** Confirmed bookings. */
  trips: number;
  totalPaid: Money;
}
