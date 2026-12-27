import type { Booking, PayDto, PayStarted } from '@sky-airlines/contracts';
import { PAYMENTS_ROUTES } from '@/constants/api-routes';
import { apiClient } from './api-client';
import { unwrap } from './api-error';

/** The only place that calls `/bookings/:id/pay*` directly. */
export const paymentService = {
  pay(bookingId: string, dto: PayDto) {
    return unwrap<PayStarted>(apiClient.post(PAYMENTS_ROUTES.pay(bookingId), dto));
  },

  verify(bookingId: string) {
    return unwrap<Booking>(apiClient.post(PAYMENTS_ROUTES.verify(bookingId)));
  },

  abandon(bookingId: string) {
    return unwrap<Booking>(apiClient.post(PAYMENTS_ROUTES.abandon(bookingId)));
  },
};
