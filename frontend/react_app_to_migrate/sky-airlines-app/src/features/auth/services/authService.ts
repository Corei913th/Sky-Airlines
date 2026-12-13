import { refractHttpError } from "@/utils/errors";
import { LoginDTO, RegisterDTO } from "../schemas/authSchema";
import { baseHttpClient } from "@/lib/baseHttpClient";
import { AuthResponse } from "../types/auth.type";
import { User } from "@/features/users/schemas/userSchema";
import { Response } from "@/types/api.type";
import localStorage from "@/lib/localStorage";
import {
  REFRESH_TOKEN_KEY_NAME,
  TOKEN_KEY_NAME,
  REFRESH_LEEWAY_SECONDS,
} from "@/constants/session.constants";
import { decodeJwt } from "@/utils/jwt";


class AuthService {
  private refreshInProgress = false;
  private refreshTimer: number | null = null;

  constructor() { }

  /* --------------------------- AUTH OPERATIONS --------------------------- */

  login = async (credentials: LoginDTO) => {
    try {
      const res = await baseHttpClient.post<AuthResponse>(
        "/auth/login",
        credentials
      );

      if (res.data?.ok) {
        this.storeTokens(
          res.data.data.accessToken,
          res.data.data.refreshToken
        );
      }

      return res.data;
    } catch (error) {
      throw refractHttpError(error);
    }
  };

  register = async (data: RegisterDTO) => {
    try {
      const res = await baseHttpClient.post<Response>("/auth/register", data);
      return res.data;
    } catch (error) {
      throw refractHttpError(error);
    }
  };

  getProfile = async () => {
    try {
      const res = await baseHttpClient.get<Response<User>>("/auth/profile");
      return res.data;
    } catch (error) {
      throw refractHttpError(error);
    }
  };



  async refreshToken() {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const response = await baseHttpClient.post<AuthResponse>(
      "/auth/refresh",
      { refreshToken }
    );

    if (!response.data?.ok) {
      this.clearTokens();
      throw new Error("Refresh token invalid or expired");
    }

    const accessToken = response.data.data.accessToken;
    const newRefresh = response.data.data.refreshToken;

    this.storeTokens(accessToken, newRefresh);

    return {
      accessToken,
      refreshToken: newRefresh,
    };
  }


  /* --------------------------- TOKEN HELPERS --------------------------- */

  getAccessToken() {
    return localStorage.get(TOKEN_KEY_NAME);
  }

  getRefreshToken() {
    return localStorage.get(REFRESH_TOKEN_KEY_NAME);
  }

  storeTokens(access: string, refresh?: string) {
    localStorage.set(TOKEN_KEY_NAME, access);
    if (refresh) {
      localStorage.set(REFRESH_TOKEN_KEY_NAME, refresh);
    }
  }

  clearTokens() {
    localStorage.remove(TOKEN_KEY_NAME);
    localStorage.remove(REFRESH_TOKEN_KEY_NAME);
  }

  decodeExp(token: string) {
    try {
      const claims = decodeJwt<{ exp: number }>(token);
      return claims?.exp;
    } catch {
      return undefined;
    }
  }

  /* ----------------------- PROACTIVE REFRESH LOGIC ---------------------- */

  scheduleProactiveRefresh(
    doRefresh: (refreshToken: string) => Promise<{
      accessToken: string;
      refreshToken?: string;
    }>
  ) {
    const token = this.getAccessToken();
    if (!token) return;

    const exp = this.decodeExp(token);
    if (!exp) return;

    const now = Date.now();
    const refreshAt = (exp - REFRESH_LEEWAY_SECONDS) * 1000;
    const delay = Math.max(1000, refreshAt - now);

    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }

    this.refreshTimer = window.setTimeout(() => {
      this.refresh(doRefresh);
    }, delay);
  }

  async refresh(
    doRefresh: (
      refreshToken: string
    ) => Promise<{
      accessToken: string;
      refreshToken?: string;
    }>
  ) {
    if (this.refreshInProgress) return;

    const refreshToken = this.getRefreshToken();
    if (!refreshToken) return;

    this.refreshInProgress = true;

    try {
      const res = await doRefresh(refreshToken);
      this.storeTokens(res.accessToken, res.refreshToken);
      return res.accessToken;
    } catch {
      this.clearTokens();
      return null;
    } finally {
      this.refreshInProgress = false;
    }
  }

  cancelTimer() {
    if (this.refreshTimer) {
      clearTimeout(this.refreshTimer);
      this.refreshTimer = null;
    }
  }
}

export const authService = new AuthService();
