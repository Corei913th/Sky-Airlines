import { useEffect } from 'react';
import { KeyboardKey } from '@/constants/keyboard-key';

// While the drawer is open: Escape closes it and the page behind does not scroll.
export function useMenuDismiss(open: boolean, onClose: () => void) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === KeyboardKey.ESCAPE) onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);
}
