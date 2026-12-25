'use client';

import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { Icons } from '@/components/icons';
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
import { ROUTES } from '@/config/routes';
import { useTodos } from '@/hooks/queries/todo/use-todos';

const SHOWN = 5;

/** The open cases, one click away from every screen. */
export function AlertsMenu() {
  const t = useTranslations();
  const { data: todos = [] } = useTodos();

  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger render={<Button variant="ghost" className="relative size-8 p-0" />}>
        <Icons.notification className="size-4" />
        <span className="sr-only">{t('alerts.title', { count: todos.length })}</span>
        {todos.length > 0 && (
          <span className="bg-destructive text-destructive-foreground absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-semibold">
            {todos.length}
          </span>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuGroup>
          <DropdownMenuLabel>{t('alerts.title', { count: todos.length })}</DropdownMenuLabel>
          {todos.slice(0, SHOWN).map((todo) => (
            <DropdownMenuItem
              key={`${todo.bookingId}-${todo.case}`}
              render={<Link href={`/bookings/${todo.bookingId}`} />}
            >
              <Icons.warning className="text-destructive" />
              <span className="grid min-w-0">
                <span className="truncate font-medium">{t(`cases.${todo.case}`)}</span>
                <span className="text-muted-foreground truncate text-xs">
                  {todo.reference ?? todo.bookingId.slice(0, 8).toUpperCase()} ·{' '}
                  {todo.customer.email}
                </span>
              </span>
            </DropdownMenuItem>
          ))}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem render={<Link href={ROUTES.todo} />}>
          {t('alerts.all')}
          <Icons.arrowRight />
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
