import { AxiosError } from 'axios';
import type { ApiResponse } from '@sky-airlines/contracts';
import { logger } from './logger';

/**
 * Normalizes any thrown error into the backend's own `ApiResponse` failure envelope, so every
 * caller reads `.message`/`.data` the same way regardless of what actually failed (HTTP error
 * body, network error, or something unexpected).
 */
export function toApiError(error: unknown): ApiResponse {
  const timestamp = new Date().toISOString();

  if (error instanceof AxiosError) {
    if (error.response?.data) return error.response.data as ApiResponse;
    if (error.code === 'ERR_NETWORK') {
      return { success: false, message: 'Impossible de contacter le serveur.', timestamp };
    }
  }

  return { success: false, message: 'Une erreur inattendue est survenue.', timestamp };
}

/** Unwraps an `ApiResponse<T>` axios response into its payload, normalizing failures on the way. */
export async function unwrap<T>(request: Promise<{ data: ApiResponse<T> }>): Promise<T> {
  let response: { data: ApiResponse<T> };
  try {
    response = await request;
  } catch (error) {
    throw toApiError(error);
  }

  const body: unknown = response.data;
  if (!body || typeof body !== 'object' || typeof (body as ApiResponse).success !== 'boolean') {
    // A 2xx response that isn't our ApiResponse envelope — e.g. NEXT_PUBLIC_API_BASE_URL is
    // unset and the request actually hit this Next.js app's own origin instead of the API.
    logger.error('Unexpected response shape — check NEXT_PUBLIC_API_BASE_URL.', body);
    throw toApiError(new Error('Unexpected response shape'));
  }

  return (body as ApiResponse<T>).data as T;
}

// Allowlist only — the backend's own wording is for logs/support, not the UI. A message with no
// entry here falls back to the caller's own copy instead of ever leaking server/network text.
const KNOWN_MESSAGES: Record<string, string> = {
  'Invalid email or password': 'Email ou mot de passe incorrect.',
  'Invalid or expired link': 'Ce lien est invalide ou a expiré.',
  'Flight supplier unavailable':
    'Le fournisseur de vols est temporairement indisponible. Réessayez dans un instant.',
  'The flight supplier refused the request':
    'Cette recherche n’a pas pu aboutir. Vérifiez les critères et réessayez.',
};

/**
 * Reads a **user-facing** message for an error normalized by `authService` (an `ApiResponse`).
 * Never returns the raw backend/network text unless it's explicitly allowlisted above — logs the
 * real one via `logger` and returns the caller's fallback instead.
 */
export function getFriendlyErrorMessage(error: unknown, fallback: string): string {
  const raw =
    error && typeof error === 'object' && 'message' in error && typeof error.message === 'string'
      ? error.message
      : undefined;

  if (raw && raw in KNOWN_MESSAGES) return KNOWN_MESSAGES[raw];
  if (raw) logger.warn('Unmapped API error message shown as fallback', { raw });
  return fallback;
}
