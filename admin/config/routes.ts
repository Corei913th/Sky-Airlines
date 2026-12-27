/** Every address of the administration: screens link to these, never to a written path. */
export const ROUTES = {
  overview: '/',
  todo: '/todo',
  notifications: '/notifications',
  reports: '/reports',
  bookings: '/bookings',
  payments: '/payments',
  refunds: '/refunds',
  journal: '/journal',
  customers: '/customers',
  login: '/login',
} as const;
