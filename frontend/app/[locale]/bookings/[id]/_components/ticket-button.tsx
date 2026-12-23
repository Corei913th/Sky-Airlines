'use client';

import { useTranslations } from 'next-intl';
import { Download, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDownloadTicket } from '@/hooks/queries/bookings/use-download-ticket';

export function TicketButton({ bookingId }: Readonly<{ bookingId: string }>) {
  const { mutate, isPending } = useDownloadTicket();
  const t = useTranslations('booking');

  return (
    <Button
      className="h-12 w-full text-base font-bold"
      onClick={() => mutate(bookingId)}
      disabled={isPending}
    >
      {t('download')}
      {isPending ? (
        <Loader2 aria-hidden className="size-5 animate-spin motion-reduce:animate-none" />
      ) : (
        <Download aria-hidden className="size-5" />
      )}
    </Button>
  );
}
