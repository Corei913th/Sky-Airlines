import type { Money } from '@sky-airlines/contracts';

export function formatMoney({ amount, currency }: Money): string {
  return new Intl.NumberFormat('fr-FR', { style: 'currency', currency }).format(Number(amount));
}
