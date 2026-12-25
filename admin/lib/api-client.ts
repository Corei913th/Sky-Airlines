import axios, { HttpStatusCode, isAxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { ApiResponse } from '@sky-airlines/contracts';
import { ROUTES } from '@/config/routes';
import { loginPath } from '@/lib/return-path';

export const apiClient = axios.create({ baseURL: '/api/v1', withCredentials: true });

const AUTH_PATH = '/auth/';
const ADMIN_PATH = '/admin/';
const READ_METHOD = 'get';
const isAdminRead = (request?: InternalAxiosRequestConfig) =>
  request?.method === READ_METHOD && Boolean(request.url?.startsWith(ADMIN_PATH));

let accessToken: string | null = null;
export const setAccessToken = (token: string | null) => {
  accessToken = token;
};

let refreshing: Promise<string | null> | null = null;

async function requestToken(): Promise<string | null> {
  try {
    const { data } = await apiClient.post<ApiResponse<{ accessToken: string }>>('/auth/refresh');
    accessToken = data.data?.accessToken ?? null;
  } catch (error) {
    // Only a refused cookie ends the session; a network cut or a 500 says nothing about it.
    if (!isAxiosError(error) || error.response?.status !== HttpStatusCode.Unauthorized) throw error;
    accessToken = null;
  }
  return accessToken;
}

const inTurn = async (): Promise<string | null> =>
  'locks' in navigator
    ? await navigator.locks.request('admin-refresh', requestToken)
    : requestToken();

// The API rotates the refresh cookie on each call: one refresh at a time, across tabs too.
export function refreshAccessToken(): Promise<string | null> {
  refreshing ??= inTurn().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

apiClient.interceptors.request.use((config) => {
  if (accessToken) config.headers.set('Authorization', `Bearer ${accessToken}`);
  return config;
});

apiClient.interceptors.response.use(undefined, async (error: unknown) => {
  if (!isAxiosError(error)) throw error;
  const original = error.config as (InternalAxiosRequestConfig & { retried?: boolean }) | undefined;
  const status = error.response?.status;
  // A staff member demoted while signed in: the login page asks who they are now.
  if (status === HttpStatusCode.Forbidden && isAdminRead(original)) {
    window.location.assign(ROUTES.login);
  }
  const expired = status === HttpStatusCode.Unauthorized && !original?.url?.startsWith(AUTH_PATH);
  if (!expired || !original || original.retried) throw error;

  if (!(await refreshAccessToken())) {
    window.location.assign(loginPath(`${window.location.pathname}${window.location.search}`));
    throw error;
  }
  original.retried = true;
  return apiClient(original);
});
