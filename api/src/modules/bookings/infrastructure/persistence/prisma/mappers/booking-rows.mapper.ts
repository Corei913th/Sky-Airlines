import { randomUUID } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import type { FlightSegment } from '../../../../../flights/domain/flight-offer';
import type { NewBooking } from '../../../../domain/booking';
import { toBagServiceRow } from './bag-service-row';
import { CABIN_TO_DB } from './cabin-class.map';

/** The rows a new booking is stored as, one list per table. Segments carry the id of their slice. */
export interface NewBookingRows {
  booking: Prisma.BookingCreateManyInput & { id: string };
  passengers: Prisma.BookingPassengerCreateManyInput[];
  slices: Prisma.BookingSliceCreateManyInput[];
  segments: Prisma.BookingSegmentCreateManyInput[];
  services: Prisma.BookingServiceCreateManyInput[];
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
    const segments = slices.flatMap(({ id, slice }) =>
      slice.segments.map((segment) => ({
        supplierId: segment.id,
        row: { id: randomUUID(), ...toSegmentRow(id, segment) },
      })),
    );
    const travellers = b.travellers.map((traveller) => ({ id: randomUUID(), traveller }));
    const passengerRowId = (offerPassengerId: string) =>
      travellers.find((t) => t.traveller.offerPassengerId === offerPassengerId)?.id;

    return {
      booking: {
        id: bookingId,
        userId,
        requestedOfferId: b.requestedOfferId,
        duffelOfferId: b.offerId,
        expiresAt: b.expiresAt,
        currency: b.customerTotal.currency,
        supplierCurrency: b.supplierTotal.currency,
        supplierBaseAmount: b.supplierBase.amount,
        supplierTaxAmount: b.supplierTax?.amount ?? '0',
        supplierServiceAmount: b.supplierServices.amount,
        supplierTotalAmount: b.supplierTotal.amount,
        platformFeeAmount: b.platformFee.amount,
        customerTotalAmount: b.customerTotal.amount,
      },
      passengers: travellers.map(({ id, traveller: t }) => ({
        id,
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
      segments: segments.map((segment) => segment.row),
      services: [
        ...b.seats.map((seat) => ({
          bookingId,
          passengerId: passengerRowId(seat.offerPassengerId),
          segmentId: segments.find((s) => s.supplierId === seat.segmentId)?.row.id,
          type: 'SEAT' as const,
          seatDesignator: seat.designator,
          duffelServiceId: seat.serviceId,
          unitAmount: seat.price.amount,
          totalAmount: seat.price.amount,
          currency: seat.price.currency,
        })),
        ...b.bags.map((bag) =>
          toBagServiceRow(
            bag,
            { bookingId, passengerId: passengerRowId(bag.offerPassengerId) },
            // In itinerary order, so the first is the first flight covered.
            segments
              .filter((s) => s.supplierId && bag.segmentIds.includes(s.supplierId))
              .map((s) => s.row.id),
          ),
        ),
      ],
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
