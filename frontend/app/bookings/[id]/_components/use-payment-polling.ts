'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ROUTES } from '@/constants/routes';
import { useVerifyPayment } from '@/hooks/queries/payments/use-verify-payment';
import { useToast } from '@/hooks/use-toast';

const VERIFY_EVERY_MS = 4000;
const CLOCK_TICK_MS = 1000;

export function usePaymentPolling(bookingId: string, timeoutSeconds: number) {
  const router = useRouter();
  const toast = useToast();
  const { mutate, isPending } = useVerifyPayment();
  const lastAuto = useRef(0);
  const lastManual = useRef(0);
  const [seconds, setSeconds] = useState(0);

  const verify = useCallback(
    (manual: boolean) => {
      const last = manual ? lastManual : lastAuto;
      const now = Date.now();
      if (now - last.current < VERIFY_EVERY_MS) return;
      last.current = now;
      mutate(bookingId, {
        onSuccess: ({ status }) => {
          if (status === 'PENDING') return;
          if (status === 'CONFIRMING' || status === 'CONFIRMED') toast.success('Paiement reçu');
          router.replace(ROUTES.booking(bookingId));
        },
      });
    },
    [bookingId, mutate, router, toast],
  );
  const verifyNow = useCallback(() => verify(true), [verify]);

  useEffect(() => {
    const visible = () => document.visibilityState === 'visible';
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

  return { seconds, timedOut: seconds >= timeoutSeconds, verifyNow, isPending };
}
