import { ROUTES } from '@/config/routes';

// A path such as `//evil.example` names another site, even once the URL has been normalised.
const PROTOCOL_RELATIVE = '//';

/** The login page, remembering the page to come back to. */
export function loginPath(from: string): string {
  return from === ROUTES.overview
    ? ROUTES.login
    : `${ROUTES.login}?next=${encodeURIComponent(from)}`;
}

/**
 * The page to open after signing in: the one asked for, only if it is one of ours. A link to the
 * login page must never send staff to another site.
 */
export function returnPath(next: string | null): string {
  const base = window.location.origin;
  if (!next || !URL.canParse(next, base)) return ROUTES.overview;
  const { origin, pathname, search } = new URL(next, base);
  const ours =
    origin === base && !pathname.startsWith(PROTOCOL_RELATIVE) && pathname !== ROUTES.login;
  return ours ? `${pathname}${search}` : ROUTES.overview;
}
