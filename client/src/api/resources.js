import { api, unwrap } from './client.js';

const clean = (params = {}) =>
  Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== ''));

/** Same five calls for every simple resource: tasks, contacts, questions, documents. */
export const resourceApi = (path) => ({
  list: (params) => api.get(`/${path}`, { params: clean(params) }).then(unwrap),
  create: (body) => api.post(`/${path}`, body).then(unwrap),
  update: (id, body) => api.patch(`/${path}/${id}`, body).then(unwrap),
  remove: (id) => api.delete(`/${path}/${id}`),
});

export const extraApi = {
  roundsInRange: (from, to) => api.get('/rounds', { params: { from, to } }).then(unwrap),
  bulk: (body) => api.post('/applications/bulk', body).then(unwrap),
  importApplications: (items) => api.post('/applications/import', { items }).then(unwrap),
  exportUrl: () => `${api.defaults.baseURL}/applications/export`,
  goals: () =>
    api.get('/stats/goals', { params: { tz: Intl.DateTimeFormat().resolvedOptions().timeZone } }).then(unwrap),
  notifications: () => api.get('/stats/notifications').then(unwrap),
};
