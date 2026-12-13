export const AUTH = {
  default: ["AUTH"],
  login: ["AUTH", "LOGIN"],
  register: ["AUTH", "REGISTER"],
  getProfile: ["AUTH", "GET_PROFILE"],
  refreshToken: ["AUTH", "REFRESH_TOKEN"],
};

export const FLIGHTS = {
  default: ["FLIGHTS"],
  searchFlights: ["FLIGHTS", "SEARCH_FLIGHTS"],
  getFlightDetails: ["FLIGHTS", "GET_FLIGHT_DETAILS"],
};

export const LOCATIONS = {
  default: ["LOCATIONS"],
  getAirports: ["LOCATIONS", "GET_AIRPORTS"],
  getCities: ["LOCATIONS", "GET_CITIES"],
  getCountries: ["LOCATIONS", "GET_COUNTRIES"],
};

export const BOOKINGS = {
  default: ["BOOKINGS"],
  createBooking: ["BOOKINGS", "CREATE_BOOKING"],
  userBookings: ["BOOKINGS", "USER_BOOKINGS"],
  confirmBooking: ["BOOKINGS", "CONFIRM_BOOKING"],
};

export const PROFILE = {
  default: ["PROFILE"],
  getProfile: ["PROFILE", "GET_PROFILE"],
  updateProfile: ["PROFILE", "UPDATE_PROFILE"],
  updatePassword: ["PROFILE", "UPDATE_PASSWORD"],
  uploadAvatar: ["PROFILE", "UPLOAD_AVATAR"],
};