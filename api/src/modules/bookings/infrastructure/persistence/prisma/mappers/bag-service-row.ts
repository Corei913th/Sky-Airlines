import type { Prisma } from '@prisma/client';
import type { BookedBag } from '../../../../domain/booking';
import { BAGGAGE_TO_DB } from './baggage-type.map';

/** What a BAGGAGE service row keeps that has no column: its weight and the ids of every booking segment it covers. */
export interface BagMetadata {
  maxWeightKg: number | null;
  segmentIds: string[];
}

export function toBagServiceRow(
  bag: BookedBag,
  owner: { bookingId: string; passengerId: string | undefined },
  segmentIds: string[],
): Prisma.BookingServiceCreateManyInput {
  const metadata: BagMetadata = { maxWeightKg: bag.maxWeightKg, segmentIds };
  const weight = bag.maxWeightKg === null ? 'bag' : `${bag.maxWeightKg} kg`;
  return {
    ...owner,
    segmentId: segmentIds[0],
    type: 'BAGGAGE',
    baggageType: BAGGAGE_TO_DB[bag.type],
    name: bag.quantity > 1 ? `${bag.quantity} × ${weight}` : weight,
    quantity: bag.quantity,
    duffelServiceId: bag.serviceId,
    unitAmount: bag.price.amount,
    totalAmount: bag.total.amount,
    currency: bag.price.currency,
    metadata: { ...metadata },
  };
}
