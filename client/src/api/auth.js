import { api, unwrap } from './client.js';

export const authApi = {
  me: () => api.get('/auth/me').then((r) => unwrap(r).user),
  login: (body) => api.post('/auth/login', body).then((r) => unwrap(r).user),
  register: (body) => api.post('/auth/register', body).then((r) => unwrap(r).user),
  logout: () => api.post('/auth/logout'),
  updateProfile: (body) => api.patch('/auth/me', body).then((r) => unwrap(r).user),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then(unwrap),
  resetPassword: (body) => api.post('/auth/reset-password', body).then((r) => unwrap(r).user),
  changePassword: (body) => api.patch('/auth/password', body).then(unwrap),
  deleteAccount: (password) => api.delete('/auth/me', { data: { password } }),
};
