'use client';

import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { toast } from 'sonner';
import { UserRole, type AdminUser } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { adminApi } from '@/lib/admin-api';
import { useSession } from '@/lib/session';

export function RoleSelect({ user }: Readonly<{ user: AdminUser }>) {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const { data: me } = useSession();
  const [chosen, setChosen] = useState<UserRole | null>(null);
  const change = useMutation({
    mutationFn: (role: UserRole) => adminApi.setRole(user.id, role),
    onSuccess: () => {
      toast.success(t('users.changed'));
      return queryClient.invalidateQueries({ queryKey: ['users'] });
    },
    onError: () => toast.error(t('common.actionFailed')),
    onSettled: () => setChosen(null),
  });

  // Only a super admin changes roles, and never their own.
  if (me?.role !== UserRole.SUPER_ADMIN || me.id === user.id) return t(`roles.${user.role}`);

  return (
    <>
      <select
        aria-label={t('users.role')}
        className="h-10 rounded-lg border bg-background px-2"
        value={user.role}
        onChange={(e) => setChosen(e.target.value as UserRole)}
      >
        {Object.values(UserRole).map((role) => (
          <option key={role} value={role}>
            {t(`roles.${role}`)}
          </option>
        ))}
      </select>
      <Dialog open={chosen !== null} onOpenChange={(open) => !open && setChosen(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t('users.changeTitle')}</DialogTitle>
            <DialogDescription>
              {chosen && t('users.changeText', { email: user.email, role: t(`roles.${chosen}`) })}
            </DialogDescription>
          </DialogHeader>
          <Button disabled={change.isPending} onClick={() => chosen && change.mutate(chosen)}>
            {t('common.confirm')}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
}
