export const AUTH_ROUTES = {
  register: '/auth/register',
  forgotPassword: '/auth/forgot-password',
  setPassword: '/auth/set-password',
  login: '/auth/login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  me: '/auth/me',
  changePassword: '/auth/change-password',
} as const;

export const FLIGHTS_ROUTES = {
  search: '/flights/search',
  places: '/flights/places',
  offer: (id: string) => `/flights/offers/${encodeURIComponent(id)}`,
  seatMaps: (offerId: string) => `/flights/offers/${encodeURIComponent(offerId)}/seats`,
  baggage: (offerId: string) => `/flights/offers/${encodeURIComponent(offerId)}/baggage`,
} as const;

export const PASSENGERS_ROUTES = {
  list: '/passengers',
  create: '/passengers',
  byId: (id: string) => `/passengers/${encodeURIComponent(id)}`,
} as const;

export const BOOKINGS_ROUTES = {
  list: '/bookings',
  create: '/bookings',
  byId: (id: string) => `/bookings/${encodeURIComponent(id)}`,
  cancel: (id: string) => `/bookings/${encodeURIComponent(id)}/cancel`,
  ticket: (id: string) => `/bookings/${encodeURIComponent(id)}/ticket.pdf`,
} as const;

export const PAYMENTS_ROUTES = {
  pay: (bookingId: string) => `/bookings/${encodeURIComponent(bookingId)}/pay`,
  verify: (bookingId: string) => `/bookings/${encodeURIComponent(bookingId)}/pay/verify`,
  abandon: (bookingId: string) => `/bookings/${encodeURIComponent(bookingId)}/pay/abandon`,
} as const;
