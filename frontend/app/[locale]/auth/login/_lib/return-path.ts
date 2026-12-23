// A path starting with two slashes is read by browsers as another site.
const PROTOCOL_RELATIVE = '//';

// `?next=` comes from the address bar: only a path of this site is followed (no open redirect).
export function returnPath(): string | null {
  const next = new URLSearchParams(window.location.search).get('next');
  if (!next) return null;

  try {
    const url = new URL(next, window.location.origin);
    const path = `${url.pathname}${url.search}`;
    return url.origin === window.location.origin && !path.startsWith(PROTOCOL_RELATIVE)
      ? path
      : null;
  } catch {
    return null;
  }
}
