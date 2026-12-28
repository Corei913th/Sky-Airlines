import { Minus, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';

type QuantityStepperProps = Readonly<{
  value: number;
  max: number;
  removeLabel: string;
  addLabel: string;
  onChange: (value: number) => void;
}>;

export function QuantityStepper(props: QuantityStepperProps) {
  const { value, max, removeLabel, addLabel, onChange } = props;
  return (
    <div className="ml-auto flex items-center gap-1">
      <Button
        type="button"
        variant="outline"
        className="size-11"
        aria-label={removeLabel}
        disabled={value <= 0}
        onClick={() => onChange(value - 1)}
      >
        <Minus aria-hidden />
      </Button>
      <output aria-live="polite" className="w-8 text-center font-semibold tabular-nums">
        {value}
      </output>
      <Button
        type="button"
        variant="outline"
        className="size-11"
        aria-label={addLabel}
        disabled={value >= max}
        onClick={() => onChange(value + 1)}
      >
        <Plus aria-hidden />
      </Button>
    </div>
  );
}
