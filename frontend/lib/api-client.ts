import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { ERROR_CODE, type ApiResponse } from '@sky-airlines/contracts';
import { AUTH_ROUTES } from '@/constants/api-routes';
import { logger } from './logger';

type RetriableConfig = InternalAxiosRequestConfig & { _retried?: boolean };

if (!process.env.NEXT_PUBLIC_API_BASE_URL) {
  logger.warn(
    "NEXT_PUBLIC_API_BASE_URL is not set — requests will hit this app's own origin instead of the API. Create frontend/.env.local from .env.example.",
  );
}

/**
 * `withCredentials` lets the backend's httpOnly refresh cookie flow with every request.
 */
export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL,
  withCredentials: true,
  headers: { Accept: 'application/json' },
});

let accessToken: string | null = null;

export function setAccessToken(token: string | null) {
  accessToken = token;
}

export function getAccessToken() {
  return accessToken;
}

let onAuthFailure: (() => void) | null = null;

/** Called once by AuthProvider so a failed silent refresh can drop the cached session. */
export function registerAuthFailureHandler(handler: () => void) {
  onAuthFailure = handler;
}

let refreshPromise: Promise<string | null> | null = null;

/**
 * Single-flights `/auth/refresh`: the backend rotates the refresh cookie on every call, so two
 * concurrent refreshes (e.g. several 401s at once) would race each other and the loser's cookie
 * would be dead on its next attempt. Everything that needs a fresh token — the response
 * interceptor below and `authService.refresh()` — goes through this, never `apiClient.post`
 * directly. Lives here, not in `auth-service.ts`, so the interceptor can use it without a
 * circular import (`auth-service.ts` already imports this module).
 */
export function refreshAccessToken(): Promise<string | null> {
  if (!refreshPromise) {
    refreshPromise = apiClient
      .post<ApiResponse<{ accessToken: string }>>(AUTH_ROUTES.refresh)
      .then((response) => {
        const token = response.data.data?.accessToken ?? null;
        setAccessToken(token);
        return token;
      })
      .catch(() => {
        setAccessToken(null);
        return null;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

apiClient.interceptors.request.use((config) => {
  config.headers.set(
    'Content-Type',
    config.data instanceof FormData ? 'multipart/form-data' : 'application/json',
  );
  if (accessToken) config.headers.set('Authorization', `Bearer ${accessToken}`);
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const url = original?.url ?? '';
    // Every /auth/* call except /auth/me manages its own session state (login, register, the
    // refresh/logout endpoints themselves…) — retrying those on a 401 would just resubmit the
    // wrong credentials or loop. Only a real resource request (including /auth/me) should trigger
    // a silent refresh-and-retry.
    // Changing the password needs the session too: its 401 is an expired token unless the API gives a more precise code.
    const isAuthCall =
      url.includes('/auth/') &&
      !url.includes(AUTH_ROUTES.me) &&
      !url.includes(AUTH_ROUTES.changePassword);
    const code = (error.response?.data as { data?: { code?: string } } | undefined)?.data?.code;
    const refusedWithReason = Boolean(code) && code !== ERROR_CODE.UNAUTHENTICATED;

    if (
      error.response?.status === 401 &&
      original &&
      !isAuthCall &&
      !refusedWithReason &&
      !original._retried
    ) {
      const newToken = await refreshAccessToken();
      if (newToken) {
        original._retried = true;
        original.headers.set('Authorization', `Bearer ${newToken}`);
        return apiClient(original);
      }
      onAuthFailure?.();
    }

    return Promise.reject(error);
  },
);
