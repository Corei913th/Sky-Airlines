'use client';

import { useMutation } from '@tanstack/react-query';
import type { RegisterDto } from '@sky-airlines/contracts';
import { authService } from '@/lib/auth-service';

export function useRegister() {
  return useMutation({
    mutationFn: (dto: RegisterDto) => authService.register(dto),
  });
}
