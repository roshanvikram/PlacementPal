import { api, unwrap } from './client.js';

export const authApi = {
  me: () => api.get('/auth/me').then((r) => unwrap(r).user),
  login: (body) => api.post('/auth/login', body).then((r) => unwrap(r).user),
  register: (body) => api.post('/auth/register', body).then((r) => unwrap(r).user),
  logout: () => api.post('/auth/logout'),
  updateProfile: (body) => api.patch('/auth/me', body).then((r) => unwrap(r).user),
};
