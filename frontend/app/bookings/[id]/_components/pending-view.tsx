'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Hourglass } from 'lucide-react';
import type { Booking } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { formatMoney } from '@/lib/format-money';
import { formatClock } from '../_lib/format-clock';
import { isExpired } from '../_lib/is-expired';
import { BookingTrip } from './booking-trip';
import { CancelBookingDialog } from './cancel-booking-dialog';
import { ClosedView } from './closed-view';

const CLOCK_TICK_MS = 1000;

export function PendingView({ booking }: Readonly<{ booking: Booking }>) {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const clock = setInterval(() => setNow(Date.now()), CLOCK_TICK_MS);
    return () => clearInterval(clock);
  }, []);

  if (booking.expiresAt && isExpired(booking.expiresAt)) {
    return <ClosedView kind="EXPIRED" booking={booking} />;
  }
  const left = booking.expiresAt
    ? Math.max(0, Math.floor((Date.parse(booking.expiresAt) - now) / CLOCK_TICK_MS))
    : null;

  return (
    <div className="space-y-6">
      <section role="status" className="space-y-3 rounded-xl border bg-card p-6 text-center">
        <Hourglass aria-hidden className="mx-auto size-8 text-primary" />
        <h1 className="text-2xl font-bold">Réservation en attente de paiement</h1>
        {left !== null && (
          <p aria-hidden className="text-sm tabular-nums text-muted-foreground">
            Tarif valable encore {formatClock(left)}
          </p>
        )}
        <div className="mx-auto flex max-w-sm flex-col gap-2">
          <Button
            className="min-h-11"
            nativeButton={false}
            render={<Link href={ROUTES.payment(booking.id)} />}
          >
            Payer {formatMoney(booking.total)}
          </Button>
          <CancelBookingDialog bookingId={booking.id} label="Annuler la réservation" />
        </div>
      </section>
      <BookingTrip booking={booking} />
    </div>
  );
}
