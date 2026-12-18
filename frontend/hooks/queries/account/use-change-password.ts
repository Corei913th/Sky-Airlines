'use client';

import { useMutation } from '@tanstack/react-query';
import type { ChangePasswordDto } from '@sky-airlines/contracts';
import { accountService } from '@/lib/account-service';

export function useChangePassword() {
  return useMutation({
    mutationFn: (dto: ChangePasswordDto) => accountService.changePassword(dto),
  });
}
