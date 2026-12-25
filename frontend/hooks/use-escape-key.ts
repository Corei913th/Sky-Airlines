'use client';

import { useEffect } from 'react';
import { KeyboardKey } from '@/constants/keyboard-key';

export function useEscapeKey(active: boolean, handler: () => void) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === KeyboardKey.ESCAPE) handler();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active, handler]);
}
