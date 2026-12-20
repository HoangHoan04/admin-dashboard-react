// import { apiService } from './api.service';

/* eslint-disable @typescript-eslint/no-explicit-any */
const delay = <T>(value: T, ms: number) =>
  new Promise<T>((resolve) => setTimeout(() => resolve(value), ms));

/** Port of the Angular `AuthService` (Observables -> Promises). */
class AuthService {
  private readonly KEY_USER = 'auth_user';
  private readonly KEY_TOKEN = 'auth_token';
  private readonly KEY_REFRESH_TOKEN = 'auth_refresh_token';
  private readonly KEY_USER_INFO = 'auth_user_info';

  get isLoggedIn(): boolean {
    return !!sessionStorage.getItem(this.KEY_TOKEN);
  }

  get currentUser(): string | null {
    return sessionStorage.getItem(this.KEY_USER);
  }

  get token(): string | null {
    return sessionStorage.getItem(this.KEY_TOKEN);
  }

  get refreshToken(): string | null {
    return sessionStorage.getItem(this.KEY_REFRESH_TOKEN);
  }

  login(username: string, password: string): Promise<any> {
    // MOCK LOGIN: admin / 123
    if (username.trim() === 'admin' && password === '123') {
      const res = {
        token: 'mock-access-token',
        refreshToken: 'mock-refresh-token',
        username: 'admin',
        email: 'admin@example.com',
        mustChangePassword: false,
      };
      return delay(res, 300).then((data) => {
        sessionStorage.setItem(this.KEY_TOKEN, data.token);
        sessionStorage.setItem(this.KEY_REFRESH_TOKEN, data.refreshToken);
        sessionStorage.setItem(this.KEY_USER, data.username);
        sessionStorage.setItem(
          this.KEY_USER_INFO,
          JSON.stringify({ username: data.username, email: data.email }),
        );
        return data;
      });
    }

    // TODO: API auth thật — bỏ comment khi nối backend
    // return apiService.post<any>(apiService.AUTH.LOGIN, { username, password }).then((res) => {
    //   if (res && res.token) {
    //     sessionStorage.setItem(this.KEY_TOKEN, res.token);
    //     sessionStorage.setItem(this.KEY_REFRESH_TOKEN, res.refreshToken);
    //     sessionStorage.setItem(this.KEY_USER, res.username);
    //   }
    //   return res;
    // });

    return Promise.reject({ error: 'Tên đăng nhập hoặc mật khẩu không chính xác!' });
  }

  logout(): void {
    sessionStorage.removeItem(this.KEY_TOKEN);
    sessionStorage.removeItem(this.KEY_REFRESH_TOKEN);
    sessionStorage.removeItem(this.KEY_USER);
    sessionStorage.removeItem(this.KEY_USER_INFO);
  }

  refreshTokens(refreshToken: string): Promise<any> {
    // MOCK: không gọi API refresh
    void refreshToken;
    const token = this.token || 'mock-access-token';
    const nextRefresh = this.refreshToken || 'mock-refresh-token';
    return delay({ token, refreshToken: nextRefresh }, 100);

    // TODO: API auth thật
    // return apiService.post<any>(apiService.AUTH.REFRESH, { refreshToken }).then((res) => {
    //   if (res && res.token) {
    //     sessionStorage.setItem(this.KEY_TOKEN, res.token);
    //     sessionStorage.setItem(this.KEY_REFRESH_TOKEN, res.refreshToken);
    //   }
    //   return res;
    // });
  }

  changePassword(body: any): Promise<any> {
    // MOCK
    void body;
    return delay({ success: true }, 300);

    // TODO: API auth thật
    // return apiService.post<any>(apiService.AUTH.CHANGE_PASSWORD, body);
  }

  forgotPassword(email: string): Promise<any> {
    // MOCK
    void email;
    return delay({ success: true }, 300);

    // TODO: API auth thật
    // return apiService.post<any>(apiService.AUTH.FORGOT_PASSWORD, { email });
  }

  resetPasswordWithOtp(body: any): Promise<any> {
    // MOCK
    void body;
    return delay({ success: true }, 300);

    // TODO: API auth thật
    // return apiService.post<any>(apiService.AUTH.RESET_PASSWORD_WITH_OTP, body);
  }

  getInfoUser(): Promise<any> {
    // MOCK: đọc từ session sau login
    const cached = sessionStorage.getItem(this.KEY_USER_INFO);
    if (cached) {
      return delay(JSON.parse(cached), 100);
    }
    const username = this.currentUser || 'admin';
    return delay({ username, email: 'admin@example.com' }, 100);

    // TODO: API auth thật
    // return apiService.get<any>(apiService.AUTH.ME);
  }
}

export const authService = new AuthService();
