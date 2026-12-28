import type { CreateBookingDto } from '@sky-airlines/contracts';
import type { OfferPassengerSlot } from '../../flights/domain/offer-detail';

type SlotIds = Array<string | undefined>;

// A position outside the travellers finds no slot, so nothing sold matches it.
export function slotIdsOf<T>(
  travellers: T[],
  assigned: Array<{ slot: OfferPassengerSlot; traveller: T }>,
): SlotIds {
  return travellers.map((t) => assigned.find((a) => a.traveller === t)?.slot.id);
}

export function seatRequests(seats: CreateBookingDto['seats'], slotIds: SlotIds) {
  return (seats ?? []).map(({ passenger, serviceId }) => ({
    serviceId,
    offerPassengerId: slotIds[passenger] ?? '',
  }));
}

export function bagRequests(
  baggage: CreateBookingDto['baggage'],
  chosenSlotIds: SlotIds,
  slotIds: SlotIds,
) {
  return (baggage ?? []).map(({ passenger, serviceId, quantity }) => ({
    serviceId,
    quantity,
    chosenPassengerId: chosenSlotIds[passenger] ?? '',
    offerPassengerId: slotIds[passenger] ?? '',
  }));
}
