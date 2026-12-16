import axios from 'axios';
import { tokenStorage } from './tokenStorage.js';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
const AUTH_PATHS = ['/auth/login', '/auth/register', '/auth/refresh'];

const client = axios.create({ baseURL: API_URL });

// AuthContext registers a callback so the UI can react when refreshing fails
let onAuthFailure = () => {};
export const setAuthFailureHandler = (fn) => {
  onAuthFailure = fn;
};

client.interceptors.request.use((config) => {
  const token = tokenStorage.getAccess();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// One shared refresh: if five requests fail with 401 at once, only one refresh call is made
let refreshPromise = null;

const refreshAccessToken = () => {
  if (refreshPromise) return refreshPromise;

  const refreshToken = tokenStorage.getRefresh();
  if (!refreshToken) return Promise.reject(new Error('No refresh token'));

  // Plain axios, not `client`, so a failing refresh can't trigger this interceptor again
  refreshPromise = axios
    .post(`${API_URL}/auth/refresh`, { refreshToken })
    .then((res) => {
      const token = res.data.data.accessToken;
      tokenStorage.setAccess(token);
      return token;
    })
    .finally(() => {
      refreshPromise = null;
    });

  return refreshPromise;
};

client.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const isAuthCall = AUTH_PATHS.some((p) => original?.url?.includes(p));

    // Only retry a 401 once, and never for login/register/refresh themselves
    if (error.response?.status !== 401 || !original || original._retry || isAuthCall) {
      return Promise.reject(error);
    }
    original._retry = true;

    try {
      const token = await refreshAccessToken();
      original.headers.Authorization = `Bearer ${token}`;
      return client(original);
    } catch (refreshError) {
      tokenStorage.clear();
      onAuthFailure();
      return Promise.reject(refreshError);
    }
  }
);

export default client;