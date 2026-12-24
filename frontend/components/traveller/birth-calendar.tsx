'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState } from 'react';
import { format } from 'date-fns';
import { enGB, fr } from 'date-fns/locale';
import { CalendarDays } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { isPossibleBirthDate } from './is-possible-birth-date';
import { Locale } from '@sky-airlines/contracts';

const OLDEST_BIRTH_YEAR = 1900;
// The month the calendar opens on when no date is typed yet: January of the expected birth year.
const FIRST_MONTH = 0;

type BirthCalendarProps = Readonly<{
  value: string | undefined;
  year: number;
  onPick: (isoDate: string) => void;
}>;

export function BirthCalendar({ value, year, onPick }: BirthCalendarProps) {
  const [open, setOpen] = useState(false);
  const t = useTranslations('people');
  const dates = useLocale() === Locale.EN ? enGB : fr;
  const [y, m, d] = (value ?? '').split('-').map(Number);
  const selected = value && isPossibleBirthDate(value) ? new Date(y, m - 1, d) : undefined;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            type="button"
            variant="outline"
            aria-label={t('calendar')}
            className="size-12 shrink-0 transition-colors"
          />
        }
      >
        <CalendarDays aria-hidden className="size-4" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-auto p-2">
        <Calendar
          locale={dates}
          mode="single"
          captionLayout="dropdown"
          startMonth={new Date(OLDEST_BIRTH_YEAR, FIRST_MONTH)}
          endMonth={new Date()}
          defaultMonth={selected ?? new Date(year, FIRST_MONTH)}
          selected={selected}
          disabled={{ after: new Date() }}
          onSelect={(date) => {
            if (!date) return;
            onPick(format(date, 'yyyy-MM-dd'));
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
