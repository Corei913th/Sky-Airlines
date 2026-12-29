import { ERROR_CODE, TRAVELLER_NAME_REGEX } from '@sky-airlines/contracts';
import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import type { CreateBookingDto } from '@sky-airlines/contracts';
import { PassengerProfileService } from '../../passengers/application/passenger-profile.service';
import type { Booking, BookedTraveller } from '../domain/booking';
import { BookingRepository } from '../domain/booking.repository';
import { assignTravellers } from './assign-travellers';
import { BookingOfferService } from './booking-offer.service';
import { bookingPrice } from './booking-price';
import { NewBookingMapper } from './mappers/new-booking.mapper';
import { bagRequests, seatRequests, slotIdsOf } from './requests-by-slot';

const MAX_LISTED = 200;

@Injectable()
export class BookingService {
  constructor(
    private readonly offers: BookingOfferService,
    private readonly bookings: BookingRepository,
    private readonly profiles: PassengerProfileService,
    private readonly bookingMapper: NewBookingMapper,
  ) {}

  // Cheap checks come first (the caller's own data), then the supplier is asked, then one transaction.
  async create(userId: string, dto: CreateBookingDto): Promise<Booking> {
    const travellers = await this.travellers(userId, dto.passengers);

    const chosen = await this.offers.read(dto.offerId);
    if (chosen.identityDocumentsRequired) {
      throw new UnprocessableEntityException({
        message: 'This offer needs identity documents, which are not supported yet',
        data: { code: 'IDENTITY_DOCUMENTS_REQUIRED' },
      });
    }
    const offer = await this.offers.ownCopy(userId, chosen);

    const lastDeparture = offer.slices[offer.slices.length - 1].departingAt.slice(0, 10);
    const assigned = assignTravellers(offer.passengers, travellers, lastDeparture);
    const slotIds = slotIdsOf(travellers, assigned);
    // The bags were chosen on the other offer: its slots say whose each one was.
    const chosenSlotIds = slotIdsOf(
      travellers,
      assignTravellers(chosen.passengers, travellers, lastDeparture),
    );
    const [seats, bags] = await Promise.all([
      this.offers.seats(chosen, offer, seatRequests(dto.seats, slotIds)),
      this.offers.bags(chosen, offer, bagRequests(dto.baggage, chosenSlotIds, slotIds)),
    ]).catch(async (error: unknown) => {
      // The kept copy does not sell it: the next try gets another one.
      await this.offers.release(userId, dto.offerId);
      throw error;
    });

    // Priced here from what the supplier answers now: nothing the browser sends is trusted.
    const price = bookingPrice(offer.supplierTotal, seats, bags);
    if (
      price.total.amount !== dto.expectedTotal.amount ||
      price.total.currency !== dto.expectedTotal.currency
    ) {
      throw new ConflictException({
        message: 'The price has changed',
        data: { code: 'PRICE_CHANGED', total: price.total },
      });
    }

    const booking = await this.bookings.create(
      userId,
      this.bookingMapper.toNewBooking(
        dto.offerId,
        offer,
        price,
        dto.contact,
        assigned,
        seats,
        bags,
      ),
    );
    await this.offers.release(userId, dto.offerId);
    return booking;
  }

  async get(userId: string, id: string): Promise<Booking> {
    return orNotFound(await this.bookings.findOne(userId, id));
  }

  list(userId: string): Promise<Booking[]> {
    return this.bookings.findAllByUser(userId, MAX_LISTED);
  }

  async cancel(userId: string, id: string): Promise<Booking> {
    if (!(await this.bookings.cancel(userId, id))) {
      // Either it is not the caller's (404), or it has moved past PENDING (409).
      await this.get(userId, id);
      throw new ConflictException({
        message: 'Only a pending booking can be cancelled',
        data: { code: 'NOT_PENDING' },
      });
    }
    return this.get(userId, id);
  }

  expirePending(): Promise<number> {
    return this.bookings.expirePending(new Date());
  }

  // All the saved profiles come from one query, however many travellers there are.
  private async travellers(
    userId: string,
    inputs: CreateBookingDto['passengers'],
  ): Promise<BookedTraveller[]> {
    const ids = inputs.flatMap((input) => ('profileId' in input ? [input.profileId] : []));
    const profiles = new Map((await this.profiles.getMany(userId, ids)).map((p) => [p.id, p]));

    return inputs.map((input) => {
      if (!('profileId' in input)) return input;

      const { firstName, lastName, dateOfBirth, gender, title } =
        profiles.get(input.profileId) ?? {};
      if (!firstName || !lastName || !dateOfBirth || !gender || !title) {
        throw new UnprocessableEntityException({
          message: `Passenger profile ${input.profileId} needs a date of birth, a gender and a title to be booked`,
          data: { code: ERROR_CODE.PASSENGER_INCOMPLETE },
        });
      }
      // A profile saved before the current rule may hold a name the airline refuses once paid.
      if (!TRAVELLER_NAME_REGEX.test(firstName) || !TRAVELLER_NAME_REGEX.test(lastName)) {
        throw new UnprocessableEntityException({
          message: `Passenger profile ${input.profileId} has a name the airline does not accept`,
          data: { code: ERROR_CODE.PASSENGER_NAME_INVALID },
        });
      }
      return { profileId: input.profileId, firstName, lastName, dateOfBirth, gender, title };
    });
  }
}

// Someone else's booking answers exactly like a missing one: its existence is not revealed.
function orNotFound<T>(value: T | null): T {
  if (value === null)
    throw new NotFoundException({
      message: 'Booking not found',
      data: { code: ERROR_CODE.BOOKING_NOT_FOUND },
    });
  return value;
}
