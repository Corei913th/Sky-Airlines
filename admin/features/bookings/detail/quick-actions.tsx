import Link from 'next/link';
import { type AdminBookingDetail, BookingStatus } from '@sky-airlines/contracts';
import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { Button, buttonVariants } from '@/components/ui/button';
import { useCopy } from '@/hooks/use-copy';
import { useDownloadTicket } from '@/hooks/queries/bookings/use-download-ticket';
import { ROUTES } from '@/config/routes';

type QuickActionsProps = Readonly<{ booking: AdminBookingDetail; actionable?: boolean }>;

export function QuickActions({ booking, actionable }: QuickActionsProps) {
  const t = useTranslations('bookings');
  const ticket = useDownloadTicket();
  const copy = useCopy();
  const { contact, reference, supplierOrderId } = booking;
  const outline = buttonVariants({ variant: 'outline' });

  return (
    <div className="bg-muted/40 flex flex-wrap gap-2 border-t px-6 py-3">
      {actionable && (
        <Link href={ROUTES.todo} className={buttonVariants()}>
          <Icons.warning />
          {t('handle')}
        </Link>
      )}
      {booking.status === BookingStatus.CONFIRMED && (
        <Button disabled={ticket.isPending} onClick={() => ticket.mutate(booking.id)}>
          <Icons.fileTypePdf />
          {t('ticket')}
        </Button>
      )}
      <a href={`mailto:${contact.email}`} className={outline}>
        <Icons.send />
        {t('sendEmail')}
      </a>
      {contact.phone && (
        <a href={`tel:${contact.phone}`} className={outline}>
          <Icons.phone />
          {t('call')}
        </a>
      )}
      {reference && (
        <Button variant="outline" onClick={() => copy(reference)}>
          <Icons.page />
          {t('copyReference')}
        </Button>
      )}
      {supplierOrderId && (
        <Button variant="outline" onClick={() => copy(supplierOrderId)}>
          <Icons.externalLink />
          {t('copyOrder')}
        </Button>
      )}
    </div>
  );
}
