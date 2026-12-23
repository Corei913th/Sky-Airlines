'use client';

import { useCallback } from 'react';
import { convertXafToEur, type Money } from '@sky-airlines/contracts';
import { useDisplayCurrency } from './use-display-currency';

/** Turns an amount into the one to show. Display only: requests and charges keep the original. */
export function useDisplayAmount() {
  const { currency } = useDisplayCurrency();
  return useCallback(
    (money: Money) =>
      currency === 'EUR' && money.currency === 'XAF' ? convertXafToEur(money) : money,
    [currency],
  );
}
