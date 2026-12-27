'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { useRouter } from '@/i18n/navigation';
import { LogOut } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuthContext } from '@/providers/auth-provider';
import { ACCOUNT_LINKS } from '@/components/account-links';
import { ROUTES } from '@/constants/routes';

function getInitials(name: string | null | undefined): string {
  if (!name) return 'UN';
  return name.trim().charAt(0).toUpperCase();
}

export function UserDropdown() {
  const t = useTranslations('nav');
  const common = useTranslations('common');
  const { user, logout } = useAuthContext();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push(ROUTES.login);
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            className="h-auto p-0 data-[state=open]:bg-accent data-[state=open]:text-accent-foreground"
          />
        }
      >
        <div className="flex items-center gap-2 px-1.5 py-1">
          <Avatar className="size-8">
            <AvatarFallback>{getInitials(user?.firstName ?? user?.email)}</AvatarFallback>
          </Avatar>
          <div className="flex max-w-32 flex-col text-left">
            <span className="truncate text-sm font-medium text-foreground">
              {user?.firstName ?? user?.email}
            </span>
            {user?.firstName && (
              <span className="truncate text-xs font-normal text-muted-foreground">
                {user.email}
              </span>
            )}
          </div>
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex min-w-0 flex-col">
            <span className="truncate text-sm font-medium text-foreground">
              {user?.firstName ?? user?.email}
            </span>
            {user?.firstName && (
              <span className="truncate text-xs font-normal text-muted-foreground">
                {user.email}
              </span>
            )}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {ACCOUNT_LINKS.map(({ label, href, icon: Icon }) => (
            <DropdownMenuItem key={href} render={<Link href={href} />}>
              <Icon aria-hidden="true" />
              <span>{t(label)}</span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout}>
          <LogOut aria-hidden="true" />
          <span>{common('signOut')}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
