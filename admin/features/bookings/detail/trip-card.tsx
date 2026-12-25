import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { useTranslations } from 'next-intl';
import { DetailCard } from './detail-card';
import { SegmentRow } from './segment-row';

export function TripCard({ slices }: Readonly<{ slices: AdminBookingDetail['slices'] }>) {
  const t = useTranslations('bookings');

  return (
    <DetailCard icon="send" title={t('trip')}>
      {slices.map((slice) => (
        <section key={slice.departingAt} className="space-y-2">
          <h3 className="text-base font-semibold">
            {slice.originName} → {slice.destinationName}
          </h3>
          {slice.segments.map((segment) => (
            <SegmentRow key={segment.departingAt} segment={segment} />
          ))}
        </section>
      ))}
    </DetailCard>
  );
}
