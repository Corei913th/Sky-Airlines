import type {
  ApiResponse,
  ChangePasswordDto,
  UpdateProfileDto,
  User,
} from '@sky-airlines/contracts';
import { AUTH_ROUTES } from '@/constants/api-routes';
import { apiClient } from './api-client';
import { toApiError, unwrap } from './api-error';

/** Profile and password changes for the signed-in user. */
export const accountService = {
  updateProfile(dto: UpdateProfileDto) {
    return unwrap<User>(apiClient.patch(AUTH_ROUTES.me, dto));
  },

  async changePassword(dto: ChangePasswordDto): Promise<void> {
    const response = await apiClient
      .post<ApiResponse<void>>(AUTH_ROUTES.changePassword, dto)
      .catch((error) => {
        throw toApiError(error);
      });
    if (response.status !== 204) await unwrap(Promise.resolve(response));
  },
};
