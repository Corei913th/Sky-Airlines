'use client';

import { useEffect } from 'react';
import { useWatch, type Control } from 'react-hook-form';
import type { BookingFormValues } from './booking-form';
import { clearDraft, writeDraft } from './booking-draft';

// Wait for a pause in typing before writing, so a keystroke is not a storage write.
const WRITE_DELAY_MS = 500;

export function useDraftWriter(
  offerId: string,
  control: Control<BookingFormValues>,
  blank: string,
) {
  const values = useWatch({ control });

  useEffect(() => {
    const timer = setTimeout(() => {
      if (JSON.stringify(values) === blank) clearDraft(offerId);
      else writeDraft(offerId, values as BookingFormValues);
    }, WRITE_DELAY_MS);
    return () => clearTimeout(timer);
  }, [values, offerId, blank]);
}
