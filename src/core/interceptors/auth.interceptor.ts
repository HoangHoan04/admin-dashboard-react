import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';
import { authService } from '../services/auth.service';

/**
 * Port of the Angular `AuthInterceptor`:
 *  - attaches `Authorization: Bearer <token>`
 *  - on 401 (except login/refresh) refreshes the token once and replays queued requests
 *  - logs out + reloads when the refresh fails or there is no refresh token
 */
export function attachAuthInterceptor(http: AxiosInstance): void {
  let isRefreshing = false;
  let waiters: Array<(token: string) => void> = [];

  const addTokenHeader = (config: InternalAxiosRequestConfig, token: string) => {
    config.headers.set('Authorization', `Bearer ${token}`);
    return config;
  };

  http.interceptors.request.use((config) => {
    const token = authService.token;
    if (token) addTokenHeader(config, token);
    return config;
  });

  http.interceptors.response.use(
    (response) => response,
    async (error: AxiosError) => {
      const request = error.config as InternalAxiosRequestConfig | undefined;
      const url = request?.url || '';
      if (
        !request ||
        error.response?.status !== 401 ||
        url.includes('/auth/login') ||
        url.includes('/auth/refresh')
      ) {
        throw error;
      }

      if (!isRefreshing) {
        isRefreshing = true;
        const rToken = authService.refreshToken;
        if (rToken) {
          try {
            const tokenResponse = await authService.refreshTokens(rToken);
            isRefreshing = false;
            waiters.forEach((resolve) => resolve(tokenResponse.token));
            waiters = [];
            return http.request(addTokenHeader(request, tokenResponse.token));
          } catch (err) {
            isRefreshing = false;
            authService.logout();
            window.location.reload();
            throw err;
          }
        } else {
          authService.logout();
          window.location.reload();
        }
      }

      return new Promise((resolve) => {
        waiters.push((token) => resolve(http.request(addTokenHeader(request, token))));
      });
    },
  );
}

export const createHttpClient = (): AxiosInstance => {
  const http = axios.create();
  attachAuthInterceptor(http);
  return http;
};
