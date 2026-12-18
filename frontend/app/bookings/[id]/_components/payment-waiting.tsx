'use client';

import { motion } from 'framer-motion';
import { Loader2, Smartphone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatClock } from '../_lib/format-clock';
import { formatPhone } from '../_lib/format-phone';
import { usePaymentPolling } from './use-payment-polling';
import { WaitingTimeout } from './waiting-timeout';

const PHONE_TIMEOUT_SECONDS = 180;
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
  const timeout = phone ? PHONE_TIMEOUT_SECONDS : RETURN_TIMEOUT_SECONDS;
  const { seconds, timedOut, verifyNow, isPending } = usePaymentPolling(bookingId, timeout);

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
    <section role="status" className="space-y-4 rounded-xl border bg-card p-6 text-center">
      <motion.div
        className="mx-auto flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary"
        animate={{ scale: [1, 1.08, 1] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        {phone ? (
          <Smartphone aria-hidden className="size-7" />
        ) : (
          <Loader2 aria-hidden className="size-7 animate-spin" />
        )}
      </motion.div>
      <h2 className="text-xl font-bold">{title}</h2>
      {phone && (
        <p className="text-sm text-muted-foreground">
          Une demande a été envoyée au +237 {formatPhone(phone)}. Validez-la pour finir. Cette page
          se met à jour toute seule.
        </p>
      )}
      {notice && <p className="text-sm text-muted-foreground">{notice}</p>}
      <p className="text-sm tabular-nums text-muted-foreground">
        En attente depuis {formatClock(seconds)}
      </p>
      {phone && (
        <Button
          variant="outline"
          className="min-h-11 w-full"
          onClick={verifyNow}
          disabled={isPending}
        >
          J’ai validé : vérifier maintenant
        </Button>
      )}
    </section>
  );
}
