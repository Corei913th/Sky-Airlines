'use client';

import { useMutation } from '@tanstack/react-query';
import type { ChangePasswordDto } from '@sky-airlines/contracts';
import { accountService } from '@/lib/account-service';

export function useChangePassword() {
  return useMutation({
    mutationFn: (dto: ChangePasswordDto) => accountService.changePassword(dto),
    // The variables hold both passwords: do not keep them in the cache once the mutation is done.
    gcTime: 0,
  });
}
