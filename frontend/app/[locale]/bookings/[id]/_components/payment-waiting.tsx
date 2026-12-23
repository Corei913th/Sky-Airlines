'use client';

import { useEffect, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Loader2, RefreshCw, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatClock } from '../_lib/format-clock';
import { formatPhone } from '../_lib/format-phone';
import { usePaymentPolling } from './use-payment-polling';
import { WaitingTimeout } from './waiting-timeout';

// Mobile Money: 3 minutes to validate the prompt before saying we have no confirmation.
const PHONE_TIMEOUT_SECONDS = 180;
// Card return: 90 seconds before pointing the payer to their trips.
const RETURN_TIMEOUT_SECONDS = 90;

type PaymentWaitingProps = {
  bookingId: string;
  title: string;
  phone?: string;
  notice?: string;
  onRetry?: () => void;
  retrying?: boolean;
};

export function PaymentWaiting({
  bookingId,
  title,
  phone,
  notice,
  onRetry,
  retrying = false,
}: Readonly<PaymentWaitingProps>) {
  const reduceMotion = useReducedMotion();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const Heading = phone ? 'h2' : 'h1';
  const timeout = phone ? PHONE_TIMEOUT_SECONDS : RETURN_TIMEOUT_SECONDS;
  const { seconds, timedOut, verifyNow, isPending } = usePaymentPolling(bookingId, timeout);

  useEffect(() => titleRef.current?.focus(), []);

  if (timedOut) {
    return (
      <WaitingTimeout
        bookingId={bookingId}
        onVerify={verifyNow}
        verifying={isPending}
        onRetry={onRetry}
        retrying={retrying}
      />
    );
  }

  return (
    <section
      role="status"
      className="space-y-4 rounded-xl border bg-card p-4 text-center shadow-sm sm:p-6"
    >
      <motion.div
        className="mx-auto flex size-16 items-center justify-center rounded-full bg-primary/10 text-primary"
        animate={reduceMotion ? undefined : { scale: [1, 1.08, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        {phone ? (
          <Smartphone aria-hidden className="size-8" />
        ) : (
          <Loader2 aria-hidden className="size-8 animate-spin motion-reduce:animate-none" />
        )}
      </motion.div>
      <Heading ref={titleRef} tabIndex={-1} className="text-2xl font-bold outline-none">
        {title}
      </Heading>
      {phone && (
        <p className="text-base text-foreground">
          Une demande a été envoyée au +237 {formatPhone(phone)}. Validez-la pour finir. Cette page
          se met à jour toute seule.
        </p>
      )}
      {notice && <p className="text-base text-foreground">{notice}</p>}
      <p aria-hidden className="text-sm tabular-nums text-muted-foreground">
        En attente depuis {formatClock(seconds)}
      </p>
      {phone && (
        <Button
          className="h-12 w-full text-base font-bold"
          onClick={verifyNow}
          disabled={isPending}
        >
          J’ai validé : vérifier maintenant
          <RefreshCw aria-hidden className="size-5" />
        </Button>
      )}
    </section>
  );
}
