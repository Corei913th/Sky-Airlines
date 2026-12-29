'use client';

import { useTranslations } from 'next-intl';
import { useTheme } from 'next-themes';
import { useCallback, useState } from 'react';
import type { Booking } from '@sky-airlines/contracts';
import { FormAlert } from '@/components/form-alert';
import { useBooking } from '@/hooks/queries/bookings/use-booking';
import { useVerifyPayment } from '@/hooks/queries/payments/use-verify-payment';
import { ChangeMethodButton } from './change-method-button';
import { ClosedKind, ClosedView } from './closed-view';
import { PaymentWaiting } from './payment-waiting';
import { useCardForm } from './use-card-form';
import { useTimeReached } from './use-time-reached';

// The frame's own border would otherwise eat into the form's height and bring a scrollbar.
const BORDERS_PX = 2;
// A form that has said nothing by then is not coming: blocked, offline, or our site not allowed to show it.
const SILENT_AFTER_MS = 15_000;
// A card sent in the offer's last minute would be debited for a ticket we can no longer buy.
const OFFER_MARGIN_MS = 60_000;

type CardFormProps = {
  booking: Booking;
  src: string;
  onClosed: () => void;
  onLeft: () => void;
};

// The provider's card form, inside our page: card data never reaches us.
export function CardForm({ booking, src, onClosed, onLeft }: Readonly<CardFormProps>) {
  const t = useTranslations('pay');
  const { resolvedTheme } = useTheme();
  const bookingId = booking.id;
  const [sent, setSent] = useState(false);
  const [openedAt] = useState(Date.now);
  const silent = useTimeReached(openedAt + SILENT_AFTER_MS);
  const offerOver = useTimeReached(
    booking.expiresAt ? Date.parse(booking.expiresAt) - OFFER_MARGIN_MS : Infinity,
  );
  // Kept as first shown: a new address would reload the form and wipe the typed card.
  const [url] = useState(() => (resolvedTheme ? `${src}&theme=${resolvedTheme}` : src));
  const { mutate: verify } = useVerifyPayment();
  const succeeded = useCallback(() => setSent(true), []);
  // A closed session is settled by the server first, or paying again would reopen the same dead form.
  const closed = useCallback(
    () => verify(bookingId, { onSettled: onClosed }),
    [verify, bookingId, onClosed],
  );
  const { frame, height, heard, processing } = useCardForm(src, succeeded, closed);
  // In case the form's message is lost: the page leaves as soon as our server says the booking is paid.
  useBooking(bookingId, { poll: true });

  // The form's word proves nothing: the server is asked until it says the booking is paid.
  if (sent) return <PaymentWaiting bookingId={bookingId} title={t('checking')} />;

  // A payment already sent keeps its form: its answer is still to come.
  if (offerOver && !processing) {
    return <ClosedView kind={ClosedKind.UNAVAILABLE} booking={booking} />;
  }

  return (
    <div className="space-y-3">
      {silent && !heard && <FormAlert>{t('cardFormSilent')}</FormAlert>}
      <iframe
        ref={frame}
        src={url}
        title={t('card')}
        allow="payment"
        style={{ height: height + BORDERS_PX }}
        className="w-full rounded-xl border bg-card shadow-sm"
      />
      {/* The button is the provider's: all we can do is say not to press it again. */}
      {processing && <FormAlert>{t('cardProcessing')}</FormAlert>}
      {!processing && <ChangeMethodButton bookingId={bookingId} onLeft={onLeft} />}
    </div>
  );
}
