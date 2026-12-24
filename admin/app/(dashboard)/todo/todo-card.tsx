'use client';

import Link from 'next/link';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocale, useTranslations } from 'next-intl';
import { RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import type { AdminTodo } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import { adminApi } from '@/lib/admin-api';
import { dateTime, money } from '@/lib/format';
import { HandleDialog } from './handle-dialog';

// After a day the API no longer looks for a lost order.
const SEARCH_ENDS_MS = 24 * 60 * 60_000;

export function TodoCard({ todo }: Readonly<{ todo: AdminTodo }>) {
  const t = useTranslations();
  const locale = useLocale();
  const queryClient = useQueryClient();
  const canRecheck =
    todo.case === 'PAYMENT_STUCK' ||
    (todo.case === 'ORDER_UNKNOWN' && Date.now() - Date.parse(todo.since) < SEARCH_ENDS_MS);
  const recheck = useMutation({
    mutationFn: () => adminApi.recheck(todo.bookingId),
    onSuccess: () => toast.success(t('todo.rechecked')),
    onError: () => toast.error(t('common.actionFailed')),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['todo'] }),
  });

  return (
    <li className="flex flex-col gap-3 rounded-xl border p-4 lg:flex-row lg:items-center">
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-destructive">{t(`cases.${todo.case}`)}</p>
        <p>
          <Link href={`/bookings/${todo.bookingId}`} className="underline">
            {todo.reference ?? todo.bookingId.slice(0, 8).toUpperCase()}
          </Link>{' '}
          · {todo.customer.email} · {money(todo.total, locale)}
        </p>
        <p className="text-sm text-muted-foreground">
          {t(`advice.${todo.case}`)} {t('todo.since')} : {dateTime(todo.since, locale)}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {canRecheck && (
          <Button variant="outline" disabled={recheck.isPending} onClick={() => recheck.mutate()}>
            <RefreshCw className={recheck.isPending ? 'animate-spin' : ''} />
            {t('todo.recheck')}
          </Button>
        )}
        <HandleDialog todo={todo} />
      </div>
    </li>
  );
}
