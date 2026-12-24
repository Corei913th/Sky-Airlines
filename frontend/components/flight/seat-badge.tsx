'use client';

import { CabinElementType, type SeatMap } from '@sky-airlines/contracts';
import { Armchair } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Badge } from '@/components/ui/badge';
import { useSeatMaps } from '@/hooks/queries/flights/use-seat-maps';

// A list only needs to know that seats can be chosen: it may reuse an answer for a few minutes.
const LIST_STALE_MS = 5 * 60_000;

const hasFreeSeat = (maps: SeatMap[]) =>
  maps.some(({ cabins }) =>
    cabins.some(({ rows }) =>
      rows.some(({ sections }) =>
        sections.some((section) =>
          section.some(
            (element) => element.type === CabinElementType.SEAT && element.options.length > 0,
          ),
        ),
      ),
    ),
  );

export function SeatBadge({ offerId }: Readonly<{ offerId: string }>) {
  const t = useTranslations('seats');
  const { data: maps } = useSeatMaps(offerId, LIST_STALE_MS);
  if (!maps || !hasFreeSeat(maps)) return null;

  return (
    <Badge
      variant="outline"
      className="animate-in border-primary/40 bg-primary/10 text-primary fade-in motion-reduce:animate-none"
    >
      <Armchair aria-hidden />
      {t('available')}
    </Badge>
  );
}
