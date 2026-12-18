'use client';

import Link from 'next/link';
import { Download, Loader2 } from 'lucide-react';
import type { Booking, BookingStatus } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { useDownloadTicket } from '@/hooks/queries/bookings/use-download-ticket';
import { CancelTripDialog } from './cancel-trip-dialog';

export function TripActions({
  booking,
  status,
}: Readonly<{ booking: Booking; status: BookingStatus }>) {
  const download = useDownloadTicket();

  return (
    <div className="flex flex-wrap items-center gap-2 sm:w-44 sm:flex-col sm:items-stretch">
      {status === 'PENDING' && (
        <Button
          className="h-11 px-4"
          nativeButton={false}
          render={<Link href={ROUTES.payment(booking.id)} />}
        >
          Payer
        </Button>
      )}
      <Button
        variant="outline"
        className="h-11 px-4"
        nativeButton={false}
        render={<Link href={ROUTES.booking(booking.id)} />}
      >
        Voir
      </Button>
      {status === 'PENDING' && <CancelTripDialog bookingId={booking.id} />}
      {status === 'CONFIRMED' && (
        <Button
          variant="outline"
          className="h-11 px-4"
          disabled={download.isPending}
          onClick={() => download.mutate(booking.id)}
        >
          {download.isPending ? <Loader2 aria-hidden className="animate-spin" /> : <Download />}
          {download.isPending ? 'Téléchargement…' : 'Télécharger le billet'}
        </Button>
      )}
    </div>
  );
}
