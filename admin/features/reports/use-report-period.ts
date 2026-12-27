'use client';

import { parseAsString, useQueryStates } from 'nuqs';
import { adminReportSchema } from '@sky-airlines/contracts';

const today = () => new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Douala' });

// The current month unless the address holds a valid period.
export function useReportPeriod() {
  const [url, setUrl] = useQueryStates({ from: parseAsString, to: parseAsString });
  const to = url.to ?? today();
  const asked = { from: url.from ?? `${to.slice(0, 8)}01`, to };
  const parsed = adminReportSchema.safeParse(asked);

  return { asked, period: parsed.success ? parsed.data : null, setPeriod: setUrl };
}
