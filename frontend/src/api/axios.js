import axios from 'axios';

/**
 * Axios instance pre-configured with base URL.
 * Local development uses the package.json proxy with /api.
 * Production static hosting should set REACT_APP_API_URL to the backend URL.
 */
const apiBaseUrl = process.env.REACT_APP_API_URL
  ? `${process.env.REACT_APP_API_URL.replace(/\/$/, '')}/api`
  : '/api';

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: { 'Content-Type': 'application/json' },
});

/**
 * Request interceptor - automatically attaches JWT token to every request.
 * Reads the token from localStorage and adds it to the Authorization header.
 */
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Response interceptor - handles 401 Unauthorized globally.
 * If the server returns 401 (token expired/invalid), auto-logout the user.
 */
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only auto-logout for 401s if we are NOT on the login/register paths
    const isAuthRoute = error.config?.url?.includes('/auth/login') || error.config?.url?.includes('/auth/register');
    if (error.response?.status === 401 && !isAuthRoute) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
