import { flushSync } from 'react-dom';

/**
 * Applies a theme change as a circle growing from a point. Changes at once where the browser cannot animate it.
 *
 * @param apply The change itself.
 * @param origin Where the circle starts.
 */
export function startThemeTransition(
  apply: () => void,
  origin: { clientX: number; clientY: number },
) {
  if (!document.startViewTransition) {
    apply();
    return;
  }

  const root = document.documentElement;
  root.style.setProperty('--x', `${origin.clientX}px`);
  root.style.setProperty('--y', `${origin.clientY}px`);
  // The browser photographs the page when this returns: the new theme must already be painted.
  document.startViewTransition(() => flushSync(apply));
}
