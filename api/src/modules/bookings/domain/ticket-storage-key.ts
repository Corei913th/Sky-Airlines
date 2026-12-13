// The booking id, not the airline's PNR: a PNR is only unique within one airline at a given time and can be reused.
export const ticketStorageKey = (bookingId: string): string => `tickets/${bookingId}.pdf`;
