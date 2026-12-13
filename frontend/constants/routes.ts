export const ROUTES = {
  home: '/',
  login: '/auth/login',
  signup: '/auth/signup',
  forgotPassword: '/auth/forgot-password',
  // Hardcoded on the backend too (send-password-link-mail.listener.ts) — must stay at the
  // bare root, never under /auth/.
  setPassword: '/set-password',
  flights: '/flights',
  profile: '/profile',
  bookings: '/user/bookings',
} as const;
