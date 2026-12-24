'use client';

import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { Empty, Failed, Loading } from '@/components/states';
import { adminApi } from '@/lib/admin-api';
import { TodoCard } from './todo-card';

export default function TodoPage() {
  const t = useTranslations('todo');
  const { data, isError, refetch } = useQuery({
    queryKey: ['todo'],
    queryFn: adminApi.todo,
    refetchOnMount: 'always',
  });

  return (
    <>
      <div>
        <h1 className="font-heading text-2xl font-bold">{t('title')}</h1>
        <p className="text-muted-foreground">{t('text')}</p>
      </div>
      {isError && <Failed onRetry={refetch} />}
      {!data && !isError && <Loading />}
      {data?.length === 0 && <Empty text={t('empty')} />}
      <ul className="space-y-3">
        {data?.map((todo) => (
          <TodoCard key={`${todo.bookingId}-${todo.case}`} todo={todo} />
        ))}
      </ul>
    </>
  );
}
