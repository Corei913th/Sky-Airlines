'use client';

import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useCallback, useState } from 'react';
import { PaymentWaiting } from './payment-waiting';
import { useCardForm } from './use-card-form';

// The frame's own border would otherwise eat into the form's height and bring a scrollbar.
const BORDERS_PX = 2;

type CardFormProps = { bookingId: string; src: string; onClosed: () => void };

/** The provider's card form, inside our page: card data never reaches us. */
export function CardForm({ bookingId, src, onClosed }: Readonly<CardFormProps>) {
  const t = useTranslations('pay');
  const { resolvedTheme } = useTheme();
  const [sent, setSent] = useState(false);
  const succeeded = useCallback(() => setSent(true), []);
  const { frame, height } = useCardForm(src, succeeded, onClosed);

  // The form's word proves nothing: the server is asked until it says the booking is paid.
  if (sent) return <PaymentWaiting bookingId={bookingId} title={t('checking')} />;

  return (
    <iframe
      ref={frame}
      src={resolvedTheme ? `${src}&theme=${resolvedTheme}` : src}
      title={t('card')}
      allow="payment"
      style={{ height: height + BORDERS_PX }}
      className="w-full rounded-xl border bg-card shadow-sm"
    />
  );
}
