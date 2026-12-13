'use client';

import { useMutation } from '@tanstack/react-query';
import type { ForgotPasswordDto } from '@sky-airlines/contracts';
import { authService } from '@/lib/auth-service';

export function useForgotPassword() {
  return useMutation({
    mutationFn: (dto: ForgotPasswordDto) => authService.forgotPassword(dto),
  });
}
