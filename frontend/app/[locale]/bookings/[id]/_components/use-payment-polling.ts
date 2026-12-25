'use client';

import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from '@/i18n/navigation';
import { ROUTES } from '@/constants/routes';
import { useVerifyPayment } from '@/hooks/queries/payments/use-verify-payment';
import { useToast } from '@/hooks/use-toast';
import { BookingPayment, BookingStatus } from '@sky-airlines/contracts';
import { VisibilityState } from '@/constants/visibility-state';

const VERIFY_EVERY_MS = 4000;
// A tick that fires a little late must not make the next one skip.
const TICK_TOLERANCE_MS = 500;
// Consecutive failed checks after which the page stops promising a result.
const MAX_FAILURES = 3;
const CLOCK_TICK_MS = 1000;

export function usePaymentPolling(bookingId: string, timeoutSeconds: number) {
  const router = useRouter();
  const toast = useToast();
  const t = useTranslations('pay');
  const { mutate, isPending } = useVerifyPayment();
  const lastCall = useRef(0);
  const [failures, setFailures] = useState(0);
  const [seconds, setSeconds] = useState(0);

  const verify = useCallback(
    (manual: boolean) => {
      const now = Date.now();
      const minGap = manual ? VERIFY_EVERY_MS : VERIFY_EVERY_MS - TICK_TOLERANCE_MS;
      if (now - lastCall.current < minGap) return;
      lastCall.current = now;
      mutate(bookingId, {
        onError: () => setFailures((count) => count + 1),
        onSuccess: ({ status, payment }) => {
          setFailures(0);
          // A failed payment ends the wait: the booking page says so and offers to pay again.
          if (status === BookingStatus.PENDING && payment !== BookingPayment.FAILED) return;
          if (status === BookingStatus.CONFIRMING || status === BookingStatus.CONFIRMED)
            toast.success(t('received'));
          router.replace(ROUTES.booking(bookingId));
        },
      });
    },
    [bookingId, mutate, router, toast, t],
  );
  const verifyNow = useCallback(() => verify(true), [verify]);

  useEffect(() => {
    const visible = () => document.visibilityState === VisibilityState.VISIBLE;
    const poll = setInterval(() => visible() && verify(false), VERIFY_EVERY_MS);
    const clock = setInterval(() => visible() && setSeconds((s) => s + 1), CLOCK_TICK_MS);
    const onShow = () => visible() && verify(false);
    document.addEventListener('visibilitychange', onShow);
    verify(false);
    return () => {
      clearInterval(poll);
      clearInterval(clock);
      document.removeEventListener('visibilitychange', onShow);
    };
  }, [verify]);

  return {
    seconds,
    timedOut: seconds >= timeoutSeconds || failures >= MAX_FAILURES,
    verifyNow,
    isPending,
  };
}
