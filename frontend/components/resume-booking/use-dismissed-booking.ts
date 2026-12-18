'use client';

import { useCallback, useEffect, useState } from 'react';

const KEY_PREFIX = 'resume-booking-dismissed:';

export function useDismissedBooking(bookingId: string | undefined) {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (!bookingId) return;
    try {
      setDismissed(sessionStorage.getItem(KEY_PREFIX + bookingId) !== null);
    } catch {
      setDismissed(false);
    }
  }, [bookingId]);

  const dismiss = useCallback(() => {
    setDismissed(true);
    if (!bookingId) return;
    try {
      sessionStorage.setItem(KEY_PREFIX + bookingId, '1');
    } catch {
      // Private mode: the banner stays hidden until the page is reloaded.
    }
  }, [bookingId]);

  return { dismissed, dismiss };
}
