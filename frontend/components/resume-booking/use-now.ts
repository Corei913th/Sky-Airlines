'use client';

import { useEffect, useState } from 'react';

// Twice a minute is enough for a countdown shown in whole minutes.
const REFRESH_MS = 30_000;

export function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), REFRESH_MS);
    return () => clearInterval(timer);
  }, []);
  return now;
}
