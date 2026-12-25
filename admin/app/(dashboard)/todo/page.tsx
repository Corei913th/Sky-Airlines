'use client';

import { useTranslations } from 'next-intl';
import PageContainer from '@/components/layout/page-container';
import { Empty, Failed, Loading } from '@/components/states';
import { useTodos } from '@/hooks/queries/todo/use-todos';
import { TodoCard } from './todo-card';

export default function TodoPage() {
  const t = useTranslations('todo');
  const { data, isError, refetch } = useTodos();

  return (
    <PageContainer pageTitle={t('title')} pageDescription={t('text')}>
      {isError && <Failed onRetry={refetch} />}
      {!data && !isError && <Loading />}
      {data?.length === 0 && <Empty text={t('empty')} />}
      <ul className="space-y-3">
        {data?.map((todo) => (
          <TodoCard key={`${todo.bookingId}-${todo.case}`} todo={todo} />
        ))}
      </ul>
    </PageContainer>
  );
}
