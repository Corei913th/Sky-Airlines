import { useTranslations } from 'next-intl';
import { StatCards } from '@/components/stat-cards';
import { useTotals } from '@/hooks/queries/overview/use-totals';

export function BookingStats() {
  const t = useTranslations('stats');
  const totals = useTotals().data?.bookings;

  return (
    <StatCards
      stats={[
        { label: t('bookings'), value: totals?.all, icon: 'page' },
        {
          label: t('confirmed'),
          value: totals?.confirmed,
          icon: 'circleCheck',
        },
        { label: t('waiting'), value: totals?.waiting, icon: 'clock' },
        { label: t('failed'), value: totals?.failed, icon: 'warning' },
      ]}
    />
  );
}
