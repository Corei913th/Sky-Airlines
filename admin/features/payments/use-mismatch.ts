'use client';

import { parseAsBoolean, parseAsInteger, useQueryStates } from 'nuqs';

export function useMismatch() {
  return useQueryStates({ mismatch: parseAsBoolean, page: parseAsInteger });
}
