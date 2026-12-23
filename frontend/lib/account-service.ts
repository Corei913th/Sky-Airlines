import type { ChangePasswordDto, UpdateProfileDto, User } from '@sky-airlines/contracts';
import { AUTH_ROUTES } from '@/constants/api-routes';
import { apiClient } from './api-client';
import { unwrap } from './api-error';

/** Profile and password changes for the signed-in user. */
export const accountService = {
  updateProfile(dto: UpdateProfileDto) {
    return unwrap<User>(apiClient.patch(AUTH_ROUTES.me, dto));
  },

  changePassword(dto: ChangePasswordDto) {
    return unwrap<void>(apiClient.post(AUTH_ROUTES.changePassword, dto));
  },
};
