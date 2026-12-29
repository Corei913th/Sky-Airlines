import { useTranslations } from 'next-intl';
import type { FlightSegment } from '@sky-airlines/contracts';

export function SegmentBags({ bags }: Readonly<{ bags: NonNullable<FlightSegment['bags']> }>) {
  const t = useTranslations('baggage');
  return (
    <ul aria-label={t('title')} className="flex flex-wrap gap-2 text-sm">
      {bags.map((bag) => (
        <li
          key={`${bag.traveller}-${bag.type}-${bag.maxWeightKg}`}
          className="rounded-lg bg-muted px-3 py-1"
        >
          <strong>
            {bag.quantity} × {t(`types.${bag.type}`)}
          </strong>
          {bag.maxWeightKg && ` · ${t('weight', { kg: bag.maxWeightKg })}`} · {bag.traveller}
        </li>
      ))}
    </ul>
  );
}
