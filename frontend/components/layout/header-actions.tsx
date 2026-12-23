import { useTranslations } from 'next-intl';
import { useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { HeaderAccountLinks } from '@/components/layout/header-account-links';
import { HeaderAccountMenu } from '@/components/layout/header-account-menu';
import { ModeToggle } from '@/components/mode-toggle';
import { CurrencySwitch } from '@/components/currency-switch';
import { LanguageSwitch } from '@/components/language-switch';
import { useAuthContext } from '@/providers/auth-provider';
import { cn } from '@/lib/utils';
import { ROUTES } from '@/constants/routes';

type HeaderActionsProps = { onBrand: boolean; onLogout: () => void };

export function HeaderActions({ onBrand, onLogout }: Readonly<HeaderActionsProps>) {
  const t = useTranslations('header');
  const router = useRouter();
  const { isConnected, isLoadingProfile, user } = useAuthContext();
  const email = user?.email ?? '';

  return (
    <div className="hidden items-center gap-3 whitespace-nowrap lg:flex">
      {isConnected ? (
        <>
          <HeaderAccountLinks />
          <HeaderAccountMenu
            email={email}
            initial={email.charAt(0).toUpperCase() || 'U'}
            onLogout={onLogout}
          />
        </>
      ) : (
        !isLoadingProfile && (
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => router.push(ROUTES.signup)}>
              {t('signup')}
            </Button>
            <Button
              size="sm"
              className={cn(onBrand && 'bg-white text-[#0b1b3a] hover:bg-slate-100')}
              onClick={() => router.push(ROUTES.login)}
            >
              {t('login')}
            </Button>
          </div>
        )
      )}
      <CurrencySwitch />
      <LanguageSwitch />
      <ModeToggle />
    </div>
  );
}
