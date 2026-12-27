'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { UserRole, type AdminUser } from '@sky-airlines/contracts';
import { Icons } from '@/components/icons';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useChangeRole } from '@/hooks/queries/users/use-change-role';
import { useSession } from '@/hooks/queries/auth/use-session';
import { RoleDialog } from './role-dialog';

export function RoleActions({ user }: Readonly<{ user: AdminUser }>) {
  const t = useTranslations();
  const { data: me } = useSession();
  const [chosen, setChosen] = useState<UserRole | null>(null);
  const change = useChangeRole(user.id);

  // Only a super admin changes roles, and never their own.
  if (me?.role !== UserRole.SUPER_ADMIN || me.id === user.id || user.deactivatedAt) return null;

  const isCustomerWithBookings = user.role === UserRole.CLIENT && user.bookings > 0;

  return (
    <>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger render={<Button variant="ghost" className="size-8 p-0" />}>
          <span className="sr-only">{t('users.role')}</span>
          <Icons.ellipsis className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuGroup>
            <DropdownMenuLabel>{t('users.role')}</DropdownMenuLabel>
            {isCustomerWithBookings ? (
              <DropdownMenuItem disabled className="whitespace-normal">
                {t('users.hasBookings')}
              </DropdownMenuItem>
            ) : (
              // The super admin comes from the server's configuration, never from this menu.
              Object.values(UserRole)
                .filter((role) => role !== user.role && role !== UserRole.SUPER_ADMIN)
                .map((role) => (
                  <DropdownMenuItem key={role} onClick={() => setChosen(role)}>
                    {t(`roles.${role}`)}
                  </DropdownMenuItem>
                ))
            )}
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <RoleDialog
        email={user.email}
        role={chosen}
        pending={change.isPending}
        onConfirm={(role) => change.mutate(role, { onSettled: () => setChosen(null) })}
        onClose={() => setChosen(null)}
      />
    </>
  );
}
