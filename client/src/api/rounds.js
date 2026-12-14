import { api, unwrap } from './client.js';

export const roundsApi = {
  list: (applicationId) => api.get(`/applications/${applicationId}/rounds`).then(unwrap),
  create: (applicationId, body) =>
    api.post(`/applications/${applicationId}/rounds`, body).then(unwrap),
  update: (roundId, body) => api.patch(`/rounds/${roundId}`, body).then(unwrap),
  remove: (roundId) => api.delete(`/rounds/${roundId}`),
};
