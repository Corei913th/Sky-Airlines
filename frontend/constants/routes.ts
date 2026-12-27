export const ROUTES = {
  home: '/',
  login: '/auth/login',
  signup: '/auth/signup',
  forgotPassword: '/auth/forgot-password',
  // Hardcoded on the backend too (send-password-link-mail.listener.ts) — must stay at the
  // bare root, never under /auth/.
  setPassword: '/set-password',
  flights: '/flights',
  offer: (id: string) => `/flights/offers/${encodeURIComponent(id)}`,
  travellers: (offerId: string) => `/flights/offers/${encodeURIComponent(offerId)}/travellers`,
  payment: (bookingId: string) => `/bookings/${encodeURIComponent(bookingId)}/pay`,
  booking: (bookingId: string) => `/bookings/${encodeURIComponent(bookingId)}`,
  paymentReturn: (bookingId: string) => `/payment/return/${encodeURIComponent(bookingId)}`,
  legal: {
    terms: '/legal/terms',
    privacy: '/legal/privacy',
    notice: '/legal/notice',
    cookies: '/legal/cookies',
  },
  profile: '/profile',
  profileTravellers: '/profile/travellers',
  bookings: '/user/bookings',
} as const;
