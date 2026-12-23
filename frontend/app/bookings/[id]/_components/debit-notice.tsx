'use client';

import type { Money } from '@sky-airlines/contracts';
import { useDisplayCurrency } from '@/hooks/use-display-currency';
import { formatMoney } from '@/lib/format-money';

/** When prices are shown in euros, says what is really debited. */
export function DebitNotice({ total }: Readonly<{ total: Money }>) {
  const { currency } = useDisplayCurrency();
  if (currency === total.currency) return null;

  return (
    <p className="text-sm font-semibold">
      Le paiement se fait en francs CFA : {formatMoney(total)}. Le montant en euros est indicatif.
    </p>
  );
}
