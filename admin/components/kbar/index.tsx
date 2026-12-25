'use client';
import { KBarAnimator, KBarPortal, KBarPositioner, KBarProvider, KBarSearch } from 'kbar';
import { Kbd } from '@/components/ui/kbd';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
import RenderResults from './render-result';
import useThemeSwitching from './use-theme-switching';
import { useNavGroups } from '@/hooks/use-nav';
import { useTranslations } from 'next-intl';

export default function KBar({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const groups = useNavGroups();
  const t = useTranslations('shell');

  // These action are for the navigation
  const actions = useMemo(() => {
    // Define navigateTo inside the useMemo callback to avoid dependency array issues
    const navigateTo = (url: string) => {
      router.push(url);
    };

    const allItems = groups.flatMap((group) => group.items);

    return allItems.map((navItem) => ({
      id: navItem.url,
      name: navItem.title,
      shortcut: navItem.shortcut,
      keywords: navItem.title.toLowerCase(),
      section: t('navigation'),
      subtitle: t('goTo', { page: navItem.title }),
      perform: () => navigateTo(navItem.url),
    }));
  }, [router, groups, t]);

  return (
    <KBarProvider actions={actions}>
      <KBarComponent>{children}</KBarComponent>
    </KBarProvider>
  );
}
const KBarComponent = ({ children }: { children: React.ReactNode }) => {
  useThemeSwitching();
  const t = useTranslations('shell');

  return (
    <>
      <KBarPortal>
        <KBarPositioner className="bg-black/10 supports-backdrop-filter:backdrop-blur-xs fixed inset-0 z-99999 flex items-start! justify-center p-4! pt-[14vh]!">
          <KBarAnimator className="bg-popover text-popover-foreground ring-foreground/10 relative mx-auto w-full max-w-[600px] overflow-hidden rounded-xl shadow-lg ring-1">
            <div className="bg-popover sticky top-0 z-10 border-b">
              <KBarSearch className="placeholder:text-muted-foreground h-12 w-full border-none bg-transparent px-4 text-base outline-hidden focus:ring-0 focus:outline-hidden md:text-sm" />
            </div>
            <div className="h-[400px]">
              <RenderResults />
            </div>
            <div className="text-muted-foreground bg-muted/50 flex h-10 items-center gap-4 border-t px-3 text-xs">
              <span className="flex items-center gap-1">
                <Kbd>↑</Kbd>
                <Kbd>↓</Kbd> {t('navigate')}
              </span>
              <span className="flex items-center gap-1">
                <Kbd>↵</Kbd> {t('open')}
              </span>
              <span className="flex items-center gap-1">
                <Kbd>esc</Kbd> {t('close')}
              </span>
            </div>
          </KBarAnimator>
        </KBarPositioner>
      </KBarPortal>
      {children}
    </>
  );
};
