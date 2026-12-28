import { BOOKING_ERROR, type Money } from '@sky-airlines/contracts';
import { errorData, type ApiError } from '@/lib/api-error';
import { translate } from '@/lib/i18n/translate';

export const OutcomeKind = {
  PRICE: 'price',
  GONE: 'gone',
  DOCUMENTS: 'documents',
  MISMATCH: 'mismatch',
  SEAT: 'seat',
  BAGGAGE: 'baggage',
  FAILED: 'failed',
} as const;
export type OutcomeKind = (typeof OutcomeKind)[keyof typeof OutcomeKind];

export type Outcome =
  | { kind: typeof OutcomeKind.PRICE; total: Money }
  | { kind: typeof OutcomeKind.GONE }
  | { kind: typeof OutcomeKind.DOCUMENTS }
  | { kind: typeof OutcomeKind.MISMATCH }
  | { kind: typeof OutcomeKind.SEAT }
  | { kind: typeof OutcomeKind.BAGGAGE }
  | { kind: typeof OutcomeKind.FAILED };

/** What the screen must show for a failed booking request; null when a toast already said it. */
export function outcomeOf(error: unknown, notify: (message: string) => unknown): Outcome | null {
  const { status } = error as ApiError;
  const data = errorData<{ code?: string; total?: Money }>(error);
  if (data?.code === BOOKING_ERROR.PRICE_CHANGED && data.total) {
    return { kind: OutcomeKind.PRICE, total: data.total };
  }
  if (status === 410 || data?.code === BOOKING_ERROR.OFFER_GONE) return { kind: OutcomeKind.GONE };
  if (data?.code === BOOKING_ERROR.IDENTITY_DOCUMENTS_REQUIRED) {
    return { kind: OutcomeKind.DOCUMENTS };
  }
  if (data?.code === BOOKING_ERROR.TRAVELLERS_MISMATCH) return { kind: OutcomeKind.MISMATCH };
  if (data?.code === BOOKING_ERROR.SEAT_UNAVAILABLE) return { kind: OutcomeKind.SEAT };
  if (data?.code === BOOKING_ERROR.BAGGAGE_UNAVAILABLE) return { kind: OutcomeKind.BAGGAGE };
  if (status === 429) {
    notify(translate('TOO_MANY_REQUESTS'));
    return null;
  }
  return { kind: OutcomeKind.FAILED };
}
