import axios from 'axios';

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || '/api',
  headers: { 'Content-Type': 'application/json' }
});

export const formAPI = {
  getAll: () => api.get('/forms'),
  getById: (id) => api.get(`/forms/${id}`),
  getByShareableLink: (link) => api.get(`/forms/share/${link}`),
  create: (data) => api.post('/forms', data),
  update: (id, data) => api.put(`/forms/${id}`, data),
  delete: (id) => api.delete(`/forms/${id}`),
  publish: (id) => api.post(`/forms/${id}/publish`),
  unpublish: (id) => api.post(`/forms/${id}/unpublish`),
  duplicate: (id) => api.post(`/forms/${id}/duplicate`)
};

export const responseAPI = {
  submit: (data) => api.post('/responses', data),
  getByFormId: (formId, page = 1, limit = 50) => 
    api.get(`/responses/form/${formId}?page=${page}&limit=${limit}`),
  getById: (id) => api.get(`/responses/${id}`),
  delete: (id) => api.delete(`/responses/${id}`),
  deleteByFormId: (formId) => api.delete(`/responses/form/${formId}`)
};

export const analyticsAPI = {
  getFormAnalytics: (formId) => api.get(`/analytics/form/${formId}`),
  getSummary: () => api.get('/analytics/summary'),
  exportCSV: (formId) => api.get(`/analytics/form/${formId}/export`, { responseType: 'blob' })
};

export const aiAPI = {
  generateForm: (purpose, formType) => 
    api.post('/ai/generate-form', { purpose, formType }),
  improveQuestion: (label, fieldType, context) => 
    api.post('/ai/improve-question', { label, fieldType, context }),
  suggestFieldType: (question) => 
    api.post('/ai/suggest-field-type', { question })
};

export default api;
