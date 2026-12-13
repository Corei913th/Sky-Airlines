// `?next=` comes from the address bar: only a path of this site is followed (no open redirect).
export function returnPath(): string | null {
  const next = new URLSearchParams(window.location.search).get('next');
  if (!next) return null;

  const url = new URL(next, window.location.origin);
  return url.origin === window.location.origin ? `${url.pathname}${url.search}` : null;
}
