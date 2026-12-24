'use client';

import { useCallback } from 'react';
import { convertXafToEur, DisplayCurrency, type Money } from '@sky-airlines/contracts';
import { useDisplayCurrency } from './use-display-currency';

/** Turns an amount into the one to show. Display only: requests and charges keep the original. */
export function useDisplayAmount() {
  const { currency } = useDisplayCurrency();
  return useCallback(
    (money: Money) =>
      currency === DisplayCurrency.EUR && money.currency === DisplayCurrency.XAF
        ? convertXafToEur(money)
        : money,
    [currency],
  );
}
