'use client';

import { useTranslations } from 'next-intl';
import type { FlightOffer } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { carriersOf } from '../_lib/offer-facts';
import { PERIODS, type Period } from '../_lib/sort-and-filter';
import { useResultView } from '../_lib/use-result-view';
import { FilterGroup } from './filter-group';
import { MobileMoneyHint } from './mobile-money-hint';

const STOPS = [
  { value: null, label: 'all' },
  { value: 0, label: 'direct' },
  { value: 1, label: 'oneStop' },
] as const;

export function ResultFilters({ offers }: Readonly<{ offers: FlightOffer[] }>) {
  const [view, setView] = useResultView();
  const t = useTranslations('results');
  const airlines = [...new Set(offers.flatMap(carriersOf))].sort();

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-1">
        <label className="flex min-h-11 flex-1 items-center gap-3 text-base font-semibold active:bg-muted">
          <Checkbox
            checked={view.mobileMoney}
            onCheckedChange={(checked) => void setView({ mobileMoney: checked || null })}
          />
          {t('mobileMoney')}
        </label>
        <MobileMoneyHint />
      </div>
      <fieldset>
        <legend className="mb-2 text-base font-semibold">{t('stops')}</legend>
        <div className="grid grid-cols-3 gap-2">
          {STOPS.map(({ value, label }) => (
            <Button
              key={label}
              className="h-11 text-base"
              variant={view.maxStops === value ? 'default' : 'outline'}
              aria-pressed={view.maxStops === value}
              onClick={() => void setView({ maxStops: value })}
            >
              {t(label)}
            </Button>
          ))}
        </div>
      </fieldset>
      <FilterGroup
        title={t('departureTime')}
        options={Object.keys(PERIODS).map((value) => ({
          value,
          label: t(`period.${value as Period}`),
        }))}
        selected={view.periods}
        onChange={(next) => void setView({ periods: next as Period[] })}
      />
      <FilterGroup
        title={t('airlines')}
        options={airlines.map((name) => ({ value: name, label: name }))}
        selected={view.airlines}
        onChange={(next) => void setView({ airlines: next })}
      />
      <Button
        variant="outline"
        className="h-11 w-full"
        onClick={() =>
          void setView({ maxStops: null, airlines: null, periods: null, mobileMoney: null })
        }
      >
        {t('reset')}
      </Button>
    </div>
  );
}
