import { AxiosError } from 'axios';
import type { Booking, CreateBookingDto } from '@sky-airlines/contracts';
import { BOOKINGS_ROUTES } from '@/constants/api-routes';
import { apiClient } from './api-client';
import { toApiError, unwrap } from './api-error';

async function normalizeBlobError(error: unknown) {
  if (error instanceof AxiosError && error.response?.data instanceof Blob) {
    try {
      error.response.data = JSON.parse(await error.response.data.text());
    } catch {
      // Keep the raw Axios error when the error payload is not JSON.
    }
  }
  return toApiError(error);
}

/** The only place that calls `/bookings/*` directly (except `/pay/*` in `payment-service.ts`). */
export const bookingService = {
  create(dto: CreateBookingDto) {
    return unwrap<Booking>(apiClient.post(BOOKINGS_ROUTES.create, dto));
  },

  get(id: string) {
    return unwrap<Booking>(apiClient.get(BOOKINGS_ROUTES.byId(id)));
  },

  list() {
    return unwrap<Booking[]>(apiClient.get(BOOKINGS_ROUTES.list));
  },

  cancel(id: string) {
    return unwrap<Booking>(apiClient.post(BOOKINGS_ROUTES.cancel(id)));
  },

  async downloadTicket(id: string): Promise<void> {
    try {
      const { data } = await apiClient.get<Blob>(BOOKINGS_ROUTES.ticket(id), {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(data);
      try {
        const link = document.createElement('a');
        link.href = url;
        link.download = `billet-${id.slice(0, 8).toUpperCase()}.pdf`;
        document.body.append(link);
        link.click();
        link.remove();
      } finally {
        URL.revokeObjectURL(url);
      }
    } catch (error) {
      throw await normalizeBlobError(error);
    }
  },
};
