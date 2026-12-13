export const AUTH_ROUTES = {
  register: '/auth/register',
  forgotPassword: '/auth/forgot-password',
  setPassword: '/auth/set-password',
  login: '/auth/login',
  refresh: '/auth/refresh',
  logout: '/auth/logout',
  me: '/auth/me',
} as const;

export const FLIGHTS_ROUTES = {
  search: '/flights/search',
  places: '/flights/places',
  offer: (id: string) => `/flights/offers/${encodeURIComponent(id)}`,
} as const;
