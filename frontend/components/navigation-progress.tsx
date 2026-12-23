'use client';

import { usePathname, useSearchParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

// A navigation that never lands (server down) must not leave the bar there.
const GIVE_UP_AFTER_MS = 15_000;

/** The link the click will follow to another page of this site, if any. */
function followedLink(event: MouseEvent) {
  const link = (event.target as Element).closest('a');
  const modified = event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
  if (!link?.href || event.button !== 0 || modified || link.target || link.download) return null;
  const url = new URL(link.href);
  const samePage = url.pathname + url.search === location.pathname + location.search;
  return url.origin === location.origin && !samePage ? url.href : null;
}

export function NavigationProgress() {
  const t = useTranslations('common');
  const current = `${usePathname()}?${useSearchParams()}`;
  const [going, setGoing] = useState<{ from: string; to: string }>();
  // Arriving changes the address, which alone hides the bar.
  const pending = going?.from === current;

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const to = followedLink(event);
      if (!to || event.defaultPrevented) return;
      // A second click on the same link while it loads is ignored.
      if (pending && going?.to === to) event.preventDefault();
      else setGoing({ from: current, to });
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [current, pending, going]);

  useEffect(() => {
    if (!going) return;
    const timer = setTimeout(() => setGoing(undefined), GIVE_UP_AFTER_MS);
    return () => clearTimeout(timer);
  }, [going]);

  if (!pending) return null;
  return (
    <div role="progressbar" aria-label={t('loading')} className="fixed inset-x-0 top-0 z-100 h-1">
      {/* The white hairline keeps the bar visible on the navy header, whose colour is the primary one. */}
      <div className="nav-progress h-full origin-left border-b border-white/80 bg-primary" />
    </div>
  );
}
