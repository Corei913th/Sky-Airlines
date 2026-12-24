import axios, { isAxiosError, type InternalAxiosRequestConfig } from 'axios';
import type { ApiResponse } from '@sky-airlines/contracts';

export const apiClient = axios.create({ baseURL: '/api/v1', withCredentials: true });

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
    if (!isAxiosError(error) || error.response?.status !== 401) throw error;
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
  const expired = error.response?.status === 401 && !original?.url?.startsWith('/auth/');
  if (!expired || !original || original.retried) throw error;

  if (!(await refreshAccessToken())) {
    window.location.assign('/login');
    throw error;
  }
  original.retried = true;
  return apiClient(original);
});
