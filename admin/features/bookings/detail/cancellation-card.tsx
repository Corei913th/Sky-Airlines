'use client';

import {
  type AdminBookingDetail,
  type AdminCancellation,
  BookingStatus,
} from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { LoadingButton } from '@/components/ui/loading-button';
import { useMoneyAction } from '@/hooks/queries/bookings/use-money-action';
import { adminApi } from '@/lib/admin-api';
import { dateTime, money } from '@/lib/format';
import { CancelDialog } from './cancel-dialog';
import { DetailCard } from './detail-card';
import { Fact } from './fact';

type CancellationCardProps = Readonly<{
  booking: AdminBookingDetail;
  cancellation: AdminCancellation | null;
}>;

export function CancellationCard({ booking, cancellation }: CancellationCardProps) {
  const t = useTranslations('cancellation');
  const locale = useLocale();
  const quote = useMoneyAction(() => adminApi.quoteCancellation(booking.id), {
    refusals: { 422: 'cancellation.notAllowed' },
  });
  const confirm = useMoneyAction(
    (quoteId: string) => adminApi.confirmCancellation(booking.id, { quoteId }),
    {
      done: 'cancellation.done',
      refusals: { 409: 'cancellation.expired', 422: 'cancellation.expired' },
    },
  );
  const cancellable = booking.status === BookingStatus.CONFIRMED;
  const refund = cancellation?.supplierRefund
    ? money(cancellation.supplierRefund, locale)
    : t('unknown');

  return (
    <DetailCard icon="close" title={t('title')}>
      {!cancellation && <p className="text-muted-foreground">{t('intro')}</p>}
      {cancellation && (
        <div className="space-y-2">
          <Fact label={t('supplierRefund')} className="text-lg">
            {refund}
          </Fact>
          {cancellation.refundTo && (
            <Fact label={t('to')}>{t(`destinations.${cancellation.refundTo}`)}</Fact>
          )}
          {cancellation.confirmedAt && (
            <Fact label={t('cancelledOn')}>{dateTime(cancellation.confirmedAt, locale)}</Fact>
          )}
        </div>
      )}
      {cancellable && (
        <div className="flex flex-wrap gap-2">
          <LoadingButton
            variant="outline"
            loading={quote.isPending}
            onClick={() => quote.mutate(undefined)}
          >
            {t(cancellation ? 'quoteAgain' : 'quote')}
          </LoadingButton>
          {cancellation && (
            <CancelDialog
              refund={refund}
              loading={confirm.isPending}
              onConfirm={(close) => confirm.mutate(cancellation.quoteId, { onSettled: close })}
            />
          )}
        </div>
      )}
    </DetailCard>
  );
}
