'use client';

import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useCallback, useState } from 'react';
import { useBooking } from '@/hooks/queries/bookings/use-booking';
import { useVerifyPayment } from '@/hooks/queries/payments/use-verify-payment';
import { PaymentWaiting } from './payment-waiting';
import { useCardForm } from './use-card-form';

// The frame's own border would otherwise eat into the form's height and bring a scrollbar.
const BORDERS_PX = 2;

type CardFormProps = { bookingId: string; src: string; onClosed: () => void };

// The provider's card form, inside our page: card data never reaches us.
export function CardForm({ bookingId, src, onClosed }: Readonly<CardFormProps>) {
  const t = useTranslations('pay');
  const { resolvedTheme } = useTheme();
  const [sent, setSent] = useState(false);
  // Kept as first shown: a new address would reload the form and wipe the typed card.
  const [url] = useState(() => (resolvedTheme ? `${src}&theme=${resolvedTheme}` : src));
  const { mutate: verify } = useVerifyPayment();
  const succeeded = useCallback(() => setSent(true), []);
  // A closed session is settled by the server first, or paying again would reopen the same dead form.
  const closed = useCallback(
    () => verify(bookingId, { onSettled: onClosed }),
    [verify, bookingId, onClosed],
  );
  const { frame, height } = useCardForm(src, succeeded, closed);
  // In case the form's message is lost: the page leaves as soon as our server says the booking is paid.
  useBooking(bookingId, { poll: true });

  // The form's word proves nothing: the server is asked until it says the booking is paid.
  if (sent) return <PaymentWaiting bookingId={bookingId} title={t('checking')} />;

  return (
    <iframe
      ref={frame}
      src={url}
      title={t('card')}
      style={{ height: height + BORDERS_PX }}
      className="w-full rounded-xl border bg-card shadow-sm"
    />
  );
}
