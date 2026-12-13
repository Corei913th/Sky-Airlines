'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { LoginDto } from '@sky-airlines/contracts';
import { authService } from '@/lib/auth-service';
import { AUTH } from '@/constants/queries';

export function useLogin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: LoginDto) => authService.login(dto),
    onSuccess: async () => {
      const user = await authService.getMe();
      queryClient.setQueryData(AUTH.getProfile, user);
    },
  });
}
