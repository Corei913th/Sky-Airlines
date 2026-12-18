import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import type { TripType } from '../_lib/use-search-fields';

const TRIP_LABELS: Record<TripType, string> = { oneway: 'Aller simple', roundtrip: 'Aller-retour' };

export function TripTypeSelect({
  value,
  onChange,
}: Readonly<{ value: TripType; onChange: (next: TripType) => void }>) {
  return (
    <Select value={value} onValueChange={(next) => onChange(next as TripType)}>
      <SelectTrigger className="h-11 w-full rounded-lg border-2 border-white/30 text-base font-medium text-white hover:bg-white/10 active:bg-white/20 sm:w-52">
        <SelectValue>{(v: TripType) => TRIP_LABELS[v]}</SelectValue>
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="oneway">{TRIP_LABELS.oneway}</SelectItem>
        <SelectItem value="roundtrip">{TRIP_LABELS.roundtrip}</SelectItem>
      </SelectContent>
    </Select>
  );
}
