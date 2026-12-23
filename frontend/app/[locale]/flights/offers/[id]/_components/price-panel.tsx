import { useTranslations } from 'next-intl';
import { INTL_LOCALES, pageLocale } from '@/lib/i18n/page-locale';
import { Tag, Timer, Users } from 'lucide-react';
import type { FlightOffer } from '@sky-airlines/contracts';
import { formatMoney } from '@/lib/format-money';
import { useDisplayAmount } from '@/hooks/use-display-amount';
import { ContinueButton } from './continue-button';

export function PricePanel({ offer }: Readonly<{ offer: FlightOffer }>) {
  const show = useDisplayAmount();
  const t = useTranslations('offer');
  const common = useTranslations('common');
  const until = new Date(offer.expiresAt).toLocaleTimeString(INTL_LOCALES[pageLocale()], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <aside className="order-first space-y-4 rounded-xl border bg-card p-4 shadow-sm lg:sticky lg:top-24 lg:order-none">
      <div className="space-y-2">
        <p className="flex items-center gap-2 text-sm font-medium">
          <Users aria-hidden className="size-4" />
          {t('totalAll')}
        </p>
        <p className="text-2xl font-bold text-foreground">{formatMoney(show(offer.total))}</p>
        <p className="flex items-center gap-2 text-sm">
          <Tag aria-hidden className="size-4" />
          {common('feesIncluded')}
        </p>
        <p className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1.5 text-sm font-semibold text-amber-900 dark:bg-amber-500/20 dark:text-amber-200">
          <Timer aria-hidden className="size-4" />
          {common('validUntil', { time: until })}
        </p>
      </div>
      <ContinueButton offer={offer} className="hidden w-full lg:inline-flex" />
    </aside>
  );
}
