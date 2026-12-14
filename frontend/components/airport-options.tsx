import { Building2, Plane } from 'lucide-react';
import { CommandGroup, CommandItem } from '@/components/ui/command';

export interface AirportOption {
  code: string;
  city: string;
  title: string;
  detail: string;
  isCity?: boolean;
}

export function AirportOptions({
  heading,
  options,
  onSelect,
}: Readonly<{
  heading?: string;
  options: AirportOption[];
  onSelect: (option: AirportOption) => void;
}>) {
  return (
    <CommandGroup heading={heading}>
      {options.map((option) => {
        const Icon = option.isCity ? Building2 : Plane;
        return (
          <CommandItem key={option.code} value={option.code} onSelect={() => onSelect(option)}>
            <Icon className="h-4 w-4 text-primary" />
            <span className="min-w-0">
              <span className="block truncate font-medium">{option.title}</span>
              <span className="block truncate text-xs text-muted-foreground">{option.detail}</span>
            </span>
          </CommandItem>
        );
      })}
    </CommandGroup>
  );
}
