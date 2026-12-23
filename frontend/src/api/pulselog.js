import api from './client.js';

export const servicesApi = {
  list: (params = {}) => api.get('/services', { params }).then((r) => r.data.data),
  create: (payload) => api.post('/services', payload).then((r) => r.data.data),
  update: (id, payload) => api.patch(`/services/${id}`, payload).then((r) => r.data.data),
  remove: (id) => api.delete(`/services/${id}`).then((r) => r.data),
};

export const incidentsApi = {
  list: (params = {}) => api.get('/incidents', { params }).then((r) => r.data.data),
  getById: (id) => api.get(`/incidents/${id}`).then((r) => r.data.data),
  create: (payload) => api.post('/incidents', payload).then((r) => r.data.data),
  update: (id, payload) => api.patch(`/incidents/${id}`, payload).then((r) => r.data.data),
  addNote: (id, message) =>
    api.post(`/incidents/${id}/notes`, { message }).then((r) => r.data.data),
  remove: (id) => api.delete(`/incidents/${id}`).then((r) => r.data),
};