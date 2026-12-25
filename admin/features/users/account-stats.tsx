import { useTranslations } from 'next-intl';
import { StatCards } from '@/components/stat-cards';
import { useTotals } from '@/hooks/queries/overview/use-totals';

export function AccountStats() {
  const t = useTranslations('stats');
  const totals = useTotals().data?.accounts;

  return (
    <StatCards
      stats={[
        { label: t('customers'), value: totals?.customers, icon: 'info' },
        { label: t('buyers'), value: totals?.buyers, icon: 'circleCheck' },
        { label: t('team'), value: totals?.team, icon: 'info' },
      ]}
    />
  );
}
