import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function TodoTile({ count }: Readonly<{ count: number }>) {
  const t = useTranslations('overview');

  return (
    <Card className={cn('justify-between', count > 0 && 'ring-destructive/40')}>
      <CardHeader>
        <CardTitle>{t('toHandle')}</CardTitle>
      </CardHeader>
      <CardContent className="flex items-end justify-between gap-4">
        <span
          className={cn('text-4xl font-semibold tabular-nums', count > 0 && 'text-destructive')}
        >
          {count}
        </span>
        <Link href="/todo" className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
          {t('see')}
          <Icons.arrowRight />
        </Link>
      </CardContent>
    </Card>
  );
}
