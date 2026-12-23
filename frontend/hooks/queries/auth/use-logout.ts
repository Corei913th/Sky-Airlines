'use client';

import { useMutation } from '@tanstack/react-query';
import { authService } from '@/lib/auth-service';

export function useLogout() {
  return useMutation({
    mutationFn: () => authService.logout(),
  });
}
