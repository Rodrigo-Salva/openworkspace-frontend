import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { tokenStorage } from '../storage/token-storage';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000,
});

// Request interceptor: add Bearer Token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = tokenStorage.getAccessToken();
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor: unwrap AppFlowy canonical envelope { code: 0, message: 'Ok', data: ... }
apiClient.interceptors.response.use(
  (response) => {
    const body = response.data;
    if (body && typeof body === 'object' && 'code' in body && 'data' in body) {
      if (body.code !== 0) {
        return Promise.reject(new Error(body.message || 'Error en la petición'));
      }
      return body.data;
    }
    return body;
  },
  (error: AxiosError<any>) => {
    if (error.response?.status === 401) {
      // Unauthorized, redirect to login if in browser
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
        tokenStorage.clear();
        window.location.href = '/login';
      }
    }
    const message =
      error.response?.data?.message ||
      error.response?.data?.error_description ||
      error.message ||
      'Error de conexión con el servidor';
    return Promise.reject(new Error(message));
  },
);
