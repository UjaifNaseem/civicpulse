import api from './axios.js';

export const fetchIssues = (params) => api.get('/api/issues', { params });
export const fetchMyIssues = () => api.get('/api/issues/my-issues');
export const fetchIssueById = (id) => api.get(`/api/issues/${id}`);
export const createIssue = (formData) =>
  api.post('/api/issues', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
export const confirmIssue = (id) => api.put(`/api/issues/${id}/confirm`);
export const disputeIssue = (id) => api.put(`/api/issues/${id}/dispute`);
