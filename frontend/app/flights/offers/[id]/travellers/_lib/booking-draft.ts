import type { BookingFormValues } from './booking-form';

// Everything typed on this page lives under this prefix, one key per offer, and dies with the tab.
const DRAFT_PREFIX = 'booking-draft:';

const keyOf = (offerId: string) => `${DRAFT_PREFIX}${offerId}`;

export function readDraft(offerId: string, slotCount: number): BookingFormValues | undefined {
  try {
    const raw = sessionStorage.getItem(keyOf(offerId));
    const draft = raw ? (JSON.parse(raw) as BookingFormValues) : undefined;
    return draft?.passengers?.length === slotCount ? draft : undefined;
  } catch {
    return undefined;
  }
}

export function writeDraft(offerId: string, values: BookingFormValues) {
  try {
    sessionStorage.setItem(keyOf(offerId), JSON.stringify(values));
  } catch {
    // Storage full or blocked: the form still works, it just is not kept.
  }
}

export const clearDraft = (offerId: string) => sessionStorage.removeItem(keyOf(offerId));

export function clearAllDrafts() {
  Object.keys(sessionStorage)
    .filter((key) => key.startsWith(DRAFT_PREFIX))
    .forEach((key) => sessionStorage.removeItem(key));
}
