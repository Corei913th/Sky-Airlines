'use client';

import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useDestinations } from '@/hooks/queries/bookings/use-destinations';
import { useBookingFilters } from './use-booking-filters';

const DAYS = ['from', 'to'] as const;

/** Where the trip goes and when it leaves. */
export function BookingFilters() {
  const t = useTranslations('bookings.filters');
  const { filters, setFilter } = useBookingFilters();
  const { data: destinations = [] } = useDestinations();
  const items = destinations.map(({ code, name }) => ({ value: code, label: `${name} (${code})` }));
  const filtered = Object.values(filters).some(Boolean);

  return (
    <div className="mb-4 flex flex-wrap items-end gap-3">
      {DAYS.map((key) => (
        <label key={key} className="text-muted-foreground grid gap-1 text-xs">
          {t(key)}
          <Input
            type="date"
            className="text-foreground w-40"
            value={filters[key] ?? ''}
            onChange={(event) => setFilter({ [key]: event.target.value || null })}
          />
        </label>
      ))}
      <div className="text-muted-foreground grid gap-1 text-xs">
        {t('destination')}
        <Select
          items={items}
          value={filters.destination ?? null}
          onValueChange={(value) => setFilter({ destination: value })}
        >
          <SelectTrigger aria-label={t('destination')} className="text-foreground w-64">
            <SelectValue placeholder={t('anywhere')} />
          </SelectTrigger>
          <SelectContent>
            {items.map(({ value, label }) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {filtered && (
        <Button
          variant="ghost"
          onClick={() => setFilter({ from: null, to: null, destination: null })}
        >
          <Icons.close />
          {t('clear')}
        </Button>
      )}
    </div>
  );
}
