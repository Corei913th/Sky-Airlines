'use client';

import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { isAxiosError } from 'axios';
import { toast } from 'sonner';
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
import { adminApi } from '@/lib/admin-api';

export function HandleDialog({ todo }: Readonly<{ todo: AdminTodo }>) {
  const t = useTranslations();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState('');
  const handle = useMutation({
    mutationFn: () => adminApi.handle(todo.bookingId, { case: todo.case, note }),
    onSuccess: () => {
      toast.success(t('todo.handled'));
      setOpen(false);
      return queryClient.invalidateQueries({ queryKey: ['todo'] });
    },
    onError: (error) => {
      const tooEarly = isAxiosError(error) && error.response?.status === 409;
      toast.error(t(tooEarly ? 'todo.tooEarly' : 'common.actionFailed'));
    },
  });

  const submit = (event: FormEvent) => {
    event.preventDefault();
    handle.mutate();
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
