import { INTL_LOCALES, pageLocale } from './i18n/page-locale';
import type { Money } from '@sky-airlines/contracts';

export function formatMoney({ amount, currency }: Money): string {
  return new Intl.NumberFormat(INTL_LOCALES[pageLocale()], { style: 'currency', currency }).format(
    Number(amount),
  );
}
