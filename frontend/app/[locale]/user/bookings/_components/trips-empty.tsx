'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { Ban, History, Plane, Search } from 'lucide-react';
import { EmptyState } from '@/components/empty-state';
import { Button } from '@/components/ui/button';
import { ROUTES } from '@/constants/routes';
import type { TripTab } from '../_lib/bucket';

const EMPTY = {
  'a-venir': {
    icon: Plane,
    title: 'upcoming',
    description: 'upcomingText',
  },
  passes: {
    icon: History,
    title: 'past',
    description: 'pastText',
  },
  annules: {
    icon: Ban,
    title: 'cancelled',
    description: 'cancelledText',
  },
} as const;

export function TripsEmpty({ tab }: Readonly<{ tab: TripTab }>) {
  const t = useTranslations('trips.empty');
  const common = useTranslations('common');
  const { icon, title, description } = EMPTY[tab];
  return (
    <EmptyState icon={icon} title={t(title)} description={t(description)}>
      {tab === 'a-venir' && (
        <Button
          className="h-12 w-full px-4 text-base font-bold sm:w-auto"
          nativeButton={false}
          render={<Link href={ROUTES.flights} />}
        >
          {common('searchFlight')}
          <Search aria-hidden className="size-5" />
        </Button>
      )}
    </EmptyState>
  );
}
