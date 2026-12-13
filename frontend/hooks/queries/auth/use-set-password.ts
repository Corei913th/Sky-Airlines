'use client';

import { useMutation } from '@tanstack/react-query';
import type { SetPasswordDto } from '@sky-airlines/contracts';
import { authService } from '@/lib/auth-service';

export function useSetPassword() {
  return useMutation({
    mutationFn: (dto: SetPasswordDto) => authService.setPassword(dto),
  });
}
