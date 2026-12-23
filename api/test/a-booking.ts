import { OFFER_ID } from './outside-world';

export const traveller = {
  title: 'MS',
  firstName: 'Ada',
  lastName: 'Lovelace',
  dateOfBirth: '1990-12-31',
  gender: 'FEMALE',
};

/** A valid booking request without a seat; override what the test tampers with. */
export const aBooking = (email: string, changes: object = {}) => ({
  offerId: OFFER_ID,
  expectedTotal: { amount: '72156', currency: 'XAF' },
  contact: { email, phone: '+237677123456' },
  passengers: [traveller],
  ...changes,
});

export const idOf = (response: { body: unknown }) =>
  (response.body as { data: { id: string } }).data.id;
