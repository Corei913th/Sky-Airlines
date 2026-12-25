'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { CreditCard, Download, Eye, Loader2 } from 'lucide-react';
import { BookingStatus, type Booking } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import { awaitsPayment } from '@/lib/awaits-payment';
import { canPay } from '@/lib/can-pay';
import { useDownloadTicket } from '@/hooks/queries/bookings/use-download-ticket';
import { CancelTripDialog } from './cancel-trip-dialog';

const MAIN = 'h-11 grow px-4 text-sm font-bold sm:grow-0';
const SECOND = 'h-11 grow px-4 text-sm sm:grow-0';

export function TripActions({
  booking,
  status,
}: Readonly<{ booking: Booking; status: BookingStatus }>) {
  const download = useDownloadTicket();
  const t = useTranslations('trips');
  const payable = status === BookingStatus.PENDING && canPay(booking, Date.now());
  const hasMain = payable || status === BookingStatus.CONFIRMED;

  return (
    <div className="flex grow flex-wrap justify-end gap-2">
      {payable && (
        <Button
          className={MAIN}
          nativeButton={false}
          render={<Link href={ROUTES.payment(booking.id)} />}
        >
          {t('pay')}
          <CreditCard aria-hidden className="size-4" />
        </Button>
      )}
      {status === BookingStatus.CONFIRMED && (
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
      {status === BookingStatus.PENDING && awaitsPayment(booking) && (
        <CancelTripDialog bookingId={booking.id} />
      )}
    </div>
  );
}
