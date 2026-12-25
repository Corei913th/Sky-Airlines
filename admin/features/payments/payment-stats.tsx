import { useLocale, useTranslations } from 'next-intl';
import { StatCards } from '@/components/stat-cards';
import { useTotals } from '@/hooks/queries/overview/use-totals';
import { money } from '@/lib/format';

export function PaymentStats() {
  const t = useTranslations('stats');
  const locale = useLocale();
  const totals = useTotals().data?.payments;

  return (
    <StatCards
      stats={[
        {
          label: t('collected'),
          value: totals && money(totals.collected, locale),
          icon: 'creditCard',
        },
        {
          label: t('succeeded'),
          value: totals?.succeeded,
          icon: 'circleCheck',
        },
        { label: t('underWay'), value: totals?.underWay, icon: 'clock' },
        { label: t('refused'), value: totals?.failed, icon: 'warning' },
      ]}
    />
  );
}
