import { Checkbox } from '@/components/ui/checkbox';

export function FilterGroup({
  title,
  options,
  selected,
  onChange,
}: Readonly<{
  title: string;
  options: { value: string; label: string }[];
  selected: string[];
  onChange: (next: string[]) => void;
}>) {
  return (
    <fieldset className="space-y-2">
      <legend className="mb-2 text-sm font-semibold">{title}</legend>
      {options.map(({ value, label }) => (
        <label key={value} className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={selected.includes(value)}
            onCheckedChange={(checked) =>
              onChange(checked ? [...selected, value] : selected.filter((item) => item !== value))
            }
          />
          {label}
        </label>
      ))}
    </fieldset>
  );
}
