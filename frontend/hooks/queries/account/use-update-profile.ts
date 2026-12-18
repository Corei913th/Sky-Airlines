'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UpdateProfileDto } from '@sky-airlines/contracts';
import { AUTH } from '@/constants/queries';
import { accountService } from '@/lib/account-service';

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: UpdateProfileDto) => accountService.updateProfile(dto),
    onSuccess: (user) => {
      queryClient.setQueryData(AUTH.getProfile, user);
    },
  });
}
