import type { AdminCustomer } from '@sky-airlines/contracts';

export const CUSTOMER = { select: { id: true, email: true, firstName: true, lastName: true } };

export const toCustomer = (user: {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
}): AdminCustomer => ({
  id: user.id,
  email: user.email,
  name: [user.firstName, user.lastName].filter(Boolean).join(' '),
});
