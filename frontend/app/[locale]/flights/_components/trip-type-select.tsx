import { useTranslations } from 'next-intl';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TripType } from '../_lib/use-search-fields';

export function TripTypeSelect({
  value,
  onChange,
}: Readonly<{ value: TripType; onChange: (next: TripType) => void }>) {
  const t = useTranslations('search');
  return (
    <Select value={value} onValueChange={(next) => onChange(next as TripType)}>
      <SelectTrigger className="w-full rounded-lg border-2 border-white/30 text-base font-medium text-white hover:bg-white/10 active:bg-white/20 sm:w-52">
        <SelectValue>{(v: TripType) => t(v)}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={TripType.ONE_WAY}>{t('oneway')}</SelectItem>
        <SelectItem value={TripType.ROUND_TRIP}>{t('roundtrip')}</SelectItem>
      </SelectContent>
    </Select>
  );
}
