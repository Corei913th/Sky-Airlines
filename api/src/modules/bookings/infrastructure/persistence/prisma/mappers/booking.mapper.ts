import { Injectable } from '@nestjs/common';
import { PaymentStatus, type Prisma, ServiceType } from '@prisma/client';
import { BookingPayment } from '@sky-airlines/contracts';
import { currencyDigits } from '@/modules/shared/money/currency-digits';
import { mobileMoneyCeiling } from '@/modules/shared/money/mobile-money-ceiling';
import type { FlightSegment, FlightSlice } from '../../../../../flights/domain/flight-offer';
import type { Booking, BookingToConfirm } from '../../../../domain/booking';
import { bagsOn } from './bags-on';
import { CABIN_FROM_DB } from './cabin-class.map';

export type BookingRow = Prisma.BookingGetPayload<{
  include: {
    passengers: true;
    services: true;
    slices: { include: { segments: true } };
    payments: { select: { status: true; attempts: { select: { status: true } } } };
  };
}>;

type SliceRow = BookingRow['slices'][number];
type SegmentRow = SliceRow['segments'][number];

// An attempt in one of these states may still take the payer's money.
const LIVE_STATUSES = new Set(['PENDING', 'PROCESSING', 'REQUIRES_ACTION']);

/** Converts between the Prisma booking rows and the domain `Booking`. */
@Injectable()
export class BookingMapper {
  /**
   * Builds the domain booking from a row with its travellers and itinerary.
   *
   * @param row The Prisma booking with `passengers`, `slices.segments` and `services`.
   * @returns {Booking} The booking, amounts as decimal strings with the currency's own number of decimals.
   */
  toDomain(row: BookingRow): Booking {
    const total = {
      amount: row.customerTotalAmount.toFixed(currencyDigits(row.currency)),
      currency: row.currency,
    };
    return {
      id: row.id,
      status: row.status,
      payment: paymentOf(row),
      reference: row.bookingReference,
      expiresAt: row.expiresAt,
      total,
      mobileMoneyMax: mobileMoneyCeiling(total),
      travellers: row.passengers.map((p) => ({
        firstName: p.firstName,
        lastName: p.lastName,
        dateOfBirth: p.dateOfBirth ? p.dateOfBirth.toISOString().slice(0, 10) : '',
        gender: p.gender ?? 'MALE',
        title: p.title ?? 'MR',
      })),
      slices: [...row.slices]
        .sort((a, b) => a.departureAt.getTime() - b.departureAt.getTime())
        .map((slice) => this.toSlice(slice, row)),
      createdAt: row.createdAt,
      cancelledAt: row.cancelledAt,
    };
  }

  /**
   * Builds the booking with what its supplier order needs: the offer, the supplier's price, the contact and each traveller's slot.
   *
   * @param row The Prisma booking with `passengers`, `slices.segments` and `services`.
   * @returns {BookingToConfirm} The booking to place an order for.
   */
  toBookingToConfirm(row: BookingRow): BookingToConfirm {
    const booking = this.toDomain(row);
    const { currency, supplierCurrency } = row;
    const supplier = supplierCurrency ?? currency;

    return {
      ...booking,
      offerId: row.duffelOfferId ?? '',
      services: row.services.flatMap((s) =>
        s.duffelServiceId ? [{ id: s.duffelServiceId, quantity: s.quantity }] : [],
      ),
      supplierTotal: {
        amount: row.supplierTotalAmount.toFixed(currencyDigits(supplier)),
        currency: supplier,
      },
      contact: { email: row.passengers[0].email ?? '', phone: row.passengers[0].phone ?? '' },
      travellers: booking.travellers.map((traveller, i) => ({
        ...traveller,
        offerPassengerId: row.passengers[i].duffelPassengerId ?? '',
      })),
    };
  }

  private toSlice(slice: SliceRow, row: BookingRow): FlightSlice {
    return {
      origin: slice.originCode,
      originName: slice.originName,
      destination: slice.destinationCode,
      destinationName: slice.destinationName,
      departingAt: localTime(slice.departureAt),
      arrivingAt: localTime(slice.arrivalAt),
      durationMinutes: slice.durationMinutes,
      segments: [...slice.segments]
        .sort((a, b) => a.departureAt.getTime() - b.departureAt.getTime())
        .map((segment) => ({
          ...this.toSegment(segment),
          ...seatsOn(segment.id, row),
          ...bagsOn(segment.id, row),
        })),
    };
  }

  private toSegment(s: SegmentRow): FlightSegment {
    return {
      origin: s.originCode,
      originName: s.originName,
      destination: s.destinationCode,
      destinationName: s.destinationName,
      departingAt: localTime(s.departureAt),
      arrivingAt: localTime(s.arrivalAt),
      carrier: { code: s.marketingCarrierCode, name: s.marketingCarrierName ?? '' },
      operatedBy: { code: s.operatingCarrierCode, name: s.operatingCarrierName ?? '' },
      flightNumber: s.flightNumber,
      aircraft: null,
      cabinClass: s.cabinClass ? CABIN_FROM_DB[s.cabinClass] : null,
      durationMinutes: s.durationMinutes,
    };
  }
}

function paymentOf({ payments }: BookingRow): BookingPayment {
  if (payments.some((p) => p.status === PaymentStatus.SUCCEEDED)) return BookingPayment.PAID;
  const attempts = payments.flatMap((p) => p.attempts);
  if (attempts.some((a) => LIVE_STATUSES.has(a.status))) return BookingPayment.UNDER_WAY;
  return attempts.length > 0 ? BookingPayment.FAILED : BookingPayment.NONE;
}

// The seats of one flight in the travellers' order; the key is absent when there is none.
function seatsOn(segmentId: string, { passengers, services }: BookingRow) {
  const seats = passengers.flatMap((p) => {
    const seat = services.find(
      (s) => s.type === ServiceType.SEAT && s.segmentId === segmentId && s.passengerId === p.id,
    );
    return seat?.seatDesignator
      ? [{ traveller: `${p.firstName} ${p.lastName}`, designator: seat.seatDesignator }]
      : [];
  });
  return seats.length > 0 ? { seats } : {};
}

// Flight times are the airport's local time, stored as if they were UTC so they read back unchanged.
const localTime = (date: Date): string => date.toISOString().slice(0, 19);
