'use client';

import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { CircleAlert } from 'lucide-react';
import { parseAsStringEnum, useQueryState } from 'nuqs';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useBookings } from '@/hooks/queries/bookings/use-bookings';
import { groupTrips, TABS, type TripTab } from '../_lib/bucket';
import { useRefetchOnFocus } from '../_lib/use-refetch-on-focus';
import { TripCard } from './trip-card';
import { TripsEmpty } from './trips-empty';
import { TripsSkeleton } from './trips-skeleton';

const LABELS: Record<TripTab, string> = {
  'a-venir': 'À venir',
  passes: 'Passés',
  annules: 'Annulés et expirés',
};

const tabParser = parseAsStringEnum<TripTab>([...TABS]);

export function TripsTabs() {
  const query = useBookings();
  const [tab, setTab] = useQueryState(
    'tab',
    tabParser.withDefault('a-venir').withOptions({ history: 'push' }),
  );
  useRefetchOnFocus(query);

  const now = Date.now();
  const { data } = query;
  const groups = data ? groupTrips(data, now) : null;

  if (query.isError && !data) {
    return (
      <EmptyState
        icon={CircleAlert}
        title="Impossible de charger vos réservations"
        description="Vérifiez votre connexion puis réessayez."
      >
        <Button className="h-12 px-4 text-base font-bold" onClick={() => void query.refetch()}>
          Réessayer
        </Button>
      </EmptyState>
    );
  }
  if (!groups) return <TripsSkeleton />;

  return (
    <MotionConfig reducedMotion="user">
      <Tabs value={tab} onValueChange={(value) => void setTab(tabParser.parse(String(value)))}>
        <TabsList className="h-auto w-full justify-start gap-1 overflow-x-auto border p-1 group-data-horizontal/tabs:h-auto [scrollbar-width:none]">
          {TABS.map((id) => (
            <TabsTrigger
              key={id}
              value={id}
              className="min-h-11 flex-none px-4 py-1.5 text-base whitespace-nowrap text-foreground active:scale-[0.98]"
            >
              {LABELS[id]} ({groups[id].length})
            </TabsTrigger>
          ))}
        </TabsList>
        {TABS.map((id) => (
          <TabsContent key={id} value={id} className="pt-4">
            {groups[id].length === 0 ? (
              <TripsEmpty tab={id} />
            ) : (
              <ul className="space-y-4">
                <AnimatePresence mode="popLayout" initial={false}>
                  {groups[id].map((booking) => (
                    <motion.li
                      key={booking.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.97 }}
                      transition={{ duration: 0.25, ease: 'easeOut' }}
                    >
                      <TripCard booking={booking} now={now} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </TabsContent>
        ))}
      </Tabs>
    </MotionConfig>
  );
}
