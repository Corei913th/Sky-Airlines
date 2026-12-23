import type { ComponentProps } from 'react';
import { AirportCombobox } from '@/components/airport-combobox';
import { cn } from '@/lib/utils';

// The examples are long: let them wrap instead of being truncated like a chosen city.
const PLACEHOLDER_STYLE =
  '[&_.truncate]:text-sm [&_.truncate]:whitespace-normal [&_.truncate]:text-gray-500';
export const FIELD_DIVIDER = 'border-b border-gray-200 sm:border-r sm:border-b-0';

export function SearchAirport(
  props: Readonly<Omit<ComponentProps<typeof AirportCombobox>, 'className'>>,
) {
  return (
    <AirportCombobox
      {...props}
      className={cn(FIELD_DIVIDER, !props.value.code && PLACEHOLDER_STYLE)}
    />
  );
}
