/** Access token (JWT, returned in the body) and refresh token (opaque, set as an httpOnly cookie). */
export interface Tokens {
  accessToken: string;
  refreshToken: string;
}
