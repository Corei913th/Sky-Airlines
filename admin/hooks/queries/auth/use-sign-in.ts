'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { SESSION } from '@/constants/queries';
import { signIn } from '@/lib/session';

export function useSignIn() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signIn,
    onSuccess: async (user) => {
      // A session check still in flight must not overwrite the person who just signed in.
      await queryClient.cancelQueries({ queryKey: SESSION.current });
      if (!user) return;
      queryClient.setQueryData(SESSION.current, user);
    },
  });
}
