import { type AdminBookingMoney, BookingStatus } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { dateTime, money } from '@/lib/format';
import { DetailCard } from './detail-card';
import { Fact } from './fact';
import { RefundForm } from './refund-form';

// While a ticket may still be bought, refunding would give the money back and fly the traveller.
const BUYING: BookingStatus[] = [BookingStatus.PENDING, BookingStatus.CONFIRMING];

type RefundCardProps = Readonly<{
  bookingId: string;
  status: BookingStatus;
  data: AdminBookingMoney;
}>;

export function RefundCard({ bookingId, status, data }: RefundCardProps) {
  const t = useTranslations('refunds');
  const locale = useLocale();

  return (
    <DetailCard icon="billing" title={t('title')}>
      <Fact label={t('left')} className="text-lg">
        {money(data.refundable, locale)}
      </Fact>
      {data.refunds.map((refund) => (
        <Fact
          key={refund.reference}
          label={`${dateTime(refund.createdAt, locale)} · ${refund.reference}`}
        >
          {money(refund.amount, locale)}
        </Fact>
      ))}
      {BUYING.includes(status) && <p className="text-muted-foreground">{t('wait')}</p>}
      {!BUYING.includes(status) && Number(data.refundable.amount) > 0 && (
        <div className="border-t pt-4">
          <RefundForm bookingId={bookingId} currency={data.refundable.currency} />
        </div>
      )}
    </DetailCard>
  );
}
