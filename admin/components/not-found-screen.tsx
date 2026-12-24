'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { buttonVariants } from '@/components/ui/button';

export function NotFoundScreen({ text }: Readonly<{ text?: string }>) {
  const t = useTranslations('errors');

  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-4 p-10">
      <Icons.help className="text-muted-foreground size-10" />
      <h1 className="text-xl font-semibold">{text ?? t('notFound')}</h1>
      <Link href="/" className={buttonVariants({ variant: 'outline' })}>
        {t('home')}
      </Link>
    </div>
  );
}
