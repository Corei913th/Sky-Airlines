'use client';

import { toast } from 'sonner';

// One object for the app's life, so it is safe in effect dependencies.
const toasts = {
  success: toast.success,
  info: toast.info,
  warning: toast.warning,
  error: toast.error,
};

/**
 * The only place components import `sonner` from. A routine, expected failure (wrong password,
 * expired link…) just shows the message — it's not a bug, so it never goes through `logger`
 * (which would trip Next's dev-mode "Console Error" overlay for completely normal user input).
 * A caller that detects something genuinely unexpected logs it itself via `lib/logger.ts`,
 * separately from the toast.
 */
export function useToast() {
  return toasts;
}
