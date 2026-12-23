import { useTranslations } from 'next-intl';
import { X } from 'lucide-react';
import { Logo } from '@/components/layout/logo';
import { APP_NAME } from '@/constants/app';

export function MobileMenuTop({ onClose }: Readonly<{ onClose: () => void }>) {
  const t = useTranslations('header');
  return (
    <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
      <div className="flex items-center gap-2">
        <div className="size-10">
          <Logo />
        </div>
        <span className="text-lg font-bold text-primary">{APP_NAME}</span>
      </div>
      <button
        onClick={onClose}
        className="flex size-11 items-center justify-center rounded-lg transition-colors hover:bg-accent active:bg-accent focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        aria-label={t('closeMenu')}
      >
        <X className="size-6 text-foreground" />
      </button>
    </div>
  );
}
