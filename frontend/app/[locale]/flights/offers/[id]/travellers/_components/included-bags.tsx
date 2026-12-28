import { useTranslations } from 'next-intl';
import { Check } from 'lucide-react';
import type { FlightSegment, IncludedBaggage } from '@sky-airlines/contracts';
import { includedGroups } from '../_lib/included-groups';

type IncludedBagsProps = Readonly<{ segments: FlightSegment[]; included: IncludedBaggage[] }>;

export function IncludedBags({ segments, included }: IncludedBagsProps) {
  const t = useTranslations('baggage');
  const groups = includedGroups(segments, included);
  return (
    <ul className="space-y-1 text-sm text-muted-foreground">
      {groups.map(({ cabin, checked, routes }) => (
        <li key={routes.join()} className="flex gap-2">
          <Check aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
          <span>
            {groups.length > 1 && <strong>{routes.join(', ')} : </strong>}
            {cabin > 0 && `${t('includedCabin', { count: cabin })} · `}
            {t('includedChecked', { count: checked })}
          </span>
        </li>
      ))}
    </ul>
  );
}
