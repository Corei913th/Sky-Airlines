import type { AdminOverview } from '@sky-airlines/contracts';
import { useLocale, useTranslations } from 'next-intl';
import { money } from '@/lib/format';
import { ActivityTile } from './activity-tile';
import { BookingsTile } from './bookings-tile';
import { KpiTile } from './kpi-tile';
import { RecentBookingsTile } from './recent-bookings-tile';
import { RevenueTile, type Period } from './revenue-tile';
import { RoutesTile } from './routes-tile';
import { StatusTile } from './status-tile';
import { TodoTile } from './todo-tile';

type GridProps = Readonly<{
  overview: AdminOverview;
  days: Period;
  onDays: (days: Period) => void;
}>;

// The starter's bento grid: 1 column on phones, 2 on tablets, 4 on desktop.
export function OverviewGrid({ overview, days, onDays }: GridProps) {
  const t = useTranslations('overview');
  const locale = useLocale();
  const { previous, daily } = overview;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-flow-dense lg:grid-cols-4">
      <div className="md:col-span-2 lg:row-span-2">
        <RevenueTile overview={overview} days={days} onDays={onDays} />
      </div>
      <KpiTile
        icon="circleCheck"
        label={t('confirmed')}
        value={String(overview.confirmed)}
        now={overview.confirmed}
        before={previous.confirmed}
        spark={daily.map(({ confirmed }) => confirmed)}
      />
      <KpiTile
        icon="creditCard"
        label={t('fees')}
        value={money(overview.fees, locale)}
        now={Number(overview.fees.amount)}
        before={Number(previous.fees.amount)}
      />
      <KpiTile
        icon="circleX"
        label={t('failed')}
        value={String(overview.failed)}
        now={overview.failed}
        before={previous.failed}
        lessIsBetter
      />
      <TodoTile count={overview.toHandle} />
      <KpiTile
        icon="trendingUp"
        label={t('conversion')}
        value={`${overview.conversion} %`}
        now={overview.conversion}
        before={previous.conversion}
      />
      <KpiTile
        icon="checks"
        label={t('paid')}
        value={String(overview.paid)}
        now={overview.paid}
        before={previous.paid}
      />
      <KpiTile
        icon="alertCircle"
        label={t('refused')}
        value={String(overview.refused)}
        now={overview.refused}
        before={previous.refused}
        lessIsBetter
      />
      <KpiTile
        icon="minus"
        label={t('cancelled')}
        value={String(overview.cancelled)}
        now={overview.cancelled}
        before={previous.cancelled}
        lessIsBetter
      />
      <div className="md:col-span-2">
        <BookingsTile daily={daily} />
      </div>
      <div className="md:col-span-2">
        <ActivityTile activity={overview.activity} />
      </div>
      <div className="md:col-span-2">
        <RecentBookingsTile />
      </div>
      <StatusTile statuses={overview.statuses} />
      <RoutesTile routes={overview.routes} />
    </div>
  );
}
