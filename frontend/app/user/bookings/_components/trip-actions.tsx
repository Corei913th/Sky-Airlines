'use client';

import Link from 'next/link';
import { ArrowRight, CreditCard, Download, Loader2 } from 'lucide-react';
import type { Booking, BookingStatus } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { useDownloadTicket } from '@/hooks/queries/bookings/use-download-ticket';
import { CancelTripDialog } from './cancel-trip-dialog';

const MAIN = 'h-12 w-full text-base font-bold';
const SECOND = 'h-12 w-full px-4 text-base';

export function TripActions({
  booking,
  status,
}: Readonly<{ booking: Booking; status: BookingStatus }>) {
  const download = useDownloadTicket();
  const hasMain = status === 'PENDING' || status === 'CONFIRMED';

  return (
    <div className="flex flex-col justify-end gap-2 md:w-48 md:self-stretch">
      {status === 'PENDING' && (
        <Button
          className={MAIN}
          nativeButton={false}
          render={<Link href={ROUTES.payment(booking.id)} />}
        >
          Payer
          <CreditCard aria-hidden className="size-5" />
        </Button>
      )}
      {status === 'CONFIRMED' && (
        <Button
          className={MAIN}
          disabled={download.isPending}
          onClick={() => download.mutate(booking.id)}
        >
          {download.isPending ? 'Téléchargement…' : 'Télécharger le billet'}
          {download.isPending ? (
            <Loader2 aria-hidden className="size-5 animate-spin motion-reduce:animate-none" />
          ) : (
            <Download aria-hidden className="size-5" />
          )}
        </Button>
      )}
      <Button
        variant={hasMain ? 'outline' : 'default'}
        className={hasMain ? SECOND : MAIN}
        nativeButton={false}
        render={<Link href={ROUTES.booking(booking.id)} />}
      >
        Voir
        {!hasMain && <ArrowRight aria-hidden className="size-5" />}
      </Button>
      {status === 'PENDING' && <CancelTripDialog bookingId={booking.id} />}
    </div>
  );
}
