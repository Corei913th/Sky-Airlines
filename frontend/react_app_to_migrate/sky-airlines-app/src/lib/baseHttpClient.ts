import { BASE_URL, REQUEST_HEADER_AUTH_KEY, TOKEN_TYPE, UNAUTHORIZED_STATUS_NUMBERS } from "@/constants/api.constants";
import { TOKEN_KEY_NAME } from "@/constants/session.constants";
import axios from "axios";
import localstorage from "./localStorage";

export const baseHttpClient = axios.create({
  baseURL: BASE_URL,
  // timeout: 60000,
  // withCredentials: true,
  headers: {
    Accept: "application/json",
  },
});

baseHttpClient.interceptors.request.use(
  (config) => {
    const token = localstorage.get(TOKEN_KEY_NAME)!;

    if (token) config.headers[REQUEST_HEADER_AUTH_KEY] = `${TOKEN_TYPE} ${token}`;

    if (config.data instanceof FormData) {
      config.headers["Content-Type"] = "multipart/form-data";
    } else {
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export const interceptUnauthorized = (callback: () => void) => {
  baseHttpClient.interceptors.response.use(
    (response) => response,
    (error) => {
      const { response } = error;

      if (response && UNAUTHORIZED_STATUS_NUMBERS.includes(response.status)) {
        callback();
      }

      return Promise.reject(error);
    }
  );
};
