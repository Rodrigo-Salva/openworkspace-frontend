const ACCESS_TOKEN_KEY = 'af_access_token';
const REFRESH_TOKEN_KEY = 'af_refresh_token';
const USER_KEY = 'af_current_user';

export const tokenStorage = {
  getAccessToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(ACCESS_TOKEN_KEY);
  },

  setAccessToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(ACCESS_TOKEN_KEY, token);
    // Also save in cookie for SSR if needed
    document.cookie = `af_token=${token}; path=/; max-age=604800; SameSite=Lax`;
  },

  getRefreshToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(REFRESH_TOKEN_KEY);
  },

  setRefreshToken(token: string): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(REFRESH_TOKEN_KEY, token);
  },

  getUser(): any | null {
    if (typeof window === 'undefined') return null;
    const str = localStorage.getItem(USER_KEY);
    return str ? JSON.parse(str) : null;
  },

  setUser(user: any): void {
    if (typeof window === 'undefined') return;
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  },

  clear(): void {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    document.cookie = 'af_token=; path=/; max-age=0; SameSite=Lax';
  },
};
