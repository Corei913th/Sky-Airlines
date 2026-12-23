import { LogIn, LogOut, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ModeToggle } from '@/components/mode-toggle';
import { CurrencySwitch } from '@/components/currency-switch';
import { useAuthContext } from '@/providers/auth-provider';
import { ROUTES } from '@/constants/routes';

type MobileMenuFooterProps = { onGo: (href: string) => void; onLogout: () => void };

export function MobileMenuFooter({ onGo, onLogout }: Readonly<MobileMenuFooterProps>) {
  const { isConnected, isLoadingProfile } = useAuthContext();

  return (
    <div className="shrink-0 space-y-3 border-t border-border bg-muted p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
      <CurrencySwitch />
      <ModeToggle labelled />
      {isConnected ? (
        <Button
          onClick={onLogout}
          variant="outline"
          className="h-12 w-full gap-2 border-destructive/40 text-base font-semibold text-destructive hover:bg-destructive/10 active:bg-destructive/10"
        >
          <LogOut aria-hidden="true" className="size-5" />
          Déconnexion
        </Button>
      ) : (
        !isLoadingProfile && (
          <>
            <Button
              onClick={() => onGo(ROUTES.login)}
              className="h-12 w-full gap-2 text-base font-bold active:scale-[0.98]"
            >
              Connexion
              <LogIn aria-hidden="true" className="size-5" />
            </Button>
            <Button
              onClick={() => onGo(ROUTES.signup)}
              variant="outline"
              className="h-12 w-full gap-2 text-base font-semibold"
            >
              <UserPlus aria-hidden="true" className="size-5" />
              S&apos;inscrire
            </Button>
          </>
        )
      )}
    </div>
  );
}
