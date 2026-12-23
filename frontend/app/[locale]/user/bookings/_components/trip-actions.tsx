'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CreditCard, Download, Eye, Loader2 } from 'lucide-react';
import type { Booking, BookingStatus } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { useDownloadTicket } from '@/hooks/queries/bookings/use-download-ticket';
import { CancelTripDialog } from './cancel-trip-dialog';

const MAIN = 'h-12 w-full px-5 text-sm font-bold sm:text-base';
const SECOND = 'h-12 w-full px-5 text-base';

export function TripActions({
  booking,
  status,
}: Readonly<{ booking: Booking; status: BookingStatus }>) {
  const download = useDownloadTicket();
  const t = useTranslations('trips');
  const hasMain = status === 'PENDING' || status === 'CONFIRMED';

  return (
    <div className="flex flex-col justify-end gap-2 md:w-60 md:self-stretch">
      {status === 'PENDING' && (
        <Button
          className={MAIN}
          nativeButton={false}
          render={<Link href={ROUTES.payment(booking.id)} />}
        >
          {t('pay')}
          <CreditCard aria-hidden className="size-4" />
        </Button>
      )}
      {status === 'CONFIRMED' && (
        <Button
          className={MAIN}
          disabled={download.isPending}
          onClick={() => download.mutate(booking.id)}
        >
          {t(download.isPending ? 'downloading' : 'download')}
          {download.isPending ? (
            <Loader2 aria-hidden className="size-4 animate-spin motion-reduce:animate-none" />
          ) : (
            <Download aria-hidden className="size-4" />
          )}
        </Button>
      )}
      <Button
        variant={hasMain ? 'outline' : 'default'}
        className={hasMain ? SECOND : MAIN}
        nativeButton={false}
        render={<Link href={ROUTES.booking(booking.id)} />}
      >
        {t('view')}
        <Eye aria-hidden className="size-4" />
      </Button>
      {status === 'PENDING' && <CancelTripDialog bookingId={booking.id} />}
    </div>
  );
}
