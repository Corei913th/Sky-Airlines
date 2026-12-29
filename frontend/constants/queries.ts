export const AUTH = {
  default: ['AUTH'],
  login: ['AUTH', 'LOGIN'],
  register: ['AUTH', 'REGISTER'],
  forgotPassword: ['AUTH', 'FORGOT_PASSWORD'],
  setPassword: ['AUTH', 'SET_PASSWORD'],
  logout: ['AUTH', 'LOGOUT'],
  getProfile: ['AUTH', 'GET_PROFILE'],
  refreshToken: ['AUTH', 'REFRESH_TOKEN'],
};

export const FLIGHTS = {
  search: (criteria: {
    origin: string;
    destination: string;
    departureDate: string;
    returnDate?: string;
    adults: number;
    childAges: number[];
    cabinClass: string;
    maxConnections?: number;
  }) => [
    'FLIGHTS',
    'SEARCH',
    criteria.origin,
    criteria.destination,
    criteria.departureDate,
    criteria.returnDate ?? null,
    criteria.adults,
    criteria.childAges.join(','),
    criteria.cabinClass,
    criteria.maxConnections ?? null,
  ],
};

export const OFFERS = {
  detail: (id: string) => ['FLIGHTS', 'OFFER', id],
  seatMaps: (id: string) => ['FLIGHTS', 'OFFER', id, 'SEATS'],
  baggage: (id: string) => ['FLIGHTS', 'OFFER', id, 'BAGGAGE'],
};

/** The first key of the queries that hold nothing personal. */
export const PUBLIC_QUERIES: readonly unknown[] = ['FLIGHTS', 'PLACES'];

export const PLACES = {
  search: (query: string) => ['PLACES', 'SEARCH', query],
};

export const PASSENGERS = {
  list: ['PASSENGERS', 'LIST'] as const,
};

export const BOOKINGS = {
  default: ['BOOKINGS'],
  createBooking: ['BOOKINGS', 'CREATE_BOOKING'],
  userBookings: ['BOOKINGS', 'USER_BOOKINGS'],
  confirmBooking: ['BOOKINGS', 'CONFIRM_BOOKING'],
  list: ['BOOKINGS', 'LIST'] as const,
  detail: (id: string) => ['BOOKINGS', 'DETAIL', id] as const,
};

export const PROFILE = {
  default: ['PROFILE'],
  getProfile: ['PROFILE', 'GET_PROFILE'],
  updateProfile: ['PROFILE', 'UPDATE_PROFILE'],
  updatePassword: ['PROFILE', 'UPDATE_PASSWORD'],
  uploadAvatar: ['PROFILE', 'UPLOAD_AVATAR'],
};
