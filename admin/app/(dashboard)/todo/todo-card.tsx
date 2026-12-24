'use client';

import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';
import { TodoCase, type AdminTodo } from '@sky-airlines/contracts';
import { Icons } from '@/components/icons';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { useRecheckTodo } from '@/hooks/queries/todo/use-recheck-todo';
import { dateTime, money } from '@/lib/format';
import { HandleDialog } from './handle-dialog';

// After a day the API no longer looks for a lost order.
const SEARCH_ENDS_MS = 24 * 60 * 60_000;

export function TodoCard({ todo }: Readonly<{ todo: AdminTodo }>) {
  const t = useTranslations();
  const locale = useLocale();
  const canRecheck =
    todo.case === TodoCase.PAYMENT_STUCK ||
    (todo.case === TodoCase.ORDER_UNKNOWN && Date.now() - Date.parse(todo.since) < SEARCH_ENDS_MS);
  const recheck = useRecheckTodo(todo.bookingId);

  return (
    <li>
      <Card className="flex-col gap-4 p-4 lg:flex-row lg:items-center">
        <span className="bg-destructive/10 text-destructive flex size-10 shrink-0 items-center justify-center rounded-lg">
          <Icons.warning className="size-5" />
        </span>
        <div className="min-w-0 flex-1 space-y-1">
          <Badge variant="destructive">{t(`cases.${todo.case}`)}</Badge>
          <p className="font-medium">
            <Link href={`/bookings/${todo.bookingId}`} className="hover:underline">
              {todo.reference ?? todo.bookingId.slice(0, 8).toUpperCase()}
            </Link>{' '}
            · {todo.customer.email} · {money(todo.total, locale)}
          </p>
          <p className="text-muted-foreground text-sm">
            {t(`advice.${todo.case}`)} {t('todo.since')} : {dateTime(todo.since, locale)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canRecheck && (
            <Button variant="outline" disabled={recheck.isPending} onClick={() => recheck.mutate()}>
              <Icons.spinner className={recheck.isPending ? 'animate-spin' : ''} />
              {t('todo.recheck')}
            </Button>
          )}
          <HandleDialog todo={todo} />
        </div>
      </Card>
    </li>
  );
}
