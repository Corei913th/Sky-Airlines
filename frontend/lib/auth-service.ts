import type {
  ForgotPasswordDto,
  LoginDto,
  RegisterDto,
  SetPasswordDto,
  User,
} from '@sky-airlines/contracts';
import { apiClient, refreshAccessToken, setAccessToken } from './api-client';
import { unwrap } from './api-error';
import { AUTH_ROUTES } from '@/constants/api-routes';

/**
 * The only place that calls `/auth/*` directly — every auth hook goes through this so the
 * `ApiResponse` envelope is unwrapped (`unwrap`, in `api-error.ts`) in one spot, not per call site.
 * Exception: `refresh` delegates to `api-client.ts`'s `refreshAccessToken`, which single-flights
 * concurrent refreshes and is also used internally by the 401 retry interceptor.
 */
export const authService = {
  register(dto: RegisterDto) {
    return unwrap<void>(apiClient.post(AUTH_ROUTES.register, dto));
  },

  forgotPassword(dto: ForgotPasswordDto) {
    return unwrap<void>(apiClient.post(AUTH_ROUTES.forgotPassword, dto));
  },

  setPassword(dto: SetPasswordDto) {
    return unwrap<void>(apiClient.post(AUTH_ROUTES.setPassword, dto));
  },

  async login(dto: LoginDto) {
    const { accessToken } = await unwrap<{ accessToken: string }>(
      apiClient.post(AUTH_ROUTES.login, dto),
    );
    setAccessToken(accessToken);
    return accessToken;
  },

  refresh() {
    return refreshAccessToken();
  },

  logout() {
    return unwrap<void>(apiClient.post(AUTH_ROUTES.logout));
  },

  getMe() {
    return unwrap<User>(apiClient.get(AUTH_ROUTES.me));
  },
};
