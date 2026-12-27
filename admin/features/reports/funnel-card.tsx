import type { AdminReport } from '@sky-airlines/contracts';
import { useTranslations } from 'next-intl';
import { RankCard } from './rank-card';

const STEPS = ['created', 'paid', 'confirmed'] as const;

export function FunnelCard({ funnel }: Readonly<{ funnel: AdminReport['funnel'] }>) {
  const t = useTranslations('reports');
  // Nothing booked: an empty card says it better than three zeros.
  const rows = funnel.created
    ? STEPS.map((step) => ({ label: t(`funnel.${step}`), count: funnel[step] }))
    : [];

  return <RankCard title={t('funnel.title')} rows={rows} />;
}
