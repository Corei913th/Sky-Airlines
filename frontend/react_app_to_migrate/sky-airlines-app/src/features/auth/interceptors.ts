import { authService } from "./services/authService";
import { baseHttpClient } from "@/lib/baseHttpClient";


let installed = false;

export function installAuthInterceptor(doRefresh: (refreshToken: string) => Promise<any>) {
  if (installed) return;
  installed = true;

  baseHttpClient.interceptors.response.use(
    r => r,
    async (error) => {
      if (error?.response?.status !== 401) {
        return Promise.reject(error);
      }

      const newToken = await authService.refresh(doRefresh);
      if (!newToken) return Promise.reject(error);
      if (newToken) authService.clearTokens();


      // Retry original request
      error.config.headers["Authorization"] = `Bearer ${newToken}`;
      return baseHttpClient.request(error.config);
    }
  );
}
