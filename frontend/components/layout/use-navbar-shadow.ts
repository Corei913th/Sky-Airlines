import { useEffect, type RefObject } from 'react';

// The sentinel sits under the sticky bar: once it scrolls out of view the bar gets a shadow.
const SENTINEL_ROOT_MARGIN = '-62px 0px 0px 0px';

export function useNavbarShadow(
  navbarRef: RefObject<HTMLElement | null>,
  sentinelRef: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    const navbar = navbarRef.current;
    const sentinel = sentinelRef.current;
    if (!navbar || !sentinel) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        navbar.classList.toggle('shadow-sm', !entry.isIntersecting);
        navbar.classList.toggle('backdrop-blur-md', !entry.isIntersecting);
      },
      { root: null, rootMargin: SENTINEL_ROOT_MARGIN, threshold: 0 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [navbarRef, sentinelRef]);
}
