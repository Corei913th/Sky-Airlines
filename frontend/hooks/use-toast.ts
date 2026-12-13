'use client';

import { toast } from 'sonner';

/**
 * The only place components import `sonner` from. A routine, expected failure (wrong password,
 * expired link…) just shows the message — it's not a bug, so it never goes through `logger`
 * (which would trip Next's dev-mode "Console Error" overlay for completely normal user input).
 * A caller that detects something genuinely unexpected logs it itself via `lib/logger.ts`,
 * separately from the toast.
 */
export function useToast() {
  return {
    success: (message: string) => toast.success(message),
    info: (message: string) => toast.info(message),
    error: (message: string) => toast.error(message),
  };
}
