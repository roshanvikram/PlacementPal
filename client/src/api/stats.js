import { api, unwrap } from './client.js';

const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

export const statsApi = {
  overview: () => api.get('/stats/overview').then(unwrap),
  activity: () => api.get('/stats/activity', { params: { tz } }).then(unwrap),
  upcoming: () => api.get('/stats/upcoming').then(unwrap),
  recent: () => api.get('/stats/recent').then(unwrap),
};
