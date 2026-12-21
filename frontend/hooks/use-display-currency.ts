'use client';

import { useCallback, useSyncExternalStore } from 'react';
import type { DisplayCurrency } from '@sky-airlines/contracts';
import { getItem, setItem } from '@/lib/storage';

const STORAGE_KEY = 'display-currency';
const CAMEROON_TIME_ZONE = 'Africa/Douala';
const DEFAULT_CURRENCY: DisplayCurrency = 'XAF';

const listeners = new Set<() => void>();
let memoryChoice: DisplayCurrency | null = null;

function isDisplayCurrency(value: string | null): value is DisplayCurrency {
  return value === 'XAF' || value === 'EUR';
}

function readStoredChoice(): DisplayCurrency | null {
  try {
    const stored = getItem(STORAGE_KEY);
    return isDisplayCurrency(stored) ? stored : null;
  } catch {
    return memoryChoice;
  }
}

function detectCurrency(): DisplayCurrency {
  try {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return timeZone === CAMEROON_TIME_ZONE ? 'XAF' : 'EUR';
  } catch {
    return DEFAULT_CURRENCY;
  }
}

function getSnapshot(): DisplayCurrency {
  return readStoredChoice() ?? memoryChoice ?? detectCurrency();
}

function getServerSnapshot(): DisplayCurrency {
  return DEFAULT_CURRENCY;
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== null && !event.key.endsWith(STORAGE_KEY)) return;
    memoryChoice = null;
    listener();
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

function persistCurrency(next: DisplayCurrency): void {
  memoryChoice = next;
  try {
    setItem(STORAGE_KEY, next);
  } catch {
    // Keep the in-memory choice if storage is unavailable (private mode, quota).
  }
  listeners.forEach((listener) => listener());
}

export function useDisplayCurrency() {
  const currency = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const setCurrency = useCallback((next: DisplayCurrency) => persistCurrency(next), []);
  return { currency, setCurrency } as const;
}
