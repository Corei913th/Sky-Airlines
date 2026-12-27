import type { AdminBookingDetail } from '@sky-airlines/contracts';
import { useTranslations } from 'next-intl';
import { parseAsStringLiteral, useQueryState } from 'nuqs';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ExtrasCard } from './extras-card';
import { HistoryCard } from './history-card';
import { MoneyActions } from './money-actions';
import { PaymentCard } from './payment-card';
import { TravellersCard } from './travellers-card';
import { TripCard } from './trip-card';

const BookingTab = { TRIP: 'trip', PAYMENTS: 'payments', HISTORY: 'history' } as const;
type BookingTab = (typeof BookingTab)[keyof typeof BookingTab];
const TABS = Object.values(BookingTab);

export function BookingTabs({ booking }: Readonly<{ booking: AdminBookingDetail }>) {
  const t = useTranslations('bookings.tabs');
  // In the URL, so that a link can open the payments of a booking directly.
  const [tab, setTab] = useQueryState(
    'tab',
    parseAsStringLiteral(TABS).withDefault(BookingTab.TRIP),
  );

  return (
    <Tabs value={tab} onValueChange={(value) => setTab(value as BookingTab)}>
      <TabsList>
        {TABS.map((name) => (
          <TabsTrigger key={name} value={name}>
            {t(name)}
            {name === BookingTab.PAYMENTS && ` (${booking.attempts.length})`}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value={BookingTab.TRIP} className="grid items-start gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TripCard slices={booking.slices} />
        </div>
        <div className="space-y-4">
          <TravellersCard booking={booking} />
          {booking.services.length > 0 && <ExtrasCard services={booking.services} />}
        </div>
      </TabsContent>
      <TabsContent value={BookingTab.PAYMENTS} className="space-y-4">
        <PaymentCard booking={booking} />
        <MoneyActions booking={booking} />
      </TabsContent>
      <TabsContent value={BookingTab.HISTORY}>
        <HistoryCard booking={booking} />
      </TabsContent>
    </Tabs>
  );
}
