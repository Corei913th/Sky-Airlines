import { AxiosError } from 'axios';
import type { ApiResponse } from '@sky-airlines/contracts';
import { logger } from './logger';

export type ApiError = ApiResponse & {
  /** HTTP status; `0` when the server was never reached, absent for anything unexpected. */
  status?: number;
  code?: string;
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
  const code =
    data && typeof data === 'object' && 'code' in data && typeof data.code === 'string'
      ? data.code
      : undefined;

  return {
    success: false,
    message: body?.message ?? http?.message ?? String(error),
    data,
    timestamp: new Date().toISOString(),
    status: http ? (http.response?.status ?? 0) : undefined,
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

const UNAVAILABLE = 'Le service est momentanément indisponible. Réessayez dans un instant.';

// The API's messages are English or technical, so only the status decides what is shown.
const STATUS_MESSAGES: Partial<Record<number, string>> = {
  0: 'Connexion impossible. Vérifiez votre accès à internet, puis réessayez.',
  401: 'Votre session a expiré. Reconnectez-vous pour continuer.',
  403: 'Cette action n’est pas disponible avec votre compte.',
  410: 'Cette offre n’est plus disponible. Relancez une recherche.',
  422: 'Une information saisie n’est pas acceptée. Relisez chaque champ du formulaire, puis réessayez.',
  429: 'Beaucoup de demandes en peu de temps. Patientez une minute, puis réessayez.',
  500: UNAVAILABLE,
  502: UNAVAILABLE,
  503: UNAVAILABLE,
  504: UNAVAILABLE,
};

/**
 * Picks the French text to show for a failed request; never the server's or the network's own.
 *
 * @param error An {@link ApiError}, or anything else that was thrown.
 * @param fallback Text for a failure that has no message of its own.
 * @param overrides Texts by HTTP status, for screens where a status means something precise.
 * @returns {string} The message to display.
 */
export function getFriendlyErrorMessage(
  error: unknown,
  fallback: string,
  overrides?: Partial<Record<number, string>>,
): string {
  logger.warn('Request failed', error);
  const status = (error as ApiError | null | undefined)?.status;
  if (status === undefined) return fallback;
  return overrides?.[status] ?? STATUS_MESSAGES[status] ?? fallback;
}
