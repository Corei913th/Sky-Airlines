'use client';

import { useState, type FormEvent } from 'react';
import { useTranslations } from 'next-intl';
import type { AdminTodo } from '@sky-airlines/contracts';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useHandleTodo } from '@/hooks/queries/todo/use-handle-todo';

export function HandleDialog({ todo }: Readonly<{ todo: AdminTodo }>) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const handle = useHandleTodo(todo.bookingId);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    handle.mutate({ case: todo.case, note }, { onSuccess: () => setOpen(false) });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>{t('todo.handle')}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t(`cases.${todo.case}`)}</DialogTitle>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <label className="block space-y-2">
            <span className="text-sm font-medium">{t('todo.note')}</span>
            <Textarea
              required
              minLength={3}
              maxLength={500}
              placeholder={t('todo.notePlaceholder')}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <Button type="submit" className="w-full" disabled={handle.isPending}>
            {t('common.confirm')}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
