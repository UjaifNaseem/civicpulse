import api from './axios.js';

export const fetchAdminIssues = () => api.get('/api/admin/issues');
export const fetchAdminStats = () => api.get('/api/admin/stats');
export const fetchAdminUsers = () => api.get('/api/admin/users');
export const updateIssueStatus = (id, payload) =>
  api.put(`/api/admin/issues/${id}/status`, payload);
export const deleteIssue = (id) => api.delete(`/api/admin/issues/${id}`);
