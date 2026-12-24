import axios, { isAxiosError, type AxiosError, type InternalAxiosRequestConfig } from 'axios';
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

async function requestToken(): Promise<string | null> {
  try {
    const response = await apiClient.post<ApiResponse<{ accessToken: string }>>(
      AUTH_ROUTES.refresh,
    );
    const token = response.data.data?.accessToken ?? null;
    setAccessToken(token);
    return token;
  } catch (error) {
    // Only a refused cookie ends the session: a 429, a network cut or a 500 says nothing about it.
    if (!isAxiosError(error) || error.response?.status !== 401) throw error;
    setAccessToken(null);
    return null;
  }
}

async function requestInTurn(): Promise<string | null> {
  if (!('locks' in navigator)) return requestToken();
  return await navigator.locks.request('auth-refresh', requestToken);
}

/**
 * Single-flights `/auth/refresh`: the backend rotates the refresh cookie on every call, so two
 * concurrent refreshes would leave one with a dead cookie. The Web Lock makes tabs take turns
 * (absent over plain HTTP). Resolves to `null` when the session is over, rejects when unknown.
 * Lives here, not in `auth-service.ts`, to avoid a circular import with the interceptor.
 */
export function refreshAccessToken(): Promise<string | null> {
  refreshPromise ??= requestInTurn().finally(() => {
    refreshPromise = null;
  });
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
      const newToken = await refreshAccessToken().catch(() => undefined);
      if (newToken) {
        original._retried = true;
        original.headers.set('Authorization', `Bearer ${newToken}`);
        return apiClient(original);
      }
      if (newToken === null) onAuthFailure?.();
    }

    return Promise.reject(error);
  },
);
