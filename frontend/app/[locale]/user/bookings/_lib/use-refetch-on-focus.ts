'use client';

import { useEffect } from 'react';
import type { UseQueryResult } from '@tanstack/react-query';

// A booking changes while the page is away (payment, expiry): refresh a list older than this.
const STALE_AFTER_MS = 30_000;

export function useRefetchOnFocus({
  dataUpdatedAt,
  refetch,
}: Pick<UseQueryResult, 'dataUpdatedAt' | 'refetch'>) {
  useEffect(() => {
    const refreshIfStale = () => {
      if (!dataUpdatedAt) return;
      if (Date.now() - dataUpdatedAt > STALE_AFTER_MS) void refetch();
    };
    refreshIfStale();
    window.addEventListener('focus', refreshIfStale);
    return () => window.removeEventListener('focus', refreshIfStale);
  }, [dataUpdatedAt, refetch]);
}
