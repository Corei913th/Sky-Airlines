import { baseHttpClient } from "@/lib/baseHttpClient";
import { refractHttpError } from '../../../utils/errors';
import { Booking, CompleteBookingResponse, ConfirmBookingPayload } from "../types/booking.type";
import { Response } from "@/types/api.type";





 class BookingService {

  constructor() { }

  async createBooking(bookingData: ConfirmBookingPayload): Promise<CompleteBookingResponse | null> {
    try {
      const res = await baseHttpClient.post<Response<CompleteBookingResponse>>(`/bookings/confirm`, bookingData);
      return res.data.data || null;
    } catch (error) {
      refractHttpError(error);
      return null;
    }

  }

  async getBookingsByUserId(userId: string): Promise<Booking[] | null> {
    try {
      const res = await baseHttpClient.get<Response<Booking[]>>(`/bookings/user/${userId}`);
      return res.data.data || [];
    } catch (error) {
      refractHttpError(error);
      return [];
    }
  }

  async getUserBookings(): Promise<Booking[]> {
    try {
      const res = await baseHttpClient.get<Response<Booking[]>>('/bookings/my-bookings');
      return res.data.data || [];
    } catch (error) {
      console.error('Error fetching bookings:', error);
      refractHttpError(error);
      return [];
    }
}
}
export const bookingService = new BookingService();
