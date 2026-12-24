'use client';

import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import PageContainer from '@/components/layout/page-container';
import { PaymentBadge, StatusBadge } from '@/components/status-badge';
import { Failed, Loading } from '@/components/states';
import { Button } from '@/components/ui/button';
import { useBooking } from '@/hooks/queries/bookings/use-booking';
import { useDownloadTicket } from '@/hooks/queries/bookings/use-download-ticket';
import { BookingSheet } from '@/features/bookings/detail/booking-sheet';

export default function BookingPage() {
  const t = useTranslations();
  const { id } = useParams<{ id: string }>();
  const { data, isError, refetch } = useBooking(id);
  const ticket = useDownloadTicket();

  return (
    <PageContainer>
      <div className="space-y-6">
        {isError && <Failed onRetry={refetch} />}
        {!data && !isError && <Loading />}
        {data && (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-semibold tracking-tight">
                {data.reference ?? data.id.slice(0, 8).toUpperCase()}
              </h1>
              <StatusBadge status={data.status} />
              <PaymentBadge payment={data.payment} />
              {data.supplierOrderId && (
                <span className="text-muted-foreground text-sm">
                  {t('bookings.order')} : {data.supplierOrderId}
                </span>
              )}
              {data.status === 'CONFIRMED' && (
                <Button
                  className="ml-auto"
                  disabled={ticket.isPending}
                  onClick={() => ticket.mutate(data.id)}
                >
                  <Icons.fileTypePdf />
                  {t('bookings.ticket')}
                </Button>
              )}
            </div>
            <BookingSheet booking={data} />
          </>
        )}
      </div>
    </PageContainer>
  );
}
