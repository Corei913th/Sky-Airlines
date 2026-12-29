'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';
import { MotionConfig } from 'framer-motion';
import { CircleAlert } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useBookings } from '@/hooks/queries/bookings/use-bookings';
import { airlinesOf } from '../_lib/airlines';
import { groupTrips, TABS } from '../_lib/bucket';
import { tripRoute } from '../_lib/trip-route';
import { useRefetchOnFocus } from '../_lib/use-refetch-on-focus';
import { tabParser, useTripsView } from '../_lib/use-trips-view';
import { AirlineFilter } from './airline-filter';
import { TripsEmpty } from './trips-empty';
import { TripsList } from './trips-list';
import { TripsSkeleton } from './trips-skeleton';

// the active tab carries this attribute (Base UI)
const ACTIVE_TAB = '[data-active]';

export function TripsTabs() {
  const query = useBookings();
  const t = useTranslations('trips');
  const common = useTranslations('common');
  const { tab, airline, page, setTab, setAirline, setPage } = useTripsView();
  useRefetchOnFocus(query);
  const listRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    listRef.current
      ?.querySelector(ACTIVE_TAB)
      ?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
  }, [tab, query.isSuccess]);

  const now = Date.now();
  const { data } = query;
  const chosen = data?.filter((b) => !airline || tripRoute(b).airline.code === airline);
  const groups = chosen ? groupTrips(chosen, now) : null;

  if (query.isError && !data) {
    return (
      <EmptyState icon={CircleAlert} title={t('loadFailed')} description={t('loadText')}>
        <Button className="h-12 px-4 text-base font-bold" onClick={() => void query.refetch()}>
          {common('retry')}
        </Button>
      </EmptyState>
    );
  }
  if (!data || !groups) return <TripsSkeleton />;

  return (
    <MotionConfig reducedMotion="user">
      <Tabs value={tab} onValueChange={(value) => setTab(tabParser.parse(String(value)))}>
        <div className="flex flex-col gap-2 md:flex-row md:items-center">
          <TabsList
            ref={listRef}
            className="h-auto w-full min-w-0 snap-x md:flex-1 justify-start gap-1 overflow-x-auto border px-1.5 py-1.5 group-data-horizontal/tabs:h-auto [scrollbar-width:none]"
          >
            {TABS.map((id) => (
              <TabsTrigger
                key={id}
                value={id}
                className="min-h-11 flex-none snap-center px-4 py-1.5 text-base whitespace-nowrap active:scale-[0.98]"
              >
                {t(`tabs.${id}`)} ({groups[id].length})
              </TabsTrigger>
            ))}
          </TabsList>
          {data.length > 0 && (
            <AirlineFilter airlines={airlinesOf(data)} value={airline} onChange={setAirline} />
          )}
        </div>
        {TABS.map((id) => (
          <TabsContent key={id} value={id} className="pt-4">
            {groups[id].length > 0 ? (
              <TripsList bookings={groups[id]} now={now} page={page} onPage={setPage} />
            ) : airline ? (
              <p className="py-8 text-center text-muted-foreground">{t('noneForAirline')}</p>
            ) : (
              <TripsEmpty tab={id} />
            )}
          </TabsContent>
        ))}
      </Tabs>
    </MotionConfig>
  );
}
