import { UserRole, type ApiResponse, type User } from '@sky-airlines/contracts';
import { adminApi } from './admin-api';
import { apiClient, setAccessToken } from './api-client';
import { ROUTES } from '@/config/routes';

export const isStaff = (user: User) => user.role !== UserRole.CLIENT;

export async function signOut() {
  await apiClient.post('/auth/logout').catch(() => undefined);
  setAccessToken(null);
  window.location.assign(ROUTES.login);
}

/** Signs a staff member in; `null` for a customer's account, which is signed out at once. */
export async function signIn(credentials: { email: string; password: string }) {
  const { data } = await apiClient.post<ApiResponse<{ accessToken: string }>>(
    '/auth/login',
    credentials,
  );
  setAccessToken(data.data?.accessToken ?? null);
  const user = await adminApi.me();
  if (isStaff(user)) return user;

  await apiClient.post('/auth/logout');
  setAccessToken(null);
  return null;
}
