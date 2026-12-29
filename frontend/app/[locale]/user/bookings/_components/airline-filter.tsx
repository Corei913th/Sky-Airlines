'use client';

import { useTranslations } from 'next-intl';
import { Plane } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const EVERY_AIRLINE = 'every';

type AirlineFilterProps = Readonly<{
  airlines: Array<{ code: string; name: string }>;
  value: string | null;
  onChange: (code: string | null) => void;
}>;

export function AirlineFilter({ airlines, value, onChange }: AirlineFilterProps) {
  const t = useTranslations('trips');
  const nameOf = (code: string) => airlines.find((a) => a.code === code)?.name;

  return (
    <Select
      value={value ?? EVERY_AIRLINE}
      onValueChange={(code) => onChange(code === EVERY_AIRLINE ? null : code)}
    >
      <SelectTrigger
        aria-label={t('airline')}
        className="h-11 w-full shrink-0 rounded-lg md:h-auto md:w-60 md:self-stretch"
      >
        <Plane aria-hidden className="text-muted-foreground" />
        <SelectValue>{(code: string) => nameOf(code) ?? t('allAirlines')}</SelectValue>
      </SelectTrigger>
      <SelectContent align="end" alignItemWithTrigger={false}>
        <SelectItem value={EVERY_AIRLINE}>{t('allAirlines')}</SelectItem>
        {airlines.map(({ code, name }) => (
          <SelectItem key={code} value={code}>
            {name}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
