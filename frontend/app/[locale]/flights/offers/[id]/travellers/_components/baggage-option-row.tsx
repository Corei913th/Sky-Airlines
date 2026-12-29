import { useTranslations } from 'next-intl';
import type { BaggageOption } from '@sky-airlines/contracts';
import { useDisplayAmount } from '@/hooks/use-display-amount';
import { formatMoney } from '@/lib/format-money';
import { QuantityStepper } from './quantity-stepper';

type BaggageOptionRowProps = Readonly<{
  option: BaggageOption;
  route: string;
  traveller: string;
  quantity: number;
  onChange: (quantity: number) => void;
}>;

export function BaggageOptionRow(props: BaggageOptionRowProps) {
  const { option, route, traveller, quantity, onChange } = props;
  const show = useDisplayAmount();
  const t = useTranslations('baggage');
  const weight = option.maxWeightKg ? ` · ${t('weight', { kg: option.maxWeightKg })}` : '';
  const bag = `${t(`types.${option.type}`)}${weight}`;
  const label = [bag, route, traveller].filter(Boolean).join(', ');

  return (
    <li className="flex flex-wrap items-center justify-between gap-2 py-3 last:pb-0">
      <div className="text-sm">
        <p className="font-medium">{bag}</p>
        {route && <p className="text-muted-foreground">{route}</p>}
        <p className="text-muted-foreground tabular-nums">
          {t('each', { price: formatMoney(show(option.total)) })}
        </p>
      </div>
      <QuantityStepper
        value={quantity}
        max={option.maxQuantity}
        removeLabel={t('remove', { bag: label })}
        addLabel={t('add', { bag: label })}
        onChange={onChange}
      />
    </li>
  );
}
