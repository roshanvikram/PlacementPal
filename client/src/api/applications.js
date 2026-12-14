import { api, unwrap } from './client.js';

// Drop empty filters so the URL stays clean: { status: [] } → nothing
function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params)
      .filter(([, v]) => v !== undefined && v !== null && v !== '' && !(Array.isArray(v) && !v.length))
      .map(([k, v]) => [k, Array.isArray(v) ? v.join(',') : v])
  );
}

export const applicationsApi = {
  list: (params) =>
    api.get('/applications', { params: cleanParams(params) }).then((r) => ({
      items: r.data.data,
      meta: r.data.meta,
    })),
  get: (id) => api.get(`/applications/${id}`).then(unwrap),
  create: (body) => api.post('/applications', body).then(unwrap),
  update: (id, body) => api.patch(`/applications/${id}`, body).then(unwrap),
  updateStatus: (id, status) => api.patch(`/applications/${id}/status`, { status }).then(unwrap),
  remove: (id) => api.delete(`/applications/${id}`),
};
