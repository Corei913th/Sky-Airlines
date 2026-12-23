import { INTL_LOCALES, pageLocale } from '@/lib/i18n/page-locale';
import { useTranslations } from 'next-intl';
import { Tag, Timer, Users } from 'lucide-react';
import type { FlightOfferDetail, Money } from '@sky-airlines/contracts';
import { AirlineLogo } from '@/components/flight/airline-logo';
import { DestinationBanner } from '@/components/flight/destination-banner';
import { formatMoney } from '@/lib/format-money';
import { useDisplayAmount } from '@/hooks/use-display-amount';
import { SummarySlice } from './summary-slice';

type SummaryBodyProps = Readonly<{ offer: FlightOfferDetail; total: Money }>;

const KINDS = {
  adult: 'countAdults',
  child: 'countChildren',
  infant_without_seat: 'countInfants',
} as const;

const validUntil = (iso: string) =>
  new Date(iso).toLocaleTimeString(INTL_LOCALES[pageLocale()], {
    hour: '2-digit',
    minute: '2-digit',
  });

export function SummaryBody({ offer, total }: SummaryBodyProps) {
  const show = useDisplayAmount();
  const t = useTranslations('travellers');
  const common = useTranslations('common');
  return (
    <div className="space-y-4">
      <div className="[&>div]:h-52 lg:[&>div]:h-64">
        <DestinationBanner slices={offer.slices} />
      </div>
      <p className="flex items-center gap-3 text-lg font-semibold">
        <AirlineLogo airline={offer.owner} />
        {offer.owner.name}
      </p>
      {offer.slices.map((slice) => (
        <SummarySlice key={`${slice.origin}-${slice.departingAt}`} slice={slice} />
      ))}
      <div className="space-y-1 border-t pt-4 text-sm text-muted-foreground">
        <p className="flex items-center gap-2">
          <Users aria-hidden className="size-4" />
          {(Object.keys(KINDS) as (keyof typeof KINDS)[])
            .map((type) => ({
              type,
              count: offer.passengers.filter((p) => p.type === type).length,
            }))
            .filter(({ count }) => count)
            .map(({ type, count }) => t(KINDS[type], { count }))
            .join(', ')}
        </p>
        <p className="pt-1 text-2xl font-bold text-foreground tabular-nums">
          {formatMoney(show(total))}
        </p>
        <p className="flex items-center gap-2 text-xs">
          <Tag aria-hidden className="size-4" />
          {common('feesIncluded')}
        </p>
        <p className="flex items-center gap-2 text-xs">
          <Timer aria-hidden className="size-4" />
          {common('validUntil', { time: validUntil(offer.expiresAt) })}
        </p>
      </div>
    </div>
  );
}
