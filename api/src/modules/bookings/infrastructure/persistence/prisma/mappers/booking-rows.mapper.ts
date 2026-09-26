import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { FlightSegment } from '../../../../../flights/domain/flight-offer';
import type { NewBooking } from '../../../../domain/booking';
import { CABIN_TO_DB } from './cabin-class.map';

/** The rows a new booking is stored as, one list per table. Segments carry the id of their slice. */
export interface NewBookingRows {
  booking: Prisma.BookingCreateManyInput & { id: string };
  passengers: Prisma.BookingPassengerCreateManyInput[];
  slices: Prisma.BookingSliceCreateManyInput[];
  segments: Prisma.BookingSegmentCreateManyInput[];
}

/** Turns a domain `NewBooking` into the Prisma rows to insert. */
@Injectable()
export class BookingRowsMapper {
  /**
   * Builds every row of a new booking, with generated ids so the children can point at their parent.
   *
   * @param userId The owner.
   * @param b The booking to store.
   * @returns {NewBookingRows} One list of rows per table.
   */
  toRows(userId: string, b: NewBooking): NewBookingRows {
    const bookingId = randomUUID();
    const slices = b.slices.map((slice) => ({ id: randomUUID(), slice }));

    return {
      booking: {
        id: bookingId,
        userId,
        duffelOfferId: b.offerId,
        expiresAt: b.expiresAt,
        currency: b.customerTotal.currency,
        supplierCurrency: b.supplierTotal.currency,
        supplierBaseAmount: b.supplierBase.amount,
        supplierTaxAmount: b.supplierTax?.amount ?? '0',
        supplierServiceAmount: '0',
        supplierTotalAmount: b.supplierTotal.amount,
        platformFeeAmount: b.platformFee.amount,
        customerTotalAmount: b.customerTotal.amount,
      },
      passengers: b.travellers.map((t) => ({
        bookingId,
        passengerProfileId: t.profileId ?? null,
        duffelPassengerId: t.offerPassengerId,
        firstName: t.firstName,
        lastName: t.lastName,
        dateOfBirth: new Date(`${t.dateOfBirth}T00:00:00Z`),
        gender: t.gender,
        title: t.title,
        email: b.contact.email,
        phone: b.contact.phone,
      })),
      slices: slices.map(({ id, slice }) => ({
        id,
        bookingId,
        originCode: slice.origin,
        originName: slice.originName,
        destinationCode: slice.destination,
        destinationName: slice.destinationName,
        departureAt: localTime(slice.departingAt),
        arrivalAt: localTime(slice.arrivingAt),
        durationMinutes: slice.durationMinutes,
      })),
      segments: slices.flatMap(({ id, slice }) =>
        slice.segments.map((segment) => toSegmentRow(id, segment)),
      ),
    };
  }
}

function toSegmentRow(sliceId: string, s: FlightSegment): Prisma.BookingSegmentCreateManyInput {
  return {
    sliceId,
    originCode: s.origin,
    originName: s.originName,
    destinationCode: s.destination,
    destinationName: s.destinationName,
    departureAt: localTime(s.departingAt),
    arrivalAt: localTime(s.arrivingAt),
    marketingCarrierCode: s.carrier.code,
    marketingCarrierName: s.carrier.name,
    operatingCarrierCode: s.operatedBy.code,
    operatingCarrierName: s.operatedBy.name,
    flightNumber: s.flightNumber,
    cabinClass: s.cabinClass ? CABIN_TO_DB[s.cabinClass] : null,
    durationMinutes: s.durationMinutes,
  };
}

// Flight times are the airport's local time, stored as if they were UTC so they read back unchanged.
const localTime = (time: string): Date => new Date(`${time}Z`);
