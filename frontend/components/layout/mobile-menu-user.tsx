import { useTranslations } from 'next-intl';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';

export function MobileMenuUser({ email }: Readonly<{ email: string }>) {
  const t = useTranslations('header');
  return (
    <div className="flex shrink-0 items-center gap-3 border-b border-border bg-primary/5 p-4">
      <Avatar className="size-12 bg-primary">
        <AvatarFallback className="bg-transparent font-semibold text-primary-foreground">
          {email.charAt(0).toUpperCase() || 'U'}
        </AvatarFallback>
      </Avatar>
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-semibold text-foreground">{email}</p>
        <p className="text-sm text-foreground/70">{t('activeAccount')}</p>
      </div>
    </div>
  );
}
