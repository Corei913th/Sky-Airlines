import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { LogIn, LogOut, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ModeToggle } from '@/components/mode-toggle';
import { CurrencySwitch } from '@/components/currency-switch';
import { LanguageSwitch } from '@/components/language-switch';
import { useAuthContext } from '@/providers/auth-provider';
import { ROUTES } from '@/constants/routes';

type MobileMenuFooterProps = { onGo: () => void; onLogout: () => void };

export function MobileMenuFooter({ onGo, onLogout }: Readonly<MobileMenuFooterProps>) {
  const t = useTranslations('header');
  const { isConnected, isLoadingProfile } = useAuthContext();

  return (
    <div className="shrink-0 space-y-3 border-t border-border bg-muted p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <CurrencySwitch />
      <LanguageSwitch labelled />
      <ModeToggle labelled />
      {isConnected ? (
        <Button
          onClick={onLogout}
          variant="outline"
          className="h-12 w-full gap-2 border-destructive/40 text-base font-semibold text-destructive hover:bg-destructive/10 active:bg-destructive/10"
        >
          <LogOut aria-hidden="true" className="size-5" />
          {t('logout')}
        </Button>
      ) : (
        !isLoadingProfile && (
          <>
            <Button
              onClick={onGo}
              nativeButton={false}
              render={<Link href={ROUTES.login} />}
              className="h-12 w-full gap-2 text-base font-bold active:scale-[0.98]"
            >
              {t('login')}
              <LogIn aria-hidden="true" className="size-5" />
            </Button>
            <Button
              onClick={onGo}
              nativeButton={false}
              render={<Link href={ROUTES.signup} />}
              variant="outline"
              className="h-12 w-full gap-2 text-base font-semibold"
            >
              <UserPlus aria-hidden="true" className="size-5" />
              {t('signup')}
            </Button>
          </>
        )
      )}
    </div>
  );
}
