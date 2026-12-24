'use client';

import { useRouter } from 'next/navigation';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { SESSION } from '@/constants/queries';
import { signIn } from '@/lib/session';

export function useSignIn() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signIn,
    onSuccess: (user) => {
      if (!user) return;
      queryClient.setQueryData(SESSION.current, user);
      router.replace('/');
    },
  });
}
