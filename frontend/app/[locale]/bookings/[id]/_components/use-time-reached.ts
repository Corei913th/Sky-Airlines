'use client';

import { useEffect, useState } from 'react';

// `true` from the given instant on; never for an instant that is not finite.
export function useTimeReached(at: number) {
  const [reached, setReached] = useState(false);

  useEffect(() => {
    if (!Number.isFinite(at)) return;
    const timer = setTimeout(() => setReached(true), Math.max(0, at - Date.now()));
    return () => clearTimeout(timer);
  }, [at]);

  return reached;
}
