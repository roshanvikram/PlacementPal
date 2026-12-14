import { api, unwrap } from './client.js';

const clean = (params = {}) =>
  Object.fromEntries(
    Object.entries(params)
      .map(([k, v]) => [k, Array.isArray(v) ? v.join(',') : v])
      .filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== false)
  );

export const openingsApi = {
  list: (params) => api.get('/openings', { params: clean(params) }).then((r) => r.data),
  recommended: () => api.get('/openings/recommended').then((r) => r.data),
  get: (id) => api.get(`/openings/${id}`).then(unwrap),
  apply: (id) => api.post(`/openings/${id}/apply`).then(unwrap),
  save: (id) => api.put(`/openings/${id}/save`).then(unwrap),
  unsave: (id) => api.delete(`/openings/${id}/save`).then(unwrap),
  companies: (params) => api.get('/companies', { params: clean(params) }).then((r) => r.data),
  company: (slug) => api.get(`/companies/${slug}`).then(unwrap),
};
