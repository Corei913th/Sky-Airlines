import { usePathname, useRouter } from '@/i18n/navigation';
import { ROUTES } from '@/constants/routes';

// Lets the home page mount before scrolling to one of its sections.
const HOME_LOAD_DELAY_MS = 100;

export function useHeaderNavigation(onDone: () => void) {
  const router = useRouter();
  const pathname = usePathname();

  return (href: string) => {
    if (!href.startsWith('#')) {
      router.push(href);
      onDone();
      return;
    }

    const section = href.replace('#', '');
    const scrollToSection = () => {
      if (section === '') window.scrollTo({ top: 0, behavior: 'smooth' });
      else document.getElementById(section)?.scrollIntoView({ behavior: 'smooth' });
    };

    if (pathname === ROUTES.home) {
      scrollToSection();
    } else {
      router.push(ROUTES.home);
      setTimeout(scrollToSection, HOME_LOAD_DELAY_MS);
    }
    onDone();
  };
}
