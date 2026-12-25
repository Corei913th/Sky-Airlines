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

/** Signs a staff member in; the API refuses a customer's account as it does a wrong password. */
export async function signIn(credentials: { email: string; password: string }) {
  const { data } = await apiClient.post<ApiResponse<{ accessToken: string }>>(
    '/auth/admin/login',
    credentials,
  );
  setAccessToken(data.data?.accessToken ?? null);
  return adminApi.me();
}
