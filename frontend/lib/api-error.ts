import { AxiosError } from 'axios';
import { ERROR_CODE, type ApiResponse, type ErrorCode } from '@sky-airlines/contracts';
import { fr } from './i18n/fr';
import { translate, type MessageKey } from './i18n/translate';
import { logger } from './logger';

export type ApiError = ApiResponse & {
  /** HTTP status; `0` when the server was never reached, absent for anything unexpected. */
  status?: number;
  code?: ErrorCode | 'NETWORK';
};

// For an answer without a code of ours: no answer at all, a proxy's page, a file download.
const CODE_BY_STATUS: Partial<Record<number, ApiError['code']>> = {
  0: 'NETWORK',
  401: ERROR_CODE.UNAUTHENTICATED,
  403: ERROR_CODE.FORBIDDEN,
  429: ERROR_CODE.TOO_MANY_REQUESTS,
  500: ERROR_CODE.UNAVAILABLE,
  502: ERROR_CODE.UNAVAILABLE,
  503: ERROR_CODE.UNAVAILABLE,
  504: ERROR_CODE.UNAVAILABLE,
};

/**
 * Normalizes any thrown error into the backend's `ApiResponse` failure envelope. Its `message` is
 * for logs only: screens go through {@link getFriendlyErrorMessage}.
 *
 * @param error Whatever was thrown.
 * @returns {ApiError} The failure, with the response's `data` when there is one.
 */
export function toApiError(error: unknown): ApiError {
  const http = error instanceof AxiosError ? error : undefined;
  const body = http?.response?.data as Partial<ApiResponse> | undefined;
  const data = body?.data;
  const status = http ? (http.response?.status ?? 0) : undefined;
  const code =
    data && typeof data === 'object' && 'code' in data && typeof data.code === 'string'
      ? (data.code as ErrorCode)
      : CODE_BY_STATUS[status ?? -1];

  return {
    success: false,
    message: body?.message ?? http?.message ?? String(error),
    data,
    timestamp: new Date().toISOString(),
    status,
    code,
  };
}

/** Returns the typed `data` payload carried by an {@link ApiError}, if any. */
export function errorData<T>(error: unknown): T | undefined {
  return (error as ApiError | null | undefined)?.data as T | undefined;
}

const NO_CONTENT = 204;

/** Unwraps an `ApiResponse<T>` axios response into its payload, normalizing failures on the way. */
export async function unwrap<T>(
  request: Promise<{ data: ApiResponse<T>; status: number }>,
): Promise<T> {
  let response: { data: ApiResponse<T>; status: number };
  try {
    response = await request;
  } catch (error) {
    throw toApiError(error);
  }

  // Logout, set-password, change-password and a deleted traveller answer with no body at all.
  if (response.status === NO_CONTENT) return undefined as T;

  const body: unknown = response.data;
  if (!body || typeof body !== 'object' || typeof (body as ApiResponse).success !== 'boolean') {
    // A 2xx response that isn't our ApiResponse envelope — e.g. NEXT_PUBLIC_API_BASE_URL is
    // unset and the request actually hit this Next.js app's own origin instead of the API.
    logger.error('Unexpected response shape — check NEXT_PUBLIC_API_BASE_URL.', body);
    throw toApiError(new Error('Unexpected response shape'));
  }

  return (body as ApiResponse<T>).data as T;
}

// These only say what kind of refusal it was: the screen's own sentence says more.
const VAGUE: ReadonlySet<string> = new Set([
  ERROR_CODE.NOT_FOUND,
  ERROR_CODE.CONFLICT,
  ERROR_CODE.GONE,
  ERROR_CODE.REFUSED,
]);

/**
 * Picks the text to show for a failed request; never the server's or the network's own.
 *
 * @param error An {@link ApiError}, or anything else that was thrown.
 * @param fallback The screen's own message, for a failure with no precise one.
 * @returns {string} The message to display.
 */
export function getFriendlyErrorMessage(error: unknown, fallback: MessageKey): string {
  logger.warn('Request failed', error);
  const code = (error as ApiError | null | undefined)?.code;
  // A code this build does not know yet (newer API) falls back too.
  const known = code && !VAGUE.has(code) && Object.hasOwn(fr, code);
  return translate(known ? code : fallback);
}
