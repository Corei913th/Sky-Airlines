'use client';

import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { PersonAvatar } from '@/components/layout/person-avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from '@/components/ui/sidebar';
import { useSession } from '@/hooks/queries/auth/use-session';
import { signOut } from '@/lib/session';

export function NavUser() {
  const t = useTranslations();
  const { data: user } = useSession();
  const { isMobile } = useSidebar();
  if (!user) return null;
  const person = {
    name: [user.firstName, user.lastName].filter(Boolean).join(' ') || user.email,
    detail: t(`roles.${user.role}`),
  };

  return (
    <SidebarMenu>
      <SidebarMenuItem>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={<SidebarMenuButton size="lg" className="data-popup-open:bg-sidebar-accent" />}
          >
            <PersonAvatar {...person} />
            <Icons.chevronsUpDown className="text-muted-foreground ml-auto size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent
            className="w-64"
            side={isMobile ? 'top' : 'right'}
            align="end"
            sideOffset={8}
          >
            <p className="text-muted-foreground truncate px-2 py-1.5 text-xs">{user.email}</p>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={signOut}>
                <Icons.logout aria-hidden />
                {t('nav.signOut')}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarMenuItem>
    </SidebarMenu>
  );
}
