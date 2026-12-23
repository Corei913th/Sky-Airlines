'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import type { FlightOfferDetail, Money } from '@sky-airlines/contracts';
import { formatMoney } from '@/lib/format-money';
import { useDisplayAmount } from '@/hooks/use-display-amount';
import { cn } from '@/lib/utils';
import { SummaryBody } from './summary-body';

type TripSummaryProps = Readonly<{ offer: FlightOfferDetail; total: Money }>;

export function TripSummary(props: TripSummaryProps) {
  const [open, setOpen] = useState(false);
  const show = useDisplayAmount();
  const t = useTranslations('travellers');

  return (
    <>
      <div className="sticky top-20 z-40 -mx-4 border-b bg-background/95 backdrop-blur lg:hidden">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="flex min-h-11 w-full items-center justify-between px-4 text-sm font-semibold transition-colors hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {t('trip', { price: formatMoney(show(props.total)) })}
          <ChevronDown
            aria-hidden
            className={cn('size-4 transition-transform duration-200', open && 'rotate-180')}
          />
        </button>
        {open && (
          <div className="max-h-[70vh] animate-in overflow-y-auto border-t p-4 duration-200 fade-in slide-in-from-top-1">
            <SummaryBody {...props} />
          </div>
        )}
      </div>
      <aside className="hidden rounded-xl border bg-card p-4 shadow-sm lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1 lg:block">
        <SummaryBody {...props} />
      </aside>
    </>
  );
}
