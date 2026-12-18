'use client';

import { useState } from 'react';
import { useController, useFormContext } from 'react-hook-form';
import { ChevronDown } from 'lucide-react';
import { PHONE_REGEX } from '@sky-airlines/contracts';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { FieldShell } from '@/components/traveller/field-shell';
import { COUNTRIES, countryOf } from '../_lib/countries';
import { toE164, type BookingFormValues } from '../_lib/booking-form';

export function PhoneField() {
  const { control, trigger } = useFormContext<BookingFormValues>();
  const [open, setOpen] = useState(false);
  const countryField = useController({ control, name: 'countryIso' });
  const { field, fieldState } = useController({
    control,
    name: 'phone',
    rules: {
      required: 'Indiquez un numéro de téléphone.',
      validate: (value, form) =>
        PHONE_REGEX.test(toE164(form.countryIso, value)) || 'Ce numéro ne semble pas valide.',
    },
  });
  const country = countryOf(countryField.field.value);

  function choose(iso: string) {
    countryField.field.onChange(iso);
    setOpen(false);
    if (fieldState.error) void trigger('phone');
  }

  return (
    <FieldShell
      label="Téléphone"
      htmlFor="contact-phone"
      hint="Sans l’indicatif du pays"
      error={fieldState.error?.message}
    >
      <div className="flex gap-2">
        <Popover open={open} onOpenChange={setOpen}>
          <PopoverTrigger
            render={
              <Button
                type="button"
                variant="outline"
                aria-label={`Pays : ${country.name}, +${country.dial}`}
                className="h-11 shrink-0 gap-2 px-3"
              />
            }
          >
            <country.Flag aria-hidden className="h-4 w-6 rounded-sm" />+{country.dial}
            <ChevronDown aria-hidden className="text-muted-foreground" />
          </PopoverTrigger>
          <PopoverContent align="start" className="w-72 p-0">
            <Command>
              <CommandInput placeholder="Rechercher un pays" />
              <CommandList>
                <CommandEmpty>Aucun pays trouvé.</CommandEmpty>
                {COUNTRIES.map(({ iso, name, dial, Flag }) => (
                  <CommandItem
                    key={iso}
                    value={`${name} +${dial}`}
                    data-checked={iso === country.iso}
                    onSelect={() => choose(iso)}
                    className="min-h-11 gap-3"
                  >
                    <Flag aria-hidden className="h-4 w-6 shrink-0 rounded-sm" />
                    <span className="flex-1">{name}</span>
                    <span className="text-muted-foreground">+{dial}</span>
                  </CommandItem>
                ))}
              </CommandList>
            </Command>
          </PopoverContent>
        </Popover>
        <Input
          {...field}
          id="contact-phone"
          type="tel"
          inputMode="tel"
          autoComplete="tel-national"
          placeholder="ex. 6 77 12 34 56"
          aria-invalid={Boolean(fieldState.error)}
          className="h-11"
        />
      </div>
    </FieldShell>
  );
}
