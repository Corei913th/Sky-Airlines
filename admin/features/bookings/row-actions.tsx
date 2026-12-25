import Link from 'next/link';
import type { AdminBookingRow } from '@sky-airlines/contracts';
import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
import { Button, buttonVariants } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useCopy } from '@/hooks/use-copy';

export function RowActions({ booking }: Readonly<{ booking: AdminBookingRow }>) {
  const t = useTranslations('bookings');
  const copy = useCopy();
  const { id, reference, customer } = booking;

  return (
    <div className="flex items-center justify-end gap-1">
      <Link href={`/bookings/${id}`} className={buttonVariants({ variant: 'outline', size: 'sm' })}>
        {t('open')}
        <Icons.arrowRight />
      </Link>
      <DropdownMenu modal={false}>
        <DropdownMenuTrigger render={<Button variant="ghost" className="size-8 p-0" />}>
          <span className="sr-only">{t('actions')}</span>
          <Icons.ellipsis className="size-4" />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          {reference && (
            <DropdownMenuItem onClick={() => copy(reference)}>
              <Icons.page />
              {t('copyReference')}
            </DropdownMenuItem>
          )}
          <DropdownMenuItem render={<a href={`mailto:${customer.email}`} />}>
            <Icons.send />
            {t('sendEmail')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
