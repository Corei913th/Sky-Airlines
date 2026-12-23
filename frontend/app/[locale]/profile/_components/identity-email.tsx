'use client';

import { useTranslations } from 'next-intl';
import { BadgeCheck } from 'lucide-react';
import type { User } from '@sky-airlines/contracts';
import { Badge } from '@/components/ui/badge';

export function IdentityEmail({ user }: Readonly<{ user: User | null }>) {
  const t = useTranslations('profile');
  return (
    <div className="grid gap-2">
      <p className="text-sm font-medium">{t('email')}</p>
      <div className="flex h-12 items-center gap-2 rounded-lg border bg-muted/50 px-3 text-base">
        <span className="truncate">{user?.email}</span>
        {user?.emailVerified && (
          <Badge variant="secondary">
            <BadgeCheck aria-hidden="true" />
            {t('verified')}
          </Badge>
        )}
      </div>
      <p className="text-sm text-muted-foreground">{t('emailLocked')}</p>
    </div>
  );
}
