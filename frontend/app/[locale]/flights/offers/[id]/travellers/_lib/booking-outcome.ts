import { BOOKING_ERROR } from '@sky-airlines/contracts';
import type { Money } from '@sky-airlines/contracts';
import { errorData, type ApiError } from '@/lib/api-error';
import { translate } from '@/lib/i18n/translate';

export type Outcome =
  | { kind: 'price'; total: Money }
  | { kind: 'gone' }
  | { kind: 'documents' }
  | { kind: 'mismatch' }
  | { kind: 'seat' }
  | { kind: 'failed' };

/** What the screen must show for a failed booking request; null when a toast already said it. */
export function outcomeOf(error: unknown, notify: (message: string) => unknown): Outcome | null {
  const { status } = error as ApiError;
  const data = errorData<{ code?: string; total?: Money }>(error);
  if (data?.code === BOOKING_ERROR.PRICE_CHANGED && data.total) {
    return { kind: 'price', total: data.total };
  }
  if (status === 410 || data?.code === BOOKING_ERROR.OFFER_GONE) return { kind: 'gone' };
  if (data?.code === BOOKING_ERROR.IDENTITY_DOCUMENTS_REQUIRED) {
    return { kind: 'documents' };
  }
  if (data?.code === BOOKING_ERROR.TRAVELLERS_MISMATCH) return { kind: 'mismatch' };
  if (data?.code === BOOKING_ERROR.SEAT_UNAVAILABLE) return { kind: 'seat' };
  if (status === 429) {
    notify(translate('TOO_MANY_REQUESTS'));
    return null;
  }
  return { kind: 'failed' };
}
