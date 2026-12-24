'use client';

import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { Failed, Loading } from '@/components/states';
import { useSession } from '@/hooks/queries/auth/use-session';

// The API refuses anyone who is not staff; this only spares them an empty screen.
export function SessionGate({ children }: Readonly<{ children: ReactNode }>) {
  const router = useRouter();
  const { data: user, isError, refetch } = useSession();

  useEffect(() => {
    if (user === null) router.replace('/login');
  }, [user, router]);

  if (user) return children;
  return <main className="p-6">{isError ? <Failed onRetry={refetch} /> : <Loading />}</main>;
}
