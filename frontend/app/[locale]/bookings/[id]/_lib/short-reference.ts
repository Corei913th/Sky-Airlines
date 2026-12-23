// The first characters of a booking id: enough for a person to quote it.
const SHORT_REFERENCE_LENGTH = 8;

export const shortReference = (bookingId: string) =>
  bookingId.slice(0, SHORT_REFERENCE_LENGTH).toUpperCase();
