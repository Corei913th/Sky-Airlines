import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

// On a phone the bar sticks to the bottom edge, above the home indicator; from lg it is a plain block.
const PHONE_BAR =
  'max-lg:fixed max-lg:inset-x-0 max-lg:bottom-[var(--bottom-nav,0px)] max-lg:z-30 max-lg:border-t max-lg:bg-background/95 max-lg:px-4 max-lg:pt-3 max-lg:pb-[max(0.75rem,env(safe-area-inset-bottom))] max-lg:shadow-lg max-lg:backdrop-blur';

type StickyActionBarProps = {
  children: ReactNode;
  active?: boolean;
  className?: string;
};

export function StickyActionBar({
  children,
  active = true,
  className,
}: Readonly<StickyActionBarProps>) {
  return <div className={cn(active && PHONE_BAR, className)}>{children}</div>;
}
