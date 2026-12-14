import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  withCredentials: true, // send the httpOnly auth cookie
  timeout: 15000,
});

// AuthContext registers a handler so a 401 anywhere logs the user out and
// sends them to /login (with the page they were on, to come back after).
let onUnauthorized = null;
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

/** Every error the UI sees has the same shape: { status, code, message, details } */
export class ApiRequestError extends Error {
  constructor({ status, code, message, details }) {
    super(message);
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error.response?.status ?? 0;
    const body = error.response?.data?.error;

    const normalized = new ApiRequestError({
      status,
      code: body?.code ?? (status ? 'HTTP_ERROR' : 'NETWORK_ERROR'),
      message:
        body?.message ??
        (status ? 'Something went wrong' : 'Cannot reach the server. Check your connection.'),
      details: body?.details,
    });

    // /auth/me returning 401 just means "not logged in" — not a forced logout.
    const isSessionCheck = error.config?.url?.endsWith('/auth/me') && error.config?.method === 'get';
    const isAuthForm = /\/auth\/(login|register|password|forgot-password|reset-password)$/.test(error.config?.url ?? '');
    if (status === 401 && !isSessionCheck && !isAuthForm) onUnauthorized?.();

    return Promise.reject(normalized);
  }
);

// Unwrap { success, data, meta } so callers get the payload directly.
export const unwrap = (res) => res.data.data;
